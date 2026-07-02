import type { AlgorithmModule, AlgoStep } from "./types";

// ─── DSU (Union-Find) ────────────────────────────────────────────────────
function runDSU(input: unknown): AlgoStep[] {
  const { n, ops } = input as { n: number; ops: [string, number, number][] };
  const parent = Array.from({ length: n }, (_, i) => i);
  const rank = new Array(n).fill(0);
  const steps: AlgoStep[] = [];
  function find(x: number): number { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; }
  function union(a: number, b: number): boolean {
    const ra = find(a), rb = find(b);
    if (ra === rb) return false;
    if (rank[ra] < rank[rb]) parent[ra] = rb;
    else if (rank[rb] < rank[ra]) parent[rb] = ra;
    else { parent[rb] = ra; rank[ra]++; }
    return true;
  }
  steps.push({ event: { type: "step", note: "init" }, explanation: `Init ${n} singletons.`, line: 1, vars: { arr: [...parent] } });
  for (const [op, a, b] of ops) {
    if (op === "union") {
      const merged = union(a, b);
      steps.push({ event: { type: "step", note: "union" }, explanation: `Union(${a}, ${b}) ${merged ? "→ merged" : "→ already connected"}. parent = [${parent.join(", ")}].`, line: 3, vars: { arr: [...parent] } });
    } else if (op === "find") {
      const r = find(a);
      steps.push({ event: { type: "step", note: "find" }, explanation: `Find(${a}) = ${r}.`, line: 5, vars: { arr: [...parent] } });
    }
  }
  steps.push({ event: { type: "return", value: parent }, explanation: `Final parents.`, line: 7, vars: { arr: [...parent] } });
  return steps;
}

export const dsu: AlgorithmModule = {
  slug: "dsu", name: "Disjoint Set Union (Union-Find)", category: "Advanced",
  tagline: "Near-O(1) union and find with path compression + union by rank.", visualizer: "array",
  defaultInput: "n: 6 | union 0 1, union 2 3, union 4 5, union 1 3, find 4, union 3 5, find 0",
  parseInput: (raw): { n: number; ops: [string, number, number][] } => {
    const [l, r] = raw.split("|");
    const n = Number((l ?? "").replace(/n:/i, "").trim());
    const ops = (r ?? "").split(/,/).map((s) => {
      const parts = s.trim().split(/\s+/);
      return [parts[0], Number(parts[1]), Number(parts[2] ?? -1)] as [string, number, number];
    });
    return { n, ops };
  },
  run: runDSU,
  complexity: { best: "O(α(n))", average: "O(α(n))", worst: "O(α(n))", space: "O(n)", auxiliary: "O(n)", why: "Path compression + union by rank give inverse-Ackermann amortized cost." },
  code: {
    javascript: `class DSU {
  constructor(n) { this.p = [...Array(n).keys()]; this.r = new Array(n).fill(0); }
  find(x) { while (this.p[x] !== x) { this.p[x] = this.p[this.p[x]]; x = this.p[x]; } return x; }
  union(a, b) {
    let ra = this.find(a), rb = this.find(b);
    if (ra === rb) return false;
    if (this.r[ra] < this.r[rb]) [ra, rb] = [rb, ra];
    this.p[rb] = ra;
    if (this.r[ra] === this.r[rb]) this.r[ra]++;
    return true;
  }
}`,
    python: `class DSU:
    def __init__(self, n): self.p=list(range(n)); self.r=[0]*n
    def find(self, x):
        while self.p[x] != x: self.p[x] = self.p[self.p[x]]; x = self.p[x]
        return x
    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb: return False
        if self.r[ra] < self.r[rb]: ra, rb = rb, ra
        self.p[rb] = ra
        if self.r[ra] == self.r[rb]: self.r[ra] += 1
        return True`,
    cpp: `struct DSU { vector<int> p, r; DSU(int n): p(n), r(n) { iota(p.begin(), p.end(), 0); } int find(int x){ while(p[x]!=x){p[x]=p[p[x]]; x=p[x];} return x;} bool unite(int a,int b){int ra=find(a), rb=find(b); if(ra==rb) return false; if(r[ra]<r[rb]) swap(ra,rb); p[rb]=ra; if(r[ra]==r[rb]) r[ra]++; return true;} };`,
    java: `class DSU { int[] p, r; DSU(int n){ p=new int[n]; r=new int[n]; for(int i=0;i<n;i++) p[i]=i; } int find(int x){ while(p[x]!=x){ p[x]=p[p[x]]; x=p[x]; } return x; } boolean union(int a,int b){ int ra=find(a), rb=find(b); if(ra==rb) return false; if(r[ra]<r[rb]){int t=ra; ra=rb; rb=t;} p[rb]=ra; if(r[ra]==r[rb]) r[ra]++; return true; } }`,
  },
  notes: {
    definition: "DSU maintains a partition of n elements supporting union and find operations in near-constant time.",
    working: "Each set is a rooted tree. Find follows parent pointers; path compression flattens the tree during find. Union links roots by rank/size to keep trees shallow.",
    advantages: ["Almost O(1) per operation", "Tiny implementation"],
    disadvantages: ["Doesn't support efficient split / delete"],
    applications: ["Kruskal's MST", "Connected components online", "Cycle detection in undirected graphs", "Percolation"],
    mistakes: ["Skipping path compression", "Union by rank comparison typo"],
    interview: ["Explain amortized analysis.", "Number of Connected Components.", "Accounts Merge."],
  },
};

