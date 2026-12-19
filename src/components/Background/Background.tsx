import { useState } from 'react';
import { getWallpaper, randomWallpaper } from '@/data/wallpapers';
import type { Background as BackgroundValue } from '@/data/themes';
import { useImageUrl } from '@/hooks/useImageUrl';
import { useResolvedDark } from '@/hooks/useResolvedDark';
import { useSettings } from '@/store/settings';

/** Adaptive default backdrop (soft blobs that follow light/dark). */
function DefaultBackdrop() {
  return (
    <>
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-100 via-slate-100 to-violet-100 dark:from-slate-950 dark:via-indigo-950/60 dark:to-slate-950" />
      <div className="absolute -top-40 -left-40 size-[36rem] rounded-full bg-indigo-400/25 blur-3xl dark:bg-indigo-600/20" />
      <div className="absolute -right-40 -bottom-40 size-[36rem] rounded-full bg-fuchsia-400/20 blur-3xl dark:bg-violet-700/20" />
    </>
  );
}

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

function Layer({ bg }: { bg: BackgroundValue }) {
  const uploadedUrl = useImageUrl(bg.type === 'image' ? bg.imageId : undefined);

  switch (bg.type) {
    case 'preset': {
      const css = getWallpaper(bg.id).css;
      return css ? <div className="absolute inset-0" style={{ background: css }} /> : <DefaultBackdrop />;
    }
    case 'color':
      return <div className="absolute inset-0" style={{ backgroundColor: bg.color }} />;
    case 'gradient':
      return (
        <div
          className="absolute inset-0"
          style={{ background: `linear-gradient(${bg.angle}deg, ${bg.from}, ${bg.to})` }}
        />
      );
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
  const { background, randomWallpaper: random, overlay } = useSettings((s) => s.appearance);
  const dark = useResolvedDark();
  // Chosen once per new tab, so it doesn't change while you're looking at it.
  const [randomId] = useState(() => randomWallpaper(dark).id);
  const bg: BackgroundValue = random ? { type: 'preset', id: randomId } : background;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <Layer bg={bg} />
      {overlay > 0 && (
        <div
          className="absolute inset-0"
          style={{ backgroundColor: dark ? `rgb(0 0 0 / ${overlay / 100})` : `rgb(255 255 255 / ${overlay / 100})` }}
        />
      )}
    </div>
  );
}
