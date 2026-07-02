import type { AlgorithmModule, AlgoStep } from "./types";

function run(input: unknown): AlgoStep[] {
  const arr = [...(input as number[])];
  const steps: AlgoStep[] = [];
  steps.push({ event: { type: "step", note: "start" }, explanation: `Merge sort on ${arr.length} elements.`, line: 1, vars: { arr: [...arr] } });
  function ms(l: number, r: number, depth: number) {
    if (l >= r) return;
    const m = (l + r) >> 1;
    steps.push({ event: { type: "step", note: "split" }, explanation: `Split [${l}..${r}] at ${m} (depth ${depth}).`, line: 3, vars: { l, r, m, arr: [...arr] } });
    ms(l, m, depth + 1);
    ms(m + 1, r, depth + 1);
    // merge
    const tmp: number[] = [];
    let i = l, j = m + 1;
    while (i <= m && j <= r) {
      steps.push({ event: { type: "compare", indices: [i, j] }, explanation: `Compare arr[${i}] = ${arr[i]} with arr[${j}] = ${arr[j]}.`, line: 6, vars: { i, j, tmp: [...tmp], arr: [...arr] } });
      if (arr[i] <= arr[j]) tmp.push(arr[i++]);
      else tmp.push(arr[j++]);
    }
    while (i <= m) tmp.push(arr[i++]);
    while (j <= r) tmp.push(arr[j++]);
    for (let k = 0; k < tmp.length; k++) {
      arr[l + k] = tmp[k];
      steps.push({ event: { type: "overwrite", index: l + k, value: tmp[k] }, explanation: `Write ${tmp[k]} to index ${l + k}.`, line: 9, vars: { arr: [...arr] } });
    }
    steps.push({ event: { type: "step", note: "merged" }, explanation: `Merged [${l}..${r}].`, line: 10, vars: { arr: [...arr] } });
  }
  ms(0, arr.length - 1, 0);
  for (let i = 0; i < arr.length; i++) steps.push({ event: { type: "mark-sorted", index: i }, explanation: `Index ${i} sorted.`, line: 11, vars: { arr: [...arr] } });
  steps.push({ event: { type: "return", value: arr }, explanation: `Return sorted array.`, line: 12 });
  return steps;
}

export const mergeSort: AlgorithmModule = {
  slug: "merge-sort",
  name: "Merge Sort",
  category: "Sorting",
  tagline: "Divide, conquer, and merge sorted halves.",
  visualizer: "array",
  defaultInput: "5, 2, 9, 1, 7, 3, 8, 6",
  parseInput: (raw) => raw.split(/[\s,]+/).filter(Boolean).map(Number).filter(Number.isFinite),
  run,
  complexity: { best: "O(n log n)", average: "O(n log n)", worst: "O(n log n)", space: "O(n)", auxiliary: "O(n)", why: "log n levels of merges, each doing O(n) work." },
  code: {
    javascript: `function mergeSort(a, l = 0, r = a.length - 1) {
  if (l >= r) return;
  const m = (l + r) >> 1;
  mergeSort(a, l, m); mergeSort(a, m + 1, r);
  const t = []; let i = l, j = m + 1;
  while (i <= m && j <= r) t.push(a[i] <= a[j] ? a[i++] : a[j++]);
  while (i <= m) t.push(a[i++]);
  while (j <= r) t.push(a[j++]);
  for (let k = 0; k < t.length; k++) a[l + k] = t[k];
  return a;
}`,
    python: `def merge_sort(a, l=0, r=None):
    if r is None: r = len(a) - 1
    if l >= r: return
    m = (l + r) // 2
    merge_sort(a, l, m); merge_sort(a, m + 1, r)
    t = []; i, j = l, m + 1
    while i <= m and j <= r:
        if a[i] <= a[j]: t.append(a[i]); i += 1
        else: t.append(a[j]); j += 1
    t.extend(a[i:m + 1]); t.extend(a[j:r + 1])
    a[l:r + 1] = t
    return a`,
    cpp: `void mergeSort(vector<int>& a, int l, int r) {
  if (l >= r) return;
  int m = (l + r) / 2;
  mergeSort(a, l, m); mergeSort(a, m + 1, r);
  vector<int> t; t.reserve(r - l + 1);
  int i = l, j = m + 1;
  while (i <= m && j <= r) t.push_back(a[i] <= a[j] ? a[i++] : a[j++]);
  while (i <= m) t.push_back(a[i++]);
  while (j <= r) t.push_back(a[j++]);
  for (int k = 0; k < (int)t.size(); ++k) a[l + k] = t[k];
}`,
    java: `void mergeSort(int[] a, int l, int r) {
  if (l >= r) return;
  int m = (l + r) >>> 1;
  mergeSort(a, l, m); mergeSort(a, m + 1, r);
  int[] t = new int[r - l + 1];
  int i = l, j = m + 1, k = 0;
  while (i <= m && j <= r) t[k++] = a[i] <= a[j] ? a[i++] : a[j++];
  while (i <= m) t[k++] = a[i++];
  while (j <= r) t[k++] = a[j++];
  for (int x = 0; x < t.length; x++) a[l + x] = t[x];
}`,
  },
  notes: {
    definition: "Merge Sort is a divide-and-conquer algorithm that splits the array, sorts halves recursively, and merges them.",
    working: "Recursion tree has log n levels; each level merges all elements once, giving O(n log n) total.",
    advantages: ["Guaranteed O(n log n) worst case", "Stable", "Great for linked lists and external sorting"],
    disadvantages: ["O(n) extra space", "Not in-place (in typical implementations)"],
    applications: ["External sorting (huge files)", "Stable sorting in Java's Arrays.sort for objects", "Merge step in merge intervals problems"],
    mistakes: ["Off-by-one in mid or bounds", "Non-stable comparison (use <= not <)"],
    interview: ["Merge two sorted lists.", "Count inversions using merge sort.", "External merge sort design."],
  },
};