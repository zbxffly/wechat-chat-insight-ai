
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, ChatInteraction, AIProviderConfig } from '../types';
import { AIService } from '../services/aiService';

interface ChatInterfaceProps {
  chatData: ChatMessage[];
  config?: AIProviderConfig | null;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ chatData, config }) => {
  const [messages, setMessages] = useState<ChatInteraction[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    if (!config) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: '请先配置AI模型后再使用问答功能。',
        timestamp: Date.now()
      }]);
      return;
    }

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage, timestamp: Date.now() }]);
    setIsLoading(true);

    try {
      const aiService = new AIService(config);
      const answer = await aiService.askChatQuestion(chatData, userMessage, messages);
      setMessages(prev => [...prev, { role: 'assistant', content: answer, timestamp: Date.now() }]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: `抱歉，遇到了问题：${error instanceof Error ? error.message : '未知错误'}。请检查AI配置或稍后重试。`,
        timestamp: Date.now()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[650px] bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="px-6 py-4 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-green-600 p-2 rounded-lg text-white">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path>
            </svg>
          </div>
          <div>
            <h3 className="font-bold text-gray-800">深度问答与溯源</h3>
            <p className="text-xs text-gray-500">基于 {chatData.length} 条聊天记录</p>
          </div>
        </div>
        <span className="text-xs text-gray-400 font-medium bg-white px-3 py-1.5 rounded-full border border-gray-100">
          {config ? `${config.provider} • ${config.model}` : '未配置AI'}
        </span>
      </div>

      <div ref={scrollRef} className="flex-grow overflow-y-auto p-6 space-y-6 custom-scrollbar">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
            <div className="bg-gray-50 p-6 rounded-full mb-4">
              <svg className="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
              </svg>
            </div>
            <p className="text-gray-500 font-medium">您可以询问关于群聊记录的任何细节</p>
            <div className="mt-6 flex flex-wrap justify-center gap-2 max-w-md">
              {["大家对最近的项目有什么看法？", "总结一下群里的主要矛盾点。", "列出群里分享过的所有技术文章链接。", "谁是群里最活跃的人？"].map(hint => (
                <button 
                  key={hint} 
                  onClick={() => setInput(hint)}
                  className="text-xs px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded-xl text-gray-500 transition-colors border border-gray-100"
                >
                  {hint}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] px-5 py-3.5 rounded-2xl ${
              m.role === 'user' 
                ? 'bg-green-600 text-white rounded-tr-none shadow-md shadow-green-50' 
                : 'bg-gray-100 text-gray-800 rounded-tl-none'
            }`}>
              <p className="text-sm whitespace-pre-wrap leading-relaxed">{m.content}</p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-50 px-5 py-4 rounded-2xl rounded-tl-none animate-pulse border border-gray-100">
              <div className="flex gap-1.5">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce delay-75"></div>
                <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce delay-150"></div>
              </div>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="p-4 bg-gray-50 border-t border-gray-100">
        <div className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="输入您想问的问题..."
            disabled={isLoading}
            className="w-full bg-white text-gray-900 border border-gray-200 rounded-2xl px-5 py-4 pr-14 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all disabled:opacity-50 placeholder:text-gray-400"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="absolute right-3 p-2.5 bg-green-600 text-white rounded-xl transition-all shadow-md shadow-green-100 hover:bg-green-700 disabled:bg-gray-300 disabled:shadow-none"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path>
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatInterface;
