# 微信群聊ROI分析系统

<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />

[![Electron](https://img.shields.io/badge/Electron-桌面应用-blue)](https://electronjs.org/)
[![React](https://img.shields.io/badge/React-19-black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)
</div>

## 🎯 项目简介

一个专注于**投资回报率(ROI)**的微信群聊智能分析系统，支持多种AI模型，帮助用户从海量群聊记录中高效提取价值，最大化群聊参与的投入产出比。

**🖥️ 现已支持桌面应用！** 下载桌面版本获得更流畅的体验和原生功能支持。

### 🌟 核心特色

- **多AI模型支持**：支持Gemini、OpenAI、Claude、GLM、火山引擎、Minimax等主流AI服务
- **前端配置管理**：用户可在界面中灵活配置和切换AI服务提供商
- **ROI导向分析**：从投资回报率角度评估群聊价值
- **硬核知识挖掘**：自动识别和沉淀技术干货、实用经验
- **热点趋势预判**：基于讨论内容预测行业热点和商业机会
- **人脉价值量化**：识别关键影响者和潜在合作伙伴
- **智能优化建议**：提供具体的ROI提升行动方案

### 🤖 支持的AI模型

| 提供商 | 模型 | 特点 |
|--------|------|------|
| **Google Gemini** | Gemini 3 Flash Preview, 1.5 Pro/Flash | 强大的多模态能力，结构化输出 |
| **OpenAI** | GPT-4o, GPT-4o Mini, GPT-4 Turbo | 业界领先的语言理解能力 |
| **Anthropic Claude** | Claude 3.5 Sonnet/Haiku, Claude 3 Opus | 优秀的推理和分析能力 |
| **智谱GLM** | GLM-4 Plus/Air/Flash | 中文优化，本土化支持 |
| **火山引擎** | 豆包 Pro/Lite 系列 | 字节跳动技术，性价比高 |
| **Minimax** | ABAB 6.5/5.5 系列 | 国产大模型，中文表现优秀 |
| **自定义模型** | 兼容OpenAI/Anthropic格式 | 🔥 支持Coding Plan、自部署、代理服务 |

### 🎯 Coding Plan 特别支持

系统特别优化了对各大厂商Coding Plan的支持：

- **智谱GLM Coding Plan** - 中文代码理解优秀，性价比极高
- **火山引擎豆包 Coding Plan** - 字节跳动技术，响应速度快
- **Minimax Coding Plan** - 国产优秀模型，代码生成准确
- **自部署模型** - Ollama、vLLM等本地部署方案
- **第三方代理** - OneAPI、FastGPT等代理服务

### 📊 功能模块

1. **分析报告**：综合分析群聊价值和成员贡献
2. **ROI分析**：量化投资回报率和优化建议
3. **智能问答**：基于群聊内容的精准问答系统
4. **AI配置**：灵活的多模型配置管理
5. **自定义模型**：支持Coding Plan和自部署服务
6. **桌面应用**：原生体验，支持 Windows/macOS/Linux

## 🚀 快速开始

### 环境要求
- Node.js (推荐 18+)
- 现代浏览器支持

### 安装步骤

1. **克隆项目**
   ```bash
   git clone https://github.com/zbxffly/wechat-chat-insight-ai.git
   cd wechat-chat-insight-ai
   ```

2. **安装依赖**
   ```bash
   npm install
   ```

### Web 版本

3. **启动开发服务器**
   ```bash
   npm run dev
   ```

4. **访问应用**
   打开浏览器访问 `http://localhost:3000`

### 🖥️ Electron 桌面应用

本项目支持作为桌面应用运行，提供更好的用户体验和原生文件对话框支持。

#### 启动桌面应用

```bash
# 启动 Electron 开发模式（支持热重载）
npm run electron:dev
```

#### 构建桌面应用

```bash
# 构建 Electron 应用
npm run electron:build

# 打包当前平台
npm run dist           # Windows: .exe, macOS: .dmg, Linux: .AppImage
npm run dist:win       # 仅 Windows
npm run dist:mac       # 仅 macOS
npm run dist:linux     # 仅 Linux
```

> **⚠️ Windows 构建注意事项**:
>
> 在 Windows 上构建可能遇到符号链接权限问题。解决方案：
> 1. **以管理员身份运行**命令行或 PowerShell
> 2. **启用开发者模式**：设置 > 更新和安全 > 开发者模式
> 3. **使用辅助脚本**：`scripts\build-windows.bat`（包含自动检测和错误处理）
> 4. **检查输出目录**：即使报错，`release\win-unpacked\` 通常包含可用的 `.exe` 文件
>
> 构建成功后，可执行文件位于：
> - `release\win-unpacked\群聊洞察专家.exe` （免安装版）
> - `release\群聊洞察专家-Setup-1.0.0.exe` （安装程序）

#### 桌面应用特性

- ✅ **原生文件对话框** - 使用操作系统原生文件选择器
- ✅ **配置持久化** - 配置保存到用户数据目录，跨会话保留
- ✅ **无 CORS 限制** - AI API 调用更顺畅
- ✅ **系统集成** - 支持桌面快捷方式和任务栏集成
- ✅ **跨平台支持** - Windows、macOS、Linux

详细文档请查看 [ELECTRON.md](ELECTRON.md)

### 配置AI模型

- 点击右上角"配置AI"按钮
- 选择您偏好的AI服务提供商
- 输入对应的API密钥
- 选择合适的模型和参数

## 🔧 AI模型配置指南

### 获取API密钥

#### Google Gemini
1. 访问 [Google AI Studio](https://ai.google.dev/)
2. 创建项目并生成API密钥
3. 推荐模型：`gemini-3-flash-preview`

#### OpenAI
1. 访问 [OpenAI Platform](https://platform.openai.com/api-keys)
2. 创建API密钥
3. 推荐模型：`gpt-4o` 或 `gpt-4o-mini`

#### Anthropic Claude
1. 访问 [Anthropic Console](https://console.anthropic.com/)
2. 创建API密钥
3. 推荐模型：`claude-3-5-sonnet-20241022`

#### 智谱GLM
1. 访问 [智谱AI开放平台](https://open.bigmodel.cn/)
2. 注册并获取API密钥
3. 推荐模型：`glm-4-plus` 或 `glm-4-flash`

#### 火山引擎
1. 访问 [火山引擎控制台](https://console.volcengine.com/ark)
2. 创建推理接入点
3. 获取API密钥和接入点URL
4. 推荐模型：`doubao-pro-32k`

#### Minimax
1. 访问 [Minimax开放平台](https://api.minimax.chat/)
2. 注册并获取API密钥
3. 推荐模型：`abab6.5s-chat`

#### 自定义模型 (Coding Plan)
1. **智谱GLM Coding Plan**：访问 [智谱AI](https://open.bigmodel.cn/)
2. **豆包 Coding Plan**：访问 [火山引擎](https://console.volcengine.com/ark)
3. **Minimax Coding Plan**：访问 [Minimax](https://api.minimax.chat/)
4. **自部署服务**：配置本地Ollama、vLLM等
5. **第三方代理**：OneAPI、FastGPT等服务

详细配置说明请参考 [自定义模型指南](./CUSTOM_MODELS_GUIDE.md)

### 配置参数说明

- **Temperature (0-2)**：控制输出随机性，建议0.7
- **Max Tokens**：限制输出长度，建议4000-8000
- **Base URL**：自定义API端点（部分服务商需要）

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

### Web 技术栈
- **前端框架**：React 19 + TypeScript
- **UI组件**：Tailwind CSS + Recharts
- **AI服务**：统一的多模型适配层
- **构建工具**：Vite
- **数据处理**：本地化处理，保护隐私
- **配置管理**：LocalStorage持久化

### 桌面应用技术栈
- **Electron** - 跨平台桌面应用框架
- **electron-vite** - 快速构建工具
- **electron-builder** - 应用打包和分发
- **IPC 通信** - 主进程与渲染进程安全通信
- **原生对话框** - 文件选择和保存对话框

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

### Web 版本
- 所有数据仅在浏览器本地处理
- AI配置信息存储在 LocalStorage
- 不会上传或存储用户数据
- 符合数据隐私保护要求

### 桌面应用
- 所有数据在本地客户端处理
- AI配置存储在用户数据目录
- 支持原生文件对话框，更安全的文件操作
- 无网络追踪或数据收集

## 📦 生产构建

### Web 版本

```bash
# 构建应用
npm run build

# 预览构建结果
npm run preview
```

### 桌面应用

```bash
# 构建 Electron 应用
npm run electron:build

# 打包分发（当前平台）
npm run dist
npm run dist:win      # Windows 安装包
npm run dist:mac      # macOS 磁盘映像
npm run dist:linux    # Linux AppImage
```

构建产物位于 `release/` 目录。

## ☁️ 部署指南

详细部署说明请参考 [部署指南](./DEPLOYMENT.md)

支持部署到：
- Vercel
- Netlify
- GitHub Pages
- 任何静态网站托管平台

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

- [Google Gemini](https://ai.google.dev/) - 强大的AI分析能力
- [OpenAI](https://openai.com/) - 业界领先的语言模型
- [Anthropic](https://anthropic.com/) - 优秀的AI助手
- [智谱AI](https://zhipuai.cn/) - 中文优化的大模型
- [火山引擎](https://volcengine.com/) - 高性价比的AI服务
- [Minimax](https://minimax.chat/) - 国产优秀大模型
- [Recharts](https://recharts.org/) - 优秀的React图表库
- [Tailwind CSS](https://tailwindcss.com/) - 现代化的CSS框架

---

**让每一次群聊参与都产生最大价值！支持多种AI模型，灵活配置，隐私安全！** 🚀
