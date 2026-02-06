
export interface ChatMessage {
  sender: string;
  content: string;
  time?: string;
  timestamp?: number; // 新增：时间戳用于时间序列分析
  messageType?: 'text' | 'image' | 'file' | 'link' | 'voice'; // 新增：消息类型
}

// 时间序列分析相关类型
export interface TimeSeriesData {
  date: string;
  messageCount: number;
  activeUsers: number;
  avgSentiment: number;
  hotTopics: string[];
}

// 关系网络分析相关类型
export interface RelationshipNode {
  id: string;
  name: string;
  type: 'user' | 'topic';
  activity: number;
  influence: number;
}

export interface RelationshipLink {
  source: string;
  target: string;
  weight: number;
  type: 'reply' | 'mention' | 'topic';
}

export interface NetworkAnalysis {
  nodes: RelationshipNode[];
  links: RelationshipLink[];
  communities: string[];
  centralUsers: string[];
}

// 行为模式分析相关类型
export interface BehaviorPattern {
  type: 'active_hours' | 'response_time' | 'topic_cycle' | 'interaction_style';
  description: string;
  data: any;
  confidence: number;
}

// 增强的分析结果类型
// 知识点的多种可能格式
export type KnowledgePoint = 
  | { point: string; value: string; source?: string }
  | { title: string; content: string; value?: number }
  | string;

// 行动项的多种可能格式
export type ActionItem = 
  | { action: string; owner?: string; priority?: string; description?: string }
  | { task: string; owner?: string; priority?: string; status?: string; description?: string }
  | string;

export interface AnalysisResult {
  summary: string;
  hotTopics: {
    topic: string;
    description: string;
    heat: number; // 0-100 score
    businessValue: number; // 商业价值评分 0-100
    trendPotential: number; // 趋势潜力评分 0-100
  }[];
  knowledgePoints: (string | KnowledgePoint)[];
  sentiment: string;
  sentimentScore: {
    positive: number;
    neutral: number;
    negative: number;
  };
  actionItems: (string | ActionItem)[];
  keyInfluencers: {
    name: string;
    role: string;
    activityScore: number; // 活跃度 0-100
    knowledgeValue: number; // 知识价值贡献 0-100
    networkWorth: number; // 人脉价值 0-100
    contribution?: string;
  }[];
  groupDynamics: string;
  roiInsights: string; // ROI洞察和优化建议
  
  // 新增分析维度
  timeSeries: TimeSeriesData[]; // 时间序列分析数据
  networkAnalysis: NetworkAnalysis; // 关系网络分析
  behaviorPatterns: BehaviorPattern[]; // 行为模式识别
  
  // 统计指标
  statistics: {
    totalMessages: number;
    uniqueUsers: number;
    avgMessagesPerDay: number;
    peakActivityHours: string[];
    mostActiveDay: string;
    avgResponseTime: number;
  };
}

export interface ChatInteraction {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: number;
}

// 数据预处理相关类型
export interface DataProcessingConfig {
  maxFileSize: number;
  supportedFormats: string[];
  autoNormalize: boolean;
  timeFormat: 'auto' | 'timestamp' | 'datetime';
}

// 分析配置类型
export interface AnalysisConfig {
  enableTimeSeries: boolean;
  enableNetworkAnalysis: boolean;
  enableBehaviorPatterns: boolean;
  sampleSize: number;
  minConfidence: number;
}

// 从 types/aiProvider.ts 导入 AIProviderConfig
export type { AIProviderConfig } from './types/aiProvider';
