// Shared linked-list algorithms. Each exports an AlgorithmModule so the
// registry can list them independently while sharing helpers.
import type { AlgorithmModule, AlgoStep, LLNode } from "./types";

function parseList(raw: string): { list: LLNode[]; extra?: number } {
  // "1,2,3,4,5" or "1,2,3,4,5 | 3" for delete/insert/search etc.
  const [l, r] = raw.split("|");
  const values = (l ?? "").split(/[\s,]+/).filter(Boolean).map(Number).filter(Number.isFinite);
  const list = values.map((v, i) => ({ id: "n" + i, value: v }));
  const extra = r !== undefined ? Number(r.trim()) : undefined;
  return { list, extra };
}

function clone(list: LLNode[]): LLNode[] { return list.map((n) => ({ ...n })); }

// ─── Insert (at head, tail, and at index) ────────────────────────────────
function runInsert(input: unknown): AlgoStep[] {
  const { list, extra } = input as { list: LLNode[]; extra?: number };
  const value = extra ?? 99;
  const steps: AlgoStep[] = [];
  let cur = clone(list);
  steps.push({ event: { type: "step", note: "start" }, explanation: `Insert value ${value} at head.`, line: 1, vars: { list: clone(cur), value } });
  const newNode: LLNode = { id: "new", value };
  steps.push({ event: { type: "ll-insert", id: "new" }, explanation: `Create new node with value ${value}.`, line: 2, vars: { list: [newNode, ...clone(cur)], pointers: { new: "new" } } });
  cur = [newNode, ...cur];
  steps.push({ event: { type: "ll-link", from: "new", to: cur[1]?.id ?? null }, explanation: `Link new node's next to old head.`, line: 3, vars: { list: clone(cur), pointers: { head: "new" } } });
  steps.push({ event: { type: "return", value: cur.map((n) => n.value) }, explanation: `Head is now ${value}.`, line: 4, vars: { list: clone(cur), pointers: { head: "new" } } });
  return steps;
}

export const llInsert: AlgorithmModule = {
  slug: "ll-insert", name: "Linked List — Insert at Head", category: "Linked List",
  tagline: "Prepend a new node in O(1).", visualizer: "linked-list",
  defaultInput: "10, 20, 30, 40 | 5",
  parseInput: (raw) => parseList(raw), run: runInsert,
  complexity: { best: "O(1)", average: "O(1)", worst: "O(1)", space: "O(1)", auxiliary: "O(1)", why: "Only pointer manipulation at the head." },
  code: {
    javascript: `function insertHead(head, value) {
  return { value, next: head };
}`,
    python: `def insert_head(head, value):
    return Node(value, next=head)`,
    cpp: `Node* insertHead(Node* head, int v) {
  return new Node{v, head};
}`,
    java: `Node insertHead(Node head, int v) { return new Node(v, head); }`,
  },
  notes: {
    definition: "Adds a new node at the beginning of a singly linked list.",
    working: "Allocate a node, point its next at the current head, and return it as the new head.",
    advantages: ["Constant time", "Simple"],
    disadvantages: ["Reverses input order if inserting from an array"],
    applications: ["Stack-like operations", "Prepending events"],
    mistakes: ["Losing the old head reference", "Not updating the caller's head pointer"],
    interview: ["Difference between insert at head vs tail.", "Insert at position k."],
  },
};

// ─── Delete node with value ───────────────────────────────────────────────
function runDelete(input: unknown): AlgoStep[] {
  const { list, extra } = input as { list: LLNode[]; extra?: number };
  const target = extra ?? list[0]?.value;
  const steps: AlgoStep[] = [];
  let cur = clone(list);
  steps.push({ event: { type: "step", note: "start" }, explanation: `Delete first node with value ${target}.`, line: 1, vars: { list: clone(cur), target } });
  for (let i = 0; i < cur.length; i++) {
    steps.push({ event: { type: "ll-highlight", ids: [cur[i].id] }, explanation: `Check node ${cur[i].id} = ${cur[i].value}.`, line: 3, vars: { list: clone(cur), pointers: { cur: cur[i].id } } });
    if (cur[i].value === target) {
      steps.push({ event: { type: "ll-delete", id: cur[i].id }, explanation: `Match. Unlink node ${cur[i].id}.`, line: 4, vars: { list: clone(cur), pointers: { del: cur[i].id } } });
      cur = cur.filter((_, k) => k !== i);
      steps.push({ event: { type: "step", note: "done" }, explanation: `Node removed.`, line: 5, vars: { list: clone(cur) } });
      steps.push({ event: { type: "return", value: cur.map((n) => n.value) }, explanation: `Return updated list.`, line: 6 });
      return steps;
    }
  }
  steps.push({ event: { type: "not-found" }, explanation: `Value ${target} not found.`, line: 7, vars: { list: clone(cur) } });
  steps.push({ event: { type: "return", value: cur.map((n) => n.value) }, explanation: `Return unchanged list.`, line: 8 });
  return steps;
}

