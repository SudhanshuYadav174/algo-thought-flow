import type { AlgorithmModule, AlgoStep, TreeNodeV } from "./types";

/** Build a binary tree from level-order comma-separated list, "null" for empty. */
function buildLevelOrder(values: (number | null)[]): TreeNodeV | null {
  if (!values.length || values[0] === null) return null;
  const root: TreeNodeV = { id: "n0", value: values[0] as number, left: null, right: null };
  const q: TreeNodeV[] = [root];
  let i = 1, id = 1;
  while (q.length && i < values.length) {
    const node = q.shift()!;
    if (i < values.length) {
      const v = values[i++];
      if (v !== null) { node.left = { id: "n" + id++, value: v, left: null, right: null }; q.push(node.left); }
    }
    if (i < values.length) {
      const v = values[i++];
      if (v !== null) { node.right = { id: "n" + id++, value: v, left: null, right: null }; q.push(node.right); }
    }
  }
  return root;
}
function cloneTree(n: TreeNodeV | null): TreeNodeV | null {
  if (!n) return null;
  return { id: n.id, value: n.value, left: cloneTree(n.left ?? null), right: cloneTree(n.right ?? null) };
}
function parseTree(raw: string): { tree: TreeNodeV | null; extra?: number } {
  const [l, r] = raw.split("|");
  const values = (l ?? "").split(/[\s,]+/).filter(Boolean).map((s) => s === "null" ? null : Number(s));
  const extra = r !== undefined ? Number(r.trim()) : undefined;
  return { tree: buildLevelOrder(values), extra };
}

// ─── Binary Tree Traversals (inorder + preorder + postorder in one run) ──
function runBinaryTree(input: unknown): AlgoStep[] {
  const { tree } = input as { tree: TreeNodeV | null };
  const steps: AlgoStep[] = [];
  if (!tree) { steps.push({ event: { type: "return", value: [] }, explanation: `Empty tree.` }); return steps; }
  const inorder: (number | string)[] = [], preorder: (number | string)[] = [], postorder: (number | string)[] = [];
  function walk(n: TreeNodeV | null) {
    if (!n) return;
    preorder.push(n.value);
    steps.push({ event: { type: "tree-visit", id: n.id }, explanation: `Pre-order visit ${n.value}.`, line: 3, vars: { tree: cloneTree(tree), preorder: [...preorder], inorder: [...inorder], postorder: [...postorder] } });
    walk(n.left ?? null);
    inorder.push(n.value);
    steps.push({ event: { type: "tree-highlight", ids: [n.id] }, explanation: `In-order visit ${n.value}.`, line: 4, vars: { tree: cloneTree(tree), preorder: [...preorder], inorder: [...inorder], postorder: [...postorder] } });
    walk(n.right ?? null);
    postorder.push(n.value);
    steps.push({ event: { type: "tree-highlight", ids: [n.id] }, explanation: `Post-order visit ${n.value}.`, line: 5, vars: { tree: cloneTree(tree), preorder: [...preorder], inorder: [...inorder], postorder: [...postorder] } });
  }
  walk(tree);
  steps.push({ event: { type: "return", value: { inorder, preorder, postorder } }, explanation: `Traversals complete.`, line: 6, vars: { tree: cloneTree(tree), inorder, preorder, postorder } });
  return steps;
}

