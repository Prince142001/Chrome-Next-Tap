import { inputClass } from '@/components/ui/field';
import { useApps } from '@/store/apps';
import { useSettings } from '@/store/settings';
import { ConfirmButton, Group } from '../parts';

export function GeneralSection() {
  const { userName, update, reset } = useSettings();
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
