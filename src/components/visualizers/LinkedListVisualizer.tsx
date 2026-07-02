import { motion } from "framer-motion";
import { useMemo } from "react";
import type { AlgoStep, LLNode } from "@/lib/algorithms/types";

interface Props { steps: AlgoStep[]; index: number }

export function LinkedListVisualizer({ steps, index }: Props) {
  const cur = steps[index];
  const list = (cur?.vars?.list as LLNode[] | undefined) ?? [];
  const pointers = (cur?.vars?.pointers as Record<string, string> | undefined) ?? {};
  const highlight = useMemo(() => {
    if (!cur) return new Set<string>();
    const e = cur.event;
    const ids = new Set<string>();
    if (e.type === "ll-highlight") e.ids.forEach((i) => ids.add(i));
    if (e.type === "ll-insert" || e.type === "ll-delete") ids.add(e.id);
    if (e.type === "ll-link") { ids.add(e.from); if (e.to) ids.add(e.to); }
    return ids;
  }, [cur]);

  if (!list.length) {
    return <div className="grid h-full place-items-center text-sm text-muted-foreground">Empty list</div>;
  }

  const ptrByNode = new Map<string, string[]>();
  Object.entries(pointers).forEach(([name, id]) => {
    if (!ptrByNode.has(id)) ptrByNode.set(id, []);
    ptrByNode.get(id)!.push(name);
  });

  return (
    <div className="flex h-full items-center overflow-auto">
      <div className="mx-auto flex items-center gap-2">
        {list.map((n, i) => {
          const hot = highlight.has(n.id);
          const names = ptrByNode.get(n.id) ?? [];
          return (
            <div key={n.id} className="flex items-center gap-2">
              <motion.div
                layout
                transition={{ type: "spring", stiffness: 240, damping: 22 }}
                className="relative flex flex-col items-center"
              >
                <div className="absolute -top-8 flex flex-col items-center gap-0.5">
                  {names.map((nm) => (
                    <span key={nm} className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px]"
                      style={{ color: "var(--color-neon-blue)" }}>{nm}▼</span>
                  ))}
                </div>
                <div
                  className="grid h-14 w-16 place-items-center rounded-lg font-mono text-sm font-semibold text-white"
                  style={{
                    background: hot ? "var(--color-neon-purple)" : "oklch(0.3 0.03 265)",
                    boxShadow: hot ? "0 0 24px var(--color-neon-purple)" : undefined,
                    transition: "background 200ms, box-shadow 200ms",
                  }}
                >
                  {n.value}
                </div>
                <span className="mt-1 font-mono text-[10px] text-muted-foreground/60">{n.id}</span>
              </motion.div>
              {i < list.length - 1 && (
                <span className="text-lg text-muted-foreground">→</span>
              )}
            </div>
          );
        })}
        <span className="ml-2 rounded bg-white/5 px-2 py-1 font-mono text-xs text-muted-foreground">NULL</span>
      </div>
    </div>
  );
}