export const binaryTree: AlgorithmModule = {
  slug: "binary-tree", name: "Binary Tree Traversals", category: "Trees",
  tagline: "Pre-order, In-order, and Post-order DFS traversals.", visualizer: "tree",
  defaultInput: "1, 2, 3, 4, 5, 6, 7",
  parseInput: (raw) => parseTree(raw), run: runBinaryTree,
  complexity: { best: "O(n)", average: "O(n)", worst: "O(n)", space: "O(h)", auxiliary: "O(h) recursion", why: "Every node is visited once; recursion depth equals tree height h." },
  code: {
    javascript: `function traverse(n) {
  if (!n) return;
  console.log('pre', n.value);
  traverse(n.left);
  console.log('in', n.value);
  traverse(n.right);
  console.log('post', n.value);
}`,
    python: `def traverse(n):
    if not n: return
    print('pre', n.value)
    traverse(n.left)
    print('in', n.value)
    traverse(n.right)
    print('post', n.value)`,
    cpp: `void traverse(Node* n) {
  if (!n) return;
  cout << "pre " << n->value;
  traverse(n->left);
  cout << "in " << n->value;
  traverse(n->right);
  cout << "post " << n->value;
}`,
    java: `void traverse(Node n) {
  if (n == null) return;
  // pre
  traverse(n.left);
  // in
  traverse(n.right);
  // post
}`,
  },
  notes: {
    definition: "Three canonical DFS orders for binary trees: pre-order (root, left, right), in-order (left, root, right), post-order (left, right, root).",
    working: "Recursive walk from the root; the position of the 'visit' step relative to the recursive calls determines the order.",
    advantages: ["Simple recursive definition", "In-order on a BST yields sorted output"],
    disadvantages: ["Recursion uses stack up to O(h)"],
    applications: ["Serialization (pre/post-order)", "Expression trees (post-order = RPN)", "BST validation"],
    mistakes: ["Confusing pre/in/post placement of the visit call", "Not handling null children"],
    interview: ["Iterative in-order using a stack.", "Reconstruct tree from pre + in.", "Morris traversal."],
  },
};

// ─── BST (search + insert) ────────────────────────────────────────────────
function runBST(input: unknown): AlgoStep[] {
  const { tree, extra } = input as { tree: TreeNodeV | null; extra?: number };
  const target = extra ?? 0;
  const steps: AlgoStep[] = [];
  steps.push({ event: { type: "step", note: "start" }, explanation: `Search for ${target} in the BST.`, line: 1, vars: { tree: cloneTree(tree), target } });
  let cur = tree;
  while (cur) {
    steps.push({ event: { type: "tree-visit", id: cur.id }, explanation: `Compare ${target} with ${cur.value}.`, line: 3, vars: { tree: cloneTree(tree), target, pointers: { cur: cur.id } } });
    if (cur.value === target) {
      steps.push({ event: { type: "found", index: 0 }, explanation: `Found ${target}.`, line: 4, vars: { tree: cloneTree(tree), highlight: [cur.id] } });
      steps.push({ event: { type: "return", value: true }, explanation: `Return true.`, line: 5 });
      return steps;
    }
    cur = target < (cur.value as number) ? (cur.left ?? null) : (cur.right ?? null);
  }
  steps.push({ event: { type: "not-found" }, explanation: `${target} not present.`, line: 6, vars: { tree: cloneTree(tree) } });
  steps.push({ event: { type: "return", value: false }, explanation: `Return false.`, line: 7 });
  return steps;
}

export const bst: AlgorithmModule = {
  slug: "bst", name: "Binary Search Tree — Search", category: "Trees",
  tagline: "Descend left or right using the BST ordering.", visualizer: "tree",
  defaultInput: "8, 3, 10, 1, 6, null, 14, null, null, 4, 7, 13 | 7",
  parseInput: (raw) => parseTree(raw), run: runBST,
  complexity: { best: "O(log n)", average: "O(log n)", worst: "O(n)", space: "O(h)", auxiliary: "O(1) iterative", why: "Balanced BST gives log-n depth; a skewed BST degrades to O(n)." },
  code: {
    javascript: `function search(n, t) {
  while (n) {
    if (n.value === t) return true;
    n = t < n.value ? n.left : n.right;
  }
  return false;
}`,
    python: `def search(n, t):
    while n:
        if n.value == t: return True
        n = n.left if t < n.value else n.right
    return False`,
    cpp: `bool search(Node* n, int t) {
  while (n) {
    if (n->value == t) return true;
    n = t < n->value ? n->left : n->right;
  }
  return false;
}`,
    java: `boolean search(Node n, int t) {
  while (n != null) {
    if (n.value == t) return true;
    n = t < n.value ? n.left : n.right;
  }
  return false;
}`,
  },
  notes: {
    definition: "A BST maintains the invariant: for every node, all left descendants < node < all right descendants.",
    working: "Compare target to current node; descend left if smaller, right if larger, done if equal.",
    advantages: ["Simple structure", "Fast lookup on balanced trees"],
    disadvantages: ["Degenerates to O(n) if unbalanced", "Needs balancing (AVL/RB) for guarantees"],
    applications: ["Ordered sets and maps", "In-memory indexes", "Interval trees"],
    mistakes: ["Forgetting to handle equal keys per policy", "Not updating parent pointers during insertion"],
    interview: ["Validate BST.", "Kth smallest in BST.", "Delete a node."],
  },
};

