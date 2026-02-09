import { ChatMessage, TimeSeriesData, NetworkAnalysis, BehaviorPattern } from '../types';

/**
 * 数据预处理工具函数
 * 统一处理各种格式的聊天数据，转换为标准格式
 */

/**
 * 标准化聊天消息数据
 * 支持多种格式的输入，转换为统一的ChatMessage格式
 */
export const normalizeMessages = (rawData: any[]): ChatMessage[] => {
  if (!rawData || !Array.isArray(rawData)) {
    throw new Error('无效的数据格式：数据必须是数组');
  }

  return rawData.map((item, index) => {
    // 尝试识别不同的数据格式
    let message: Partial<ChatMessage> = {};

    // 微信导出格式
    if (item.CreateTime && item.MsgType && item.Content) {
      message = {
        timestamp: item.CreateTime * 1000, // 微信时间戳是秒级
        sender: item.IsSend ? '我' : item.NickName || '未知用户',
        content: item.Content,
        messageType: getMessageType(item.MsgType),
      };
    }
    // JSONL格式（每行一个JSON对象）
    else if (typeof item === 'object' && item.timestamp && item.sender) {
      message = {
        timestamp: new Date(item.timestamp).getTime(),
        sender: item.sender,
        content: item.content || item.text || '',
        messageType: item.messageType || item.type || 'text',
      };
    }
    // 简单文本格式
    else if (typeof item === 'string') {
      const parts = item.split(':');
      if (parts.length >= 2) {
        message = {
          timestamp: Date.now() - (rawData.length - index) * 60000, // 模拟时间戳
          sender: parts[0].trim(),
          content: parts.slice(1).join(':').trim(),
          messageType: 'text',
        };
      }
    }

    // 确保必填字段
    return {
      timestamp: message.timestamp || Date.now(),
      sender: message.sender || '未知用户',
      content: message.content || '',
      messageType: message.messageType || 'text',
      time: message.time || new Date(message.timestamp || Date.now()).toISOString(),
    } as ChatMessage;
  }).filter(msg => msg.content && msg.content.trim().length > 0); // 过滤空消息
};

/**
 * 根据微信消息类型获取标准消息类型
 */
const getMessageType = (wechatType: number): 'text' | 'image' | 'file' | 'link' | 'voice' => {
  const typeMap: { [key: number]: 'text' | 'image' | 'file' | 'link' | 'voice' } = {
    1: 'text',      // 文本
    3: 'image',     // 图片
    34: 'voice',    // 语音
    43: 'file',     // 视频 -> 映射为 file
    47: 'image',    // 表情 -> 映射为 image
    49: 'link',     // 链接
    10000: 'text'   // 系统消息 -> 映射为 text
  };
  return typeMap[wechatType] || 'text';
};

/**
 * 生成时间序列数据
 * 按时间分组统计消息活动
 */
