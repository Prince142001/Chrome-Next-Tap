import { useSyncExternalStore } from 'react';
import { useSettings } from '@/store/settings';

const media = window.matchMedia('(prefers-reduced-motion: reduce)');
const subscribe = (cb: () => void) => {
  media.addEventListener('change', cb);
  return () => media.removeEventListener('change', cb);
};

/**
 * Decorative motion is allowed: Appearance → Animations is on and the OS isn't asking for reduced
 * motion. The hook form of motionAllowed() in lib/motion, for animations started from script
 * (which the .no-anim CSS rule can't stop).
 */
export function useMotionAllowed(): boolean {
  const reduced = useSyncExternalStore(subscribe, () => media.matches);
  const animations = useSettings((s) => s.appearance.animations);
  return animations && !reduced;
}