// ─── Segment Tree (range sum + point update) ─────────────────────────────
function runSegTree(input: unknown): AlgoStep[] {
  const { arr, ops } = input as { arr: number[]; ops: string[] };
  const n = arr.length;
  const tree = new Array(4 * n).fill(0);
  function build(node: number, l: number, r: number) {
    if (l === r) { tree[node] = arr[l]; return; }
    const m = (l + r) >> 1;
    build(node * 2, l, m); build(node * 2 + 1, m + 1, r);
    tree[node] = tree[node * 2] + tree[node * 2 + 1];
  }
  function query(node: number, l: number, r: number, ql: number, qr: number): number {
    if (qr < l || r < ql) return 0;
    if (ql <= l && r <= qr) return tree[node];
    const m = (l + r) >> 1;
    return query(node * 2, l, m, ql, qr) + query(node * 2 + 1, m + 1, r, ql, qr);
  }
  function update(node: number, l: number, r: number, idx: number, v: number) {
    if (l === r) { tree[node] = v; return; }
    const m = (l + r) >> 1;
    if (idx <= m) update(node * 2, l, m, idx, v); else update(node * 2 + 1, m + 1, r, idx, v);
    tree[node] = tree[node * 2] + tree[node * 2 + 1];
  }
  const steps: AlgoStep[] = [];
  build(1, 0, n - 1);
  steps.push({ event: { type: "step", note: "built" }, explanation: `Segment tree built for [${arr.join(", ")}].`, line: 1, vars: { arr: [...arr], tree: [...tree] } });
  for (const raw of ops) {
    const parts = raw.trim().split(/\s+/);
    if (parts[0] === "query") {
      const [ql, qr] = [Number(parts[1]), Number(parts[2])];
      const sum = query(1, 0, n - 1, ql, qr);
      steps.push({ event: { type: "step", note: "query" }, explanation: `Range sum [${ql}, ${qr}] = ${sum}.`, line: 3, vars: { arr: [...arr] } });
    } else if (parts[0] === "update") {
      const [idx, v] = [Number(parts[1]), Number(parts[2])];
      arr[idx] = v; update(1, 0, n - 1, idx, v);
      steps.push({ event: { type: "overwrite", index: idx, value: v }, explanation: `Update arr[${idx}] = ${v}.`, line: 5, vars: { arr: [...arr] } });
    }
  }
  steps.push({ event: { type: "return", value: arr }, explanation: `Done.`, line: 7, vars: { arr: [...arr] } });
  return steps;
}

