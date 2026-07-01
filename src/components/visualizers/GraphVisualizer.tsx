import { motion } from "framer-motion";
import { useMemo } from "react";
import type { AlgoStep } from "@/lib/algorithms/types";
import type { GraphInput } from "@/lib/algorithms/bfs";

interface Props {
  steps: AlgoStep[];
  index: number;
  input: GraphInput;
}

/** Deterministic circular layout for a small graph. */
function layout(nodes: string[]) {
  const pos = new Map<string, { x: number; y: number }>();
  const R = 140;
  nodes.forEach((n, i) => {
    const a = (i / nodes.length) * Math.PI * 2 - Math.PI / 2;
    pos.set(n, { x: 200 + Math.cos(a) * R, y: 180 + Math.sin(a) * R });
  });
  return pos;
}

export function GraphVisualizer({ steps, index, input }: Props) {
  const pos = useMemo(() => layout(input.nodes), [input.nodes]);

  const { visited, queue, current, edgesActive } = useMemo(() => {
    const visited = new Set<string>();
    let queue: string[] = [];
    let current: string | null = null;
    const edgesActive = new Set<string>();
    for (let k = 0; k <= index; k++) {
      const s = steps[k];
      const e = s.event;
      if (e.type === "enqueue") visited.add(e.node);
      if (e.type === "visit-node") current = e.node;
      if (e.type === "traverse-edge") edgesActive.add(`${e.from}-${e.to}`);
      if (s.vars?.queue) queue = s.vars.queue as string[];
    }
    return { visited, queue, current, edgesActive };
  }, [steps, index]);

  return (
    <div className="flex h-full flex-col">
      <div className="relative flex-1">
        <svg viewBox="0 0 400 360" className="h-full w-full">
          {input.edges.map(([a, b], i) => {
            const pa = pos.get(a)!;
            const pb = pos.get(b)!;
            const active =
              edgesActive.has(`${a}-${b}`) || edgesActive.has(`${b}-${a}`);
            return (
              <line
                key={i}
                x1={pa.x}
                y1={pa.y}
                x2={pb.x}
                y2={pb.y}
                stroke={active ? "var(--color-neon-purple)" : "oklch(1 0 0 / 0.15)"}
                strokeWidth={active ? 2.5 : 1.5}
                style={{
                  filter: active ? "drop-shadow(0 0 6px var(--color-neon-purple))" : undefined,
                  transition: "stroke 200ms, stroke-width 200ms",
                }}
              />
            );
          })}
          {input.nodes.map((n) => {
            const p = pos.get(n)!;
            const isCurrent = current === n;
            const isVisited = visited.has(n);
            const fill = isCurrent
              ? "var(--color-neon-purple)"
              : isVisited
                ? "var(--color-neon-blue)"
                : "oklch(0.25 0.03 265)";
            return (
              <motion.g
                key={n}
                initial={false}
                animate={{ scale: isCurrent ? 1.15 : 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                style={{ transformOrigin: `${p.x}px ${p.y}px`, transformBox: "fill-box" }}
              >
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={22}
                  fill={fill}
                  stroke="white"
                  strokeOpacity={0.15}
                  style={{
                    filter: isCurrent
                      ? "drop-shadow(0 0 14px var(--color-neon-purple))"
                      : isVisited
                        ? "drop-shadow(0 0 8px var(--color-neon-blue))"
                        : undefined,
                    transition: "fill 200ms",
                  }}
                />
                <text
                  x={p.x}
                  y={p.y + 4}
                  textAnchor="middle"
                  fontSize="13"
                  fontFamily="var(--font-mono)"
                  fill="white"
                  fontWeight={600}
                >
                  {n}
                </text>
              </motion.g>
            );
          })}
        </svg>
      </div>
      <div className="mt-2 rounded-lg bg-white/5 p-3 text-xs">
        <span className="text-muted-foreground">Queue: </span>
        <span className="font-mono">[{queue.join(", ")}]</span>
      </div>
    </div>
  );
}