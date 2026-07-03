import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Lock, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { catalog } from "@/lib/algorithms/registry";

export const Route = createFileRoute("/algorithms")({
  head: () => ({
    meta: [
      { title: "Algorithm Library — AlgoVision" },
      {
        name: "description",
        content:
          "Browse the AlgoVision library: sorting, searching, graphs, trees, DP, and more — every visualization driven by the real algorithm.",
      },
      { property: "og:title", content: "Algorithm Library — AlgoVision" },
      {
        property: "og:description",
        content: "Interactive DSA visualizations across sorting, graphs, trees, and paradigms.",
      },
    ],
  }),
  component: AlgorithmsPage,
});

function AlgorithmsPage() {
  const [q, setQ] = useState("");
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return catalog;
    return catalog
      .map((cat) => ({
        ...cat,
        entries: cat.entries.filter(
          (e) =>
            e.name.toLowerCase().includes(needle) ||
            cat.category.toLowerCase().includes(needle),
        ),
      }))
      .filter((cat) => cat.entries.length > 0);
  }, [q]);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-12">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mx-auto max-w-2xl text-center"
      >
        <h1 className="text-4xl font-semibold md:text-6xl">
          The <span className="text-gradient">Algorithm</span> Library
        </h1>
        <p className="mt-4 text-muted-foreground">
          Pick an algorithm and watch it think, step by step, in real code.
        </p>
      </motion.div>

      <div className="mx-auto mt-8 max-w-xl">
        <div className="flex items-center gap-2 rounded-xl glass px-4 py-3">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search algorithms…"
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground/70"
          />
        </div>
      </div>

      <div className="mt-12 space-y-14">
        {filtered.map((cat, ci) => (
          <motion.section
            key={cat.category}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: ci * 0.03 }}
          >
            <div className="mb-4 flex items-baseline justify-between">
              <h2 className="text-xl font-semibold tracking-tight md:text-2xl">
                {cat.category}
              </h2>
              <span className="text-xs text-muted-foreground">
                {cat.entries.filter((e) => e.available).length} / {cat.entries.length} live
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {cat.entries.map((e) =>
                e.available ? (
                  <div
                    key={e.slug}
                    className="group relative overflow-hidden rounded-2xl glass p-5 transition-transform hover:-translate-y-1"
                  >
                    <div
                      className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full opacity-0 blur-2xl transition-opacity group-hover:opacity-60"
                      style={{ background: "var(--gradient-primary)" }}
                    />
                    <div className="relative flex items-start justify-between">
                      <div>
                        <div className="text-base font-semibold">{e.name}</div>
                        {e.tagline && (
                          <p className="mt-1 text-sm text-muted-foreground">{e.tagline}</p>
                        )}
                      </div>
                      <ArrowRight className="h-4 w-4 translate-x-0 text-muted-foreground transition-all group-hover:translate-x-1 group-hover:text-foreground" />
                    </div>
                    <div className="relative mt-5 flex items-center gap-2">
                      <Link
                        to="/theory/$slug"
                        params={{ slug: e.slug }}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium hover:bg-white/15"
                      >
                        <BookOpen className="h-3.5 w-3.5" /> Theory
                      </Link>
                      <Link
                        to="/algorithm/$slug"
                        params={{ slug: e.slug }}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-white"
                        style={{ background: "var(--gradient-primary)" }}
                      >
                        Live tutorial
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div
                    key={e.slug}
                    className="relative rounded-2xl border border-white/5 bg-white/[0.02] p-5 opacity-70"
                  >
                    <div className="flex items-start justify-between">
                      <div className="text-base font-semibold text-muted-foreground">{e.name}</div>
                      <Lock className="h-4 w-4 text-muted-foreground/70" />
                    </div>
                    <div className="mt-6 inline-flex items-center gap-1 rounded-full bg-white/5 px-2 py-0.5 text-[10px] text-muted-foreground">
                      Coming soon
                    </div>
                  </div>
                ),
              )}
            </div>
          </motion.section>
        ))}
      </div>
    </div>
  );
}