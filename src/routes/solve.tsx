import { createFileRoute } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, Send, User, Sparkles, Code2, Zap, RotateCcw, ChevronDown, ChevronUp, Copy, Check } from "lucide-react";
import { useState, useRef, useEffect, useCallback } from "react";

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
const MODEL = "llama-3.3-70b-versatile";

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

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const QUICK_PROMPTS = [
  "Two Sum (LeetCode #1)",
  "Longest Substring Without Repeating Characters",
  "Binary Search explained",
  "Valid Parentheses",
  "Merge Two Sorted Lists",
  "Maximum Subarray (Kadane's)",
  "Climbing Stairs (DP)",
  "Number of Islands (BFS/DFS)",
];

export const Route = createFileRoute("/solve")({
  head: () => ({
    meta: [
      { title: "Solve Any Question — AlgoVision AI" },
      { name: "description", content: "AI-powered LeetCode & DSA solver. Get algorithm explanations, complexity analysis, and step-by-step dry runs for any coding question." },
    ],
  }),
  component: SolvePage,
});

function SolvePage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: `## 👋 Welcome to AlgoBot!

I'm your AI-powered DSA & LeetCode companion. Ask me **any** coding question and I'll give you:

- 🔑 **Algorithm used** and why it fits
- 📋 **Step-by-step explanation** with dry runs
- 💻 **Code in Python & JavaScript**
- 📊 **Time & Space complexity** analysis
- 🎯 **Edge cases** & interview tips

**Try asking:**
- *"Solve Two Sum"*
- *"Explain Sliding Window with an example"*
- *"How does Dijkstra's algorithm work?"*
- *"LeetCode 200 - Number of Islands"*

What would you like to solve today?`,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: trimmed,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    setError(null);

    const history = messages
      .filter((m) => m.id !== "welcome")
      .map((m) => ({ role: m.role, content: m.content }));

    const body = JSON.stringify({
      model: MODEL,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...history,
        { role: "user", content: trimmed },
      ],
      max_tokens: 4096,
    });

    const MAX_RETRIES = 4;
    let attempt = 0;

    while (attempt <= MAX_RETRIES) {
      try {
        const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${GROQ_API_KEY}`,
          },
          body,
        });

        if (res.status === 429 && attempt < MAX_RETRIES) {
          // Rate limited — wait with exponential back-off then retry
          const delay = Math.pow(2, attempt) * 1000; // 1s, 2s, 4s, 8s
          attempt++;
          setError(`Rate limited — retrying in ${delay / 1000}s (attempt ${attempt}/${MAX_RETRIES})…`);
          await new Promise((r) => setTimeout(r, delay));
          setError(null);
          continue;
        }

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          const msg = errData?.error?.message ?? errData?.message ?? JSON.stringify(errData);
          throw new Error(`API ${res.status}: ${msg}`);
        }

        const data = await res.json();
        const content = data.choices?.[0]?.message?.content ?? "No response received.";

        setMessages((prev) => [
          ...prev,
          {
            id: Date.now().toString() + "_ai",
            role: "assistant",
            content,
            timestamp: new Date(),
          },
        ]);
        break; // success — exit loop
      } catch (e) {
        if (attempt >= MAX_RETRIES) {
          setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
        }
        break;
      }
    }

    setLoading(false);
  }, [messages, loading]);


  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content: messages[0].content,
        timestamp: new Date(),
      },
    ]);
    setError(null);
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-100px)] max-w-5xl flex-col px-4 pb-4">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-4 flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div
            className="grid h-10 w-10 place-items-center rounded-xl"
            style={{ background: "var(--gradient-primary)", boxShadow: "var(--shadow-glow)" }}
          >
            <Bot className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">
              Solve Any <span className="text-gradient">Question</span>
            </h1>
            <p className="text-xs text-muted-foreground">AI-powered DSA & LeetCode solver</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 rounded-full glass px-3 py-1 text-xs text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-[color:var(--color-success)] animate-pulse" />
            Llama 3.3 70B
          </span>
          <button
            onClick={clearChat}
            className="rounded-lg glass px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Clear
          </button>
        </div>
      </motion.div>

      {/* Quick prompts */}
      {messages.length <= 1 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mb-4 flex flex-wrap gap-2"
        >
          {QUICK_PROMPTS.map((p) => (
            <button
              key={p}
              onClick={() => sendMessage(p)}
              className="rounded-full glass px-3 py-1 text-xs text-muted-foreground hover:text-foreground hover:bg-white/10 transition-all"
            >
              {p}
            </button>
          ))}
        </motion.div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto rounded-2xl glass p-4 space-y-4 scroll-smooth">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
        </AnimatePresence>

        {loading && <TypingIndicator />}

        {error && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-[color:var(--color-destructive)]/30 bg-[color:var(--color-destructive)]/10 p-3 text-sm text-[color:var(--color-destructive)]"
          >
            ⚠️ {error}
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-3 rounded-2xl glass p-3"
      >
        <div className="flex items-end gap-3">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask any LeetCode problem, DSA concept, or algorithm question... (Enter to send, Shift+Enter for newline)"
            rows={2}
            disabled={loading}
            className="flex-1 resize-none bg-transparent text-sm outline-none placeholder:text-muted-foreground/60 disabled:opacity-50 leading-relaxed"
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || loading}
            className="shrink-0 grid h-10 w-10 place-items-center rounded-xl text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:scale-105"
            style={{ background: "var(--gradient-primary)", boxShadow: input.trim() ? "var(--shadow-glow)" : "none" }}
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-1.5 text-[10px] text-muted-foreground/50">
          Powered by Llama 3.3 70B via Groq · Enter to send · Shift+Enter for new line
        </p>
      </motion.div>
    </div>
  );
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      {/* Avatar */}
      <div
        className={`shrink-0 grid h-8 w-8 place-items-center rounded-xl text-white ${isUser ? "bg-white/10" : ""}`}
        style={!isUser ? { background: "var(--gradient-primary)" } : {}}
      >
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>

      {/* Bubble */}
      <div className={`max-w-[85%] ${isUser ? "items-end" : "items-start"} flex flex-col gap-1`}>
        <div
          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
            isUser
              ? "rounded-tr-sm bg-white/10 text-foreground"
              : "rounded-tl-sm bg-white/[0.04] border border-white/5"
          }`}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap">{message.content}</p>
          ) : (
            <MarkdownContent content={message.content} />
          )}
        </div>
        <span className="text-[10px] text-muted-foreground/50 px-1">
          {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </span>
      </div>
    </motion.div>
  );
}

