import type { AlgorithmModule, AlgoStep } from "./types";

function run(input: unknown): AlgoStep[] {
  const arr = [...(input as number[])];
  const steps: AlgoStep[] = [];
  if (!arr.length) { steps.push({ event: { type: "return", value: [] }, explanation: `Empty.` }); return steps; }
  const max = Math.max(...arr), min = Math.min(...arr);
  const count = new Array(max - min + 1).fill(0);
  steps.push({ event: { type: "step", note: "range" }, explanation: `Range = [${min}, ${max}]. Allocate ${count.length} buckets.`, line: 1, vars: { arr: [...arr], count: [...count] } });
  for (let i = 0; i < arr.length; i++) {
    count[arr[i] - min]++;
    steps.push({ event: { type: "pointer", name: "i", index: i }, explanation: `Increment count[${arr[i] - min}] for value ${arr[i]}.`, line: 3, vars: { arr: [...arr], count: [...count] } });
  }
  const out = [...arr]; let k = 0;
  for (let v = 0; v < count.length; v++) {
    for (let c = 0; c < count[v]; c++) {
      out[k] = v + min;
      steps.push({ event: { type: "overwrite", index: k, value: out[k] }, explanation: `Write ${out[k]} to index ${k}.`, line: 6, vars: { arr: [...out], count: [...count] } });
      k++;
    }
  }
  for (let i = 0; i < out.length; i++) steps.push({ event: { type: "mark-sorted", index: i }, explanation: ``, vars: { arr: [...out] } });
  steps.push({ event: { type: "return", value: out }, explanation: `Return sorted array.`, line: 7 });
  return steps;
}

export const countingSort: AlgorithmModule = {
  slug: "counting-sort",
  name: "Counting Sort",
  category: "Sorting",
  tagline: "Sort integers in O(n + k) using bucket counts.",
  visualizer: "array",
  defaultInput: "4, 2, 2, 8, 3, 3, 1",
  parseInput: (raw) => raw.split(/[\s,]+/).filter(Boolean).map(Number).filter(Number.isFinite),
  run,
  complexity: { best: "O(n + k)", average: "O(n + k)", worst: "O(n + k)", space: "O(k)", auxiliary: "O(k)", why: "k = value range. Runs in linear time when k is O(n)." },
  code: {
    javascript: `function countingSort(a) {
  if (!a.length) return a;
  const min = Math.min(...a), max = Math.max(...a);
  const c = new Array(max - min + 1).fill(0);
  for (const v of a) c[v - min]++;
  let k = 0;
  for (let v = 0; v < c.length; v++)
    while (c[v]--) a[k++] = v + min;
  return a;
}`,
    python: `def counting_sort(a):
    if not a: return a
    lo, hi = min(a), max(a)
    c = [0] * (hi - lo + 1)
    for v in a: c[v - lo] += 1
    k = 0
    for v, cnt in enumerate(c):
        for _ in range(cnt): a[k] = v + lo; k += 1
    return a`,
    cpp: `void countingSort(vector<int>& a) {
  if (a.empty()) return;
  int lo=*min_element(a.begin(),a.end()), hi=*max_element(a.begin(),a.end());
  vector<int> c(hi - lo + 1, 0);
  for (int v : a) c[v - lo]++;
  int k = 0;
  for (int v = 0; v < (int)c.size(); ++v) while (c[v]--) a[k++] = v + lo;
}`,
    java: `void countingSort(int[] a) {
  int lo = a[0], hi = a[0];
  for (int v : a) { if (v < lo) lo = v; if (v > hi) hi = v; }
  int[] c = new int[hi - lo + 1];
  for (int v : a) c[v - lo]++;
  int k = 0;
  for (int v = 0; v < c.length; v++) while (c[v]-- > 0) a[k++] = v + lo;
}`,
  },
  notes: {
    definition: "Counting Sort tallies occurrences of each key in a bounded range, then reconstructs the sorted output.",
    working: "Count[v] holds how often v appears; sweep the counts in order and emit each value that many times.",
    advantages: ["Linear time when k = O(n)", "Stable (with prefix-sum variant)"],
    disadvantages: ["Only for integer/bounded keys", "O(k) extra memory"],
    applications: ["Sorting small integers", "Sub-routine in Radix Sort", "Frequency counting"],
    mistakes: ["Forgetting the min offset for negative values", "Skipping the stable prefix-sum step when stability is required"],
    interview: ["Why is Counting Sort stable?", "When would you pick it over Quick Sort?"],
  },
};