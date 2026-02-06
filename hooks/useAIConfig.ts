import { useState, useEffect } from 'react';
import { AIProviderConfig } from '../types/aiProvider';

const DEFAULT_CONFIG: AIProviderConfig = {
  provider: 'gemini',
  apiKey: '',
  model: 'gemini-3-flash-preview',
  temperature: 0.7,
  maxTokens: 4000
};

const STORAGE_KEY = 'ai_config';

export const useAIConfig = () => {
  const [config, setConfig] = useState<AIProviderConfig>(DEFAULT_CONFIG);
  const [isConfigured, setIsConfigured] = useState(false);

  // 从localStorage加载配置
  useEffect(() => {
    try {
      const savedConfig = localStorage.getItem(STORAGE_KEY);
      if (savedConfig) {
        const parsedConfig = JSON.parse(savedConfig);
        setConfig(parsedConfig);
        setIsConfigured(!!parsedConfig.apiKey);
      }
    } catch (error) {
      console.error('Failed to load AI config:', error);
    }
  }, []);

  // 保存配置到localStorage
  const saveConfig = (newConfig: AIProviderConfig) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newConfig));
      setConfig(newConfig);
      setIsConfigured(!!newConfig.apiKey);
    } catch (error) {
      console.error('Failed to save AI config:', error);
      throw new Error('保存配置失败');
    }
  };

  // 清除配置
  const clearConfig = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      setConfig(DEFAULT_CONFIG);
      setIsConfigured(false);
    } catch (error) {
      console.error('Failed to clear AI config:', error);
    }
  };

  // 验证配置是否完整
  const validateConfig = (configToValidate?: AIProviderConfig): boolean => {
    const targetConfig = configToValidate || config;
    
    if (!targetConfig.apiKey?.trim()) {
      return false;
    }

    if (!targetConfig.model?.trim()) {
      return false;
    }

    // 火山引擎需要baseUrl
    if (targetConfig.provider === 'volcengine' && !targetConfig.baseUrl?.trim()) {
      return false;
    }

    // 自定义模型需要baseUrl和customName
    if ((targetConfig.provider === 'custom-openai' || targetConfig.provider === 'custom-anthropic')) {
      if (!targetConfig.baseUrl?.trim() || !targetConfig.customName?.trim()) {
        return false;
      }
    }

    return true;
  };

  return {
    config,
    isConfigured: isConfigured && validateConfig(),
    saveConfig,
    clearConfig,
    validateConfig
  };
};