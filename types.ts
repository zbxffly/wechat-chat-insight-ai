
export interface ChatMessage {
  sender: string;
  content: string;
  time?: string;
}

export interface AnalysisResult {
  summary: string;
  hotTopics: {
    topic: string;
    description: string;
    heat: number; // 0-100 score
    businessValue: number; // 商业价值评分 0-100
    trendPotential: number; // 趋势潜力评分 0-100
  }[];
  knowledgePoints: string[];
  sentiment: string;
  sentimentScore: {
    positive: number;
    neutral: number;
    negative: number;
  };
  actionItems: string[];
  keyInfluencers: {
    name: string;
    role: string;
    activityScore: number; // 活跃度 0-100
    knowledgeValue: number; // 知识价值贡献 0-100
    networkWorth: number; // 人脉价值 0-100
  }[];
  groupDynamics: string;
  roiInsights: string; // ROI洞察和优化建议
}

export interface ChatInteraction {
  role: 'user' | 'assistant';
  content: string;
}
