# 微信群聊ROI分析系统

<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

## 🎯 项目简介

一个专注于**投资回报率(ROI)**的微信群聊智能分析系统，帮助用户从海量群聊记录中高效提取价值，最大化群聊参与的投入产出比。

### 🌟 核心特色

- **ROI导向分析**：从投资回报率角度评估群聊价值
- **硬核知识挖掘**：自动识别和沉淀技术干货、实用经验
- **热点趋势预判**：基于讨论内容预测行业热点和商业机会
- **人脉价值量化**：识别关键影响者和潜在合作伙伴
- **智能优化建议**：提供具体的ROI提升行动方案

### 📊 功能模块

1. **分析报告**：综合分析群聊价值和成员贡献
2. **ROI分析**：量化投资回报率和优化建议
3. **智能问答**：基于群聊内容的精准问答系统

## 🚀 快速开始

### 环境要求
- Node.js (推荐 18+)
- 现代浏览器支持

### 安装步骤

1. **克隆项目**
   ```bash
   git clone [repository-url]
   cd wechat-chat-insight-ai
   ```

2. **安装依赖**
   ```bash
   npm install
   ```

3. **配置API密钥**
   ```bash
   # 复制环境变量文件
   cp .env.local.example .env.local
   
   # 编辑 .env.local，设置你的 Gemini API Key
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

4. **启动开发服务器**
   ```bash
   npm run dev
   ```

5. **访问应用**
   打开浏览器访问 `http://localhost:5173`

## 📈 ROI分析维度

### 知识价值ROI
- 硬核知识提取率和复用价值
- 技术解决方案和最佳实践
- 学习效率提升量化

### 热点价值ROI
- 趋势预判和商业机会发现
- 市场动态和竞争情报
- 决策支持信息价值

### 人脉价值ROI
- 关键人物识别和影响力评估
- 合作机会和客户线索挖掘
- 社交网络价值量化

## 🛠️ 技术架构

- **前端框架**：React 19 + TypeScript
- **UI组件**：Tailwind CSS + Recharts
- **AI服务**：Google Gemini API
- **构建工具**：Vite
- **数据处理**：本地化处理，保护隐私

## 📝 使用指南

详细使用说明请参考 [使用指南](./USAGE_GUIDE.md)

### 数据格式要求

支持标准微信群聊导出JSON格式：
```json
{
  "messages": [
    {
      "sender": "用户昵称",
      "content": "消息内容",
      "time": "2024-01-01 12:00:00"
    }
  ]
}
```

## 🎯 适用场景

- **技术社群**：提取技术干货和解决方案
- **商业群组**：发现商机和行业趋势
- **学习社区**：沉淀知识和经验分享
- **项目团队**：优化协作效率和决策质量

## 🔒 隐私保护

- 所有数据仅在浏览器本地处理
- 不会上传或存储用户数据
- 符合数据隐私保护要求

## 🤝 贡献指南

欢迎提交Issue和Pull Request！

1. Fork 项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 🙏 致谢

- [Google Gemini](https://ai.google.dev/) - 提供强大的AI分析能力
- [Recharts](https://recharts.org/) - 优秀的React图表库
- [Tailwind CSS](https://tailwindcss.com/) - 现代化的CSS框架

---

**让每一次群聊参与都产生最大价值！** 🚀
