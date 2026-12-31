import { useLayoutEffect } from 'react';
import { getFont } from '@/data/fonts';
import { hexToRgbChannels, isLightColor } from '@/lib/color';
import { useSettings } from '@/store/settings';
import { useResolvedDark } from './useResolvedDark';

/**
 * Pushes the appearance settings onto <html> as a class + CSS variables. A layout effect, so a theme
 * change applied inside flushSync (see lib/motion.ts) is on the page before the browser captures it.
 */
export function useApplyAppearance() {
  const a = useSettings((s) => s.appearance);
  const dark = useResolvedDark();

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', dark);
    root.classList.toggle('no-anim', !a.animations);
    root.classList.toggle('no-hover-fx', !a.motion.hover);
    root.dataset.bgMotion = a.motion.background;
    root.dataset.entrance = a.motion.entrance;
    root.dataset.skin = a.skin;
    root.style.setProperty('--color-accent', a.accent);
    root.style.setProperty('--surface-alpha', String(a.surfaceOpacity / 100));
    root.style.setProperty('--surface-blur', `${a.blur}px`);
    root.style.setProperty('--app-font', getFont(a.font).stack);
    // A card tint only fits one mode: a dark tint in light mode (or the other way round) would put
    // dark text on dark cards, so fall back to the automatic tint when they don't match.
    if (a.surface && isLightColor(a.surface) !== dark) root.style.setProperty('--surface-rgb', hexToRgbChannels(a.surface));
    else root.style.removeProperty('--surface-rgb');
    try {
      localStorage.setItem('nextab-theme', a.mode); // read by public/theme-init.js before first paint
    } catch {
      /* storage unavailable */
    }
  }, [a, dark]);
}
