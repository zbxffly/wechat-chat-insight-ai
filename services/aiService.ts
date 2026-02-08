import { GoogleGenAI, Type } from "@google/genai";
import { AIProviderConfig, ChatMessage, AIResponse } from '../types/aiProvider';
import { AnalysisResult } from '../types';

export class AIService {
  private config: AIProviderConfig;

  constructor(config: AIProviderConfig) {
    this.config = config;
  }

  async analyzeChatHistory(messages: any[]): Promise<AnalysisResult> {
    const targetSampleSize = 1200;
    let sampledMessages: any[] = [];

    if (messages.length <= targetSampleSize) {
      sampledMessages = messages;
    } else {
      const recentChunk = Math.floor(targetSampleSize * 0.5);
      const middleChunk = Math.floor(targetSampleSize * 0.3);
      const earlyChunk = Math.floor(targetSampleSize * 0.2);
      
      const middleIndex = Math.floor(messages.length / 2);
      
      sampledMessages = [
        ...messages.slice(0, earlyChunk),
        ...messages.slice(middleIndex - Math.floor(middleChunk / 2), middleIndex + Math.ceil(middleChunk / 2)),
        ...messages.slice(-recentChunk)
      ];
    }

    const chatContext = sampledMessages
      .map(m => `[${m.time || '未知时间'}] ${m.sender}: ${m.content}`)
      .join('\n');

    const prompt = this.buildAnalysisPrompt(chatContext);

    switch (this.config.provider) {
      case 'gemini':
        return this.analyzeWithGemini(prompt);
      case 'openai':
      case 'glm':
      case 'volcengine':
      case 'minimax':
      case 'custom-openai':
        return this.analyzeWithOpenAICompatible(prompt);
      case 'anthropic':
      case 'custom-anthropic':
        return this.analyzeWithAnthropic(prompt);
      default:
        throw new Error(`Unsupported provider: ${this.config.provider}`);
    }
  }

  async askChatQuestion(
    messages: any[],
    userQuery: string,
    history: { role: string; content: string }[]
  ): Promise<string> {
    const chatContext = messages
      .slice(-2000)
      .map(m => `${m.sender}: ${m.content}`)
      .join('\n');

    const systemMessage = `你是微信群聊智能助手。你能够根据提供的上下文回答用户的一切问题。必须使用中文回答。`;
    const userMessage = `上下文记录：\n${chatContext}\n\n用户的问题：${userQuery}`;

    switch (this.config.provider) {
      case 'gemini':
        return this.chatWithGemini(systemMessage, userMessage, history);
      case 'openai':
      case 'glm':
      case 'volcengine':
      case 'minimax':
      case 'custom-openai':
        return this.chatWithOpenAICompatible(systemMessage, userMessage, history);
      case 'anthropic':
      case 'custom-anthropic':
        return this.chatWithAnthropic(systemMessage, userMessage, history);
      default:
        throw new Error(`Unsupported provider: ${this.config.provider}`);
    }
  }

  private buildAnalysisPrompt(chatContext: string): string {
    return `你是一名资深的ROI分析专家和知识管理顾问。请从投入产出比的角度深度分析以下微信群聊记录。

**分析目标**：最大化群聊参与的ROI，重点关注硬核知识和热点内容的价值挖掘。

请以 JSON 格式输出ROI导向的分析报告，所有文本内容必须使用中文。

**核心分析维度**：
1. summary (价值摘要): 从ROI角度概括群聊的核心价值和主要收益点
2. hotTopics (热点话题): 识别具有商业价值或趋势预判意义的热门话题，包含：
   - topic: 话题名称
   - description: 价值描述
   - heat: 热度值(0-100)
   - businessValue: 商业价值评分(0-100)
   - trendPotential: 趋势潜力评分(0-100)
3. knowledgePoints (硬核知识): 提取可直接应用的技术干货、实用经验、解决方案，按价值排序
4. actionItems (高价值行动): 识别能产生实际ROI的任务、机会或跟进事项
5. keyInfluencers (关键人物): 识别知识贡献度高、影响力大的成员：
   - name: 姓名
   - role: 专业定位
   - activityScore: 活跃度(0-100)
   - knowledgeValue: 知识价值贡献(0-100)
   - networkWorth: 人脉价值(0-100)
6. sentiment (情绪指数): 群体情绪对知识分享和合作的影响
7. sentimentScore (情绪量化): positive, neutral, negative百分比
8. groupDynamics (协作效率): 群组在知识共享和问题解决方面的效率评估
9. roiInsights (ROI洞察): 参与此群聊的投入产出分析和优化建议

**重点关注**：
- 技术解决方案和最佳实践
- 行业趋势和商业机会
- 工具推荐和资源分享
- 专业经验和踩坑总结
- 合作机会和人脉价值

待分析内容：
${chatContext}`;
  }