export const llDelete: AlgorithmModule = {
  slug: "ll-delete", name: "Linked List — Delete", category: "Linked List",
  tagline: "Remove the first node matching a value.", visualizer: "linked-list",
  defaultInput: "10, 20, 30, 40 | 30",
  parseInput: (raw) => parseList(raw), run: runDelete,
  complexity: { best: "O(1)", average: "O(n)", worst: "O(n)", space: "O(1)", auxiliary: "O(1)", why: "Must scan until the target is found." },
  code: {
    javascript: `function remove(head, v) {
  if (!head) return null;
  if (head.value === v) return head.next;
  let p = head;
  while (p.next && p.next.value !== v) p = p.next;
  if (p.next) p.next = p.next.next;
  return head;
}`,
    python: `def remove(head, v):
    if not head: return None
    if head.value == v: return head.next
    p = head
    while p.next and p.next.value != v: p = p.next
    if p.next: p.next = p.next.next
    return head`,
    cpp: `Node* remove(Node* head, int v) {
  if (!head) return nullptr;
  if (head->value == v) return head->next;
  Node* p = head;
  while (p->next && p->next->value != v) p = p->next;
  if (p->next) p->next = p->next->next;
  return head;
}`,
    java: `Node remove(Node head, int v) {
  if (head == null) return null;
  if (head.value == v) return head.next;
  Node p = head;
  while (p.next != null && p.next.value != v) p = p.next;
  if (p.next != null) p.next = p.next.next;
  return head;
}`,
  },
  notes: {
    definition: "Removes the first node whose value equals a target.",
    working: "Walk with a predecessor pointer; when its next matches, unlink by re-pointing predecessor.next.",
    advantages: ["No shifting like arrays"],
    disadvantages: ["Linear scan required"],
    applications: ["LRU eviction", "Adjacency list edge removal"],
    mistakes: ["Losing the head when deleting the first node", "Dereferencing null next"],
    interview: ["Delete a node given only that node (not the head).", "Delete all duplicates."],
  },
};

// ─── Reverse ──────────────────────────────────────────────────────────────
function runReverse(input: unknown): AlgoStep[] {
  const { list } = input as { list: LLNode[] };
  const steps: AlgoStep[] = [];
  const arr = clone(list);
  steps.push({ event: { type: "step", note: "start" }, explanation: `Reverse the linked list in place.`, line: 1, vars: { list: clone(arr) } });
  let prev: string | null = null;
  let cur = 0;
  const links = new Map<string, string | null>();
  arr.forEach((n, i) => links.set(n.id, arr[i + 1]?.id ?? null));
  while (cur < arr.length) {
    const node = arr[cur];
    steps.push({ event: { type: "ll-highlight", ids: [node.id] }, explanation: `Point ${node.id}.next to ${prev ?? "NULL"}.`, line: 3, vars: { list: clone(arr), pointers: { cur: node.id, prev: prev ?? "" } } });
    links.set(node.id, prev);
    prev = node.id;
    cur++;
  }
  // Rebuild list from links starting at last node.
  const reversed: LLNode[] = [];
  let head: string | null = arr[arr.length - 1]?.id ?? null;
  const byId = new Map(arr.map((n) => [n.id, n]));
  while (head) { reversed.push(byId.get(head)!); head = links.get(head) ?? null; }
  steps.push({ event: { type: "step", note: "done" }, explanation: `Reversed.`, line: 5, vars: { list: reversed.map((n) => ({ ...n })) } });
  steps.push({ event: { type: "return", value: reversed.map((n) => n.value) }, explanation: `Return new head.`, line: 6 });
  return steps;
}

