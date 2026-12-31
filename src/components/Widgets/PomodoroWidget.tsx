import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, SkipForward, Timer } from 'lucide-react';
import { useNow } from '@/hooks/useNow';
import { burstFrom } from '@/lib/burst';
import { chime } from '@/lib/sound';
import { formatDuration } from '@/lib/time';
import { durationMs, usePomodoro, type PomodoroPhase } from '@/store/pomodoro';
import { WidgetCard, widgetIconButton } from './WidgetCard';

const PHASES: { id: PomodoroPhase; label: string }[] = [
  { id: 'work', label: 'Focus' },
  { id: 'short', label: 'Short break' },
  { id: 'long', label: 'Long break' },
];

const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Shown in the ring for a few seconds when a session ends, by the phase that just finished. */
const CHEERS: Record<PomodoroPhase, string> = {
  work: 'Nice focus! Time for a break ☕',
  short: 'Break’s over — back to it 💪',
  long: 'Recharged? Let’s go 🚀',
};
const CHEER_MS = 4000;

export function PomodoroWidget() {
  const p = usePomodoro();
  const now = useNow().getTime();
  const remaining = p.running && p.endsAt ? Math.max(0, p.endsAt - now) : p.remainingMs;
  const progress = 1 - remaining / durationMs(p, p.phase);
  const label = PHASES.find((x) => x.id === p.phase)!.label;
  const ringRef = useRef<HTMLDivElement>(null);
  const [cheer, setCheer] = useState<string | null>(null);

  // The ring fills steadily second by second, but rewinds quickly (reset, next phase).
  const lastProgress = useRef(progress);
  const rewinding = progress < lastProgress.current - 0.0001;
  useEffect(() => {
    lastProgress.current = progress;
  }, [progress]);

  // Finish: only the visible tab advances, so several open tabs don't all count the session.
  useEffect(() => {
    if (!p.running || remaining > 0 || document.visibilityState !== 'visible') return;
    if (p.sound) chime();
    setCheer(CHEERS[p.phase]);
    if (p.phase === 'work') burstFrom(ringRef.current, { confetti: true, count: 36, distance: [60, 130], duration: 1500 });
    p.advance();
  }, [p.running, remaining]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!cheer) return;
    const id = setTimeout(() => setCheer(null), CHEER_MS);
    return () => clearTimeout(id);
  }, [cheer]);

  // Show the countdown in the tab title while running.
  useEffect(() => {
    document.title = p.running ? `${formatDuration(remaining)} · ${label}` : 'New Tab';
  }, [p.running, remaining, label]);
  useEffect(() => () => void (document.title = 'New Tab'), []);

  return (
    <WidgetCard
      title="Pomodoro"
      file="focus.ts"
      icon={Timer}
      actions={
        <span className="pr-1.5 text-[11px] text-slate-500 dark:text-slate-400" title="Focus sessions until the long break">
          {p.completed}/{p.longEvery}
        </span>
      }
    >
      <div className="mb-3 grid grid-cols-3 gap-1 rounded-lg bg-slate-900/5 p-1 dark:bg-white/5" role="tablist">
        {PHASES.map((ph) => (
          <button
            key={ph.id}
            type="button"
            role="tab"
            aria-selected={p.phase === ph.id}
            onClick={() => p.setPhase(ph.id)}
            className={`rounded-md py-1 text-[11px] font-medium transition ${
              p.phase === ph.id ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {ph.label}
          </button>
        ))}
      </div>

      <div ref={ringRef} className={`relative mx-auto size-36 ${cheer ? 'pomo-cheer' : ''}`}>
        <svg viewBox="0 0 120 120" className="size-full -rotate-90">
          <circle cx="60" cy="60" r={RADIUS} fill="none" strokeWidth="6" className="stroke-slate-900/10 dark:stroke-white/10" />
          <circle
            cx="60"
            cy="60"
            r={RADIUS}
            fill="none"
            strokeWidth="6"
            strokeLinecap="round"
            className={`stroke-accent transition-[stroke-dashoffset] ${rewinding ? 'duration-700 ease-out' : 'duration-1000 ease-linear'}`}
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE * (1 - Math.min(1, Math.max(0, progress)))}
          />
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="text-3xl font-semibold tabular-nums">{formatDuration(remaining)}</p>
            {cheer ? (
              <p key={cheer} className="mx-auto max-w-28 animate-pop-in text-[11px] leading-tight font-medium text-accent">
                {cheer}
              </p>
            ) : (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">{label}</p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-center gap-2">
        <button type="button" className={widgetIconButton} onClick={p.reset} aria-label="Reset timer" title="Reset">
          <RotateCcw size={15} />
        </button>
        <button
          type="button"
          onClick={p.running ? p.pause : p.start}
          aria-label={p.running ? 'Pause' : 'Start'}
          className="grid size-11 place-items-center rounded-full bg-accent text-white shadow-lg shadow-accent/30 transition hover:brightness-110"
        >
          {p.running ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-0.5" />}
        </button>
        <button type="button" className={widgetIconButton} onClick={p.advance} aria-label="Skip to next phase" title="Skip">
          <SkipForward size={15} />
        </button>
      </div>
    </WidgetCard>
  );
}
