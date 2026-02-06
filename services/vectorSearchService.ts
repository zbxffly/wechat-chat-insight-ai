import { ChunkEmbedding, RetrievalResult } from '../types/retrieval';

/**
 * 向量搜索配置
 */
export interface VectorSearchConfig {
  /** 相似度阈值（0-1），低于此值的将被过滤 */
  similarityThreshold: number;
  /** 返回的最大结果数 */
  topK: number;
}

/**
 * 默认配置
 */
const DEFAULT_CONFIG: VectorSearchConfig = {
  similarityThreshold: 0.6,
  topK: 20,
};

/**
 * 向量搜索服务
 */
export class VectorSearchService {
  private config: VectorSearchConfig;

  constructor(config: Partial<VectorSearchConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /**
   * 更新配置
   */
  updateConfig(config: Partial<VectorSearchConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * 计算余弦相似度
   * @param vecA 向量 A
   * @param vecB 向量 B
   * @returns 相似度分数（0-1）
   */
  cosineSimilarity(vecA: number[], vecB: number[]): number {
    if (vecA.length !== vecB.length) {
      throw new Error(`Vector dimensions mismatch: ${vecA.length} vs ${vecB.length}`);
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }

    if (normA === 0 || normB === 0) {
      return 0;
    }

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  /**
   * 基于查询向量搜索最相似的 chunks
   * @param queryVector 查询向量
   * @param candidates 候选的 chunk embeddings
   * @returns 检索结果列表
   */
  searchByVector(
    queryVector: number[],
    candidates: ChunkEmbedding[]
  ): RetrievalResult[] {
    if (candidates.length === 0) {
      return [];
    }

    // 计算所有候选的相似度
    const scored: Array<{ embedding: ChunkEmbedding; score: number }> = [];

    for (const embedding of candidates) {
      try {
        const similarity = this.cosineSimilarity(queryVector, embedding.vector);

        // 过滤低于阈值的
        if (similarity >= this.config.similarityThreshold) {
          scored.push({ embedding, score: similarity });
        }
      } catch (error) {
        // 跳过维度不匹配的
        console.warn(`Skipping embedding with dimension mismatch: ${embedding.chunkId}`);
      }
    }

    // 按相似度降序排序
    scored.sort((a, b) => b.score - a.score);

    // 取 topK
    const topResults = scored.slice(0, this.config.topK);

    // 转换为 RetrievalResult
    return topResults.map(({ embedding, score }) => ({
      chunkId: embedding.chunkId,
      score,
      vectorScore: score,
    }));
  }

  /**
   * 批量搜索多个查询向量
   */
  batchSearch(
    queryVectors: number[][],
    candidates: ChunkEmbedding[]
  ): RetrievalResult[][] {
    return queryVectors.map(queryVector =>
      this.searchByVector(queryVector, candidates)
    );
  }

  /**
   * 计算两个向量之间的欧几里得距离
   */
  euclideanDistance(vecA: number[], vecB: number[]): number {
    if (vecA.length !== vecB.length) {
      throw new Error(`Vector dimensions mismatch: ${vecA.length} vs ${vecB.length}`);
    }

    let sum = 0;
    for (let i = 0; i < vecA.length; i++) {
      const diff = vecA[i] - vecB[i];
      sum += diff * diff;
    }

    return Math.sqrt(sum);
  }

  /**
   * 将向量归一化为单位向量
   */
  normalizeVector(vec: number[]): number[] {
    const norm = Math.sqrt(vec.reduce((sum, val) => sum + val * val, 0));

    if (norm === 0) {
      return vec;
    }

    return vec.map(val => val / norm);
  }
}

// 导出单例实例
export const vectorSearchService = new VectorSearchService();

export default VectorSearchService;
