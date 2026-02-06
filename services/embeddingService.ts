import { AIProviderConfig } from '../types/aiProvider';

/**
 * Embedding 配置
 */
export interface EmbeddingConfig {
  /** 提供商配置 */
  provider: AIProviderConfig;
  /** Embedding 模型名称 */
  model: string;
  /** 批处理大小 */
  batchSize: number;
  /** 超时时间（毫秒） */
  timeout: number;
  /** 重试次数 */
  maxRetries: number;
}

/**
 * Embedding 结果
 */
export interface EmbeddingResult {
  /** 输入文本 */
  input: string;
  /** 向量数据 */
  embedding: number[];
  /** 维度 */
  dimensions: number;
  /** 使用的模型 */
  model: string;
}

/**
 * Embedding 错误类型
 */
export class EmbeddingError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number,
    public response?: any
  ) {
    super(message);
    this.name = 'EmbeddingError';
  }
}

/**
 * 默认配置
 */
const DEFAULT_CONFIG: Partial<EmbeddingConfig> = {
  batchSize: 10,
  timeout: 30000,
  maxRetries: 3,
};

/**
 * Embedding 服务
 */
export class EmbeddingService {
  private config: EmbeddingConfig;

  constructor(config: Partial<EmbeddingConfig> & { provider: AIProviderConfig }) {
    this.config = { ...DEFAULT_CONFIG, ...config } as EmbeddingConfig;
  }

  /**
   * 更新配置
   */
  updateConfig(config: Partial<EmbeddingConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * 获取 Embedding API 的 base URL
   */
  private getBaseUrl(): string {
    const { provider } = this.config;

    // 如果配置了 baseUrl，直接使用
    if (provider.baseUrl) {
      return provider.baseUrl.replace(/\/$/, ''); // 移除末尾斜杠
    }

    // 根据 provider 类型返回默认 URL
    switch (provider.provider) {
      case 'openai':
        return 'https://api.openai.com/v1';
      case 'glm':
        return 'https://open.bigmodel.cn/api/paas/v4';
      case 'volcengine':
        return 'https://ark.cn-beijing.volces.com/api/v3';
      case 'minimax':
        return 'https://api.minimax.chat/v1';
      case 'anthropic':
        return 'https://api.anthropic.com';
      default:
        throw new EmbeddingError(
          `Unknown provider: ${provider.provider}`,
          'UNKNOWN_PROVIDER'
        );
    }
  }

  /**
   * 调用 Embedding API
   */
  private async callEmbeddingAPI(inputs: string[]): Promise<EmbeddingResult[]> {
    const baseUrl = this.getBaseUrl();
    const url = `${baseUrl}/embeddings`;

    const { provider, model, timeout } = this.config;

    // 构建请求体
    const body: any = {
      model: model,
      input: inputs,
    };

    // 构建 headers
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${provider.apiKey}`,
    };

    // 添加自定义 headers（如果有）
    if (provider.headers) {
      Object.assign(headers, provider.headers);
    }

    // 发送请求
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new EmbeddingError(
          errorData.error?.message || `HTTP error ${response.status}`,
          'API_ERROR',
          response.status,
          errorData
        );
      }

      const data = await response.json();

      // 解析响应
      if (!data.data || !Array.isArray(data.data)) {
        throw new EmbeddingError(
          'Invalid response format: missing data array',
          'INVALID_RESPONSE',
          response.status,
          data
        );
      }

      // 按 index 排序
      const sortedData = data.data.sort((a: any, b: any) => a.index - b.index);

      return sortedData.map((item: any, idx: number) => ({
        input: inputs[item.index || idx],
        embedding: item.embedding,
        dimensions: item.embedding?.length || 0,
        model: data.model || model,
      }));

    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof EmbeddingError) {
        throw error;
      }

      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new EmbeddingError(
            'Request timeout',
            'TIMEOUT',
            408
          );
        }
        throw new EmbeddingError(
          error.message,
          'NETWORK_ERROR'
        );
      }

      throw new EmbeddingError(
        'Unknown error',
        'UNKNOWN_ERROR'
      );
    }
  }

  /**
   * 获取单个文本的 embedding（带重试）
   */
  async embed(input: string): Promise<EmbeddingResult> {
    const results = await this.embedBatch([input]);
    return results[0];
  }

  /**
   * 批量获取 embedding（带重试和批处理）
   */
  async embedBatch(inputs: string[]): Promise<EmbeddingResult[]> {
    const { batchSize, maxRetries } = this.config;
    const results: EmbeddingResult[] = [];

    // 分批处理
    for (let i = 0; i < inputs.length; i += batchSize) {
      const batch = inputs.slice(i, i + batchSize);

      // 重试逻辑
      let lastError: Error | undefined;
      for (let attempt = 0; attempt < maxRetries; attempt++) {
        try {
          const batchResults = await this.callEmbeddingAPI(batch);
          results.push(...batchResults);
          break;
        } catch (error) {
          lastError = error as Error;
          if (attempt < maxRetries - 1) {
            // 指数退避
            const delay = Math.pow(2, attempt) * 1000;
            await new Promise(resolve => setTimeout(resolve, delay));
          }
        }
      }

      if (lastError && results.length === 0) {
        throw lastError;
      }
    }

    return results;
  }

  /**
   * 测试 Embedding API 连接
   */
  async testConnection(): Promise<{
    success: boolean;
    message: string;
    details?: {
      dims?: number;
      model?: string;
      latency?: number;
    };
  }> {
    const startTime = Date.now();
    const testText = '这是一个测试文本';

    try {
      const result = await this.embed(testText);
      const latency = Date.now() - startTime;

      return {
        success: true,
        message: 'Embeddings 连接测试成功',
        details: {
          dims: result.dimensions,
          model: result.model,
          latency,
        },
      };
    } catch (error) {
      const latency = Date.now() - startTime;

      if (error instanceof EmbeddingError) {
        return {
          success: false,
          message: `连接失败: ${error.message} (代码: ${error.code})`,
          details: {
            latency,
          },
        };
      }

      return {
        success: false,
        message: `连接失败: ${error instanceof Error ? error.message : '未知错误'}`,
        details: {
          latency,
        },
      };
    }
  }
}

// 导出单例实例创建函数
export function createEmbeddingService(
  config: Partial<EmbeddingConfig> & { provider: AIProviderConfig }
): EmbeddingService {
  return new EmbeddingService(config);
}

export default EmbeddingService;