function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex gap-3"
    >
      <div
        className="grid h-8 w-8 shrink-0 place-items-center rounded-xl text-white"
        style={{ background: "var(--gradient-primary)" }}
      >
        <Bot className="h-4 w-4" />
      </div>
      <div className="flex items-center gap-2 rounded-2xl rounded-tl-sm border border-white/5 bg-white/[0.04] px-4 py-3">
        <Sparkles className="h-3.5 w-3.5 text-muted-foreground animate-pulse" />
        <div className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="h-1.5 w-1.5 rounded-full bg-muted-foreground"
              animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
              transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.2 }}
            />
          ))}
        </div>
        <span className="text-xs text-muted-foreground">Analyzing...</span>
      </div>
    </motion.div>
  );
}

// ─── Markdown Renderer ────────────────────────────────────────────────────────
function MarkdownContent({ content }: { content: string }) {
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Code block
    if (line.startsWith("```")) {
      const lang = line.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      elements.push(<CodeBlock key={i} lang={lang} code={codeLines.join("\n")} />);
      i++;
      continue;
    }

    // Table
    if (line.includes("|") && lines[i + 1]?.includes("---")) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].includes("|")) {
        tableLines.push(lines[i]);
        i++;
      }
      elements.push(<MarkdownTable key={i} lines={tableLines} />);
      continue;
    }

    // H2
    if (line.startsWith("## ")) {
      elements.push(
        <h2 key={i} className="mt-5 mb-2 text-base font-semibold text-foreground first:mt-0">
          {renderInline(line.slice(3))}
        </h2>
      );
      i++; continue;
    }

    // H3
    if (line.startsWith("### ")) {
      elements.push(
        <h3 key={i} className="mt-4 mb-1.5 text-sm font-semibold text-foreground">
          {renderInline(line.slice(4))}
        </h3>
      );
      i++; continue;
    }

    // H1
    if (line.startsWith("# ")) {
      elements.push(
        <h1 key={i} className="mt-4 mb-2 text-lg font-bold text-foreground first:mt-0">
          {renderInline(line.slice(2))}
        </h1>
      );
      i++; continue;
    }

    // HR
    if (line.startsWith("---") && line.trim() === "---") {
      elements.push(<hr key={i} className="my-4 border-white/10" />);
      i++; continue;
    }

    // Bullet list
    if (line.match(/^[-*] /)) {
      const items: string[] = [];
      while (i < lines.length && lines[i].match(/^[-*] /)) {
        items.push(lines[i].slice(2));
        i++;
      }
      elements.push(
        <ul key={i} className="my-2 space-y-1 pl-4">
          {items.map((it, idx) => (
            <li key={idx} className="flex items-start gap-2 text-sm">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-muted-foreground" />
              <span>{renderInline(it)}</span>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Numbered list
    if (line.match(/^\d+\. /)) {
      const items: string[] = [];
      while (i < lines.length && lines[i].match(/^\d+\. /)) {
        items.push(lines[i].replace(/^\d+\. /, ""));
        i++;
      }
      elements.push(
        <ol key={i} className="my-2 space-y-1 pl-5 list-decimal">
          {items.map((it, idx) => (
            <li key={idx} className="text-sm pl-1">
              {renderInline(it)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Blank line
    if (line.trim() === "") {
      i++; continue;
    }

    // Regular paragraph
    elements.push(
      <p key={i} className="my-1 text-sm leading-relaxed text-foreground/90">
        {renderInline(line)}
      </p>
    );
    i++;
  }

  return <div className="space-y-0.5">{elements}</div>;
}

function renderInline(text: string): React.ReactNode {
  // Split by bold, italic, code patterns
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i} className="font-semibold text-foreground">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return <code key={i} className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-[color:var(--color-neon-blue)]">{part.slice(1, -1)}</code>;
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return <em key={i} className="italic text-muted-foreground">{part.slice(1, -1)}</em>;
    }
    return part;
  });
}

function CodeBlock({ lang, code }: { lang: string; code: string }) {
  const [copied, setCopied] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const displayLang = lang === "python" ? "Python" : lang === "javascript" ? "JavaScript" : lang === "cpp" ? "C++" : lang === "java" ? "Java" : lang || "Code";

  return (
    <div className="my-3 overflow-hidden rounded-xl border border-white/10">
      <div className="flex items-center justify-between bg-white/5 px-3 py-2">
        <div className="flex items-center gap-2">
          <Code2 className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-xs font-medium text-muted-foreground">{displayLang}</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setCollapsed((v) => !v)}
            className="rounded p-1 text-muted-foreground hover:text-foreground transition-colors"
          >
            {collapsed ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
          </button>
          <button
            onClick={copy}
            className="rounded p-1 text-muted-foreground hover:text-foreground transition-colors"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[color:var(--color-success)]" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>
      {!collapsed && (
        <pre className="overflow-x-auto bg-black/40 p-4 text-xs leading-relaxed">
          <code className="font-mono text-foreground/90">{code}</code>
        </pre>
      )}
    </div>
  );
}

function MarkdownTable({ lines }: { lines: string[] }) {
  const rows = lines
    .filter((l) => !l.match(/^[|\s-]+$/))
    .map((l) => l.split("|").filter((c) => c.trim() !== "").map((c) => c.trim()));

  const [header, ...body] = rows;
  if (!header) return null;

  return (
    <div className="my-3 overflow-x-auto rounded-xl border border-white/10">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-white/10 bg-white/5">
            {header.map((h, i) => (
              <th key={i} className="px-4 py-2 text-left font-semibold text-muted-foreground">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((row, ri) => (
            <tr key={ri} className="border-b border-white/5 last:border-0">
              {row.map((cell, ci) => (
                <td key={ci} className="px-4 py-2 font-mono text-[color:var(--color-neon-blue)]">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
