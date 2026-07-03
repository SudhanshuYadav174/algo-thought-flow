import { Link } from "@tanstack/react-router";
import { Sparkles, Bot } from "lucide-react";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40">
      <div className="mx-auto mt-4 flex max-w-7xl items-center justify-between rounded-2xl glass px-5 py-3">
        <Link to="/" className="flex items-center gap-2">
          <div
            className="grid h-8 w-8 place-items-center rounded-lg"
            style={{ background: "var(--gradient-primary)" }}
          >
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <span className="text-lg font-semibold tracking-tight">
            Algo<span className="text-gradient">Vision</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
          <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
          <Link to="/algorithms" className="hover:text-foreground transition-colors">Algorithms</Link>
          <Link to="/theory" className="hover:text-foreground transition-colors">Theory</Link>
          <Link
            to="/solve"
            className="relative flex items-center gap-1.5 font-medium text-foreground transition-colors"
          >
            <Bot className="h-3.5 w-3.5" />
            Solve
            <span
              className="absolute -right-5 -top-2 rounded-full px-1 py-0.5 text-[9px] font-bold text-white leading-none"
              style={{ background: "var(--gradient-primary)" }}
            >
              AI
            </span>
          </Link>
        </nav>
        <Link
          to="/solve"
          className="rounded-lg px-4 py-2 text-sm font-medium text-white transition-transform hover:scale-[1.03] flex items-center gap-1.5"
          style={{ background: "var(--gradient-primary)", boxShadow: "var(--shadow-glow)" }}
        >
          <Bot className="h-4 w-4" />
          Ask AlgoBot
        </Link>
      </div>
    </header>
  );
}
