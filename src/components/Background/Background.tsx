import { useState } from 'react';
import { getWallpaper, randomWallpaper } from '@/data/wallpapers';
import type { Background as BackgroundValue } from '@/data/themes';
import { useDayPhase, type DayPhase } from '@/hooks/useDayPhase';
import { useImageUrl } from '@/hooks/useImageUrl';
import { useResolvedDark } from '@/hooks/useResolvedDark';
import { useSettings } from '@/store/settings';
import { BlossomBackdrop } from './BlossomBackdrop';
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
      <div className="aurora-blob -top-[30vmax] -left-[20vmax]" style={{ '--blob': a, opacity } as React.CSSProperties} />
      <div className="aurora-blob -right-[25vmax] -bottom-[35vmax]" style={{ '--blob': b, opacity } as React.CSSProperties} />
      <div className="aurora-blob top-[10vh] left-[30vw]" style={{ '--blob': c, opacity: opacity * 0.7 } as React.CSSProperties} />
    </div>
  );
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
      return <div className="absolute inset-0" style={{ background: w.css }} />;
    }
    case 'color':
      return <div className="absolute inset-0" style={{ backgroundColor: bg.color }} />;
    case 'gradient':
      return <div className="absolute inset-0" style={{ background: `linear-gradient(${bg.angle}deg, ${bg.from}, ${bg.to})` }} />;
    case 'image': {
      const src = bg.imageId ? uploadedUrl : bg.url;
      return (
        <>
          <div className="absolute inset-0 bg-slate-300 dark:bg-slate-900" />
          {src && <ImageLayer key={src} src={src} />}
        </>
      );
    }
  }
}

export function Background() {
  const { background, randomWallpaper: random, overlay, grain } = useSettings((s) => s.appearance);
  const dark = useResolvedDark();
  // Chosen once per new tab, so it doesn't change while you're looking at it.
  const [randomId] = useState(() => randomWallpaper(dark).id);
  const bg: BackgroundValue = random ? { type: 'preset', id: randomId } : background;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <Layer bg={bg} dark={dark} />
      {overlay > 0 && (
        <div
          className="absolute inset-0"
          style={{ backgroundColor: dark ? `rgb(0 0 0 / ${overlay / 100})` : `rgb(255 255 255 / ${overlay / 100})` }}
        />
      )}
      {grain && (
        <div className="absolute inset-0 mix-blend-overlay" style={{ backgroundImage: GRAIN, opacity: dark ? 0.35 : 0.5 }} />
      )}
    </div>
  );
}
