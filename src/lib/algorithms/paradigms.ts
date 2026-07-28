import type { AlgorithmModule, AlgoStep } from "./types";

// ─── Fibonacci DP ────────────────────────────────────────────────────────
function runDP(input: unknown): AlgoStep[] {
  const n = input as number;
  const dp: number[] = [0, 1];
  const steps: AlgoStep[] = [];
  steps.push({ event: { type: "step", note: "base" }, explanation: `Base: fib(0)=0, fib(1)=1.`, line: 1, vars: { arr: [...dp] } });
  for (let i = 2; i <= n; i++) {
    dp[i] = dp[i - 1] + dp[i - 2];
    steps.push({ event: { type: "overwrite", index: i, value: dp[i] }, explanation: `fib(${i}) = fib(${i - 1}) + fib(${i - 2}) = ${dp[i - 1]} + ${dp[i - 2]} = ${dp[i]}.`, line: 3, vars: { i, arr: [...dp] } });
  }
  steps.push({ event: { type: "return", value: dp[n] }, explanation: `fib(${n}) = ${dp[n]}.`, line: 5, vars: { arr: [...dp] } });
  return steps;
}

export const dp: AlgorithmModule = {
  slug: "dp", name: "Dynamic Programming — Fibonacci", category: "Paradigms",
  tagline: "Bottom-up tabulation with memoized subproblems.", visualizer: "array",
  defaultInput: "10",
  parseInput: (raw) => Math.max(0, Math.min(30, Number(raw.trim()) | 0)),
  run: runDP,
  complexity: { best: "O(n)", average: "O(n)", worst: "O(n)", space: "O(n)", auxiliary: "O(n)", why: "Each dp[i] computed once from the previous two." },
  code: {
    javascript: `function fib(n) {
  const dp = [0, 1];
  for (let i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
  return dp[n];
}`,
    python: `def fib(n):
    dp = [0, 1]
    for i in range(2, n + 1): dp.append(dp[-1] + dp[-2])
    return dp[n]`,
    cpp: `int fib(int n) { vector<int> d = {0, 1}; for (int i = 2; i <= n; ++i) d.push_back(d[i-1] + d[i-2]); return d[n]; }`,
    java: `int fib(int n) { int[] d = new int[n+2]; d[1]=1; for (int i=2;i<=n;i++) d[i]=d[i-1]+d[i-2]; return d[n]; }`,
  },
  notes: {
    definition: "Dynamic Programming solves problems by combining answers to overlapping subproblems, avoiding recomputation.",
    working: "Define a recurrence, choose a topological order for subproblems, and fill a table.",
    advantages: ["Turns exponential recursion into polynomial time", "Explicit reasoning about states"],
    disadvantages: ["Can be memory-heavy", "Requires identifying overlapping subproblems"],
    applications: ["Fibonacci, LIS, LCS, Knapsack, edit distance, matrix chain, coin change"],
    mistakes: ["Wrong base cases", "Iterating in the wrong direction", "Forgetting to memoize"],
    interview: ["Recognize DP structure.", "Top-down vs bottom-up.", "Space-optimize the DP array."],
    recognitionClues: [
      "Problem asks for max/min/count of ways",
      "Overlapping subproblems — same smaller input computed repeatedly",
      "Optimal substructure — optimal solution built from optimal subsolutions",
      "Keywords: 'number of ways', 'minimum cost', 'maximum profit', 'longest', 'how many'",
      "Brute-force is exponential and has repeated work",
    ],
    practiceProblems: [
      { name: "Climbing Stairs", number: 70, difficulty: "Easy" },
      { name: "House Robber", number: 198, difficulty: "Medium" },
      { name: "Coin Change", number: 322, difficulty: "Medium" },
      { name: "Longest Increasing Subsequence", number: 300, difficulty: "Medium" },
      { name: "Edit Distance", number: 72, difficulty: "Hard" },
    ],
  },
};

