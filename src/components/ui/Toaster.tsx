import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { isTerminalSkin } from '@/data/themes';
import { motionAllowed } from '@/lib/motion';
import { useApps } from '@/store/apps';
import { useSettings } from '@/store/settings';
import { useToasts, type Toast } from '@/store/toast';
import { useUI } from '@/store/ui';

const isTextField = (el: Element | null) =>
  el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement || (el instanceof HTMLElement && el.isContentEditable);

function ToastItem({ toast, latest }: { toast: Toast; latest: boolean }) {
  const dismiss = useToasts((s) => s.dismiss);
  const [leaving, setLeaving] = useState(false);
  const [paused, setPaused] = useState(false);
  const timeLeft = useRef(toast.duration);
  const { action } = toast;

  // Counts down while you're not hovering or focusing it.
  useEffect(() => {
    if (paused || leaving) return;
    const started = Date.now();
    const id = setTimeout(() => setLeaving(true), timeLeft.current);
    return () => {
      clearTimeout(id);
      timeLeft.current -= Date.now() - started;
    };
  }, [paused, leaving]);

  // Plays the exit animation, then removes it.
  useEffect(() => {
    if (!leaving) return;
    const id = setTimeout(() => dismiss(toast.id), motionAllowed() ? 200 : 0);
    return () => clearTimeout(id);
  }, [leaving, dismiss, toast.id]);

  // Ctrl/⌘+Z runs the newest toast's action, except in text fields (where it undoes typing).
  useEffect(() => {
    if (!latest || !action || leaving) return;
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || e.key.toLowerCase() !== 'z' || isTextField(document.activeElement)) return;
      e.preventDefault();
      action.run();
      setLeaving(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [latest, action, leaving]);

  return (
    <div
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={`toast glass-strong pointer-events-auto relative flex items-center gap-2 overflow-hidden rounded-2xl py-1.5 pr-1.5 pl-4 text-sm shadow-2xl ${
        leaving ? 'is-leaving' : ''
      } ${paused ? 'is-paused' : ''}`}
    >
      <span className="min-w-0 flex-1 truncate py-1">{toast.message}</span>
      {action && (
        <button
          type="button"
          onClick={() => {
            action.run();
            setLeaving(true);
          }}
          title={`${action.label} (Ctrl+Z)`}
          className="rounded-lg px-2.5 py-1 font-semibold text-accent transition hover:bg-accent/10"
        >
          {action.label}
        </button>
      )}
      <button
        type="button"
        onClick={() => setLeaving(true)}
        aria-label="Dismiss"
        className="grid size-7 shrink-0 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
      >
        <X size={14} />
      </button>
      <span aria-hidden className="toast-progress absolute inset-x-0 bottom-0 h-0.5 bg-accent/70" style={{ animationDuration: `${toast.duration}ms` }} />
    </div>
  );
}

/** Stack of toasts in the bottom-left corner, kept clear of the dock and the status bar. */
export function Toaster() {
  const toasts = useToasts((s) => s.toasts);
  const statusBar = useSettings((s) => isTerminalSkin(s.appearance.skin));
  const showDock = useSettings((s) => s.showDock);
  const hasPinned = useApps((s) => s.apps.some((a) => a.pinned));
  const editing = useUI((s) => s.editingLayout);
  const dock = showDock && hasPinned && !editing;
  const bottom = dock ? (statusBar ? 'bottom-32' : 'bottom-24') : statusBar ? 'bottom-10' : 'bottom-4';

  return (
    <div
      role="status"
      aria-live="polite"
      // Toasts stay on top of the idle screen (e.g. a Pomodoro session ending).
      data-idle-keep
      className={`pointer-events-none fixed left-4 ${bottom} z-[60] flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2`}
    >
      {toasts.map((t, i) => (
        <ToastItem key={t.id} toast={t} latest={i === toasts.length - 1} />
      ))}
    </div>
  );
}