  private async analyzeWithGemini(prompt: string): Promise<AnalysisResult> {
    const ai = new GoogleGenAI({ apiKey: this.config.apiKey });

    const response = await ai.models.generateContent({
      model: this.config.model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            hotTopics: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  topic: { type: Type.STRING },
                  description: { type: Type.STRING },
                  heat: { type: Type.NUMBER },
                  businessValue: { type: Type.NUMBER },
                  trendPotential: { type: Type.NUMBER }
                },
                required: ["topic", "description", "heat", "businessValue", "trendPotential"]
              }
            },
            knowledgePoints: { type: Type.ARRAY, items: { type: Type.STRING } },
            actionItems: { type: Type.ARRAY, items: { type: Type.STRING } },
            keyInfluencers: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  role: { type: Type.STRING },
                  activityScore: { type: Type.NUMBER },
                  knowledgeValue: { type: Type.NUMBER },
                  networkWorth: { type: Type.NUMBER }
                },
                required: ["name", "role", "activityScore", "knowledgeValue", "networkWorth"]
              }
            },
            sentiment: { type: Type.STRING },
            sentimentScore: {
              type: Type.OBJECT,
              properties: {
                positive: { type: Type.NUMBER },
                neutral: { type: Type.NUMBER },
                negative: { type: Type.NUMBER }
              },
              required: ["positive", "neutral", "negative"]
            },
            groupDynamics: { type: Type.STRING },
            roiInsights: { type: Type.STRING }
          },
          required: ["summary", "hotTopics", "knowledgePoints", "actionItems", "keyInfluencers", "sentiment", "sentimentScore", "groupDynamics", "roiInsights"]
        }
      }
    });

    try {
      const parsed = JSON.parse(response.text || "{}");
      return this.normalizeAnalysisResult(parsed);
    } catch (e) {
      console.error("解析 Gemini 响应失败:", response.text);
      throw new Error("AI 返回了无效的数据格式。");
    }
  }

  private async analyzeWithOpenAICompatible(prompt: string): Promise<AnalysisResult> {
    const baseUrl = this.config.baseUrl || this.getDefaultBaseUrl();

    // 构建请求头
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.config.apiKey}`,
    };

    // 添加自定义请求头
    if (this.config.headers) {
      Object.assign(headers, this.config.headers);
    }

    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: this.config.model,
        messages: [
          {
            role: 'user',
            content: prompt + '\n\n请确保返回有效的JSON格式，不要包含任何其他文本。'
          }
        ],
        temperature: this.config.temperature || 0.7,
        max_tokens: this.config.maxTokens || 4000,
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`API请求失败: ${response.status} ${error}`);
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;

    if (!content) {
      throw new Error('AI 返回了空的响应');
    }

    try {
      // 清理可能的 markdown 代码块标记
      let cleanContent = content.trim();
      if (cleanContent.startsWith('```json')) {
        cleanContent = cleanContent.slice(7);
      } else if (cleanContent.startsWith('```')) {
        cleanContent = cleanContent.slice(3);
      }
      if (cleanContent.endsWith('```')) {
        cleanContent = cleanContent.slice(0, -3);
      }
      cleanContent = cleanContent.trim();

      const parsed = JSON.parse(cleanContent);
      return this.normalizeAnalysisResult(parsed);
    } catch (e) {
      console.error("解析响应失败:", content);
      throw new Error("AI 返回了无效的数据格式。");
    }
  }

  private async analyzeWithAnthropic(prompt: string): Promise<AnalysisResult> {
    const baseUrl = this.config.baseUrl || 'https://api.anthropic.com';
    
    // 构建请求头
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.config.apiKey}`,
      'anthropic-version': '2023-06-01'
    };

    // 添加自定义请求头
    if (this.config.headers) {
      Object.assign(headers, this.config.headers);
    }
    
    const response = await fetch(`${baseUrl}/v1/messages`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: this.config.model,
        max_tokens: this.config.maxTokens || 4000,
        temperature: this.config.temperature || 0.7,
        messages: [
          {
            role: 'user',
            content: prompt + '\n\n请确保返回有效的JSON格式，不要包含任何其他文本。'
          }
        ]
      })
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`API请求失败: ${response.status} ${error}`);
    }

    const data = await response.json();
    const content = data.content[0]?.text;

    if (!content) {
      throw new Error('AI 返回了空的响应');
    }

    try {
      // 清理可能的 markdown 代码块标记
      let cleanContent = content.trim();
      if (cleanContent.startsWith('```json')) {
        cleanContent = cleanContent.slice(7);
      } else if (cleanContent.startsWith('```')) {
        cleanContent = cleanContent.slice(3);
      }
      if (cleanContent.endsWith('```')) {
        cleanContent = cleanContent.slice(0, -3);
      }
      cleanContent = cleanContent.trim();

      const parsed = JSON.parse(cleanContent);
      return this.normalizeAnalysisResult(parsed);
    } catch (e) {
      console.error("解析响应失败:", content);
      throw new Error("AI 返回了无效的数据格式。");
    }
  }

  private async chatWithGemini(systemMessage: string, userMessage: string, history: any[]): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: this.config.apiKey });
    
    const chat = ai.chats.create({
      model: this.config.model,
      config: {
        systemInstruction: systemMessage
      }
    });

    const response = await chat.sendMessage({ message: userMessage });
    return response.text || "抱歉，我无法生成回复。";
  }

  private async chatWithOpenAICompatible(systemMessage: string, userMessage: string, history: any[]): Promise<string> {
    const baseUrl = this.config.baseUrl || this.getDefaultBaseUrl();
    
    const messages: ChatMessage[] = [
      { role: 'system', content: systemMessage },
      ...history.map(h => ({ role: h.role as 'user' | 'assistant', content: h.content })),
      { role: 'user', content: userMessage }
    ];

    // 构建请求头
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.config.apiKey}`,
    };

    // 添加自定义请求头
    if (this.config.headers) {
      Object.assign(headers, this.config.headers);
    }

    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: this.config.model,
        messages,
        temperature: this.config.temperature || 0.7,
        max_tokens: this.config.maxTokens || 2000
      })
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`API请求失败: ${response.status} ${error}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || "抱歉，我无法生成回复。";
  }

  private async chatWithAnthropic(systemMessage: string, userMessage: string, history: any[]): Promise<string> {
    const baseUrl = this.config.baseUrl || 'https://api.anthropic.com';
    
    const messages: ChatMessage[] = [
      ...history.map(h => ({ role: h.role as 'user' | 'assistant', content: h.content })),
      { role: 'user', content: `${systemMessage}\n\n${userMessage}` }
    ];

    // 构建请求头
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.config.apiKey}`,
      'anthropic-version': '2023-06-01'
    };

    // 添加自定义请求头
    if (this.config.headers) {
      Object.assign(headers, this.config.headers);
    }

    const response = await fetch(`${baseUrl}/v1/messages`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: this.config.model,
        max_tokens: this.config.maxTokens || 2000,
        temperature: this.config.temperature || 0.7,
        messages
      })
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`API请求失败: ${response.status} ${error}`);
    }

    const data = await response.json();
    return data.content[0]?.text || "抱歉，我无法生成回复。";
  }

  private getDefaultBaseUrl(): string {
    switch (this.config.provider) {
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
        return '';
    }
  }

  private normalizeAnalysisResult(data: any): AnalysisResult {
    // Handle ROI insights that might be returned as an object with Chinese keys
    let roiInsights = '';
    if (typeof data.roiInsights === 'string') {
      roiInsights = data.roiInsights;
    } else if (typeof data.roiInsights === 'object' && data.roiInsights !== null) {
      // Extract content from Chinese keys or any keys in the object
      const insights = [];
      const processValue = (val: any): string => {
        if (typeof val === 'string') return val;
        if (typeof val === 'number') return String(val);
        if (typeof val === 'boolean') return String(val);
        if (Array.isArray(val)) return val.join(', ');
        if (typeof val === 'object' && val !== null) {
          return JSON.stringify(val, null, 2);
        }
        return String(val ?? '');
      };

      // Handle specific Chinese keys
      const chineseKeyMap: Record<string, string> = {
        '投入分析': '投入分析',
        '产出分析': '产出分析',
        '优化建议': '优化建议'
      };

      Object.entries(data.roiInsights).forEach(([key, value]) => {
        const label = chineseKeyMap[key] || key;
        insights.push(`${label}：${processValue(value)}`);
      });
      roiInsights = insights.join('\n\n');
    } else {
      roiInsights = String(data.roiInsights ?? '');
    }

    // Ensure sentimentScore has all required fields
    const sentimentScore = {
      positive: data.sentimentScore?.positive || 0,
      neutral: data.sentimentScore?.neutral || 0,
      negative: data.sentimentScore?.negative || 0
    };

    // Normalize knowledgePoints to array with validated formats
    const knowledgePoints = Array.isArray(data.knowledgePoints)
      ? data.knowledgePoints.map((item: any) => {
          // If it's a string, keep it as is
          if (typeof item === 'string') return item;
          // If it's an object, validate it has required keys
          if (typeof item === 'object' && item !== null) {
            // Has point/value/source format
            if ('point' in item) return item;
            // Has title/content/value format
            if ('title' in item) return item;
            // Unknown object format, convert to string
            return JSON.stringify(item);
          }
          // Fallback to string
          return String(item ?? '');
        })
      : [];

    // Normalize actionItems to array with validated formats
    const actionItems = Array.isArray(data.actionItems)
      ? data.actionItems.map((item: any) => {
          // If it's a string, keep it as is
          if (typeof item === 'string') return item;
          // If it's an object, validate it has required keys
          if (typeof item === 'object' && item !== null) {
            // Has action field
            if ('action' in item) return item;
            // Has task field
            if ('task' in item) return item;
            // Unknown object format, convert to string
            return JSON.stringify(item);
          }
          // Fallback to string
          return String(item ?? '');
        })
      : [];

    // Normalize hotTopics
    const hotTopics = Array.isArray(data.hotTopics)
      ? data.hotTopics.map((topic: any) => ({
          topic: topic.topic || topic.name || topic.title || '',
          description: topic.description || topic.desc || '',
          heat: typeof topic.heat === 'number' ? topic.heat : 50,
          businessValue: typeof topic.businessValue === 'number' ? topic.businessValue : 50,
          trendPotential: typeof topic.trendPotential === 'number' ? topic.trendPotential : 50
        }))
      : [];

    // Normalize keyInfluencers
    const keyInfluencers = Array.isArray(data.keyInfluencers)
      ? data.keyInfluencers.map((inf: any) => ({
          name: inf.name || inf.username || '',
          role: inf.role || inf.position || '',
          activityScore: typeof inf.activityScore === 'number' ? inf.activityScore : 50,
          knowledgeValue: typeof inf.knowledgeValue === 'number' ? inf.knowledgeValue : 50,
          networkWorth: typeof inf.networkWorth === 'number' ? inf.networkWorth : 50,
          contribution: inf.contribution || ''
        }))
      : [];

    // Ensure required fields with defaults
    return {
      summary: data.summary || '',
      hotTopics,
      knowledgePoints,
      sentiment: data.sentiment || '',
      sentimentScore,
      actionItems,
      keyInfluencers,
      groupDynamics: data.groupDynamics || '',
      roiInsights,
      // Add empty defaults for enhanced analysis fields
      timeSeries: data.timeSeries || [],
      networkAnalysis: data.networkAnalysis || {
        nodes: [],
        links: [],
        communities: [],
        centralUsers: []
      },
      behaviorPatterns: data.behaviorPatterns || [],
      statistics: data.statistics || {
        totalMessages: 0,
        uniqueUsers: 0,
        avgMessagesPerDay: 0,
        peakActivityHours: [],
        mostActiveDay: '',
        avgResponseTime: 0
      }
    };
  }
}