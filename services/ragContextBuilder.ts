import { Chunk, RetrievalResult, RetrievalConfig } from '../types/retrieval';

/**
 * 上下文组装配置
 */
interface ContextBuilderConfig {
  /** 最大上下文长度（字符数） */
  maxContextLength: number;
  /** 每块包含的证据消息数量 */
  evidencePerChunk: number;
  /** 是否包含时间范围 */
  includeTimeRange: boolean;
  /** 是否包含参与者列表 */
  includeParticipants: boolean;
}

/**
 * 组装后的上下文
 */
interface AssembledContext {
  /** 系统提示词 */
  systemPrompt: string;
  /** 检索命中摘要 */
  retrievalSummary: string;
  /** 证据片段 */
  evidenceSections: string[];
  /** 完整上下文（用于 LLM） */
  fullContext: string;
  /** 使用的 chunks */
  usedChunks: Chunk[];
  /** 上下文长度统计 */
  stats: {
    totalLength: number;
    chunkCount: number;
    evidenceCount: number;
  };
}

/**
 * 默认配置
 */
const DEFAULT_CONFIG: ContextBuilderConfig = {
  maxContextLength: 8000,
  evidencePerChunk: 5,
  includeTimeRange: true,
  includeParticipants: true,
};

/**
 * 格式化时间戳
 */
function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

/**
 * 计算文本长度（近似 token 数，中文字符按1.5 token 计算）
 */
function estimateTokenCount(text: string): number {
  let count = 0;
  for (const char of text) {
    // 中文字符
    if (/[\u4e00-\u9fa5]/.test(char)) {
      count += 1.5;
    } else if (/[a-zA-Z]/.test(char)) {
      // 英文字母，通常几个字母组成一个 token
      count += 0.3;
    } else {
      count += 0.5;
    }
  }
  return Math.ceil(count);
}

/**
 * RAG 上下文组装服务
 */
export class RAGContextBuilder {
  private config: ContextBuilderConfig;

