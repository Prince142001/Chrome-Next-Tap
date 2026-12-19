import { useSyncExternalStore } from 'react';
import { useSettings } from '@/store/settings';

const media = window.matchMedia('(prefers-color-scheme: dark)');
const subscribe = (cb: () => void) => {
  media.addEventListener('change', cb);
  return () => media.removeEventListener('change', cb);
};

/** Whether the UI is currently dark (resolving "system" against the OS). */
export function useResolvedDark(): boolean {
  const mode = useSettings((s) => s.appearance.mode);
  const systemDark = useSyncExternalStore(subscribe, () => media.matches);
  return mode === 'dark' || (mode === 'system' && systemDark);
}
