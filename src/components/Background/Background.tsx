import { useEffect, useRef, useState, type RefObject } from 'react';
import { getWallpaper, randomWallpaper } from '@/data/wallpapers';
import type { Background as BackgroundValue } from '@/data/themes';
import { useDayPhase, type DayPhase } from '@/hooks/useDayPhase';
import { useImageUrl } from '@/hooks/useImageUrl';
import { useResolvedDark } from '@/hooks/useResolvedDark';
import { useWallpaperMotion } from '@/hooks/useWallpaperMotion';
import { onPointerFrame } from '@/lib/pointer';
import { useSettings } from '@/store/settings';
import { useUI } from '@/store/ui';
import { BlossomBackdrop } from './BlossomBackdrop';
import { INTERACTIVE, clickFxFor, spawnClickFx, type ClickFx } from './clickEffects';
import { CodeBackdrop } from './CodeBackdrop';
import { CosmosBackdrop } from './CosmosBackdrop';
import { CreatorBackdrop } from './CreatorBackdrop';
import { HackerBackdrop } from './HackerBackdrop';
import { LiquidBackdrop } from './LiquidBackdrop';
import { NeonBackdrop } from './NeonBackdrop';
import { RainBackdrop } from './RainBackdrop';
import { SolarBackdrop } from './SolarBackdrop';
import { StudioBackdrop } from './StudioBackdrop';

/** Base colour + three aurora colours for each part of the day. */
const PALETTES: Record<'light' | 'dark', Record<DayPhase, [string, string, string, string]>> = {
  dark: {
    dawn: ['#120a16', '#9d174d', '#c2410c', '#6d28d9'],
    day: ['#060a1a', '#1d4ed8', '#0891b2', '#7c3aed'],
    dusk: ['#120814', '#c2410c', '#be185d', '#5b21b6'],
    night: ['#05061a', '#4338ca', '#7e22ce', '#0891b2'],
  },
  light: {
    dawn: ['#fff6f3', '#fecdd3', '#fed7aa', '#e9d5ff'],
    day: ['#f4f7ff', '#bfdbfe', '#a5f3fc', '#ddd6fe'],
    dusk: ['#fff4ee', '#fed7aa', '#fbcfe8', '#ddd6fe'],
    night: ['#eef1ff', '#c7d2fe', '#ddd6fe', '#a5f3fc'],
  },
};

/** The default "Living" backdrop: drifting aurora whose palette follows the time of day. */
function LivingBackdrop({ dark }: { dark: boolean }) {
  const phase = useDayPhase();
  const [base, a, b, c] = PALETTES[dark ? 'dark' : 'light'][phase];
  const opacity = dark ? 0.7 : 0.85;
  return (
    <div className="absolute inset-0 transition-colors duration-[3000ms]" style={{ backgroundColor: base }}>
      <div className="absolute inset-0" data-depth="0.8">
        <div className="aurora-blob -top-[30vmax] -left-[20vmax]" style={{ '--blob': a, opacity } as React.CSSProperties} />
        <div className="aurora-blob -right-[25vmax] -bottom-[35vmax]" style={{ '--blob': b, opacity } as React.CSSProperties} />
        <div className="aurora-blob top-[10vh] left-[30vw]" style={{ '--blob': c, opacity: opacity * 0.7 } as React.CSSProperties} />
      </div>
    </div>
  );
}

/** Pixels a layer with data-depth="1" moves when the mouse is at the edge of the window. */
const PARALLAX_SHIFT = 26;

/**
 * Moves every [data-depth] layer of the wallpaper with the (smoothed) mouse, farther layers more,
 * like looking through a window: data-depth="x" or "x y" (separate horizontal/vertical depth).
 */
function useParallax(root: RefObject<HTMLDivElement | null>, enabled: boolean, layerKey: string) {
  useEffect(() => {
    const node = root.current;
    if (!enabled || !node) return;
    const layers = [...node.querySelectorAll<HTMLElement>('[data-depth]')].map((el) => {
      const [dx, dy = dx] = el.dataset.depth!.split(' ').map(Number);
      return { el, dx: dx * PARALLAX_SHIFT, dy: dy * PARALLAX_SHIFT };
    });
    const off = onPointerFrame(({ x, y }) => {
      for (const l of layers) l.el.style.transform = `translate3d(${(x * l.dx).toFixed(2)}px, ${(y * l.dy).toFixed(2)}px, 0)`;
    });
    return () => {
      off();
      for (const l of layers) l.el.style.transform = '';
    };
  }, [root, enabled, layerKey]);
}

