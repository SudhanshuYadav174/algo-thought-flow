import type { AlgorithmModule, AlgoStep } from "./types";

function run(input: unknown): AlgoStep[] {
  const arr = [...(input as number[])];
  const steps: AlgoStep[] = [];
  const n = arr.length;
  steps.push({ event: { type: "step", note: "start" }, explanation: `Selection sort on ${n} elements.`, line: 1, vars: { arr: [...arr] } });
  for (let i = 0; i < n - 1; i++) {
    let min = i;
    steps.push({ event: { type: "pointer", name: "i", index: i }, explanation: `Find the minimum in arr[${i}..${n - 1}].`, line: 2, vars: { i, min, arr: [...arr] } });
    for (let j = i + 1; j < n; j++) {
      steps.push({ event: { type: "compare", indices: [min, j] }, explanation: `Compare arr[${j}] = ${arr[j]} with current min arr[${min}] = ${arr[min]}.`, line: 4, vars: { i, j, min, arr: [...arr] } });
      if (arr[j] < arr[min]) {
        min = j;
        steps.push({ event: { type: "pointer", name: "min", index: min }, explanation: `New minimum at index ${min}.`, line: 5, vars: { i, j, min, arr: [...arr] } });
      }
    }
    if (min !== i) {
      steps.push({ event: { type: "swap", i, j: min }, explanation: `Swap arr[${i}] and arr[${min}].`, line: 7, vars: { i, min, arr: [...arr] } });
      [arr[i], arr[min]] = [arr[min], arr[i]];
    }
    steps.push({ event: { type: "mark-sorted", index: i }, explanation: `Index ${i} is in its final place.`, line: 8, vars: { arr: [...arr] } });
  }
  steps.push({ event: { type: "mark-sorted", index: n - 1 }, explanation: `Sorted.`, line: 9, vars: { arr: [...arr] } });
  steps.push({ event: { type: "return", value: arr }, explanation: `Return sorted array.`, line: 10 });
  return steps;
}

export const selectionSort: AlgorithmModule = {
  slug: "selection-sort",
  name: "Selection Sort",
  category: "Sorting",
  tagline: "Repeatedly select the minimum of the unsorted region.",
  visualizer: "array",
  defaultInput: "5, 2, 9, 1, 7, 3",
  parseInput: (raw) => raw.split(/[\s,]+/).filter(Boolean).map(Number).filter(Number.isFinite),
  run,
  complexity: { best: "O(n²)", average: "O(n²)", worst: "O(n²)", space: "O(1)", auxiliary: "O(1)", why: "Two nested loops regardless of input order; only n−1 swaps." },
  code: {
    javascript: `function selectionSort(a) {
  for (let i = 0; i < a.length - 1; i++) {
    let m = i;
    for (let j = i + 1; j < a.length; j++)
      if (a[j] < a[m]) m = j;
    if (m !== i) [a[i], a[m]] = [a[m], a[i]];
  }
  return a;
}`,
    python: `def selection_sort(a):
    for i in range(len(a) - 1):
        m = i
        for j in range(i + 1, len(a)):
            if a[j] < a[m]: m = j
        a[i], a[m] = a[m], a[i]
    return a`,
    cpp: `void selectionSort(vector<int>& a) {
  for (int i = 0; i + 1 < (int)a.size(); ++i) {
    int m = i;
    for (int j = i + 1; j < (int)a.size(); ++j)
      if (a[j] < a[m]) m = j;
    swap(a[i], a[m]);
  }
}`,
    java: `void selectionSort(int[] a) {
  for (int i = 0; i < a.length - 1; i++) {
    int m = i;
    for (int j = i + 1; j < a.length; j++) if (a[j] < a[m]) m = j;
    int t = a[i]; a[i] = a[m]; a[m] = t;
  }
}`,
  },
  notes: {
    definition: "Selection Sort divides the array into a sorted prefix and unsorted suffix, moving the minimum of the suffix to the end of the prefix each pass.",
    working: "For each i from 0 to n−2, scan arr[i..n−1] for its minimum, then swap it into position i.",
    advantages: ["Simple", "In-place O(1) extra memory", "Minimum number of writes (O(n))"],
    disadvantages: ["Quadratic time always", "Not stable in the classical implementation"],
    applications: ["When writes are expensive (e.g. flash memory)", "Teaching swaps and pass-based sorting"],
    mistakes: ["Swapping even when min == i (wastes a write, breaks stability)"],
    interview: ["Why is Selection Sort not stable?", "How does it compare with Insertion Sort on nearly-sorted input?"],
  },
};