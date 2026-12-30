import { createFileRoute, Link, notFound, useParams } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, PlayCircle, BookOpen, ChevronDown, ChevronUp, Code2, Lightbulb, Zap, AlertTriangle, CheckCircle, XCircle, Briefcase, Target, ExternalLink } from "lucide-react";
import { algorithmsBySlug } from "@/lib/algorithms/registry";
import type { AlgorithmModule, AlgoStep } from "@/lib/algorithms/types";
import { useMemo, useState } from "react";

export const Route = createFileRoute("/theory/$slug")({
  loader: ({ params }) => {
    // Only validate existence - do NOT return the algo object (functions are not serializable)
    if (!algorithmsBySlug[params.slug]) throw notFound();
    return { slug: params.slug };
  },
  head: ({ params }) => {
    const algo = algorithmsBySlug[params.slug];
    const name = algo?.name ?? "Algorithm";
    const desc = algo?.notes?.definition ?? algo?.tagline ?? "Algorithm theory and explanation.";
    return {
      meta: [
        { title: `${name} - Theory & Explanation | AlgoVision` },
        { name: "description", content: desc.slice(0, 155) },
        { property: "og:title", content: `${name} - Theory | AlgoVision` },
        { property: "og:description", content: desc.slice(0, 155) },
      ],
    };
  },
  component: TheoryPage,
});

