import type { AlgorithmModule, AlgoStep } from "./types";

function run(input: unknown): AlgoStep[] {
  const arr = [...(input as number[])];
  const steps: AlgoStep[] = [];
  const n = arr.length;
  steps.push({ event: { type: "mark-sorted", index: 0 }, explanation: `Element at 0 is trivially sorted.`, line: 1, vars: { arr: [...arr] } });
  for (let i = 1; i < n; i++) {
    const key = arr[i];
    let j = i - 1;
    steps.push({ event: { type: "pointer", name: "i", index: i }, explanation: `Insert arr[${i}] = ${key} into the sorted prefix.`, line: 2, vars: { i, key, arr: [...arr] } });
    while (j >= 0 && arr[j] > key) {
      steps.push({ event: { type: "compare", indices: [j, j + 1] }, explanation: `arr[${j}] = ${arr[j]} > ${key}, shift right.`, line: 4, vars: { i, j, key, arr: [...arr] } });
      arr[j + 1] = arr[j];
      steps.push({ event: { type: "overwrite", index: j + 1, value: arr[j + 1] }, explanation: `arr[${j + 1}] ← ${arr[j + 1]}.`, line: 5, vars: { i, j, arr: [...arr] } });
      j--;
    }
    arr[j + 1] = key;
    steps.push({ event: { type: "overwrite", index: j + 1, value: key }, explanation: `Place ${key} at index ${j + 1}.`, line: 7, vars: { arr: [...arr] } });
    steps.push({ event: { type: "mark-sorted", index: i }, explanation: `Prefix arr[0..${i}] is sorted.`, line: 8, vars: { arr: [...arr] } });
  }
  steps.push({ event: { type: "return", value: arr }, explanation: `Return sorted array.`, line: 9 });
  return steps;
}

export const insertionSort: AlgorithmModule = {
  slug: "insertion-sort",
  name: "Insertion Sort",
  category: "Sorting",
  tagline: "Insert each element into its correct place in the sorted prefix.",
  visualizer: "array",
  defaultInput: "5, 2, 9, 1, 7, 3",
  parseInput: (raw) => raw.split(/[\s,]+/).filter(Boolean).map(Number).filter(Number.isFinite),
  run,
  complexity: { best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)", auxiliary: "O(1)", why: "Best case on a sorted input skips the shift loop entirely." },
  code: {
    javascript: `function insertionSort(a) {
  for (let i = 1; i < a.length; i++) {
    const key = a[i]; let j = i - 1;
    while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }
    a[j + 1] = key;
  }
  return a;
}`,
    python: `def insertion_sort(a):
    for i in range(1, len(a)):
        key = a[i]; j = i - 1
        while j >= 0 and a[j] > key:
            a[j + 1] = a[j]; j -= 1
        a[j + 1] = key
    return a`,
    cpp: `void insertionSort(vector<int>& a) {
  for (int i = 1; i < (int)a.size(); ++i) {
    int key = a[i], j = i - 1;
    while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; --j; }
    a[j + 1] = key;
  }
}`,
    java: `void insertionSort(int[] a) {
  for (int i = 1; i < a.length; i++) {
    int key = a[i], j = i - 1;
    while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }
    a[j + 1] = key;
  }
}`,
  },
  notes: {
    definition: "Insertion Sort builds the sorted array one element at a time by inserting each new element into its correct place.",
    working: "Maintain a sorted prefix arr[0..i−1]. Take arr[i], shift larger elements right, and drop it into place.",
    advantages: ["Adaptive — very fast on nearly-sorted data", "Stable", "In-place", "Simple"],
    disadvantages: ["O(n²) average", "Slow on large random inputs"],
    applications: ["Small arrays", "Nearly-sorted data", "Hybrid sorts (Timsort, Introsort switch to insertion for small subarrays)"],
    mistakes: ["Wrong loop bound j >= 0", "Using > (unstable) vs >= when a stable order is required"],
    interview: ["Show why Insertion Sort is O(n) on sorted input.", "Compare with Selection Sort."],
  },
};