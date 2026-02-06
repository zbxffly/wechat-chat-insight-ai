// RAG 检索配置类型定义

/**
 * 分块配置
 */
export interface ChunkConfig {
  /** 消息间隔超过此时间（分钟）则分块，默认 45 */
  gapMinutes: number;
  /** 每块最大消息数，默认 250 */
  maxMessages: number;
  /** 每块最大字符数，默认 15000 */
  maxChars: number;
}

/**
 * 检索配置
 */
export interface RetrieveConfig {
  /** 初步召回数量，默认 40 */
  topK: number;
  /** 给LLM的块数量，默认 12-18 */
  topNForLLM: number;
  /** 混合检索权重 */
  mix: {
    /** 向量权重，默认 0.7 */
    vectorWeight: number;
    /** 关键词权重，默认 0.3 */
    keywordWeight: number;
  };
}

/**
 * 失败回退策略
 */
export interface FallbackConfig {
  /** embedding 失败时自动降级到关键词检索，默认 true */
  keywordOnlyOnEmbeddingError: boolean;
}

/**
 * RAG 检索总配置
 */
export interface RetrievalConfig {
  /** 启用检索增强（RAG）总开关 */
  enableRAG: boolean;
  /** 启用向量检索开关（默认 false） */
  enableVector: boolean;
  /** embedding provider 模式：跟随主 provider 或单独配置 */
  embeddingProviderMode: 'follow' | 'separate';
  /** 单独的 embedding provider 配置（可选） */
  separateEmbeddingProvider?: {
    provider: string;
    apiKey: string;
    baseUrl?: string;
    model: string;
  };
  /** 分块配置 */
  chunk: ChunkConfig;
  /** 检索配置 */
  retrieve: RetrieveConfig;
  /** 失败回退策略 */
  fallback: FallbackConfig;
}

/**
 * Chunk 数据结构
 */
export interface Chunk {
  /** stable id */
  id: string;
  /** 开始时间戳 */
  startTime?: number;
  /** 结束时间戳 */
  endTime?: number;
  /** 消息ID列表 */
  messageIds: string[];
  /** 参与者列表（sender去重） */
  participants: string[];
  /** 统计信息 */
  stats: {
    messageCount: number;
    charCount: number;
  };
  /** 用于检索/embedding的清洗后文本 */
  chunkText: string;
  /** 可选：分层摘要 */
  chunkSummary?: string;
  /** chunkText的hash，用于增量更新 */
  contentHash: string;
}

/**
 * Chunk Embedding 数据结构
 */
export interface ChunkEmbedding {
  /** chunk id */
  chunkId: string;
  /** embedding model 名 */
  model: string;
  /** 维度 */
  dims: number;
  /** 向量数据 */
  vector: number[];
  /** 与 chunk.contentHash 对齐 */
  contentHash: string;
  /** 创建时间 */
  createdAt: number;
}

/**
 * 检索结果
 */
export interface RetrievalResult {
  /** chunk id */
  chunkId: string;
  /** 相关性得分 */
  score: number;
  /** 向量得分（如果有） */
  vectorScore?: number;
  /** 关键词得分（如果有） */
  keywordScore?: number;
  /** 对应的 chunk 数据 */
  chunk?: Chunk;
}

/**
 * 默认检索配置
 */
export const DEFAULT_RETRIEVAL_CONFIG: RetrievalConfig = {
  enableRAG: false,
  enableVector: false,
  embeddingProviderMode: 'follow',
  chunk: {
    gapMinutes: 45,
    maxMessages: 250,
    maxChars: 15000,
  },
  retrieve: {
    topK: 40,
    topNForLLM: 15,
    mix: {
      vectorWeight: 0.7,
      keywordWeight: 0.3,
    },
  },
  fallback: {
    keywordOnlyOnEmbeddingError: true,
  },
};

/** LocalStorage key */
export const RETRIEVAL_CONFIG_KEY = 'wechat_chat_insight_retrieval_config';
