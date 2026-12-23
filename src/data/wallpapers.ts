export interface Wallpaper {
  id: string;
  name: string;
  /** Text/UI tone that reads well on top of it. */
  tone: 'light' | 'dark';
  /** CSS `background` value (for animated wallpapers, only used as the small preview). */
  css: string;
  /** Rendered live instead of `css`: the time-of-day aurora, or the code-editor backdrop. Both adapt to light/dark. */
  animated?: 'living' | 'code';
}

const mesh = (base: string, ...spots: [string, number, number][]) =>
  [...spots.map(([c, x, y]) => `radial-gradient(at ${x}% ${y}%, ${c} 0px, transparent 55%)`), base].join(', ');

/** Built-in wallpapers: pure CSS, so they're instant and work offline. */
export const WALLPAPERS: Wallpaper[] = [
  {
    id: 'nextab',
    name: 'Living',
    tone: 'light',
    animated: 'living',
    css: mesh('#eef1ff', ['#a5b4fc', 15, 20], ['#f0abfc', 85, 85], ['#67e8f9', 70, 10]),
  },
  {
    id: 'code',
    name: 'Code',
    tone: 'dark',
    animated: 'code',
    css: `radial-gradient(at 15% 10%, #34d39933 0, transparent 50%), repeating-linear-gradient(0deg, #ffffff0d 0 1px, transparent 1px 12px), repeating-linear-gradient(90deg, #ffffff0d 0 1px, transparent 1px 12px), #0b0e14`,
  },
  { id: 'aurora', name: 'Aurora', tone: 'dark', css: mesh('#0b1023', ['#22d3ee', 15, 20], ['#a78bfa', 80, 10], ['#f472b6', 75, 85], ['#34d399', 10, 90]) },
  { id: 'midnight', name: 'Midnight', tone: 'dark', css: mesh('#020617', ['#1e3a8a', 20, 10], ['#1d4ed8', 90, 30], ['#0f172a', 50, 100]) },
  { id: 'sunset', name: 'Sunset', tone: 'dark', css: 'linear-gradient(135deg, #f97316 0%, #ec4899 50%, #7c3aed 100%)' },
  { id: 'ocean', name: 'Ocean', tone: 'dark', css: mesh('#082f49', ['#0ea5e9', 10, 10], ['#14b8a6', 90, 80], ['#1e40af', 70, 10]) },
  { id: 'forest', name: 'Forest', tone: 'dark', css: mesh('#052e16', ['#15803d', 20, 80], ['#65a30d', 85, 20], ['#064e3b', 50, 50]) },
  { id: 'ember', name: 'Ember', tone: 'dark', css: mesh('#1c0a0a', ['#dc2626', 15, 85], ['#f59e0b', 85, 15], ['#7f1d1d', 60, 60]) },
  { id: 'graphite', name: 'Graphite', tone: 'dark', css: mesh('#111827', ['#374151', 20, 20], ['#4b5563', 80, 80], ['#1f2937', 80, 10]) },
  { id: 'peach', name: 'Peach', tone: 'light', css: mesh('#fff7ed', ['#fdba74', 10, 10], ['#fda4af', 90, 30], ['#fde68a', 40, 95]) },
  { id: 'lavender', name: 'Lavender', tone: 'light', css: mesh('#f5f3ff', ['#c4b5fd', 15, 15], ['#f0abfc', 85, 75], ['#a5b4fc', 80, 10]) },
  { id: 'mint', name: 'Mint', tone: 'light', css: mesh('#f0fdf4', ['#86efac', 10, 80], ['#67e8f9', 85, 15], ['#d9f99d', 60, 60]) },
  { id: 'sky', name: 'Sky', tone: 'light', css: 'linear-gradient(180deg, #bae6fd 0%, #e0f2fe 55%, #f8fafc 100%)' },
];

export const getWallpaper = (id: string) => WALLPAPERS.find((w) => w.id === id) ?? WALLPAPERS[0];

/** Picks a random wallpaper whose tone matches the current light/dark mode. */
export function randomWallpaper(dark: boolean): Wallpaper {
  const pool = WALLPAPERS.filter((w) => !w.animated && w.tone === (dark ? 'dark' : 'light'));
  return pool[Math.floor(Math.random() * pool.length)];
}
