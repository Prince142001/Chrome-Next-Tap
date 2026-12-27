/** "#6366f1" → "99 102 241" (for rgb(var(--x) / alpha) in CSS). */
export function hexToRgbChannels(hex: string): string {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
  const n = parseInt(full, 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

/** Is this a light colour (one that needs dark text on top)? */
export function isLightColor(hex: string): boolean {
  const [r, g, b] = hexToRgbChannels(hex).split(' ').map(Number);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.55;
}
