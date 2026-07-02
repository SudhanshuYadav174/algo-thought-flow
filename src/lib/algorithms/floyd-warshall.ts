import type { AlgorithmModule, AlgoStep } from "./types";

function run(input: unknown): AlgoStep[] {
  const { nodes, edges } = input as { nodes: string[]; edges: [string, string, number][] };
  const n = nodes.length;
  const idx = new Map(nodes.map((v, i) => [v, i]));
  const dist: number[][] = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : Infinity)));
  for (const [a, b, w] of edges) { dist[idx.get(a)!][idx.get(b)!] = w; }
  const steps: AlgoStep[] = [];
  steps.push({ event: { type: "step", note: "init" }, explanation: `Initialize distance matrix.`, line: 1, vars: { dist: dist.map((r) => [...r]) } });
  for (let k = 0; k < n; k++) {
    steps.push({ event: { type: "step", note: "k" }, explanation: `Allow paths through ${nodes[k]}.`, line: 3, vars: { k: nodes[k] } });
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (dist[i][k] + dist[k][j] < dist[i][j]) {
          dist[i][j] = dist[i][k] + dist[k][j];
          steps.push({ event: { type: "step", note: "relax" }, explanation: `${nodes[i]}→${nodes[j]} improved via ${nodes[k]} to ${dist[i][j]}.`, line: 4, vars: { dist: dist.map((r) => [...r]) } });
        }
      }
    }
  }
  steps.push({ event: { type: "return", value: dist }, explanation: `All-pairs shortest paths.`, line: 6, vars: { dist } });
  return steps;
}

export const floydWarshall: AlgorithmModule = {
  slug: "floyd-warshall", name: "Floyd-Warshall", category: "Graphs",
  tagline: "All-pairs shortest paths in O(V³) via DP.", visualizer: "generic",
  defaultInput: "nodes: A,B,C,D | edges: A-B-3,A-C-6,B-C-2,B-D-1,C-D-4,D-A-8",
  parseInput: (raw): { nodes: string[]; edges: [string, string, number][] } => {
    const p = raw.split("|").map((s) => s.trim());
    const nodes = (p[0] ?? "").replace(/nodes:/i, "").split(/[\s,]+/).filter(Boolean);
    const edges = (p[1] ?? "").replace(/edges:/i, "").split(/[\s,]+/).filter(Boolean).map((e) => { const [a, b, w] = e.split("-"); return [a, b, Number(w)] as [string, string, number]; });
    return { nodes, edges };
  },
  run,
  complexity: { best: "O(V³)", average: "O(V³)", worst: "O(V³)", space: "O(V²)", auxiliary: "O(V²)", why: "Triple nested loop over all vertices." },
  code: {
    javascript: `function floydWarshall(d) {
  const n = d.length;
  for (let k = 0; k < n; k++)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++)
        if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];
  return d;
}`,
    python: `def floyd(d):
    n = len(d)
    for k in range(n):
        for i in range(n):
            for j in range(n):
                if d[i][k] + d[k][j] < d[i][j]:
                    d[i][j] = d[i][k] + d[k][j]
    return d`,
    cpp: `void fw(vector<vector<int>>& d) {
  int n = d.size();
  for (int k = 0; k < n; k++)
    for (int i = 0; i < n; i++)
      for (int j = 0; j < n; j++)
        if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];
}`,
    java: `void fw(int[][] d) {
  int n = d.length;
  for (int k = 0; k < n; k++) for (int i = 0; i < n; i++) for (int j = 0; j < n; j++)
    if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];
}`,
  },
  notes: {
    definition: "Computes shortest paths between every pair of vertices in a weighted graph.",
    working: "For each intermediate vertex k, check whether going i → k → j is shorter than the current i → j.",
    advantages: ["Simple to implement", "Handles negative weights (no negative cycles)"],
    disadvantages: ["O(V³) time — infeasible for very large graphs"],
    applications: ["All-pairs distances", "Transitive closure", "Detect negative cycle (diagonal < 0)"],
    mistakes: ["Wrong loop order — k must be the outer loop", "Using Infinity without overflow guards"],
    interview: ["When to use Floyd-Warshall vs running Dijkstra V times.", "Transitive closure with boolean AND/OR."],
  },
};