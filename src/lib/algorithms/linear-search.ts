import type { AlgorithmModule, AlgoStep } from "./types";

interface In { arr: number[]; target: number }

function run(input: unknown): AlgoStep[] {
  const { arr, target } = input as In;
  const steps: AlgoStep[] = [];
  steps.push({ event: { type: "step", note: "start" }, explanation: `Scan ${arr.length} elements for ${target}.`, line: 1, vars: { arr, target } });
  for (let i = 0; i < arr.length; i++) {
    steps.push({ event: { type: "pointer", name: "i", index: i }, explanation: `Check index ${i}.`, line: 2, vars: { i, arr } });
    steps.push({ event: { type: "compare", indices: [i] }, explanation: `Compare arr[${i}] = ${arr[i]} with target ${target}.`, line: 3, vars: { i, arr } });
    if (arr[i] === target) {
      steps.push({ event: { type: "found", index: i }, explanation: `Match at index ${i}.`, line: 4, vars: { arr, result: i } });
      steps.push({ event: { type: "return", value: i }, explanation: `Return ${i}.`, line: 5 });
      return steps;
    }
  }
  steps.push({ event: { type: "not-found" }, explanation: `Target ${target} not present.`, line: 7, vars: { arr } });
  steps.push({ event: { type: "return", value: -1 }, explanation: `Return -1.`, line: 8 });
  return steps;
}

export const linearSearch: AlgorithmModule = {
  slug: "linear-search",
  name: "Linear Search",
  category: "Searching",
  tagline: "Scan the array element by element until the target is found.",
  visualizer: "array",
  defaultInput: "arr: 4, 2, 9, 7, 5, 1 | target: 7",
  parseInput: (raw) => {
    const [l, r] = raw.split("|");
    const arr = (l ?? "").replace(/arr:/i, "").split(/[\s,]+/).filter(Boolean).map(Number);
    const target = Number((r ?? "").replace(/target:/i, "").trim());
    return { arr, target } satisfies In;
  },
  run,
  complexity: { best: "O(1)", average: "O(n)", worst: "O(n)", space: "O(1)", auxiliary: "O(1)", why: "Worst case scans every element once." },
  code: {
    javascript: `function linearSearch(arr, t) {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === t) return i;
  }
  return -1;
}`,
    python: `def linear_search(arr, t):
    for i, v in enumerate(arr):
        if v == t: return i
    return -1`,
    cpp: `int linearSearch(vector<int>& a, int t) {
  for (int i = 0; i < (int)a.size(); ++i)
    if (a[i] == t) return i;
  return -1;
}`,
    java: `int linearSearch(int[] a, int t) {
  for (int i = 0; i < a.length; i++)
    if (a[i] == t) return i;
  return -1;
}`,
  },
  notes: {
    definition: "Linear Search sequentially checks each element until a match is found or the array ends.",
    working: "Walk from index 0 to n−1. Return the first index whose value equals the target, else −1.",
    advantages: ["Works on unsorted data", "Trivial to implement", "No preprocessing required"],
    disadvantages: ["Linear time — slow on large inputs", "Cannot exploit sorted order"],
    applications: ["Small arrays", "Unsorted collections", "One-shot lookups where sorting cost is not worth it"],
    mistakes: ["Forgetting the −1 sentinel when not found", "Breaking early on the wrong condition"],
    interview: ["Compare with Binary Search.", "When is Linear Search preferable in cache-friendly code?"],
  },
};