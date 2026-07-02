import type { AlgorithmModule, AlgoStep } from "./types";
import type { GraphInput } from "./bfs";

function run(input: unknown): AlgoStep[] {
  const { nodes, edges } = input as GraphInput;
  const adj = new Map<string, string[]>();
  const indeg = new Map<string, number>();
  nodes.forEach((n) => { adj.set(n, []); indeg.set(n, 0); });
  edges.forEach(([a, b]) => { adj.get(a)?.push(b); indeg.set(b, (indeg.get(b) ?? 0) + 1); });
  const steps: AlgoStep[] = [];
  const q: string[] = [];
  for (const [n, d] of indeg) if (d === 0) q.push(n);
  steps.push({ event: { type: "step", note: "start" }, explanation: `Kahn's algorithm. Start queue with zero in-degree: [${q.join(", ")}].`, line: 1, vars: { queue: [...q], indeg: Object.fromEntries(indeg), order: [] } });
  const order: string[] = [];
  while (q.length) {
    const u = q.shift()!;
    order.push(u);
    steps.push({ event: { type: "visit-node", node: u }, explanation: `Pop ${u} → append to order.`, line: 3, vars: { queue: [...q], order: [...order], indeg: Object.fromEntries(indeg) } });
    for (const v of adj.get(u) ?? []) {
      indeg.set(v, (indeg.get(v) ?? 0) - 1);
      steps.push({ event: { type: "traverse-edge", from: u, to: v }, explanation: `Decrement in-degree of ${v} to ${indeg.get(v)}.`, line: 4, vars: { indeg: Object.fromEntries(indeg) } });
      if (indeg.get(v) === 0) {
        q.push(v);
        steps.push({ event: { type: "enqueue", node: v }, explanation: `Enqueue ${v}.`, line: 5, vars: { queue: [...q] } });
      }
    }
  }
  if (order.length < nodes.length) {
    steps.push({ event: { type: "step", note: "cycle" }, explanation: `Cycle detected — no valid ordering.`, line: 7 });
  }
  steps.push({ event: { type: "return", value: order }, explanation: `Topological order: ${order.join(" → ")}.`, line: 8, vars: { order } });
  return steps;
}

export const toposort: AlgorithmModule = {
  slug: "toposort", name: "Topological Sort (Kahn's)", category: "Graphs",
  tagline: "Linear order of a DAG using in-degrees and a queue.", visualizer: "graph",
  defaultInput: "nodes: 5,4,2,3,1,0 | edges: 5-2,5-0,4-0,4-1,2-3,3-1 | start: 5",
  parseInput: (raw): GraphInput => {
    const p = raw.split("|").map((s) => s.trim());
    return {
      nodes: (p[0] ?? "").replace(/nodes:/i, "").split(/[\s,]+/).filter(Boolean),
      edges: (p[1] ?? "").replace(/edges:/i, "").split(/[\s,]+/).filter(Boolean).map((e) => e.split("-") as [string, string]),
      start: (p[2] ?? "").replace(/start:/i, "").trim() || "0",
      directed: true,
    };
  },
  run,
  complexity: { best: "O(V + E)", average: "O(V + E)", worst: "O(V + E)", space: "O(V)", auxiliary: "O(V)", why: "Each vertex and edge is processed once." },
  code: {
    javascript: `function topoSort(V, edges) {
  const adj = Array.from({length: V}, () => []);
  const ind = new Array(V).fill(0);
  for (const [u, v] of edges) { adj[u].push(v); ind[v]++; }
  const q = []; for (let i = 0; i < V; i++) if (ind[i] === 0) q.push(i);
  const order = [];
  while (q.length) {
    const u = q.shift(); order.push(u);
    for (const v of adj[u]) if (--ind[v] === 0) q.push(v);
  }
  return order.length === V ? order : null; // cycle
}`,
    python: `from collections import deque
def topo(V, edges):
    adj = [[] for _ in range(V)]; ind = [0]*V
    for u, v in edges: adj[u].append(v); ind[v] += 1
    q = deque(i for i in range(V) if ind[i] == 0)
    order = []
    while q:
        u = q.popleft(); order.append(u)
        for v in adj[u]:
            ind[v] -= 1
            if ind[v] == 0: q.append(v)
    return order if len(order) == V else None`,
    cpp: `// BFS Kahn's: process nodes with in-degree 0.`,
    java: `// ArrayDeque + int[] indegree.`,
  },
  notes: {
    definition: "Topological sort orders vertices of a directed acyclic graph so every edge u → v has u before v.",
    working: "Kahn's algorithm repeatedly removes a vertex with in-degree zero, decrementing its neighbors' in-degrees.",
    advantages: ["Detects cycles for free", "Iterative and simple"],
    disadvantages: ["Requires a DAG — undefined on cyclic input"],
    applications: ["Build systems, task scheduling, package managers, course prerequisites"],
    mistakes: ["Reusing indegree array without reset", "Forgetting to check if order length equals V"],
    interview: ["DFS-based toposort with finish times.", "Alien Dictionary problem."],
  },
};