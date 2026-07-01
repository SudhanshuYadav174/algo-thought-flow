import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Binary,
  Code2,
  Cpu,
  Gauge,
  GitBranch,
  Keyboard,
  Layers,
  PlayCircle,
  Sparkles,
  Zap,
} from "lucide-react";
import { LiveArrayPreview } from "@/components/LiveArrayPreview";

export const Route = createFileRoute("/")({
  component: Index,
});

const features = [
  { icon: PlayCircle, title: "Step-by-step execution", desc: "Every compare, swap and pointer move is a real event." },
  { icon: Code2, title: "Live code panel", desc: "C++, Java, Python, JavaScript. Current line highlighted." },
  { icon: Gauge, title: "Complexity analysis", desc: "Best / average / worst — with why, not just Big-O." },
  { icon: Keyboard, title: "Interactive controls", desc: "Play, pause, scrub, step forward and back at 0.25×–4×." },
  { icon: Layers, title: "Dry-run panel", desc: "See variables, stacks, queues and pointers update in plain English." },
  { icon: GitBranch, title: "Graph & tree ready", desc: "BFS, DFS, Dijkstra, MST, tree traversals — driven by real events." },
  { icon: Cpu, title: "Practice mode", desc: "Predict the next step before it's revealed. Interview-ready." },
  { icon: Zap, title: "Buttery smooth", desc: "60 FPS motion, spring animations, glassmorphism, no bloat." },
];

function Index() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-24">
      {/* Hero */}
      <section className="pt-16 md:pt-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5" style={{ color: "var(--color-neon-blue)" }} />
            The most accurate DSA visualizer on the web
          </div>
          <h1 className="mt-6 text-5xl font-semibold leading-[1.05] tracking-tight md:text-7xl">
            Learn DSA by watching
            <br />
            <span className="text-gradient">algorithms think.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Master Data Structures and Algorithms through interactive simulations, visual dry
            runs, and real-time code execution — driven directly by the actual algorithm.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/algorithms"
              className="group inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium text-white transition-transform hover:scale-[1.03]"
              style={{ background: "var(--gradient-primary)", boxShadow: "var(--shadow-glow)" }}
            >
              Start Learning
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              to="/algorithms"
              className="inline-flex items-center gap-2 rounded-xl glass px-5 py-3 text-sm font-medium text-foreground/90 hover:text-foreground"
            >
              <Binary className="h-4 w-4" />
              Explore Algorithms
            </Link>
          </div>
        </motion.div>

        {/* Live preview */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.2 }}
          className="mt-14"
        >
          <LiveArrayPreview />
        </motion.div>
      </section>

      {/* Features */}
      <section className="mt-28">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold md:text-5xl">Everything you need to <span className="text-gradient">actually understand</span></h2>
          <p className="mt-4 text-muted-foreground">Not just pretty animations — every pixel is generated from real execution events.</p>
        </div>
        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: (i % 4) * 0.05 }}
              className="group rounded-2xl glass p-5 transition-transform hover:-translate-y-1"
            >
              <div
                className="grid h-10 w-10 place-items-center rounded-lg"
                style={{ background: "var(--gradient-primary)" }}
              >
                <f.icon className="h-5 w-5 text-white" />
              </div>
              <h3 className="mt-4 text-base font-semibold">{f.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mt-28">
        <div
          className="relative overflow-hidden rounded-3xl glass-strong p-10 text-center md:p-16"
          style={{ boxShadow: "var(--shadow-elevated)" }}
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{ background: "var(--gradient-hero)" }}
          />
          <div className="relative">
            <h3 className="text-3xl font-semibold md:text-5xl">Ready to think like an algorithm?</h3>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              Open a visualization, scrub through every step, and watch the code execute in real time.
            </p>
            <Link
              to="/algorithms"
              className="mt-8 inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-medium text-white"
              style={{ background: "var(--gradient-primary)", boxShadow: "var(--shadow-glow)" }}
            >
              Open the library
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="mt-20 text-center text-sm text-muted-foreground">
        Built with precision. Every animation matches real execution.
      </footer>
    </div>
  );
}