// ─── Greedy — Activity Selection ─────────────────────────────────────────
function runGreedy(input: unknown): AlgoStep[] {
  const intervals = input as [number, number][];
  const sorted = [...intervals].sort((a, b) => a[1] - b[1]);
  const steps: AlgoStep[] = [];
  const chosen: [number, number][] = [];
  let lastEnd = -Infinity;
  steps.push({ event: { type: "step", note: "sort" }, explanation: `Sort intervals by finish time: ${sorted.map((i) => `[${i[0]},${i[1]}]`).join(", ")}.`, line: 1, vars: { intervals: sorted, chosen: [] } });
  for (const [s, e] of sorted) {
    if (s >= lastEnd) {
      chosen.push([s, e]); lastEnd = e;
      steps.push({ event: { type: "step", note: "pick" }, explanation: `Pick [${s}, ${e}] — doesn't overlap.`, line: 3, vars: { chosen: [...chosen] } });
    } else {
      steps.push({ event: { type: "step", note: "skip" }, explanation: `Skip [${s}, ${e}] — overlaps previous.`, line: 4 });
    }
  }
  steps.push({ event: { type: "return", value: chosen }, explanation: `Selected ${chosen.length} activities.`, line: 6, vars: { chosen } });
  return steps;
}

export const greedy: AlgorithmModule = {
  slug: "greedy", name: "Greedy — Activity Selection", category: "Paradigms",
  tagline: "Pick the activity that finishes first, then repeat.", visualizer: "generic",
  defaultInput: "1-4, 3-5, 0-6, 5-7, 3-9, 5-9, 6-10, 8-11",
  parseInput: (raw): [number, number][] => raw.split(/,/).map((s) => s.trim().split("-").map(Number) as [number, number]).filter((p) => p.length === 2 && Number.isFinite(p[0]) && Number.isFinite(p[1])),
  run: runGreedy,
  complexity: { best: "O(n log n)", average: "O(n log n)", worst: "O(n log n)", space: "O(n)", auxiliary: "O(1)", why: "Dominated by sorting; single pass afterwards." },
  code: {
    javascript: `function select(ints) {
  ints.sort((a, b) => a[1] - b[1]);
  let end = -Infinity; const res = [];
  for (const [s, e] of ints) if (s >= end) { res.push([s, e]); end = e; }
  return res;
}`,
    python: `def select(ints):
    ints.sort(key=lambda x: x[1])
    end = -1e18; res = []
    for s, e in ints:
        if s >= end: res.append((s, e)); end = e
    return res`,
    cpp: `sort(v.begin(), v.end(), [](auto&a, auto&b){return a.second < b.second;});`,
    java: `Arrays.sort(v, (a, b) -> a[1] - b[1]);`,
  },
  notes: {
    definition: "Greedy algorithms build a solution by choosing the locally optimal option at each step.",
    working: "Sort candidates by a well-chosen criterion, then commit each choice irrevocably.",
    advantages: ["Simple and fast", "Optimal for problems with the greedy-choice property"],
    disadvantages: ["Doesn't work universally", "Proving optimality can be subtle"],
    applications: ["Activity selection, Huffman coding, coin change (canonical), MST"],
    mistakes: ["Applying greedy where DP is required", "Wrong sort key"],
    interview: ["Prove greedy correctness via exchange argument.", "When does greedy fail for coin change?"],
    recognitionClues: [
      "Making a locally optimal choice at every step leads to global optimum",
      "Keywords: 'minimum number of', 'maximum number of', 'earliest', 'least'",
      "Problem has greedy-choice property + optimal substructure",
      "Sorting by one attribute and sweeping works",
      "Scheduling / interval problems asking for max non-overlapping activities",
    ],
    practiceProblems: [
      { name: "Assign Cookies", number: 455, difficulty: "Easy" },
      { name: "Jump Game", number: 55, difficulty: "Medium" },
      { name: "Gas Station", number: 134, difficulty: "Medium" },
      { name: "Task Scheduler", number: 621, difficulty: "Medium" },
      { name: "IPO", number: 502, difficulty: "Hard" },
    ],
  },
};

// ─── Backtracking — N-Queens (n=4) ───────────────────────────────────────
function runBT(input: unknown): AlgoStep[] {
  const n = Math.max(1, Math.min(8, input as number));
  const steps: AlgoStep[] = [];
  const board = new Array(n).fill(-1);
  const solutions: number[][] = [];
  function safe(r: number, c: number) {
    for (let i = 0; i < r; i++) if (board[i] === c || Math.abs(board[i] - c) === r - i) return false;
    return true;
  }
  function place(r: number) {
    if (r === n) { solutions.push([...board]); steps.push({ event: { type: "found", index: r }, explanation: `Solution: ${board.join(",")}`, line: 2, vars: { board: [...board], solutions: [...solutions] } }); return; }
    for (let c = 0; c < n; c++) {
      steps.push({ event: { type: "step", note: "try" }, explanation: `Try queen at (${r}, ${c}).`, line: 4, vars: { board: [...board.slice(0, r), c, ...board.slice(r + 1)] } });
      if (safe(r, c)) {
        board[r] = c; place(r + 1); board[r] = -1;
        steps.push({ event: { type: "step", note: "back" }, explanation: `Backtrack from row ${r}.`, line: 6, vars: { board: [...board] } });
      } else {
        steps.push({ event: { type: "step", note: "conflict" }, explanation: `Conflict at (${r}, ${c}).`, line: 7 });
      }
    }
  }
  place(0);
  steps.push({ event: { type: "return", value: solutions }, explanation: `${solutions.length} solutions.`, line: 9, vars: { solutions } });
  return steps;
}

export const backtracking: AlgorithmModule = {
  slug: "backtracking", name: "Backtracking — N-Queens", category: "Paradigms",
  tagline: "Place queens row by row; undo on conflict.", visualizer: "generic",
  defaultInput: "4",
  parseInput: (raw) => Number(raw.trim()) | 0, run: runBT,
  complexity: { best: "O(N!)", average: "O(N!)", worst: "O(N!)", space: "O(N)", auxiliary: "O(N)", why: "Tree of placements pruned by feasibility checks." },
  code: {
    javascript: `function solve(n, r = 0, b = []) {
  if (r === n) return [[...b]];
  const out = [];
  for (let c = 0; c < n; c++) {
    if (b.every((bc, i) => bc !== c && Math.abs(bc - c) !== r - i)) {
      b.push(c); out.push(...solve(n, r + 1, b)); b.pop();
    }
  }
  return out;
}`,
    python: `def solve(n, r=0, b=[]):
    if r == n: return [list(b)]
    out = []
    for c in range(n):
        if all(bc != c and abs(bc - c) != r - i for i, bc in enumerate(b)):
            b.append(c); out += solve(n, r + 1, b); b.pop()
    return out`,
    cpp: `// Recursive backtracking with column & diagonal sets.`,
    java: `// Same shape as JS; use ArrayList<Integer>.`,
  },
  notes: {
    definition: "Backtracking builds candidate solutions incrementally, abandoning ('backtracking') as soon as a candidate cannot be completed.",
    working: "DFS through the decision tree; prune branches that violate constraints.",
    advantages: ["Systematic exhaustive search", "Prunes large regions of the search space"],
    disadvantages: ["Worst case is exponential", "Requires careful state cleanup on undo"],
    applications: ["N-Queens, Sudoku, permutations & combinations, subset sum, graph coloring"],
    mistakes: ["Not undoing state after recursion", "Missing pruning conditions"],
    interview: ["Permutations without duplicates.", "Word Search on a grid.", "Combination Sum."],
    recognitionClues: [
      "Problem asks to find ALL solutions / enumerate possibilities",
      "Keywords: 'all permutations', 'all subsets', 'all combinations', 'generate all'",
      "Constraint satisfaction — place items with rules (Sudoku, N-Queens)",
      "Each choice branches into sub-choices and some branches must be pruned",
      "Brute force is viable but needs early termination",
    ],
    practiceProblems: [
      { name: "Subsets", number: 78, difficulty: "Medium" },
      { name: "Permutations", number: 46, difficulty: "Medium" },
      { name: "Combination Sum", number: 39, difficulty: "Medium" },
      { name: "Word Search", number: 79, difficulty: "Medium" },
      { name: "N-Queens", number: 51, difficulty: "Hard" },
    ],
  },
};

// ─── Recursion — Factorial ───────────────────────────────────────────────
function runRecursion(input: unknown): AlgoStep[] {
  const n = Math.max(0, Math.min(10, input as number));
  const steps: AlgoStep[] = [];
  const stack: string[] = [];
  function fact(x: number): number {
    stack.push(`fact(${x})`);
    steps.push({ event: { type: "push", value: `fact(${x})` }, explanation: `Call fact(${x}).`, line: 2, vars: { stack: [...stack] } });
    if (x <= 1) {
      steps.push({ event: { type: "step", note: "base" }, explanation: `Base case → 1.`, line: 3, vars: { stack: [...stack] } });
      stack.pop();
      steps.push({ event: { type: "pop", value: 1 }, explanation: `Return 1.`, line: 4, vars: { stack: [...stack] } });
      return 1;
    }
    const r = x * fact(x - 1);
    stack.pop();
    steps.push({ event: { type: "pop", value: r }, explanation: `Return ${x} × fact(${x - 1}) = ${r}.`, line: 5, vars: { stack: [...stack] } });
    return r;
  }
  const result = fact(n);
  steps.push({ event: { type: "return", value: result }, explanation: `${n}! = ${result}.`, line: 6, vars: { stack: [] } });
  return steps;
}

export const recursion: AlgorithmModule = {
  slug: "recursion", name: "Recursion — Factorial", category: "Paradigms",
  tagline: "Visualize the call stack as it unwinds.", visualizer: "stack",
  defaultInput: "5",
  parseInput: (raw) => Number(raw.trim()) | 0, run: runRecursion,
  complexity: { best: "O(n)", average: "O(n)", worst: "O(n)", space: "O(n)", auxiliary: "O(n) stack", why: "One frame per recursion level." },
  code: {
    javascript: `function fact(n) { return n <= 1 ? 1 : n * fact(n - 1); }`,
    python: `def fact(n): return 1 if n <= 1 else n * fact(n - 1)`,
    cpp: `int fact(int n) { return n <= 1 ? 1 : n * fact(n - 1); }`,
    java: `int fact(int n) { return n <= 1 ? 1 : n * fact(n - 1); }`,
  },
  notes: {
    definition: "A function calling itself with a smaller subproblem until a base case is reached.",
    working: "Each call adds a frame on the call stack. When base returns, frames unwind combining results.",
    advantages: ["Elegant, matches inductive definitions"],
    disadvantages: ["Stack overflow on deep recursion", "Hidden per-frame overhead"],
    applications: ["Divide and conquer, tree/graph traversals, DP top-down"],
    mistakes: ["Missing base case → infinite recursion", "Forgetting to combine subresults"],
    interview: ["Convert recursion to iteration.", "Tail-recursion optimization."],
    recognitionClues: [
      "Problem naturally defined in terms of a smaller version of itself",
      "Tree or graph traversal questions",
      "Divide-and-conquer structure is obvious",
      "You need to compute something at each level of a hierarchy",
    ],
    practiceProblems: [
      { name: "Reverse Linked List", number: 206, difficulty: "Easy" },
      { name: "Merge Two Sorted Lists", number: 21, difficulty: "Easy" },
      { name: "Maximum Depth of Binary Tree", number: 104, difficulty: "Easy" },
      { name: "Merge Sort (Sort an Array)", number: 912, difficulty: "Medium" },
    ],
  },
};

// ─── Sliding Window — Max Sum ────────────────────────────────────────────
function runSW(input: unknown): AlgoStep[] {
  const { arr, k } = input as { arr: number[]; k: number };
  const steps: AlgoStep[] = [];
  let sum = 0;
  for (let i = 0; i < k; i++) sum += arr[i];
  let best = sum;
  steps.push({ event: { type: "step", note: "init" }, explanation: `Initial window sum = ${sum}.`, line: 1, vars: { arr, k, sum, best, window: arr.slice(0, k) } });
  for (let i = k; i < arr.length; i++) {
    sum += arr[i] - arr[i - k];
    steps.push({ event: { type: "compare", indices: [i - k, i] }, explanation: `Slide: remove arr[${i - k}] = ${arr[i - k]}, add arr[${i}] = ${arr[i]}. sum = ${sum}.`, line: 3, vars: { arr, k, sum, best, window: arr.slice(i - k + 1, i + 1) } });
    if (sum > best) {
      best = sum;
      steps.push({ event: { type: "step", note: "new max" }, explanation: `New best = ${best}.`, line: 4, vars: { best } });
    }
  }
  steps.push({ event: { type: "return", value: best }, explanation: `Max sum of size ${k} = ${best}.`, line: 6, vars: { best } });
  return steps;
}

export const slidingWindow: AlgorithmModule = {
  slug: "sliding-window", name: "Sliding Window — Max Sum of Size K", category: "Paradigms",
  tagline: "Maintain a running window; add new, drop old in O(1).", visualizer: "array",
  defaultInput: "arr: 2, 1, 5, 1, 3, 2, 8, 1 | k: 3",
  parseInput: (raw): { arr: number[]; k: number } => {
    const [l, r] = raw.split("|");
    return { arr: (l ?? "").replace(/arr:/i, "").split(/[\s,]+/).filter(Boolean).map(Number), k: Number((r ?? "").replace(/k:/i, "").trim()) };
  },
  run: runSW,
  complexity: { best: "O(n)", average: "O(n)", worst: "O(n)", space: "O(1)", auxiliary: "O(1)", why: "Each element enters and leaves the window once." },
  code: {
    javascript: `function maxSum(a, k) {
  let s = 0; for (let i = 0; i < k; i++) s += a[i];
  let best = s;
  for (let i = k; i < a.length; i++) {
    s += a[i] - a[i - k];
    best = Math.max(best, s);
  }
  return best;
}`,
    python: `def max_sum(a, k):
    s = sum(a[:k]); best = s
    for i in range(k, len(a)):
        s += a[i] - a[i - k]
        best = max(best, s)
    return best`,
    cpp: `int maxSum(vector<int>& a, int k) {
  int s = 0; for (let i = 0; i < k; ++i) s += a[i];
  int best = s;
  for (let i = k; i < (int)a.size(); ++i) { s += a[i] - a[i - k]; best = max(best, s); }
  return best;
}`,
    java: `int maxSum(int[] a, int k) {
  int s = 0; for (let i = 0; i < k; i++) s += a[i];
  int best = s;
  for (let i = k; i < a.length; i++) { s += a[i] - a[i - k]; best = Math.max(best, s); }
  return best;
}`,
  },
  notes: {
    definition: "Sliding window solves range problems by maintaining a moving window and updating incrementally.",
    working: "When the window slides by one, add the new element and remove the departing one instead of recomputing.",
    advantages: ["O(n) total work", "Simple mental model"],
    disadvantages: ["Requires monotonic or update-friendly window state"],
    applications: ["Fixed and variable window sums, longest substring without repeat, min-window substring"],
    mistakes: ["Off-by-one on window bounds", "Not shrinking a variable window correctly"],
    interview: ["Longest substring K distinct chars.", "Sliding window maximum (monotonic deque)."],
    recognitionClues: [
      "Keywords: 'longest', 'shortest', 'maximum', 'minimum', 'subarray', 'substring'",
      "'At most K', 'Exactly K', 'contiguous' appear in the problem",
      "Brute force is O(n²) with nested loops over ranges",
      "Can you reuse previous window's answer instead of starting from scratch?",
      "Fixed or variable-size contiguous sub-sequence question",
    ],
    practiceProblems: [
      { name: "Maximum Average Subarray I", number: 643, difficulty: "Easy" },
      { name: "Longest Substring Without Repeating Characters", number: 3, difficulty: "Medium" },
      { name: "Longest Repeating Character Replacement", number: 424, difficulty: "Medium" },
      { name: "Find All Anagrams in a String", number: 438, difficulty: "Medium" },
      { name: "Minimum Window Substring", number: 76, difficulty: "Hard" },
    ],
  },
};

// ─── Two Pointer — pair-sum in sorted array ──────────────────────────────
function runTP(input: unknown): AlgoStep[] {
  const { arr, target } = input as { arr: number[]; target: number };
  const steps: AlgoStep[] = [];
  let l = 0, r = arr.length - 1;
  steps.push({ event: { type: "step", note: "start" }, explanation: `Search a pair summing to ${target}.`, line: 1, vars: { arr } });
  while (l < r) {
    steps.push({ event: { type: "compare", indices: [l, r] }, explanation: `arr[${l}] + arr[${r}] = ${arr[l] + arr[r]}.`, line: 3, vars: { l, r, arr } });
    if (arr[l] + arr[r] === target) {
      steps.push({ event: { type: "found", index: l }, explanation: `Pair found: (${arr[l]}, ${arr[r]}).`, line: 4, vars: { arr } });
      steps.push({ event: { type: "return", value: [l, r] }, explanation: `Return indices.`, line: 5 });
      return steps;
    }
    if (arr[l] + arr[r] < target) { l++; steps.push({ event: { type: "pointer", name: "l", index: l }, explanation: `Sum too small, advance l.`, line: 6, vars: { l, r } }); }
    else { r--; steps.push({ event: { type: "pointer", name: "r", index: r }, explanation: `Sum too big, retreat r.`, line: 7, vars: { l, r } }); }
  }
  steps.push({ event: { type: "not-found" }, explanation: `No pair.`, line: 9 });
  steps.push({ event: { type: "return", value: null }, explanation: `Return null.`, line: 10 });
  return steps;
}

