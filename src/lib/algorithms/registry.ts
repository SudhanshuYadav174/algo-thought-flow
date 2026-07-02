import type { AlgorithmModule } from "./types";
import { bubbleSort } from "./bubble-sort";
import { binarySearch } from "./binary-search";
import { bfs } from "./bfs";
import { linearSearch } from "./linear-search";
import { selectionSort } from "./selection-sort";
import { insertionSort } from "./insertion-sort";
import { mergeSort } from "./merge-sort";
import { quickSort } from "./quick-sort";
import { heapSort } from "./heap-sort";
import { countingSort } from "./counting-sort";
import { radixSort } from "./radix-sort";
import { llInsert, llDelete, llReverse, llCycle, llMiddle, llMerge } from "./linked-list";
import { stack, queue, deque } from "./stack-queue";
import { binaryTree, bst, avl, heap, trie } from "./trees";
import { dfs } from "./dfs";
import { dijkstra } from "./dijkstra";
import { bellmanFord } from "./bellman-ford";
import { floydWarshall } from "./floyd-warshall";
import { prim, kruskal } from "./mst";
import { toposort } from "./toposort";
import { dp, greedy, backtracking, recursion, slidingWindow, twoPointer, bsAnswer } from "./paradigms";
import { dsu, segmentTree, fenwick } from "./advanced";

export const algorithms: AlgorithmModule[] = [
  bubbleSort, binarySearch, bfs,
  linearSearch,
  selectionSort, insertionSort, mergeSort, quickSort, heapSort, countingSort, radixSort,
  llInsert, llDelete, llReverse, llCycle, llMiddle, llMerge,
  stack, queue, deque,
  binaryTree, bst, avl, heap, trie,
  dfs, dijkstra, bellmanFord, floydWarshall, prim, kruskal, toposort,
  dp, greedy, backtracking, recursion, slidingWindow, twoPointer, bsAnswer,
  dsu, segmentTree, fenwick,
];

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
      { slug: "linear-search", name: "Linear Search", available: true, tagline: "Sequential scan of an array" },
      { slug: "binary-search", name: "Binary Search", available: true, tagline: "Log-time lookup in a sorted array" },
    ],
  },
  {
    category: "Sorting",
    entries: [
      { slug: "bubble-sort", name: "Bubble Sort", available: true, tagline: "Swap adjacent out-of-order pairs" },
      { slug: "selection-sort", name: "Selection Sort", available: true, tagline: "Pick the minimum each pass" },
      { slug: "insertion-sort", name: "Insertion Sort", available: true, tagline: "Insert into a sorted prefix" },
      { slug: "merge-sort", name: "Merge Sort", available: true, tagline: "Divide, conquer, merge" },
      { slug: "quick-sort", name: "Quick Sort", available: true, tagline: "Partition around a pivot" },
      { slug: "heap-sort", name: "Heap Sort", available: true, tagline: "Build a heap, extract max" },
      { slug: "counting-sort", name: "Counting Sort", available: true, tagline: "Linear time via bucket counts" },
      { slug: "radix-sort", name: "Radix Sort", available: true, tagline: "Sort by digit, stable buckets" },
    ],
  },
  {
    category: "Linked List",
    entries: [
      { slug: "ll-insert", name: "Insert at Head", available: true, tagline: "O(1) prepend" },
      { slug: "ll-delete", name: "Delete by Value", available: true, tagline: "Unlink a matching node" },
      { slug: "ll-reverse", name: "Reverse", available: true, tagline: "Flip next pointers in one pass" },
      { slug: "ll-cycle", name: "Detect Cycle", available: true, tagline: "Floyd's tortoise & hare" },
      { slug: "ll-merge", name: "Merge Sorted", available: true, tagline: "Splice two sorted lists" },
      { slug: "ll-middle", name: "Middle Node", available: true, tagline: "Fast/slow pointer" },
    ],
  },
  {
    category: "Stack & Queue",
    entries: [
      { slug: "stack", name: "Stack (LIFO)", available: true, tagline: "Push/pop from the top" },
      { slug: "queue", name: "Queue (FIFO)", available: true, tagline: "Enqueue at back, dequeue at front" },
      { slug: "deque", name: "Deque", available: true, tagline: "Push/pop both ends" },
    ],
  },
  {
    category: "Trees",
    entries: [
      { slug: "binary-tree", name: "Binary Tree Traversals", available: true, tagline: "Pre / In / Post-order DFS" },
      { slug: "bst", name: "BST — Search", available: true, tagline: "Ordered binary search tree" },
      { slug: "avl", name: "AVL Tree", available: true, tagline: "Self-balancing BST" },
      { slug: "heap", name: "Min-Heap", available: true, tagline: "Binary heap with sift-up" },
      { slug: "trie", name: "Trie", available: true, tagline: "Prefix tree for strings" },
    ],
  },
  {
    category: "Graphs",
    entries: [
      { slug: "bfs", name: "BFS", available: true, tagline: "Level-order graph traversal" },
      { slug: "dfs", name: "DFS", available: true, tagline: "Depth-first traversal" },
      { slug: "dijkstra", name: "Dijkstra", available: true, tagline: "Shortest paths, non-negative weights" },
      { slug: "bellman-ford", name: "Bellman-Ford", available: true, tagline: "Handles negative edges" },
      { slug: "floyd-warshall", name: "Floyd-Warshall", available: true, tagline: "All-pairs shortest paths" },
      { slug: "prim", name: "Prim's MST", available: true, tagline: "Grow tree by cheapest edge" },
      { slug: "kruskal", name: "Kruskal's MST", available: true, tagline: "Sort edges + Union-Find" },
      { slug: "toposort", name: "Topological Sort", available: true, tagline: "Kahn's algorithm on a DAG" },
    ],
  },
  {
    category: "Paradigms",
    entries: [
      { slug: "dp", name: "Dynamic Programming", available: true, tagline: "Bottom-up Fibonacci table" },
      { slug: "greedy", name: "Greedy", available: true, tagline: "Activity selection" },
      { slug: "backtracking", name: "Backtracking", available: true, tagline: "N-Queens" },
      { slug: "recursion", name: "Recursion", available: true, tagline: "Call-stack factorial" },
      { slug: "sliding-window", name: "Sliding Window", available: true, tagline: "Max sum of size k" },
      { slug: "two-pointer", name: "Two Pointer", available: true, tagline: "Pair sum in sorted array" },
      { slug: "bs-answer", name: "Binary Search on Answer", available: true, tagline: "Min capacity to ship" },
    ],
  },
  {
    category: "Advanced",
    entries: [
      { slug: "dsu", name: "Disjoint Set Union", available: true, tagline: "Union-Find with path compression" },
      { slug: "segment-tree", name: "Segment Tree", available: true, tagline: "Range sum + point update" },
      { slug: "fenwick", name: "Fenwick Tree", available: true, tagline: "BIT prefix sums" },
    ],
  },
];