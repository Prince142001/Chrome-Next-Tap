export type ThemeMode = 'light' | 'dark' | 'system';
export type Layout = 'center' | 'left' | 'compact' | 'split' | 'zen';
/**
 * Interface style: "developer" adds editor-like details (status bar, file tabs, prompt, cursor),
 * "hacker" goes full terminal, "liquid" turns every surface into thick, shiny glass.
 */
export type Skin = 'default' | 'developer' | 'hacker' | 'liquid';

/** Terminal-flavoured skins get the status bar, file tabs and shell prompt. */
export const isTerminalSkin = (s: Skin) => s === 'developer' || s === 'hacker';

export interface Motion {
  /** Drift speed of the animated "Living" background. */
  background: 'off' | 'slow' | 'normal' | 'fast';
  /** How clock digits change. */
  clock: 'roll' | 'flip' | 'fade' | 'none';
  /** How the page appears when a tab opens. */
  entrance: 'rise' | 'zoom' | 'blur' | 'none';
  /** Cursor spotlight glow + tile lift. */
  hover: boolean;
  /** Dock icons grow under the cursor. */
  magnify: boolean;
  /** A new theme spreads out in a circle from where you clicked; layout changes glide into place. */
  transitions: boolean;
  /** Wallpaper layers shift with depth as the mouse moves. */
  parallax: boolean;
  /** Clicking an empty spot plays a small effect that suits the wallpaper. */
  clickFx: boolean;
}

export const DEFAULT_MOTION: Motion = {
  background: 'normal',
  clock: 'roll',
  entrance: 'rise',
  hover: true,
  magnify: true,
  transitions: true,
  parallax: true,
  clickFx: true,
};

/** Options added to Motion after the first release. */
const LATER_MOTION_KEYS = ['transitions', 'parallax', 'clickFx'] as const;

/**
 * Fills in motion options missing from older saves. New options default to on, except for people
 * who had picked "Still" (nothing moves) before the options existed.
 */
function normalizeMotion(m: Partial<Motion> | undefined): Motion {
  const merged = { ...DEFAULT_MOTION, ...m };
  const wasStill = m?.background === 'off' && m.clock === 'none' && m.entrance === 'none' && m.hover === false && m.magnify === false;
  if (wasStill) for (const k of LATER_MOTION_KEYS) if (m[k] === undefined) merged[k] = false;
  return merged;
}

export type Background =
  | { type: 'preset'; id: string }
  | { type: 'color'; color: string }
  | { type: 'gradient'; from: string; to: string; angle: number }
  | { type: 'image'; imageId?: string; url?: string };

export interface Appearance {
  mode: ThemeMode;
  background: Background;
  /** Pick a random built-in wallpaper on every new tab. */
  randomWallpaper: boolean;
  accent: string;
  /** Card/panel tint as hex; null = automatic white (light) / slate (dark). */
  surface: string | null;
  /** Card opacity, 0–100. */
  surfaceOpacity: number;
  /** Card backdrop blur in px. */
  blur: number;
  /** Darken/lighten the background for readability, 0–80. */
  overlay: number;
  font: string;
  animations: boolean;
  /** Subtle film-grain texture over the background. */
  grain: boolean;
  skin: Skin;
  motion: Motion;
}

export interface Theme {
  id: string;
  name: string;
  appearance: Appearance;
  /** Saved themes also remember the layout. */
  layout?: Layout;
  /** Built-in themes only change colours — they keep your layout and motion. */
  builtIn?: boolean;
  /** Who a built-in "vibe" theme is made for, shown under its name. */
  tagline?: string;
}

export const DEFAULT_APPEARANCE: Appearance = {
  mode: 'system',
  background: { type: 'preset', id: 'nextab' },
  randomWallpaper: false,
  accent: '#6366f1',
  surface: null,
  surfaceOpacity: 65,
  blur: 20,
  overlay: 10,
  font: 'inter',
  animations: true,
  grain: true,
  skin: 'default',
  motion: DEFAULT_MOTION,
};

const theme = (id: string, name: string, patch: Partial<Appearance>, tagline?: string): Theme => ({
  id,
  name,
  appearance: { ...DEFAULT_APPEARANCE, ...patch },
  builtIn: true,
  ...(tagline ? { tagline } : {}),
});

