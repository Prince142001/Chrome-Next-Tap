import { motionAllowed } from './motion';

/**
 * Little celebrations over the page: a pop of sparks when you tick off a task, a shower of confetti
 * when a focus session ends. The bits are plain elements animated by CSS ("Bursts & confetti" in
 * index.css) and removed when done.
 */

interface BurstOptions {
  /** How many bits fly out. */
  count?: number;
  /** How far they fly, in px (min, max). */
  distance?: [number, number];
  /** Paper confetti that tumbles down, instead of round sparks. */
  confetti?: boolean;
  colors?: string[];
  /** Roughly how long it lasts, in ms. */
  duration?: number;
}

const SPARKS = ['var(--color-accent)', 'color-mix(in srgb, var(--color-accent) 55%, #ec4899)', '#facc15'];
export const CONFETTI = ['var(--color-accent)', '#f472b6', '#facc15', '#34d399', '#60a5fa'];

let layer: HTMLDivElement | null = null;

function getLayer(): HTMLDivElement {
  if (!layer?.isConnected) {
    layer = document.createElement('div');
    layer.className = 'burst-layer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.append(layer);
  }
  return layer;
}

/** Bursts bits out of the point (x, y) in the window. Does nothing when animations are off. */
export function burst(x: number, y: number, options: BurstOptions = {}): void {
  if (!motionAllowed()) return;
  const { count = 10, distance = [14, 30], confetti = false, colors = confetti ? CONFETTI : SPARKS, duration = 600 } = options;
  const group = document.createElement('div');
  group.className = 'burst';
  group.style.left = `${x}px`;
  group.style.top = `${y}px`;

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.6;
    const dist = distance[0] + Math.random() * (distance[1] - distance[0]);
    const bit = document.createElement('span');
    bit.className = confetti ? 'burst-bit is-confetti' : 'burst-bit';
    bit.style.setProperty('--dx', `${(Math.cos(angle) * dist).toFixed(1)}px`);
    // Confetti is thrown upwards a little before it falls.
    bit.style.setProperty('--dy', `${(Math.sin(angle) * dist - (confetti ? dist * 0.45 : 0)).toFixed(1)}px`);
    bit.style.setProperty('--fall', `${(70 + Math.random() * 90).toFixed(0)}px`);
    bit.style.setProperty('--r', `${((Math.random() * 2 - 1) * 600).toFixed(0)}deg`);
    bit.style.setProperty('--s', `${((confetti ? 8 : 4) + Math.random() * 3).toFixed(1)}px`);
    bit.style.setProperty('animation-duration', `${(duration * (0.8 + Math.random() * 0.4)).toFixed(0)}ms`);
    bit.style.background = colors[i % colors.length];
    group.append(bit);
  }

  getLayer().append(group);
  setTimeout(() => group.remove(), duration * 1.3);
}

/** Bursts out of the middle of an element. */
export function burstFrom(el: Element | null, options?: BurstOptions): void {
  if (!el) return;
  const r = el.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, options);
}