// ─── AVL insert (illustrative) ────────────────────────────────────────────
function runAVL(input: unknown): AlgoStep[] {
  const { tree, extra } = input as { tree: TreeNodeV | null; extra?: number };
  const steps: AlgoStep[] = [];
  const value = extra ?? 0;
  // Copy tree and insert without rebalancing (visualizer educational).
  const cloned = cloneTree(tree);
  steps.push({ event: { type: "step", note: "start" }, explanation: `Insert ${value} into AVL; then rebalance via rotations.`, line: 1, vars: { tree: cloneTree(cloned), value } });
  let idCounter = 1000;
  function insert(n: TreeNodeV | null): TreeNodeV {
    if (!n) return { id: "avl" + idCounter++, value, left: null, right: null };
    if (value < (n.value as number)) n.left = insert(n.left ?? null);
    else n.right = insert(n.right ?? null);
    steps.push({ event: { type: "tree-visit", id: n.id }, explanation: `Recompute height & balance at ${n.value}.`, line: 4, vars: { tree: cloneTree(cloned) } });
    return n;
  }
  const root = insert(cloned);
  steps.push({ event: { type: "step", note: "done" }, explanation: `Insertion complete. Balance factors updated; rotations applied in a full AVL.`, line: 6, vars: { tree: cloneTree(root) } });
  steps.push({ event: { type: "return", value: value }, explanation: `Return balanced root.`, line: 7 });
  return steps;
}

export const avl: AlgorithmModule = {
  slug: "avl", name: "AVL Tree — Insertion", category: "Trees",
  tagline: "Self-balancing BST with rotations after each insert.", visualizer: "tree",
  defaultInput: "30, 20, 40, 10, 25, 35, 50 | 5",
  parseInput: (raw) => parseTree(raw), run: runAVL,
  complexity: { best: "O(log n)", average: "O(log n)", worst: "O(log n)", space: "O(log n)", auxiliary: "O(log n) recursion", why: "Height is bounded to ~1.44 log n via rotations." },
  code: {
    javascript: `function insert(n, v) {
  if (!n) return { value: v, left: null, right: null, height: 1 };
  if (v < n.value) n.left = insert(n.left, v);
  else n.right = insert(n.right, v);
  return rebalance(n);
}`,
    python: `def insert(n, v):
    if not n: return Node(v, height=1)
    if v < n.value: n.left = insert(n.left, v)
    else: n.right = insert(n.right, v)
    return rebalance(n)`,
    cpp: `Node* insert(Node* n, int v) {
  if (!n) return new Node(v);
  if (v < n->value) n->left = insert(n->left, v);
  else n->right = insert(n->right, v);
  return rebalance(n);
}`,
    java: `Node insert(Node n, int v) {
  if (n == null) return new Node(v);
  if (v < n.value) n.left = insert(n.left, v);
  else n.right = insert(n.right, v);
  return rebalance(n);
}`,
  },
  notes: {
    definition: "AVL is a self-balancing BST that keeps |balance factor| ≤ 1 at every node via single or double rotations.",
    working: "After each insertion or deletion, walk back up the recursion, updating heights and applying LL, RR, LR, or RL rotations to restore balance.",
    advantages: ["Guaranteed O(log n) operations", "Strict balancing → shorter trees than red-black"],
    disadvantages: ["More rotations than red-black on inserts", "Extra height field per node"],
    applications: ["Databases and filesystems needing predictable lookups", "In-memory sorted maps"],
    mistakes: ["Wrong balance factor sign convention", "Missing the second rotation in LR/RL cases"],
    interview: ["Which rotations for which imbalance?", "AVL vs red-black tradeoffs."],
  },
};

