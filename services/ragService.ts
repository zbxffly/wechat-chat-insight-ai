/**
 * RAG (Retrieval-Augmented Generation) 服务
 * 整合所有 RAG 功能：分块、索引、检索、组装
 */

import { ChatMessage } from '../types';
import {
  RetrievalConfig,
  Chunk,
  ChunkEmbedding,
  RetrievalResult,
  DEFAULT_RETRIEVAL_CONFIG,
} from '../types/retrieval';
import { AIProviderConfig } from '../types/aiProvider';

// 导入各个子服务
import { ChunkingService, createChunkingService } from './chunkingService';
import { KeywordIndexService } from './keywordIndexService';
import { VectorStorageService } from './vectorStorageService';
import { VectorSearchService } from './vectorSearchService';
import { RAGContextBuilder } from './ragContextBuilder';
import { EmbeddingService, EmbeddingConfig } from './embeddingService';
import { SummaryService, ChunkSummary, DaySummary } from './summaryService';

/**
 * RAG 服务配置
 */
export interface RAGServiceConfig {
  /** 检索配置 */
  retrievalConfig: RetrievalConfig;
  /** Embedding 配置（可选） */
  embeddingConfig?: EmbeddingConfig;
}

/**
 * RAG 处理结果
 */
export interface RAGProcessResult {
  /** 生成的 Chunks */
  chunks: Chunk[];
  /** 生成的 Chunk 摘要 */
  chunkSummaries?: ChunkSummary[];
  /** 生成的日摘要 */
  daySummaries?: DaySummary[];
  /** 是否成功建立向量索引 */
  vectorIndexBuilt: boolean;
  /** 向量索引统计 */
  vectorStats?: {
    totalIndexed: number;
    totalFailed: number;
  };
}

/**
 * RAG 查询结果
 */
export interface RAGQueryResult {
  /** 检索到的结果 */
  retrievalResults: RetrievalResult[];
  /** 组装的上下文 */
  context: string;
  /** 使用的 chunks */
  usedChunks: Chunk[];
  /** 统计信息 */
  stats: {
    keywordResults: number;
    vectorResults: number;
    totalResults: number;
    contextLength: number;
  };
}

/**
 * RAG 服务
 * 整合所有 RAG 功能的入口类
 */
export class RAGService {
  private config: RAGServiceConfig;

  // 子服务实例
  private chunkingService: ChunkingService;
  private keywordIndexService: KeywordIndexService;
  private vectorStorageService: VectorStorageService;
  private vectorSearchService: VectorSearchService;
  private contextBuilder: RAGContextBuilder;
  private embeddingService?: EmbeddingService;
  private summaryService: SummaryService;

  // 状态
  private chunks: Map<string, Chunk> = new Map();
  private isInitialized = false;

  constructor(config: Partial<RAGServiceConfig> = {}) {
    this.config = {
      retrievalConfig: DEFAULT_RETRIEVAL_CONFIG,
      ...config,
    } as RAGServiceConfig;

    // 初始化子服务
    this.chunkingService = createChunkingService(this.config.retrievalConfig.chunk);
    this.keywordIndexService = new KeywordIndexService();
    this.vectorStorageService = new VectorStorageService();
    this.vectorSearchService = new VectorSearchService({
      similarityThreshold: 0.6,
      topK: this.config.retrievalConfig.retrieve.topK,
    });
    this.contextBuilder = new RAGContextBuilder();
    this.summaryService = new SummaryService();

    // 如果提供了 embedding 配置，初始化 embedding 服务
    if (config.embeddingConfig) {
      this.embeddingService = new EmbeddingService(config.embeddingConfig);
    }
  }