export const BUILT_IN_THEMES: Theme[] = [
  theme('system', 'System default', {}),
  theme('light', 'Light', { mode: 'light' }),
  theme('dark', 'Dark', { mode: 'dark' }),
  theme('amoled', 'AMOLED black', {
    mode: 'dark',
    background: { type: 'color', color: '#000000' },
    surface: '#000000',
    surfaceOpacity: 100,
    blur: 0,
    overlay: 0,
    accent: '#22d3ee',
    grain: false,
  }),
  theme('midnight', 'Midnight blue', {
    mode: 'dark',
    background: { type: 'preset', id: 'midnight' },
    accent: '#60a5fa',
    surface: '#0f1e3d',
    surfaceOpacity: 55,
  }),
  theme('purple', 'Purple gradient', {
    mode: 'dark',
    background: { type: 'gradient', from: '#4c1d95', to: '#db2777', angle: 135 },
    accent: '#c084fc',
    surfaceOpacity: 35,
    overlay: 15,
  }),
  theme('minimal', 'Minimal white', {
    mode: 'light',
    background: { type: 'color', color: '#fafafa' },
    surface: '#ffffff',
    surfaceOpacity: 100,
    blur: 0,
    overlay: 0,
    accent: '#111827',
    font: 'system',
    grain: false,
  }),
  theme('glass', 'Glassmorphism', {
    mode: 'dark',
    background: { type: 'preset', id: 'aurora' },
    surfaceOpacity: 22,
    blur: 28,
    overlay: 0,
    accent: '#a78bfa',
  }),
  theme('developer', 'Developer', {
    mode: 'dark',
    background: { type: 'preset', id: 'code' },
    accent: '#34d399',
    surface: '#0d1117',
    surfaceOpacity: 78,
    blur: 12,
    overlay: 0,
    font: 'jetbrains',
    grain: false,
    skin: 'developer',
  }, 'For developers'),
  theme('terminal', 'Hacker', {
    mode: 'dark',
    background: { type: 'preset', id: 'terminal' },
    accent: '#22c55e',
    surface: '#010801',
    surfaceOpacity: 80,
    blur: 6,
    overlay: 0,
    font: 'jetbrains',
    grain: false,
    skin: 'hacker',
  }, 'For hackers'),
  theme('studio', 'Studio', {
    mode: 'dark',
    background: { type: 'preset', id: 'studio' },
    accent: '#f97316',
    surface: '#18181b',
    surfaceOpacity: 55,
    blur: 24,
    overlay: 0,
    font: 'grotesk',
  }, 'For designers'),
  theme('creator', 'Creator', {
    mode: 'dark',
    background: { type: 'preset', id: 'creator' },
    accent: '#ef4444',
    surface: '#121212',
    surfaceOpacity: 72,
    blur: 16,
    overlay: 0,
    font: 'poppins',
    grain: false,
  }, 'For YouTubers'),
  theme('arcade', 'Neon Arcade', {
    mode: 'dark',
    background: { type: 'preset', id: 'neon' },
    accent: '#22d3ee',
    surface: '#12062a',
    surfaceOpacity: 62,
    blur: 18,
    overlay: 0,
    font: 'grotesk',
    grain: false,
  }, 'For gamers'),
  theme('blossom', 'Blossom', {
    mode: 'light',
    background: { type: 'preset', id: 'blossom' },
    accent: '#ec4899',
    surface: '#fff5fa',
    surfaceOpacity: 62,
    blur: 22,
    overlay: 0,
    font: 'poppins',
  }, 'Soft pink'),
  theme('liquid', 'Liquid', {
    mode: 'system',
    background: { type: 'preset', id: 'liquid' },
    accent: '#0a84ff',
    surface: null,
    surfaceOpacity: 30,
    blur: 30,
    overlay: 8,
    font: 'inter',
    grain: false,
    skin: 'liquid',
  }, 'Fluid glass'),
  theme('lofi', 'Lo-fi Rain', {
    mode: 'dark',
    background: { type: 'preset', id: 'rain' },
    accent: '#fbbf24',
    surface: '#1c1714',
    surfaceOpacity: 58,
    blur: 22,
    overlay: 0,
    font: 'poppins',
  }, 'For focus'),
  theme('cosmos', 'Cosmos', {
    mode: 'dark',
    background: { type: 'preset', id: 'cosmos' },
    accent: '#a78bfa',
    surface: '#0c0a24',
    surfaceOpacity: 50,
    blur: 20,
    overlay: 0,
    font: 'grotesk',
    grain: false,
  }, 'For dreamers'),
  theme('solar', 'Solar System', {
    mode: 'dark',
    background: { type: 'preset', id: 'solar' },
    accent: '#38bdf8',
    surface: '#0a0f1e',
    surfaceOpacity: 55,
    blur: 18,
    overlay: 0,
    font: 'inter',
    grain: false,
  }, 'For explorers'),
];

export const ACCENT_SWATCHES = ['#6366f1', '#3b82f6', '#06b6d4', '#10b981', '#84cc16', '#f59e0b', '#f97316', '#ef4444', '#ec4899', '#a855f7', '#111827'];

/** Fills in options added in later versions (older saved themes lack them). */
export function normalizeAppearance(a: Partial<Appearance>): Appearance {
  return { ...DEFAULT_APPEARANCE, ...a, motion: normalizeMotion(a.motion) };
}

/** JSON with sorted keys, so key order never affects comparisons. */
const stable = (v: unknown) =>
  JSON.stringify(v, (_, x) =>
    x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => a.localeCompare(b))) : x,
  );

/** Is this theme the one currently applied? Built-ins compare colours only. */
export function matchesTheme(t: Theme, current: Appearance, layout: Layout): boolean {
  if (t.builtIn) {
    const { motion, animations, ...theirs } = normalizeAppearance(t.appearance);
    const { motion: m2, animations: a2, ...ours } = normalizeAppearance(current);
    return stable(theirs) === stable(ours);
  }
  return stable(normalizeAppearance(t.appearance)) === stable(normalizeAppearance(current)) && (!t.layout || t.layout === layout);
}

export interface MotionPreset {
  id: string;
  name: string;
  description: string;
  motion: Motion;
}

export const MOTION_PRESETS: MotionPreset[] = [
  { id: 'lively', name: 'Lively', description: 'Rolling clock, wallpaper that follows the mouse, glow on hover', motion: DEFAULT_MOTION },
  {
    id: 'calm',
    name: 'Calm',
    description: 'Slow drift, soft fades, nothing jumps',
    motion: { ...DEFAULT_MOTION, background: 'slow', clock: 'fade', entrance: 'blur', magnify: false },
  },
  {
    id: 'playful',
    name: 'Playful',
    description: 'Flip clock, faster wallpapers, zoom-in entrance',
    motion: { ...DEFAULT_MOTION, background: 'fast', clock: 'flip', entrance: 'zoom' },
  },
  {
    id: 'still',
    name: 'Still',
    description: 'Nothing moves on its own',
    motion: { background: 'off', clock: 'none', entrance: 'none', hover: false, magnify: false, transitions: false, parallax: false, clickFx: false },
  },
];

export const sameMotion = (a: Motion, b: Motion) => stable(a) === stable(b);
