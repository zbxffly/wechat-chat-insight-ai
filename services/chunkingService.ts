import { ChatMessage } from '../types';
import { Chunk, ChunkConfig } from '../types/retrieval';

/**
 * 生成唯一ID
 */
function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * 计算文本的简单hash（用于增量更新检测）
 */
function simpleHash(text: string): string {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString(36);
}

/**
 * 清洗单条消息内容
 * - 过滤系统消息
 * - 处理超短水词
 * - 提取结构化信息
 */
function normalizeMessage(msg: ChatMessage): {
  isValid: boolean;
  normalizedContent: string;
  infoDensity: number; // 0-1，信息密度评分
  structured: {
    links: string[];
    mentions: string[];
    numbers: string[];
    hashtags: string[];
  };
} {
  const content = msg.content || '';

  // 过滤系统消息（入群/退群/撤回等）
  const systemPatterns = [
    /^\S+加入了群聊/,
    /^\S+退出了群聊/,
    /^\S+撤回了一条消息/,
    /^\S+修改群名为/,
    /^\S+邀请\S+加入了群聊/,
  ];

  for (const pattern of systemPatterns) {
    if (pattern.test(content)) {
      return {
        isValid: false,
        normalizedContent: content,
        infoDensity: 0,
        structured: { links: [], mentions: [], numbers: [], hashtags: [] },
      };
    }
  }

  // 提取结构化信息
  const links: string[] = [];
  const mentions: string[] = [];
  const numbers: string[] = [];
  const hashtags: string[] = [];

  // 提取链接
  const urlRegex = /https?:\/\/[^\s]+/g;
  let match;
  while ((match = urlRegex.exec(content)) !== null) {
    links.push(match[0]);
  }

  // 提取@提及
  const mentionRegex = /@([^\s]+)/g;
  while ((match = mentionRegex.exec(content)) !== null) {
    mentions.push(match[1]);
  }

  // 提取数字
  const numberRegex = /\d+(?:\.\d+)?/g;
  while ((match = numberRegex.exec(content)) !== null) {
    numbers.push(match[0]);
  }

  // 提取话题标签
  const hashtagRegex = /#([^\s#]+)/g;
  while ((match = hashtagRegex.exec(content)) !== null) {
    hashtags.push(match[1]);
  }

  // 处理内容：合并多余空白
  let normalizedContent = content
    .replace(/\s+/g, ' ')
    .trim();

  // 计算信息密度
  let infoDensity = 0;
  const hasLinks = links.length > 0;
  const hasMentions = mentions.length > 0;
  const hasNumbers = numbers.length > 0;
  const hasHashtags = hashtags.length > 0;
  const length = normalizedContent.length;

  // 基于多种因素计算信息密度
  if (length > 50) infoDensity += 0.2;
  if (length > 100) infoDensity += 0.2;
  if (hasLinks) infoDensity += 0.2;
  if (hasNumbers) infoDensity += 0.15;
  if (hasMentions) infoDensity += 0.1;
  if (hasHashtags) infoDensity += 0.1;

  // 过滤超短水词（如"嗯"、"哈"、"+1"）
  const lowValuePatterns = [/^[\s\n]*[嗯哈哦啊哼]+[\s\n]*$/, /^[\s\n]*\+1[\s\n]*$/i, /^[\s\n]*同意[\s\n]*$/];
  for (const pattern of lowValuePatterns) {
    if (pattern.test(normalizedContent)) {
      infoDensity = Math.min(infoDensity, 0.1);
      break;
    }
  }

  return {
    isValid: true,
    normalizedContent,
    infoDensity,
    structured: { links, mentions, numbers, hashtags },
  };
}

/**
 * 消息分块服务
 */
export class ChunkingService {
  private config: ChunkConfig;

  constructor(config: ChunkConfig) {
    this.config = config;
  }

