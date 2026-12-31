import { useEffect, useRef, type RefObject } from 'react';
import { useWallpaperMotion } from '@/hooks/useWallpaperMotion';
import { onPointerFrame } from '@/lib/pointer';
import { seeded } from '@/lib/seeded';

/**
 * "Solar System" wallpaper: an orrery seen at an angle. The Sun glows at the left edge and the eight
 * planets orbit it on a tilted plane, passing in front of it on the near side and behind it on the
 * far side, growing a little as they come closer. Each planet's lit side faces the Sun.
 *
 * How the tilt works without 3D: each orbit is squashed vertically (scale 1 k), an arm rotates inside
 * it, and the planet at the end of the arm turns back and un-squashes itself — so it travels on an
 * ellipse but stays perfectly round. Every moving part of one planet shares the same duration and
 * delay, so they stay in step. See the "Solar System" section in index.css.
 */

type Planet = {
  id: string;
  /** Orbit radius in vmax. */
  r: number;
  /** Diameter in vmin. */
  size: number;
  /** Seconds per orbit. */
  dur: number;
  /** Where on its orbit it starts (0–1, 0 = right of the Sun). */
  phase: number;
  ring?: boolean;
  moon?: boolean;
};

const PLANETS: Planet[] = [
  { id: 'mercury', r: 15, size: 1.1, dur: 16, phase: 0.1 },
  { id: 'venus', r: 21, size: 1.8, dur: 26, phase: 0.86 },
  { id: 'earth', r: 28, size: 1.9, dur: 38, phase: 0.04, moon: true },
  { id: 'mars', r: 35, size: 1.4, dur: 54, phase: 0.2 },
  { id: 'jupiter', r: 51, size: 4.6, dur: 110, phase: 0.93 },
  { id: 'saturn', r: 64, size: 3.8, dur: 160, phase: 0.12, ring: true },
  { id: 'uranus', r: 77, size: 2.6, dur: 220, phase: 0.8 },
  { id: 'neptune', r: 90, size: 2.5, dur: 300, phase: 0.17 },
];

/** How much the orbital plane is squashed (the tilt). Also set as --ss-k for the CSS. */
const K = 0.34;

const r = seeded(2026);

/**
 * Asteroid belt between Mars and Jupiter: seeded dust, denser in the middle of the band. The positions
 * are projected onto the tilted plane here, so each rock stays round instead of being squashed into a
 * dash, and rocks on the near side are a little bigger and brighter.
 */
const BELT = { inner: 41.5, outer: 46.5 };
function beltRocks(count: number, minSize: number, maxSize: number) {
  const mid = (BELT.inner + BELT.outer) / 2;
  const half = (BELT.outer - BELT.inner) / 2;
  return Array.from({ length: count }, () => {
    const a = r() * Math.PI * 2;
    const dist = mid + (r() + r() - 1) * half;
    const near = 1 + 0.25 * Math.sin(a);
    return {
      x: (Math.cos(a) * dist).toFixed(2),
      y: (Math.sin(a) * dist * K).toFixed(2),
      r: ((minSize + r() * (maxSize - minSize)) * near).toFixed(3),
      o: ((0.3 + r() * 0.7) * (0.8 + 0.2 * near)).toFixed(2),
    };
  });
}
const BELT_ROCKS = [...beltRocks(720, 0.03, 0.07), ...beltRocks(60, 0.08, 0.14)];
const BELT_BOX = BELT.outer + 1;

function starTile(tile: number, count: number, size: number) {
  return Array.from({ length: count }, () => {
    const x = Math.round(r() * tile);
    const y = Math.round(r() * tile);
    const s = (size * (0.6 + r() * 0.8)).toFixed(1);
    return `radial-gradient(${s}px ${s}px at ${x}px ${y}px, var(--cs-star), transparent)`;
  }).join(', ');
}

const STARS = [
  { tile: 280, bg: starTile(280, 30, 1.2), dur: 360, opacity: 0.6 },
  { tile: 460, bg: starTile(460, 16, 2), dur: 220, opacity: 0.9 },
];

const TWINKLES = Array.from({ length: 10 }, () => ({
  x: 20 + r() * 80,
  y: r() * 100,
  s: 2 + r() * 2,
  dur: 2.5 + r() * 4,
  delay: -r() * 6,
}));

/** Timing shared by every moving part of one body, so they stay in step. */
const timing = (dur: number, phase: number) =>
  ({ '--ss-dur': `${dur}s`, '--ss-delay': `${-dur * phase}s` }) as React.CSSProperties;

