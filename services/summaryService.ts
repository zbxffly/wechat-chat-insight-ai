import { Chunk } from '../types/retrieval';
import { ChatMessage } from '../types';

/**
 * Chunk 摘要结果
 */
export interface ChunkSummary {
  /** Chunk ID */
  chunkId: string;
  /** 摘要文本 */
  summary: string;
  /** 关键主题 */
  keyTopics: string[];
  /** 关键参与者 */
  keyParticipants: string[];
  /** 生成时间 */
  generatedAt: number;
  /** 使用的模型 */
  model?: string;
}

/**
 * 日摘要结果
 */
export interface DaySummary {
  /** 日期（YYYY-MM-DD） */
  date: string;
  /** 摘要文本 */
  summary: string;
  /** 主要话题 */
  mainTopics: string[];
  /** 活跃参与者 */
  activeParticipants: string[];
  /** 消息统计 */
  stats: {
    totalMessages: number;
    totalChars: number;
    avgMessageLength: number;
  };
  /** 生成时间 */
  generatedAt: number;
}

/**
 * 增量更新检查点
 */
export interface IncrementalCheckpoint {
  /** 上次处理的消息时间戳 */
  lastProcessedTimestamp: number;
  /** 上次处理的 chunk 数量 */
  lastChunkCount: number;
  /** 已处理的 chunk IDs */
  processedChunkIds: Set<string>;
  /** 更新时间 */
  updatedAt: number;
}

/**
 * 摘要服务配置
 */
export interface SummaryServiceConfig {
  /** 最大 chunk 数量（用于日摘要） */
  maxChunksPerDay: number;
  /** 最小 chunk 长度才生成摘要 */
  minChunkLength: number;
  /** 摘要最大长度 */
  maxSummaryLength: number;
}

/**
 * 默认配置
 */
const DEFAULT_CONFIG: SummaryServiceConfig = {
  maxChunksPerDay: 100,
  minChunkLength: 100,
  maxSummaryLength: 500,
};

/**
 * 简单 hash 函数（用于 contentHash）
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
 * 提取关键主题（简单实现）
 */
function extractKeyTopics(text: string): string[] {
  const topics: string[] = [];

  // 简单规则：提取引号中的内容、书名号中的内容、话题标签
  const patterns = [
    /"([^"]{2,20})"/g,           // 引号内容
    /《([^》]{2,20})》/g,         // 书名号
    /#([^\s#]{2,20})/g,          // 话题标签
    /(?:关于|讨论|谈到)([^，。]{2,20})/g,  // "关于..."
  ];

  for (const pattern of patterns) {
    const matches = text.matchAll(pattern);
    for (const match of matches) {
      const topic = match[1].trim();
      if (topic && !topics.includes(topic)) {
        topics.push(topic);
      }
    }
  }

  return topics.slice(0, 5); // 最多5个主题
}

/**
 * 分层摘要服务
 */
export class SummaryService {
  private config: SummaryServiceConfig;
  private chunkSummaries: Map<string, ChunkSummary> = new Map();
  private daySummaries: Map<string, DaySummary> = new Map();
  private checkpoint: IncrementalCheckpoint | null = null;

