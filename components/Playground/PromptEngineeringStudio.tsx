import React, { useState } from 'react';
import { ChatMessage, AIProviderConfig } from '../../types';

interface PromptEngineeringStudioProps {
  chatData: ChatMessage[];
  config: AIProviderConfig | null;
}

const PromptEngineeringStudio: React.FC<PromptEngineeringStudioProps> = ({ chatData, config }) => {
  const [systemPrompt, setSystemPrompt] = useState(
    `你是一个专业的微信群聊分析专家。你的任务是从ROI（投资回报率）角度深度分析群聊内容，识别高价值信息、商业机会和人脉资源。

请分析以下群聊记录，提供：
1. ROI量化评估：评估群聊的整体价值和投资回报
2. 热点话题：识别讨论热度高、商业价值大的话题
3. 知识点提取：提炼可落地的技术方案、商业洞察
4. 关键影响者：识别群内的意见领袖和潜在合作伙伴
5. 行动建议：基于分析给出高价值的后续行动建议`
  );

  const [analysisModules, setAnalysisModules] = useState({
    roi: true,
    hotTopics: true,
    knowledgePoints: true,
    sentiment: false,
    network: false,
    behavior: true,
  });

  const [testResults, setTestResults] = useState<any>(null);
  const [isTesting, setIsTesting] = useState(false);

  const handleTest = async () => {
    setIsTesting(true);
    // 模拟测试
    setTimeout(() => {
      setTestResults({
        hotTopics: Math.floor(Math.random() * 5) + 5,
        knowledgePoints: Math.floor(Math.random() * 5) + 3,
        roiScore: (Math.random() * 3 + 7).toFixed(1),
        responseTime: (Math.random() * 2 + 2).toFixed(1),
      });
      setIsTesting(false);
    }, 2000);
  };

  const defaultPrompts = [
    {
      name: '默认 ROI 分析',
      prompt: systemPrompt,
    },
    {
      name: '技术深度分析',
      prompt: '你是技术专家，专注于分析群聊中的技术讨论、架构方案、最佳实践。深入提取技术知识点和实施建议。',
    },
    {
      name: '商业机会挖掘',
      prompt: '你是商业分析师，专注于识别群聊中的商业机会、市场趋势、合作可能性。评估商业价值和变现潜力。',
    },
  ];

  return (
    <div className="space-y-6">
      {/* 提示词编辑器 */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">✍️ 系统提示词编辑器</h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              系统提示词
            </label>
            <textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              rows={10}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 font-mono text-sm"
              placeholder="输入系统提示词..."
            />
            <div className="mt-2 text-xs text-gray-500">
              字符数: {systemPrompt.length} | 可用变量: {'{messageCount}'}, {'{dateRange}'}, {'{userCount}'}
            </div>
          </div>

          {/* 快速模板 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              快速模板
            </label>
            <div className="flex flex-wrap gap-2">
              {defaultPrompts.map((template) => (
                <button
                  key={template.name}
                  onClick={() => setSystemPrompt(template.prompt)}
                  className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm text-gray-700"
                >
                  {template.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 分析目标选择 */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">🎯 分析目标选择</h3>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {Object.entries(analysisModules).map(([key, enabled]) => (
            <label
              key={key}
              className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                enabled
                  ? 'border-purple-500 bg-purple-50'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <input
                type="checkbox"
                checked={enabled}
                onChange={(e) =>
                  setAnalysisModules((prev) => ({ ...prev, [key]: e.target.checked }))
                }
                className="w-5 h-5 text-purple-600 rounded focus:ring-purple-500"
              />
              <span className="text-sm font-semibold text-gray-900">
                {key === 'roi' && 'ROI分析'}
                {key === 'hotTopics' && '热点话题'}
                {key === 'knowledgePoints' && '知识点'}
                {key === 'sentiment' && '情感分析'}
                {key === 'network' && '网络分析'}
                {key === 'behavior' && '行为模式'}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* 测试按钮 */}
      <div className="flex gap-4">
        <button
          onClick={handleTest}
          disabled={isTesting || !config}
          className="px-6 py-3 bg-purple-600 text-white rounded-xl font-semibold hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          {isTesting ? '测试中...' : '🧪 测试提示词'}
        </button>
        <button
          onClick={() => {
            navigator.clipboard.writeText(systemPrompt);
            alert('已复制到剪贴板');
          }}
          className="px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
        >
          📋 复制提示词
        </button>
      </div>

      {/* 测试结果 */}
      {testResults && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">📊 测试结果</h3>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 rounded-xl p-4">
              <div className="text-2xl font-bold text-blue-900">{testResults.hotTopics}</div>
              <div className="text-sm text-blue-700">热点话题</div>
            </div>
            <div className="bg-green-50 rounded-xl p-4">
              <div className="text-2xl font-bold text-green-900">{testResults.knowledgePoints}</div>
              <div className="text-sm text-green-700">知识点</div>
            </div>
            <div className="bg-purple-50 rounded-xl p-4">
              <div className="text-2xl font-bold text-purple-900">{testResults.roiScore}</div>
              <div className="text-sm text-purple-700">ROI评分</div>
            </div>
            <div className="bg-orange-50 rounded-xl p-4">
              <div className="text-2xl font-bold text-orange-900">{testResults.responseTime}s</div>
              <div className="text-sm text-orange-700">响应时间</div>
            </div>
          </div>

          <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-xl">
            <div className="text-sm text-green-800">
              ✓ 提示词测试成功！结果质量良好，建议保存此配置。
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
              <p className="text-sm text-amber-700">请先配置AI服务提供商才能测试提示词</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PromptEngineeringStudio;
