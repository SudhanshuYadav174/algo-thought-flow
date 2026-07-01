import { create } from "zustand";
import type { AlgoStep } from "@/lib/algorithms/types";

interface PlayerState {
  steps: AlgoStep[];
  index: number;
  playing: boolean;
  speed: number; // multiplier
  setSteps: (steps: AlgoStep[]) => void;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  restart: () => void;
  seek: (i: number) => void;
  setSpeed: (s: number) => void;
}

export const usePlayer = create<PlayerState>((set, get) => ({
  steps: [],
  index: 0,
  playing: false,
  speed: 1,
  setSteps: (steps) => set({ steps, index: 0, playing: false }),
  play: () => set({ playing: true }),
  pause: () => set({ playing: false }),
  toggle: () => set({ playing: !get().playing }),
  next: () => set((s) => ({ index: Math.min(s.index + 1, s.steps.length - 1) })),
  prev: () => set((s) => ({ index: Math.max(s.index - 1, 0) })),
  restart: () => set({ index: 0, playing: false }),
  seek: (i) => set((s) => ({ index: Math.max(0, Math.min(i, s.steps.length - 1)) })),
  setSpeed: (speed) => set({ speed }),
}));