export const llReverse: AlgorithmModule = {
  slug: "ll-reverse", name: "Linked List — Reverse", category: "Linked List",
  tagline: "Flip every next pointer in one pass.", visualizer: "linked-list",
  defaultInput: "1, 2, 3, 4, 5", parseInput: (raw) => parseList(raw), run: runReverse,
  complexity: { best: "O(n)", average: "O(n)", worst: "O(n)", space: "O(1)", auxiliary: "O(1)", why: "Single pass with three pointers (prev, cur, next)." },
  code: {
    javascript: `function reverse(head) {
  let prev = null, cur = head;
  while (cur) {
    const next = cur.next;
    cur.next = prev;
    prev = cur; cur = next;
  }
  return prev;
}`,
    python: `def reverse(head):
    prev, cur = None, head
    while cur:
        nxt = cur.next
        cur.next = prev
        prev, cur = cur, nxt
    return prev`,
    cpp: `Node* reverse(Node* head) {
  Node *prev = nullptr, *cur = head;
  while (cur) { Node* n = cur->next; cur->next = prev; prev = cur; cur = n; }
  return prev;
}`,
    java: `Node reverse(Node head) {
  Node prev = null, cur = head;
  while (cur != null) { Node n = cur.next; cur.next = prev; prev = cur; cur = n; }
  return prev;
}`,
  },
  notes: {
    definition: "Reverses a singly linked list so the last node becomes the head.",
    working: "Iterate with three pointers: cache next, flip cur.next to prev, advance prev and cur.",
    advantages: ["In-place", "Single pass"],
    disadvantages: ["Recursive version uses O(n) stack"],
    applications: ["Palindrome check", "K-group reversal", "Reordering lists"],
    mistakes: ["Losing next pointer before flipping", "Returning cur instead of prev"],
    interview: ["Reverse in groups of k.", "Reverse between positions m and n."],
  },
};

// ─── Detect cycle (Floyd) ─────────────────────────────────────────────────
function runCycle(input: unknown): AlgoStep[] {
  // Input list is linear; extra = cycle target index (or -1)
  const { list, extra } = input as { list: LLNode[]; extra?: number };
  const cycleAt = extra ?? -1;
  const steps: AlgoStep[] = [];
  const n = list.length;
  // Emulate next-pointer via index array.
  const nextOf = (i: number) => (i === n - 1 ? cycleAt : i + 1);
  steps.push({ event: { type: "step", note: "start" }, explanation: `Floyd's tortoise & hare. Cycle attaches tail to index ${cycleAt}.`, line: 1, vars: { list: clone(list), cycleAt } });
  let slow = 0, fast = 0, iter = 0;
  while (fast !== -1 && nextOf(fast) !== -1 && iter < n * 4) {
    slow = nextOf(slow);
    fast = nextOf(nextOf(fast));
    iter++;
    steps.push({
      event: { type: "ll-highlight", ids: [list[slow]?.id ?? "", list[fast]?.id ?? ""].filter(Boolean) },
      explanation: `slow=${list[slow]?.value ?? "NULL"}, fast=${list[fast]?.value ?? "NULL"}.`,
      line: 4,
      vars: { list: clone(list), pointers: { slow: list[slow]?.id ?? "", fast: list[fast]?.id ?? "" } },
    });
    if (slow === fast) {
      steps.push({ event: { type: "found", index: slow }, explanation: `Pointers met — cycle detected.`, line: 5, vars: { list: clone(list) } });
      steps.push({ event: { type: "return", value: true }, explanation: `Return true.`, line: 6 });
      return steps;
    }
  }
  steps.push({ event: { type: "not-found" }, explanation: `fast reached NULL — no cycle.`, line: 7, vars: { list: clone(list) } });
  steps.push({ event: { type: "return", value: false }, explanation: `Return false.`, line: 8 });
  return steps;
}

