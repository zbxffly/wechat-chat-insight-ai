import { Chunk, RetrievalResult } from '../types/retrieval';

/**
 * 停用词列表（中文 + 英文）
 */
const STOP_WORDS = new Set([
  // 中文停用词
  '的', '了', '在', '是', '我', '有', '和', '就', '不', '人', '都', '一', '一个', '上', '也',
  '很', '到', '说', '要', '去', '你', '会', '着', '没有', '看', '好', '自己', '这', '那',
  '这些', '那些', '这个', '那个', '之', '与', '及', '等', '或', '但', '而', '如果', '因为',
  '所以', '可以', '让', '给', '把', '被', '将', '从', '到', '向', '往', '于', '即', '便',
  '就', '才', '却', '不过', '只是', '只有', '不管', '只要', '无论', '即使', '尽管', '虽然',
  '还是', '或者', '还是', '要么', '假如', '假定', '譬如', '例如', '比如', '像', '似的', '似乎',
  '一样', '一般', '通常', '常常', '经常', '往往', '一直', '始终', '永远', '曾经', '已经',
  '正在', '曾经', '早就', '刚刚', '刚才', '本来', '原来', '其实', '实际', '事实上', '实际上',
  '总的来说', '总而言之', '总之', '简言之', '换句话说', '也就是说', '即', '换言之',
  // 英文停用词
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it', 'for', 'not', 'on',
  'with', 'he', 'as', 'you', 'do', 'at', 'this', 'but', 'his', 'by', 'from', 'they', 'we',
  'say', 'her', 'she', 'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their',
  'what', 'so', 'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me',
]);

/**
 * 中文简易分词
 * 使用字符切分 + 二元切分
 */
function tokenize(text: string): string[] {
  const tokens: string[] = [];

  // 清理文本
  const cleaned = text
    .toLowerCase()
    .replace(/[^\u4e00-\u9fa5a-zA-Z0-9]/g, ' ')
    .trim();

  // 字符切分（中文单字）
  for (let i = 0; i < cleaned.length; i++) {
    const char = cleaned[i];
    if (/[\u4e00-\u9fa5]/.test(char)) {
      tokens.push(char);
    }
  }

  // 二元切分
  for (let i = 0; i < cleaned.length - 1; i++) {
    const bigram = cleaned.substring(i, i + 2);
    if (/[\u4e00-\u9fa5]{2}/.test(bigram)) {
      tokens.push(bigram);
    }
  }

  // 英文单词
  const words = cleaned.match(/[a-zA-Z]+/g) || [];
  tokens.push(...words);

  // 数字
  const numbers = cleaned.match(/\d+/g) || [];
  tokens.push(...numbers);

  return tokens;
}

/**
 * 关键词索引服务
 */
export class KeywordIndexService {
  // 倒排索引: term -> Set<chunkId>
  private invertedIndex: Map<string, Set<string>> = new Map();
  // chunk 存储
  private chunks: Map<string, Chunk> = new Map();
  // term 频率统计 (用于 IDF 计算)
  private termFreq: Map<string, number> = new Map();
  // 总 chunk 数
  private totalChunks = 0;

  /**
   * 添加 chunk 到索引
   */
  addChunk(chunk: Chunk): void {
    if (this.chunks.has(chunk.id)) {
      // 已存在，先删除旧索引
      this.removeChunk(chunk.id);
    }

    // 分词
    const tokens = tokenize(chunk.chunkText);

    // 统计词频 (TF)
    const termCount = new Map<string, number>();
    for (const token of tokens) {
      if (STOP_WORDS.has(token)) continue;
      termCount.set(token, (termCount.get(token) || 0) + 1);
    }

    // 更新倒排索引
    for (const [term] of termCount) {
      if (!this.invertedIndex.has(term)) {
        this.invertedIndex.set(term, new Set());
        this.termFreq.set(term, 0);
      }
      this.invertedIndex.get(term)!.add(chunk.id);
      this.termFreq.set(term, this.termFreq.get(term)! + 1);
    }

    // 存储 chunk
    this.chunks.set(chunk.id, chunk);
    this.totalChunks++;
  }

