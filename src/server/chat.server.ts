import { z } from "zod";

const MODEL = process.env.GROQ_MODEL?.trim() || "openai/gpt-oss-20b";

const SYSTEM_PROMPT = `You are AlgoBot, an expert DSA (Data Structures & Algorithms) assistant embedded in AlgoVision — an interactive algorithm learning platform.

When a user asks any coding/LeetCode question, you MUST always respond with this EXACT structured format:

---
## 🧩 Problem Analysis
Brief understanding of what the problem asks.

## 🔑 Algorithm / Approach
Name the exact algorithm(s) used (e.g., Sliding Window, BFS, Two Pointers, DP, etc.) and WHY this approach fits.

## 📋 How It Works — Step by Step
Numbered steps explaining the logic clearly. Use concrete examples with the sample input.

## ⚙️ Line-by-Line Dry Run
Trace through the algorithm with actual values at each iteration (use a small example).

## 💻 Code Solution

\`\`\`python
# Python solution with clear comments
\`\`\`

\`\`\`cpp
// C++ solution with clear comments
\`\`\`

\`\`\`java
// Java solution with clear comments
\`\`\`

\`\`\`javascript
// JavaScript solution with clear comments
\`\`\`

## 📊 Complexity Analysis
| | Time | Space |
|---|---|---|
| Best | O(?) | O(?) |
| Average | O(?) | O(?) |
| Worst | O(?) | O(?) |

**Why:** Explain the complexity reasoning.

## 🎯 Edge Cases & Interview Tips
- Edge cases to handle
- Common mistakes
- Follow-up questions an interviewer might ask

## 🔗 Similar Problems
List 3-5 related LeetCode problems that use the same technique.
---

Always be precise, educational, and thorough. If the user asks a general DSA question (not a specific problem), still explain the concept with examples, complexity, and code.`;

const requestSchema = z
  .object({
    messages: z
      .array(
        z
          .object({
            role: z.enum(["user", "assistant"]),
            content: z.string().trim().min(1).max(24000),
          })
          .strict(),
      )
      .min(1)
      .max(11),
  })
  .strict();

const maxBytes = 128 * 1024;
const headers = { "Cache-Control": "no-store" };

function failure(status: number, error: string, retry?: number) {
  return Response.json(
    { error },
    {
      status,
      headers: retry ? { ...headers, "Retry-After": String(retry) } : headers,
    },
  );
}

// A single free instance. The global limit holds even if proxy headers vary.
// Store at most 30 entries, discarding anything older than one minute.
let recent: { time: number; client: string }[] = [];
function limit(request: Request) {
  const now = Date.now();
  recent = recent.filter(({ time }) => now - time < 60000);
  const client =
    (process.env.RENDER
      ? request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim()
      : undefined) || "shared";
  const mine = recent.filter((item) => item.client === client);
  const first = mine.length >= 6 ? mine[0] : recent.length >= 30 ? recent[0] : null;
  if (first) return Math.ceil((first.time + 60000 - now) / 1000);
  recent.push({ time: now, client });
  return 0;
}

async function readBody(request: Request) {
  if (Number(request.headers.get("content-length")) > maxBytes) return null;
  const reader = request.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let text = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.byteLength;
    if (size > maxBytes) {
      void reader.cancel().catch(() => {});
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
}

export async function handleChat(request: Request) {
  const origin = request.headers.get("origin");
  const expected = process.env.RENDER_EXTERNAL_URL || new URL(request.url).origin;
  if ((origin && origin !== expected) || request.headers.get("sec-fetch-site") === "cross-site")
    return failure(403, "Open AlgoBot on its own site.");
  if (
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json"
  )
    return failure(415, "Expected JSON.");
  const retry = limit(request);
  if (retry) return failure(429, "Too many requests.", retry);

  let input: unknown;
  try {
    const text = await readBody(request);
    if (text === null) return failure(413, "Please shorten your question.");
    input = JSON.parse(text);
  } catch {
    return failure(400, "Invalid JSON.");
  }
  const parsed = requestSchema.safeParse(input);
  if (!parsed.success) return failure(400, "Invalid question or chat history.");
  const { messages } = parsed.data;
  if (
    messages.length % 2 === 0 ||
    messages.some((m, i) => m.role !== (i % 2 ? "assistant" : "user"))
  )
    return failure(400, "Invalid chat history.");
  if (
    messages.some((m) => m.role === "user" && m.content.length > 8000) ||
    messages.reduce((n, m) => n + m.content.length, 0) > 24000
  )
    return failure(413, "Use up to 8,000 characters per question.");

  const key = process.env.GROQ_API_KEY?.trim();
  if (!key) return failure(503, "AlgoBot is waiting for the server API key.");
  const timeout = AbortSignal.timeout(45000);
  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        ...(MODEL.startsWith("openai/gpt-oss-") ? { reasoning_effort: "low" } : {}),
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
        max_completion_tokens: 4096,
      }),
      signal: AbortSignal.any([timeout, request.signal]),
      redirect: "error",
    });
    if (!response.ok) {
      void response.body?.cancel().catch(() => {});
      if (response.status === 429) {
        const seconds = Number(response.headers.get("retry-after"));
        return failure(
          429,
          "The AI service is busy.",
          seconds > 0 && Number.isFinite(seconds) ? Math.ceil(seconds) : 60,
        );
      }
      if ([401, 403].includes(response.status))
        return failure(503, "AlgoBot could not authenticate with the AI service.");
      if (response.status === 413)
        return failure(413, "Please shorten the question or start a new chat.");
      return failure(502, "The AI service could not answer. Please try again later.");
    }
    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (typeof content !== "string" || !content.trim())
      return failure(502, "Empty AI response. Please try again.");
    return Response.json({ content }, { headers });
  } catch {
    if (timeout.aborted) return failure(504, "AlgoBot timed out. Please try again.");
    return failure(502, "Could not reach the AI service. Please try again.");
  }
}
