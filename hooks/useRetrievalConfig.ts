import { useState, useEffect, useCallback } from 'react';
import {
  RetrievalConfig,
  DEFAULT_RETRIEVAL_CONFIG,
  RETRIEVAL_CONFIG_KEY,
} from '../types/retrieval';

/**
 * 获取默认配置（从 localStorage 或默认值）
 */
const getDefaultConfig = (): RetrievalConfig => {
  if (typeof window === 'undefined') {
    return DEFAULT_RETRIEVAL_CONFIG;
  }
  try {
    const stored = localStorage.getItem(RETRIEVAL_CONFIG_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      // 合并默认配置，确保新字段存在
      return { ...DEFAULT_RETRIEVAL_CONFIG, ...parsed };
    }
  } catch (error) {
    console.error('Failed to load retrieval config:', error);
  }
  return DEFAULT_RETRIEVAL_CONFIG;
};

/**
 * 保存配置到 localStorage
 */
const saveConfig = (config: RetrievalConfig): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(RETRIEVAL_CONFIG_KEY, JSON.stringify(config));
  } catch (error) {
    console.error('Failed to save retrieval config:', error);
  }
};

/**
 * Hook for managing retrieval configuration
 */
export function useRetrievalConfig() {
  const [config, setConfigState] = useState<RetrievalConfig>(getDefaultConfig);
  const [isLoaded, setIsLoaded] = useState(false);

  // 初始化时从 localStorage 加载
  useEffect(() => {
    setConfigState(getDefaultConfig());
    setIsLoaded(true);
  }, []);

  // 配置变化时保存到 localStorage
  useEffect(() => {
    if (isLoaded) {
      saveConfig(config);
    }
  }, [config, isLoaded]);

  /**
   * 更新完整配置
   */
  const setConfig = useCallback((newConfig: RetrievalConfig) => {
    setConfigState(newConfig);
  }, []);

  /**
   * 更新部分配置
   */
  const updateConfig = useCallback((partial: Partial<RetrievalConfig>) => {
    setConfigState((prev) => ({ ...prev, ...partial }));
  }, []);

  /**
   * 更新 chunk 配置
   */
  const updateChunkConfig = useCallback((chunkPartial: Partial<RetrievalConfig['chunk']>) => {
    setConfigState((prev) => ({
      ...prev,
      chunk: { ...prev.chunk, ...chunkPartial },
    }));
  }, []);

  /**
   * 更新 retrieve 配置
   */
  const updateRetrieveConfig = useCallback((retrievePartial: Partial<RetrievalConfig['retrieve']>) => {
    setConfigState((prev) => ({
      ...prev,
      retrieve: { ...prev.retrieve, ...retrievePartial },
    }));
  }, []);

  /**
   * 更新 fallback 配置
   */
  const updateFallbackConfig = useCallback((fallbackPartial: Partial<RetrievalConfig['fallback']>) => {
    setConfigState((prev) => ({
      ...prev,
      fallback: { ...prev.fallback, ...fallbackPartial },
    }));
  }, []);

  /**
   * 重置为默认配置
   */
  const resetConfig = useCallback(() => {
    setConfigState(DEFAULT_RETRIEVAL_CONFIG);
  }, []);

  /**
   * 切换 RAG 启用状态
   */
  const toggleRAG = useCallback(() => {
    setConfigState((prev) => ({ ...prev, enableRAG: !prev.enableRAG }));
  }, []);

  /**
   * 切换向量检索启用状态
   */
  const toggleVector = useCallback(() => {
    setConfigState((prev) => ({ ...prev, enableVector: !prev.enableVector }));
  }, []);

  return {
    config,
    isLoaded,
    setConfig,
    updateConfig,
    updateChunkConfig,
    updateRetrieveConfig,
    updateFallbackConfig,
    resetConfig,
    toggleRAG,
    toggleVector,
  };
}

export default useRetrievalConfig;
