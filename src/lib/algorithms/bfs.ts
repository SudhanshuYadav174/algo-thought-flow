import type { AlgorithmModule, AlgoStep } from "./types";

export interface GraphInput {
  nodes: string[];
  edges: [string, string][];
  start: string;
  directed?: boolean;
}

function run(input: unknown): AlgoStep[] {
  const { nodes, edges, start, directed } = input as GraphInput;
  const adj = new Map<string, string[]>();
  nodes.forEach((n) => adj.set(n, []));
  edges.forEach(([a, b]) => {
    adj.get(a)?.push(b);
    if (!directed) adj.get(b)?.push(a);
  });
  const steps: AlgoStep[] = [];
  const visited = new Set<string>();
  const queue: string[] = [start];
  visited.add(start);
  steps.push({
    event: { type: "enqueue", node: start },
    explanation: `Start BFS from node ${start}. Enqueue it and mark visited.`,
    line: 3,
    vars: { queue: [...queue], visited: [...visited] },
  });
  while (queue.length) {
    const u = queue.shift()!;
    steps.push({
      event: { type: "dequeue", node: u },
      explanation: `Dequeue ${u}.`,
      line: 5,
      vars: { queue: [...queue], visited: [...visited] },
    });
    steps.push({
      event: { type: "visit-node", node: u },
      explanation: `Visit node ${u}. Explore its neighbors.`,
      line: 6,
      vars: { current: u, queue: [...queue] },
    });
    for (const v of adj.get(u) ?? []) {
      steps.push({
        event: { type: "traverse-edge", from: u, to: v },
        explanation: `Look at edge ${u} → ${v}.`,
        line: 7,
      });
      if (!visited.has(v)) {
        visited.add(v);
        queue.push(v);
        steps.push({
          event: { type: "enqueue", node: v },
          explanation: `${v} is unvisited: mark visited and enqueue.`,
          line: 9,
          vars: { queue: [...queue], visited: [...visited] },
        });
      } else {
        steps.push({
          event: { type: "step", note: "already visited" },
          explanation: `${v} is already visited, skip.`,
          line: 8,
        });
      }
    }
  }
  steps.push({
    event: { type: "return", value: [...visited] },
    explanation: `Queue is empty. BFS complete. Visited order: ${[...visited].join(", ")}.`,
    line: 12,
  });
  return steps;
}

export const bfs: AlgorithmModule = {
  slug: "bfs",
  name: "Breadth-First Search",
  category: "Graphs",
  tagline: "Explore a graph level by level using a queue.",
  visualizer: "graph",
  defaultInput: "nodes: A,B,C,D,E,F | edges: A-B,A-C,B-D,C-E,E-F | start: A",
  parseInput: (raw): GraphInput => {
    const parts = raw.split("|").map((s) => s.trim());
    const nodes = (parts[0] ?? "").replace(/nodes:/i, "").split(/[\s,]+/).filter(Boolean);
    const edges = (parts[1] ?? "").replace(/edges:/i, "").split(/[\s,]+/).filter(Boolean)
      .map((e) => e.split("-") as [string, string]);
    const start = (parts[2] ?? "").replace(/start:/i, "").trim() || nodes[0];
    return { nodes, edges, start, directed: false };
  },
  run,
  complexity: {
    best: "O(V + E)",
    average: "O(V + E)",
    worst: "O(V + E)",
    space: "O(V)",
    auxiliary: "O(V) for the queue and visited set",
    why: "Each vertex and each edge is examined at most once.",
  },
  code: {
    javascript: `function bfs(adj, start) {
  const visited = new Set([start]);
  const queue = [start];
  while (queue.length) {
    const u = queue.shift();
    for (const v of adj[u]) {
      if (!visited.has(v)) {
        visited.add(v);
        queue.push(v);
      }
    }
  }
  return visited;
}`,
    python: `from collections import deque
def bfs(adj, start):
    visited = {start}
    q = deque([start])
    while q:
        u = q.popleft()
        for v in adj[u]:
            if v not in visited:
                visited.add(v)
                q.append(v)
    return visited`,
    cpp: `void bfs(vector<vector<int>>& adj, int s) {
  vector<bool> vis(adj.size(), false);
  queue<int> q; q.push(s); vis[s] = true;
  while (!q.empty()) {
    int u = q.front(); q.pop();
    for (int v : adj[u]) if (!vis[v]) {
      vis[v] = true; q.push(v);
    }
  }
}`,
    java: `void bfs(List<List<Integer>> adj, int s) {
  boolean[] vis = new boolean[adj.size()];
  Queue<Integer> q = new ArrayDeque<>();
  q.add(s); vis[s] = true;
  while (!q.isEmpty()) {
    int u = q.poll();
    for (int v : adj.get(u)) if (!vis[v]) {
      vis[v] = true; q.add(v);
    }
  }
}`,
  },
  notes: {
    definition: "BFS explores a graph one level at a time from a source node, using a FIFO queue.",
    working: "Enqueue the source, then repeatedly dequeue a node and enqueue its unvisited neighbors. This visits all nodes at distance k before any at distance k+1.",
    advantages: ["Finds shortest path in unweighted graphs", "Simple and predictable", "Iterative — no stack-overflow risk"],
    disadvantages: ["Uses O(V) extra memory for the queue", "Not suited for weighted shortest paths (use Dijkstra)"],
    applications: ["Shortest path in unweighted graphs", "Web crawling", "Peer-to-peer discovery", "Level-order tree traversal"],
    mistakes: ["Marking nodes visited on dequeue instead of enqueue (allows duplicates in the queue)", "Using a stack instead of a queue"],
    interview: [
      "Why does BFS give shortest paths in unweighted graphs?",
      "Implement BFS on a grid (word ladder, rotting oranges).",
      "Multi-source BFS use cases.",
    ],
  },
};