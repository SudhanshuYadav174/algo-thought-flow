import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { BookOpen, PlayCircle, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { algorithms } from "@/lib/algorithms/registry";

export const Route = createFileRoute("/theory/")({
  head: () => ({
    meta: [
      { title: "Algorithm Theory - AlgoVision" },
      {
        name: "description",
        content:
          "Short, readable theory notes for every algorithm - definitions, how they work, complexity, pros/cons, and interview prep. Pair with the live tutorial.",
      },
      { property: "og:title", content: "Algorithm Theory - AlgoVision" },
      {
        property: "og:description",
        content: "Brief theory for every algorithm - pair with the interactive tutorial.",
      },
    ],
  }),
  component: TheoryIndex,
});

function TheoryIndex() {
  const [q, setQ] = useState("");

  const groups = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const filtered = needle
      ? algorithms.filter(
          (a) =>
            a.name.toLowerCase().includes(needle) ||
            a.category.toLowerCase().includes(needle) ||
            a.tagline.toLowerCase().includes(needle),
        )
      : algorithms;
    const map = new Map<string, typeof algorithms>();
    for (const a of filtered) {
      if (!map.has(a.category)) map.set(a.category, []);
      map.get(a.category)!.push(a);
    }
    return Array.from(map.entries());
  }, [q]);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-12">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mx-auto max-w-2xl text-center"
      >
        <div className="mb-3 inline-flex items-center gap-2 rounded-full glass px-3 py-1 text-xs text-muted-foreground">
          <BookOpen className="h-3.5 w-3.5" /> Read the theory, then run it live
        </div>
        <h1 className="text-4xl font-semibold md:text-6xl">
          Algorithm <span className="text-gradient">Theory</span>
        </h1>
        <p className="mt-4 text-muted-foreground">
          Brief, plain-English notes for every algorithm - perfect before an interview or class.
        </p>
      </motion.div>

      <div className="mx-auto mt-8 max-w-xl">
        <div className="flex items-center gap-2 rounded-xl glass px-4 py-3">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search theory notes..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground/70"
          />
        </div>
      </div>

      <div className="mt-12 space-y-12">
        {groups.map(([category, items]) => (
          <section key={category}>
            <h2 className="mb-4 text-xl font-semibold tracking-tight md:text-2xl">{category}</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((a) => (
                <div key={a.slug} className="group rounded-2xl glass p-5">
                  <div className="text-base font-semibold">{a.name}</div>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{a.tagline}</p>
                  <div className="mt-4 flex items-center gap-2">
                    <Link
                      to="/theory/$slug"
                      params={{ slug: a.slug }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium hover:bg-white/15"
                    >
                      <BookOpen className="h-3.5 w-3.5" /> Read theory
                    </Link>
                    <Link
                      to="/algorithm/$slug"
                      params={{ slug: a.slug }}
                      className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-white"
                      style={{ background: "var(--gradient-primary)" }}
                    >
                      <PlayCircle className="h-3.5 w-3.5" /> Live tutorial
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
