import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, BookOpen, RefreshCw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { algorithmsBySlug } from "@/lib/algorithms/registry";
import type { AlgorithmModule } from "@/lib/algorithms/types";
import { usePlayer } from "@/store/playerStore";
import { ArrayVisualizer } from "@/components/visualizers/ArrayVisualizer";
import { GraphVisualizer } from "@/components/visualizers/GraphVisualizer";
import { LinkedListVisualizer } from "@/components/visualizers/LinkedListVisualizer";
import { TreeVisualizer } from "@/components/visualizers/TreeVisualizer";
import { StackVisualizer } from "@/components/visualizers/StackVisualizer";
import type { GraphInput } from "@/lib/algorithms/bfs";
import { Controls } from "@/components/algorithm/Controls";
import { CodePanel } from "@/components/algorithm/CodePanel";
import { DryRunPanel } from "@/components/algorithm/DryRunPanel";

export const Route = createFileRoute("/algorithm/$slug")({
  loader: ({ params }) => {
    if (!algorithmsBySlug[params.slug]) throw notFound();
    return { slug: params.slug };
  },
  head: ({ params }) => {
    const algo = algorithmsBySlug[params.slug];
    const name = algo?.name ?? "Algorithm";
    const desc = algo?.tagline ?? "Interactive DSA visualization.";
    return {
      meta: [
        { title: `${name} â€” AlgoVision` },
        { name: "description", content: desc },
        { property: "og:title", content: `${name} â€” AlgoVision` },
        { property: "og:description", content: desc },
      ],
    };
  },
  component: AlgorithmPage,
});

function AlgorithmPage() {
  const { slug } = Route.useParams();
  const algo = algorithmsBySlug[slug] as AlgorithmModule;
  if (!algo) return null;
  const [rawInput, setRawInput] = useState(algo.defaultInput);
  const [inputError, setInputError] = useState<string | null>(null);
  const [parsedInput, setParsedInput] = useState<unknown>(() => algo.parseInput(algo.defaultInput));

  const steps = useMemo(() => {
    try {
      return algo.run(parsedInput);
    } catch (e) {
      console.error(e);
      return [];
    }
  }, [algo, parsedInput]);

  const setSteps = usePlayer((s) => s.setSteps);
  const index = usePlayer((s) => s.index);
  const playing = usePlayer((s) => s.playing);
  const speed = usePlayer((s) => s.speed);
  const next = usePlayer((s) => s.next);

  useEffect(() => {
    setSteps(steps);
  }, [steps, setSteps]);

  // Playback loop.
  useEffect(() => {
    if (!playing) return;
    const delay = 700 / speed;
    const id = setInterval(() => {
      const { index: i, steps: s, pause } = usePlayer.getState();
      if (i >= s.length - 1) pause();
      else next();
    }, delay);
    return () => clearInterval(id);
  }, [playing, speed, next]);

  const applyInput = () => {
    try {
      const parsed = algo.parseInput(rawInput);
      setParsedInput(parsed);
      setInputError(null);
    } catch (e) {
      setInputError(e instanceof Error ? e.message : "Invalid input");
    }
  };

  const step = steps[index];

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-8">
      <Link
        to="/algorithms"
        className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to library
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-6 flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {algo.category}
          </div>
          <h1 className="mt-1 text-3xl font-semibold md:text-4xl">
            {algo.name}
          </h1>
          <p className="mt-1 max-w-2xl text-muted-foreground">{algo.tagline}</p>
        </div>
        <Link
          to="/theory/$slug"
          params={{ slug: algo.slug }}
          className="inline-flex items-center gap-2 rounded-lg glass px-3 py-2 text-sm font-medium hover:bg-white/10"
        >
          <BookOpen className="h-4 w-4" /> Read theory
        </Link>
      </motion.div>

      {/* Input */}
      <div className="mb-4 rounded-2xl glass p-3">
        <div className="flex flex-wrap items-center gap-2">
          <label className="ml-1 text-xs uppercase tracking-wider text-muted-foreground">
            Input
          </label>
          <input
            className="flex-1 rounded-lg bg-white/5 px-3 py-2 font-mono text-sm outline-none focus:ring-1 focus:ring-[color:var(--color-neon-blue)]"
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") applyInput();
            }}
          />
          <button
            onClick={applyInput}
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-white"
            style={{ background: "var(--gradient-primary)" }}
          >
            <RefreshCw className="h-4 w-4" />
            Run
          </button>
        </div>
        {inputError && (
          <div className="mt-2 text-xs text-[color:var(--color-destructive)]">{inputError}</div>
        )}
      </div>

      {/* Main 3-column layout */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="h-[300px] rounded-2xl glass p-3 sm:p-5 md:h-[500px]">
            {algo.visualizer === "array" ? (
              <ArrayVisualizer
                steps={steps}
                index={index}
                fallbackArr={(parsedInput as { arr?: number[] })?.arr}
              />
            ) : algo.visualizer === "graph" ? (
              <GraphVisualizer
                steps={steps}
                index={index}
                input={parsedInput as GraphInput}
              />
            ) : algo.visualizer === "linked-list" ? (
              <LinkedListVisualizer steps={steps} index={index} />
            ) : algo.visualizer === "tree" ? (
              <TreeVisualizer steps={steps} index={index} />
            ) : algo.visualizer === "stack" ? (
              <StackVisualizer steps={steps} index={index} />
            ) : (
              <div className="grid h-full place-items-center text-sm text-muted-foreground">
                {steps[index]?.explanation ?? "Run the algorithm to see steps."}
              </div>
            )}
          </div>
        </div>
        <div className="lg:col-span-3">
          <div className="h-[360px] md:h-[500px]">
            <DryRunPanel step={step} index={index} />
          </div>
        </div>
        <div className="lg:col-span-3">
          <div className="h-[360px] md:h-[500px]">
            <CodePanel code={algo.code} activeLine={step?.line} />
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="mt-4">
        <Controls />
      </div>

      {/* Complexity + Notes */}
      <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ComplexityCard algo={algo} />
        <NotesCard algo={algo} />
      </div>
    </div>
  );
}

