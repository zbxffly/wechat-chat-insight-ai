# 部署指南

## 🚀 本地开发

### 1. 环境准备
```bash
# 安装依赖
npm install

# 配置环境变量
cp .env.local.example .env.local
# 编辑 .env.local，设置你的 Gemini API Key
```

### 2. 获取 Gemini API Key
1. 访问 [Google AI Studio](https://ai.google.dev/)
2. 创建新项目或选择现有项目
3. 生成 API Key
4. 将 API Key 填入 `.env.local` 文件

### 3. 启动开发服务器
```bash
npm run dev
```

应用将在 `http://localhost:3000` 启动

## 📦 生产构建

### 构建应用
```bash
npm run build
```

构建文件将生成在 `dist/` 目录

### 预览构建结果
```bash
npm run preview
```

## ☁️ 云端部署

### Vercel 部署
1. 将代码推送到 GitHub
2. 在 Vercel 中导入项目
3. 设置环境变量：
   - `VITE_GEMINI_API_KEY`: 你的 Gemini API Key
4. 部署完成

### Netlify 部署
1. 将代码推送到 GitHub
2. 在 Netlify 中导入项目
3. 构建设置：
   - Build command: `npm run build`
   - Publish directory: `dist`
4. 环境变量设置：
   - `VITE_GEMINI_API_KEY`: 你的 Gemini API Key
5. 部署完成

### 其他平台
支持任何静态网站托管平台：
- GitHub Pages
- Firebase Hosting
- AWS S3 + CloudFront
- 阿里云OSS
- 腾讯云COS

## 🔧 配置说明

### 环境变量
- `VITE_GEMINI_API_KEY`: Gemini API 密钥（必需）

### 构建配置
项目使用 Vite 作为构建工具，配置文件为 `vite.config.ts`

### API 配置
- 默认使用 Gemini 3 Flash Preview 模型
- 支持自定义模型和参数
- 所有API调用都在客户端进行

## 🛡️ 安全注意事项

1. **API Key 保护**
   - 不要将 API Key 提交到版本控制
   - 使用环境变量管理敏感信息
   - 定期轮换 API Key

2. **客户端安全**
   - API Key 会暴露在客户端代码中
   - 建议设置 API Key 使用限制
   - 监控 API 使用情况

3. **数据隐私**
   - 所有数据处理都在客户端进行
   - 不会存储用户上传的数据
   - 符合数据隐私保护要求

## 📊 性能优化

1. **代码分割**
   - 使用 React.lazy 进行组件懒加载
   - 按路由分割代码包

2. **资源优化**
   - 图片压缩和格式优化
   - CSS 和 JS 文件压缩
   - 启用 gzip 压缩

3. **缓存策略**
   - 设置适当的缓存头
   - 使用 CDN 加速静态资源

## 🔍 监控和分析

建议集成以下工具：
- Google Analytics：用户行为分析
- Sentry：错误监控和性能追踪
- Lighthouse：性能评估

## 📞 技术支持

如遇到部署问题，请：
1. 检查环境变量配置
2. 查看构建日志
3. 确认 API Key 有效性
4. 提交 Issue 获取帮助