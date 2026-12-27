import { Logo } from '@/components/ui/Logo';
import { Group } from '../parts';

const SHORTCUTS: [string, string][] = [
  ['/', 'Focus the search box'],
  ['Enter', 'Search with the selected engine (or open a typed address)'],
  ['Ctrl + Enter', 'Search in a new tab'],
  ['Esc', 'Close menus, dialogs and settings'],
];

export function AboutSection() {
  return (
    <>
      <Group title="NexTab">
        <div className="flex items-center gap-3">
          <Logo size={48} brand className="rounded-[11px]" />
          <div>
            <p className="font-semibold">NexTab — Your Browser, Your Space</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">Version {__APP_VERSION__}</p>
          </div>
        </div>
      </Group>

      <Group title="Keyboard shortcuts">
        <dl className="space-y-2 text-sm">
          {SHORTCUTS.map(([key, what]) => (
            <div key={key} className="flex items-center gap-3">
              <dt className="w-28 shrink-0">
                <kbd className="rounded-md border border-slate-400/40 px-1.5 py-0.5 font-mono text-xs">{key}</kbd>
              </dt>
              <dd className="text-slate-600 dark:text-slate-300">{what}</dd>
            </div>
          ))}
        </dl>
      </Group>

      <Group title="Privacy">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Everything — settings, shortcuts, themes and uploaded wallpapers — is stored locally on this device. NexTab has no servers and
          collects no data. Site icons come from Chrome's own favicon cache, and bookmark access is only requested if you choose to import.
        </p>
      </Group>
    </>
  );
}
