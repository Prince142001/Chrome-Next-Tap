import { Command, LayoutDashboard, Palette, PencilRuler, Settings } from 'lucide-react';
import { AppLauncher } from '@/components/AppLauncher/AppLauncher';
import { IconButton } from '@/components/ui/IconButton';
import { Logo } from '@/components/ui/Logo';
import { glide } from '@/lib/motion';
import { MOD_KEY } from '@/lib/platform';
import { useSettings } from '@/store/settings';
import { useUI } from '@/store/ui';
import { ProfileSwitcher } from './ProfileSwitcher';
import { ThemeToggle } from './ThemeToggle';

export function Header() {
  const openSettings = useUI((s) => s.openSettings);
  const setEditingLayout = useUI((s) => s.setEditingLayout);
  const openCommand = useUI((s) => s.openCommand);
  const skin = useSettings((s) => s.appearance.skin);
  const dev = skin === 'developer';

  return (
    <header className="reveal relative z-30 flex items-center justify-between px-4 py-4 sm:px-6">
      <div className="flex items-center gap-2.5 select-none">
        <Logo size={30} className="rounded-[7px] shadow-lg shadow-accent/30" />
        {skin === 'hacker' ? (
          <span className="phosphor font-mono text-sm font-medium tracking-widest text-accent uppercase">
            root@nextab<span className="text-slate-400">:~#</span>
          </span>
        ) : dev ? (
          <span className="font-mono text-base font-medium">
            <span className="text-accent">~/</span>nextab
          </span>
        ) : (
          <span className="text-lg font-semibold tracking-tight">NexTab</span>
        )}
      </div>
      <nav className="glass flex items-center gap-0.5 rounded-full p-1" aria-label="Toolbar">
        <ProfileSwitcher />
        <IconButton label={`Command bar (${MOD_KEY}+K)`} onClick={() => openCommand()}>
          <Command size={18} />
        </IconButton>
        <IconButton label="Edit layout" onClick={() => glide(() => setEditingLayout(true))}>
          <PencilRuler size={18} />
        </IconButton>
        <IconButton label="Widgets" onClick={() => openSettings('widgets')}>
          <LayoutDashboard size={18} />
        </IconButton>
        <IconButton label="Customize" onClick={() => openSettings('appearance')}>
          <Palette size={18} />
        </IconButton>
        <ThemeToggle />
        <span className="mx-1 h-5 w-px bg-slate-900/10 dark:bg-white/15" />
        <AppLauncher />
        <IconButton label="Settings" onClick={() => openSettings('general')}>
          <Settings size={18} />
        </IconButton>
      </nav>
    </header>
  );
}
