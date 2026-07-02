import type { AlgorithmModule, AlgoStep } from "./types";

function parseOps(raw: string): string[] {
  return raw.split(/[\s,]+/).map((s) => s.trim()).filter(Boolean);
}

// ─── Stack ────────────────────────────────────────────────────────────────
function runStack(input: unknown): AlgoStep[] {
  const ops = input as string[];
  const steps: AlgoStep[] = [];
  const stack: number[] = [];
  steps.push({ event: { type: "step", note: "start" }, explanation: `LIFO stack. Ops: ${ops.join(" ")}`, line: 1, vars: { stack: [...stack] } });
  for (const op of ops) {
    if (op.startsWith("push")) {
      const v = Number(op.replace(/[^\d-]/g, ""));
      stack.push(v);
      steps.push({ event: { type: "push", value: v }, explanation: `Push ${v}. Top = ${v}.`, line: 3, vars: { stack: [...stack] } });
    } else if (op === "pop") {
      const v = stack.pop();
      steps.push({ event: { type: "pop", value: v }, explanation: v === undefined ? `Underflow — cannot pop.` : `Pop ${v}.`, line: 5, vars: { stack: [...stack] } });
    } else if (op === "peek" || op === "top") {
      const v = stack[stack.length - 1];
      steps.push({ event: { type: "step", note: "peek" }, explanation: `Peek top = ${v ?? "empty"}.`, line: 7, vars: { stack: [...stack] } });
    }
  }
  steps.push({ event: { type: "return", value: stack }, explanation: `Final stack: [${stack.join(", ")}].`, line: 9, vars: { stack: [...stack] } });
  return steps;
}

export const stack: AlgorithmModule = {
  slug: "stack", name: "Stack (LIFO)", category: "Stack & Queue",
  tagline: "Push and pop from the top of an array.", visualizer: "stack",
  defaultInput: "push 3, push 7, push 1, pop, push 9, peek, pop",
  parseInput: (raw) => parseOps(raw), run: runStack,
  complexity: { best: "O(1)", average: "O(1)", worst: "O(1)", space: "O(n)", auxiliary: "O(1) per op", why: "All operations are constant time on an array/linked implementation." },
  code: {
    javascript: `class Stack {
  constructor() { this.a = []; }
  push(v) { this.a.push(v); }
  pop() { return this.a.pop(); }
  peek() { return this.a[this.a.length - 1]; }
}`,
    python: `class Stack:
    def __init__(self): self.a = []
    def push(self, v): self.a.append(v)
    def pop(self): return self.a.pop()
    def peek(self): return self.a[-1] if self.a else None`,
    cpp: `stack<int> s;
s.push(3); s.push(7);
int t = s.top(); s.pop();`,
    java: `Deque<Integer> s = new ArrayDeque<>();
s.push(3); s.push(7);
int t = s.peek(); s.pop();`,
  },
  notes: {
    definition: "A LIFO container supporting push, pop, and peek in O(1).",
    working: "Elements pile up; the last pushed is the first popped.",
    advantages: ["Constant time ops", "Simple implementation on arrays"],
    disadvantages: ["No random access", "Fixed capacity if array-based"],
    applications: ["Function call stack", "Undo history", "Balanced parentheses", "DFS iterative", "Expression evaluation"],
    mistakes: ["Peeking from empty stack", "Off-by-one on top pointer"],
    interview: ["Min stack.", "Valid parentheses.", "Next greater element."],
  },
};

// ─── Queue ────────────────────────────────────────────────────────────────
function runQueue(input: unknown): AlgoStep[] {
  const ops = input as string[];
  const steps: AlgoStep[] = [];
  const queue: number[] = [];
  steps.push({ event: { type: "step", note: "start" }, explanation: `FIFO queue. Ops: ${ops.join(" ")}`, line: 1, vars: { queue: [...queue] } });
  for (const op of ops) {
    if (op.startsWith("enqueue") || op.startsWith("enq")) {
      const v = Number(op.replace(/[^\d-]/g, ""));
      queue.push(v);
      steps.push({ event: { type: "enqueue", node: String(v) }, explanation: `Enqueue ${v} at back.`, line: 3, vars: { queue: [...queue] } });
    } else if (op === "dequeue" || op === "deq") {
      const v = queue.shift();
      steps.push({ event: { type: "dequeue", node: String(v ?? "") }, explanation: v === undefined ? `Empty.` : `Dequeue ${v} from front.`, line: 5, vars: { queue: [...queue] } });
    } else if (op === "peek" || op === "front") {
      steps.push({ event: { type: "step", note: "front" }, explanation: `Front = ${queue[0] ?? "empty"}.`, line: 7, vars: { queue: [...queue] } });
    }
  }
  steps.push({ event: { type: "return", value: queue }, explanation: `Final queue: [${queue.join(", ")}].`, line: 9, vars: { queue: [...queue] } });
  return steps;
}

