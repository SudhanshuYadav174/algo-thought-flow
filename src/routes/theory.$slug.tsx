import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowLeft, PlayCircle, BookOpen } from "lucide-react";
import { algorithmsBySlug } from "@/lib/algorithms/registry";
import type { AlgorithmModule, AlgoStep } from "@/lib/algorithms/types";
import { useMemo } from "react";

export const Route = createFileRoute("/theory/$slug")({
  loader: ({ params }) => {
    const algo = algorithmsBySlug[params.slug];
    if (!algo) throw notFound();
    return { algo };
  },
  head: ({ params }) => {
    const algo = algorithmsBySlug[params.slug];
    const name = algo?.name ?? "Algorithm";
    const desc = algo?.notes.definition ?? algo?.tagline ?? "Algorithm theory and explanation.";
    return {
      meta: [
        { title: `${name} — Theory & Explanation | AlgoVision` },
        { name: "description", content: desc.slice(0, 155) },
        { property: "og:title", content: `${name} — Theory | AlgoVision` },
        { property: "og:description", content: desc.slice(0, 155) },
      ],
    };
  },
  component: TheoryPage,
});

function TheoryPage() {
  const { algo } = Route.useLoaderData() as { algo: AlgorithmModule };
  const n = algo.notes;
  const c = algo.complexity;

  const dryRun = useMemo(() => {
    try {
      const input = algo.parseInput(algo.defaultInput);
      return algo.run(input);
    } catch {
      return [] as AlgoStep[];
    }
  }, [algo]);

  return (
    <article className="mx-auto max-w-3xl px-4 pb-24 pt-8">
      <Link
        to="/theory"
        className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> All theory notes
      </Link>

      <motion.header
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {algo.category}
        </div>
        <h1 className="mt-1 text-3xl font-semibold md:text-5xl">{algo.name}</h1>
        <p className="mt-3 text-lg text-muted-foreground">{algo.tagline}</p>

        <Link
          to="/algorithm/$slug"
          params={{ slug: algo.slug }}
          className="mt-6 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white"
          style={{ background: "var(--gradient-primary)" }}
        >
          <PlayCircle className="h-4 w-4" /> Open live tutorial
        </Link>
      </motion.header>

      <div className="mt-10 space-y-10">
        <Section title="What is it?">
          <p>{n.definition}</p>
        </Section>

        <Section title="How it works">
          <p>{n.working}</p>
        </Section>

        <Section title="Complexity">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {([
              ["Best", c.best],
              ["Average", c.average],
              ["Worst", c.worst],
              ["Space", c.space],
              ["Auxiliary", c.auxiliary],
            ] as [string, string][]).map(([k, v]) => (
              <div key={k} className="rounded-lg bg-white/5 px-3 py-2 text-sm">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{k}</div>
                <div className="font-mono text-[color:var(--color-neon-blue)]">{v}</div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted-foreground">{c.why}</p>
        </Section>

        <div className="grid gap-6 md:grid-cols-2">
          <BulletBlock title="Advantages" items={n.advantages} accent="var(--color-success)" />
          <BulletBlock title="Disadvantages" items={n.disadvantages} accent="var(--color-destructive)" />
        </div>

        <BulletBlock title="Where it's used" items={n.applications} accent="var(--color-neon-blue)" />
        <BulletBlock title="Common mistakes" items={n.mistakes} accent="var(--color-warning)" />
        <BulletBlock title="Interview questions" items={n.interview} accent="var(--color-neon-purple)" />

        <Section title="Reference implementation">
          <pre className="overflow-x-auto rounded-xl bg-black/50 p-4 text-xs leading-relaxed">
            <code>{algo.code.python}</code>
          </pre>
          <p className="mt-2 text-xs text-muted-foreground">
            See the live tutorial for JavaScript, C++, and Java variants with active-line highlighting.
          </p>
        </Section>

        {dryRun.length > 0 && (
          <Section title="Step-by-step dry run">
            <p className="mb-3 text-sm text-muted-foreground">
              Running on default input: <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs">{algo.defaultInput}</code>
            </p>
            <ol className="space-y-2">
              {dryRun.map((s, i) => (
                <li
                  key={i}
                  className="rounded-lg border border-white/5 bg-white/[0.03] p-3 text-sm"
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex h-6 w-8 shrink-0 items-center justify-center rounded-md bg-white/10 font-mono text-[11px] text-muted-foreground">
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="leading-relaxed">{s.explanation}</div>
                      {s.vars && Object.keys(s.vars).length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {Object.entries(s.vars).map(([k, v]) => (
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
                          code line {s.line} · {s.event.type}
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </Section>
        )}

        <div className="rounded-2xl glass p-5">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <BookOpen className="h-4 w-4" /> Ready to see it in action?
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Step through the algorithm with real inputs, comparisons, and pointer movements.
          </p>
          <Link
            to="/algorithm/$slug"
            params={{ slug: algo.slug }}
            className="mt-4 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white"
            style={{ background: "var(--gradient-primary)" }}
          >
            <PlayCircle className="h-4 w-4" /> Launch live tutorial
          </Link>
        </div>
      </div>
    </article>
  );
}

function formatVar(v: unknown): string {
  if (v == null) return String(v);
  if (typeof v === "number" || typeof v === "string" || typeof v === "boolean") return String(v);
  try {
    const s = JSON.stringify(v);
    return s.length > 80 ? s.slice(0, 77) + "…" : s;
  } catch {
    return "[object]";
  }
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-xl font-semibold tracking-tight">{title}</h2>
      <div className="text-[15px] leading-relaxed text-foreground/90">{children}</div>
    </section>
  );
}

function BulletBlock({ title, items, accent }: { title: string; items: string[]; accent: string }) {
  if (!items?.length) return null;
  return (
    <section>
      <h2 className="mb-3 text-xl font-semibold tracking-tight">{title}</h2>
      <ul className="space-y-2">
        {items.map((it, i) => (
          <li key={i} className="flex items-start gap-2 text-[15px] leading-relaxed">
            <span
              className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ background: accent }}
            />
            <span>{it}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}