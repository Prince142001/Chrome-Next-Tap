import { Sparkles } from 'lucide-react';
import { ghostButton, inputClass } from '@/components/ui/field';
import { useApps } from '@/store/apps';
import { useSettings } from '@/store/settings';
import { useUI } from '@/store/ui';
import { ConfirmButton, Group } from '../parts';

export function GeneralSection() {
  const { userName, update, reset } = useSettings();
  const resetApps = useApps((s) => s.reset);
  const openWelcome = useUI((s) => s.openWelcome);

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