export const queue: AlgorithmModule = {
  slug: "queue", name: "Queue (FIFO)", category: "Stack & Queue",
  tagline: "Enqueue at back, dequeue from front.", visualizer: "stack",
  defaultInput: "enqueue 3, enqueue 7, enqueue 1, dequeue, enqueue 9, front, dequeue",
  parseInput: (raw) => parseOps(raw), run: runQueue,
  complexity: { best: "O(1)", average: "O(1)", worst: "O(1)", space: "O(n)", auxiliary: "O(1) per op", why: "Constant-time ops with a deque or circular buffer." },
  code: {
    javascript: `class Queue {
  constructor() { this.a = []; }
  enqueue(v) { this.a.push(v); }
  dequeue() { return this.a.shift(); }
  front() { return this.a[0]; }
}`,
    python: `from collections import deque
q = deque()
q.append(3); q.append(7); q.popleft()`,
    cpp: `queue<int> q;
q.push(3); q.push(7);
int f = q.front(); q.pop();`,
    java: `Queue<Integer> q = new ArrayDeque<>();
q.offer(3); q.offer(7);
int f = q.peek(); q.poll();`,
  },
  notes: {
    definition: "FIFO container: first in, first out.",
    working: "Elements are added at the back and removed from the front.",
    advantages: ["Fair order", "Constant time ops"],
    disadvantages: ["No random access", "shift() on a plain array is O(n) — use a deque"],
    applications: ["BFS", "Job scheduling", "Producer/consumer buffers"],
    mistakes: ["Using shift() on huge arrays", "Confusing with stack"],
    interview: ["Implement queue with two stacks.", "Circular queue.", "Sliding window maximum."],
  },
};

// ─── Deque ────────────────────────────────────────────────────────────────
function runDeque(input: unknown): AlgoStep[] {
  const ops = input as string[];
  const steps: AlgoStep[] = [];
  const dq: number[] = [];
  steps.push({ event: { type: "step", note: "start" }, explanation: `Deque supports both ends.`, line: 1, vars: { queue: [...dq] } });
  for (const op of ops) {
    const v = Number(op.replace(/[^\d-]/g, ""));
    if (op.startsWith("pushFront")) { dq.unshift(v); steps.push({ event: { type: "push", value: v }, explanation: `pushFront ${v}.`, vars: { queue: [...dq] } }); }
    else if (op.startsWith("pushBack")) { dq.push(v); steps.push({ event: { type: "push", value: v }, explanation: `pushBack ${v}.`, vars: { queue: [...dq] } }); }
    else if (op === "popFront") { const x = dq.shift(); steps.push({ event: { type: "pop", value: x }, explanation: `popFront ${x}.`, vars: { queue: [...dq] } }); }
    else if (op === "popBack") { const x = dq.pop(); steps.push({ event: { type: "pop", value: x }, explanation: `popBack ${x}.`, vars: { queue: [...dq] } }); }
  }
  steps.push({ event: { type: "return", value: dq }, explanation: `Final: [${dq.join(", ")}].`, vars: { queue: [...dq] } });
  return steps;
}

export const deque: AlgorithmModule = {
  slug: "deque", name: "Deque (Double-Ended Queue)", category: "Stack & Queue",
  tagline: "Push and pop from both ends in O(1).", visualizer: "stack",
  defaultInput: "pushBack 1, pushBack 2, pushFront 0, popBack, pushBack 9, popFront",
  parseInput: (raw) => parseOps(raw), run: runDeque,
  complexity: { best: "O(1)", average: "O(1)", worst: "O(1)", space: "O(n)", auxiliary: "O(1)", why: "Circular buffer or doubly-linked list gives O(1) at both ends." },
  code: {
    javascript: `// Approximate with two stacks or a doubly-linked list.
class Deque { /* pushFront/pushBack/popFront/popBack */ }`,
    python: `from collections import deque
d = deque(); d.append(1); d.appendleft(0); d.pop(); d.popleft()`,
    cpp: `deque<int> d; d.push_back(1); d.push_front(0); d.pop_back(); d.pop_front();`,
    java: `Deque<Integer> d = new ArrayDeque<>();
d.offerLast(1); d.offerFirst(0); d.pollLast(); d.pollFirst();`,
  },
  notes: {
    definition: "A deque supports insertion and deletion at both ends in constant time.",
    working: "Backed by a doubly-linked list or a growable circular array.",
    advantages: ["Generalizes stack and queue", "Powerful for sliding-window problems"],
    disadvantages: ["Slightly more memory than a plain array"],
    applications: ["Sliding window maximum", "0-1 BFS", "Steal-work schedulers"],
    mistakes: ["Mixing up front and back", "Off-by-one on circular buffer wrap-around"],
    interview: ["Implement a deque with two stacks.", "Sliding window maximum with a monotonic deque."],
  },
};