  /**
   * 初始化服务
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    // 初始化向量存储
    await this.vectorStorageService.init();

    this.isInitialized = true;
  }

  /**
   * 处理消息，建立索引
   */
  async processMessages(messages: ChatMessage[]): Promise<RAGProcessResult> {
    await this.initialize();

    // 1. 分块
    const chunks = this.chunkingService.chunkMessages(messages);

    // 2. 存储 chunks
    this.chunks.clear();
    for (const chunk of chunks) {
      this.chunks.set(chunk.id, chunk);
    }

    // 3. 建立关键词索引
    this.keywordIndexService.clear();
    this.keywordIndexService.addChunks(chunks);

    // 4. 生成 Chunk 摘要
    const chunkSummaries = this.summaryService.generateChunkSummaries(
      chunks.map(c => ({
        id: c.id,
        chunkText: c.chunkText,
        participants: c.participants,
        startTime: c.startTime,
        stats: c.stats,
      }))
    );

    // 5. 生成日摘要
    const daySummaries = this.generateDaySummaries(chunks, chunkSummaries);

    // 6. 如果启用了向量检索，建立向量索引
    let vectorIndexBuilt = false;
    let vectorStats: RAGProcessResult['vectorStats'] = undefined;

    if (this.config.retrievalConfig.enableVector && this.embeddingService) {
      const result = await this.buildVectorIndex(chunks);
      vectorIndexBuilt = result.success;
      vectorStats = result.stats;
    }

    return {
      chunks,
      chunkSummaries,
      daySummaries,
      vectorIndexBuilt,
      vectorStats,
    };
  }

  /**
   * 查询
   */
  async query(
    query: string,
    queryType: 'analysis' | 'qa' = 'qa',
    options?: {
      enableVector?: boolean;
      topK?: number;
      similarityThreshold?: number;
    }
  ): Promise<RAGQueryResult> {
    await this.initialize();

    const enableVector = options?.enableVector ?? this.config.retrievalConfig.enableVector;

    // 1. 关键词检索
    const keywordResults = this.keywordIndexService.search(query, options?.topK || this.config.retrievalConfig.retrieve.topK);

    // 2. 向量检索（如果启用）
    let vectorResults: RetrievalResult[] = [];
    if (enableVector && this.embeddingService) {
      try {
        // 获取查询的 embedding
        const queryEmbedding = await this.embeddingService.embed(query);

        // 获取所有候选 embedding
        const candidates = await this.vectorStorageService.getAllEmbeddings();

        // 更新相似度阈值
        if (options?.similarityThreshold) {
          this.vectorSearchService.updateConfig({
            similarityThreshold: options.similarityThreshold,
          });
        }

        // 搜索
        vectorResults = this.vectorSearchService.searchByVector(
          queryEmbedding.embedding,
          candidates
        );
      } catch (error) {
        console.warn('Vector search failed, falling back to keyword search:', error);
      }
    }

    // 3. 合并结果
    const mergedResults = this.mergeRetrievalResults(keywordResults, vectorResults);

    // 4. 获取完整的 chunks
    const usedChunks: Chunk[] = [];
    for (const result of mergedResults) {
      const chunk = this.chunks.get(result.chunkId);
      if (chunk) {
        usedChunks.push(chunk);
        result.chunk = chunk;
      }
    }

    // 5. 组装上下文
    const contextData = this.contextBuilder.assembleContext(
      mergedResults,
      queryType,
      query
    );

    return {
      retrievalResults: mergedResults,
      context: contextData.fullContext,
      usedChunks,
      stats: {
        keywordResults: keywordResults.length,
        vectorResults: vectorResults.length,
        totalResults: mergedResults.length,
        contextLength: contextData.fullContext.length,
      },
    };
  }

  /**
   * 合并关键词和向量检索结果
   */
  private mergeRetrievalResults(
    keywordResults: RetrievalResult[],
    vectorResults: RetrievalResult[]
  ): RetrievalResult[] {
    const merged = new Map<string, RetrievalResult>();

    // 添加关键词结果
    for (const result of keywordResults) {
      merged.set(result.chunkId, {
        ...result,
        keywordScore: result.score,
      });
    }

    // 合并或添加向量结果
    for (const result of vectorResults) {
      const existing = merged.get(result.chunkId);
      if (existing) {
        // 合并分数
        existing.vectorScore = result.score;
        // 加权融合 (0.7 向量 + 0.3 关键词)
        existing.score = result.score * 0.7 + (existing.keywordScore || 0) * 0.3;
      } else {
        merged.set(result.chunkId, {
          ...result,
          vectorScore: result.score,
        });
      }
    }

    // 按分数排序并返回
    return Array.from(merged.values()).sort((a, b) => b.score - a.score);
  }

