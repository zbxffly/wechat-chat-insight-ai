# 自定义模型配置指南

## 🎯 概述

本系统支持配置任何兼容OpenAI或Anthropic API格式的自定义模型服务，包括：
- 各大厂商的Coding Plan服务
- 自部署的开源模型
- 第三方API代理服务
- 企业内部AI服务

## 🚀 支持的Coding Plan服务

### 1. 智谱GLM Coding Plan

**配置步骤：**
1. 选择"自定义 (OpenAI格式)"
2. 设置服务名称：`GLM Coding Plan`
3. API基础URL：`https://open.bigmodel.cn/api/paas/v4`
4. 模型名称：`glm-4-plus` 或 `glm-4-flash`
5. API密钥：从智谱AI控制台获取

**特点：**
- ✅ 中文优化，理解准确
- ✅ 代码生成能力强
- ✅ 性价比极高
- ✅ 支持长上下文

### 2. 火山引擎豆包 Coding Plan

**配置步骤：**
1. 选择"自定义 (OpenAI格式)"
2. 设置服务名称：`豆包 Coding Plan`
3. API基础URL：`https://ark.cn-beijing.volces.com/api/v3`
4. 模型名称：`doubao-pro-32k` 或 `doubao-lite-32k`
5. API密钥：从火山引擎控制台获取

**特点：**
- ✅ 字节跳动技术
- ✅ 极高性价比
- ✅ 低延迟响应
- ✅ 代码理解优秀

### 3. Minimax Coding Plan

**配置步骤：**
1. 选择"自定义 (OpenAI格式)"
2. 设置服务名称：`Minimax Coding Plan`
3. API基础URL：`https://api.minimax.chat/v1`
4. 模型名称：`abab6.5s-chat` 或 `abab6.5-chat`
5. API密钥：从Minimax控制台获取

**特点：**
- ✅ 国产优秀模型
- ✅ 中文表现出色
- ✅ 对话能力强
- ✅ 代码生成准确

## 🔧 自部署模型配置

### Ollama 本地部署

**配置示例：**
```json
{
  "provider": "custom-openai",
  "customName": "Ollama Local",
  "baseUrl": "http://localhost:11434/v1",
  "model": "llama3.1:8b",
  "apiKey": "ollama"
}
```

### vLLM 部署

**配置示例：**
```json
{
  "provider": "custom-openai",
  "customName": "vLLM Server",
  "baseUrl": "http://your-server:8000/v1",
  "model": "meta-llama/Llama-2-7b-chat-hf",
  "apiKey": "your-api-key"
}
```

### Text Generation WebUI

**配置示例：**
```json
{
  "provider": "custom-openai",
  "customName": "WebUI Server",
  "baseUrl": "http://localhost:5000/v1",
  "model": "your-model-name",
  "apiKey": "none"
}
```

## 🌐 第三方代理服务

### OneAPI 代理

**配置步骤：**
1. 选择对应的API格式（OpenAI或Anthropic）
2. 设置服务名称：`OneAPI 代理`
3. API基础URL：您的OneAPI服务地址
4. 模型名称：在OneAPI中配置的模型名
5. API密钥：OneAPI生成的密钥

### FastGPT 服务

**配置示例：**
```json
{
  "provider": "custom-openai",
  "customName": "FastGPT",
  "baseUrl": "https://your-fastgpt.com/api/v1",
  "model": "gpt-3.5-turbo",
  "apiKey": "your-fastgpt-key"
}
```

## 🔐 高级配置选项

### 自定义请求头

某些服务可能需要特殊的请求头：

**示例配置：**
- `X-API-Key`: 替代Authorization的API密钥
- `X-Custom-Header`: 服务特定的标识
- `User-Agent`: 自定义用户代理
- `X-Request-ID`: 请求追踪ID

### API格式选择

**OpenAI格式适用于：**
- 大部分开源模型部署
- 国内厂商的API服务
- 第三方代理服务

**Anthropic格式适用于：**
- Claude兼容的服务
- 某些企业级AI服务

## 📋 配置模板

### 智谱GLM模板
```json
{
  "provider": "custom-openai",
  "customName": "GLM-4 Coding",
  "baseUrl": "https://open.bigmodel.cn/api/paas/v4",
  "model": "glm-4-plus",
  "apiKey": "your-glm-api-key",
  "temperature": 0.7,
  "maxTokens": 4000
}
```

### 豆包模板
```json
{
  "provider": "custom-openai",
  "customName": "豆包 Pro",
  "baseUrl": "https://ark.cn-beijing.volces.com/api/v3",
  "model": "doubao-pro-32k",
  "apiKey": "your-volcengine-key",
  "temperature": 0.7,
  "maxTokens": 8000
}
```

### 本地Ollama模板
```json
{
  "provider": "custom-openai",
  "customName": "Ollama Qwen",
  "baseUrl": "http://localhost:11434/v1",
  "model": "qwen2.5:7b",
  "apiKey": "ollama",
  "temperature": 0.8,
  "maxTokens": 2000
}
```

## 🔍 故障排除

### 常见问题

**1. 连接失败**
- 检查API基础URL是否正确
- 确认网络连接和防火墙设置
- 验证服务是否正常运行

**2. 认证失败**
- 检查API密钥是否正确
- 确认是否需要特殊的请求头
- 验证密钥权限和配额

**3. 模型不存在**
- 确认模型名称拼写正确
- 检查服务是否支持该模型
- 验证模型是否已部署

**4. 响应格式错误**
- 确认选择了正确的API格式
- 检查服务是否完全兼容标准格式
- 尝试调整参数设置

### 调试技巧

1. **使用curl测试**
   ```bash
   curl -X POST "your-api-url/chat/completions" \
     -H "Authorization: Bearer your-api-key" \
     -H "Content-Type: application/json" \
     -d '{"model":"your-model","messages":[{"role":"user","content":"Hello"}]}'
   ```

2. **检查浏览器网络面板**
   - 查看请求和响应详情
   - 确认状态码和错误信息

3. **逐步配置**
   - 先配置基本参数
   - 逐步添加高级选项
   - 测试每个配置步骤

## 💡 最佳实践

### 性能优化
- 根据任务选择合适的模型大小
- 调整temperature和max_tokens参数
- 使用本地部署减少网络延迟

### 成本控制
- 选择性价比高的Coding Plan
- 设置合理的token限制
- 监控API使用量

### 安全考虑
- 使用HTTPS连接
- 定期轮换API密钥
- 限制API访问权限

## 📊 性能对比

| 服务类型 | 延迟 | 成本 | 稳定性 | 定制性 |
|----------|------|------|--------|--------|
| Coding Plan | 低 | 极低 | 高 | 中 |
| 自部署 | 极低 | 低* | 中 | 极高 |
| 代理服务 | 中 | 中 | 中 | 高 |

*需要考虑硬件和运维成本

---

通过自定义模型配置，您可以灵活使用各种AI服务，在成本、性能和功能之间找到最佳平衡点。