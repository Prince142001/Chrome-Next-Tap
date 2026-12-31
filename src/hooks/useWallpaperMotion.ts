import { useMotionAllowed } from '@/hooks/useMotionAllowed';
import { useSettings } from '@/store/settings';

/**
 * Whether the wallpaper may follow the mouse and react to clicks: the Motion options, switched off
 * entirely by Appearance → Animations or the OS reduce-motion setting.
 */
export function useWallpaperMotion(): { parallax: boolean; clickFx: boolean } {
  const allowed = useMotionAllowed();
  const parallax = useSettings((s) => s.appearance.motion.parallax);
  const clickFx = useSettings((s) => s.appearance.motion.clickFx);
  return { parallax: allowed && parallax, clickFx: allowed && clickFx };
}
