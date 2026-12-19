export type ThemeMode = 'light' | 'dark' | 'system';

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
}

export interface Theme {
  id: string;
  name: string;
  appearance: Appearance;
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
};

const theme = (id: string, name: string, patch: Partial<Appearance>): Theme => ({
  id,
  name,
  appearance: { ...DEFAULT_APPEARANCE, ...patch },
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
  }),
  theme('glass', 'Glassmorphism', {
    mode: 'dark',
    background: { type: 'preset', id: 'aurora' },
    surfaceOpacity: 22,
    blur: 28,
    overlay: 0,
    accent: '#a78bfa',
  }),
];

export const ACCENT_SWATCHES = ['#6366f1', '#3b82f6', '#06b6d4', '#10b981', '#84cc16', '#f59e0b', '#f97316', '#ef4444', '#ec4899', '#a855f7', '#111827'];

export const sameAppearance = (a: Appearance, b: Appearance) => JSON.stringify(a) === JSON.stringify(b);
