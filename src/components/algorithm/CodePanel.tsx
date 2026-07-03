import { useMemo, useState } from "react";
import type { CodeSnippets, Language } from "@/lib/algorithms/types";

interface Props {
  code: CodeSnippets;
  activeLine?: number;
}

const langs: { key: Language; label: string }[] = [
  { key: "javascript", label: "JavaScript" },
  { key: "python", label: "Python" },
  { key: "cpp", label: "C++" },
  { key: "java", label: "Java" },
];

export function CodePanel({ code, activeLine }: Props) {
  const [lang, setLang] = useState<Language>("javascript");
  const lines = useMemo(() => code[lang].split("\n"), [code, lang]);

  return (
    <div className="flex h-full flex-col rounded-2xl glass">
      <div className="flex items-center gap-1 border-b border-white/5 p-2">
        {langs.map((l) => (
          <button
            key={l.key}
            onClick={() => setLang(l.key)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              lang === l.key ? "bg-white/15 text-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>
      <pre className="flex-1 overflow-auto p-3 font-mono text-[12.5px] leading-6">
        {lines.map((line, i) => {
          const n = i + 1;
          const active = activeLine === n;
          return (
            <div
              key={i}
              className="flex gap-3 rounded-md px-2"
              style={{
                background: active ? "oklch(0.72 0.16 265 / 0.15)" : "transparent",
                borderLeft: active ? "2px solid var(--color-neon-blue)" : "2px solid transparent",
                transition: "background 150ms",
              }}
            >
              <span className="w-6 shrink-0 select-none text-right text-muted-foreground/60">{n}</span>
              <span className="min-w-0 flex-1 whitespace-pre-wrap break-words">{line || " "}</span>
            </div>
          );
        })}
      </pre>
    </div>
  );
}