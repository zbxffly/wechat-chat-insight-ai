import React, { useState, useEffect } from 'react';
import { ChatMessage, AIProviderConfig } from '../../types';
import { RetrievalConfig, DEFAULT_RETRIEVAL_CONFIG, RetrievalResult } from '../../types/retrieval';
import { RAGService, RAGQueryResult } from '../../services/ragService';
import { EmbeddingService } from '../../services/embeddingService';

interface RAGRetrievalLabProps {
  chatData: ChatMessage[];
  config: AIProviderConfig | null;
}

const RAGRetrievalLab: React.FC<RAGRetrievalLabProps> = ({ chatData, config }) => {
  const [query, setQuery] = useState('如何提升用户留存率？');
  const [retrievalConfig, setRetrievalConfig] = useState<RetrievalConfig>(DEFAULT_RETRIEVAL_CONFIG);
  const [ragService, setRagService] = useState<RAGService | null>(null);
  const [queryResult, setQueryResult] = useState<RAGQueryResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [processStats, setProcessStats] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  // 初始化 RAG 服务
  useEffect(() => {
    const initRAG = async () => {
      setIsProcessing(true);
      setError(null);

      try {
        // 创建 embedding 配置（如果启用向量检索）
        let embeddingConfig = undefined;
        if (retrievalConfig.enableVector && config) {
          embeddingConfig = {
            provider: config.provider,
            apiKey: config.apiKey,
            baseUrl: config.baseUrl,
            model: config.model,
          };
        }

        const service = new RAGService({
          retrievalConfig,
          embeddingConfig,
        });

        // 处理消息
        const result = await service.processMessages(chatData);
        setProcessStats(result);
        setRagService(service);
      } catch (err) {
        console.error('RAG 初始化失败:', err);
        setError(err instanceof Error ? err.message : '初始化失败');
      } finally {
        setIsProcessing(false);
      }
    };

    if (chatData.length > 0) {
      initRAG();
    }
  }, [chatData, retrievalConfig.enableVector, retrievalConfig.chunk, config]);

  // 执行检索
  const handleSearch = async () => {
    if (!ragService || !query.trim()) return;

    setIsSearching(true);
    setError(null);

    try {
      const result = await ragService.query(query, 'qa', {
        enableVector: retrievalConfig.enableVector,
        topK: retrievalConfig.retrieve.topK,
        similarityThreshold: 0.6,
      });
      setQueryResult(result);
    } catch (err) {
      console.error('检索失败:', err);
      setError(err instanceof Error ? err.message : '检索失败');
    } finally {
      setIsSearching(false);
    }
  };

  // 更新配置
  const updateConfig = (updates: Partial<RetrievalConfig>) => {
    setRetrievalConfig(prev => ({
      ...prev,
      ...updates,
      retrieve: {
        ...prev.retrieve,
        ...(updates.retrieve || {}),
        mix: {
          ...prev.retrieve.mix,
          ...(updates.retrieve?.mix || {}),
        },
      },
    }));
  };

  return (
    <div className="space-y-6">
      {/* 查询输入 */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">🔍 RAG 检索配置</h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              查询内容
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="输入您的查询..."
                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                disabled={isProcessing || isSearching}
              />
              <button
                onClick={handleSearch}
                disabled={isProcessing || isSearching || !ragService}
                className="px-6 py-2.5 bg-purple-600 text-white rounded-xl font-semibold hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                {isSearching ? '检索中...' : '🔍 搜索'}
              </button>
            </div>
          </div>

          {/* 快速查询示例 */}
          <div className="flex flex-wrap gap-2">
            <span className="text-xs text-gray-500">快速查询:</span>
            {['如何提升用户留存率？', '有哪些技术方案？', '讨论了什么商业模式？'].map((example) => (
              <button
                key={example}
                onClick={() => setQuery(example)}
                className="text-xs px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700 transition-colors"
              >
                {example}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 检索参数配置 */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">⚙️ 检索参数</h3>

        <div className="space-y-6">
          {/* 启用向量检索 */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
            <div>
              <div className="font-semibold text-gray-900">启用向量检索</div>
              <div className="text-sm text-gray-500">使用 AI embedding 进行语义搜索</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={retrievalConfig.enableVector}
                onChange={(e) => updateConfig({ enableVector: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
            </label>
          </div>

          {/* 向量/关键词权重 */}
          {retrievalConfig.enableVector && (
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">
                    向量搜索权重
                  </label>
                  <span className="text-sm font-semibold text-purple-600">
                    {Math.round(retrievalConfig.retrieve.mix.vectorWeight * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={retrievalConfig.retrieve.mix.vectorWeight * 100}
                  onChange={(e) => {
                    const vectorWeight = parseInt(e.target.value) / 100;
                    updateConfig({
                      retrieve: {
                        ...retrievalConfig.retrieve,
                        mix: {
                          vectorWeight,
                          keywordWeight: 1 - vectorWeight,
                        },
                      },
                    });
                  }}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
                />
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">
                    关键词权重
                  </label>
                  <span className="text-sm font-semibold text-blue-600">
                    {Math.round(retrievalConfig.retrieve.mix.keywordWeight * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={retrievalConfig.retrieve.mix.keywordWeight * 100}
                  onChange={(e) => {
                    const keywordWeight = parseInt(e.target.value) / 100;
                    updateConfig({
                      retrieve: {
                        ...retrievalConfig.retrieve,
                        mix: {
                          keywordWeight,
                          vectorWeight: 1 - keywordWeight,
                        },
                      },
                    });
                  }}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>
            </div>
          )}

          {/* Top-K */}
          <div>
            <div className="flex justify-between mb-2">
              <label className="text-sm font-medium text-gray-700">
                Top-K (召回数量)
              </label>
              <span className="text-sm font-semibold text-gray-900">
                {retrievalConfig.retrieve.topK}
              </span>
            </div>
            <input
              type="range"
              min="5"
              max="100"
              step="5"
              value={retrievalConfig.retrieve.topK}
              onChange={(e) => updateConfig({
                retrieve: {
                  ...retrievalConfig.retrieve,
                  topK: parseInt(e.target.value),
                },
              })}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-green-600"
            />
          </div>

          {/* Chunk 配置 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                分块间隔 (分钟)
              </label>
              <input
                type="number"
                value={retrievalConfig.chunk.gapMinutes}
                onChange={(e) => updateConfig({
                  chunk: {
                    ...retrievalConfig.chunk,
                    gapMinutes: parseInt(e.target.value) || 45,
                  },
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                最大消息数
              </label>
              <input
                type="number"
                value={retrievalConfig.chunk.maxMessages}
                onChange={(e) => updateConfig({
                  chunk: {
                    ...retrievalConfig.chunk,
                    maxMessages: parseInt(e.target.value) || 250,
                  },
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                最大字符数
              </label>
              <input
                type="number"
                value={retrievalConfig.chunk.maxChars}
                onChange={(e) => updateConfig({
                  chunk: {
                    ...retrievalConfig.chunk,
                    maxChars: parseInt(e.target.value) || 15000,
                  },
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 处理状态 */}
      {isProcessing && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
            <div>
              <div className="font-semibold text-blue-900">正在处理消息...</div>
              <div className="text-sm text-blue-700">分块、索引、生成摘要中</div>
            </div>
          </div>
        </div>
      )}

      {/* 处理统计 */}
      {processStats && !isProcessing && (
        <div className="bg-green-50 border border-green-200 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-green-900 mb-4">📊 处理统计</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl p-4">
              <div className="text-2xl font-bold text-gray-900">{processStats.chunks.length}</div>
              <div className="text-sm text-gray-600">Chunks</div>
            </div>
            <div className="bg-white rounded-xl p-4">
              <div className="text-2xl font-bold text-gray-900">{processStats.chunkSummaries?.length || 0}</div>
              <div className="text-sm text-gray-600">摘要</div>
            </div>
            <div className="bg-white rounded-xl p-4">
              <div className="text-2xl font-bold text-gray-900">{processStats.daySummaries?.length || 0}</div>
              <div className="text-sm text-gray-600">日摘要</div>
            </div>
            <div className="bg-white rounded-xl p-4">
              <div className="text-2xl font-bold text-gray-900">
                {processStats.vectorIndexBuilt ? '✓' : '✗'}
              </div>
              <div className="text-sm text-gray-600">向量索引</div>
            </div>
          </div>
          {processStats.vectorStats && (
            <div className="mt-4 text-sm text-gray-600">
              向量索引: {processStats.vectorStats.totalIndexed} 成功, {processStats.vectorStats.totalFailed} 失败
            </div>
          )}
        </div>
      )}

      {/* 错误提示 */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
              <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </div>
            <div>
              <div className="font-semibold text-red-900">错误</div>
              <div className="text-sm text-red-700">{error}</div>
            </div>
          </div>
        </div>
      )}

      {/* 检索结果 */}
      {queryResult && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">📊 检索结果可视化</h3>

          {/* 统计信息 */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-purple-50 rounded-xl p-4">
              <div className="text-2xl font-bold text-purple-900">{queryResult.stats.keywordResults}</div>
              <div className="text-sm text-purple-700">关键词命中</div>
            </div>
            <div className="bg-blue-50 rounded-xl p-4">
              <div className="text-2xl font-bold text-blue-900">{queryResult.stats.vectorResults}</div>
              <div className="text-sm text-blue-700">向量命中</div>
            </div>
            <div className="bg-green-50 rounded-xl p-4">
              <div className="text-2xl font-bold text-green-900">{queryResult.stats.totalResults}</div>
              <div className="text-sm text-green-700">合并结果</div>
            </div>
            <div className="bg-orange-50 rounded-xl p-4">
              <div className="text-2xl font-bold text-orange-900">{queryResult.stats.contextLength}</div>
              <div className="text-sm text-orange-700">上下文长度</div>
            </div>
          </div>

          {/* 检索结果列表 */}
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-900">检索到的 Chunks (Top {Math.min(5, queryResult.retrievalResults.length)})</h4>
            {queryResult.retrievalResults.slice(0, 5).map((result, idx) => (
              <div key={result.chunkId} className="border border-gray-200 rounded-xl p-4 hover:border-purple-300 transition-colors">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center text-xs font-bold">
                      {idx + 1}
                    </span>
                    <span className="text-sm font-semibold text-gray-900">
                      Chunk #{result.chunkId.slice(0, 8)}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-purple-600">
                      {(result.score * 100).toFixed(1)}%
                    </div>
                    <div className="text-xs text-gray-500">综合得分</div>
                  </div>
                </div>

                {/* 分数详情 */}
                <div className="flex gap-4 mb-3">
                  {result.vectorScore !== undefined && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-600">向量:</span>
                      <span className="text-sm font-semibold text-blue-600">
                        {(result.vectorScore * 100).toFixed(1)}%
                      </span>
                    </div>
                  )}
                  {result.keywordScore !== undefined && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-600">关键词:</span>
                      <span className="text-sm font-semibold text-green-600">
                        {(result.keywordScore * 100).toFixed(1)}%
                      </span>
                    </div>
                  )}
                </div>

                {/* Chunk 内容预览 */}
                {result.chunk && (
                  <div className="bg-gray-50 rounded-lg p-3">
                    <div className="text-xs text-gray-500 mb-2">
                      {result.chunk.startTime && new Date(result.chunk.startTime).toLocaleString('zh-CN')} •
                      {result.chunk.stats.messageCount} 条消息 •
                      {result.chunk.participants.length} 人参与
                    </div>
                    <div className="text-sm text-gray-700 line-clamp-3">
                      {result.chunk.chunkText.slice(0, 200)}...
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* 上下文预览 */}
          <div className="mt-6">
            <h4 className="font-semibold text-gray-900 mb-3">组装的上下文 (前 500 字符)</h4>
            <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-700 font-mono whitespace-pre-wrap">
              {queryResult.context.slice(0, 500)}...
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RAGRetrievalLab;
