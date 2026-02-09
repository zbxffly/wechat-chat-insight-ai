import React, { useState, useEffect } from 'react';
import { AnalysisResult } from '../../types';

interface AnalysisInspectorProps {
  analysis: AnalysisResult | null;
}

interface AnalysisHistory {
  id: string;
  timestamp: number;
  analysis: AnalysisResult;
}

const AnalysisInspector: React.FC<AnalysisInspectorProps> = ({ analysis }) => {
  const [history, setHistory] = useState<AnalysisHistory[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'summary' | 'json' | 'diff'>('summary');

  // 保存当前分析到历史
  useEffect(() => {
    if (analysis) {
      const newEntry: AnalysisHistory = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        analysis,
      };
      setHistory(prev => [newEntry, ...prev].slice(0, 10)); // 保留最近10条
      setSelectedId(newEntry.id);
    }
  }, [analysis]);

  const selectedAnalysis = history.find(h => h.id === selectedId)?.analysis;
  const previousAnalysis = history[1]?.analysis;

  return (
    <div className="space-y-6">
      {/* 历史记录选择 */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">🔬 分析结果检查器</h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              分析历史 ({history.length} 条记录)
            </label>
            <select
              value={selectedId || ''}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500"
            >
              {history.map((h) => (
                <option key={h.id} value={h.id}>
                  {new Date(h.timestamp).toLocaleString('zh-CN')}
                </option>
              ))}
            </select>
          </div>

          {/* 视图模式切换 */}
          <div className="flex gap-2">
            {(['summary', 'json', 'diff'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  viewMode === mode
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {mode === 'summary' && '📊 摘要'}
                {mode === 'json' && '📄 JSON'}
                {mode === 'diff' && '🔄 对比'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 内容显示 */}
      {selectedAnalysis && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          {viewMode === 'summary' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 rounded-xl p-4">
                  <div className="text-2xl font-bold text-blue-900">
                    {selectedAnalysis.hotTopics?.length || 0}
                  </div>
                  <div className="text-sm text-blue-700">热点话题</div>
                </div>
                <div className="bg-green-50 rounded-xl p-4">
                  <div className="text-2xl font-bold text-green-900">
                    {selectedAnalysis.knowledgePoints?.length || 0}
                  </div>
                  <div className="text-sm text-green-700">知识点</div>
                </div>
                <div className="bg-purple-50 rounded-xl p-4">
                  <div className="text-2xl font-bold text-purple-900">
                    {selectedAnalysis.keyInfluencers?.length || 0}
                  </div>
                  <div className="text-sm text-purple-700">关键影响者</div>
                </div>
                <div className="bg-orange-50 rounded-xl p-4">
                  <div className="text-2xl font-bold text-orange-900">
                    {selectedAnalysis.roiInsights?.overallScore?.toFixed(1) || 'N/A'}
                  </div>
                  <div className="text-sm text-orange-700">ROI评分</div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-gray-900 mb-2">分析摘要</h4>
                <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-700">
                  {selectedAnalysis.summary}
                </div>
              </div>
            </div>
          )}

          {viewMode === 'json' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="font-semibold text-gray-900">原始 JSON 数据</h4>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(JSON.stringify(selectedAnalysis, null, 2));
                    alert('已复制到剪贴板');
                  }}
                  className="text-sm px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700"
                >
                  📋 复制
                </button>
              </div>
              <pre className="bg-gray-900 text-gray-100 rounded-xl p-4 text-xs overflow-x-auto max-h-96 overflow-y-auto">
                {JSON.stringify(selectedAnalysis, null, 2)}
              </pre>
            </div>
          )}

          {viewMode === 'diff' && previousAnalysis && (
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-900">与上次分析对比</h4>

              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-700">热点话题数</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">
                      {previousAnalysis.hotTopics?.length || 0}
                    </span>
                    <span className="text-gray-400">→</span>
                    <span className="text-sm font-semibold text-gray-900">
                      {selectedAnalysis.hotTopics?.length || 0}
                    </span>
                    <span className={`text-sm font-semibold ${
                      (selectedAnalysis.hotTopics?.length || 0) > (previousAnalysis.hotTopics?.length || 0)
                        ? 'text-green-600'
                        : 'text-red-600'
                    }`}>
                      {(selectedAnalysis.hotTopics?.length || 0) - (previousAnalysis.hotTopics?.length || 0) > 0 ? '+' : ''}
                      {(selectedAnalysis.hotTopics?.length || 0) - (previousAnalysis.hotTopics?.length || 0)}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-700">知识点数</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">
                      {previousAnalysis.knowledgePoints?.length || 0}
                    </span>
                    <span className="text-gray-400">→</span>
                    <span className="text-sm font-semibold text-gray-900">
                      {selectedAnalysis.knowledgePoints?.length || 0}
                    </span>
                    <span className={`text-sm font-semibold ${
                      (selectedAnalysis.knowledgePoints?.length || 0) > (previousAnalysis.knowledgePoints?.length || 0)
                        ? 'text-green-600'
                        : 'text-red-600'
                    }`}>
                      {(selectedAnalysis.knowledgePoints?.length || 0) - (previousAnalysis.knowledgePoints?.length || 0) > 0 ? '+' : ''}
                      {(selectedAnalysis.knowledgePoints?.length || 0) - (previousAnalysis.knowledgePoints?.length || 0)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {viewMode === 'diff' && !previousAnalysis && (
            <div className="text-center py-8 text-gray-500">
              没有历史记录可供对比
            </div>
          )}
        </div>
      )}

      {!selectedAnalysis && (
        <div className="bg-gray-50 rounded-2xl border border-gray-200 p-12 text-center">
          <div className="text-gray-400 mb-2">📊</div>
          <div className="text-gray-600">暂无分析结果</div>
        </div>
      )}
    </div>
  );
};

export default AnalysisInspector;
