import { motion, AnimatePresence } from "framer-motion";
import type { AlgoStep } from "@/lib/algorithms/types";

interface Props { steps: AlgoStep[]; index: number }

export function StackVisualizer({ steps, index }: Props) {
  const cur = steps[index];
  const stack = (cur?.vars?.stack as unknown[] | undefined);
  const queue = (cur?.vars?.queue as unknown[] | undefined);
  const front = (cur?.vars?.front as unknown[] | undefined);
  const back = (cur?.vars?.back as unknown[] | undefined);

  if (stack !== undefined) {
    return (
      <div className="flex h-full items-end justify-center gap-4">
        <div className="flex flex-col-reverse gap-1">
          <AnimatePresence>
            {stack.map((v, i) => (
              <motion.div key={i + "-" + String(v)}
                initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
                className="grid h-10 w-24 place-items-center rounded-md bg-white/5 font-mono text-sm"
                style={{ boxShadow: i === stack.length - 1 ? "0 0 16px var(--color-neon-blue)" : undefined,
                         background: i === stack.length - 1 ? "oklch(0.72 0.16 265 / 0.3)" : undefined }}>
                {String(v)}
              </motion.div>
            ))}
          </AnimatePresence>
          <div className="mt-1 text-center text-[10px] uppercase tracking-wider text-muted-foreground">Stack (bottom → top)</div>
        </div>
      </div>
    );
  }
  const arr = queue ?? front ?? back;
  const label = queue ? "Queue (front → back)" : front ? "Front" : "Back";
  if (arr !== undefined) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2">
        <div className="flex gap-1">
          <AnimatePresence>
            {arr.map((v, i) => (
              <motion.div key={i + "-" + String(v)}
                initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }}
                className="grid h-12 w-16 place-items-center rounded-md bg-white/5 font-mono text-sm"
                style={{ boxShadow: i === 0 ? "0 0 16px var(--color-neon-purple)" : undefined,
                         background: i === 0 ? "oklch(0.55 0.2 305 / 0.3)" : undefined }}>
                {String(v)}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      </div>
    );
  }
  return <div className="grid h-full place-items-center text-sm text-muted-foreground">Empty</div>;
}