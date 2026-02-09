/**
 * 向量存储服务
 * 使用 IndexedDB 存储向量数据
 */

import { ChunkEmbedding } from '../types/retrieval';

const DB_NAME = 'wechat_chat_insight_vectors';
const DB_VERSION = 1;
const STORE_NAME = 'embeddings';

export class VectorStorageService {
  private db: IDBDatabase | null = null;

  /**
   * 初始化数据库
   */
  async init(): Promise<void> {
    if (this.db) return;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // 创建 embeddings 存储
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'chunkId' });
          store.createIndex('contentHash', 'contentHash', { unique: false });
          store.createIndex('model', 'model', { unique: false });
        }
      };
    });
  }

  /**
   * 保存 embeddings
   */
  async saveEmbeddings(embeddings: ChunkEmbedding[]): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);

      let completed = 0;
      const total = embeddings.length;

      for (const embedding of embeddings) {
        const request = store.put(embedding);
        request.onsuccess = () => {
          completed++;
          if (completed === total) resolve();
        };
        request.onerror = () => reject(request.error);
      }

      if (total === 0) resolve();
    });
  }

  /**
   * 根据 contentHash 查找 embeddings
   */
  async findByContentHash(contentHash: string): Promise<ChunkEmbedding[]> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const index = store.index('contentHash');
      const request = index.getAll(contentHash);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * 获取所有 embeddings
   */
  async getAllEmbeddings(): Promise<ChunkEmbedding[]> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * 根据 chunkId 获取 embedding
   */
  async getEmbedding(chunkId: string): Promise<ChunkEmbedding | null> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(chunkId);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * 删除 embedding
   */
  async deleteEmbedding(chunkId: string): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(chunkId);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * 清空所有数据
   */
  async clearAll(): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.clear();

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * 获取统计信息
   */
  async getStats(): Promise<{ total: number; byModel: Record<string, number> }> {
    const embeddings = await this.getAllEmbeddings();
    const byModel: Record<string, number> = {};

    for (const emb of embeddings) {
      byModel[emb.model] = (byModel[emb.model] || 0) + 1;
    }

    return {
      total: embeddings.length,
      byModel,
    };
  }
}

export default VectorStorageService;
