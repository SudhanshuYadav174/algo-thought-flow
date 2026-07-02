import type { AlgorithmModule, AlgoStep } from "./types";

function run(input: unknown): AlgoStep[] {
  const arr = [...(input as number[])];
  const steps: AlgoStep[] = [];
  const n = arr.length;
  function heapify(size: number, i: number) {
    let largest = i;
    const l = 2 * i + 1, r = 2 * i + 2;
    if (l < size) {
      steps.push({ event: { type: "compare", indices: [largest, l] }, explanation: `Compare arr[${largest}] with left child arr[${l}].`, line: 4, vars: { arr: [...arr] } });
      if (arr[l] > arr[largest]) largest = l;
    }
    if (r < size) {
      steps.push({ event: { type: "compare", indices: [largest, r] }, explanation: `Compare with right child arr[${r}].`, line: 5, vars: { arr: [...arr] } });
      if (arr[r] > arr[largest]) largest = r;
    }
    if (largest !== i) {
      steps.push({ event: { type: "swap", i, j: largest }, explanation: `Swap arr[${i}] and arr[${largest}] to restore heap property.`, line: 6, vars: { arr: [...arr] } });
      [arr[i], arr[largest]] = [arr[largest], arr[i]];
      heapify(size, largest);
    }
  }
  steps.push({ event: { type: "step", note: "build heap" }, explanation: `Build max heap.`, line: 1, vars: { arr: [...arr] } });
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) heapify(n, i);
  for (let end = n - 1; end > 0; end--) {
    steps.push({ event: { type: "swap", i: 0, j: end }, explanation: `Max at root; swap to end index ${end}.`, line: 9, vars: { arr: [...arr] } });
    [arr[0], arr[end]] = [arr[end], arr[0]];
    steps.push({ event: { type: "mark-sorted", index: end }, explanation: `Index ${end} is sorted.`, line: 10, vars: { arr: [...arr] } });
    heapify(end, 0);
  }
  steps.push({ event: { type: "mark-sorted", index: 0 }, explanation: `Sorted.`, line: 11, vars: { arr: [...arr] } });
  steps.push({ event: { type: "return", value: arr }, explanation: `Return sorted array.`, line: 12 });
  return steps;
}

export const heapSort: AlgorithmModule = {
  slug: "heap-sort",
  name: "Heap Sort",
  category: "Sorting",
  tagline: "Build a max-heap, then repeatedly extract the maximum.",
  visualizer: "array",
  defaultInput: "5, 2, 9, 1, 7, 3, 8",
  parseInput: (raw) => raw.split(/[\s,]+/).filter(Boolean).map(Number).filter(Number.isFinite),
  run,
  complexity: { best: "O(n log n)", average: "O(n log n)", worst: "O(n log n)", space: "O(1)", auxiliary: "O(1)", why: "Build-heap is O(n); each of n extractions costs O(log n)." },
  code: {
    javascript: `function heapSort(a) {
  const n = a.length;
  const heapify = (s, i) => {
    let m = i, l = 2*i+1, r = 2*i+2;
    if (l < s && a[l] > a[m]) m = l;
    if (r < s && a[r] > a[m]) m = r;
    if (m !== i) { [a[i], a[m]] = [a[m], a[i]]; heapify(s, m); }
  };
  for (let i = (n >> 1) - 1; i >= 0; i--) heapify(n, i);
  for (let e = n - 1; e > 0; e--) {
    [a[0], a[e]] = [a[e], a[0]];
    heapify(e, 0);
  }
  return a;
}`,
    python: `def heap_sort(a):
    n = len(a)
    def heapify(s, i):
        m, l, r = i, 2*i+1, 2*i+2
        if l < s and a[l] > a[m]: m = l
        if r < s and a[r] > a[m]: m = r
        if m != i:
            a[i], a[m] = a[m], a[i]; heapify(s, m)
    for i in range(n//2 - 1, -1, -1): heapify(n, i)
    for e in range(n - 1, 0, -1):
        a[0], a[e] = a[e], a[0]; heapify(e, 0)
    return a`,
    cpp: `void heapify(vector<int>& a, int s, int i) {
  int m=i, l=2*i+1, r=2*i+2;
  if (l<s && a[l]>a[m]) m=l;
  if (r<s && a[r]>a[m]) m=r;
  if (m!=i) { swap(a[i], a[m]); heapify(a, s, m); }
}
void heapSort(vector<int>& a) {
  int n=a.size();
  for (int i=n/2-1; i>=0; --i) heapify(a, n, i);
  for (int e=n-1; e>0; --e) { swap(a[0], a[e]); heapify(a, e, 0); }
}`,
    java: `void heapify(int[] a, int s, int i) {
  int m=i, l=2*i+1, r=2*i+2;
  if (l<s && a[l]>a[m]) m=l;
  if (r<s && a[r]>a[m]) m=r;
  if (m!=i) { int t=a[i]; a[i]=a[m]; a[m]=t; heapify(a, s, m); }
}`,
  },
  notes: {
    definition: "Heap Sort uses a binary max-heap to repeatedly extract the largest element to the end of the array.",
    working: "Build a max-heap bottom-up in O(n). Then swap arr[0] with arr[end], reduce heap size, and sift down.",
    advantages: ["Guaranteed O(n log n)", "In-place", "No worst-case pathology like Quick Sort"],
    disadvantages: ["Not stable", "Poorer cache locality than Quick Sort"],
    applications: ["Priority queues", "Introsort's fallback", "Top-K queries"],
    mistakes: ["Wrong child index arithmetic", "Sifting up instead of down"],
    interview: ["Explain heapify complexity.", "Why is build-heap O(n) not O(n log n)?", "Kth largest using a heap."],
  },
};