import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Timer } from 'lucide-react';
import { ClockDate, Face } from '@/components/Clock/Clock';
import { useNow } from '@/hooks/useNow';
import { formatDuration } from '@/lib/time';
import { usePomodoro, type PomodoroPhase } from '@/store/pomodoro';
import { useSettings } from '@/store/settings';
import { useUI } from '@/store/ui';

/** Input that counts as using the page. */
const ACTIVITY = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'] as const;
/** How far the mouse has to travel to wake the page, so a nudged desk doesn't. */
const WAKE_DISTANCE = 12;
/** Mouse moves are ignored this long after going idle (a hand still on the mouse after clicking Preview). */
const GRACE_MS = 800;
/** How long the page takes to fade back in (matches the CSS). */
const WAKE_MS = 450;
/** How long "move the mouse…" stays up. */
const HINT_MS = 5000;

const PHASE_LABEL: Record<PomodoroPhase, string> = { work: 'Focus', short: 'Short break', long: 'Long break' };

/** Something half-typed: a text field with text in it has focus. */
function typing() {
  const el = document.activeElement;
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) return el.value !== '';
  return el instanceof HTMLElement && el.isContentEditable;
}

/** The page can go idle: it's on screen, and nothing is open or half-typed. */
function canIdle() {
  if (document.visibilityState !== 'visible') return false;
  const ui = useUI.getState();
  if (ui.settingsOpen || ui.commandOpen || ui.editingLayout || ui.welcomeOpen) return false;
  if (document.documentElement.hasAttribute('data-welcome') || document.querySelector('[data-modal]')) return false;
  return !typing();
}

/**
 * Goes idle after `seconds` without input. Input only notes the time; one timer checks it when the
 * wait could be up, so moving the mouse doesn't reset timers all the time.
 */
function useIdleTimer(seconds: number) {
  useEffect(() => {
    if (!seconds) return;
    const wait = seconds * 1000;
    let last = Date.now();
    let timer = 0;
    const mark = () => void (last = Date.now());
    const check = () => {
      const left = wait - (Date.now() - last);
      if (left > 100) {
        timer = window.setTimeout(check, left);
        return;
      }
      const ui = useUI.getState();
      if (!ui.idle && canIdle()) ui.setIdle(true);
      // Count again from now: after waking, or once whatever kept the page awake is closed.
      mark();
      timer = window.setTimeout(check, wait);
    };
    const onVisibility = () => document.visibilityState === 'visible' && mark();
    const opts = { capture: true, passive: true };
    for (const type of ACTIVITY) window.addEventListener(type, mark, opts);
    document.addEventListener('visibilitychange', onVisibility);
    // Waking up counts as activity too, whatever woke it (a timer ending, the tab coming back…).
    const unsubscribe = useUI.subscribe((s, prev) => prev.idle && !s.idle && mark());
    timer = window.setTimeout(check, wait);
    return () => {
      for (const type of ACTIVITY) window.removeEventListener(type, mark, opts);
      document.removeEventListener('visibilitychange', onVisibility);
      unsubscribe();
      clearTimeout(timer);
    };
  }, [seconds]);
}

/**
 * While idle: wakes on a real mouse move, a click, a key, the wheel or a touch, when the tab comes
 * back, or when a Pomodoro session ends. The click and plain keys are used up by waking, so they
 * can't press something you can't see; shortcuts with Ctrl/⌘/Alt still work.
 */
