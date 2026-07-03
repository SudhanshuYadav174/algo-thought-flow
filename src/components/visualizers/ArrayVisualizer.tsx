import { motion } from "framer-motion";
import { useMemo } from "react";
import type { AlgoStep } from "@/lib/algorithms/types";

interface Props {
  steps: AlgoStep[];
  index: number;
  fallbackArr?: number[];
}

export function ArrayVisualizer({ steps, index, fallbackArr }: Props) {
  const current = steps[index];
  // Prefer arr from current step; walk back to the most recent step that has it;
  // finally fall back to the parsed input array.
  let arr = (current?.vars?.arr as number[] | undefined);
  if (!arr) {
    for (let k = index - 1; k >= 0; k--) {
      const v = steps[k]?.vars?.arr as number[] | undefined;
      if (v) { arr = v; break; }
    }
  }
  if (!arr) arr = fallbackArr ?? [];

  // Aggregate state up to current step.
  const { sorted, pointers, found } = useMemo(() => {
    const sorted = new Set<number>();
    const pointers = new Map<string, number>();
    let found: number | null = null;
    for (let k = 0; k <= index; k++) {
      const e = steps[k].event;
      if (e.type === "mark-sorted") sorted.add(e.index);
      if (e.type === "pointer") pointers.set(e.name, e.index);
      if (e.type === "found") found = e.index;
    }
    return { sorted, pointers, found };
  }, [steps, index]);

  const compare = current?.event.type === "compare" ? current.event.indices : [];
  const swap = current?.event.type === "swap" ? [current.event.i, current.event.j] : [];
  const max = Math.max(...arr, 1);

  if (!arr.length) {
    return (
      <div className="grid h-full place-items-center text-sm text-muted-foreground">
        No array to display.
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="relative flex-1">
        <div className="flex h-full items-end justify-center gap-2 md:gap-3">
          {arr.map((v, i) => {
            const isSwap = swap.includes(i);
            const isCmp = compare.includes(i);
            const isSorted = sorted.has(i);
            const isFound = found === i;
            const color = isFound
              ? "var(--color-success)"
              : isSorted
                ? "var(--color-success)"
                : isSwap
                  ? "var(--color-neon-purple)"
                  : isCmp
                    ? "var(--color-neon-blue)"
                    : "oklch(0.35 0.03 265)";
            return (
              <motion.div
                key={i}
                layout
                transition={{ type: "spring", stiffness: 240, damping: 22 }}
                className="relative flex w-10 flex-col items-center gap-1 md:w-14"
              >
                {/* Pointer labels */}
                <div className="absolute -top-8 flex flex-col items-center gap-0.5 text-[10px] font-medium">
                  {[...pointers.entries()]
                    .filter(([, idx]) => idx === i)
                    .map(([name]) => (
                      <span
                        key={name}
                        className="rounded bg-white/10 px-1.5 py-0.5 font-mono"
                        style={{ color: "var(--color-neon-blue)" }}
                      >
                        {name}▼
                      </span>
                    ))}
                </div>
                <div
                  className="w-full rounded-md"
                  style={{
                    height: `${(v / max) * 100}%`,
                    minHeight: 8,
                    background: color,
                    boxShadow: isSwap || isCmp || isFound ? `0 0 24px ${color}` : undefined,
                    transition: "background 200ms, box-shadow 200ms, height 300ms",
                  }}
                />
                <span className="font-mono text-xs text-muted-foreground">{v}</span>
                <span className="font-mono text-[10px] text-muted-foreground/60">[{i}]</span>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}