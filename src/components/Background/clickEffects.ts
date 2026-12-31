import type { Wallpaper } from '@/data/wallpapers';

/**
 * Small effects played where you click on an empty part of the page, themed to the wallpaper:
 * a shooting star in space, a ripple and a drop on the rainy glass, a puff of petals… Each effect is
 * a few short-lived elements animated by CSS (the "Click effects" section in index.css), added to
 * the wallpaper's effect layer and removed when done.
 */

export type ClickFx = 'stars' | 'ripple' | 'petals' | 'bubbles' | 'focus' | 'hex' | 'code' | 'neon' | 'marquee' | 'glow';

const BY_WALLPAPER: Partial<Record<NonNullable<Wallpaper['animated']>, ClickFx>> = {
  solar: 'stars',
  cosmos: 'stars',
  rain: 'ripple',
  blossom: 'petals',
  liquid: 'bubbles',
  creator: 'focus',
  hacker: 'hex',
  code: 'code',
  neon: 'neon',
  studio: 'marquee',
};

/** The effect that suits a wallpaper (a soft accent glow for everything without its own). */
export const clickFxFor = (w: Wallpaper | null): ClickFx => (w?.animated && BY_WALLPAPER[w.animated]) || 'glow';

/** Clicks on these (or inside them) are for the UI, not the wallpaper. */
export const INTERACTIVE =
  'a, button, input, textarea, select, label, summary, [contenteditable], [role="button"], [role="dialog"], [role="menu"], [role="listbox"], [role="toolbar"], [role="radiogroup"], [data-modal], .glass, .glass-strong, [data-no-fx]';

const MAX_ACTIVE = 6;
let active = 0;

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];

function make(className: string, vars?: Record<string, string | number>, text?: string): HTMLElement {
  const node = document.createElement('span');
  node.className = className;
  if (vars) for (const [k, v] of Object.entries(vars)) node.style.setProperty(k, String(v));
  if (text) node.textContent = text;
  return node;
}

/** Direction and distance for particle i of n flying outwards (--dx/--dy in px). */
function outwards(i: number, n: number, min: number, max: number, lift = 0) {
  const angle = (i / n) * Math.PI * 2 + rand(-0.35, 0.35);
  const dist = rand(min, max);
  return { '--dx': `${(Math.cos(angle) * dist).toFixed(1)}px`, '--dy': `${(Math.sin(angle) * dist - lift).toFixed(1)}px` };
}

/** Each builder fills the effect's root element and returns how long it lasts (ms). */
const BUILD: Record<ClickFx, (root: HTMLElement) => number> = {
  stars(root) {
    root.append(make('fx-flash'));
    // A shooting star heading down to the left or right.
    const angle = Math.random() < 0.5 ? rand(140, 165) : rand(15, 40);
    const streak = make('fx-streak', { '--a': `${angle}deg` });
    streak.append(make('fx-streak-line'));
    root.append(streak);
    for (let i = 0; i < 7; i++) root.append(make('fx-spark', outwards(i, 7, 16, 42)));
    return 1200;
  },

  ripple(root) {
    for (let i = 0; i < 3; i++) root.append(make('fx-ring is-water', { 'animation-delay': `${i * 150}ms` }));
    root.append(make('fx-drop'));
    return 2300;
  },

  petals(root) {
    const shades = ['fx-petal-a', 'fx-petal-b', 'fx-petal-c'];
    for (let i = 0; i < 10; i++) {
      const { '--dx': dx, '--dy': dy } = outwards(i, 10, 50, 120, 40);
      const size = rand(12, 20);
      root.append(
        make(`fx-petal ${pick(shades)}`, {
          '--dx': dx,
          '--dy': dy,
          '--fall': `${(parseFloat(dy) + rand(140, 230)).toFixed(0)}px`,
          '--r': `${rand(180, 540) * (Math.random() < 0.5 ? -1 : 1)}deg`,
          width: `${size}px`,
          height: `${size * 0.78}px`,
          'animation-duration': `${rand(1500, 2100).toFixed(0)}ms`,
        }),
      );
    }
    return 2200;
  },

  bubbles(root) {
    for (let i = 0; i < 7; i++) {
      const size = rand(10, 30);
      root.append(
        make('fx-bubble', {
          left: `${rand(-18, 18).toFixed(0)}px`,
          top: `${rand(-10, 10).toFixed(0)}px`,
          width: `${size}px`,
          height: `${size}px`,
          '--rise': `${-rand(90, 210).toFixed(0)}px`,
          '--sway': `${rand(-22, 22).toFixed(0)}px`,
          'animation-duration': `${rand(1400, 2300).toFixed(0)}ms`,
          'animation-delay': `${rand(0, 180).toFixed(0)}ms`,
        }),
      );
    }
    return 2600;
  },

  focus(root) {
    const box = make('fx-focus');
    for (const corner of ['is-tl', 'is-tr', 'is-bl', 'is-br']) box.append(make(`fx-focus-corner ${corner}`));
    box.append(make('fx-focus-cross'), make('fx-focus-label', undefined, 'AF · LOCK'));
    root.append(box);
    return 1700;
  },

  hex(root) {
    root.append(make('fx-ping'));
    for (let i = 0; i < 8; i++) {
      const byte = Math.floor(Math.random() * 256).toString(16).toUpperCase().padStart(2, '0');
      root.append(make('fx-hex', outwards(i, 8, 40, 95), Math.random() < 0.4 ? `0x${byte}` : byte));
    }
    return 1000;
  },

  code(root) {
    // Five different tokens, fanning out left to right so they never pile up.
    const tokens = ['{ }', '</>', '=>', '( )', ';', '[ ]', '&&', '++', '::', '!='].sort(() => Math.random() - 0.5);
    for (let i = 0; i < 5; i++) {
      root.append(
        make(
          `fx-token is-${i}`,
          { '--dx': `${((i - 2) * 30 + rand(-8, 8)).toFixed(0)}px`, '--rise': `${-rand(60, 115).toFixed(0)}px`, 'animation-delay': `${i * 45}ms` },
          tokens[i],
        ),
      );
    }
    return 1400;
  },

  neon(root) {
    root.append(make('fx-flash is-neon'), make('fx-neon-ring'), make('fx-neon-ring is-pink'));
    return 1100;
  },

  marquee(root) {
    const w = Math.round(rand(90, 160));
    const h = Math.round(rand(60, 110));
    const box = make('fx-marquee', { '--w': `${w}px`, '--h': `${h}px` });
    for (const corner of ['is-tl', 'is-tr', 'is-bl', 'is-br']) box.append(make(`fx-handle ${corner}`));
    box.append(make('fx-marquee-label', undefined, `${w} × ${h}`));
    root.append(box);
    return 1500;
  },

  glow(root) {
    root.append(make('fx-glow'), make('fx-ring'));
    return 1000;
  },
};

/** Plays `kind` at (x, y) inside `layer`. A few at a time at most, so fast clicking stays light. */
export function spawnClickFx(layer: HTMLElement, kind: ClickFx, x: number, y: number): void {
  if (active >= MAX_ACTIVE) return;
  const root = make('fx');
  root.dataset.fx = kind; // Not a class: "fx-glow" etc. are already the names of the parts.
  root.style.left = `${x}px`;
  root.style.top = `${y}px`;
  const duration = BUILD[kind](root);
  layer.append(root);
  active++;
  setTimeout(() => {
    root.remove();
    active--;
  }, duration);
}
