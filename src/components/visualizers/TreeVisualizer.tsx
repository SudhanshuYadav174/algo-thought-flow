import { motion } from "framer-motion";
import { useMemo } from "react";
import type { AlgoStep, TreeNodeV } from "@/lib/algorithms/types";

interface Props { steps: AlgoStep[]; index: number }
interface Positioned { id: string; value: string | number; x: number; y: number; parentX?: number; parentY?: number }

function layout(root: TreeNodeV | null | undefined): { nodes: Positioned[]; w: number; h: number } {
  if (!root) return { nodes: [], w: 400, h: 300 };
  // Compute depth and in-order index positions.
  const nodes: Positioned[] = [];
  let counter = 0;
  const xOf = new Map<string, number>();
  const yOf = new Map<string, number>();
  const HGAP = 55;
  const VGAP = 70;
  function inorder(n: TreeNodeV | null | undefined, depth: number) {
    if (!n) return;
    inorder(n.left, depth + 1);
    xOf.set(n.id, counter++ * HGAP + 30);
    yOf.set(n.id, 30 + depth * VGAP);
    inorder(n.right, depth + 1);
  }
  inorder(root, 0);
  function push(n: TreeNodeV | null | undefined, parent?: TreeNodeV | null) {
    if (!n) return;
    nodes.push({
      id: n.id, value: n.value,
      x: xOf.get(n.id)!, y: yOf.get(n.id)!,
      parentX: parent ? xOf.get(parent.id) : undefined,
      parentY: parent ? yOf.get(parent.id) : undefined,
    });
    push(n.left, n); push(n.right, n);
  }
  push(root);
  const w = Math.max(400, counter * HGAP + 60);
  const h = Math.max(300, Math.max(...nodes.map((n) => n.y)) + 40);
  return { nodes, w, h };
}

export function TreeVisualizer({ steps, index }: Props) {
  const cur = steps[index];
  const tree = (cur?.vars?.tree as TreeNodeV | null | undefined) ?? null;
  const { nodes, w, h } = useMemo(() => layout(tree), [tree]);
  const highlight = useMemo(() => {
    const s = new Set<string>();
    if (!cur) return s;
    const e = cur.event;
    if (e.type === "tree-visit") s.add(e.id);
    if (e.type === "tree-highlight") e.ids.forEach((i) => s.add(i));
    const extra = (cur.vars?.highlight as string[] | undefined) ?? [];
    extra.forEach((i) => s.add(i));
    return s;
  }, [cur]);
  const visited = useMemo(() => {
    const s = new Set<string>();
    for (let k = 0; k <= index; k++) {
      const ev = steps[k]?.event;
      if (ev?.type === "tree-visit") s.add(ev.id);
    }
    return s;
  }, [steps, index]);

  if (!nodes.length) {
    return <div className="grid h-full place-items-center text-sm text-muted-foreground">Empty tree</div>;
  }
  return (
    <div className="h-full w-full overflow-auto">
      <svg viewBox={`0 0 ${w} ${h}`} className="h-full w-full" preserveAspectRatio="xMidYMid meet">
        {nodes.map((n) => n.parentX !== undefined ? (
          <line key={"e-" + n.id} x1={n.parentX} y1={n.parentY} x2={n.x} y2={n.y}
            stroke="oklch(1 0 0 / 0.2)" strokeWidth={1.5} />
        ) : null)}
        {nodes.map((n) => {
          const hot = highlight.has(n.id);
          const seen = visited.has(n.id);
          const fill = hot ? "var(--color-neon-purple)"
            : seen ? "var(--color-neon-blue)"
            : "oklch(0.28 0.03 265)";
          return (
            <motion.g key={n.id} initial={false} animate={{ scale: hot ? 1.12 : 1 }}
              style={{ transformOrigin: `${n.x}px ${n.y}px`, transformBox: "fill-box" }}>
              <circle cx={n.x} cy={n.y} r={18} fill={fill} stroke="white" strokeOpacity={0.15}
                style={{ filter: hot ? "drop-shadow(0 0 12px var(--color-neon-purple))" : undefined, transition: "fill 200ms" }} />
              <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize="12" fontFamily="var(--font-mono)" fill="white" fontWeight={600}>
                {n.value}
              </text>
            </motion.g>
          );
        })}
      </svg>
    </div>
  );
}