export const llCycle: AlgorithmModule = {
  slug: "ll-cycle", name: "Linked List — Detect Cycle", category: "Linked List",
  tagline: "Floyd's tortoise & hare in O(n) time, O(1) space.", visualizer: "linked-list",
  defaultInput: "1, 2, 3, 4, 5 | 2",
  parseInput: (raw) => parseList(raw), run: runCycle,
  complexity: { best: "O(1)", average: "O(n)", worst: "O(n)", space: "O(1)", auxiliary: "O(1)", why: "Fast pointer laps slow within one traversal of the cycle length." },
  code: {
    javascript: `function hasCycle(head) {
  let s = head, f = head;
  while (f && f.next) {
    s = s.next; f = f.next.next;
    if (s === f) return true;
  }
  return false;
}`,
    python: `def has_cycle(head):
    s = f = head
    while f and f.next:
        s = s.next; f = f.next.next
        if s is f: return True
    return False`,
    cpp: `bool hasCycle(Node* head) {
  Node *s = head, *f = head;
  while (f && f->next) { s = s->next; f = f->next->next; if (s == f) return true; }
  return false;
}`,
    java: `boolean hasCycle(Node head) {
  Node s = head, f = head;
  while (f != null && f.next != null) { s = s.next; f = f.next.next; if (s == f) return true; }
  return false;
}`,
  },
  notes: {
    definition: "Detects whether a linked list contains a cycle using two pointers moving at different speeds.",
    working: "Slow advances by 1, fast by 2. If a cycle exists, fast eventually laps slow inside the loop.",
    advantages: ["O(1) memory", "Elegant and short"],
    disadvantages: ["Doesn't itself locate cycle start (needs a second phase)"],
    applications: ["Deadlock detection", "Sequence period finding", "Rho algorithm for factoring"],
    mistakes: ["Comparing values instead of node identity", "Starting fast at head.next instead of head"],
    interview: ["Find cycle start.", "Find cycle length.", "Why does Floyd's algorithm work?"],
  },
};

// ─── Middle node ──────────────────────────────────────────────────────────
function runMiddle(input: unknown): AlgoStep[] {
  const { list } = input as { list: LLNode[] };
  const steps: AlgoStep[] = [];
  let slow = 0, fast = 0;
  steps.push({ event: { type: "step", note: "start" }, explanation: `Slow/fast pointer to find middle.`, line: 1, vars: { list: clone(list) } });
  while (fast + 1 < list.length) {
    slow++; fast += 2;
    steps.push({
      event: { type: "ll-highlight", ids: [list[slow]?.id, list[Math.min(fast, list.length - 1)]?.id].filter(Boolean) as string[] },
      explanation: `slow at ${list[slow].value}, fast at ${list[Math.min(fast, list.length - 1)].value}.`,
      line: 3,
      vars: { list: clone(list), pointers: { slow: list[slow].id, fast: list[Math.min(fast, list.length - 1)].id } },
    });
  }
  steps.push({ event: { type: "found", index: slow }, explanation: `Middle is ${list[slow].value}.`, line: 5, vars: { list: clone(list), pointers: { middle: list[slow].id } } });
  steps.push({ event: { type: "return", value: list[slow].value }, explanation: `Return middle node.`, line: 6 });
  return steps;
}

export const llMiddle: AlgorithmModule = {
  slug: "ll-middle", name: "Linked List — Middle Node", category: "Linked List",
  tagline: "Fast/slow pointers in a single pass.", visualizer: "linked-list",
  defaultInput: "1, 2, 3, 4, 5, 6",
  parseInput: (raw) => parseList(raw), run: runMiddle,
  complexity: { best: "O(n)", average: "O(n)", worst: "O(n)", space: "O(1)", auxiliary: "O(1)", why: "One traversal with fast at 2× speed." },
  code: {
    javascript: `function middle(head) {
  let s = head, f = head;
  while (f && f.next) { s = s.next; f = f.next.next; }
  return s;
}`,
    python: `def middle(head):
    s = f = head
    while f and f.next:
        s = s.next; f = f.next.next
    return s`,
    cpp: `Node* middle(Node* head) {
  Node *s = head, *f = head;
  while (f && f->next) { s = s->next; f = f->next->next; }
  return s;
}`,
    java: `Node middle(Node head) {
  Node s = head, f = head;
  while (f != null && f.next != null) { s = s.next; f = f.next.next; }
  return s;
}`,
  },
  notes: {
    definition: "Returns the middle node of a singly linked list; on even length, returns the second middle.",
    working: "Two pointers; when fast reaches the end, slow is at the midpoint.",
    advantages: ["Single pass", "O(1) memory"],
    disadvantages: ["Definition of 'middle' varies for even n"],
    applications: ["Palindrome check", "Splitting list halves for merge sort"],
    mistakes: ["Off-by-one for even-length lists", "Starting fast one step ahead accidentally"],
    interview: ["Palindrome linked list.", "Reorder list."],
  },
};