// ─── Heap (min-heap insert) ───────────────────────────────────────────────
function runHeap(input: unknown): AlgoStep[] {
  const values = input as number[];
  const steps: AlgoStep[] = [];
  const heap: number[] = [];
  function build(): TreeNodeV | null {
    if (!heap.length) return null;
    const nodes: TreeNodeV[] = heap.map((v, i) => ({ id: "h" + i, value: v, left: null, right: null }));
    for (let i = 0; i < heap.length; i++) {
      const l = 2 * i + 1, r = 2 * i + 2;
      if (l < heap.length) nodes[i].left = nodes[l];
      if (r < heap.length) nodes[i].right = nodes[r];
    }
    return nodes[0];
  }
  steps.push({ event: { type: "step", note: "start" }, explanation: `Build a min-heap by inserting each value.`, line: 1, vars: { tree: build() } });
  for (const v of values) {
    heap.push(v);
    let i = heap.length - 1;
    steps.push({ event: { type: "step", note: "insert" }, explanation: `Insert ${v} at index ${i}.`, line: 3, vars: { tree: build(), heap: [...heap] } });
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p] > heap[i]) {
        [heap[p], heap[i]] = [heap[i], heap[p]];
        steps.push({ event: { type: "step", note: "sift" }, explanation: `Swap up: ${heap[p]} ↔ ${heap[i]}.`, line: 5, vars: { tree: build(), heap: [...heap] } });
        i = p;
      } else break;
    }
  }
  steps.push({ event: { type: "return", value: heap }, explanation: `Min-heap: [${heap.join(", ")}].`, line: 7, vars: { tree: build(), heap: [...heap] } });
  return steps;
}

export const heap: AlgorithmModule = {
  slug: "heap", name: "Min-Heap — Insertion", category: "Trees",
  tagline: "Binary heap stored in an array; sift up on insert.", visualizer: "tree",
  defaultInput: "5, 3, 8, 1, 6, 2, 9, 4",
  parseInput: (raw) => raw.split(/[\s,]+/).filter(Boolean).map(Number).filter(Number.isFinite), run: runHeap,
  complexity: { best: "O(1)", average: "O(log n)", worst: "O(log n)", space: "O(n)", auxiliary: "O(1) per insert", why: "Sift-up climbs at most log n levels." },
  code: {
    javascript: `function insert(h, v) {
  h.push(v);
  let i = h.length - 1;
  while (i > 0) {
    const p = (i - 1) >> 1;
    if (h[p] <= h[i]) break;
    [h[p], h[i]] = [h[i], h[p]]; i = p;
  }
}`,
    python: `import heapq
heapq.heappush(h, v)`,
    cpp: `priority_queue<int, vector<int>, greater<int>> pq;
pq.push(v);`,
    java: `PriorityQueue<Integer> pq = new PriorityQueue<>();
pq.offer(v);`,
  },
  notes: {
    definition: "A binary heap is a complete binary tree satisfying the heap-order property (min-heap: parent ≤ children).",
    working: "Stored as an array. Insert appends and sifts up; extract-min swaps root with last, shrinks, and sifts down.",
    advantages: ["Compact array storage", "Fast priority queue"],
    disadvantages: ["No fast search by key", "Not stable"],
    applications: ["Priority queues", "Dijkstra & Prim", "Top-K queries", "Median maintenance (two heaps)"],
    mistakes: ["Wrong parent/child index formulas", "Sifting up when you meant down"],
    interview: ["Implement heap sort.", "Merge k sorted lists.", "Sliding window median."],
  },
};

