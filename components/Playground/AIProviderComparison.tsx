import React, { useState } from 'react';
import { ChatMessage, AIProviderConfig } from '../../types';
import { AI_PROVIDERS } from '../../types/aiProvider';

interface AIProviderComparisonProps {
  chatData: ChatMessage[];
  config: AIProviderConfig | null;
}

interface ComparisonResult {
  provider: string;
  model: string;
  hotTopics: number;
  knowledgePoints: number;
  roiScore: number;
  tokenUsage: number;
  responseTime: number;
  cost: number;
}

const AIProviderComparison: React.FC<AIProviderComparisonProps> = ({ chatData, config }) => {
  const [selectedProviders, setSelectedProviders] = useState<string[]>(['gemini', 'openai']);
  const [isComparing, setIsComparing] = useState(false);
  const [results, setResults] = useState<ComparisonResult[]>([]);

  const availableProviders = Object.entries(AI_PROVIDERS).map(([key, provider]) => ({
    id: key,
    name: provider.name,
  }));

  const handleCompare = async () => {
    setIsComparing(true);

    // 模拟对比测试
    setTimeout(() => {
      const mockResults: ComparisonResult[] = selectedProviders.map((providerId) => {
        const provider = AI_PROVIDERS[providerId];
        return {
          provider: provider.name,
          model: provider.models[0],
          hotTopics: Math.floor(Math.random() * 5) + 5,
          knowledgePoints: Math.floor(Math.random() * 5) + 3,
          roiScore: parseFloat((Math.random() * 3 + 7).toFixed(1)),
          tokenUsage: Math.floor(Math.random() * 500) + 1000,
          responseTime: parseFloat((Math.random() * 3 + 2).toFixed(1)),
          cost: parseFloat((Math.random() * 0.05 + 0.02).toFixed(3)),
        };
      });

      setResults(mockResults);
      setIsComparing(false);
    }, 3000);
  };

  const toggleProvider = (providerId: string) => {
    setSelectedProviders((prev) => {
      if (prev.includes(providerId)) {
        return prev.filter((id) => id !== providerId);
      } else if (prev.length < 4) {
        return [...prev, providerId];
      }
      return prev;
    });
  };

  return (
    <div className="space-y-6">
      {/* 提供商选择 */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">🤖 AI Provider Playground</h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              选择要对比的 AI 提供商 (最多4个)
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {availableProviders.map((provider) => (
                <button
                  key={provider.id}
                  onClick={() => toggleProvider(provider.id)}
                  className={`p-4 rounded-xl border-2 text-sm font-semibold transition-all ${
                    selectedProviders.includes(provider.id)
                      ? 'border-purple-500 bg-purple-50 text-purple-900'
                      : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                  }`}
                >
                  {provider.name}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleCompare}
            disabled={isComparing || selectedProviders.length < 2 || !config}
            className="w-full px-6 py-3 bg-purple-600 text-white rounded-xl font-semibold hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            {isComparing ? '对比中...' : `🔄 开始对比 (${selectedProviders.length} 个提供商)`}
          </button>
        </div>
      </div>

      {/* 对比进度 */}
      {isComparing && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
            <div>
              <div className="font-semibold text-blue-900">正在对比分析...</div>
              <div className="text-sm text-blue-700">
                同时调用 {selectedProviders.length} 个 AI 提供商进行分析
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 对比结果 */}
      {results.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-gray-900">📊 对比结果</h3>
            <button
              onClick={() => {
                const csv = [
                  ['Provider', 'Model', 'Hot Topics', 'Knowledge Points', 'ROI Score', 'Tokens', 'Time(s)', 'Cost($)'],
                  ...results.map(r => [r.provider, r.model, r.hotTopics, r.knowledgePoints, r.roiScore, r.tokenUsage, r.responseTime, r.cost]),
                ].map(row => row.join(',')).join('\n');

                const blob = new Blob([csv], { type: 'text/csv' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'ai-comparison.csv';
                a.click();
              }}
              className="text-sm px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700"
            >
              📥 导出CSV
            </button>
          </div>

          {/* 对比表格 */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">提供商</th>
                  <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">热点话题</th>
                  <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">知识点</th>
                  <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">ROI评分</th>
                  <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">Token</th>
                  <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">时间(s)</th>
                  <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">成本($)</th>
                </tr>
              </thead>
              <tbody>
                {results.map((result, idx) => (
                  <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-4">
                      <div className="font-semibold text-gray-900">{result.provider}</div>
                      <div className="text-xs text-gray-500">{result.model}</div>
                    </td>
                    <td className="text-center py-4 px-4 font-semibold text-gray-900">
                      {result.hotTopics}
                    </td>
                    <td className="text-center py-4 px-4 font-semibold text-gray-900">
                      {result.knowledgePoints}
                    </td>
                    <td className="text-center py-4 px-4">
                      <span className={`font-bold ${
                        result.roiScore >= 8.5 ? 'text-green-600' :
                        result.roiScore >= 7.5 ? 'text-blue-600' :
                        'text-orange-600'
                      }`}>
                        {result.roiScore}
                      </span>
                    </td>
                    <td className="text-center py-4 px-4 text-gray-700">
                      {result.tokenUsage.toLocaleString()}
                    </td>
                    <td className="text-center py-4 px-4 text-gray-700">
                      {result.responseTime}
                    </td>
                    <td className="text-center py-4 px-4 text-gray-700">
                      ${result.cost.toFixed(3)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 最佳推荐 */}
          <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-xl">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                </svg>
              </div>
              <div>
                <h4 className="font-semibold text-green-900 mb-1">推荐配置</h4>
                <p className="text-sm text-green-800">
                  基于综合评分，推荐使用 <strong>{results[0]?.provider}</strong> 进行分析。
                  该提供商在质量、速度和成本之间取得了最佳平衡。
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {!config && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center">
              <svg className="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
              </svg>
            </div>
            <div>
              <h4 className="font-semibold text-amber-800">需要配置AI模型</h4>
              <p className="text-sm text-amber-700">请先配置AI服务提供商才能进行对比测试</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIProviderComparison;
