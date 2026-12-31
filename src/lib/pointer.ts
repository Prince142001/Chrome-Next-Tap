/**
 * The mouse position as a smoothed signal for wallpaper effects. x/y run from -1 (left/top edge)
 * to 1 (right/bottom edge) and ease towards the real pointer, so layers float after it instead of
 * jerking. One shared animation loop runs only while something listens and the values are settling.
 */

export interface PointerFrame {
  /** Eased position, -1…1 (0 = middle of the window). */
  x: number;
  y: number;
  /** The real pointer position in px, or null while it's outside the window. */
  clientX: number | null;
  clientY: number | null;
}

type Listener = (frame: PointerFrame) => void;

/** How quickly the eased position catches up with the pointer each frame (0–1). */
const EASE = 0.07;

const listeners = new Set<Listener>();
const frame: PointerFrame = { x: 0, y: 0, clientX: null, clientY: null };
let targetX = 0;
let targetY = 0;
let raf = 0;

function tick() {
  frame.x += (targetX - frame.x) * EASE;
  frame.y += (targetY - frame.y) * EASE;
  for (const listener of listeners) listener(frame);
  const settling = Math.abs(targetX - frame.x) + Math.abs(targetY - frame.y) > 0.0005;
  raf = settling ? requestAnimationFrame(tick) : 0;
}

function kick() {
  if (!raf && listeners.size) raf = requestAnimationFrame(tick);
}

function onMove(e: PointerEvent) {
  if (e.pointerType === 'touch') return;
  targetX = (e.clientX / innerWidth) * 2 - 1;
  targetY = (e.clientY / innerHeight) * 2 - 1;
  frame.clientX = e.clientX;
  frame.clientY = e.clientY;
  kick();
}

/** The pointer left the window: drift back to the middle. */
function onOut(e: MouseEvent) {
  if (e.relatedTarget) return;
  targetX = 0;
  targetY = 0;
  frame.clientX = null;
  frame.clientY = null;
  kick();
}

/** Calls `listener` every frame while the eased pointer moves. Returns an unsubscribe function. */
export function onPointerFrame(listener: Listener): () => void {
  if (listeners.size === 0) {
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseout', onOut);
  }
  listeners.add(listener);
  listener(frame);
  return () => {
    listeners.delete(listener);
    if (listeners.size) return;
    window.removeEventListener('pointermove', onMove);
    document.removeEventListener('mouseout', onOut);
    cancelAnimationFrame(raf);
    raf = 0;
  };
}

/** The current frame (for effects that run their own loop, like the Blossom petals). */
export const pointerFrame = (): Readonly<PointerFrame> => frame;
