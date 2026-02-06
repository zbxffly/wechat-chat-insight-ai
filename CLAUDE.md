# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

WeChat Chat Insight AI (群聊洞察专家) is a React + TypeScript web application that analyzes WeChat group chat histories using multiple AI providers. Users upload JSON/JSONL chat logs and receive AI-powered insights including ROI analysis, hot topics, knowledge points, sentiment analysis, time series trends, network analysis, and interactive Q&A.

## Development Commands

```bash
npm install          # Install dependencies
npm run dev          # Start development server (http://localhost:3000)
npm run build        # Build for production
npm run preview      # Preview production build locally
npm run type-check   # Run TypeScript type checking
```

## Environment Setup

The application can use either environment variables or in-app configuration:

**Environment Variable (optional fallback):**
1. Create a `.env.local` file in the project root
2. Add: `VITE_GEMINI_API_KEY=your_api_key_here`
3. Vite injects this via `process.env.GEMINI_API_KEY` (see [vite.config.ts](vite.config.ts:16))

**Primary Configuration:**
- Users configure AI providers via the UI ("配置AI" button)
- Configuration is persisted to LocalStorage
- Supports multiple AI providers simultaneously

## Architecture

### Application Structure

- **[App.tsx](App.tsx)** - Root component managing all application state:
  - `chatData` - Parsed chat messages
  - `analysis` - AI analysis results
  - `activeTab` - View routing between dashboard/roi/chat
  - `config` - AI provider configuration
  - Handles file upload flow and triggers AI analysis

- **[components/](components/)**
  - **FileUpload.tsx** - Parses JSON/JSONL files client-side, extracts `{sender, content, time, timestamp, messageType}` fields
  - **AnalysisDashboard.tsx** - Visualizes AI analysis using Recharts (sentiment pie chart, topic bar charts, time series)
  - **ChatInterface.tsx** - Interactive Q&A with chat context using unified AI service
  - **AIConfigModal.tsx** - Multi-provider AI configuration UI with LocalStorage persistence
  - **TimeSeriesChart.tsx** - Time-based message analysis visualization

- **[services/aiService.ts](services/aiService.ts)** - Unified AI integration layer:
  - `AIService` class - Abstraction over all AI providers
  - `analyzeChatHistory()` - Generates structured analysis with JSON schema validation
  - `askChatQuestion()` - Contextual Q&A with chat history
  - Supports: Gemini, OpenAI, Anthropic, GLM, Volcengine, Minimax, custom OpenAI/Anthropic-compatible providers

- **[services/geminiService.ts](services/geminiService.ts)** - Legacy Gemini-only service (fallback):
  - `analyzeChatHistory()` - Enhanced analysis with local time series, network, and behavior pattern analysis
  - `askChatQuestion()` - Chat functionality
  - Includes local analysis: `analyzeTimeSeries`, `analyzeNetwork`, `analyzeBehaviorPatterns`

- **[types/aiProvider.ts](types/aiProvider.ts)** - AI provider configuration types:
  - `AIProviderConfig` - Configuration interface for all providers
  - `AIProvider` - Provider metadata and available models
  - `AI_PROVIDERS` - Registry of all supported providers with models

- **[types.ts](types.ts)** - Core TypeScript interfaces:
  - `ChatMessage`, `AnalysisResult`, `ChatInteraction`
  - `TimeSeriesData`, `NetworkAnalysis`, `BehaviorPattern` - Enhanced analysis types

### Data Flow

1. User uploads JSON/JSONL → FileUpload parses → `ChatMessage[]`
2. User-configured AI provider (via AIConfigModal) or fallback to environment variable
3. `AIService.analyzeChatHistory()` samples up to 1200 messages (50% recent, 30% middle, 20% early)
4. AI provider returns structured JSON matching `AnalysisResult` schema
5. AnalysisDashboard visualizes results with Recharts
6. ChatInterface enables Q&A using last 2000 messages as context

### Local Analysis Enhancements

The `geminiService.ts` includes local analysis functions that run client-side:
- **Time Series Analysis** (`analyzeTimeSeries`) - Daily message counts, active users, sentiment trends
- **Network Analysis** (`analyzeNetwork`) - User nodes, reply relationships, community detection
- **Behavior Pattern Analysis** (`analyzeBehaviorPatterns`) - Peak activity hours, response time analysis

These are merged with AI analysis results for enhanced reporting.

### AI Provider Architecture

The system supports a unified AI provider architecture:

**Supported Providers:**
- Google Gemini (native, structured output with JSON schema)
- OpenAI GPT series (OpenAI-compatible API)
- Anthropic Claude (Anthropic API format)
- 智谱GLM (OpenAI-compatible)
- 火山引擎豆包 (OpenAI-compatible)
- Minimax (OpenAI-compatible)
- Custom OpenAI-compatible (any service with `/chat/completions` endpoint)
- Custom Anthropic-compatible (any service with `/v1/messages` endpoint)

**Configuration Storage:**
- User configuration stored in LocalStorage
- Configurable per-provider: API key, base URL, model, temperature, max tokens, custom headers

### Path Aliases

The `@/*` alias maps to the project root (configured in both [vite.config.ts](vite.config.ts:20) and [tsconfig.json](tsconfig.json))

## Important Implementation Notes

### Message Sampling Strategy
To optimize API usage, [aiService.ts:13-30](services/aiService.ts#L13-L30) samples messages when count > 1200:
- Recent 50% (~600 messages) - captures latest discussions
- Middle 30% (~360 messages) - captures mid-period content
- Early 20% (~240 messages) - captures initial context

This weighted approach prioritizes recent context while maintaining historical awareness.

### Gemini API Usage
- Uses `gemini-3-flash-preview` model for both analysis and chat
- Analysis endpoint enforces structured JSON output via response schema
- Chat endpoint uses system instruction: "你是微信群聊智能助手。你能够根据提供的上下文回答用户的一切问题。必须使用中文回答。"
- All prompts are in Chinese and expect Chinese responses

### Client-Side Processing
All file parsing happens in the browser using `FileReader`. No backend server is required. AI API calls are made directly from the browser to the respective AI services.
