import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { bubbleSort } from "@/lib/algorithms/bubble-sort";
import type { AlgoStep } from "@/lib/algorithms/types";

/** Auto-playing bubble-sort preview shown on the landing hero. */
export function LiveArrayPreview() {
  const [steps] = useState<AlgoStep[]>(() =>
    bubbleSort.run([7, 3, 9, 1, 6, 4, 8, 2]),
  );
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIdx((i) => (i + 1) % steps.length);
    }, 550);
    return () => clearInterval(id);
  }, [steps.length]);

  const step = steps[idx];
  const arr = (step.vars?.arr as number[]) ?? [];
  const compare = step.event.type === "compare" ? (step.event.indices ?? []) : [];
  const swap = step.event.type === "swap" ? [step.event.i, step.event.j] : [];
  const sorted = new Set<number>();
  for (let k = 0; k <= idx; k++) {
    const e = steps[k].event;
    if (e.type === "mark-sorted") sorted.add(e.index);
  }
  const max = Math.max(...arr, 1);

  return (
    <div className="relative rounded-3xl glass-strong p-6 md:p-8" style={{ boxShadow: "var(--shadow-elevated)" }}>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span className="font-mono">bubble_sort.run()</span>
        <span className="rounded-full bg-white/5 px-2 py-0.5">step {idx + 1} / {steps.length}</span>
      </div>
      <div className="mt-6 flex h-56 items-end justify-center gap-2">
        {arr.map((v, i) => {
          const isSwap = swap.includes(i);
          const isCmp = compare.includes(i);
          const isSorted = sorted.has(i);
          const color = isSorted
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
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
              className="flex w-8 flex-col items-center gap-1 md:w-10"
            >
              <div
                className="w-full rounded-md"
                style={{
                  height: `${(v / max) * 100}%`,
                  background: color,
                  boxShadow: isSwap || isCmp ? `0 0 20px ${color}` : undefined,
                  transition: "background 200ms, box-shadow 200ms, height 300ms",
                }}
              />
              <span className="font-mono text-[10px] text-muted-foreground">{v}</span>
            </motion.div>
          );
        })}
      </div>
      <div className="mt-4 rounded-xl bg-white/5 p-3 text-sm text-muted-foreground">
        {step.explanation}
      </div>
    </div>
  );
}