  /**
   * 更新配置
   */
  updateConfig(config: Partial<ChunkConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * 执行分块
   */
  chunkMessages(messages: ChatMessage[]): Chunk[] {
    if (!messages || messages.length === 0) {
      return [];
    }

    // 1. 预处理所有消息
    const normalizedMessages = messages.map((msg, index) => {
      const normalized = normalizeMessage(msg);
      return {
        ...msg,
        ...normalized,
        index,
        timestamp: msg.timestamp || (msg.time ? new Date(msg.time).getTime() : Date.now()),
      };
    }).filter(m => m.isValid);

    if (normalizedMessages.length === 0) {
      return [];
    }

    // 2. 按时间排序
    normalizedMessages.sort((a, b) => a.timestamp - b.timestamp);

    // 3. 执行分块
    const chunks: Chunk[] = [];
    let currentChunk: {
      messages: typeof normalizedMessages;
      startTime: number;
      endTime: number;
      totalChars: number;
    } = {
      messages: [],
      startTime: 0,
      endTime: 0,
      totalChars: 0,
    };

    for (let i = 0; i < normalizedMessages.length; i++) {
      const msg = normalizedMessages[i];
      const prevMsg = i > 0 ? normalizedMessages[i - 1] : null;

      // 检查是否需要开始新块
      const shouldStartNewChunk =
        currentChunk.messages.length === 0 || // 空块
        (prevMsg &&
          msg.timestamp - prevMsg.timestamp > this.config.gapMinutes * 60 * 1000) || // 时间间隔超过阈值
        currentChunk.messages.length >= this.config.maxMessages || // 消息数超过限制
        currentChunk.totalChars >= this.config.maxChars; // 字符数超过限制

      if (shouldStartNewChunk && currentChunk.messages.length > 0) {
        // 保存当前块
        chunks.push(this.createChunkFromMessages(currentChunk.messages));
        // 开始新块
        currentChunk = {
          messages: [msg],
          startTime: msg.timestamp,
          endTime: msg.timestamp,
          totalChars: msg.normalizedContent.length,
        };
      } else {
        // 添加到当前块
        currentChunk.messages.push(msg);
        if (currentChunk.messages.length === 1) {
          currentChunk.startTime = msg.timestamp;
        }
        currentChunk.endTime = msg.timestamp;
        currentChunk.totalChars += msg.normalizedContent.length;
      }
    }

    // 保存最后一个块
    if (currentChunk.messages.length > 0) {
      chunks.push(this.createChunkFromMessages(currentChunk.messages));
    }

    return chunks;
  }

  /**
   * 从消息列表创建 Chunk
   */
  private createChunkFromMessages(messages: any[]): Chunk {
    const messageIds = messages.map((m, idx) => m.id || `msg_${m.index || idx}`);
    const participants = [...new Set(messages.map(m => m.sender).filter(Boolean))];

    // 构建 chunkText（信息密度优先）
    const timeRange = `${new Date(messages[0].timestamp).toLocaleDateString()} ${new Date(messages[0].timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${new Date(messages[messages.length - 1].timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    // 采样高信息密度的消息
    const sortedByDensity = [...messages].sort((a, b) => b.infoDensity - a.infoDensity);
    const topMessages = sortedByDensity.slice(0, Math.min(10, Math.ceil(messages.length * 0.3)));

    // 按时间排序
    topMessages.sort((a, b) => a.timestamp - b.timestamp);

    const chunkTextParts = [
      `[时间段: ${timeRange}]`,
      `[参与者: ${participants.join(', ')}]`,
      '',
      ...topMessages.map(m => `[${m.sender}]: ${m.normalizedContent}`),
    ];

    const chunkText = chunkTextParts.join('\n');

    // 计算统计信息
    const messageCount = messages.length;
    const charCount = messages.reduce((sum, m) => sum + (m.normalizedContent?.length || 0), 0);

    return {
      id: generateId(),
      startTime: messages[0].timestamp,
      endTime: messages[messages.length - 1].timestamp,
      messageIds,
      participants,
      stats: { messageCount, charCount },
      chunkText,
      chunkSummary: undefined, // 后续可以生成摘要
      contentHash: simpleHash(chunkText),
    };
  }
}

// 导出单例实例创建函数
export function createChunkingService(config: ChunkConfig): ChunkingService {
  return new ChunkingService(config);
}

export default ChunkingService;
