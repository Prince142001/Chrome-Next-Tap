import { useId } from 'react';

interface Props {
  size?: number;
  className?: string;
  /** Use the fixed brand gradient instead of following the theme's accent colour. */
  brand?: boolean;
}

/**
 * The NexTab "N›" mark on its dark tile. In the app the N follows the theme's accent colour (deep at
 * the bottom-left, light at the top-right), so the logo fits every theme. The same shapes as
 * brand/nextab-icon.svg.
 */
export function Logo({ size = 30, className, brand = false }: Props) {
  const id = useId().replace(/:/g, '');
  const stops = brand
    ? [
        ['0', '#7C3AED'],
        ['0.45', '#6366F1'],
        ['1', '#22D3EE'],
      ]
    : [
        ['0', 'color-mix(in oklch, var(--color-accent) 80%, black)'],
        ['0.45', 'var(--color-accent)'],
        ['1', 'color-mix(in oklch, var(--color-accent) 55%, white)'],
      ];

  return (
    <svg viewBox="0 0 128 128" width={size} height={size} className={className} aria-hidden>
      <defs>
        <linearGradient id={`${id}g`} x1="26" y1="98" x2="70" y2="30" gradientUnits="userSpaceOnUse">
          {stops.map(([offset, color]) => (
            <stop key={offset} offset={offset} style={{ stopColor: color }} />
          ))}
        </linearGradient>
        <linearGradient id={`${id}t`} x1="0" y1="0" x2="0" y2="128" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#171C38" />
          <stop offset="1" stopColor="#0B0E1C" />
        </linearGradient>
        <radialGradient id={`${id}r`} cx="52" cy="58" r="64" gradientUnits="userSpaceOnUse">
          <stop offset="0" style={{ stopColor: brand ? '#6366F1' : 'var(--color-accent)', stopOpacity: 0.28 }} />
          <stop offset="1" style={{ stopColor: brand ? '#6366F1' : 'var(--color-accent)', stopOpacity: 0 }} />
        </radialGradient>
      </defs>
      <rect width="128" height="128" rx="28" fill={`url(#${id}t)`} />
      <rect width="128" height="128" rx="28" fill={`url(#${id}r)`} />
      <rect x="0.75" y="0.75" width="126.5" height="126.5" rx="27.25" fill="none" stroke="#fff" strokeOpacity="0.09" strokeWidth="1.5" />
      <g transform="translate(-1 0)" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M28 92V36l36 56V36" stroke={`url(#${id}g)`} strokeWidth="13" />
        <path d="M82 44l20 20-20 20" stroke="#fff" strokeWidth="12" />
      </g>
    </svg>
  );
}
