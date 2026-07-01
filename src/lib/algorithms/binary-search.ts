import type { AlgorithmModule, AlgoStep } from "./types";

interface BSInput { arr: number[]; target: number }

function run(input: unknown): AlgoStep[] {
  const { arr, target } = input as BSInput;
  const steps: AlgoStep[] = [];
  let lo = 0, hi = arr.length - 1;
  steps.push({
    event: { type: "step", note: "start" },
    explanation: `Searching for ${target} in a sorted array of ${arr.length} elements.`,
    line: 1,
    vars: { lo, hi, target },
  });
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    steps.push({
      event: { type: "pointer", name: "lo", index: lo },
      explanation: `Set lo = ${lo}, hi = ${hi}, mid = ${mid}.`,
      line: 3,
      vars: { lo, hi, mid },
    });
    steps.push({
      event: { type: "pointer", name: "hi", index: hi },
      explanation: `Window is arr[${lo}..${hi}].`,
      line: 3,
      vars: { lo, hi, mid },
    });
    steps.push({
      event: { type: "pointer", name: "mid", index: mid },
      explanation: `Inspect arr[${mid}] = ${arr[mid]}.`,
      line: 4,
      vars: { lo, hi, mid },
    });
    steps.push({
      event: { type: "compare", indices: [mid] },
      explanation: `Compare arr[${mid}] = ${arr[mid]} with target ${target}.`,
      line: 5,
      vars: { lo, hi, mid },
    });
    if (arr[mid] === target) {
      steps.push({
        event: { type: "found", index: mid },
        explanation: `Match! Target ${target} found at index ${mid}.`,
        line: 6,
        vars: { result: mid },
      });
      steps.push({ event: { type: "return", value: mid }, explanation: `Return ${mid}.`, line: 7 });
      return steps;
    }
    if (arr[mid] < target) {
      lo = mid + 1;
      steps.push({
        event: { type: "step", note: "go right" },
        explanation: `arr[${mid}] < ${target}, discard the left half. lo = ${lo}.`,
        line: 8,
        vars: { lo, hi },
      });
    } else {
      hi = mid - 1;
      steps.push({
        event: { type: "step", note: "go left" },
        explanation: `arr[${mid}] > ${target}, discard the right half. hi = ${hi}.`,
        line: 10,
        vars: { lo, hi },
      });
    }
  }
  steps.push({
    event: { type: "not-found" },
    explanation: `Window is empty (lo > hi). Target ${target} is not present.`,
    line: 12,
  });
  steps.push({ event: { type: "return", value: -1 }, explanation: `Return -1.`, line: 13 });
  return steps;
}

export const binarySearch: AlgorithmModule = {
  slug: "binary-search",
  name: "Binary Search",
  category: "Searching",
  tagline: "Halve the search window using the sorted-array invariant.",
  visualizer: "array",
  defaultInput: "arr: 1, 3, 5, 7, 9, 11, 15, 20 | target: 11",
  parseInput: (raw) => {
    // format: "arr: a,b,c | target: t"
    const [left, right] = raw.split("|");
    const arr = (left ?? "").replace(/arr:/i, "").split(/[\s,]+/).filter(Boolean).map(Number);
    const target = Number((right ?? "").replace(/target:/i, "").trim());
    return { arr, target } satisfies BSInput;
  },
  run,
  complexity: {
    best: "O(1)",
    average: "O(log n)",
    worst: "O(log n)",
    space: "O(1)",
    auxiliary: "O(1) iterative / O(log n) recursive",
    why: "Every iteration halves the search space, so at most ⌈log₂ n⌉ comparisons are needed.",
  },
  code: {
    javascript: `function binarySearch(arr, target) {
  let lo = 0, hi = arr.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`,
    python: `def binary_search(arr, target):
    lo, hi = 0, len(arr) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if arr[mid] == target: return mid
        if arr[mid] < target: lo = mid + 1
        else: hi = mid - 1
    return -1`,
    cpp: `int binarySearch(vector<int>& a, int t) {
  int lo = 0, hi = a.size() - 1;
  while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (a[mid] == t) return mid;
    if (a[mid] < t) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`,
    java: `int binarySearch(int[] a, int t) {
  int lo = 0, hi = a.length - 1;
  while (lo <= hi) {
    int mid = (lo + hi) >>> 1;
    if (a[mid] == t) return mid;
    if (a[mid] < t) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`,
  },
  notes: {
    definition: "Binary Search finds a target in a sorted array by repeatedly halving the search interval.",
    working: "Maintain a window [lo, hi]. Compare with the middle element; discard the half that cannot contain the target.",
    advantages: ["Logarithmic time", "Simple to implement", "Great for large sorted datasets"],
    disadvantages: ["Requires random access", "Array must be sorted"],
    applications: ["Lookup in sorted arrays", "Answer-space searches (binary search on answer)", "Lower/upper bound queries"],
    mistakes: ["Using (lo + hi) / 2 in languages with integer overflow", "Off-by-one on lo/hi updates", "Infinite loop when mid doesn't change"],
    interview: [
      "Implement lower_bound and upper_bound.",
      "How would you binary-search on the answer for 'minimum capacity to ship packages'?",
      "Find the first bad version in O(log n).",
    ],
  },
};