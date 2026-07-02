import type { AlgorithmModule, AlgoStep } from "./types";
import type { GraphInput } from "./bfs";

function parseWG(raw: string): GraphInput & { rawEdges: [string, string, number][] } {
  const p = raw.split("|").map((s) => s.trim());
  const nodes = (p[0] ?? "").replace(/nodes:/i, "").split(/[\s,]+/).filter(Boolean);
  const rawEdges = (p[1] ?? "").replace(/edges:/i, "").split(/[\s,]+/).filter(Boolean).map((e) => { const [a, b, w] = e.split("-"); return [a, b, Number(w)] as [string, string, number]; });
  return { nodes, edges: rawEdges.map((e) => [e[0], e[1]]), start: nodes[0], directed: false, rawEdges };
}

// ─── Prim ────────────────────────────────────────────────────────────────
function runPrim(input: unknown): AlgoStep[] {
  const { nodes, rawEdges } = input as ReturnType<typeof parseWG>;
  const adj = new Map<string, [string, number][]>();
  nodes.forEach((n) => adj.set(n, []));
  rawEdges.forEach(([a, b, w]) => { adj.get(a)?.push([b, w]); adj.get(b)?.push([a, w]); });
  const inMST = new Set<string>([nodes[0]]);
  const steps: AlgoStep[] = [];
  const chosen: [string, string, number][] = [];
  steps.push({ event: { type: "visit-node", node: nodes[0] }, explanation: `Start Prim's from ${nodes[0]}.`, line: 1, vars: { mst: [], total: 0 } });
  while (inMST.size < nodes.length) {
    let best: [string, string, number] | null = null;
    for (const u of inMST)
      for (const [v, w] of adj.get(u) ?? [])
        if (!inMST.has(v) && (!best || w < best[2])) best = [u, v, w];
    if (!best) break;
    const [u, v, w] = best;
    inMST.add(v); chosen.push([u, v, w]);
    steps.push({ event: { type: "traverse-edge", from: u, to: v }, explanation: `Add cheapest crossing edge ${u}—${v} (${w}).`, line: 3 });
    steps.push({ event: { type: "visit-node", node: v }, explanation: `${v} joins the MST.`, line: 4, vars: { mst: [...chosen], total: chosen.reduce((s, e) => s + e[2], 0) } });
  }
  steps.push({ event: { type: "return", value: chosen }, explanation: `MST weight = ${chosen.reduce((s, e) => s + e[2], 0)}.`, line: 6, vars: { mst: chosen } });
  return steps;
}

export const prim: AlgorithmModule = {
  slug: "prim", name: "Prim's MST", category: "Graphs",
  tagline: "Grow a minimum spanning tree by adding the cheapest crossing edge.", visualizer: "graph",
  defaultInput: "nodes: A,B,C,D,E | edges: A-B-2,A-C-3,B-C-1,B-D-4,C-D-5,D-E-2,C-E-6",
  parseInput: (raw) => parseWG(raw), run: runPrim,
  complexity: { best: "O(E log V)", average: "O(E log V)", worst: "O(E log V)", space: "O(V + E)", auxiliary: "O(V)", why: "Priority-queue based Prim; each edge triggers at most one PQ op." },
  code: {
    javascript: `function prim(adj, s) {
  const inMST = new Set([s]);
  const pq = new MinHeap();
  for (const [v, w] of adj[s]) pq.push([w, s, v]);
  const mst = [];
  while (pq.size && inMST.size < Object.keys(adj).length) {
    const [w, u, v] = pq.pop();
    if (inMST.has(v)) continue;
    inMST.add(v); mst.push([u, v, w]);
    for (const [x, wx] of adj[v]) if (!inMST.has(x)) pq.push([wx, v, x]);
  }
  return mst;
}`,
    python: `import heapq
def prim(adj, s):
    inMST = {s}; pq = [(w, s, v) for v, w in adj[s]]
    heapq.heapify(pq); mst = []
    while pq and len(inMST) < len(adj):
        w, u, v = heapq.heappop(pq)
        if v in inMST: continue
        inMST.add(v); mst.append((u, v, w))
        for x, wx in adj[v]:
            if x not in inMST: heapq.heappush(pq, (wx, v, x))
    return mst`,
    cpp: `// Priority queue of (weight, u, v).`,
    java: `// PriorityQueue<int[]> ordered by weight.`,
  },
  notes: {
    definition: "Prim's builds a minimum spanning tree by repeatedly picking the cheapest edge that connects a new vertex to the growing tree.",
    working: "Start with any vertex. Maintain a priority queue of crossing edges. Pop the cheapest whose other endpoint is unseen; add it.",
    advantages: ["Great for dense graphs (with adjacency matrix)", "Simple to reason about"],
    disadvantages: ["Needs a priority queue for good performance"],
    applications: ["Network design", "Approximating traveling salesman", "Cluster analysis"],
    mistakes: ["Not skipping stale PQ entries", "Forgetting the graph must be connected"],
    interview: ["Prim vs Kruskal — when to choose each?", "Prove the cut property."],
  },
};

