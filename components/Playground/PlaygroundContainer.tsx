import React, { useState } from 'react';
import { ChatMessage, AnalysisResult, AIProviderConfig } from '../../types';
import RAGRetrievalLab from './RAGRetrievalLab';
import AnalysisInspector from './AnalysisInspector';
import MessageSamplingVisualizer from './MessageSamplingVisualizer';
import PromptEngineeringStudio from './PromptEngineeringStudio';
import AIProviderComparison from './AIProviderComparison';

interface PlaygroundContainerProps {
  chatData: ChatMessage[];
  analysis: AnalysisResult | null;
  config: AIProviderConfig | null;
}

type PlaygroundTab = 'rag' | 'inspector' | 'sampling' | 'prompt' | 'comparison';

const PlaygroundContainer: React.FC<PlaygroundContainerProps> = ({
  chatData,
  analysis,
  config,
}) => {
  const [activeTab, setActiveTab] = useState<PlaygroundTab>('rag');

  const tabs = [
    { id: 'rag' as const, label: 'RAG检索实验室', icon: '🔍' },
    { id: 'inspector' as const, label: '分析检查器', icon: '🔬' },
    { id: 'sampling' as const, label: '消息采样', icon: '📊' },
    { id: 'prompt' as const, label: '提示词工程', icon: '✍️' },
    { id: 'comparison' as const, label: 'AI对比', icon: '🤖' },
  ];

  return (
    <div className="space-y-6">
      {/* 顶部说明 */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-2xl p-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center text-2xl">
            🧪
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              AI 分析 Playground
            </h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              实验和调试核心功能：测试 RAG 检索参数、对比 AI 提供商、优化消息采样策略、改进提示词工程。
              所有配置可实时预览效果，帮助您找到最佳分析配置。
            </p>
          </div>
        </div>
      </div>

      {/* Tab 切换 */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-200'
                : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab 内容 */}
      <div className="animate-in fade-in duration-300">
        {activeTab === 'rag' && (
          <RAGRetrievalLab chatData={chatData} config={config} />
        )}
        {activeTab === 'inspector' && (
          <AnalysisInspector analysis={analysis} />
        )}
        {activeTab === 'sampling' && (
          <MessageSamplingVisualizer chatData={chatData} />
        )}
        {activeTab === 'prompt' && (
          <PromptEngineeringStudio chatData={chatData} config={config} />
        )}
        {activeTab === 'comparison' && (
          <AIProviderComparison chatData={chatData} config={config} />
        )}
      </div>
    </div>
  );
};

export default PlaygroundContainer;