  /**
   * 建立向量索引
   */
  private async buildVectorIndex(chunks: Chunk[]): Promise<{
    success: boolean;
    stats: {
      totalIndexed: number;
      totalFailed: number;
    };
  }> {
    if (!this.embeddingService) {
      return {
        success: false,
        stats: { totalIndexed: 0, totalFailed: 0 },
      };
    }

    let totalIndexed = 0;
    let totalFailed = 0;

    // 过滤出需要重新索引的 chunks
    const chunksToIndex: Chunk[] = [];
    for (const chunk of chunks) {
      const existing = await this.vectorStorageService.findByContentHash(chunk.contentHash);
      if (existing.length === 0) {
        chunksToIndex.push(chunk);
      } else {
        totalIndexed++; // 已存在的也算作索引成功
      }
    }

    // 分批获取 embeddings
    const batchSize = 10;
    for (let i = 0; i < chunksToIndex.length; i += batchSize) {
      const batch = chunksToIndex.slice(i, i + batchSize);
      const texts = batch.map(c => c.chunkText);

      try {
        const embeddings = await this.embeddingService.embedBatch(texts);

        // 保存到向量存储
        const chunkEmbeddings: ChunkEmbedding[] = embeddings.map((emb, idx) => ({
          chunkId: batch[idx].id,
          model: emb.model,
          dims: emb.dimensions,
          vector: emb.embedding,
          contentHash: batch[idx].contentHash,
          createdAt: Date.now(),
        }));

        await this.vectorStorageService.saveEmbeddings(chunkEmbeddings);
        totalIndexed += batch.length;
      } catch (error) {
        console.error('Failed to index batch:', error);
        totalFailed += batch.length;
      }
    }

    return {
      success: totalFailed === 0 || totalIndexed > 0,
      stats: {
        totalIndexed,
        totalFailed,
      },
    };
  }

  /**
   * 生成日摘要
   */
  private generateDaySummaries(
    chunks: Chunk[],
    chunkSummaries: ChunkSummary[]
  ): DaySummary[] {
    // 按日期分组
    const chunksByDay = new Map<string, Chunk[]>();
    const summariesByDay = new Map<string, ChunkSummary[]>();

    for (const chunk of chunks) {
      if (!chunk.startTime) continue;

      const date = new Date(chunk.startTime).toISOString().split('T')[0];

      if (!chunksByDay.has(date)) {
        chunksByDay.set(date, []);
        summariesByDay.set(date, []);
      }

      chunksByDay.get(date)!.push(chunk);
    }

    for (const summary of chunkSummaries) {
      const chunk = chunks.find(c => c.id === summary.chunkId);
      if (!chunk?.startTime) continue;

      const date = new Date(chunk.startTime).toISOString().split('T')[0];
      summariesByDay.get(date)?.push(summary);
    }

    // 生成日摘要
    const daySummaries: DaySummary[] = [];

    for (const [date, dayChunks] of chunksByDay) {
      const dayChunkSummaries = summariesByDay.get(date) || [];
      const summary = this.summaryService.generateDaySummary(
        date,
        dayChunks.map(c => ({
          id: c.id,
          chunkText: c.chunkText,
          participants: c.participants,
          startTime: c.startTime,
          stats: c.stats,
        })),
        dayChunkSummaries
      );

      if (summary) {
        this.summaryService['daySummaries'].set(date, summary);
        daySummaries.push(summary);
      }
    }

    // 按日期排序
    return daySummaries.sort((a, b) => a.date.localeCompare(b.date));
  }

  /**
   * 获取统计信息
   */
  getStats(): {
    chunks: number;
    indexed: number;
    summaries: number;
  } {
    return {
      chunks: this.chunks.size,
      indexed: this.keywordIndexService.getStats().totalChunks,
      summaries: this.summaryService.getAllChunkSummaries().length,
    };
  }

  /**
   * 清除所有数据
   */
  async clear(): Promise<void> {
    this.chunks.clear();
    this.keywordIndexService.clear();
    await this.vectorStorageService.clearAll();
    this.summaryService.clear();
  }
}

// 导出单例实例创建函数
export function createRAGService(
  config: Partial<RAGServiceConfig> = {}
): RAGService {
  return new RAGService(config);
}

// 导出默认单例
export const ragService = new RAGService();

export default RAGService;