// ─── Kruskal ─────────────────────────────────────────────────────────────
function runKruskal(input: unknown): AlgoStep[] {
  const { nodes, rawEdges } = input as ReturnType<typeof parseWG>;
  const parent = new Map<string, string>();
  nodes.forEach((n) => parent.set(n, n));
  const find = (x: string): string => (parent.get(x) === x ? x : (parent.set(x, find(parent.get(x)!)), parent.get(x)!));
  const union = (a: string, b: string) => { const ra = find(a), rb = find(b); if (ra !== rb) { parent.set(ra, rb); return true; } return false; };
  const sorted = [...rawEdges].sort((a, b) => a[2] - b[2]);
  const steps: AlgoStep[] = [];
  steps.push({ event: { type: "step", note: "sort" }, explanation: `Sort edges by weight.`, line: 1, vars: { edges: sorted.map((e) => e.join("-")) } });
  const mst: [string, string, number][] = [];
  for (const [u, v, w] of sorted) {
    steps.push({ event: { type: "traverse-edge", from: u, to: v }, explanation: `Consider ${u}—${v} (${w}).`, line: 3 });
    if (union(u, v)) {
      mst.push([u, v, w]);
      steps.push({ event: { type: "visit-node", node: v }, explanation: `Add — no cycle. MST size ${mst.length}.`, line: 4, vars: { mst: [...mst] } });
    } else {
      steps.push({ event: { type: "step", note: "cycle" }, explanation: `Skip — would form a cycle.`, line: 5 });
    }
  }
  steps.push({ event: { type: "return", value: mst }, explanation: `MST weight = ${mst.reduce((s, e) => s + e[2], 0)}.`, line: 7, vars: { mst } });
  return steps;
}

export const kruskal: AlgorithmModule = {
  slug: "kruskal", name: "Kruskal's MST", category: "Graphs",
  tagline: "Sort edges by weight; add each if it doesn't form a cycle (DSU).", visualizer: "graph",
  defaultInput: "nodes: A,B,C,D,E | edges: A-B-2,A-C-3,B-C-1,B-D-4,C-D-5,D-E-2,C-E-6",
  parseInput: (raw) => parseWG(raw), run: runKruskal,
  complexity: { best: "O(E log E)", average: "O(E log E)", worst: "O(E log E)", space: "O(V)", auxiliary: "O(V) for DSU", why: "Dominated by sorting the edges." },
  code: {
    javascript: `function kruskal(V, edges) {
  edges.sort((a, b) => a[2] - b[2]);
  const p = Array.from({length: V}, (_, i) => i);
  const find = x => p[x] === x ? x : (p[x] = find(p[x]));
  const mst = [];
  for (const [u, v, w] of edges) {
    const ru = find(u), rv = find(v);
    if (ru !== rv) { p[ru] = rv; mst.push([u, v, w]); }
  }
  return mst;
}`,
    python: `def kruskal(V, edges):
    edges.sort(key=lambda e: e[2])
    p = list(range(V))
    def find(x): 
        while p[x] != x: p[x] = p[p[x]]; x = p[x]
        return x
    mst = []
    for u, v, w in edges:
        ru, rv = find(u), find(v)
        if ru != rv: p[ru] = rv; mst.append((u, v, w))
    return mst`,
    cpp: `// Sort edges by weight, DSU with path compression.`,
    java: `// Sort edges, apply Union-Find.`,
  },
  notes: {
    definition: "Kruskal's builds an MST by picking edges in increasing weight order, skipping those that would form a cycle.",
    working: "Sort edges; iterate and use Union-Find to detect cycles in near-constant time.",
    advantages: ["Great for sparse graphs", "Easy to implement with DSU"],
    disadvantages: ["Sorting dominates runtime"],
    applications: ["Network design", "Clustering (single-link)", "MST-based approximations"],
    mistakes: ["Forgetting path compression / union by rank", "Not stopping after V−1 edges"],
    interview: ["Kruskal vs Prim tradeoffs.", "Minimum bottleneck spanning tree."],
  },
};