  /**
   * 批量添加 chunks
   */
  addChunks(chunks: Chunk[]): void {
    for (const chunk of chunks) {
      this.addChunk(chunk);
    }
  }

  /**
   * 删除 chunk
   */
  removeChunk(chunkId: string): boolean {
    const chunk = this.chunks.get(chunkId);
    if (!chunk) return false;

    // 分词并更新倒排索引
    const tokens = tokenize(chunk.chunkText);
    const uniqueTerms = new Set(tokens);

    for (const term of uniqueTerms) {
      const index = this.invertedIndex.get(term);
      if (index) {
        index.delete(chunkId);
        if (index.size === 0) {
          this.invertedIndex.delete(term);
          this.termFreq.delete(term);
        } else {
          this.termFreq.set(term, this.termFreq.get(term)! - 1);
        }
      }
    }

    this.chunks.delete(chunkId);
    this.totalChunks--;
    return true;
  }

  /**
   * 搜索关键词
   * @param query 查询文本
   * @param topK 返回结果数量
   */
  search(query: string, topK = 20): RetrievalResult[] {
    if (this.totalChunks === 0 || !query.trim()) {
      return [];
    }

    const queryTokens = tokenize(query);
    const queryTermCount = new Map<string, number>();

    for (const token of queryTokens) {
      if (STOP_WORDS.has(token)) continue;
      queryTermCount.set(token, (queryTermCount.get(token) || 0) + 1);
    }

    // 计算每个 chunk 的 BM25 分数
    const chunkScores = new Map<string, number>();
    const k1 = 1.2; // BM25 参数
    const b = 0.75; // BM25 参数

    // 计算平均文档长度
    let totalDocLength = 0;
    for (const chunk of this.chunks.values()) {
      totalDocLength += chunk.chunkText.length;
    }
    const avgDocLength = totalDocLength / this.totalChunks || 1;

    for (const [term, queryFreq] of queryTermCount) {
      const index = this.invertedIndex.get(term);
      if (!index) continue;

      // IDF 计算
      const docFreq = index.size;
      const idf = Math.log((this.totalChunks - docFreq + 0.5) / (docFreq + 0.5) + 1);

      for (const chunkId of index) {
        const chunk = this.chunks.get(chunkId);
        if (!chunk) continue;

        // 计算 term 在文档中的频率
        const docTokens = tokenize(chunk.chunkText);
        let termFreq = 0;
        for (const t of docTokens) {
          if (t === term) termFreq++;
        }

        // BM25 公式
        const docLength = chunk.chunkText.length;
        const score = idf * ((termFreq * (k1 + 1)) / (termFreq + k1 * (1 - b + b * (docLength / avgDocLength))));

        chunkScores.set(chunkId, (chunkScores.get(chunkId) || 0) + score * queryFreq);
      }
    }

    // 排序并返回 TopK
    const sortedResults = Array.from(chunkScores.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, topK);

    return sortedResults.map(([chunkId, score]) => ({
      chunkId,
      score,
      keywordScore: score,
      chunk: this.chunks.get(chunkId),
    }));
  }

  /**
   * 获取所有 chunks
   */
  getAllChunks(): Chunk[] {
    return Array.from(this.chunks.values());
  }

  /**
   * 根据 ID 获取 chunk
   */
  getChunk(chunkId: string): Chunk | undefined {
    return this.chunks.get(chunkId);
  }

  /**
   * 获取索引统计信息
   */
  getStats(): {
    totalChunks: number;
    totalTerms: number;
    avgChunkLength: number;
  } {
    let totalLength = 0;
    for (const chunk of this.chunks.values()) {
      totalLength += chunk.chunkText.length;
    }
    return {
      totalChunks: this.totalChunks,
      totalTerms: this.invertedIndex.size,
      avgChunkLength: this.totalChunks > 0 ? totalLength / this.totalChunks : 0,
    };
  }

  /**
   * 清空索引
   */
  clear(): void {
    this.invertedIndex.clear();
    this.chunks.clear();
    this.termFreq.clear();
    this.totalChunks = 0;
  }
}

// 导出单例实例
export const keywordIndexService = new KeywordIndexService();

export default KeywordIndexService;
