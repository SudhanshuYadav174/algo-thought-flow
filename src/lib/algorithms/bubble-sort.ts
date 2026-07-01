import type { AlgorithmModule, AlgoStep } from "./types";

function run(input: unknown): AlgoStep[] {
  const arr = [...(input as number[])];
  const steps: AlgoStep[] = [];
  const n = arr.length;
  steps.push({
    event: { type: "step", note: "Start" },
    explanation: `Starting Bubble Sort on an array of ${n} elements.`,
    line: 1,
    vars: { arr: [...arr], n },
  });
  for (let i = 0; i < n - 1; i++) {
    steps.push({
      event: { type: "pointer", name: "i", index: 0 },
      explanation: `Outer pass ${i + 1}. The largest unsorted element will bubble to position ${n - 1 - i}.`,
      line: 2,
      vars: { i, arr: [...arr] },
    });
    for (let j = 0; j < n - 1 - i; j++) {
      steps.push({
        event: { type: "compare", indices: [j, j + 1] },
        explanation: `Compare arr[${j}] = ${arr[j]} with arr[${j + 1}] = ${arr[j + 1]}.`,
        line: 4,
        vars: { i, j, arr: [...arr] },
      });
      if (arr[j] > arr[j + 1]) {
        steps.push({
          event: { type: "swap", i: j, j: j + 1 },
          explanation: `${arr[j]} > ${arr[j + 1]}, swap them so the larger value moves right.`,
          line: 5,
          vars: { i, j, arr: [...arr] },
        });
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
      } else {
        steps.push({
          event: { type: "step", note: "no swap" },
          explanation: `${arr[j]} ≤ ${arr[j + 1]}, no swap needed.`,
          line: 4,
          vars: { i, j, arr: [...arr] },
        });
      }
    }
    steps.push({
      event: { type: "mark-sorted", index: n - 1 - i },
      explanation: `Element at index ${n - 1 - i} is now in its final sorted position.`,
      line: 6,
      vars: { i, arr: [...arr] },
    });
  }
  steps.push({
    event: { type: "mark-sorted", index: 0 },
    explanation: `Array is fully sorted.`,
    line: 7,
    vars: { arr: [...arr] },
  });
  steps.push({
    event: { type: "return", value: arr },
    explanation: `Return the sorted array.`,
    line: 8,
  });
  return steps;
}

export const bubbleSort: AlgorithmModule = {
  slug: "bubble-sort",
  name: "Bubble Sort",
  category: "Sorting",
  tagline: "Repeatedly swap adjacent out-of-order pairs.",
  visualizer: "array",
  defaultInput: "5, 2, 9, 1, 7, 3",
  parseInput: (raw) =>
    raw
      .split(/[\s,]+/)
      .filter(Boolean)
      .map((s) => Number(s))
      .filter((n) => Number.isFinite(n)),
  run,
  complexity: {
    best: "O(n)",
    average: "O(n²)",
    worst: "O(n²)",
    space: "O(1)",
    auxiliary: "O(1)",
    why: "Each pass compares adjacent pairs; the best case with an already-sorted input and early-exit is linear, otherwise quadratic.",
  },
  code: {
    javascript: `function bubbleSort(arr) {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - 1 - i; j++) {
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
      }
    }
  }
  return arr;
}`,
    python: `def bubble_sort(arr):
    n = len(arr)
    for i in range(n - 1):
        for j in range(n - 1 - i):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
    return arr`,
    cpp: `void bubbleSort(vector<int>& a) {
  int n = a.size();
  for (int i = 0; i < n - 1; ++i)
    for (int j = 0; j < n - 1 - i; ++j)
      if (a[j] > a[j + 1])
        swap(a[j], a[j + 1]);
}`,
    java: `void bubbleSort(int[] a) {
  int n = a.length;
  for (int i = 0; i < n - 1; i++)
    for (int j = 0; j < n - 1 - i; j++)
      if (a[j] > a[j + 1]) {
        int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
      }
}`,
  },
  notes: {
    definition:
      "Bubble Sort is a comparison-based sorting algorithm that repeatedly steps through the list, compares adjacent elements, and swaps them if they are in the wrong order.",
    working:
      "On each pass the largest remaining element 'bubbles' to the end of the unsorted region. After k passes the last k elements are in their final positions.",
    advantages: ["Very simple to implement", "Stable", "In-place O(1) extra space", "Detects sorted input in one pass (with early exit)"],
    disadvantages: ["Quadratic time on average and worst case", "Impractical for large inputs"],
    applications: ["Teaching sorting concepts", "Tiny arrays where simplicity matters"],
    mistakes: ["Forgetting the -i in the inner loop bound", "Not handling early termination for already-sorted inputs"],
    interview: [
      "Why is Bubble Sort stable?",
      "How can you optimize Bubble Sort for nearly-sorted arrays?",
      "Compare Bubble Sort with Insertion Sort.",
    ],
  },
};