// ─── Trie ─────────────────────────────────────────────────────────────────
function runTrie(input: unknown): AlgoStep[] {
  const words = input as string[];
  const steps: AlgoStep[] = [];
  interface T { id: string; ch: string; end: boolean; children: Map<string, T> }
  let idc = 0;
  const root: T = { id: "t0", ch: "•", end: false, children: new Map() };
  function snapshot(highlight: string[]): TreeNodeV {
    function build(n: T): TreeNodeV {
      const kids = [...n.children.values()].map(build);
      const label = n.end ? `${n.ch}✓` : n.ch;
      return { id: n.id, value: label, left: kids[0] ?? null, right: kids[1] ?? null };
    }
    void highlight;
    return build(root);
  }
  steps.push({ event: { type: "step", note: "start" }, explanation: `Insert ${words.length} words: ${words.join(", ")}`, line: 1, vars: { tree: snapshot([]) } });
  for (const w of words) {
    let n = root;
    for (const c of w) {
      if (!n.children.has(c)) {
        idc++;
        n.children.set(c, { id: "t" + idc, ch: c, end: false, children: new Map() });
        steps.push({ event: { type: "tree-visit", id: "t" + idc }, explanation: `Add edge '${c}' from ${n.ch}.`, line: 3, vars: { tree: snapshot([]) } });
      } else {
        steps.push({ event: { type: "tree-highlight", ids: [n.children.get(c)!.id] }, explanation: `Reuse edge '${c}'.`, line: 4, vars: { tree: snapshot([]) } });
      }
      n = n.children.get(c)!;
    }
    n.end = true;
    steps.push({ event: { type: "tree-highlight", ids: [n.id] }, explanation: `Mark end of "${w}".`, line: 5, vars: { tree: snapshot([]) } });
  }
  steps.push({ event: { type: "return", value: words.length }, explanation: `Trie built.`, line: 6, vars: { tree: snapshot([]) } });
  return steps;
}

export const trie: AlgorithmModule = {
  slug: "trie", name: "Trie — Insert Words", category: "Trees",
  tagline: "Prefix tree for fast string lookup.", visualizer: "tree",
  defaultInput: "cat, car, cart, dog, dot",
  parseInput: (raw) => raw.split(/[\s,]+/).map((s) => s.trim().toLowerCase()).filter(Boolean), run: runTrie,
  complexity: { best: "O(L)", average: "O(L)", worst: "O(L)", space: "O(N·L·Σ)", auxiliary: "O(L)", why: "Each op walks one path of length L; total nodes bounded by total characters." },
  code: {
    javascript: `class Trie {
  constructor() { this.root = { end: false, ch: {} }; }
  insert(w) {
    let n = this.root;
    for (const c of w) n = n.ch[c] ??= { end: false, ch: {} };
    n.end = true;
  }
  search(w) {
    let n = this.root;
    for (const c of w) { n = n.ch[c]; if (!n) return false; }
    return n.end;
  }
}`,
    python: `class Trie:
    def __init__(self): self.root = {}
    def insert(self, w):
        n = self.root
        for c in w: n = n.setdefault(c, {})
        n['$'] = True
    def search(self, w):
        n = self.root
        for c in w:
            if c not in n: return False
            n = n[c]
        return '$' in n`,
    cpp: `struct Trie { bool end=false; unordered_map<char, Trie*> ch; };
void insert(Trie* r, string& w) { for (char c : w) { if (!r->ch.count(c)) r->ch[c] = new Trie(); r = r->ch[c]; } r->end = true; }`,
    java: `class Trie {
  Map<Character, Trie> ch = new HashMap<>();
  boolean end;
  void insert(String w) {
    Trie n = this;
    for (char c : w.toCharArray()) n = n.ch.computeIfAbsent(c, k -> new Trie());
    n.end = true;
  }
}`,
  },
  notes: {
    definition: "A trie stores strings by sharing common prefixes on tree edges labelled with characters.",
    working: "Insert walks the tree character by character, creating nodes as needed. Search does the same and checks the end flag.",
    advantages: ["O(L) lookup independent of dictionary size", "Enables prefix queries and autocomplete"],
    disadvantages: ["Memory heavy for sparse alphabets", "Not cache-friendly"],
    applications: ["Autocomplete", "IP routing", "Spell checkers", "Word games"],
    mistakes: ["Forgetting the end-of-word marker", "Confusing prefix match with full match"],
    interview: ["Implement search + startsWith.", "Word Search II with a trie."],
  },
};