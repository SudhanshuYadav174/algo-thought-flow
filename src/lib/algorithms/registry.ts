import type { AlgorithmModule } from "./types";
import { bubbleSort } from "./bubble-sort";
import { binarySearch } from "./binary-search";
import { bfs } from "./bfs";

export const algorithms: AlgorithmModule[] = [bubbleSort, binarySearch, bfs];

export const algorithmsBySlug: Record<string, AlgorithmModule> = Object.fromEntries(
  algorithms.map((a) => [a.slug, a]),
);

export interface CatalogEntry {
  slug: string;
  name: string;
  tagline?: string;
  available: boolean;
}

export interface CatalogCategory {
  category: string;
  entries: CatalogEntry[];
}

/** Full catalog shown on the library page. Implemented ones link out; the rest
 *  render as "coming soon" placeholders so the roadmap is visible. */
export const catalog: CatalogCategory[] = [
  {
    category: "Searching",
    entries: [
      { slug: "linear-search", name: "Linear Search", available: false },
      { slug: "binary-search", name: "Binary Search", available: true, tagline: "Log-time lookup in a sorted array" },
    ],
  },
  {
    category: "Sorting",
    entries: [
      { slug: "bubble-sort", name: "Bubble Sort", available: true, tagline: "Swap adjacent out-of-order pairs" },
      { slug: "selection-sort", name: "Selection Sort", available: false },
      { slug: "insertion-sort", name: "Insertion Sort", available: false },
      { slug: "merge-sort", name: "Merge Sort", available: false },
      { slug: "quick-sort", name: "Quick Sort", available: false },
      { slug: "heap-sort", name: "Heap Sort", available: false },
      { slug: "counting-sort", name: "Counting Sort", available: false },
      { slug: "radix-sort", name: "Radix Sort", available: false },
    ],
  },
  {
    category: "Linked List",
    entries: [
      { slug: "ll-insert", name: "Insert", available: false },
      { slug: "ll-delete", name: "Delete", available: false },
      { slug: "ll-reverse", name: "Reverse", available: false },
      { slug: "ll-cycle", name: "Detect Cycle", available: false },
      { slug: "ll-merge", name: "Merge Lists", available: false },
      { slug: "ll-middle", name: "Middle Node", available: false },
    ],
  },
  {
    category: "Stack & Queue",
    entries: [
      { slug: "stack", name: "Stack", available: false },
      { slug: "queue", name: "Queue", available: false },
      { slug: "deque", name: "Deque", available: false },
    ],
  },
  {
    category: "Trees",
    entries: [
      { slug: "binary-tree", name: "Binary Tree", available: false },
      { slug: "bst", name: "BST", available: false },
      { slug: "avl", name: "AVL", available: false },
      { slug: "heap", name: "Heap", available: false },
      { slug: "trie", name: "Trie", available: false },
    ],
  },
  {
    category: "Graphs",
    entries: [
      { slug: "bfs", name: "BFS", available: true, tagline: "Level-order graph traversal" },
      { slug: "dfs", name: "DFS", available: false },
      { slug: "dijkstra", name: "Dijkstra", available: false },
      { slug: "bellman-ford", name: "Bellman-Ford", available: false },
      { slug: "floyd-warshall", name: "Floyd-Warshall", available: false },
      { slug: "prim", name: "Prim's MST", available: false },
      { slug: "kruskal", name: "Kruskal's MST", available: false },
      { slug: "toposort", name: "Topological Sort", available: false },
    ],
  },
  {
    category: "Paradigms",
    entries: [
      { slug: "dp", name: "Dynamic Programming", available: false },
      { slug: "greedy", name: "Greedy", available: false },
      { slug: "backtracking", name: "Backtracking", available: false },
      { slug: "recursion", name: "Recursion", available: false },
      { slug: "sliding-window", name: "Sliding Window", available: false },
      { slug: "two-pointer", name: "Two Pointer", available: false },
      { slug: "bs-answer", name: "Binary Search on Answer", available: false },
    ],
  },
  {
    category: "Advanced",
    entries: [
      { slug: "dsu", name: "Disjoint Set Union", available: false },
      { slug: "segment-tree", name: "Segment Tree", available: false },
      { slug: "fenwick", name: "Fenwick Tree", available: false },
    ],
  },
];