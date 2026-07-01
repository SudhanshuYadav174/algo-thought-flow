import { Pause, Play, RotateCcw, SkipBack, SkipForward } from "lucide-react";
import { usePlayer } from "@/store/playerStore";

const speeds = [0.25, 0.5, 1, 2, 4];

export function Controls() {
  const { steps, index, playing, speed, toggle, next, prev, restart, seek, setSpeed } = usePlayer();
  const total = steps.length;

  return (
    <div className="rounded-2xl glass p-4">
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={restart}
          className="grid h-9 w-9 place-items-center rounded-lg bg-white/5 hover:bg-white/10"
          title="Restart"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
        <button
          onClick={prev}
          className="grid h-9 w-9 place-items-center rounded-lg bg-white/5 hover:bg-white/10"
          title="Previous"
        >
          <SkipBack className="h-4 w-4" />
        </button>
        <button
          onClick={toggle}
          className="grid h-10 w-10 place-items-center rounded-xl text-white"
          style={{ background: "var(--gradient-primary)", boxShadow: "var(--shadow-glow)" }}
          title={playing ? "Pause" : "Play"}
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>
        <button
          onClick={next}
          className="grid h-9 w-9 place-items-center rounded-lg bg-white/5 hover:bg-white/10"
          title="Next"
        >
          <SkipForward className="h-4 w-4" />
        </button>

        <div className="ml-2 flex items-center gap-1 rounded-lg bg-white/5 p-1">
          {speeds.map((s) => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              className={`rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                speed === s ? "bg-white/15 text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {s}×
            </button>
          ))}
        </div>

        <div className="ml-auto font-mono text-xs text-muted-foreground">
          Step {Math.min(index + 1, Math.max(total, 1))} / {total}
        </div>
      </div>

      <input
        type="range"
        min={0}
        max={Math.max(total - 1, 0)}
        value={index}
        onChange={(e) => seek(Number(e.target.value))}
        className="mt-4 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-[color:var(--color-neon-blue)]"
      />
    </div>
  );
}