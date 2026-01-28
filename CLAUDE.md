# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

WeChat Chat Insight AI (群聊洞察专家) is a React + TypeScript web application that uses Google Gemini AI to analyze WeChat group chat histories. Users upload JSON/JSONL chat logs and receive AI-powered insights including summaries, hot topics, knowledge points, sentiment analysis, and interactive Q&A.

## Development Commands

```bash
npm install          # Install dependencies
npm run dev          # Start development server (http://localhost:3000)
npm run build        # Build for production
npm run preview      # Preview production build locally
```

## Environment Setup

The application requires a Gemini API key:
1. Create a `.env.local` file in the project root
2. Add: `GEMINI_API_KEY=your_api_key_here`
3. Vite injects this via `process.env.API_KEY` and `process.env.GEMINI_API_KEY` (see [vite.config.ts](vite.config.ts:14))

## Architecture

### Application Structure

- **[App.tsx](App.tsx)** - Root component managing all application state:
  - `chatData` - Parsed chat messages
  - `analysis` - AI analysis results
  - `activeTab` - View routing between dashboard/chat
  - Handles file upload flow and triggers AI analysis

- **[components/](components/)**
  - **FileUpload.tsx** - Parses JSON/JSONL files client-side, extracts `{sender, content, time}` fields
  - **AnalysisDashboard.tsx** - Visualizes AI analysis using Recharts (sentiment pie chart, topic bar charts)
  - **ChatInterface.tsx** - Interactive Q&A with chat context using Gemini chat API

- **[services/geminiService.ts](services/geminiService.ts)** - AI integration layer:
  - `analyzeChatHistory()` - Generates structured analysis with JSON schema validation
  - `askChatQuestion()` - Contextual Q&A with chat history

- **[types.ts](types.ts)** - TypeScript interfaces for `ChatMessage`, `AnalysisResult`, `ChatInteraction`

### Data Flow

1. User uploads JSON/JSONL → FileUpload parses → `ChatMessage[]`
2. `analyzeChatHistory()` samples up to 800 messages (beginning/middle/end chunks)
3. Gemini API returns structured JSON matching `AnalysisResult` schema
4. AnalysisDashboard visualizes results with Recharts
5. ChatInterface enables Q&A using last 2000 messages as context

## Important Implementation Notes

### Message Sampling Strategy
To optimize API usage, [geminiService.ts:8-22](services/geminiService.ts#L8-L22) samples messages when count > 800:
- First ~267 messages (beginning)
- Middle ~267 messages (centered around midpoint)
- Last ~267 messages (ending)

### Gemini API Usage
- Uses `gemini-3-flash-preview` model for both analysis and chat
- Analysis endpoint enforces structured JSON output via response schema
- Chat endpoint uses system instruction: "你是微信群聊智能助手。你能够根据提供的上下文回答用户的一切问题。必须使用中文回答。"
- All prompts are in Chinese and expect Chinese responses

### Client-Side Processing
All file parsing happens in the browser using `FileReader`. No backend server is required.

### Path Aliases
The `@/*` alias maps to the project root (configured in both [vite.config.ts](vite.config.ts:18) and [tsconfig.json](tsconfig.json:22))
