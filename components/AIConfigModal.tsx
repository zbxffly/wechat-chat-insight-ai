import React, { useState, useEffect } from 'react';
import { AIProviderConfig, AI_PROVIDERS } from '../types/aiProvider';

interface AIConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (config: AIProviderConfig) => void;
  currentConfig?: AIProviderConfig;
}

const AIConfigModal: React.FC<AIConfigModalProps> = ({
  isOpen,
  onClose,
  onSave,
  currentConfig
}) => {
  const [config, setConfig] = useState<AIProviderConfig>({
    provider: 'gemini',
    apiKey: '',
    model: 'gemini-3-flash-preview',
    temperature: 0.7,
    maxTokens: 4000,
    customName: '',
    headers: {}
  });

  const [showApiKey, setShowApiKey] = useState(false);

  useEffect(() => {
    if (currentConfig) {
      setConfig(currentConfig);
    }
  }, [currentConfig]);

  const handleProviderChange = (provider: string) => {
    const providerInfo = AI_PROVIDERS[provider];
    setConfig(prev => ({
      ...prev,
      provider: provider as any,
      model: providerInfo.models[0].id,
      baseUrl: providerInfo.defaultBaseUrl || '',
      customName: providerInfo.isCustom ? '' : undefined,
      apiFormat: providerInfo.apiFormat
    }));
  };

  const handleSave = () => {
    if (!config.apiKey.trim()) {
      alert('请输入API密钥');
      return;
    }
    
    if (currentProvider.isCustom) {
      if (!config.baseUrl?.trim()) {
        alert('自定义模型需要配置API基础URL');
        return;
      }
      if (!config.customName?.trim()) {
        alert('请为自定义模型设置一个名称');
        return;
      }
    }
    
    onSave(config);
    onClose();
  };

  const currentProvider = AI_PROVIDERS[config.provider];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">AI模型配置</h2>
              <p className="text-gray-500 mt-1">选择和配置您的AI服务提供商</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
            >
              <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>

          <div className="space-y-6">
            {/* Provider Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                AI服务提供商
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {Object.entries(AI_PROVIDERS).map(([key, provider]) => (
                  <button
                    key={key}
                    onClick={() => handleProviderChange(key)}
                    className={`p-4 rounded-2xl border-2 text-left transition-all ${
                      config.provider === key
                        ? 'border-green-500 bg-green-50 text-green-700'
                        : 'border-gray-200 hover:border-gray-300 text-gray-700'
                    }`}
                  >
                    <div className="font-semibold text-sm flex items-center gap-2">
                      {provider.displayName}
                      {provider.supportsCodingPlan && (
                        <span className="text-xs bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded-full">
                          Coding
                        </span>
                      )}
                      {provider.isCustom && (
                        <span className="text-xs bg-purple-100 text-purple-600 px-1.5 py-0.5 rounded-full">
                          自定义
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {provider.isCustom ? '兼容格式' : `${provider.models.length} 个模型`}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Provider Name */}
            {currentProvider.isCustom && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  自定义服务名称
                </label>
                <input
                  type="text"
                  value={config.customName || ''}
                  onChange={(e) => setConfig(prev => ({ ...prev, customName: e.target.value }))}
                  placeholder="例如：GLM Coding Plan、豆包 Coding Plan"
                  className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-2">
                  为您的自定义服务设置一个易识别的名称
                </p>
              </div>
            )}

            {/* Model Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                模型选择
              </label>
              {currentProvider.isCustom ? (
                <input
                  type="text"
                  value={config.model}
                  onChange={(e) => setConfig(prev => ({ ...prev, model: e.target.value }))}
                  placeholder="输入具体的模型名称，如：glm-4-plus"
                  className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              ) : (
                <select
                  value={config.model}
                  onChange={(e) => setConfig(prev => ({ ...prev, model: e.target.value }))}
                  className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  {currentProvider.models.map(model => (
                    <option key={model.id} value={model.id}>
                      {model.name} {model.maxTokens && `(${model.maxTokens} tokens)`}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Base URL */}
            {(currentProvider.requiresBaseUrl || currentProvider.isCustom) && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  API基础URL
                </label>
                <input
                  type="url"
                  value={config.baseUrl || ''}
                  onChange={(e) => setConfig(prev => ({ ...prev, baseUrl: e.target.value }))}
                  placeholder={currentProvider.defaultBaseUrl || 'https://api.example.com/v1'}
                  className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-2">
                  {currentProvider.isCustom 
                    ? '输入您的API服务地址，支持各种Coding Plan和自部署服务'
                    : '火山引擎需要自定义接入点URL'
                  }
                </p>
              </div>
            )}

            {/* API Key */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                API密钥
              </label>
              <div className="relative">
                <input
                  type={showApiKey ? 'text' : 'password'}
                  value={config.apiKey}
                  onChange={(e) => setConfig(prev => ({ ...prev, apiKey: e.target.value }))}
                  placeholder="输入您的API密钥"
                  className="w-full p-3 pr-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showApiKey ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"></path>
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Custom Headers for Custom Providers */}
            {currentProvider.isCustom && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  自定义请求头 (可选)
                </label>
                <div className="space-y-2">
                  {Object.entries(config.headers || {}).map(([key, value], index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={key}
                        onChange={(e) => {
                          const newHeaders = { ...config.headers };
                          delete newHeaders[key];
                          newHeaders[e.target.value] = value;
                          setConfig(prev => ({ ...prev, headers: newHeaders }));
                        }}
                        placeholder="Header名称"
                        className="flex-1 p-2 border border-gray-300 rounded-lg text-sm"
                      />
                      <input
                        type="text"
                        value={value}
                        onChange={(e) => {
                          setConfig(prev => ({
                            ...prev,
                            headers: { ...prev.headers, [key]: e.target.value }
                          }));
                        }}
                        placeholder="Header值"
                        className="flex-1 p-2 border border-gray-300 rounded-lg text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const newHeaders = { ...config.headers };
                          delete newHeaders[key];
                          setConfig(prev => ({ ...prev, headers: newHeaders }));
                        }}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                        </svg>
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setConfig(prev => ({
                        ...prev,
                        headers: { ...prev.headers, '': '' }
                      }));
                    }}
                    className="text-sm text-green-600 hover:text-green-700 flex items-center gap-1"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                    </svg>
                    添加请求头
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  某些服务可能需要特殊的请求头，如 X-API-Key 等
                </p>
              </div>
            )}

            {/* Advanced Settings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  温度 (Temperature)
                </label>
                <input
                  type="number"
                  min="0"
                  max="2"
                  step="0.1"
                  value={config.temperature || 0.7}
                  onChange={(e) => setConfig(prev => ({ ...prev, temperature: parseFloat(e.target.value) }))}
                  className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">控制输出的随机性 (0-2)</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  最大Token数
                </label>
                <input
                  type="number"
                  min="100"
                  max="32000"
                  value={config.maxTokens || 4000}
                  onChange={(e) => setConfig(prev => ({ ...prev, maxTokens: parseInt(e.target.value) }))}
                  className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">限制输出长度</p>
              </div>
            </div>

            {/* API Key Help */}
            <div className="bg-blue-50 p-4 rounded-2xl">
              <h4 className="font-semibold text-blue-800 mb-2">如何获取API密钥？</h4>
              <div className="text-sm text-blue-700 space-y-1">
                {config.provider === 'gemini' && (
                  <p>• 访问 <a href="https://ai.google.dev/" target="_blank" rel="noopener noreferrer" className="underline">Google AI Studio</a> 获取Gemini API密钥</p>
                )}
                {config.provider === 'openai' && (
                  <p>• 访问 <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" className="underline">OpenAI Platform</a> 获取API密钥</p>
                )}
                {config.provider === 'anthropic' && (
                  <p>• 访问 <a href="https://console.anthropic.com/" target="_blank" rel="noopener noreferrer" className="underline">Anthropic Console</a> 获取API密钥</p>
                )}
                {config.provider === 'glm' && (
                  <p>• 访问 <a href="https://open.bigmodel.cn/" target="_blank" rel="noopener noreferrer" className="underline">智谱AI开放平台</a> 获取API密钥</p>
                )}
                {config.provider === 'volcengine' && (
                  <p>• 访问 <a href="https://console.volcengine.com/ark" target="_blank" rel="noopener noreferrer" className="underline">火山引擎控制台</a> 获取API密钥和接入点</p>
                )}
                {config.provider === 'minimax' && (
                  <p>• 访问 <a href="https://api.minimax.chat/" target="_blank" rel="noopener noreferrer" className="underline">Minimax开放平台</a> 获取API密钥</p>
                )}
                {currentProvider.isCustom && (
                  <div className="space-y-1">
                    <p>• <strong>Coding Plan 服务：</strong></p>
                    <p className="ml-4">- GLM Coding Plan: <a href="https://open.bigmodel.cn/" target="_blank" rel="noopener noreferrer" className="underline">智谱AI</a></p>
                    <p className="ml-4">- 豆包 Coding Plan: <a href="https://console.volcengine.com/ark" target="_blank" rel="noopener noreferrer" className="underline">火山引擎</a></p>
                    <p className="ml-4">- Minimax Coding Plan: <a href="https://api.minimax.chat/" target="_blank" rel="noopener noreferrer" className="underline">Minimax</a></p>
                    <p>• <strong>自部署服务：</strong>确保API兼容OpenAI或Anthropic格式</p>
                    <p>• <strong>第三方代理：</strong>如OneAPI、FastGPT等</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-8">
            <button
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
            >
              取消
            </button>
            <button
              onClick={handleSave}
              className="flex-1 px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-medium"
            >
              保存配置
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIConfigModal;