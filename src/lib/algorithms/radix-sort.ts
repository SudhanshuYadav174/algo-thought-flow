import type { AlgorithmModule, AlgoStep } from "./types";

function run(input: unknown): AlgoStep[] {
  const arr = [...(input as number[])];
  const steps: AlgoStep[] = [];
  if (!arr.length) { steps.push({ event: { type: "return", value: [] }, explanation: "Empty." }); return steps; }
  const max = Math.max(...arr);
  steps.push({ event: { type: "step", note: "start" }, explanation: `Radix sort on ${arr.length} non-negative integers. Max = ${max}.`, line: 1, vars: { arr: [...arr] } });
  for (let exp = 1; Math.floor(max / exp) > 0; exp *= 10) {
    const buckets: number[][] = Array.from({ length: 10 }, () => []);
    for (const v of arr) buckets[Math.floor(v / exp) % 10].push(v);
    steps.push({ event: { type: "step", note: "bucket" }, explanation: `Distribute by digit at exp=${exp}: ${buckets.map((b, i) => i + ":[" + b.join(",") + "]").join("  ")}`, line: 3, vars: { exp, arr: [...arr] } });
    let k = 0;
    for (const b of buckets) for (const v of b) {
      arr[k] = v;
      steps.push({ event: { type: "overwrite", index: k, value: v }, explanation: `Collect ${v} at index ${k}.`, line: 5, vars: { arr: [...arr] } });
      k++;
    }
  }
  for (let i = 0; i < arr.length; i++) steps.push({ event: { type: "mark-sorted", index: i }, explanation: ``, vars: { arr: [...arr] } });
  steps.push({ event: { type: "return", value: arr }, explanation: `Return sorted array.`, line: 6 });
  return steps;
}

export const radixSort: AlgorithmModule = {
  slug: "radix-sort",
  name: "Radix Sort",
  category: "Sorting",
  tagline: "Sort integers digit by digit using stable bucket sort.",
  visualizer: "array",
  defaultInput: "170, 45, 75, 90, 802, 24, 2, 66",
  parseInput: (raw) => raw.split(/[\s,]+/).filter(Boolean).map(Number).filter((n) => Number.isFinite(n) && n >= 0),
  run,
  complexity: { best: "O(nk)", average: "O(nk)", worst: "O(nk)", space: "O(n + b)", auxiliary: "O(n + b)", why: "k = number of digits, b = base. Each pass is O(n + b) stable bucket sort." },
  code: {
    javascript: `function radixSort(a) {
  if (!a.length) return a;
  const max = Math.max(...a);
  for (let exp = 1; Math.floor(max / exp) > 0; exp *= 10) {
    const b = Array.from({ length: 10 }, () => []);
    for (const v of a) b[Math.floor(v / exp) % 10].push(v);
    a = [].concat(...b);
  }
  return a;
}`,
    python: `def radix_sort(a):
    if not a: return a
    exp = 1; m = max(a)
    while m // exp > 0:
        b = [[] for _ in range(10)]
        for v in a: b[(v // exp) % 10].append(v)
        a = [v for bk in b for v in bk]
        exp *= 10
    return a`,
    cpp: `void radixSort(vector<int>& a) {
  if (a.empty()) return;
  int mx = *max_element(a.begin(), a.end());
  for (int exp = 1; mx / exp > 0; exp *= 10) {
    vector<vector<int>> b(10);
    for (int v : a) b[(v / exp) % 10].push_back(v);
    a.clear();
    for (auto& bk : b) for (int v : bk) a.push_back(v);
  }
}`,
    java: `int[] radixSort(int[] a) {
  if (a.length == 0) return a;
  int mx = a[0]; for (int v : a) mx = Math.max(mx, v);
  for (int exp = 1; mx / exp > 0; exp *= 10) {
    int[] out = new int[a.length], c = new int[10];
    for (int v : a) c[(v / exp) % 10]++;
    for (int i = 1; i < 10; i++) c[i] += c[i - 1];
    for (int i = a.length - 1; i >= 0; i--) out[--c[(a[i] / exp) % 10]] = a[i];
    a = out;
  }
  return a;
}`,
  },
  notes: {
    definition: "Radix Sort sorts integers by processing digits from least to most significant (LSD) using a stable bucket sort per pass.",
    working: "For each digit position, distribute values into 10 buckets by that digit, then concatenate. Stability preserves the order established by previous digits.",
    advantages: ["Linear time in n for bounded digit count", "Stable"],
    disadvantages: ["Only for integers or fixed-length keys", "Requires O(n + b) auxiliary memory"],
    applications: ["Sorting IDs, IPs, fixed-length strings", "GPU sorting kernels"],
    mistakes: ["Using an unstable inner sort (breaks correctness)", "Wrong digit count for large numbers"],
    interview: ["LSD vs MSD radix.", "When does Radix Sort beat comparison sorts?"],
  },
};