function TheoryPage() {
  const { slug } = useParams({ from: "/theory/$slug" });
  const algo = algorithmsBySlug[slug] as AlgorithmModule | undefined;
  if (!algo) return null;

  const n = algo.notes;
  const c = algo.complexity;

  return (
    <article className="mx-auto max-w-4xl px-4 pb-24 pt-8">
      <Link
        to="/theory"
        className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" /> All theory notes
      </Link>

      <motion.header
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="mb-10"
      >
        <div className="mb-2 inline-flex items-center gap-2 rounded-full glass px-3 py-1 text-xs text-muted-foreground">
          <BookOpen className="h-3.5 w-3.5" />
          {algo.category}
        </div>
        <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">{algo.name}</h1>
        <p className="mt-3 max-w-2xl text-lg text-muted-foreground">{algo.tagline}</p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            to="/algorithm/$slug"
            params={{ slug: algo.slug }}
            className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white"
            style={{ background: "var(--gradient-primary)" }}
          >
            <PlayCircle className="h-4 w-4" /> Open live tutorial
          </Link>
          <div className="text-xs text-muted-foreground glass rounded-lg px-3 py-2">
            Best: <span className="font-mono text-[color:var(--color-neon-blue)]">{c.best}</span>
            {" "}&middot; Avg: <span className="font-mono text-[color:var(--color-neon-blue)]">{c.average}</span>
            {" "}&middot; Worst: <span className="font-mono text-[color:var(--color-neon-blue)]">{c.worst}</span>
          </div>
        </div>
      </motion.header>

      <div className="space-y-8">
        <TheorySection icon={<Lightbulb className="h-5 w-5" />} title="What is it?" color="var(--color-neon-blue)" delay={0.05}>
          <p className="text-[15px] leading-relaxed text-foreground/90">{n.definition}</p>
        </TheorySection>

        <TheorySection icon={<Zap className="h-5 w-5" />} title="How it works" color="var(--color-neon-purple)" delay={0.1}>
          <p className="text-[15px] leading-relaxed text-foreground/90">{n.working}</p>
        </TheorySection>

        <TheorySection icon={<Code2 className="h-5 w-5" />} title="Complexity analysis" color="var(--color-success)" delay={0.15}>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 mb-4">
            {([
              ["Best", c.best],
              ["Average", c.average],
              ["Worst", c.worst],
              ["Space", c.space],
              ["Auxiliary", c.auxiliary],
            ] as [string, string][]).map(([k, v]) => (
              <div key={k} className="rounded-xl bg-white/5 border border-white/10 px-3 py-3 text-sm text-center">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">{k}</div>
                <div className="font-mono font-semibold text-[color:var(--color-neon-blue)]">{v}</div>
              </div>
            ))}
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">{c.why}</p>
        </TheorySection>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid gap-4 md:grid-cols-2"
        >
          <BulletCard icon={<CheckCircle className="h-4 w-4" />} title="Advantages" items={n.advantages} accent="var(--color-success)" />
          <BulletCard icon={<XCircle className="h-4 w-4" />} title="Disadvantages" items={n.disadvantages} accent="var(--color-destructive)" />
        </motion.div>

        <TheorySection icon={<Briefcase className="h-5 w-5" />} title="Where it is used" color="var(--color-neon-blue)" delay={0.25}>
          <ul className="grid sm:grid-cols-2 gap-2">
            {n.applications.map((app, i) => (
              <li key={i} className="flex items-start gap-2 text-[15px] leading-relaxed">
                <span className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: "var(--color-neon-blue)" }} />
                <span>{app}</span>
              </li>
            ))}
          </ul>
        </TheorySection>

        {n.mistakes?.length > 0 && (
          <TheorySection icon={<AlertTriangle className="h-5 w-5" />} title="Common mistakes" color="var(--color-warning)" delay={0.3}>
            <ul className="space-y-2">
              {n.mistakes.map((m, i) => (
                <li key={i} className="flex items-start gap-2 text-[15px] leading-relaxed">
                  <span className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: "var(--color-warning)" }} />
                  <span>{m}</span>
                </li>
              ))}
            </ul>
          </TheorySection>
        )}

        {n.recognitionClues && n.recognitionClues.length > 0 && (
          <TheorySection icon={<Target className="h-5 w-5" />} title="How to recognise it" color="var(--color-neon-purple)" delay={0.32}>
            <p className="mb-3 text-sm text-muted-foreground">Spot these signals in a problem — this pattern is probably the right tool:</p>
            <ul className="space-y-2">
              {n.recognitionClues.map((clue, i) => (
                <li key={i} className="flex items-start gap-2 rounded-lg bg-white/[0.03] border border-white/5 px-3 py-2 text-[14px] leading-relaxed">
                  <span className="mt-[5px] inline-block h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: "var(--color-neon-purple)" }} />
                  <span>{clue}</span>
                </li>
              ))}
            </ul>
          </TheorySection>
        )}

        {n.interview?.length > 0 && (
          <TheorySection icon={<Briefcase className="h-5 w-5" />} title="Interview questions" color="var(--color-neon-purple)" delay={0.35}>
            <ul className="space-y-2">
              {n.interview.map((q, i) => (
                <li key={i} className="rounded-xl bg-white/[0.03] border border-white/5 px-4 py-3 text-[15px] leading-relaxed">
                  <span className="mr-2 font-mono text-xs text-muted-foreground">Q{i + 1}.</span>
                  {q}
                </li>
              ))}
            </ul>
          </TheorySection>
        )}

        {n.practiceProblems && n.practiceProblems.length > 0 && (
          <TheorySection icon={<ExternalLink className="h-5 w-5" />} title="Practice problems" color="var(--color-success)" delay={0.38}>
            <p className="mb-3 text-sm text-muted-foreground">Curated LeetCode problems that use this pattern — solve them in order:</p>
            <ul className="space-y-2">
              {n.practiceProblems.map((p, i) => {
                const diffColor =
                  p.difficulty === "Easy" ? "var(--color-success)" :
                  p.difficulty === "Medium" ? "#f59e0b" :
                  "var(--color-destructive)";
                return (
                  <li key={i}>
                    <a
                      href={`https://leetcode.com/problems/${p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}/`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 rounded-xl bg-white/[0.03] border border-white/5 px-4 py-3 text-[14px] hover:bg-white/10 transition-colors group"
                    >
                      <span className="font-mono text-xs text-muted-foreground w-8 shrink-0">#{p.number}</span>
                      <span className="flex-1 group-hover:text-foreground transition-colors">{p.name}</span>
                      <span className="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium" style={{ color: diffColor, background: `color-mix(in srgb, ${diffColor} 15%, transparent)` }}>
                        {p.difficulty}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </TheorySection>
        )}

        <CodeReference algo={algo} delay={0.4} />
        <DryRunSection algo={algo} delay={0.45} />

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="rounded-2xl glass p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4"
        >
          <div className="flex-1">
            <div className="flex items-center gap-2 text-base font-semibold mb-1">
              <PlayCircle className="h-4 w-4" /> Ready to see it in action?
            </div>
            <p className="text-sm text-muted-foreground">
              Step through the algorithm with real inputs, comparisons, and pointer movements in the interactive visualizer.
            </p>
          </div>
          <Link
            to="/algorithm/$slug"
            params={{ slug: algo.slug }}
            className="shrink-0 inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium text-white"
            style={{ background: "var(--gradient-primary)" }}
          >
            <PlayCircle className="h-4 w-4" /> Launch live tutorial
          </Link>
        </motion.div>
      </div>
    </article>
  );
}

function TheorySection({
  icon, title, color, delay, children,
}: {
  icon: React.ReactNode;
  title: string;
  color: string;
  delay: number;
  children: React.ReactNode;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
    >
      <div className="mb-3 flex items-center gap-2" style={{ color }}>
        {icon}
        <h2 className="text-xl font-semibold tracking-tight text-foreground">{title}</h2>
      </div>
      <div className="rounded-2xl glass p-5">{children}</div>
    </motion.section>
  );
}

function BulletCard({
  icon, title, items, accent,
}: {
  icon: React.ReactNode;
  title: string;
  items: string[];
  accent: string;
}) {
  if (!items?.length) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="rounded-2xl glass p-5"
    >
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold" style={{ color: accent }}>
        {icon}
        {title}
      </div>
      <ul className="space-y-2">
        {items.map((it, i) => (
          <li key={i} className="flex items-start gap-2 text-[14px] leading-relaxed">
            <span className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: accent }} />
            <span>{it}</span>
          </li>
        ))}
      </ul>
    </motion.div>
  );
}