function Body({ p }: { p: Planet }) {
  return (
    <div className="ss-body" style={timing(p.dur, p.phase)}>
      {p.ring && <span className="ss-ring is-back" />}
      <span className={`ss-sphere ss-${p.id}`} />
      <span className="ss-shade" />
      {p.ring && <span className="ss-ring is-front" />}
      {p.moon && (
        <div className="ss-orbit ss-moon-orbit" style={timing(7, 0.2)}>
          <div className="ss-arm">
            <div className="ss-planet ss-moon" style={{ '--ss-r': '1.9vmin', '--ss-size': '0.55vmin' } as React.CSSProperties}>
              <span className="ss-sphere ss-moon-surface" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Tilts the orbital plane with the mouse: towards the top you look down on it more (rounder orbits),
 * towards the bottom more edge-on, and left/right turns it a little. Planets stay round because each
 * one undoes the squash of its own orbit; only transforms change, so it stays cheap.
 */
function useTilt(system: RefObject<HTMLDivElement | null>, enabled: boolean) {
  useEffect(() => {
    const node = system.current;
    if (!enabled || !node) return;
    const squashed = [...node.querySelectorAll<HTMLElement>('.ss-plane, .ss-orbit')];
    const unsquashed = [...node.querySelectorAll<HTMLElement>('.ss-planet')];
    const belt = node.querySelector<SVGSVGElement>('.ss-belt');
    // Own compositor layers: without them, tilting while the whole system also shifts with the
    // mouse repaints every orbit and the 780-dot belt each frame (~20 fps instead of 60).
    const layered = [node, ...squashed, ...(belt ? [belt] : [])];
    for (const el of layered) el.style.willChange = 'transform';
    const off = onPointerFrame(({ x, y }) => {
      const k = K - y * 0.07;
      node.style.rotate = `${(-8 + x * 4).toFixed(2)}deg`;
      for (const el of squashed) el.style.scale = `1 ${k.toFixed(4)}`;
      for (const el of unsquashed) el.style.scale = `1 ${(1 / k).toFixed(4)}`;
      if (belt) belt.style.scale = `1 ${(k / K).toFixed(4)}`;
    });
    return () => {
      off();
      node.style.rotate = '';
      for (const el of [...squashed, ...unsquashed]) el.style.scale = '';
      if (belt) belt.style.scale = '';
      for (const el of layered) el.style.willChange = '';
    };
  }, [system, enabled]);
}

export function SolarBackdrop({ dark }: { dark: boolean }) {
  const systemRef = useRef<HTMLDivElement>(null);
  useTilt(systemRef, useWallpaperMotion().parallax);

  return (
    <div className={`solar-backdrop absolute inset-0 overflow-hidden ${dark ? 'is-dark' : 'is-light'}`}>
      {STARS.map((l, i) => (
        <div key={i} className="absolute -inset-8" data-depth={i === 0 ? 1 : 0.7}>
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
      <div className="absolute inset-0" data-depth="0.85">
        {TWINKLES.map((t, i) => (
          <span
            key={i}
            className="cosmos-twinkle"
            style={{ left: `${t.x}%`, top: `${t.y}%`, width: t.s, height: t.s, '--cs-dur': `${t.dur}s`, '--cs-delay': `${t.delay}s` } as React.CSSProperties}
          />
        ))}
      </div>

      <div className="absolute inset-0" data-depth="0.3">
        <div ref={systemRef} className="ss-system" style={{ '--ss-k': K } as React.CSSProperties}>
          {/* Orbit lines on the squashed plane, behind everything. */}
          <div className="ss-plane">
            {PLANETS.map((p) => (
              <span key={p.id} className="ss-track" style={{ '--ss-r': `${p.r}vmax` } as React.CSSProperties} />
            ))}
          </div>
          <svg
            className="ss-belt"
            viewBox={`${-BELT_BOX} ${-BELT_BOX * K} ${BELT_BOX * 2} ${BELT_BOX * 2 * K}`}
            style={{ '--ss-r': `${BELT_BOX}vmax` } as React.CSSProperties}
            aria-hidden
          >
            {BELT_ROCKS.map((d, i) => (
              <circle key={i} cx={d.x} cy={d.y} r={d.r} opacity={d.o} />
            ))}
          </svg>

          <div className="ss-sun">
            <span className="ss-sun-surface" />
          </div>

          {PLANETS.map((p) => (
            <div key={p.id} className="ss-orbit" style={timing(p.dur, p.phase)}>
              <div className="ss-arm">
                <div className="ss-planet" style={{ '--ss-r': `${p.r}vmax`, '--ss-size': `${p.size}vmin` } as React.CSSProperties}>
                  <Body p={p} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="ss-vignette absolute inset-0" />
    </div>
  );
}
