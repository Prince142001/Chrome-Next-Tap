import { LayoutDashboard, Palette, Settings } from 'lucide-react';
import { AppLauncher } from '@/components/AppLauncher/AppLauncher';
import { IconButton } from '@/components/ui/IconButton';
import { useUI } from '@/store/ui';
import { ThemeToggle } from './ThemeToggle';

export function Header() {
  const openSettings = useUI((s) => s.openSettings);

  return (
    <header className="relative z-20 flex items-center justify-between px-4 py-3 sm:px-6">
      <div className="flex items-center gap-2.5 select-none">
        <img src="./icons/icon48.png" alt="" width={28} height={28} />
        <span className="text-lg font-semibold tracking-tight">NexTab</span>
      </div>
      <nav className="flex items-center gap-1" aria-label="Toolbar">
        <IconButton label="Widgets" onClick={() => openSettings('widgets')}>
          <LayoutDashboard size={20} />
        </IconButton>
        <IconButton label="Customize" onClick={() => openSettings('appearance')}>
          <Palette size={20} />
        </IconButton>
        <ThemeToggle />
        <AppLauncher />
        <IconButton label="Settings" onClick={() => openSettings('general')}>
          <Settings size={20} />
        </IconButton>
      </nav>
    </header>
  );
}