// ─── Merge two sorted lists ───────────────────────────────────────────────
function runMergeLists(input: unknown): AlgoStep[] {
  const { list, extra } = input as { list: LLNode[]; extra?: LLNode[] };
  // Reuse parseInput: raw is "a1,a2,... | b1,b2,..." — encode list B via extra parse hack.
  const listA = clone(list);
  const listB = clone(extra ?? []);
  const steps: AlgoStep[] = [];
  const merged: LLNode[] = [];
  let i = 0, j = 0;
  steps.push({ event: { type: "step", note: "start" }, explanation: `Merge two sorted lists.`, line: 1, vars: { list: [...listA, ...listB], pointers: { i: listA[0]?.id ?? "", j: listB[0]?.id ?? "" } } });
  while (i < listA.length && j < listB.length) {
    steps.push({
      event: { type: "ll-highlight", ids: [listA[i].id, listB[j].id] },
      explanation: `Compare ${listA[i].value} vs ${listB[j].value}.`,
      line: 4,
      vars: { list: [...merged, ...listA.slice(i), ...listB.slice(j)], pointers: { a: listA[i].id, b: listB[j].id } },
    });
    if (listA[i].value <= listB[j].value) merged.push({ ...listA[i++], id: "m" + merged.length });
    else merged.push({ ...listB[j++], id: "m" + merged.length });
  }
  while (i < listA.length) merged.push({ ...listA[i++], id: "m" + merged.length });
  while (j < listB.length) merged.push({ ...listB[j++], id: "m" + merged.length });
  steps.push({ event: { type: "step", note: "done" }, explanation: `Merged list.`, line: 6, vars: { list: merged } });
  steps.push({ event: { type: "return", value: merged.map((n) => n.value) }, explanation: `Return merged head.`, line: 7 });
  return steps;
}

export const llMerge: AlgorithmModule = {
  slug: "ll-merge", name: "Linked List — Merge Sorted", category: "Linked List",
  tagline: "Merge two sorted linked lists in linear time.", visualizer: "linked-list",
  defaultInput: "1, 3, 5, 7 | 2, 4, 6, 8",
  parseInput: (raw): { list: LLNode[]; extra?: LLNode[] } => {
    const [l, r] = raw.split("|");
    const list = (l ?? "").split(/[\s,]+/).filter(Boolean).map(Number).filter(Number.isFinite).map((v, i) => ({ id: "a" + i, value: v }));
    const extra = (r ?? "").split(/[\s,]+/).filter(Boolean).map(Number).filter(Number.isFinite).map((v, i) => ({ id: "b" + i, value: v }));
    return { list, extra };
  },
  run: runMergeLists,
  complexity: { best: "O(n + m)", average: "O(n + m)", worst: "O(n + m)", space: "O(1)", auxiliary: "O(1) iterative", why: "Each node from each list is visited once." },
  code: {
    javascript: `function merge(a, b) {
  const dummy = { value: 0, next: null }; let t = dummy;
  while (a && b) {
    if (a.value <= b.value) { t.next = a; a = a.next; }
    else { t.next = b; b = b.next; }
    t = t.next;
  }
  t.next = a ?? b;
  return dummy.next;
}`,
    python: `def merge(a, b):
    dummy = Node(0); t = dummy
    while a and b:
        if a.value <= b.value: t.next = a; a = a.next
        else: t.next = b; b = b.next
        t = t.next
    t.next = a or b
    return dummy.next`,
    cpp: `Node* merge(Node* a, Node* b) {
  Node dummy(0); Node* t = &dummy;
  while (a && b) {
    if (a->value <= b->value) { t->next = a; a = a->next; }
    else { t->next = b; b = b->next; }
    t = t->next;
  }
  t->next = a ? a : b;
  return dummy.next;
}`,
    java: `Node merge(Node a, Node b) {
  Node dummy = new Node(0), t = dummy;
  while (a != null && b != null) {
    if (a.value <= b.value) { t.next = a; a = a.next; }
    else { t.next = b; b = b.next; }
    t = t.next;
  }
  t.next = a != null ? a : b;
  return dummy.next;
}`,
  },
  notes: {
    definition: "Merges two sorted linked lists into one sorted list by splicing nodes.",
    working: "Use a dummy head. Repeatedly append the smaller front node from either list. Append the remainder.",
    advantages: ["No extra allocations", "Stable"],
    disadvantages: ["Requires inputs already sorted"],
    applications: ["Merge step of merge sort on lists", "Combining ordered streams"],
    mistakes: ["Forgetting to attach the tail remainder", "Losing the head without a dummy"],
    interview: ["Merge k sorted lists.", "Merge sort on a linked list."],
  },
};