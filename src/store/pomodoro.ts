import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { extensionStorage } from '@/lib/storage';

export type PomodoroPhase = 'work' | 'short' | 'long';

export interface PomodoroConfig {
  workMin: number;
  shortMin: number;
  longMin: number;
  /** A long break after this many focus sessions. */
  longEvery: number;
  autoStart: boolean;
  sound: boolean;
  /** Desktop notification when a session ends (needs the optional "notifications" permission). */
  notify: boolean;
}

interface PomodoroState extends PomodoroConfig {
  phase: PomodoroPhase;
  running: boolean;
  /** Timestamp when the running timer finishes (shared across tabs). */
  endsAt: number | null;
  /** Time left while paused. */
  remainingMs: number;
  /** Focus sessions completed in the current cycle. */
  completed: number;
  start: () => void;
  pause: () => void;
  reset: () => void;
  setPhase: (phase: PomodoroPhase) => void;
  /** Move to the next phase (called when the timer ends, or to skip). */
  advance: () => void;
  setConfig: (patch: Partial<PomodoroConfig>) => void;
}

const DEFAULT_CONFIG: PomodoroConfig = { workMin: 25, shortMin: 5, longMin: 15, longEvery: 4, autoStart: false, sound: true, notify: false };

const minutesFor = (s: PomodoroConfig, phase: PomodoroPhase) =>
  phase === 'work' ? s.workMin : phase === 'short' ? s.shortMin : s.longMin;
export const durationMs = (s: PomodoroConfig, phase: PomodoroPhase) => minutesFor(s, phase) * 60000;

export const usePomodoro = create<PomodoroState>()(
  persist(
    (set, get) => ({
      ...DEFAULT_CONFIG,
      phase: 'work',
      running: false,
      endsAt: null,
      remainingMs: DEFAULT_CONFIG.workMin * 60000,
      completed: 0,
      start: () => set((s) => ({ running: true, endsAt: Date.now() + s.remainingMs })),
      pause: () => set((s) => ({ running: false, endsAt: null, remainingMs: Math.max(0, (s.endsAt ?? 0) - Date.now()) })),
      reset: () => set((s) => ({ running: false, endsAt: null, remainingMs: durationMs(s, s.phase) })),
      setPhase: (phase) => set((s) => ({ phase, running: false, endsAt: null, remainingMs: durationMs(s, phase) })),
      advance: () => {
        const s = get();
        let completed = s.completed;
        let next: PomodoroPhase = 'work';
        if (s.phase === 'work') {
          completed += 1;
          next = completed % s.longEvery === 0 ? 'long' : 'short';
        }
        const remainingMs = durationMs(s, next);
        set({
          phase: next,
          completed: next === 'long' ? 0 : completed,
          remainingMs,
          running: s.autoStart,
          endsAt: s.autoStart ? Date.now() + remainingMs : null,
        });
      },
      setConfig: (patch) =>
        set((s) => {
          const next = { ...s, ...patch };
          return s.running ? patch : { ...patch, remainingMs: durationMs(next, s.phase) };
        }),
    }),
    {
      name: 'nextab-pomodoro',
      version: 1,
      storage: createJSONStorage(() => extensionStorage),
      partialize: ({ start, pause, reset, setPhase, advance, setConfig, ...data }) => data,
    },
  ),
);
