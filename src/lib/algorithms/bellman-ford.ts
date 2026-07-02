import type { AlgorithmModule, AlgoStep } from "./types";
import type { GraphInput } from "./bfs";

function parseWG(raw: string) {
  const p = raw.split("|").map((s) => s.trim());
  const nodes = (p[0] ?? "").replace(/nodes:/i, "").split(/[\s,]+/).filter(Boolean);
  const edges = (p[1] ?? "").replace(/edges:/i, "").split(/[\s,]+/).filter(Boolean).map((e) => {
    const [a, b, w] = e.split("-");
    return [a, b, Number(w ?? 1)] as [string, string, number];
  });
  const start = (p[2] ?? "").replace(/start:/i, "").trim() || nodes[0];
  return { nodes, edges: edges.map((e) => [e[0], e[1]] as [string, string]), start, directed: true, rawEdges: edges };
}

function run(input: unknown): AlgoStep[] {
  const { nodes, start, rawEdges } = input as ReturnType<typeof parseWG>;
  const steps: AlgoStep[] = [];
  const dist = new Map<string, number>();
  nodes.forEach((n) => dist.set(n, Infinity));
  dist.set(start, 0);
  steps.push({ event: { type: "step", note: "init" }, explanation: `Bellman-Ford from ${start}. Relax all edges V−1 times.`, line: 1, vars: { dist: Object.fromEntries(dist) } });
  for (let i = 0; i < nodes.length - 1; i++) {
    steps.push({ event: { type: "step", note: "iter" }, explanation: `Iteration ${i + 1}.`, line: 2, vars: { dist: Object.fromEntries(dist) } });
    for (const [u, v, w] of rawEdges) {
      steps.push({ event: { type: "traverse-edge", from: u, to: v }, explanation: `Relax ${u} → ${v} (${w}).`, line: 3 });
      const nd = (dist.get(u) ?? Infinity) + w;
      if (nd < (dist.get(v) ?? Infinity)) {
        dist.set(v, nd);
        steps.push({ event: { type: "update-distance", node: v, distance: nd }, explanation: `dist[${v}] ← ${nd}.`, line: 4, vars: { dist: Object.fromEntries(dist) } });
      }
    }
  }
  // Negative cycle check
  for (const [u, v, w] of rawEdges) {
    if ((dist.get(u) ?? Infinity) + w < (dist.get(v) ?? Infinity)) {
      steps.push({ event: { type: "step", note: "neg cycle" }, explanation: `Negative cycle detected via edge ${u} → ${v}.`, line: 6, vars: { dist: Object.fromEntries(dist) } });
      steps.push({ event: { type: "return", value: "negative cycle" }, explanation: `Abort.`, line: 7 });
      return steps;
    }
  }
  steps.push({ event: { type: "return", value: Object.fromEntries(dist) }, explanation: `Shortest distances found.`, line: 8, vars: { dist: Object.fromEntries(dist) } });
  return steps;
}

export const bellmanFord: AlgorithmModule = {
  slug: "bellman-ford", name: "Bellman-Ford", category: "Graphs",
  tagline: "Shortest paths that tolerate negative edge weights.", visualizer: "graph",
  defaultInput: "nodes: A,B,C,D,E | edges: A-B-4,A-C-5,B-C--3,C-D-4,D-E-2 | start: A",
  parseInput: (raw): GraphInput & { rawEdges: [string, string, number][] } => {
    const p = parseWG(raw);
    return { nodes: p.nodes, edges: p.edges, start: p.start, directed: p.directed, rawEdges: p.rawEdges };
  },
  run,
  complexity: { best: "O(VE)", average: "O(VE)", worst: "O(VE)", space: "O(V)", auxiliary: "O(V)", why: "V − 1 rounds of relaxing all E edges." },
  code: {
    javascript: `function bellmanFord(V, edges, s) {
  const d = new Array(V).fill(Infinity); d[s] = 0;
  for (let i = 0; i < V - 1; i++)
    for (const [u, v, w] of edges)
      if (d[u] + w < d[v]) d[v] = d[u] + w;
  for (const [u, v, w] of edges)
    if (d[u] + w < d[v]) return null; // negative cycle
  return d;
}`,
    python: `def bellman_ford(V, edges, s):
    d = [float('inf')] * V; d[s] = 0
    for _ in range(V - 1):
        for u, v, w in edges:
            if d[u] + w < d[v]: d[v] = d[u] + w
    for u, v, w in edges:
        if d[u] + w < d[v]: return None
    return d`,
    cpp: `vector<int> bf(int V, vector<tuple<int,int,int>>& e, int s) {
  vector<int> d(V, INT_MAX); d[s] = 0;
  for (int i = 0; i < V - 1; ++i)
    for (auto [u, v, w] : e)
      if (d[u] != INT_MAX && d[u] + w < d[v]) d[v] = d[u] + w;
  return d;
}`,
    java: `int[] bf(int V, int[][] e, int s) {
  int[] d = new int[V]; Arrays.fill(d, Integer.MAX_VALUE); d[s] = 0;
  for (int i = 0; i < V - 1; i++) for (int[] x : e)
    if (d[x[0]] != Integer.MAX_VALUE && d[x[0]] + x[2] < d[x[1]]) d[x[1]] = d[x[0]] + x[2];
  return d;
}`,
  },
  notes: {
    definition: "Bellman-Ford finds shortest paths from a source, correctly handling negative edge weights and detecting negative cycles.",
    working: "Relax every edge V−1 times. A shortest path has at most V−1 edges, so distances stabilize. A further round of relaxation that still improves signals a negative cycle.",
    advantages: ["Handles negative weights", "Detects negative cycles"],
    disadvantages: ["Slower than Dijkstra", "O(VE) time"],
    applications: ["Currency arbitrage detection", "Distance-vector routing (RIP)"],
    mistakes: ["Comparing INT_MAX + w without overflow guard", "Forgetting the negative-cycle check"],
    interview: ["Bellman-Ford vs Dijkstra vs SPFA.", "Detect a negative cycle reachable from the source."],
  },
};