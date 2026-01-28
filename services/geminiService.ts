
import { GoogleGenAI, Type } from "@google/genai";
import { ChatMessage, AnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: (process.env as any).GEMINI_API_KEY || '' });

export const analyzeChatHistory = async (messages: ChatMessage[]): Promise<AnalysisResult> => {
  const targetSampleSize = 1200; // 增加样本量以获得更准确的ROI分析
  let sampledMessages: ChatMessage[] = [];

  if (messages.length <= targetSampleSize) {
    sampledMessages = messages;
  } else {
    // 优化采样策略：更多关注最新和最活跃的时段
    const recentChunk = Math.floor(targetSampleSize * 0.5); // 50%最新消息
    const middleChunk = Math.floor(targetSampleSize * 0.3); // 30%中间活跃时段
    const earlyChunk = Math.floor(targetSampleSize * 0.2);  // 20%早期消息
    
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

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `你是一名资深的ROI分析专家和知识管理顾问。请从投入产出比的角度深度分析以下微信群聊记录。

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
    ${chatContext}`,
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
    return JSON.parse(response.text || "{}") as AnalysisResult;
  } catch (e) {
    console.error("解析 Gemini 响应失败:", response.text);
    throw new Error("AI 返回了无效的数据格式。");
  }
};

export const askChatQuestion = async (
  messages: ChatMessage[],
  userQuery: string,
  history: { role: string; content: string }[]
): Promise<string> => {
  const chatContext = messages
    .slice(-2000) 
    .map(m => `${m.sender}: ${m.content}`)
    .join('\n');

  const chat = ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: `你是微信群聊智能助手。你能够根据提供的上下文回答用户的一切问题。必须使用中文回答。`
    }
  });

  const messageWithContext = `上下文记录：\n${chatContext}\n\n用户的问题：${userQuery}`;
  const response = await chat.sendMessage({ message: messageWithContext });
  return response.text || "抱歉，我无法生成回复。";
};