export const twoPointer: AlgorithmModule = {
  slug: "two-pointer", name: "Two Pointers — Pair Sum", category: "Paradigms",
  tagline: "Two indices moving toward each other in a sorted array.", visualizer: "array",
  defaultInput: "arr: 1, 2, 4, 6, 8, 11, 15 | target: 13",
  parseInput: (raw): { arr: number[]; target: number } => {
    const [l, r] = raw.split("|");
    return { arr: (l ?? "").replace(/arr:/i, "").split(/[\s,]+/).filter(Boolean).map(Number), target: Number((r ?? "").replace(/target:/i, "").trim()) };
  },
  run: runTP,
  complexity: { best: "O(n)", average: "O(n)", worst: "O(n)", space: "O(1)", auxiliary: "O(1)", why: "Each pointer moves at most n times total." },
  code: {
    javascript: `function pairSum(a, t) {
  let l = 0, r = a.length - 1;
  while (l < r) {
    const s = a[l] + a[r];
    if (s === t) return [l, r];
    if (s < t) l++; else r--;
  }
  return null;
}`,
    python: `def pair_sum(a, t):
    l, r = 0, len(a) - 1
    while l < r:
        s = a[l] + a[r]
        if s == t: return (l, r)
        if s < t: l += 1
        else: r -= 1
    return None`,
    cpp: `pair<int,int> pairSum(vector<int>& a, int t) {
  int l = 0, r = a.size() - 1;
  while (l < r) {
    int s = a[l] + a[r];
    if (s == t) return {l, r};
    if (s < t) l++; else r--;
  }
  return {-1, -1};
}`,
    java: `int[] pairSum(int[] a, int t) {
  int l = 0, r = a.length - 1;
  while (l < r) {
    int s = a[l] + a[r];
    if (s == t) return new int[]{l, r};
    if (s < t) l++; else r--;
  }
  return null;
}`,
  },
  notes: {
    definition: "Two pointers walk an array from opposite ends (or same direction) to solve pair/subarray problems in linear time.",
    working: "Move whichever pointer would improve the invariant (sum too small → move left; too big → move right).",
    advantages: ["Linear time", "Constant extra memory"],
    disadvantages: ["Requires sorted input (for opposite-end variant)"],
    applications: ["3Sum, container with most water, remove duplicates in-place, palindrome check"],
    mistakes: ["Moving both pointers at once", "Wrong invariant direction"],
    interview: ["3Sum, 3Sum Closest.", "Trapping Rain Water two-pointer."],
    recognitionClues: [
      "Array is sorted (or can be sorted)",
      "Looking for a pair or triplet with a target sum",
      "Need O(1) extra space",
      "Working from both ends simultaneously",
      "Remove duplicates, reverse, or palindrome check",
      "Nested O(n²) loop can be reduced by smarter pointer movement",
    ],
    practiceProblems: [
      { name: "Valid Palindrome", number: 125, difficulty: "Easy" },
      { name: "Remove Duplicates from Sorted Array", number: 26, difficulty: "Easy" },
      { name: "Container With Most Water", number: 11, difficulty: "Medium" },
      { name: "Two Sum II", number: 167, difficulty: "Medium" },
      { name: "Trapping Rain Water", number: 42, difficulty: "Hard" },
    ],
  },
};

