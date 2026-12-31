import { flushSync } from 'react-dom';
import { useSettings } from '@/store/settings';

/**
 * Page-level motion helpers: a theme change that spreads out in a circle from where you clicked,
 * and layout changes where each block glides from its old spot to its new one.
 */

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/** Decorative motion is allowed: Animations are on and the OS isn't asking for reduced motion. */
export function motionAllowed(): boolean {
  return !reducedMotion.matches && useSettings.getState().appearance.animations;
}

/** The "Animate theme and layout changes" option, plus the global rules above. */
const transitionsOn = () => motionAllowed() && useSettings.getState().appearance.motion.transitions;

// Where the last click happened, so a change can spread out from that spot.
let lastPointer = { x: 0, y: 0, at: -Infinity };
window.addEventListener(
  'pointerdown',
  (e) => {
    lastPointer = { x: e.clientX, y: e.clientY, at: performance.now() };
  },
  { capture: true, passive: true },
);

/** The click that caused the change, else the focused control (keyboard), else the middle of the screen. */
function origin(): { x: number; y: number } {
  if (performance.now() - lastPointer.at < 1000) return lastPointer;
  const el = document.activeElement;
  if (el instanceof HTMLElement && el !== document.body) {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  return { x: innerWidth / 2, y: innerHeight / 2 };
}

let activeReveal: ViewTransition | null = null;

/**
 * Applies a change to the look (theme, light/dark, wallpaper, accent…) with the new look spreading
 * out in a circle from where you clicked. Without View Transitions support it just applies it.
 */
export function reveal(update: () => void): void {
  if (!document.startViewTransition || !transitionsOn() || document.visibilityState !== 'visible') {
    update();
    return;
  }
  const { x, y } = origin();
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const root = document.documentElement;
  root.dataset.vt = 'reveal';
  // flushSync makes React apply the change inside the callback, so the browser captures the new look.
  const transition = document.startViewTransition(() => {
    flushSync(update);
  });
  activeReveal = transition;
  transition.ready
    .then(() =>
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 750, easing: 'cubic-bezier(0.45, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' },
      ),
    )
    .catch(() => {});
  const cleanUp = () => {
    if (activeReveal !== transition) return; // A newer change took over.
    activeReveal = null;
    delete root.dataset.vt;
  };
  transition.finished.then(cleanUp, cleanUp);
}

const GLIDE_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

/**
 * Applies `update`, then slides every element under `scope` that carries `attr` (its value names
 * it) from where it was to where it is now ("FLIP"). Elements that just appeared fade in. Uses
 * plain transforms, so frosted glass keeps blurring while things move and dialogs stay on top.
 */
function flip(update: () => void, scope: ParentNode, attr: string, duration: number): void {
  const selector = `[${attr}]`;
  const before = new Map<string, DOMRect>();
  for (const el of scope.querySelectorAll<HTMLElement>(selector)) before.set(el.getAttribute(attr)!, el.getBoundingClientRect());

  flushSync(update);

  for (const el of scope.querySelectorAll<HTMLElement>(selector)) {
    const old = before.get(el.getAttribute(attr)!);
    const now = el.getBoundingClientRect();
    if (!old) {
      el.animate([{ opacity: 0, transform: 'translateY(12px) scale(0.97)' }, { opacity: 1, transform: 'none' }], {
        duration: 450,
        easing: GLIDE_EASE,
      });
      continue;
    }
    const dx = old.left + old.width / 2 - (now.left + now.width / 2);
    const dy = old.top + old.height / 2 - (now.top + now.height / 2);
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;
    el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration, easing: GLIDE_EASE });
  }
}

/**
 * Applies a layout change, then glides every page block ([data-glide="id"]) to its new spot.
 * (Blocks must not be nested inside each other, or the inner one would move twice.)
 */
export function glide(update: () => void): void {
  if (transitionsOn()) flip(update, document, 'data-glide', 650);
  else update();
}

/** Applies a change to a list, then glides its items ([data-flip="id"]) to their new places. */
export function reorder(update: () => void, list: Element | null): void {
  if (list && motionAllowed()) flip(update, list, 'data-flip', 420);
  else update();
}

/** Restarts a one-shot CSS animation class on an element (removed again when it ends). */
export function playClass(el: HTMLElement | null, className: string): void {
  if (!el || !motionAllowed()) return;
  el.classList.remove(className);
  void el.offsetWidth; // Restart the animation if it is already running.
  el.classList.add(className);
  el.addEventListener('animationend', () => el.classList.remove(className), { once: true });
}
