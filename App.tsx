
import React, { useState, useEffect } from 'react';
import { ChatMessage, AnalysisResult, AIProviderConfig } from './types';
import { AIService } from './services/aiService';
import FileUpload from './components/FileUpload';
import AnalysisDashboard from './components/AnalysisDashboard';
import ChatInterface from './components/ChatInterface';
import AIConfigModal from './components/AIConfigModal';
import ROIAnalyzer from './components/ROIAnalyzer';
import PlaygroundContainer from './components/Playground/PlaygroundContainer';

const STORAGE_KEY = 'ai_config';

const App: React.FC = () => {
  const [chatData, setChatData] = useState<ChatMessage[] | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'roi' | 'chat' | 'playground'>('dashboard');
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [config, setConfig] = useState<AIProviderConfig | null>(null);

  // 从本地存储加载配置 (优先使用Electron API, 回退到LocalStorage)
  useEffect(() => {
    const loadConfig = async () => {
      // Try Electron API first
      if (window.api) {
        try {
          const saved = await window.api.getConfig();
          if (saved) {
            setConfig(saved);
            return;
          }
        } catch (e) {
          console.error('从Electron加载配置失败:', e);
        }
      }

      // Fallback to localStorage
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          setConfig(JSON.parse(saved));
        } catch (e) {
          console.error('从LocalStorage加载配置失败:', e);
        }
      }
    };

    loadConfig();
  }, []);

  const isConfigured = !!config?.apiKey;

  const handleConfigSave = async (newConfig: AIProviderConfig) => {
    setConfig(newConfig);

    // Try Electron API first, fallback to localStorage
    if (window.api) {
      try {
        await window.api.setConfig(newConfig);
      } catch (e) {
        console.error('保存到Electron失败, 使用LocalStorage:', e);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newConfig));
      }
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newConfig));
    }
  };

  const handleDataLoaded = async (messages: ChatMessage[]) => {
    if (!config) {
      alert('请先配置AI模型');
      setShowConfigModal(true);
      return;
    }

    setIsLoading(true);
    setChatData(messages);
    try {
      const aiService = new AIService(config);
      const result = await aiService.analyzeChatHistory(messages);
      setAnalysis(result);
    } catch (error) {
      console.error("分析失败:", error);
      alert(`AI 分析失败: ${error instanceof Error ? error.message : '未知错误'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const reset = () => {
    setChatData(null);
    setAnalysis(null);
    setActiveTab('dashboard');
  };

  return (
    <div className="min-h-screen pb-20">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={reset}>
            <div className="bg-gradient-to-br from-green-500 to-emerald-600 w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-lg shadow-green-100">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z"></path>
              </svg>
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600">
              群聊洞察专家
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setShowConfigModal(true)}
              className="text-sm font-medium text-green-600 hover:text-green-700 transition-colors flex items-center gap-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
              </svg>
              配置AI
            </button>
            {chatData && (
              <button 
                onClick={reset}
                className="text-sm font-medium text-gray-400 hover:text-red-500 transition-colors flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                </svg>
                上传新日志
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 pt-12">
        {!chatData ? (
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-extrabold text-gray-900 mb-4 tracking-tight">
                挖掘 <span className="text-green-600">群聊价值</span> 最大化ROI
              </h2>
              <p className="text-lg text-gray-500">
                上传微信群聊记录，AI将从ROI角度深度分析硬核知识、热点趋势和人脉价值，助您高效获取群聊投资回报。
              </p>
            </div>

            {/* AI配置状态提示 */}
            {!isConfigured && (
              <div className="mb-8 p-4 bg-amber-50 border border-amber-200 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-semibold text-amber-800">需要配置AI模型</h4>
                    <p className="text-sm text-amber-700">请先点击右上角"配置AI"按钮设置您的AI服务提供商</p>
                  </div>
                </div>
              </div>
            )}

            <FileUpload onDataLoaded={handleDataLoaded} isLoading={isLoading} />
            
            <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
              <div className="p-6">
                <div className="w-12 h-12 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center mb-4 mx-auto md:mx-0">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                  </svg>
                </div>
                <h4 className="font-bold text-gray-800 mb-2 text-lg">ROI量化分析</h4>
                <p className="text-sm text-gray-500 leading-relaxed">从投入产出比角度评估群聊价值，识别高价值知识和商业机会。</p>
              </div>
              <div className="p-6">
                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-4 mx-auto md:mx-0">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path>
                  </svg>
                </div>
                <h4 className="font-bold text-gray-800 mb-2 text-lg">人脉价值挖掘</h4>
                <p className="text-sm text-gray-500 leading-relaxed">识别关键影响者和潜在合作伙伴，量化人脉网络的商业价值。</p>
              </div>
              <div className="p-6">
                <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center mb-4 mx-auto md:mx-0">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
                  </svg>
                </div>
                <h4 className="font-bold text-gray-800 mb-2 text-lg">趋势预判助手</h4>
                <p className="text-sm text-gray-500 leading-relaxed">基于群聊讨论预测行业热点和商业趋势，抢占先机获得竞争优势。</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="animate-in fade-in duration-500">
            {/* 标签页切换 */}
            <div className="flex bg-gray-100 p-1.5 rounded-2xl w-fit mb-8 mx-auto md:mx-0">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === 'dashboard' ? 'bg-white text-green-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                分析报告
              </button>
              <button
                onClick={() => setActiveTab('roi')}
                className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === 'roi' ? 'bg-white text-green-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                ROI分析
              </button>
              <button
                onClick={() => setActiveTab('chat')}
                className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === 'chat' ? 'bg-white text-green-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                智能问答
              </button>
              <button
                onClick={() => setActiveTab('playground')}
                className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === 'playground' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                🧪 Playground
              </button>
            </div>

            {isLoading && !analysis ? (
              <div className="flex flex-col items-center justify-center py-24">
                <div className="w-16 h-16 border-4 border-green-100 border-t-green-600 rounded-full animate-spin mb-6"></div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">正在通过 AI 研读数据...</h3>
                <p className="text-gray-500">正在分析约 {chatData.length} 条群消息，请稍等。</p>
              </div>
            ) : (
              <div className="space-y-8">
                {activeTab === 'dashboard' && analysis && (
                  <AnalysisDashboard analysis={analysis} />
                )}
                {activeTab === 'roi' && analysis && (
                  <ROIAnalyzer analysis={analysis} />
                )}
                {activeTab === 'chat' && (
                  <ChatInterface chatData={chatData} config={config} />
                )}
                {activeTab === 'playground' && (
                  <PlaygroundContainer chatData={chatData} analysis={analysis} config={config} />
                )}
              </div>
            )}
          </div>
        )}
      </main>
      
      {/* AI配置模态框 */}
      <AIConfigModal
        isOpen={showConfigModal}
        onClose={() => setShowConfigModal(false)}
        onSave={handleConfigSave}
        currentConfig={config}
      />
      
      {/* 页脚 */}
      <footer className="fixed bottom-0 left-0 right-0 py-4 bg-white/50 backdrop-blur-sm text-center text-xs text-gray-400">
        支持多种AI模型 • 隐私声明：所有文件仅在浏览器本地解析
      </footer>
    </div>
  );
};

export default App;
