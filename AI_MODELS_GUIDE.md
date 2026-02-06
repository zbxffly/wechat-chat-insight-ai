# AI模型配置指南

## 🤖 支持的AI服务提供商

本系统支持多种主流AI服务提供商，您可以根据需求、预算和偏好灵活选择。

## 📋 模型对比表

| 提供商 | 推荐模型 | 优势 | 适用场景 | 成本 |
|--------|----------|------|----------|------|
| **Google Gemini** | gemini-3-flash-preview | 结构化输出、多模态 | 数据分析、结构化任务 | 中等 |
| **OpenAI** | gpt-4o-mini | 强大理解能力、稳定 | 通用分析、复杂推理 | 较高 |
| **Anthropic Claude** | claude-3-5-sonnet | 优秀推理、安全性高 | 深度分析、内容理解 | 较高 |
| **智谱GLM** | glm-4-flash | 中文优化、性价比高 | 中文内容分析 | 较低 |
| **火山引擎** | doubao-pro-32k | 高性价比、低延迟 | 大规模处理 | 低 |
| **Minimax** | abab6.5s-chat | 中文表现优秀 | 中文对话、分析 | 中等 |

## 🔧 详细配置指南

### 1. Google Gemini

**获取API密钥：**
1. 访问 [Google AI Studio](https://ai.google.dev/)
2. 使用Google账号登录
3. 创建新项目或选择现有项目
4. 生成API密钥

**推荐配置：**
```json
{
  "provider": "gemini",
  "model": "gemini-3-flash-preview",
  "temperature": 0.7,
  "maxTokens": 8192
}
```

**特点：**
- ✅ 强大的结构化输出能力
- ✅ 支持JSON Schema
- ✅ 多模态能力
- ❌ 在某些地区可能不可用

### 2. OpenAI

**获取API密钥：**
1. 访问 [OpenAI Platform](https://platform.openai.com/api-keys)
2. 注册并验证账号
3. 创建API密钥
4. 充值账户余额

**推荐配置：**
```json
{
  "provider": "openai",
  "model": "gpt-4o-mini",
  "temperature": 0.7,
  "maxTokens": 4000
}
```

**特点：**
- ✅ 业界领先的语言理解
- ✅ 稳定可靠
- ✅ 丰富的模型选择
- ❌ 成本相对较高

### 3. Anthropic Claude

**获取API密钥：**
1. 访问 [Anthropic Console](https://console.anthropic.com/)
2. 注册账号并验证
3. 创建API密钥
4. 设置使用限额

**推荐配置：**
```json
{
  "provider": "anthropic",
  "model": "claude-3-5-sonnet-20241022",
  "temperature": 0.7,
  "maxTokens": 4000
}
```

**特点：**
- ✅ 优秀的推理能力
- ✅ 高安全性和可控性
- ✅ 长上下文支持
- ❌ 在某些地区访问受限

### 4. 智谱GLM

**获取API密钥：**
1. 访问 [智谱AI开放平台](https://open.bigmodel.cn/)
2. 注册并完成实名认证
3. 创建应用获取API密钥
4. 充值或使用免费额度

**推荐配置：**
```json
{
  "provider": "glm",
  "model": "glm-4-flash",
  "temperature": 0.7,
  "maxTokens": 4000
}
```

**特点：**
- ✅ 中文优化，理解准确
- ✅ 性价比高
- ✅ 国内访问稳定
- ❌ 英文能力相对较弱

### 5. 火山引擎

**获取API密钥：**
1. 访问 [火山引擎控制台](https://console.volcengine.com/ark)
2. 注册字节跳动账号
3. 创建推理接入点
4. 获取API密钥和接入点URL

**推荐配置：**
```json
{
  "provider": "volcengine",
  "model": "doubao-pro-32k",
  "baseUrl": "https://ark.cn-beijing.volces.com/api/v3",
  "temperature": 0.7,
  "maxTokens": 4000
}
```

**特点：**
- ✅ 极高性价比
- ✅ 低延迟响应
- ✅ 字节跳动技术支持
- ❌ 需要自定义接入点

### 6. Minimax

**获取API密钥：**
1. 访问 [Minimax开放平台](https://api.minimax.chat/)
2. 注册并完成认证
3. 创建应用获取API密钥
4. 充值或使用试用额度

**推荐配置：**
```json
{
  "provider": "minimax",
  "model": "abab6.5s-chat",
  "temperature": 0.7,
  "maxTokens": 4000
}
```

**特点：**
- ✅ 中文表现优秀
- ✅ 对话能力强
- ✅ 国产模型支持
- ❌ 生态相对较小

## 🎯 选择建议

### 按使用场景选择

**技术分析场景：**
- 首选：Gemini (结构化输出强)
- 备选：GPT-4o (理解能力强)

**中文内容分析：**
- 首选：GLM-4 (中文优化)
- 备选：豆包 Pro (性价比高)

**深度推理分析：**
- 首选：Claude 3.5 Sonnet (推理能力强)
- 备选：GPT-4o (综合能力强)

**成本敏感场景：**
- 首选：火山引擎豆包 (极高性价比)
- 备选：GLM-4 Flash (平衡性价比)

### 按预算选择

**高预算 (追求最佳效果)：**
1. Claude 3.5 Sonnet
2. GPT-4o
3. Gemini 1.5 Pro

**中等预算 (平衡效果和成本)：**
1. GPT-4o Mini
2. Gemini 3 Flash
3. GLM-4 Plus

**低预算 (追求性价比)：**
1. 火山引擎豆包
2. GLM-4 Flash
3. Minimax ABAB

## ⚙️ 高级配置

### Temperature 设置建议
- **0.3-0.5**：需要准确、一致的分析结果
- **0.7-0.8**：平衡创造性和准确性（推荐）
- **0.9-1.2**：需要更多创造性和多样性

### Max Tokens 设置建议
- **2000-4000**：一般分析任务
- **4000-8000**：复杂分析或长文本
- **8000+**：超长文本或详细报告

### Base URL 配置
某些服务商需要自定义Base URL：
- **火山引擎**：必须配置接入点URL
- **其他服务商**：通常使用默认URL

## 🔍 故障排除

### 常见问题

**API密钥无效：**
- 检查密钥是否正确复制
- 确认密钥是否已激活
- 检查账户余额是否充足

**网络连接问题：**
- 检查网络连接
- 尝试使用VPN（某些服务商）
- 确认服务商在当地是否可用

**配置错误：**
- 检查模型名称是否正确
- 确认Base URL格式正确
- 验证参数范围是否合理

**响应格式错误：**
- 某些模型可能不支持JSON格式
- 尝试调整Temperature参数
- 检查提示词是否合适

### 性能优化建议

1. **选择合适的模型**：根据任务复杂度选择
2. **调整参数**：优化Temperature和Max Tokens
3. **监控使用量**：避免超出配额限制
4. **备用方案**：配置多个服务商作为备选

## 📊 成本估算

以分析1000条群聊消息为例：

| 服务商 | 预估成本 | 处理时间 | 质量评分 |
|--------|----------|----------|----------|
| Gemini Flash | $0.02-0.05 | 30-60秒 | ⭐⭐⭐⭐ |
| GPT-4o Mini | $0.05-0.10 | 20-40秒 | ⭐⭐⭐⭐⭐ |
| Claude Sonnet | $0.08-0.15 | 30-60秒 | ⭐⭐⭐⭐⭐ |
| GLM-4 Flash | $0.01-0.03 | 20-40秒 | ⭐⭐⭐⭐ |
| 火山引擎豆包 | $0.005-0.01 | 15-30秒 | ⭐⭐⭐ |
| Minimax | $0.02-0.04 | 25-50秒 | ⭐⭐⭐⭐ |

*注：实际成本可能因具体使用情况而异*

---

选择合适的AI模型是获得最佳分析效果的关键。建议根据您的具体需求、预算和使用场景来选择最适合的服务提供商。