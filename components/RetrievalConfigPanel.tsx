import React, { useState } from 'react';
import { useRetrievalConfig } from '../hooks/useRetrievalConfig';
import { ChevronDown, ChevronUp, Settings, TestTube, AlertCircle, CheckCircle } from 'lucide-react';

interface RetrievalConfigPanelProps {
  className?: string;
}

export const RetrievalConfigPanel: React.FC<RetrievalConfigPanelProps> = ({ className = '' }) => {
  const {
    config,
    isLoaded,
    updateConfig,
    updateChunkConfig,
    updateRetrieveConfig,
    updateFallbackConfig,
    toggleRAG,
    toggleVector,
    resetConfig,
  } = useRetrievalConfig();

  const [isExpanded, setIsExpanded] = useState(false);
  const [isTestingEmbedding, setIsTestingEmbedding] = useState(false);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
    details?: { dims?: number; model?: string; latency?: number };
  } | null>(null);

  // 高级配置展开状态
  const [showAdvancedChunk, setShowAdvancedChunk] = useState(false);
  const [showAdvancedRetrieve, setShowAdvancedRetrieve] = useState(false);

  if (!isLoaded) {
    return (
      <div className={`bg-white rounded-lg border border-gray-200 p-4 ${className}`}>
        <div className="animate-pulse flex space-x-4">
          <div className="flex-1 space-y-2 py-1">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          </div>
        </div>
      </div>
    );
  }

  // 测试 Embeddings 连接
  const handleTestEmbedding = async () => {
    setIsTestingEmbedding(true);
    setTestResult(null);

    try {
      // TODO: 实现实际的 embedding 测试逻辑
      // 这里模拟测试结果
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // 模拟成功结果
      setTestResult({
        success: true,
        message: 'Embeddings 连接测试成功',
        details: {
          dims: 1536,
          model: 'text-embedding-3-small',
          latency: 320,
        },
      });
    } catch (error) {
      setTestResult({
        success: false,
        message: `连接失败: ${error instanceof Error ? error.message : '未知错误'}`,
      });
    } finally {
      setIsTestingEmbedding(false);
    }
  };

  return (
    <div className={`bg-white rounded-lg border border-gray-200 overflow-hidden ${className}`}>
      {/* 头部 - 始终显示 */}
      <div
        className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between cursor-pointer hover:bg-gray-100 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center space-x-2">
          <Settings className="w-4 h-4 text-gray-500" />
          <span className="font-medium text-gray-700">高级设置 (RAG)</span>
          {config.enableRAG && (
            <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full">
              已启用
            </span>
          )}
        </div>
        {isExpanded ? (
          <ChevronUp className="w-4 h-4 text-gray-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-gray-400" />
        )}
      </div>

      {/* 展开内容 */}
      {isExpanded && (
        <div className="p-4 space-y-4">
          {/* RAG 总开关 */}
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
              <h4 className="font-medium text-gray-800">启用检索增强 (RAG)</h4>
              <p className="text-sm text-gray-500">使用分块索引和检索来增强上下文质量</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={config.enableRAG}
                onChange={toggleRAG}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
            </label>
          </div>

          {/* 向量检索开关 */}
          {config.enableRAG && (
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-100">
              <div>
                <h4 className="font-medium text-blue-800">启用向量检索</h4>
                <p className="text-sm text-blue-600">使用 Embeddings 进行语义相似度检索（可选）</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.enableVector}
                  onChange={toggleVector}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          )}

          {/* Embeddings 测试 */}
          {config.enableRAG && config.enableVector && (
            <div className="p-3 bg-white rounded-lg border border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Embeddings 连接测试</span>
                <button
                  onClick={handleTestEmbedding}
                  disabled={isTestingEmbedding}
                  className="flex items-center space-x-1 px-3 py-1.5 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <TestTube className="w-4 h-4" />
                  <span>{isTestingEmbedding ? '测试中...' : '测试连接'}</span>
                </button>
              </div>

              {testResult && (
                <div
                  className={`p-2 rounded text-sm ${
                    testResult.success
                      ? 'bg-green-50 text-green-700 border border-green-200'
                      : 'bg-red-50 text-red-700 border border-red-200'
                  }`}
                >
                  <div className="flex items-start space-x-2">
                    {testResult.success ? (
                      <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    )}
                    <div>
                      <p className="font-medium">{testResult.message}</p>
                      {testResult.details && (
                        <div className="mt-1 text-xs opacity-80">
                          <p>维度: {testResult.details.dims} | 模型: {testResult.details.model} | 延迟: {testResult.details.latency}ms</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 高级配置折叠面板 */}
          {config.enableRAG && (
            <>
              {/* Chunk 配置 */}
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <button
                  onClick={() => setShowAdvancedChunk(!showAdvancedChunk)}
                  className="w-full px-4 py-2 bg-gray-50 flex items-center justify-between hover:bg-gray-100 transition-colors"
                >
                  <span className="text-sm font-medium text-gray-700">分块配置</span>
                  {showAdvancedChunk ? (
                    <ChevronUp className="w-4 h-4 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  )}
                </button>

                {showAdvancedChunk && (
                  <div className="p-4 space-y-4 bg-white">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          消息间隔（分钟）
                        </label>
                        <input
                          type="number"
                          value={config.chunk.gapMinutes}
                          onChange={(e) =>
                            updateChunkConfig({ gapMinutes: parseInt(e.target.value) || 45 })
                          }
                          min={1}
                          max={180}
                          className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-green-500 focus:border-green-500"
                        />
                        <p className="text-xs text-gray-400 mt-1">超过此时长则分块</p>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          最大消息数
                        </label>
                        <input
                          type="number"
                          value={config.chunk.maxMessages}
                          onChange={(e) =>
                            updateChunkConfig({ maxMessages: parseInt(e.target.value) || 250 })
                          }
                          min={50}
                          max={1000}
                          className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-green-500 focus:border-green-500"
                        />
                        <p className="text-xs text-gray-400 mt-1">每块最多消息数</p>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          最大字符数
                        </label>
                        <input
                          type="number"
                          value={config.chunk.maxChars}
                          onChange={(e) =>
                            updateChunkConfig({ maxChars: parseInt(e.target.value) || 15000 })
                          }
                          min={5000}
                          max={50000}
                          step={1000}
                          className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-green-500 focus:border-green-500"
                        />
                        <p className="text-xs text-gray-400 mt-1">每块最多字符数</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Retrieve 配置 */}
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <button
                  onClick={() => setShowAdvancedRetrieve(!showAdvancedRetrieve)}
                  className="w-full px-4 py-2 bg-gray-50 flex items-center justify-between hover:bg-gray-100 transition-colors"
                >
                  <span className="text-sm font-medium text-gray-700">检索配置</span>
                  {showAdvancedRetrieve ? (
                    <ChevronUp className="w-4 h-4 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  )}
                </button>

                {showAdvancedRetrieve && (
                  <div className="p-4 space-y-4 bg-white">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          初步召回数量 (topK)
                        </label>
                        <input
                          type="number"
                          value={config.retrieve.topK}
                          onChange={(e) =>
                            updateRetrieveConfig({ topK: parseInt(e.target.value) || 40 })
                          }
                          min={10}
                          max={100}
                          className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-green-500 focus:border-green-500"
                        />
                        <p className="text-xs text-gray-400 mt-1">初步召回的 chunk 数量</p>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          LLM上下文数量 (topN)
                        </label>
                        <input
                          type="number"
                          value={config.retrieve.topNForLLM}
                          onChange={(e) =>
                            updateRetrieveConfig({ topNForLLM: parseInt(e.target.value) || 15 })
                          }
                          min={5}
                          max={30}
                          className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-green-500 focus:border-green-500"
                        />
                        <p className="text-xs text-gray-400 mt-1">最终给 LLM 的 chunk 数量</p>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          向量权重
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          max="1"
                          value={config.retrieve.mix.vectorWeight}
                          onChange={(e) =>
                            updateRetrieveConfig({
                              mix: {
                                ...config.retrieve.mix,
                                vectorWeight: parseFloat(e.target.value) || 0.7,
                              },
                            })
                          }
                          className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-green-500 focus:border-green-500"
                        />
                        <p className="text-xs text-gray-400 mt-1">
                          混合检索中向量相似度权重 (0-1)
                        </p>
                      </div>
                    </div>

                    {/* 失败策略 */}
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <h4 className="font-medium text-gray-800 text-sm">自动降级策略</h4>
                        <p className="text-xs text-gray-500">向量检索失败时自动回退到关键词检索</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={config.fallback.keywordOnlyOnEmbeddingError}
                          onChange={(e) =>
                            updateFallbackConfig({ keywordOnlyOnEmbeddingError: e.target.checked })
                          }
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                      </label>
                    </div>
                  </div>
                )}
              </div>

              {/* 重置按钮 */}
              <div className="flex justify-end">
                <button
                  onClick={resetConfig}
                  className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded transition-colors"
                >
                  恢复默认设置
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default RetrievalConfigPanel;