export const segmentTree: AlgorithmModule = {
  slug: "segment-tree", name: "Segment Tree — Range Sum", category: "Advanced",
  tagline: "Log-time range queries and point updates.", visualizer: "array",
  defaultInput: "arr: 1, 3, 5, 7, 9, 11 | ops: query 1 3, update 2 10, query 1 3, query 0 5",
  parseInput: (raw): { arr: number[]; ops: string[] } => {
    const [l, r] = raw.split("|");
    const arr = (l ?? "").replace(/arr:/i, "").split(/[\s,]+/).filter(Boolean).map(Number);
    const ops = (r ?? "").replace(/ops:/i, "").split(/,/).map((s) => s.trim()).filter(Boolean);
    return { arr, ops };
  },
  run: runSegTree,
  complexity: { best: "O(log n)", average: "O(log n)", worst: "O(log n)", space: "O(n)", auxiliary: "O(n) for tree", why: "Each query/update touches O(log n) nodes." },
  code: {
    javascript: `class SegTree {
  constructor(a) { this.n = a.length; this.t = new Array(4*this.n).fill(0); this.build(1, 0, this.n-1, a); }
  build(x, l, r, a) { if (l===r) { this.t[x]=a[l]; return; } const m=(l+r)>>1; this.build(2*x,l,m,a); this.build(2*x+1,m+1,r,a); this.t[x]=this.t[2*x]+this.t[2*x+1]; }
  query(x, l, r, ql, qr) { if (qr<l||r<ql) return 0; if (ql<=l&&r<=qr) return this.t[x]; const m=(l+r)>>1; return this.query(2*x,l,m,ql,qr)+this.query(2*x+1,m+1,r,ql,qr); }
  update(x, l, r, i, v) { if (l===r){this.t[x]=v; return;} const m=(l+r)>>1; if(i<=m) this.update(2*x,l,m,i,v); else this.update(2*x+1,m+1,r,i,v); this.t[x]=this.t[2*x]+this.t[2*x+1]; }
}`,
    python: `# Similar recursive build/query/update structure.`,
    cpp: `// Iterative or recursive segment tree with 4n storage.`,
    java: `// int[] tree = new int[4*n];`,
  },
  notes: {
    definition: "A segment tree stores associative range aggregates (sum, min, max, gcd) with efficient point/range updates.",
    working: "Each internal node stores the aggregate of its interval. Queries split the range; updates walk root-to-leaf and refresh ancestors.",
    advantages: ["Fast log-time ops", "Very flexible for aggregate types"],
    disadvantages: ["More memory than Fenwick", "More complex to code"],
    applications: ["Range sum / min / max with updates", "Lazy propagation for range updates", "Persistent structures"],
    mistakes: ["Wrong recurrence at internal nodes", "Off-by-one on inclusive/exclusive bounds"],
    interview: ["Range Min Query.", "Lazy propagation.", "Persistent segment tree."],
  },
};