/** True when the element holds text itself (clicking it is for selecting text, not the wallpaper). */
const holdsText = (el: Element) => [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim());

/** Plays the wallpaper's click effect when you click an empty spot of the page. */
function useClickEffects(layer: RefObject<HTMLDivElement | null>, kind: ClickFx | null) {
  useEffect(() => {
    if (!kind) return;
    const onDown = (e: PointerEvent) => {
      const target = e.target as Element | null;
      if (e.button !== 0 || !layer.current || !target?.closest) return;
      if (useUI.getState().settingsOpen || target.closest(INTERACTIVE) || holdsText(target) || document.querySelector('[data-modal]')) return;
      spawnClickFx(layer.current, kind, e.clientX, e.clientY);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [layer, kind]);
}

/** Fine film grain for a tactile, printed feel. */
const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 1 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>',
)}")`;

function ImageLayer({ src }: { src: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <img
      src={src}
      alt=""
      onLoad={() => setLoaded(true)}
      className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
    />
  );
}

function Layer({ bg, dark }: { bg: BackgroundValue; dark: boolean }) {
  const uploadedUrl = useImageUrl(bg.type === 'image' ? bg.imageId : undefined);

  switch (bg.type) {
    case 'preset': {
      const w = getWallpaper(bg.id);
      if (w.animated === 'living') return <LivingBackdrop dark={dark} />;
      if (w.animated === 'code') return <CodeBackdrop dark={dark} />;
      if (w.animated === 'hacker') return <HackerBackdrop dark={dark} />;
      if (w.animated === 'studio') return <StudioBackdrop dark={dark} />;
      if (w.animated === 'creator') return <CreatorBackdrop dark={dark} />;
      if (w.animated === 'neon') return <NeonBackdrop dark={dark} />;
      if (w.animated === 'liquid') return <LiquidBackdrop dark={dark} />;
      if (w.animated === 'rain') return <RainBackdrop dark={dark} />;
      if (w.animated === 'cosmos') return <CosmosBackdrop dark={dark} />;
      if (w.animated === 'blossom') return <BlossomBackdrop dark={dark} />;
      if (w.animated === 'solar') return <SolarBackdrop dark={dark} />;
      // Still wallpapers float gently with the mouse; the extra bleed keeps the edges covered.
      return <div className="absolute -inset-10" data-depth="0.5" style={{ background: w.css }} />;
    }
    case 'color':
      return <div className="absolute inset-0" style={{ backgroundColor: bg.color }} />;
    case 'gradient':
      return <div className="absolute -inset-10" data-depth="0.5" style={{ background: `linear-gradient(${bg.angle}deg, ${bg.from}, ${bg.to})` }} />;
    case 'image': {
      const src = bg.imageId ? uploadedUrl : bg.url;
      return (
        <div className="absolute -inset-10" data-depth="0.5">
          <div className="absolute inset-0 bg-slate-300 dark:bg-slate-900" />
          {src && <ImageLayer key={src} src={src} />}
        </div>
      );
    }
  }
}

export function Background() {
  const { background, randomWallpaper: random, overlay, grain } = useSettings((s) => s.appearance);
  const dark = useResolvedDark();
  const motion = useWallpaperMotion();
  // Chosen once per new tab, so it doesn't change while you're looking at it.
  const [randomId] = useState(() => randomWallpaper(dark).id);
  const bg: BackgroundValue = random ? { type: 'preset', id: randomId } : background;
  const rootRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);

  useParallax(rootRef, motion.parallax, `${JSON.stringify(bg)}:${dark}`);
  useClickEffects(fxRef, motion.clickFx ? clickFxFor(bg.type === 'preset' ? getWallpaper(bg.id) : null) : null);

  return (
    // data-idle-keep: the wallpaper stays when the page fades to the idle screen.
    <div ref={rootRef} aria-hidden data-idle-keep className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <Layer bg={bg} dark={dark} />
      {overlay > 0 && (
        <div
          className="absolute inset-0"
          style={{ backgroundColor: dark ? `rgb(0 0 0 / ${overlay / 100})` : `rgb(255 255 255 / ${overlay / 100})` }}
        />
      )}
      <div ref={fxRef} className={`fx-layer absolute inset-0 overflow-hidden ${dark ? 'is-dark' : 'is-light'}`} />
      {grain && (
        <div className="absolute inset-0 mix-blend-overlay" style={{ backgroundImage: GRAIN, opacity: dark ? 0.35 : 0.5 }} />
      )}
    </div>
  );
}
