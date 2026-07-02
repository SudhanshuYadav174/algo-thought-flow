import type { AlgorithmModule, AlgoStep } from "./types";
import type { GraphInput } from "./bfs";

function run(input: unknown): AlgoStep[] {
  const { nodes, edges, start, directed } = input as GraphInput;
  const adj = new Map<string, string[]>();
  nodes.forEach((n) => adj.set(n, []));
  edges.forEach(([a, b]) => { adj.get(a)?.push(b); if (!directed) adj.get(b)?.push(a); });
  const steps: AlgoStep[] = [];
  const visited = new Set<string>();
  const order: string[] = [];
  steps.push({ event: { type: "step", note: "start" }, explanation: `DFS from ${start}.`, line: 1, vars: { visited: [], order: [] } });
  function dfs(u: string) {
    visited.add(u); order.push(u);
    steps.push({ event: { type: "visit-node", node: u }, explanation: `Visit ${u}.`, line: 3, vars: { visited: [...visited], order: [...order] } });
    for (const v of adj.get(u) ?? []) {
      steps.push({ event: { type: "traverse-edge", from: u, to: v }, explanation: `Edge ${u} → ${v}.`, line: 4 });
      if (!visited.has(v)) dfs(v);
      else steps.push({ event: { type: "step", note: "seen" }, explanation: `${v} already visited.`, line: 5 });
    }
  }
  dfs(start);
  steps.push({ event: { type: "return", value: order }, explanation: `DFS order: ${order.join(", ")}.`, line: 7 });
  return steps;
}

export const dfs: AlgorithmModule = {
  slug: "dfs", name: "Depth-First Search", category: "Graphs",
  tagline: "Dive deep before backtracking, using recursion or a stack.", visualizer: "graph",
  defaultInput: "nodes: A,B,C,D,E,F | edges: A-B,A-C,B-D,C-E,E-F | start: A",
  parseInput: (raw): GraphInput => {
    const p = raw.split("|").map((s) => s.trim());
    return {
      nodes: (p[0] ?? "").replace(/nodes:/i, "").split(/[\s,]+/).filter(Boolean),
      edges: (p[1] ?? "").replace(/edges:/i, "").split(/[\s,]+/).filter(Boolean).map((e) => e.split("-") as [string, string]),
      start: (p[2] ?? "").replace(/start:/i, "").trim() || "A",
      directed: false,
    };
  },
  run,
  complexity: { best: "O(V + E)", average: "O(V + E)", worst: "O(V + E)", space: "O(V)", auxiliary: "O(V) recursion", why: "Each edge and vertex visited once." },
  code: {
    javascript: `function dfs(adj, u, vis = new Set()) {
  vis.add(u);
  for (const v of adj[u]) if (!vis.has(v)) dfs(adj, v, vis);
  return vis;
}`,
    python: `def dfs(adj, u, vis=None):
    if vis is None: vis = set()
    vis.add(u)
    for v in adj[u]:
        if v not in vis: dfs(adj, v, vis)
    return vis`,
    cpp: `void dfs(vector<vector<int>>& adj, int u, vector<bool>& vis) {
  vis[u] = true;
  for (int v : adj[u]) if (!vis[v]) dfs(adj, v, vis);
}`,
    java: `void dfs(List<List<Integer>> adj, int u, boolean[] vis) {
  vis[u] = true;
  for (int v : adj.get(u)) if (!vis[v]) dfs(adj, v, vis);
}`,
  },
  notes: {
    definition: "DFS explores as far as possible along each branch before backtracking, using recursion (or an explicit stack).",
    working: "Mark node visited, recurse into unvisited neighbors, backtrack when done.",
    advantages: ["Simple recursive definition", "Detects cycles and articulation points"],
    disadvantages: ["Recursion may overflow on deep graphs", "Doesn't give shortest path in unweighted graphs"],
    applications: ["Connected components", "Topological sort", "Cycle detection", "Maze solving"],
    mistakes: ["Not marking on entry (causes revisits)", "Iterative DFS pushing already-visited nodes"],
    interview: ["Iterative DFS with a stack.", "Detect cycle in directed vs undirected graph.", "Bridges and articulation points."],
  },
};