function ComplexityCard({ algo }: { algo: AlgorithmModule }) {
  const c = algo.complexity;
  const rows: [string, string][] = [
    ["Best", c.best],
    ["Average", c.average],
    ["Worst", c.worst],
    ["Space", c.space],
    ["Auxiliary", c.auxiliary],
  ];
  return (
    <div className="rounded-2xl glass p-5">
      <h3 className="text-lg font-semibold">Complexity</h3>
      <div className="mt-4 space-y-2">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2 text-sm">
            <span className="text-muted-foreground">{k}</span>
            <span className="font-mono text-[color:var(--color-neon-blue)]">{v}</span>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm text-muted-foreground">{c.why}</p>
    </div>
  );
}

function NotesCard({ algo }: { algo: AlgorithmModule }) {
  const [tab, setTab] = useState<
    "definition" | "advantages" | "applications" | "interview"
  >("definition");
  const n = algo.notes;
  const tabs = [
    { key: "definition", label: "Overview" },
    { key: "advantages", label: "Pros & Cons" },
    { key: "applications", label: "Applications" },
    { key: "interview", label: "Interview" },
  ] as const;

  return (
    <div className="rounded-2xl glass p-5 lg:col-span-2">
      <div className="flex flex-wrap items-center gap-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              tab === t.key ? "bg-white/15 text-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          className="mt-4 text-sm leading-relaxed"
        >
          {tab === "definition" && (
            <div className="space-y-3">
              <p>{n.definition}</p>
              <p className="text-muted-foreground">{n.working}</p>
            </div>
          )}
          {tab === "advantages" && (
            <div className="grid gap-4 md:grid-cols-2">
              <BulletList title="Advantages" items={n.advantages} accent="var(--color-success)" />
              <BulletList title="Disadvantages" items={n.disadvantages} accent="var(--color-destructive)" />
              <div className="md:col-span-2">
                <BulletList title="Common mistakes" items={n.mistakes} accent="var(--color-warning)" />
              </div>
            </div>
          )}
          {tab === "applications" && (
            <BulletList title="Where it's used" items={n.applications} accent="var(--color-neon-blue)" />
          )}
          {tab === "interview" && (
            <BulletList title="Practice questions" items={n.interview} accent="var(--color-neon-purple)" />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function BulletList({ title, items, accent }: { title: string; items: string[]; accent: string }) {
  return (
    <div>
      <div className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">{title}</div>
      <ul className="space-y-2">
        {items.map((it, i) => (
          <li key={i} className="flex items-start gap-2 text-sm">
            <span
              className="mt-1.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ background: accent }}
            />
            <span>{it}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
