import { AnimatePresence, motion } from "framer-motion";
import type { AlgoStep } from "@/lib/algorithms/types";

interface Props {
  step: AlgoStep | undefined;
  index: number;
}

export function DryRunPanel({ step, index }: Props) {
  if (!step) return null;
  const vars = step.vars ?? {};
  return (
    <div className="flex h-full flex-col gap-3">
      <div className="rounded-2xl glass p-4">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="font-mono">Step {index + 1}</span>
          <span
            className="rounded-full px-2 py-0.5 font-mono uppercase"
            style={{ background: "oklch(0.72 0.16 265 / 0.2)", color: "var(--color-neon-blue)" }}
          >
            {step.event.type}
          </span>
        </div>
        <AnimatePresence mode="wait">
          <motion.p
            key={index}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="mt-3 text-sm leading-relaxed"
          >
            {step.explanation}
          </motion.p>
        </AnimatePresence>
      </div>

      <div className="flex-1 overflow-auto rounded-2xl glass p-4">
        <div className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">Variables</div>
        {Object.keys(vars).length === 0 ? (
          <div className="text-sm text-muted-foreground/70">No variables at this step.</div>
        ) : (
          <div className="space-y-2">
            {Object.entries(vars).map(([k, v]) => (
              <div key={k} className="flex items-start gap-3 rounded-lg bg-white/5 p-2">
                <span className="font-mono text-xs text-[color:var(--color-neon-blue)]">{k}</span>
                <span className="flex-1 truncate font-mono text-xs text-muted-foreground">
                  {formatValue(v)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function formatValue(v: unknown): string {
  if (Array.isArray(v)) return "[" + v.map((x) => formatValue(x)).join(", ") + "]";
  if (v === null) return "null";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}