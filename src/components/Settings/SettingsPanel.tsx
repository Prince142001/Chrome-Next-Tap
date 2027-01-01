import { useEffect, useRef, type ComponentType } from 'react';
import {
  CloudUpload,
  Clock,
  Grid2x2,
  Info,
  LayoutDashboard,
  LayoutTemplate,
  Palette,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useUI, type SettingsSection } from '@/store/ui';
import { AboutSection } from './sections/AboutSection';
import { AppearanceSection } from './sections/AppearanceSection';
import { AppsSection } from './sections/AppsSection';
import { BackupSection } from './sections/BackupSection';
import { ClockSection } from './sections/ClockSection';
import { GeneralSection } from './sections/GeneralSection';
import { LayoutSection } from './sections/LayoutSection';
import { MotionSection } from './sections/MotionSection';
import { ProfilesSection } from './sections/ProfilesSection';
import { SearchSection } from './sections/SearchSection';
import { ShortcutsSection } from './sections/ShortcutsSection';
import { WidgetsSection } from './sections/WidgetsSection';

export const SECTIONS: { id: SettingsSection; label: string; icon: LucideIcon; Component: ComponentType }[] = [
  { id: 'general', label: 'General', icon: SlidersHorizontal, Component: GeneralSection },
  { id: 'profiles', label: 'Profiles', icon: Users, Component: ProfilesSection },
  { id: 'appearance', label: 'Appearance', icon: Palette, Component: AppearanceSection },
  { id: 'layout', label: 'Layout', icon: LayoutTemplate, Component: LayoutSection },
  { id: 'motion', label: 'Motion', icon: Sparkles, Component: MotionSection },
  { id: 'clock', label: 'Clock', icon: Clock, Component: ClockSection },
  { id: 'search', label: 'Search', icon: Search, Component: SearchSection },
  { id: 'shortcuts', label: 'Shortcuts', icon: Star, Component: ShortcutsSection },
  { id: 'apps', label: 'Apps', icon: Grid2x2, Component: AppsSection },
  { id: 'widgets', label: 'Widgets', icon: LayoutDashboard, Component: WidgetsSection },
  { id: 'backup', label: 'Sync & backup', icon: CloudUpload, Component: BackupSection },
  { id: 'about', label: 'About', icon: Info, Component: AboutSection },
];

export function SettingsPanel() {
  const { settingsOpen, section, setSection, closeSettings } = useUI();
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!settingsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      // Let a dialog opened on top of the panel handle Escape first.
      if (e.key === 'Escape' && !document.querySelector('[data-modal]')) closeSettings();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [settingsOpen, closeSettings]);

  // Braces matter: newer Chrome returns a Promise from scrollTo, which React would treat as a cleanup.
  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0 });
  }, [section]);

  if (!settingsOpen) return null;
  const current = SECTIONS.find((s) => s.id === section) ?? SECTIONS[0];

  return (
    <div
      className="fixed inset-0 z-40 grid place-items-center bg-slate-950/40 p-2 backdrop-blur-sm sm:p-4"
      onPointerDown={(e) => e.target === e.currentTarget && closeSettings()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Settings"
        className="glass-strong flex h-[min(46rem,94vh)] w-full max-w-4xl animate-pop-in flex-col overflow-hidden rounded-2xl sm:flex-row"
      >
        <nav
          aria-label="Settings sections"
          className="flex shrink-0 gap-1 overflow-x-auto border-b border-slate-900/10 p-2 sm:w-52 sm:flex-col sm:border-r sm:border-b-0 sm:p-3 dark:border-white/10"
        >
          <h2 className="hidden px-3 pt-1 pb-3 text-base font-semibold sm:block">Settings</h2>
          {SECTIONS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setSection(id)}
              aria-current={id === current.id ? 'page' : undefined}
              className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                id === current.id
                  ? 'bg-accent/15 text-accent'
                  : 'text-slate-600 hover:bg-slate-900/5 dark:text-slate-300 dark:hover:bg-white/10'
              }`}
            >
              <Icon size={16} /> {label}
            </button>
          ))}
        </nav>

        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex items-center justify-between px-6 pt-5 pb-3">
            <h2 className="text-lg font-semibold">{current.label}</h2>
            <button
              type="button"
              onClick={closeSettings}
              aria-label="Close settings"
              className="rounded-full p-1.5 text-slate-500 transition hover:bg-slate-900/5 dark:hover:bg-white/10"
            >
              <X size={18} />
            </button>
          </div>
          <div ref={contentRef} className="min-h-0 flex-1 space-y-8 overflow-y-auto px-6 pb-8">
            <current.Component />
          </div>
        </div>
      </div>
    </div>
  );
}
