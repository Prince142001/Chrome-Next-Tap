import { seeded } from '@/lib/seeded';

/**
 * "Lo-fi Rain" wallpaper: looking out of a rainy window at a blurred city at night, with a warm desk
 * lamp glowing in the corner. Drops cling to the glass, and every few seconds one runs down it.
 */

const r = seeded(11);

/** Blurred city lights (bokeh) behind the glass: left %, top %, size px, warm?, twinkles? */
const LIGHTS = Array.from({ length: 30 }, () => ({
  x: r() * 100,
  y: 42 + r() * 50,
  s: 30 + r() ** 1.6 * 150,
  warm: r() < 0.6,
  twinkle: r() < 0.35,
  dur: 3 + r() * 5,
  delay: -r() * 8,
  o: 0.35 + r() * 0.5,
}));

/** Drops resting on the glass. */
const DROPS = Array.from({ length: 80 }, () => ({ x: r() * 100, y: r() * 100, s: 4 + r() ** 2 * 14 }));

/** Drops that run down the glass, leaving a wet trail. */
const RUNNERS = Array.from({ length: 14 }, () => ({
  x: 2 + r() * 96,
  y: -10 + r() * 50,
  s: 9 + r() * 7,
  dur: 7 + r() * 11,
  delay: -r() * 18,
}));

export function RainBackdrop({ dark }: { dark: boolean }) {
  return (
    <div className={`rain-backdrop absolute inset-0 overflow-hidden ${dark ? 'is-dark' : 'is-light'}`}>
      {/* Parallax like a real window: the city moves with your view, the drops on the glass don't. */}
      <div className="absolute inset-0" data-depth="1">
        {LIGHTS.map((l, i) => (
          <span
            key={i}
            className={`rain-light ${l.twinkle ? 'is-twinkle' : ''}`}
            style={
              {
                left: `${l.x}%`,
                top: `${l.y}%`,
                width: l.s,
                height: l.s,
                opacity: l.o,
                background: `radial-gradient(circle, var(${l.warm ? '--rn-warm' : '--rn-cool'}) 0%, transparent 68%)`,
                '--rn-dur': `${l.dur}s`,
                '--rn-delay': `${l.delay}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Rain falling outside. */}
      <div className="absolute inset-0" data-depth="0.55">
        <div className="rain-streaks-wrap">
          <div className="rain-streaks" />
        </div>
      </div>

      <div className="rain-lamp absolute inset-0" />
      <div className="rain-fog absolute -inset-8" data-depth="0.4" />

      {DROPS.map((d, i) => (
        <span key={i} className="rain-drop" style={{ left: `${d.x}%`, top: `${d.y}%`, width: d.s, height: d.s * 1.1 }} />
      ))}

      {RUNNERS.map((d, i) => (
        <span
          key={i}
          className="rain-runner"
          style={
            {
              left: `${d.x}%`,
              top: `${d.y}%`,
              width: d.s,
              height: d.s * 1.25,
              '--rn-dur': `${d.dur}s`,
              '--rn-delay': `${d.delay}s`,
            } as React.CSSProperties
          }
        />
      ))}

      <div className="rain-vignette absolute inset-0" />
    </div>
  );
}
