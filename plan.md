# 海量群消息（1万-3万）纯前端本地处理实现计划（可选 Embeddings）

目标：在不引入 LangChain.js 的前提下，实现“分块 + 本地索引 + 可选向量检索（OpenAI `/v1/embeddings` 兼容尝试）+ 自动降级”的 RAG 管线；并把开关放在**分析页-高级设置**。

---

## 0. 约束与原则

- **纯前端本地处理**：消息解析、分块、关键词索引、向量相似度计算都在浏览器完成。
- **向量可选**：默认不开启；仅在用户开启并通过“测试 Embeddings”后启用。
- **Embeddings 接口策略**：按 **OpenAI embeddings**：`POST {baseUrl}/v1/embeddings`（或 `{baseUrl}/embeddings` 视 baseUrl 规范化）尝试兼容 GLM/豆包/Minimax/custom-openai；失败则自动回退到关键词检索。
- **规模策略**：绝不对“每条消息”做 embedding；只对“chunkText（每块）”做 embedding，通常 100~400 块，浏览器暴力 cosine 即可。

---

## 1) 数据流总览（Pipeline）

1. 导入消息 `ChatMessage[]`
2. 预处理（清洗/归一/降噪）
3. 分块（chunking）
4. 为每个 chunk 构造 `chunkText`（用于检索）
5. 建索引：
   - 必做：关键词倒排索引（本地）
   - 可选：向量索引（远程 embeddings + 本地存储 + 本地 cosine）
6. 查询（分析/问答）：
   - 检索 TopK chunk（关键词 / 关键词+向量混合）
   - 组装上下文（TopN chunk summaries + 少量证据原文）
   - 调用 LLM 生成最终分析/回答

---

## 2) 数据结构设计

### 2.1 Chunk 结构

```ts
type Chunk = {
  id: string;                 // stable id
  startTime?: number;
  endTime?: number;
  messageIds: string[];       // 或者直接存 messages slice 的索引
  participants: string[];     // sender 去重
  stats: { messageCount: number; charCount: number };

  chunkText: string;          // 用于检索/embedding（清洗后的高信息密度文本）
  chunkSummary?: string;      // 可选：分层摘要（用于拼上下文）
  contentHash: string;        // chunkText 的 hash，用于增量更新 embedding
};
```

### 2.2 向量存储

```ts
type ChunkEmbedding = {
  chunkId: string;
  model: string;              // embedding model 名
  dims: number;
  vector: number[];           // Float32Array 序列化为 number[] 或 base64
  contentHash: string;        // 与 chunk.contentHash 对齐
  createdAt: number;
};
```

### 2.3 检索配置（分析页高级）

```ts
type RetrievalConfig = {
  enableRAG: boolean;               // 总开关
  enableVector: boolean;            // 向量检索开关（默认 false）
  embeddingProviderMode: 'follow' | 'separate';
  separateEmbeddingProvider?: AIProviderConfig;  // 可选
  chunk: {
    gapMinutes: number;             // 默认 45
    maxMessages: number;            // 默认 250
    maxChars: number;               // 默认 15000
  };
  retrieve: {
    topK: number;                   // 初步召回（默认 40）
    topNForLLM: number;             // 给LLM的块数量（默认 12~18）
    mix: { vectorWeight: number; keywordWeight: number }; // 默认 0.7/0.3
  };
  fallback: {
    keywordOnlyOnEmbeddingError: boolean; // 默认 true
  };
};
```

---

## 3) 清洗与分块策略

### 3.1 清洗（Normalization）

- 过滤或降权：
  - 系统消息（入群/退群/撤回/改群名）=> 过滤或单独归类（不进 chunkText）
  - 超短水词（如“嗯/哈/+1”）=> 标记低信息密度，chunkText 采样时少用
- 结构化提取（可选但推荐）：
  - `links[]`、`mentions[]`、`numbers[]`、`hashtags[]`
- 文本规范化：
  - 合并多余空白、统一全角/半角（可选）
  - 将图片/语音/文件等转成占位符：`[image]`/`[voice]` + meta（若有）

### 3.2 分块（Chunking）

- 触发切块条件（任一满足就切）：
  - 相邻消息间隔 > `gapMinutes`（默认 45 分钟）
  - 当前块消息数 > `maxMessages`（默认 250）
  - 当前块字符数 > `maxChars`（默认 15000）