// ─── Binary Search on Answer — Min Capacity to Ship ─────────────────────
function runBSA(input: unknown): AlgoStep[] {
  const { weights, days } = input as { weights: number[]; days: number };
  const steps: AlgoStep[] = [];
  let lo = Math.max(...weights), hi = weights.reduce((s, w) => s + w, 0);
  function needed(cap: number) {
    let d = 1, cur = 0;
    for (const w of weights) { if (cur + w > cap) { d++; cur = 0; } cur += w; }
    return d;
  }
  steps.push({ event: { type: "step", note: "init" }, explanation: `Binary search capacity in [${lo}, ${hi}] to ship in ${days} days.`, line: 1, vars: { lo, hi, weights, days } });
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    const need = needed(mid);
    steps.push({ event: { type: "step", note: "check" }, explanation: `Try capacity ${mid} → needs ${need} days.`, line: 3, vars: { lo, hi, mid, need } });
    if (need <= days) hi = mid;
    else lo = mid + 1;
  }
  steps.push({ event: { type: "return", value: lo }, explanation: `Minimum capacity = ${lo}.`, line: 5, vars: { answer: lo } });
  return steps;
}

export const bsAnswer: AlgorithmModule = {
  slug: "bs-answer", name: "Binary Search on Answer — Ship Packages", category: "Paradigms",
  tagline: "Binary-search over the space of possible answers, guided by a feasibility check.", visualizer: "generic",
  defaultInput: "weights: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 | days: 5",
  parseInput: (raw): { weights: number[]; days: number } => {
    const [l, r] = raw.split("|");
    return { weights: (l ?? "").replace(/weights:/i, "").split(/[\s,]+/).filter(Boolean).map(Number), days: Number((r ?? "").replace(/days:/i, "").trim()) };
  },
  run: runBSA,
  complexity: { best: "O(n log S)", average: "O(n log S)", worst: "O(n log S)", space: "O(1)", auxiliary: "O(1)", why: "S = sum of weights; log S iterations, O(n) feasibility check per iteration." },
  code: {
    javascript: `function shipMinCap(w, d) {
  const need = c => { let day=1, cur=0; for (const x of w) { if (cur+x>c) {day++; cur=0;} cur+=x; } return day; };
  let lo = Math.max(...w), hi = w.reduce((a,b)=>a+b,0);
  while (lo < hi) {
    const m = (lo + hi) >> 1;
    if (need(m) <= d) hi = m; else lo = m + 1;
  }
  return lo;
}`,
    python: `def ship(w, d):
    def need(c):
        day, cur = 1, 0
        for x in w:
            if cur + x > c: day += 1; cur = 0
            cur += x
        return day
    lo, hi = max(w), sum(w)
    while lo < hi:
        m = (lo + hi) // 2
        if need(m) <= d: hi = m
        else: lo = m + 1
    return lo`,
    cpp: `// Binary search over capacity; feasibility scan is O(n).`,
    java: `// Same shape.`,
  },
  notes: {
    definition: "Binary search on the answer solves monotone decision problems: 'is X feasible?' becomes a search over X.",
    working: "Guess a value; run a linear feasibility check; move the search boundary based on the outcome.",
    advantages: ["Turns hard optimization into repeated feasibility", "Log factor over the answer range"],
    disadvantages: ["Feasibility function must be monotone in the answer"],
    applications: ["Min/Max capacity, Aggressive Cows, Painter's Partition, Median of arrays"],
    mistakes: ["Wrong initial range", "Non-monotone check"],
    interview: ["Prove monotonicity.", "Choose lo/hi bounds correctly."],
    recognitionClues: [
      "Keywords: 'minimize the maximum', 'maximize the minimum', 'minimum speed', 'minimum capacity'",
      "The answer lies in a continuous numeric range",
      "Can you ask 'Is X a valid answer?' as a Yes/No question?",
      "YES/NO answers are monotone (all YES then all NO, or vice versa)",
      "Brute force tries every possible answer value linearly",
    ],
    practiceProblems: [
      { name: "Guess Number Higher or Lower", number: 374, difficulty: "Easy" },
      { name: "Koko Eating Bananas", number: 875, difficulty: "Medium" },
      { name: "Capacity To Ship Packages Within D Days", number: 1011, difficulty: "Medium" },
      { name: "Find the Smallest Divisor", number: 1283, difficulty: "Medium" },
      { name: "Split Array Largest Sum", number: 410, difficulty: "Hard" },
    ],
  },
};