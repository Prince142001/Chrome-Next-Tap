/**
 * "Liquid" wallpaper: glossy colour blobs that merge and split like liquid (a gooey SVG filter with
 * a specular highlight), with glass bubbles slowly rising through them.
 *
 * The gooey layer is drawn at 40% size and scaled up — the shapes are soft anyway, and it keeps the
 * filter cheap enough to run every frame.
 */

const BLOBS = [
  { x: -6, y: -8, size: 24, color: 'var(--lq-a)', path: 'a', dur: 30, delay: 0 },
  { x: 64, y: -10, size: 21, color: 'var(--lq-b)', path: 'b', dur: 34, delay: -6 },
  { x: 76, y: 58, size: 25, color: 'var(--lq-c)', path: 'c', dur: 32, delay: -12 },
  { x: -4, y: 64, size: 22, color: 'var(--lq-d)', path: 'd', dur: 38, delay: -4 },
  { x: 44, y: 78, size: 13, color: 'var(--color-accent)', path: 'c', dur: 26, delay: -15 },
  { x: 90, y: 26, size: 11, color: 'var(--lq-e)', path: 'b', dur: 28, delay: -9 },
  { x: 30, y: 4, size: 11, color: 'var(--lq-c)', path: 'd', dur: 36, delay: -20 },
] as const;

/** Deterministic bubbles: left %, diameter px, rise time s, start offset s, sway px. */
const BUBBLES: [number, number, number, number, number][] = [
  [6, 46, 32, 0, 18],
  [17, 18, 22, -8, 10],
  [28, 70, 44, -20, 26],
  [41, 24, 26, -3, 14],
  [52, 38, 36, -27, 20],
  [63, 14, 20, -12, 8],
  [72, 58, 40, -6, 24],
  [83, 22, 28, -17, 12],
  [92, 34, 34, -24, 16],
];

export function LiquidBackdrop({ dark }: { dark: boolean }) {
  return (
    <div className={`liquid-backdrop absolute inset-0 overflow-hidden ${dark ? 'is-dark' : 'is-light'}`}>
      <svg width="0" height="0" className="absolute" aria-hidden>
        <defs>
          <filter id="liquid-goo" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="14" result="blur" />
            <feColorMatrix in="blur" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" result="goo" />
            <feGaussianBlur in="goo" stdDeviation="8" result="bump" />
            <feSpecularLighting in="bump" surfaceScale="5" specularConstant="0.9" specularExponent="28" lightingColor="#ffffff" result="spec">
              <feDistantLight azimuth="235" elevation="52" />
            </feSpecularLighting>
            <feComposite in="spec" in2="goo" operator="in" result="shine" />
            <feComposite in="goo" in2="shine" operator="arithmetic" k1="0" k2="1" k3="0.55" k4="0" />
          </filter>
        </defs>
      </svg>

      {/* Soft colour wash behind the liquid, so the gaps aren't flat. */}
      <div className="liquid-wash absolute inset-0" />

      <div className="absolute inset-0" data-depth="0.6">
        <div className="liquid-goo">
          {BLOBS.map((b, i) => (
            <div
              key={i}
              className={`liquid-blob lq-path-${b.path}`}
              style={
                {
                  left: `${b.x}%`,
                  top: `${b.y}%`,
                  width: `${b.size}vmax`,
                  height: `${b.size}vmax`,
                  background: b.color,
                  '--lq-dur': `${b.dur}s`,
                  '--lq-delay': `${b.delay}s`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      </div>

      <div className="absolute inset-0" data-depth="0.25">
        {BUBBLES.map(([left, size, dur, delay, sway], i) => (
          <span
            key={i}
            className="liquid-bubble"
            style={
              {
                left: `${left}%`,
                width: size,
                height: size,
                '--lq-dur': `${dur}s`,
                '--lq-delay': `${delay}s`,
                '--lq-sway': `${sway}px`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      <div className="liquid-sheen absolute inset-0" />
    </div>
  );
}