- 每块构造 `chunkText`（信息密度优先）：
  - 时间范围 + 参与者列表（简短）
  - 采样：优先包含带链接/数字/较长内容/提问/结论的消息
  - 控制 chunkText 上限（避免 embedding/LLM 输入过大）

---

## 4) 索引与检索

### 4.1 关键词索引（必做）

- 倒排索引：`term -> Set<chunkId>`
- term 生成：简易分词（中文可用“字符/二元切分 + 过滤停用词”起步；后续可接更强分词但不强依赖）
- 评分：TF-IDF 或简化 BM25（前端轻量实现即可）
- 返回：TopK chunkIds + keywordScore

### 4.2 向量索引（可选）

- Embeddings API（OpenAI 兼容尝试）：
  - `POST {baseUrl}/v1/embeddings`
  - headers：
    - `Authorization: Bearer {apiKey}`
    - `Content-Type: application/json`
    - 合并自定义 headers（custom-openai 已支持）
  - body：
    - `{"model":"<embedding-model>","input":[chunkText1, chunkText2,...]}`
- 向量缓存：
  - IndexedDB 存 `ChunkEmbedding`
  - 以 `chunkId + model + contentHash` 判定是否需要重算
- 相似度：cosine（查询向量 vs chunk 向量，暴力遍历即可）

### 4.3 混合检索（推荐）

- 若向量可用：
  - `finalScore = 0.7 * cosine + 0.3 * keywordScore`（权重可调）
- 若向量不可用/调用失败：
  - 自动退化为 `keywordScore` 排序（并提示“已降级”）

---

## 5) 上下文组装（给 LLM）

- 组装顺序：
  1) 简短系统指令（分析/问答角色）
  2) “检索命中摘要”：TopN chunks 的 `chunkSummary`（若尚未生成，可先用 chunkText 截断版）
  3) “证据片段”：每块附 3~8 条最相关原文（避免全量粘贴）
  4) 用户问题 / 分析目标
- 好处：避免把 2000 条 slice(-2000) 或 early/middle/recent 抽样塞给模型，相关性更高、成本更低。

---

## 6) UI/交互（分析页高级设置）

在分析页（上传后、tabs 上方）增加可折叠面板：

- 开关：`启用检索增强（RAG）`
- 子开关：`启用向量检索（可选）`
- 按钮：`测试 Embeddings`
  - 成功：显示 dims/模型名/耗时；允许开始“生成向量索引”
  - 失败：展示错误并提示将使用关键词检索
- 参数（可折叠高级项）：
  - chunk：gapMinutes / maxMessages / maxChars
  - retrieve：topK / topNForLLM / 权重
  - 失败策略：向量失败自动降级（默认开）
- 状态提示：
  - “已生成向量：X/Y”
  - “索引更新时间”
  - “当前检索模式：关键词 / 混合（关键词+向量）”

---

## 7) 失败与兼容策略（关键）

- embeddings 失败场景：
  - 404/405：该 baseUrl 不支持 `/v1/embeddings`
  - 401/403：鉴权失败
  - response 字段不兼容：无法解析 `data[0].embedding`
- 处理：
  - 记录失败原因（UI 提示）
  - 若 `keywordOnlyOnEmbeddingError=true`：自动降级关键���检索不中断分析/问答
- provider 特例：
  - anthropic：默认认为不支持 embeddings（除非用户用 separate embedding provider）
  - custom-openai：允许用户自填 embedding model 名（因为服务端模型名不确定）

---

## 8) 实施步骤（可拆 PR）

1) 增加 RetrievalConfig（localStorage 持久化）+ 分析页高级设置 UI
2) 实现 chunking + keyword index + 基于检索的上下文组装；接入现有分析/问答入口
3) 增加 embeddingService（OpenAI `/v1/embeddings` 兼容）+ “测试 Embeddings”
4) 增加向量缓存（IndexedDB）+ cosine 检索 + 混合检索
5) 分层摘要（chunk summary / day summary）与增量更新（contentHash）

---

## 9) 验收标准（你可以用来验收）

- 导入 1万-3万条消息：浏览器不崩、chunk 数在合理范围（~100-400）
- 不开向量：问答/分析能正常跑，且比当前抽样更相关
- 开向量但 embeddings 不支持：能“测试失败 + 自动降级”，流程不断
- 开向量且 embeddings 支持：能生成向量缓存、查询明显更准（尤其语义问题），且后续重复查询不重复 embedding
- 全程不引入 LangChain.js，bundle 体积不明显膨胀

