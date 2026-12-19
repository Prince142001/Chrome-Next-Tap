import { CLOCK_STYLE_CLASS, formatTime } from '@/components/Clock/Clock';
import { Toggle } from '@/components/ui/Toggle';
import { useNow } from '@/hooks/useNow';
import { useSettings, type ClockStyle } from '@/store/settings';
import { Group } from '../parts';

const STYLES: { value: ClockStyle; label: string }[] = [
  { value: 'classic', label: 'Classic' },
  { value: 'thin', label: 'Thin' },
  { value: 'bold', label: 'Bold' },
  { value: 'mono', label: 'Mono' },
  { value: 'outline', label: 'Outline' },
];

export function ClockSection() {
  const { clock24h, showSeconds, clockStyle, showGreeting, showDate, update } = useSettings();
  const { time } = formatTime(useNow(), clock24h, false);

  return (
    <>
      <Group title="Clock style">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5" role="radiogroup" aria-label="Clock style">
          {STYLES.map((s) => (
            <button
              key={s.value}
              type="button"
              role="radio"
              aria-checked={clockStyle === s.value}
              onClick={() => update({ clockStyle: s.value })}
              className={`rounded-xl border-2 px-2 py-3 text-center transition ${
                clockStyle === s.value ? 'border-accent bg-accent/10' : 'border-transparent bg-slate-900/5 hover:border-slate-400/40 dark:bg-white/5'
              }`}
            >
              <span className={`block text-3xl tabular-nums ${CLOCK_STYLE_CLASS[s.value]}`} style={{ WebkitTextStrokeWidth: s.value === 'outline' ? 1 : undefined }}>
                {time}
              </span>
              <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">{s.label}</span>
            </button>
          ))}
        </div>
      </Group>

      <Group title="Display">
        <Toggle label="24-hour clock" checked={clock24h} onChange={(v) => update({ clock24h: v })} />
        <Toggle label="Show seconds" checked={showSeconds} onChange={(v) => update({ showSeconds: v })} />
        <Toggle label="Show greeting" checked={showGreeting} onChange={(v) => update({ showGreeting: v })} />
        <Toggle label="Show date" checked={showDate} onChange={(v) => update({ showDate: v })} />
      </Group>
    </>
  );
}
