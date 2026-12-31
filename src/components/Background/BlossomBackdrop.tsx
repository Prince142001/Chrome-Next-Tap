import { useEffect, useRef, type RefObject } from 'react';
import { useWallpaperMotion } from '@/hooks/useWallpaperMotion';
import { onPointerFrame, pointerFrame } from '@/lib/pointer';
import { seeded } from '@/lib/seeded';

/**
 * "Blossom" wallpaper: the soft pink gradient with cherry petals drifting down. Each petal sways on
 * its way down (outer element) and flutters in 3D as it goes (inner element). Petals near the mouse
 * are blown aside (middle element) and drift back onto their path once it has passed.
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

/** Petals within this many px of the mouse are pushed away… */
const REACH = 150;
/** …by up to this many px. */
const PUSH = 90;

/**
 * Pushes petals away from the mouse. Runs its own frame loop while the mouse is over the page (the
 * petals keep falling into it even when it's still) and until the last petal has drifted back.
 */
function usePetalWind(field: RefObject<HTMLDivElement | null>, enabled: boolean) {
  useEffect(() => {
    const node = field.current;
    if (!enabled || !node) return;
    const petals = [...node.querySelectorAll<HTMLElement>('.petal-fall')].map((fall, i) => ({
      fall,
      push: fall.firstElementChild as HTMLElement,
      // The column a petal can be in (it sways around its x), to skip measuring petals far away.
      column: PETALS[i].x / 100,
      band: PETALS[i].sway / 2 + PETALS[i].s + REACH,
      x: 0,
      y: 0,
    }));
    let raf = 0;

    const step = () => {
      const { clientX, clientY } = pointerFrame();
      let moving = false;
      for (const p of petals) {
        let tx = 0;
        let ty = 0;
        if (clientX !== null && clientY !== null && Math.abs(clientX - p.column * innerWidth) < p.band) {
          const box = p.fall.getBoundingClientRect();
          const dx = box.left + box.width / 2 - clientX;
          const dy = box.top + box.height / 2 - clientY;
          const dist = Math.hypot(dx, dy);
          if (dist < REACH && dist > 0.5) {
            const strength = (1 - dist / REACH) ** 2 * PUSH;
            tx = (dx / dist) * strength;
            ty = (dy / dist) * strength;
          }
        }
        // Blown away quickly, drifting back slowly.
        const ease = tx || ty ? 0.16 : 0.035;
        p.x += (tx - p.x) * ease;
        p.y += (ty - p.y) * ease;
        if (Math.abs(p.x) > 0.1 || Math.abs(p.y) > 0.1) moving = true;
        p.push.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
      }
      raf = moving || clientX !== null ? requestAnimationFrame(step) : 0;
    };

    // Keeps the shared pointer tracking alive, and restarts the loop when the mouse comes back.
    const off = onPointerFrame(() => {
      if (!raf) raf = requestAnimationFrame(step);
    });
    return () => {
      off();
      cancelAnimationFrame(raf);
      for (const p of petals) p.push.style.transform = '';
    };
  }, [field, enabled]);
}

export function BlossomBackdrop({ dark }: { dark: boolean }) {
  const fieldRef = useRef<HTMLDivElement>(null);
  usePetalWind(fieldRef, useWallpaperMotion().parallax);

  return (
    <div ref={fieldRef} className={`blossom-backdrop absolute inset-0 overflow-hidden ${dark ? 'is-dark' : 'is-light'}`}>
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
          <span className="petal-push">
            <span
              className="petal"
              style={{ width: p.s, height: p.s * 0.78, background: p.shade, '--pt-spin': `${p.spin}s` } as React.CSSProperties}
            />
          </span>
        </span>
      ))}
    </div>
  );
}
