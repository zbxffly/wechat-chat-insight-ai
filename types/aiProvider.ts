export interface AIProviderConfig {
  provider: 'gemini' | 'openai' | 'anthropic' | 'glm' | 'volcengine' | 'minimax' | 'custom-openai' | 'custom-anthropic';
  apiKey: string;
  baseUrl?: string;
  model: string;
  maxTokens?: number;
  temperature?: number;
  // 自定义配置
  customName?: string;
  apiFormat?: 'openai' | 'anthropic';
  headers?: Record<string, string>;
}

export interface AIProvider {
  name: string;
  displayName: string;
  models: AIModel[];
  requiresBaseUrl: boolean;
  defaultBaseUrl?: string;
  isCustom?: boolean;
  apiFormat?: 'openai' | 'anthropic';
  supportsCodingPlan?: boolean;
}

export interface AIModel {
  id: string;
  name: string;
  description?: string;
  maxTokens?: number;
}

export const AI_PROVIDERS: Record<string, AIProvider> = {
  gemini: {
    name: 'gemini',
    displayName: 'Google Gemini',
    requiresBaseUrl: false,
    models: [
      { id: 'gemini-3-flash-preview', name: 'Gemini 3 Flash Preview', maxTokens: 8192 },
      { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', maxTokens: 2097152 },
      { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', maxTokens: 1048576 }
    ]
  },
  openai: {
    name: 'openai',
    displayName: 'OpenAI',
    requiresBaseUrl: false,
    defaultBaseUrl: 'https://api.openai.com/v1',
    models: [
      { id: 'gpt-4o', name: 'GPT-4o', maxTokens: 128000 },
      { id: 'gpt-4o-mini', name: 'GPT-4o Mini', maxTokens: 128000 },
      { id: 'gpt-4-turbo', name: 'GPT-4 Turbo', maxTokens: 128000 },
      { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', maxTokens: 16385 }
    ]
  },
  anthropic: {
    name: 'anthropic',
    displayName: 'Anthropic Claude',
    requiresBaseUrl: false,
    defaultBaseUrl: 'https://api.anthropic.com',
    models: [
      { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet', maxTokens: 200000 },
      { id: 'claude-3-5-haiku-20241022', name: 'Claude 3.5 Haiku', maxTokens: 200000 },
      { id: 'claude-3-opus-20240229', name: 'Claude 3 Opus', maxTokens: 200000 }
    ]
  },
  glm: {
    name: 'glm',
    displayName: '智谱GLM',
    requiresBaseUrl: false,
    defaultBaseUrl: 'https://open.bigmodel.cn/api/paas/v4',
    models: [
      { id: 'glm-4-plus', name: 'GLM-4 Plus', maxTokens: 128000 },
      { id: 'glm-4-0520', name: 'GLM-4', maxTokens: 128000 },
      { id: 'glm-4-air', name: 'GLM-4 Air', maxTokens: 128000 },
      { id: 'glm-4-airx', name: 'GLM-4 AirX', maxTokens: 8192 },
      { id: 'glm-4-flash', name: 'GLM-4 Flash', maxTokens: 128000 }
    ]
  },
  volcengine: {
    name: 'volcengine',
    displayName: '火山引擎',
    requiresBaseUrl: true,
    defaultBaseUrl: 'https://ark.cn-beijing.volces.com/api/v3',
    models: [
      { id: 'doubao-pro-4k', name: '豆包 Pro 4K', maxTokens: 4096 },
      { id: 'doubao-pro-32k', name: '豆包 Pro 32K', maxTokens: 32768 },
      { id: 'doubao-pro-128k', name: '豆包 Pro 128K', maxTokens: 128000 },
      { id: 'doubao-lite-4k', name: '豆包 Lite 4K', maxTokens: 4096 },
      { id: 'doubao-lite-32k', name: '豆包 Lite 32K', maxTokens: 32768 }
    ]
  },
  minimax: {
    name: 'minimax',
    displayName: 'Minimax',
    requiresBaseUrl: false,
    defaultBaseUrl: 'https://api.minimax.chat/v1',
    supportsCodingPlan: true,
    models: [
      { id: 'abab6.5s-chat', name: 'ABAB 6.5s Chat', maxTokens: 245760 },
      { id: 'abab6.5-chat', name: 'ABAB 6.5 Chat', maxTokens: 245760 },
      { id: 'abab5.5s-chat', name: 'ABAB 5.5s Chat', maxTokens: 8192 },
      { id: 'abab5.5-chat', name: 'ABAB 5.5 Chat', maxTokens: 16384 }
    ]
  },
  'custom-openai': {
    name: 'custom-openai',
    displayName: '自定义 (OpenAI格式)',
    requiresBaseUrl: true,
    isCustom: true,
    apiFormat: 'openai',
    supportsCodingPlan: true,
    models: [
      { id: 'custom-model', name: '自定义模型', description: '请在配置中指定具体模型名称' }
    ]
  },
  'custom-anthropic': {
    name: 'custom-anthropic',
    displayName: '自定义 (Anthropic格式)',
    requiresBaseUrl: true,
    isCustom: true,
    apiFormat: 'anthropic',
    supportsCodingPlan: true,
    models: [
      { id: 'custom-model', name: '自定义模型', description: '请在配置中指定具体模型名称' }
    ]
  }
};

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AIResponse {
  content: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}