function useWake(idle: boolean) {
  useEffect(() => {
    if (!idle) return;
    const wake = () => useUI.getState().setIdle(false);
    const since = Date.now();
    let moved = 0;
    let from: { x: number; y: number } | null = null;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const at = { x: e.clientX, y: e.clientY };
      if (from && Date.now() - since > GRACE_MS) moved += Math.hypot(at.x - from.x, at.y - from.y);
      from = at;
      if (moved >= WAKE_DISTANCE) wake();
    };
    const swallow = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
      wake();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) wake();
      else swallow(e);
    };
    const onVisibility = () => document.visibilityState === 'visible' && wake();
    const opts = { capture: true };
    window.addEventListener('pointermove', onMove, opts);
    window.addEventListener('pointerdown', swallow, opts);
    window.addEventListener('keydown', onKey, opts);
    window.addEventListener('wheel', wake, { capture: true, passive: true });
    window.addEventListener('touchstart', wake, { capture: true, passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    const unsubscribe = usePomodoro.subscribe((s, prev) => s.phase !== prev.phase && wake());
    return () => {
      window.removeEventListener('pointermove', onMove, opts);
      window.removeEventListener('pointerdown', swallow, opts);
      window.removeEventListener('keydown', onKey, opts);
      window.removeEventListener('wheel', wake, { capture: true });
      window.removeEventListener('touchstart', wake, { capture: true });
      document.removeEventListener('visibilitychange', onVisibility);
      unsubscribe();
    };
  }, [idle]);
}

/**
 * Screensaver mode: after a while without input (Clock → Idle screen) the page fades away, leaving
 * the wallpaper and a big, soft clock. `data-idle` on <html> drives the fade ('on', then 'waking'
 * while the page fades back in).
 */
export function IdleScreen() {
  const seconds = useSettings((s) => s.idleAfter);
  const idle = useUI((s) => s.idle);
  const [shown, setShown] = useState(false);
  // Hiding the page takes focus away from whatever had it (the search box, say); it's given back on waking.
  const focused = useRef<HTMLElement | null>(null);
  useIdleTimer(seconds);
  useWake(idle);

  useEffect(() => {
    const html = document.documentElement;
    if (idle) {
      const el = document.activeElement;
      focused.current = el instanceof HTMLElement && el !== document.body ? el : null;
      html.dataset.idle = 'on';
      setShown(true);
      return;
    }
    if (html.dataset.idle !== 'on') return;
    html.dataset.idle = 'waking';
    // Unless the waking key moved focus somewhere itself (Ctrl+K opens the command bar).
    const el = focused.current;
    focused.current = null;
    const lost = !document.activeElement || document.activeElement === document.body;
    if (el?.isConnected && lost) el.focus({ preventScroll: true });
    const id = setTimeout(() => {
      delete html.dataset.idle;
      setShown(false);
    }, WAKE_MS);
    return () => clearTimeout(id);
  }, [idle]);

  return shown ? createPortal(<IdleView leaving={!idle} />, document.body) : null;
}

function IdleView({ leaving }: { leaving: boolean }) {
  const now = useNow();
  const face = useSettings((s) => s.clockFace);
  const showDate = useSettings((s) => s.showDate);
  const [hint, setHint] = useState(true);

  useEffect(() => {
    const id = setTimeout(() => setHint(false), HINT_MS);
    return () => clearTimeout(id);
  }, []);

  return (
    <div className={`idle-screen ${leaving ? 'is-leaving' : ''}`}>
      {/* --face sizes the analog, word and ring faces; the digital one gets its own size. */}
      <div className="idle-stage [--face:min(26rem,52vh)]">
        <div className="flex w-full justify-center">
          <Face face={face} now={now} digitalSize="[--clock-size:min(22vw,36vh)]" />
        </div>
        {showDate && <ClockDate now={now} className="mt-6 text-sm sm:text-base" />}
        <FocusTimer now={now} />
      </div>
      <p className={`idle-hint ${hint && !leaving ? 'is-shown' : ''}`}>Move the mouse or press any key</p>
    </div>
  );
}

/** A running Pomodoro keeps counting down under the clock. */
function FocusTimer({ now }: { now: Date }) {
  const running = usePomodoro((s) => s.running);
  const endsAt = usePomodoro((s) => s.endsAt);
  const phase = usePomodoro((s) => s.phase);
  if (!running || !endsAt) return null;
  return (
    <p className="glass mt-6 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium tabular-nums">
      <Timer size={15} className="text-accent" aria-hidden />
      {PHASE_LABEL[phase]} · {formatDuration(endsAt - now.getTime())}
    </p>
  );
}
