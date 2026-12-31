import { useSyncExternalStore } from 'react';
import { useSettings } from '@/store/settings';

const media = window.matchMedia('(prefers-reduced-motion: reduce)');
const subscribe = (cb: () => void) => {
  media.addEventListener('change', cb);
  return () => media.removeEventListener('change', cb);
};

/**
 * Whether the wallpaper may follow the mouse and react to clicks: the Motion options, switched off
 * entirely by Appearance → Animations or the OS reduce-motion setting.
 */
export function useWallpaperMotion(): { parallax: boolean; clickFx: boolean } {
  const reduced = useSyncExternalStore(subscribe, () => media.matches);
  const animations = useSettings((s) => s.appearance.animations);
  const parallax = useSettings((s) => s.appearance.motion.parallax);
  const clickFx = useSettings((s) => s.appearance.motion.clickFx);
  const allowed = animations && !reduced;
  return { parallax: allowed && parallax, clickFx: allowed && clickFx };
}
