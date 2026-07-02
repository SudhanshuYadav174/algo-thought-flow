import type { AlgorithmModule, AlgoStep } from "./types";

function run(input: unknown): AlgoStep[] {
  const arr = [...(input as number[])];
  const steps: AlgoStep[] = [];
  steps.push({ event: { type: "step", note: "start" }, explanation: `Quick sort on ${arr.length} elements. Using Lomuto partition.`, line: 1, vars: { arr: [...arr] } });
  function qs(l: number, r: number) {
    if (l >= r) {
      if (l === r) steps.push({ event: { type: "mark-sorted", index: l }, explanation: `Trivially sorted.`, line: 2, vars: { arr: [...arr] } });
      return;
    }
    const pivot = arr[r];
    steps.push({ event: { type: "pointer", name: "pivot", index: r }, explanation: `Pivot = arr[${r}] = ${pivot}.`, line: 4, vars: { l, r, pivot, arr: [...arr] } });
    let i = l - 1;
    for (let j = l; j < r; j++) {
      steps.push({ event: { type: "compare", indices: [j, r] }, explanation: `Compare arr[${j}] = ${arr[j]} with pivot ${pivot}.`, line: 6, vars: { i, j, arr: [...arr] } });
      if (arr[j] <= pivot) {
        i++;
        if (i !== j) {
          steps.push({ event: { type: "swap", i, j }, explanation: `arr[${j}] ≤ pivot, swap into position ${i}.`, line: 8, vars: { i, j, arr: [...arr] } });
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
      }
    }
    steps.push({ event: { type: "swap", i: i + 1, j: r }, explanation: `Place pivot at index ${i + 1}.`, line: 10, vars: { arr: [...arr] } });
    [arr[i + 1], arr[r]] = [arr[r], arr[i + 1]];
    steps.push({ event: { type: "mark-sorted", index: i + 1 }, explanation: `Pivot is in its final position.`, line: 11, vars: { arr: [...arr] } });
    qs(l, i);
    qs(i + 2, r);
  }
  qs(0, arr.length - 1);
  steps.push({ event: { type: "return", value: arr }, explanation: `Return sorted array.`, line: 12 });
  return steps;
}

export const quickSort: AlgorithmModule = {
  slug: "quick-sort",
  name: "Quick Sort",
  category: "Sorting",
  tagline: "Partition around a pivot; sort partitions recursively.",
  visualizer: "array",
  defaultInput: "5, 2, 9, 1, 7, 3, 8",
  parseInput: (raw) => raw.split(/[\s,]+/).filter(Boolean).map(Number).filter(Number.isFinite),
  run,
  complexity: { best: "O(n log n)", average: "O(n log n)", worst: "O(n²)", space: "O(log n)", auxiliary: "O(log n) recursion", why: "Balanced partitions give log n depth; adversarial input on last-element pivot gives O(n²)." },
  code: {
    javascript: `function quickSort(a, l = 0, r = a.length - 1) {
  if (l >= r) return a;
  const p = a[r]; let i = l - 1;
  for (let j = l; j < r; j++)
    if (a[j] <= p) { i++; [a[i], a[j]] = [a[j], a[i]]; }
  [a[i + 1], a[r]] = [a[r], a[i + 1]];
  quickSort(a, l, i); quickSort(a, i + 2, r);
  return a;
}`,
    python: `def quick_sort(a, l=0, r=None):
    if r is None: r = len(a) - 1
    if l >= r: return a
    p = a[r]; i = l - 1
    for j in range(l, r):
        if a[j] <= p:
            i += 1; a[i], a[j] = a[j], a[i]
    a[i + 1], a[r] = a[r], a[i + 1]
    quick_sort(a, l, i); quick_sort(a, i + 2, r)
    return a`,
    cpp: `void quickSort(vector<int>& a, int l, int r) {
  if (l >= r) return;
  int p = a[r], i = l - 1;
  for (int j = l; j < r; ++j) if (a[j] <= p) swap(a[++i], a[j]);
  swap(a[i + 1], a[r]);
  quickSort(a, l, i); quickSort(a, i + 2, r);
}`,
    java: `void quickSort(int[] a, int l, int r) {
  if (l >= r) return;
  int p = a[r], i = l - 1;
  for (int j = l; j < r; j++) if (a[j] <= p) { i++; int t = a[i]; a[i] = a[j]; a[j] = t; }
  int t = a[i + 1]; a[i + 1] = a[r]; a[r] = t;
  quickSort(a, l, i); quickSort(a, i + 2, r);
}`,
  },
  notes: {
    definition: "Quick Sort partitions the array around a pivot so smaller elements go left and larger go right, then recurses.",
    working: "Lomuto partition scans arr[l..r−1], swapping ≤-pivot elements to the front. The pivot is placed between the two regions.",
    advantages: ["Fast in practice, cache friendly", "In-place O(log n) extra memory"],
    disadvantages: ["Worst case O(n²)", "Not stable"],
    applications: ["General-purpose sorting (with random or median-of-three pivot)", "Introsort backbone in C++ std::sort"],
    mistakes: ["Choosing a bad pivot on sorted input", "Off-by-one in partition"],
    interview: ["Explain Hoare vs Lomuto partition.", "How to avoid O(n²) worst case?", "Quickselect for kth smallest."],
  },
};