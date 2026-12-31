import { Monitor, Moon, Sun } from 'lucide-react';
import { IconButton } from '@/components/ui/IconButton';
import type { ThemeMode } from '@/data/themes';
import { reveal } from '@/lib/motion';
import { useSettings } from '@/store/settings';

const NEXT: Record<ThemeMode, ThemeMode> = { light: 'dark', dark: 'system', system: 'light' };
const LABEL: Record<ThemeMode, string> = { light: 'Light', dark: 'Dark', system: 'System' };

export function ThemeToggle() {
  const mode = useSettings((s) => s.appearance.mode);
  const updateAppearance = useSettings((s) => s.updateAppearance);
  const Icon = mode === 'light' ? Sun : mode === 'dark' ? Moon : Monitor;

  return (
    <IconButton
      label={`Theme: ${LABEL[mode]} (switch to ${LABEL[NEXT[mode]]})`}
      onClick={() => reveal(() => updateAppearance({ mode: NEXT[mode] }))}
    >
      <Icon size={18} />
    </IconButton>
  );
}