export const generateTimeSeriesData = (messages: ChatMessage[], interval: 'hour' | 'day' | 'week' = 'day'): TimeSeriesData[] => {
  if (!messages.length) return [];

  // 按时间间隔分组
  const grouped = messages.reduce((acc, msg) => {
    const date = new Date(msg.timestamp);
    let key: string;

    switch (interval) {
      case 'hour':
        key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()} ${date.getHours()}:00`;
        break;
      case 'week':
        const weekStart = new Date(date);
        weekStart.setDate(date.getDate() - date.getDay());
        key = `${weekStart.getFullYear()}-${weekStart.getMonth() + 1}-${weekStart.getDate()}`;
        break;
      default: // day
        key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
    }

    if (!acc[key]) {
      acc[key] = {
        messages: [],
        users: new Set(),
        sentimentSum: 0,
        keywords: new Map()
      };
    }

    acc[key].messages.push(msg);
    acc[key].users.add(msg.sender);
    
    // 简单情感分析（基于关键词）
    const sentiment = analyzeSentiment(msg.content);
    acc[key].sentimentSum += sentiment;

    // 关键词提取
    extractKeywords(msg.content).forEach(keyword => {
      acc[key].keywords.set(keyword, (acc[key].keywords.get(keyword) || 0) + 1);
    });

    return acc;
  }, {} as { [key: string]: any });

  // 转换为TimeSeriesData格式
  return Object.entries(grouped).map(([date, data]) => {
    const hotTopics = Array.from(data.keywords.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([keyword]) => keyword);

    return {
      date,
      messageCount: data.messages.length,
      activeUsers: data.users.size,
      avgSentiment: data.messages.length > 0 ? data.sentimentSum / data.messages.length : 0,
      hotTopics
    } as TimeSeriesData;
  }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
};

/**
 * 构建关系网络数据
 * 分析用户之间的互动关系
 */
export const buildRelationshipNetwork = (messages: ChatMessage[]): NetworkAnalysis => {
  const users = new Set<string>();
  const interactions = new Map<string, Map<string, number>>();

  // 收集所有用户
  messages.forEach(msg => users.add(msg.sender));

  // 初始化交互矩阵
  Array.from(users).forEach(user => {
    interactions.set(user, new Map());
  });

  // 分析回复关系（基于时间顺序和内容关联）
  for (let i = 1; i < messages.length; i++) {
    const currentMsg = messages[i];
    const prevMsg = messages[i - 1];
    
    // 如果当前消息是回复前一条消息
    if (currentMsg.sender !== prevMsg.sender && 
        currentMsg.timestamp - prevMsg.timestamp < 5 * 60 * 1000) { // 5分钟内
      const sender = currentMsg.sender;
      const receiver = prevMsg.sender;
      
      const senderMap = interactions.get(sender) || new Map();
      senderMap.set(receiver, (senderMap.get(receiver) || 0) + 1);
      interactions.set(sender, senderMap);
    }
  }

  // 转换为节点和边
  const nodes = Array.from(users).map(user => {
    const messageCount = messages.filter(msg => msg.sender === user).length;
    return {
      id: user,
      name: user,
      type: 'user' as const,
      activity: messageCount,
      influence: messageCount / messages.length,
    };
  });

  const links: any[] = [];
  interactions.forEach((targets, source) => {
    targets.forEach((weight, target) => {
      if (weight > 0) {
        links.push({
          source,
          target,
          weight,
          type: 'reply' as const,
        });
      }
    });
  });

  // 简单的社区检测
  const sortedUsers = Array.from(users).sort((a, b) => {
    const aCount = messages.filter(msg => msg.sender === a).length;
    const bCount = messages.filter(msg => msg.sender === b).length;
    return bCount - aCount;
  });

  return {
    nodes,
    links,
    communities: sortedUsers.slice(0, 3),
    centralUsers: sortedUsers.slice(0, 5),
  };
};

/**
 * 检测行为模式
 */
export const detectBehaviorPatterns = (messages: ChatMessage[]): BehaviorPattern[] => {
  const patterns: BehaviorPattern[] = [];
  
  // 活跃时段分析
  const hourStats = new Array(24).fill(0);
  messages.forEach(msg => {
    const hour = new Date(msg.timestamp).getHours();
    hourStats[hour]++;
  });

  const peakHour = hourStats.indexOf(Math.max(...hourStats));
  patterns.push({
    type: 'active_hours',
    description: `最活跃时段：${peakHour}:00-${peakHour + 1}:00`,
    data: { peakHour, hourStats },
    confidence: 0.8
  });

  // 高频用户分析
  const userStats = messages.reduce((acc, msg) => {
    acc[msg.sender] = (acc[msg.sender] || 0) + 1;
    return acc;
  }, {} as { [key: string]: number });

  const topUser = Object.entries(userStats).sort((a, b) => b[1] - a[1])[0];
  if (topUser) {
    patterns.push({
      type: 'interaction_style',
      description: `最活跃用户：${topUser[0]}（${topUser[1]}条消息）`,
      data: { topUser: topUser[0], messageCount: topUser[1] },
      confidence: 0.9
    });
  }

  // 对话模式分析
  const avgResponseTime = calculateAvgResponseTime(messages);
  if (avgResponseTime > 0) {
    patterns.push({
      type: 'response_time',
      description: `平均响应时间：${Math.round(avgResponseTime / 1000)}秒`,
      data: { avgResponseTime },
      confidence: 0.7
    });
  }

  return patterns;
};

/**
 * 简单情感分析
 */
const analyzeSentiment = (text: string): number => {
  const positiveWords = ['好', '棒', '赞', '开心', '喜欢', '支持', '感谢', '优秀', '完美', '厉害'];
  const negativeWords = ['差', '烂', '讨厌', '生气', '失望', '问题', '错误', '不好', '糟糕', '麻烦'];
  
  let score = 0;
  const words = text.split(/\s+/);
  
  words.forEach(word => {
    if (positiveWords.some(p => word.includes(p))) score += 1;
    if (negativeWords.some(n => word.includes(n))) score -= 1;
  });

  // 归一化到 -1 到 1 之间
  return Math.max(-1, Math.min(1, score / Math.max(1, words.length)));
};

/**
 * 关键词提取
 */
const extractKeywords = (text: string): string[] => {
  // 过滤常见停用词
  const stopWords = ['的', '了', '在', '是', '我', '有', '和', '就', '不', '人', '都', '一', '一个', '上', '也', '很', '到', '说', '要', '去', '你', '会', '着', '没有', '看', '好', '自己', '这个', '那个', '这样', '什么', '因为', '所以', '但是', '然后', '如果', '可以', '应该', '已经', '现在', '今天', '明天', '昨天'];
  
  const words = text
    .replace(/[^\u4e00-\u9fa5a-zA-Z0-9]/g, ' ') // 保留中英文和数字
    .split(/\s+/)
    .filter(word => 
      word.length > 1 && 
      !stopWords.includes(word) &&
      !/^\d+$/.test(word) // 过滤纯数字
    );

  return Array.from(new Set(words)).slice(0, 10); // 去重并限制数量
};

/**
 * 计算平均响应时间
 */
const calculateAvgResponseTime = (messages: ChatMessage[]): number => {
  let totalTime = 0;
  let responseCount = 0;

  for (let i = 1; i < messages.length; i++) {
    const current = messages[i];
    const previous = messages[i - 1];
    
    // 不同用户之间的消息视为回复
    if (current.sender !== previous.sender) {
      const timeDiff = current.timestamp - previous.timestamp;
      if (timeDiff > 0 && timeDiff < 10 * 60 * 1000) { // 10分钟内
        totalTime += timeDiff;
        responseCount++;
      }
    }
  }

  return responseCount > 0 ? totalTime / responseCount : 0;
};

/**
 * 数据质量检查
 */
export const validateChatData = (messages: ChatMessage[]): { isValid: boolean; issues: string[] } => {
  const issues: string[] = [];

  if (!messages.length) {
    issues.push('数据为空');
  }

  // 检查时间戳顺序
  let lastTimestamp = 0;
  let outOfOrderCount = 0;
  messages.forEach((msg, index) => {
    if (msg.timestamp < lastTimestamp && index > 0) {
      outOfOrderCount++;
    }
    lastTimestamp = msg.timestamp;
  });

  if (outOfOrderCount > messages.length * 0.1) {
    issues.push(`时间戳顺序异常：${outOfOrderCount}条消息时间顺序错误`);
  }

  // 检查重复消息
  const contentMap = new Map();
  messages.forEach(msg => {
    const key = `${msg.sender}:${msg.content}`;
    contentMap.set(key, (contentMap.get(key) || 0) + 1);
  });

  const duplicates = Array.from(contentMap.entries()).filter(([_, count]) => count > 1);
  if (duplicates.length > 0) {
    issues.push(`发现 ${duplicates.length} 组重复消息`);
  }

  // 检查用户数量
  const uniqueUsers = new Set(messages.map(msg => msg.sender));
  if (uniqueUsers.size < 2) {
    issues.push('用户数量不足，可能无法进行有效的互动分析');
  }

  return {
    isValid: issues.length === 0,
    issues
  };
};