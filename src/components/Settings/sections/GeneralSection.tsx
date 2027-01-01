import { Command, Sparkles } from 'lucide-react';
import { ghostButton, inputClass } from '@/components/ui/field';
import { MOD_KEY } from '@/lib/platform';
import { useApps } from '@/store/apps';
import { useSettings } from '@/store/settings';
import { useUI } from '@/store/ui';
import { ConfirmButton, Group } from '../parts';

const SHORTCUTS: [string[], string][] = [
  [[MOD_KEY, 'K'], 'Command bar: themes, timer, shortcuts, settings…'],
  [['/'], 'Jump to search'],
  [[MOD_KEY, 'Enter'], 'Search or open in a new tab'],
  [['Esc'], 'Close a panel or dialog'],
];

export function GeneralSection() {
  const { userName, update, reset } = useSettings();
  const resetApps = useApps((s) => s.reset);
  const openWelcome = useUI((s) => s.openWelcome);
  const openCommand = useUI((s) => s.openCommand);

  return (
    <>
      <Group title="Personal">
        <label className="block space-y-1.5 text-sm">
          <span>Your name</span>
          <input
            className={inputClass}
            value={userName}
            maxLength={40}
            placeholder="Shown in the greeting"
            onChange={(e) => update({ userName: e.target.value })}
          />
        </label>
      </Group>

      <Group title="Keyboard shortcuts">
        <ul className="space-y-2 text-sm">
          {SHORTCUTS.map(([keys, what]) => (
            <li key={what} className="flex items-center justify-between gap-4">
              <span>{what}</span>
              <span className="flex shrink-0 gap-1">
                {keys.map((k) => (
                  <kbd key={k} className="rounded-md border border-slate-900/10 bg-white/60 px-1.5 py-0.5 text-xs dark:border-white/10 dark:bg-white/10">
                    {k}
                  </kbd>
                ))}
              </span>
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => openCommand()} className={`${ghostButton} -mx-1 flex items-center gap-2 !px-3`}>
          <Command size={16} className="text-accent" /> Open the command bar
        </button>
      </Group>

      <Group title="Welcome" description="Walk through choosing your name, a theme and a layout again, with a live preview.">
        <button type="button" onClick={openWelcome} className={`${ghostButton} -mx-1 flex items-center gap-2 !px-3`}>
          <Sparkles size={16} className="text-accent" /> Run setup again
        </button>
      </Group>

      <Group
        title="Reset"
        description="Restores every setting, theme, layout and motion option and the app launcher to defaults. Your shortcuts and saved themes are kept."
      >
        <ConfirmButton
          label="Reset all settings"
          confirmLabel="Click again to reset"
          onConfirm={() => {
            reset();
            resetApps();
          }}
        />
      </Group>
    </>
  );
}