  constructor(config: Partial<ContextBuilderConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /**
   * 更新配置
   */
  updateConfig(config: Partial<ContextBuilderConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * 组装上下文
   * @param retrievalResults 检索结果
   * @param queryType 查询类型（'analysis' | 'qa'）
   * @param userQuery 用户原始查询（可选）
   */
  assembleContext(
    retrievalResults: RetrievalResult[],
    queryType: 'analysis' | 'qa' = 'qa',
    userQuery?: string
  ): AssembledContext {
    // 按得分排序并去重
    const uniqueResults = this.deduplicateResults(retrievalResults);

    // 按得分排序
    uniqueResults.sort((a, b) => b.score - a.score);

    // 选择 top chunks
    const selectedChunks: Chunk[] = [];
    const evidenceSections: string[] = [];
    let currentLength = 0;

    for (const result of uniqueResults) {
      if (!result.chunk) continue;

      const chunk = result.chunk;

      // 构建证据片段
      const evidence = this.buildEvidenceSection(chunk, result.score);
      const evidenceLength = estimateTokenCount(evidence);

      // 检查是否超过最大长度
      if (currentLength + evidenceLength > this.config.maxContextLength) {
        break;
      }

      selectedChunks.push(chunk);
      evidenceSections.push(evidence);
      currentLength += evidenceLength;

      // 限制 chunk 数量
      if (selectedChunks.length >= this.config.evidencePerChunk * 3) {
        break;
      }
    }

    // 构建检索命中摘要
    const retrievalSummary = this.buildRetrievalSummary(selectedChunks, uniqueResults);

    // 构建系统提示词
    const systemPrompt = this.buildSystemPrompt(queryType);

    // 组装完整上下文
    const fullContext = this.buildFullContext(systemPrompt, retrievalSummary, evidenceSections, userQuery);

    return {
      systemPrompt,
      retrievalSummary,
      evidenceSections,
      fullContext,
      usedChunks: selectedChunks,
      stats: {
        totalLength: currentLength,
        chunkCount: selectedChunks.length,
        evidenceCount: evidenceSections.length,
      },
    };
  }

  /**
   * 去重检索结果
   */
  private deduplicateResults(results: RetrievalResult[]): RetrievalResult[] {
    const seen = new Set<string>();
    const unique: RetrievalResult[] = [];

    for (const result of results) {
      if (!result.chunk) continue;
      if (seen.has(result.chunk.id)) {
        // 合并相同 chunk 的分数
        const existing = unique.find((r) => r.chunk?.id === result.chunk!.id);
        if (existing) {
          existing.score = Math.max(existing.score, result.score);
        }
      } else {
        seen.add(result.chunk.id);
        unique.push(result);
      }
    }

    return unique;
  }

  /**
   * 构建证据片段
   */
  private buildEvidenceSection(chunk: Chunk, score: number): string {
    const parts: string[] = [];

    // 时间范围
    if (this.config.includeTimeRange && chunk.startTime) {
      const timeRange = chunk.endTime
        ? `${formatTimestamp(chunk.startTime)} - ${formatTimestamp(chunk.endTime).split(' ')[1]}`
        : formatTimestamp(chunk.startTime);
      parts.push(`[时间: ${timeRange}]`);
    }

    // 参与者
    if (this.config.includeParticipants && chunk.participants.length > 0) {
      parts.push(`[参与者: ${chunk.participants.join(', ')}]`);
    }

    // 相关度分数
    parts.push(`[相关度: ${(score * 100).toFixed(1)}%]`);

    // Chunk 内容（摘要或全文）
    if (chunk.chunkSummary) {
      parts.push(`\n摘要: ${chunk.chunkSummary}\n`);
    }

    // 添加 chunkText 的前 N 个字符
    const maxContentLength = 500; // 限制内容长度
    const content = chunk.chunkText.length > maxContentLength
      ? chunk.chunkText.substring(0, maxContentLength) + '...'
      : chunk.chunkText;
    parts.push(`内容:\n${content}`);

    return parts.join('\n');
  }

  /**
   * 构建检索命中摘要
   */
  private buildRetrievalSummary(chunks: Chunk[], allResults: RetrievalResult[]): string {
    if (chunks.length === 0) {
      return '未检索到相关上下文。';
    }

    const parts: string[] = [];
    parts.push(`检索到 ${chunks.length} 个相关上下文片段（共检索 ${allResults.length} 个）：`);
    parts.push('');

    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      const result = allResults.find((r) => r.chunk?.id === chunk.id);
      const score = result ? (result.score * 100).toFixed(1) : 'N/A';

      const timeRange = chunk.startTime
        ? `${formatTimestamp(chunk.startTime)}`
        : '未知时间';

      parts.push(`${i + 1}. [相关度: ${score}%] ${timeRange} - ${chunk.participants.slice(0, 3).join(', ')}等 ${chunk.stats.messageCount} 条消息`);
    }

    return parts.join('\n');
  }

  /**
   * 构建系统提示词
   */
  private buildSystemPrompt(queryType: 'analysis' | 'qa'): string {
    if (queryType === 'analysis') {
      return `你是一名资深的群聊分析专家。请基于提供的上下文片段，对用户的问题进行深入分析。

要求：
1. 充分利用提供的上下文信息
2. 分析要有深度和洞察力
3. 使用中文回答
4. 如有数据支持，请具体说明`;
    } else {
      return `你是微信群聊智能助手。请基于提供的上下文片段回答用户的问题。

要求：
1. 优先使用上下文中的信息回答
2. 如果上下文不足以回答，明确说明
3. 回答要准确、简洁
4. 必须使用中文回答`;
    }
  }

  /**
   * 构建完整上下文
   */
  private buildFullContext(
    systemPrompt: string,
    retrievalSummary: string,
    evidenceSections: string[],
    userQuery?: string
  ): string {
    const parts: string[] = [];

    // 系统提示词
    parts.push(`【系统提示】\n${systemPrompt}\n`);

    // 检索摘要
    parts.push(`【检索摘要】\n${retrievalSummary}\n`);

    // 证据片段
    parts.push('【相关上下文】\n');
    for (let i = 0; i < evidenceSections.length; i++) {
      parts.push(`--- 上下文片段 ${i + 1} ---`);
      parts.push(evidenceSections[i]);
      parts.push('');
    }

    // 用户查询
    if (userQuery) {
      parts.push(`【用户问题】\n${userQuery}`);
    }

    return parts.join('\n');
  }
}

// 导出单例实例
export const ragContextBuilder = new RAGContextBuilder();

export default RAGContextBuilder;