function CodeReference({ algo, delay }: { algo: AlgorithmModule; delay: number }) {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<"python" | "javascript" | "cpp" | "java">("python");
  const langs = ["python", "javascript", "cpp", "java"] as const;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
    >
      <button
        onClick={() => setOpen((v) => !v)}
        className="mb-3 flex w-full items-center justify-between rounded-2xl glass px-5 py-4 text-left hover:bg-white/10 transition-colors"
      >
        <div className="flex items-center gap-2 text-xl font-semibold tracking-tight">
          <Code2 className="h-5 w-5 text-muted-foreground" />
          Reference implementation
        </div>
        {open ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="rounded-2xl glass p-5">
              <div className="mb-3 flex flex-wrap gap-1">
                {langs.map((l) => (
                  <button
                    key={l}
                    onClick={() => setLang(l)}
                    className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                      lang === l ? "bg-white/20 text-foreground" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {l === "cpp" ? "C++" : l === "javascript" ? "JavaScript" : l.charAt(0).toUpperCase() + l.slice(1)}
                  </button>
                ))}
              </div>
              <pre className="overflow-x-auto rounded-xl bg-black/50 p-4 text-xs leading-relaxed">
                <code>{algo.code[lang]}</code>
              </pre>
              <p className="mt-2 text-xs text-muted-foreground">
                See the live tutorial for all four languages with active-line highlighting.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}

function DryRunSection({ algo, delay }: { algo: AlgorithmModule; delay: number }) {
  const [open, setOpen] = useState(true);

  const dryRun = useMemo((): AlgoStep[] => {
    try {
      const input = algo.parseInput(algo.defaultInput);
      return algo.run(input);
    } catch {
      return [];
    }
  }, [algo]);

  if (!dryRun.length) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
    >
      <button
        onClick={() => setOpen((v) => !v)}
        className="mb-3 flex w-full items-center justify-between rounded-2xl glass px-5 py-4 text-left hover:bg-white/10 transition-colors"
      >
        <div className="flex items-center gap-2 text-xl font-semibold tracking-tight">
          <Zap className="h-5 w-5 text-muted-foreground" />
          Step-by-step dry run
          <span className="ml-2 rounded-full bg-white/10 px-2 py-0.5 text-xs text-muted-foreground font-normal">
            {dryRun.length} steps
          </span>
        </div>
        {open ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="rounded-2xl glass p-5">
              <p className="mb-4 text-sm text-muted-foreground">
                Running on default input:{" "}
                <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs">
                  {algo.defaultInput}
                </code>
              </p>
              <ol className="space-y-2">
                {dryRun.map((s, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.015, duration: 0.2 }}
                    className="rounded-xl border border-white/5 bg-white/[0.03] p-3 text-sm"
                  >
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 inline-flex h-6 min-w-[2rem] shrink-0 items-center justify-center rounded-md bg-white/10 font-mono text-[11px] text-muted-foreground">
                        {i + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="leading-relaxed">{s.explanation}</div>
                        {s.vars && Object.keys(s.vars).length > 0 && (
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {Object.entries(s.vars)
                              .filter(([k]) => k !== "tree")
                              .map(([k, v]) => (
                                <span
                                  key={k}
                                  className="rounded-md bg-black/40 px-1.5 py-0.5 font-mono text-[11px] text-[color:var(--color-neon-blue)]"
                                >
                                  {k} = {formatVar(v)}
                                </span>
                              ))}
                          </div>
                        )}
                        {s.line != null && (
                          <div className="mt-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                            line {s.line} &middot; {s.event.type}
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.li>
                ))}
              </ol>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}

function formatVar(v: unknown): string {
  if (v == null) return String(v);
  if (typeof v === "number" || typeof v === "string" || typeof v === "boolean") return String(v);
  try {
    const s = JSON.stringify(v);
    return s.length > 80 ? s.slice(0, 77) + "..." : s;
  } catch {
    return "[object]";
  }
}