// ─── Fenwick Tree (BIT) ──────────────────────────────────────────────────
function runFenwick(input: unknown): AlgoStep[] {
  const { arr, ops } = input as { arr: number[]; ops: string[] };
  const n = arr.length;
  const bit = new Array(n + 1).fill(0);
  function update(i: number, delta: number) { for (++i; i <= n; i += i & -i) bit[i] += delta; }
  function query(i: number) { let s = 0; for (++i; i > 0; i -= i & -i) s += bit[i]; return s; }
  function rangeSum(l: number, r: number) { return query(r) - (l > 0 ? query(l - 1) : 0); }
  const steps: AlgoStep[] = [];
  for (let i = 0; i < n; i++) update(i, arr[i]);
  steps.push({ event: { type: "step", note: "built" }, explanation: `BIT built for [${arr.join(", ")}].`, line: 1, vars: { arr: [...arr], bit: [...bit] } });
  for (const raw of ops) {
    const parts = raw.trim().split(/\s+/);
    if (parts[0] === "query") {
      const [l, r] = [Number(parts[1]), Number(parts[2])];
      const s = rangeSum(l, r);
      steps.push({ event: { type: "step", note: "query" }, explanation: `sum[${l}..${r}] = ${s}.`, line: 3, vars: { arr: [...arr], bit: [...bit] } });
    } else if (parts[0] === "update") {
      const [idx, v] = [Number(parts[1]), Number(parts[2])];
      update(idx, v - arr[idx]); arr[idx] = v;
      steps.push({ event: { type: "overwrite", index: idx, value: v }, explanation: `Set arr[${idx}] = ${v}; propagate through BIT.`, line: 5, vars: { arr: [...arr], bit: [...bit] } });
    }
  }
  steps.push({ event: { type: "return", value: arr }, explanation: `Done.`, line: 7, vars: { arr: [...arr] } });
  return steps;
}

export const fenwick: AlgorithmModule = {
  slug: "fenwick", name: "Fenwick Tree (BIT)", category: "Advanced",
  tagline: "Compact log-time prefix sums using low-bit indexing.", visualizer: "array",
  defaultInput: "arr: 1, 2, 3, 4, 5, 6, 7, 8 | ops: query 2 5, update 3 10, query 2 5, query 0 7",
  parseInput: (raw): { arr: number[]; ops: string[] } => {
    const [l, r] = raw.split("|");
    return { arr: (l ?? "").replace(/arr:/i, "").split(/[\s,]+/).filter(Boolean).map(Number), ops: (r ?? "").replace(/ops:/i, "").split(/,/).map((s) => s.trim()).filter(Boolean) };
  },
  run: runFenwick,
  complexity: { best: "O(log n)", average: "O(log n)", worst: "O(log n)", space: "O(n)", auxiliary: "O(n)", why: "Every op traverses at most log n indices via i & -i." },
  code: {
    javascript: `class BIT {
  constructor(n) { this.n = n; this.b = new Array(n + 1).fill(0); }
  update(i, d) { for (i++; i <= this.n; i += i & -i) this.b[i] += d; }
  query(i) { let s = 0; for (i++; i > 0; i -= i & -i) s += this.b[i]; return s; }
}`,
    python: `class BIT:
    def __init__(self, n): self.n=n; self.b=[0]*(n+1)
    def update(self, i, d):
        i += 1
        while i <= self.n: self.b[i] += d; i += i & -i
    def query(self, i):
        s = 0; i += 1
        while i > 0: s += self.b[i]; i -= i & -i
        return s`,
    cpp: `int bit[N+1];
void upd(int i, int d){ for(++i; i<=N; i+=i&-i) bit[i]+=d; }
int qry(int i){ int s=0; for(++i; i>0; i-=i&-i) s+=bit[i]; return s; }`,
    java: `int[] b = new int[n+1];
void upd(int i, int d){ for(++i; i<=n; i+=i&-i) b[i]+=d; }
int qry(int i){ int s=0; for(++i; i>0; i-=i&-i) s+=b[i]; return s; }`,
  },
  notes: {
    definition: "A Fenwick tree (Binary Indexed Tree) supports prefix-sum queries and point updates in O(log n) with minimal code.",
    working: "Index i stores the sum of a range ending at i whose length equals the lowest set bit of i. Walking i ± (i & -i) jumps between responsible ranges.",
    advantages: ["Very short implementation", "Half the memory of a segment tree", "Cache-friendly"],
    disadvantages: ["Harder to extend for non-invertible aggregates", "Only 1-indexed reasoning"],
    applications: ["Prefix sums with point updates", "Inversion counting", "2D BIT for grid sums"],
    mistakes: ["Mixing 0- vs 1-indexed", "Forgetting to increment i for query"],
    interview: ["Count of Smaller Numbers After Self.", "Range update + point query with a BIT."],
  },
};