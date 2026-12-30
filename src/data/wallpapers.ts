export interface Wallpaper {
  id: string;
  name: string;
  /** Text/UI tone that reads well on top of it. */
  tone: 'light' | 'dark';
  /** CSS `background` value (for animated wallpapers, only used as the small preview). */
  css: string;
  /** Rendered live instead of `css`: the time-of-day aurora, or the code-editor backdrop. Both adapt to light/dark. */
  animated?: 'living' | 'code' | 'hacker' | 'neon' | 'studio' | 'creator' | 'liquid' | 'rain' | 'cosmos' | 'blossom' | 'solar';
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
  {
    id: 'terminal',
    name: 'Hacker',
    tone: 'dark',
    animated: 'hacker',
    css: `repeating-linear-gradient(0deg, #00000059 0 1px, transparent 1px 3px), radial-gradient(at 50% 40%, #22c55e40 0, transparent 60%), #020702`,
  },
  {
    id: 'neon',
    name: 'Neon',
    tone: 'dark',
    animated: 'neon',
    css: `linear-gradient(#22d3ee55 1px, transparent 1px) 0 0 / 14px 10px, linear-gradient(90deg, #ec489955 1px, transparent 1px) 0 0 / 14px 10px, radial-gradient(at 50% 55%, #ec489999 0, transparent 45%), linear-gradient(#0a0118, #2d0a4e)`,
  },
  {
    id: 'studio',
    name: 'Studio',
    tone: 'dark',
    animated: 'studio',
    css: `radial-gradient(#ffffff1a 1px, transparent 1.5px) 0 0 / 22px 22px, ${mesh('#111114', ['#f97316aa', 12, 18], ['#8b5cf6aa', 88, 12], ['#06b6d4aa', 80, 88], ['#ec4899aa', 18, 92])}`,
  },
  {
    id: 'creator',
    name: 'Creator',
    tone: 'dark',
    animated: 'creator',
    css: `linear-gradient(90deg, transparent 32.8%, #ffffff22 33% 33.3%, transparent 33.5% 66.5%, #ffffff22 66.7% 67%, transparent 67.2%), linear-gradient(transparent 32.8%, #ffffff22 33% 33.3%, transparent 33.5% 66.5%, #ffffff22 66.7% 67%, transparent 67.2%), ${mesh('#0a0a0a', ['#ef4444aa', 15, 25], ['#f97316aa', 85, 10], ['#db2777aa', 85, 85])}`,
  },
  {
    id: 'liquid',
    name: 'Liquid',
    tone: 'dark',
    animated: 'liquid',
    css: `radial-gradient(circle at 30% 30%, #ffffff55 0 6%, transparent 7%), radial-gradient(circle at 72% 64%, #ffffff40 0 4%, transparent 5%), ${mesh('#0a1030', ['#3b82f6', 20, 25], ['#a855f7', 80, 20], ['#ec4899', 70, 85], ['#22d3ee', 15, 85])}`,
  },
  {
    id: 'rain',
    name: 'Lo-fi Rain',
    tone: 'dark',
    animated: 'rain',
    css: `radial-gradient(circle at 30% 30%, #ffffff40 0 2%, transparent 3%), radial-gradient(circle at 64% 22%, #ffffff33 0 1.5%, transparent 2.5%), radial-gradient(circle at 20% 75%, #fbbf2466 0, transparent 16%), radial-gradient(circle at 70% 70%, #60a5fa55 0, transparent 14%), radial-gradient(ellipse at 0% 100%, #f59e0b55 0, transparent 50%), linear-gradient(#0b1020, #1d1730 55%, #2b1b20)`,
  },
  {
    id: 'cosmos',
    name: 'Cosmos',
    tone: 'dark',
    animated: 'cosmos',
    css: `radial-gradient(1px 1px at 20% 20%, #fff, transparent), radial-gradient(1.5px 1.5px at 70% 30%, #fff, transparent), radial-gradient(1px 1px at 45% 55%, #fff, transparent), radial-gradient(1px 1px at 85% 12%, #fff, transparent), radial-gradient(circle at 80% 130%, #6366f1 0 38%, #a78bfa55 41%, transparent 55%), radial-gradient(ellipse at 25% 35%, #7c3aed44, transparent 55%), linear-gradient(#02010a, #0d0b2a)`,
  },
  {
    id: 'solar',
    name: 'Solar System',
    tone: 'dark',
    animated: 'solar',
    css: `radial-gradient(circle at 2% 56%, #fffbea 0 4%, #fbbf24 7%, #f97316 9.5%, #f9731640 14%, transparent 30%), radial-gradient(circle at 34% 66%, #3b82f6 0 1.6%, transparent 2.1%), radial-gradient(circle at 58% 40%, #d8b48c 0 3.2%, transparent 3.7%), radial-gradient(circle at 80% 63%, #e8d29a 0 2.5%, transparent 3%), radial-gradient(ellipse 42% 15% at 2% 56%, transparent 96%, #ffffff33 97.5%, transparent 99%), radial-gradient(ellipse 64% 23% at 2% 56%, transparent 97%, #ffffff2b 98.2%, transparent 99.4%), radial-gradient(ellipse 86% 31% at 2% 56%, transparent 97.6%, #ffffff24 98.6%, transparent 99.6%), linear-gradient(#02030a, #0a0a1f)`,
  },
  {
    id: 'blossom',
    name: 'Blossom',
    tone: 'light',
    animated: 'blossom',
    css: mesh('#fff1f6', ['#f9a8d4', 10, 15], ['#fbcfe8', 90, 20], ['#f5d0fe', 75, 90], ['#fecdd3', 15, 85]),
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
