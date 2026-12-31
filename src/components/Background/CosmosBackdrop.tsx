import { seeded } from '@/lib/seeded';

/**
 * "Cosmos" wallpaper: deep space with three layers of stars drifting at different speeds (parallax),
 * slow nebula clouds, a turning planet rising over the bottom edge and the odd shooting star.
 *
 * Star layers are tiled backgrounds moved with transform by exactly one tile, so the loop is seamless
 * and runs on the compositor.
 */

const r = seeded(42);

/** One tile of random stars as a CSS background. */
function starTile(tile: number, count: number, size: number) {
  return Array.from({ length: count }, () => {
    const x = Math.round(r() * tile);
    const y = Math.round(r() * tile);
    const s = (size * (0.6 + r() * 0.8)).toFixed(1);
    return `radial-gradient(${s}px ${s}px at ${x}px ${y}px, var(--cs-star), transparent)`;
  }).join(', ');
}

const LAYERS = [
  { tile: 260, bg: starTile(260, 34, 1.2), dur: 240, opacity: 0.55 },
  { tile: 380, bg: starTile(380, 22, 1.8), dur: 150, opacity: 0.8 },
  { tile: 520, bg: starTile(520, 12, 2.6), dur: 90, opacity: 1 },
];

/** Brighter stars that twinkle. */
const TWINKLES = Array.from({ length: 14 }, () => ({
  x: r() * 100,
  y: r() * 75,
  s: 2 + r() * 2.5,
  dur: 2.5 + r() * 4,
  delay: -r() * 6,
}));

/** Shooting stars: top %, left %, length px, cycle s, offset s. Visible only for a moment of each cycle. */
const METEORS: [number, number, number, number, number][] = [
  [8, 78, 160, 13, -2],
  [22, 54, 120, 19, -11],
  [4, 34, 190, 29, -21],
];

/** Parallax depth of each star layer: the small, faint stars are the farthest away and move most. */
const LAYER_DEPTH = [1, 0.7, 0.45];

export function CosmosBackdrop({ dark }: { dark: boolean }) {
  return (
    <div className={`cosmos-backdrop absolute inset-0 overflow-hidden ${dark ? 'is-dark' : 'is-light'}`}>
      <div className="absolute inset-0" data-depth="1">
        <div className="cosmos-nebula cosmos-nebula-a" />
        <div className="cosmos-nebula cosmos-nebula-b" />
      </div>

      {LAYERS.map((l, i) => (
        <div key={i} className="absolute -inset-8" data-depth={LAYER_DEPTH[i]}>
          <div
            className="cosmos-stars"
            style={
              {
                backgroundImage: l.bg,
                backgroundSize: `${l.tile}px ${l.tile}px`,
                opacity: l.opacity,
                '--cs-tile': `${l.tile}px`,
                '--cs-dur': `${l.dur}s`,
              } as React.CSSProperties
            }
          />
        </div>
      ))}

      <div className="absolute inset-0" data-depth="0.8">
        {TWINKLES.map((t, i) => (
          <span
            key={i}
            className="cosmos-twinkle"
            style={
              {
                left: `${t.x}%`,
                top: `${t.y}%`,
                width: t.s,
                height: t.s,
                '--cs-dur': `${t.dur}s`,
                '--cs-delay': `${t.delay}s`,
              } as React.CSSProperties
            }
          />
        ))}

        {METEORS.map(([top, left, len, dur, delay], i) => (
          <span
            key={i}
            className="cosmos-meteor"
            style={{ top: `${top}%`, left: `${left}%`, width: len, '--cs-dur': `${dur}s`, '--cs-delay': `${delay}s` } as React.CSSProperties}
          />
        ))}
      </div>

      {/* The planet is the nearest thing, so it moves least. */}
      <div className="absolute inset-0" data-depth="0.2">
        <div className="cosmos-planet">
          <div className="cosmos-surface" />
          <div className="cosmos-shade" />
        </div>
      </div>
    </div>
  );
}