  constructor(config: Partial<SummaryServiceConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /**
   * 更新配置
   */
  updateConfig(config: Partial<SummaryServiceConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * 获取当前检查点
   */
  getCheckpoint(): IncrementalCheckpoint | null {
    return this.checkpoint;
  }

  /**
   * 设置检查点
   */
  setCheckpoint(checkpoint: IncrementalCheckpoint): void {
    this.checkpoint = checkpoint;
  }

  /**
   * 初始化检查点
   */
  initCheckpoint(): IncrementalCheckpoint {
    this.checkpoint = {
      lastProcessedTimestamp: 0,
      lastChunkCount: 0,
      processedChunkIds: new Set(),
      updatedAt: Date.now(),
    };
    return this.checkpoint;
  }

  /**
   * 检查 chunk 是否需要重新生成摘要
   * @param chunk Chunk
   * @param existingSummary 现有摘要
   */
  needsUpdate(chunk: { id: string; contentHash: string }, existingSummary?: ChunkSummary): boolean {
    // 如果没有现有摘要，需要生成
    if (!existingSummary) {
      return true;
    }

    // 如果 contentHash 变化，需要更新
    if (chunk.contentHash !== simpleHash(existingSummary.summary)) {
      return true;
    }

    return false;
  }

  /**
   * 生成 Chunk 摘要（简单规则版本，不依赖 LLM）
   * @param chunk Chunk
   * @param messages 原始消息列表（用于补充信息）
   */
  generateChunkSummary(
    chunk: {
      id: string;
      chunkText: string;
      participants: string[];
      startTime?: number;
      endTime?: number;
      stats: { messageCount: number; charCount: number };
    },
    messages?: { sender: string; content: string; time?: string }[]
  ): ChunkSummary {
    const { chunkText, participants, stats } = chunk;

    // 提取关键主题
    const keyTopics = extractKeyTopics(chunkText);

    // 构建摘要
    const parts: string[] = [];

    // 时间和规模信息
    const timeStr = chunk.startTime
      ? new Date(chunk.startTime).toLocaleDateString()
      : '未知时间';
    parts.push(`[${timeStr}] ${participants.slice(0, 5).join('、')}等${participants.length}人参与，共${stats.messageCount}条消息`);

    // 关键主题
    if (keyTopics.length > 0) {
      parts.push(`主要讨论: ${keyTopics.join('、')}`);
    }

    // 内容预览（取前200字符）
    const preview = chunkText.slice(0, 200).replace(/\n/g, ' ');
    if (preview.length > 50) {
      parts.push(`内容预览: ${preview}${chunkText.length > 200 ? '...' : ''}`);
    }

    const summary = parts.join('；');

    return {
      chunkId: chunk.id,
      summary: summary.slice(0, this.config.maxSummaryLength),
      keyTopics,
      keyParticipants: participants.slice(0, 5),
      generatedAt: Date.now(),
    };
  }

  /**
   * 批量生成 Chunk 摘要
   */
  generateChunkSummaries(
    chunks: Array<{
      id: string;
      chunkText: string;
      participants: string[];
      startTime?: number;
      endTime?: number;
      stats: { messageCount: number; charCount: number };
      contentHash: string;
    }>,
    messages?: { sender: string; content: string; time?: string }[]
  ): ChunkSummary[] {
    const summaries: ChunkSummary[] = [];

    for (const chunk of chunks) {
      // 检查是否需要更新
      if (!this.needsUpdate(chunk, this.chunkSummaries.get(chunk.id))) {
        const existing = this.chunkSummaries.get(chunk.id);
        if (existing) {
          summaries.push(existing);
          continue;
        }
      }

      // 生成新摘要
      const summary = this.generateChunkSummary(chunk, messages);
      this.chunkSummaries.set(chunk.id, summary);
      summaries.push(summary);
    }

    return summaries;
  }

  /**
   * 生成日摘要
   * @param date 日期 (YYYY-MM-DD)
   * @param chunkSummaries 当天的 chunk 摘要列表
   */
  generateDaySummary(date: string, chunkSummaries: ChunkSummary[]): DaySummary | null {
    if (chunkSummaries.length === 0) {
      return null;
    }

    // 限制 chunk 数量
    const limitedSummaries = chunkSummaries.slice(0, this.config.maxChunksPerDay);

    // 收集所有关键主题
    const allTopics: string[] = [];
    const allParticipants: string[] = [];

    for (const summary of limitedSummaries) {
      allTopics.push(...summary.keyTopics);
      allParticipants.push(...summary.keyParticipants);
    }

    // 统计话题频率
    const topicFreq = new Map<string, number>();
    for (const topic of allTopics) {
      topicFreq.set(topic, (topicFreq.get(topic) || 0) + 1);
    }

    // 取 top 话题
    const mainTopics = Array.from(topicFreq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([topic]) => topic);

    // 活跃参与者
    const participantFreq = new Map<string, number>();
    for (const p of allParticipants) {
      participantFreq.set(p, (participantFreq.get(p) || 0) + 1);
    }

    const activeParticipants = Array.from(participantFreq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([p]) => p);

    // 生成摘要文本
    const summaryParts: string[] = [];
    summaryParts.push(`${date} 共 ${chunkSummaries.length} 个时段的讨论`);

    if (mainTopics.length > 0) {
      summaryParts.push(`主要话题: ${mainTopics.join('、')}`);
    }

    if (activeParticipants.length > 0) {
      summaryParts.push(`活跃参与者: ${activeParticipants.slice(0, 5).join('、')}等`);
    }

    // 计算统计数据
    const totalMessages = limitedSummaries.reduce((sum, s) => sum + s.summary.length, 0);
    const totalChars = limitedSummaries.reduce((sum, s) => sum + s.summary.length, 0);

    return {
      date,
      summary: summaryParts.join('；'),
      mainTopics,
      activeParticipants,
      stats: {
        totalMessages: Math.floor(totalMessages / 100), // 估算
        totalChars,
        avgMessageLength: totalChars / Math.max(1, Math.floor(totalMessages / 100)),
      },
      generatedAt: Date.now(),
    };
  }

  /**
   * 获取所有 chunk 摘要
   */
  getAllChunkSummaries(): ChunkSummary[] {
    return Array.from(this.chunkSummaries.values());
  }

  /**
   * 获取所有日摘要
   */
  getAllDaySummaries(): DaySummary[] {
    return Array.from(this.daySummaries.values());
  }

  /**
   * 清除所有摘要
   */
  clear(): void {
    this.chunkSummaries.clear();
    this.daySummaries.clear();
    this.checkpoint = null;
  }
}

// 导出单例实例
export const summaryService = new SummaryService();

export default SummaryService;
