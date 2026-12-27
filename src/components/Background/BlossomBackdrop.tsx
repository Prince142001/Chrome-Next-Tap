import { seeded } from '@/lib/seeded';

/**
 * "Blossom" wallpaper: the soft pink gradient with cherry petals drifting down. Each petal sways on
 * its way down (outer element) and flutters in 3D as it goes (inner element).
 */

const r = seeded(7);
const SHADES = ['var(--bl-a)', 'var(--bl-b)', 'var(--bl-c)'];

const PETALS = Array.from({ length: 26 }, () => ({
  x: r() * 100,
  s: 14 + r() * 13,
  fall: 14 + r() * 14,
  delay: -r() * 28,
  sway: 30 + r() * 90,
  spin: 3 + r() * 4,
  shade: SHADES[Math.floor(r() * SHADES.length)],
  o: 0.75 + r() * 0.25,
}));

export function BlossomBackdrop({ dark }: { dark: boolean }) {
  return (
    <div className={`blossom-backdrop absolute inset-0 overflow-hidden ${dark ? 'is-dark' : 'is-light'}`}>
      {PETALS.map((p, i) => (
        <span
          key={i}
          className="petal-fall"
          style={
            {
              left: `${p.x}%`,
              opacity: p.o,
              '--pt-fall': `${p.fall}s`,
              '--pt-delay': `${p.delay}s`,
              '--pt-sway': `${p.sway}px`,
            } as React.CSSProperties
          }
        >
          <span
            className="petal"
            style={{ width: p.s, height: p.s * 0.78, background: p.shade, '--pt-spin': `${p.spin}s` } as React.CSSProperties}
          />
        </span>
      ))}
    </div>
  );
}
