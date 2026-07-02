import type { AlgorithmModule, AlgoStep, WeightedGraphInput } from "./types";
import type { GraphInput } from "./bfs";

function parseWG(raw: string): WeightedGraphInput & GraphInput {
  const p = raw.split("|").map((s) => s.trim());
  const nodes = (p[0] ?? "").replace(/nodes:/i, "").split(/[\s,]+/).filter(Boolean);
  const edges = (p[1] ?? "").replace(/edges:/i, "").split(/[\s,]+/).filter(Boolean).map((e) => {
    const [a, b, w] = e.split("-");
    return [a, b, Number(w ?? 1)] as [string, string, number];
  });
  const start = (p[2] ?? "").replace(/start:/i, "").trim() || nodes[0];
  return { nodes, edges: edges.map((e) => [e[0], e[1]]), start, directed: false } as GraphInput & WeightedGraphInput;
}

function run(input: unknown): AlgoStep[] {
  const { nodes, edges: rawEdges, start, directed } = input as GraphInput & { edges: [string, string, number][] } & { edges: [string, string][] };
  // Support both shapes
  const edges = (input as { edges: unknown[] }).edges as [string, string, number][];
  const adj = new Map<string, [string, number][]>();
  nodes.forEach((n) => adj.set(n, []));
  edges.forEach(([a, b, w]) => {
    adj.get(a)?.push([b, w]);
    if (!directed) adj.get(b)?.push([a, w]);
  });
  void rawEdges;
  const steps: AlgoStep[] = [];
  const dist = new Map<string, number>();
  nodes.forEach((n) => dist.set(n, Infinity));
  dist.set(start, 0);
  const visited = new Set<string>();
  steps.push({ event: { type: "step", note: "init" }, explanation: `Dijkstra from ${start}. All distances = ∞ except start = 0.`, line: 1, vars: { dist: Object.fromEntries(dist), visited: [] } });
  for (let k = 0; k < nodes.length; k++) {
    // pick smallest-distance unvisited
    let u: string | null = null; let best = Infinity;
    for (const [n, d] of dist) if (!visited.has(n) && d < best) { best = d; u = n; }
    if (!u || best === Infinity) break;
    visited.add(u);
    steps.push({ event: { type: "visit-node", node: u }, explanation: `Pick ${u} with min distance ${best}.`, line: 3, vars: { current: u, dist: Object.fromEntries(dist), visited: [...visited] } });
    for (const [v, w] of adj.get(u) ?? []) {
      steps.push({ event: { type: "traverse-edge", from: u, to: v }, explanation: `Relax edge ${u} → ${v} (weight ${w}).`, line: 5 });
      const nd = (dist.get(u) ?? Infinity) + w;
      if (nd < (dist.get(v) ?? Infinity)) {
        dist.set(v, nd);
        steps.push({ event: { type: "update-distance", node: v, distance: nd }, explanation: `Improve dist[${v}] to ${nd}.`, line: 6, vars: { dist: Object.fromEntries(dist) } });
      }
    }
  }
  steps.push({ event: { type: "return", value: Object.fromEntries(dist) }, explanation: `Shortest distances computed.`, line: 8, vars: { dist: Object.fromEntries(dist) } });
  return steps;
}

export const dijkstra: AlgorithmModule = {
  slug: "dijkstra", name: "Dijkstra's Shortest Path", category: "Graphs",
  tagline: "Single-source shortest paths in a weighted graph with non-negative edges.", visualizer: "graph",
  defaultInput: "nodes: A,B,C,D,E | edges: A-B-4,A-C-1,C-B-2,B-D-1,C-D-5,D-E-3 | start: A",
  parseInput: (raw) => parseWG(raw),
  run,
  complexity: { best: "O((V + E) log V)", average: "O((V + E) log V)", worst: "O((V + E) log V)", space: "O(V)", auxiliary: "O(V)", why: "Priority queue extracts each node once; each edge triggers at most one decrease-key." },
  code: {
    javascript: `function dijkstra(adj, s) {
  const d = {}; for (const u in adj) d[u] = Infinity;
  d[s] = 0;
  const pq = new MinHeap([[0, s]]);
  while (pq.size) {
    const [du, u] = pq.pop();
    if (du > d[u]) continue;
    for (const [v, w] of adj[u])
      if (du + w < d[v]) { d[v] = du + w; pq.push([d[v], v]); }
  }
  return d;
}`,
    python: `import heapq
def dijkstra(adj, s):
    d = {u: float('inf') for u in adj}
    d[s] = 0; pq = [(0, s)]
    while pq:
        du, u = heapq.heappop(pq)
        if du > d[u]: continue
        for v, w in adj[u]:
            if du + w < d[v]:
                d[v] = du + w; heapq.heappush(pq, (d[v], v))
    return d`,
    cpp: `vector<int> dijkstra(vector<vector<pair<int,int>>>& adj, int s) {
  int n = adj.size();
  vector<int> d(n, INT_MAX); d[s] = 0;
  priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
  pq.push({0, s});
  while (!pq.empty()) {
    auto [du, u] = pq.top(); pq.pop();
    if (du > d[u]) continue;
    for (auto [v, w] : adj[u])
      if (du + w < d[v]) { d[v] = du + w; pq.push({d[v], v}); }
  }
  return d;
}`,
    java: `int[] dijkstra(List<List<int[]>> adj, int s) {
  int n = adj.size(); int[] d = new int[n];
  Arrays.fill(d, Integer.MAX_VALUE); d[s] = 0;
  PriorityQueue<int[]> pq = new PriorityQueue<>((a,b)->a[0]-b[0]);
  pq.offer(new int[]{0, s});
  while (!pq.isEmpty()) {
    int[] cur = pq.poll(); int du = cur[0], u = cur[1];
    if (du > d[u]) continue;
    for (int[] e : adj.get(u))
      if (du + e[1] < d[e[0]]) { d[e[0]] = du + e[1]; pq.offer(new int[]{d[e[0]], e[0]}); }
  }
  return d;
}`,
  },
  notes: {
    definition: "Dijkstra computes the shortest path from a source vertex to every other vertex in a graph with non-negative edge weights.",
    working: "Greedily pick the unvisited vertex with smallest tentative distance and relax its outgoing edges.",
    advantages: ["Optimal for non-negative weights", "Efficient with a binary heap"],
    disadvantages: ["Fails on negative weights", "Slower than BFS for unweighted graphs"],
    applications: ["Road-network routing", "Network packet routing", "Game AI pathfinding (basis for A*)"],
    mistakes: ["Not skipping stale PQ entries", "Using it on graphs with negative edges"],
    interview: ["Why does Dijkstra fail with negative edges?", "Relate to A* and Uniform Cost Search."],
  },
};