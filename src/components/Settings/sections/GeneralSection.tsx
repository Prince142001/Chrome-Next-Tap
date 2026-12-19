import { AlignCenter, AlignLeft, Minimize2, type LucideIcon } from 'lucide-react';
import { Toggle } from '@/components/ui/Toggle';
import { inputClass } from '@/components/ui/field';
import { useApps } from '@/store/apps';
import { useSettings, type Layout } from '@/store/settings';
import { ConfirmButton, Group } from '../parts';

const LAYOUTS: { value: Layout; label: string; hint: string; icon: LucideIcon }[] = [
  { value: 'center', label: 'Centered', hint: 'Classic, everything centered', icon: AlignCenter },
  { value: 'left', label: 'Left', hint: 'Aligned to the left', icon: AlignLeft },
  { value: 'compact', label: 'Compact', hint: 'Smaller clock, tighter spacing', icon: Minimize2 },
];

export function GeneralSection() {
  const { userName, layout, showDock, update, reset } = useSettings();
  const resetApps = useApps((s) => s.reset);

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

      <Group title="Layout">
        <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Layout">
          {LAYOUTS.map(({ value, label, hint, icon: Icon }) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={layout === value}
              onClick={() => update({ layout: value })}
              className={`rounded-xl border-2 p-3 text-left transition ${
                layout === value ? 'border-accent bg-accent/10' : 'border-transparent bg-slate-900/5 hover:border-slate-400/40 dark:bg-white/5'
              }`}
            >
              <Icon size={18} className={layout === value ? 'text-accent' : 'text-slate-500'} />
              <span className="mt-2 block text-sm font-medium">{label}</span>
              <span className="block text-xs text-slate-500 dark:text-slate-400">{hint}</span>
            </button>
          ))}
        </div>
        <Toggle label="Show pinned apps under the search bar" checked={showDock} onChange={(v) => update({ showDock: v })} />
      </Group>

      <Group
        title="Reset"
        description="Restores every setting, theme option and the app launcher to defaults. Your shortcuts and saved themes are kept."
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
