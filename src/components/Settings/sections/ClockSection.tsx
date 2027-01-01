import { MonitorPause } from 'lucide-react';
import { AnalogFace } from '@/components/Clock/AnalogFace';
import { CLOCK_STYLE_CLASS, formatTime } from '@/components/Clock/format';
import { RingFace } from '@/components/Clock/RingFace';
import { WordFace } from '@/components/Clock/WordFace';
import { ghostButton } from '@/components/ui/field';
import { Segmented } from '@/components/ui/Segmented';
import { Toggle } from '@/components/ui/Toggle';
import { useNow } from '@/hooks/useNow';
import { glide } from '@/lib/motion';
import { useSettings, type ClockFace, type ClockSize, type ClockStyle } from '@/store/settings';
import { useUI } from '@/store/ui';
import { Group } from '../parts';

const FACES: { value: ClockFace; label: string; hint: string }[] = [
  { value: 'digital', label: 'Digital', hint: 'Big, clear numbers' },
  { value: 'analog', label: 'Analog', hint: 'Smooth, sweeping hands' },
  { value: 'words', label: 'Word clock', hint: 'The time spelled out' },
  { value: 'ring', label: 'Day ring', hint: 'How much of today is left' },
];

const STYLES: { value: ClockStyle; label: string }[] = [
  { value: 'classic', label: 'Classic' },
  { value: 'thin', label: 'Thin' },
  { value: 'bold', label: 'Bold' },
  { value: 'mono', label: 'Mono' },
  { value: 'outline', label: 'Outline' },
];

/** Seconds without input before the idle screen (0 = never). */
const IDLE_AFTER = [
  { value: '0', label: 'Off' },
  { value: '30', label: '30 sec' },
  { value: '60', label: '1 min' },
  { value: '120', label: '2 min' },
  { value: '300', label: '5 min' },
  { value: '600', label: '10 min' },
];

/** A small, live copy of each face. */
function FacePreview({ face, now }: { face: ClockFace; now: Date }) {
  const { clock24h, clockStyle } = useSettings();
  switch (face) {
    case 'analog':
      return <AnalogFace now={now} />;
    case 'words':
      return (
        <div className="[--face:4.6rem]">
          <WordFace hour={now.getHours()} minute={now.getMinutes()} />
        </div>
      );
    case 'ring':
      return <RingFace now={now} />;
    default:
      return (
        <span className={`text-3xl tabular-nums ${CLOCK_STYLE_CLASS[clockStyle]}`} style={{ WebkitTextStrokeWidth: clockStyle === 'outline' ? 1 : undefined }}>
          {formatTime(now, clock24h, false).time}
        </span>
      );
  }
}

export function ClockSection() {
  const { clock24h, showSeconds, clockStyle, clockFace, clockSize, secondHand, showGreeting, showDate, idleAfter, update } = useSettings();
  const setIdle = useUI((s) => s.setIdle);
  const now = useNow();
  const { time } = formatTime(now, clock24h, false);
  const hasDigits = clockFace === 'digital' || clockFace === 'ring';

  return (
    <>
      <Group title="Clock face">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup" aria-label="Clock face">
          {FACES.map((f) => (
            <button
              key={f.value}
              type="button"
              role="radio"
              aria-checked={clockFace === f.value}
              // The blocks under the clock glide to their new places as its height changes.
              onClick={() => glide(() => update({ clockFace: f.value }))}
              className={`flex flex-col items-center justify-start rounded-xl border-2 px-2 pt-3 pb-2.5 text-center transition ${
                clockFace === f.value ? 'border-accent bg-accent/10' : 'border-transparent bg-slate-900/5 hover:border-slate-400/40 dark:bg-white/5'
              }`}
            >
              <span aria-hidden className="flex h-24 items-center justify-center [--face:5.5rem]">
                <FacePreview face={f.value} now={now} />
              </span>
              <span className="mt-2 block text-sm font-medium">{f.label}</span>
              <span className="block text-[11px] leading-tight text-slate-500 dark:text-slate-400">{f.hint}</span>
            </button>
          ))}
        </div>
      </Group>

      {hasDigits && (
        <Group title="Number style">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5" role="radiogroup" aria-label="Number style">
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
      )}

      <Group title="Display">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span>Size</span>
          <Segmented<ClockSize>
            label="Clock size"
            value={clockSize}
            // The blocks under the clock glide to their new places as it grows or shrinks.
            onChange={(size) => glide(() => update({ clockSize: size }))}
            options={[
              { value: 'small', label: 'Small' },
              { value: 'medium', label: 'Medium' },
              { value: 'large', label: 'Large' },
            ]}
          />
        </div>
        <Toggle
          label="24-hour clock"
          description={hasDigits ? undefined : 'Used for times elsewhere, like the weather forecast.'}
          checked={clock24h}
          onChange={(v) => update({ clock24h: v })}
        />
        {clockFace === 'analog' && <Toggle label="Second hand" checked={secondHand} onChange={(v) => update({ secondHand: v })} />}
        {hasDigits && <Toggle label="Show seconds" checked={showSeconds} onChange={(v) => update({ showSeconds: v })} />}
        <Toggle label="Show greeting" checked={showGreeting} onChange={(v) => update({ showGreeting: v })} />
        <Toggle label="Show date" checked={showDate} onChange={(v) => update({ showDate: v })} />
      </Group>

      <Group
        title="Idle screen"
        description="When you leave the page alone for a while, everything fades away except a big, soft clock over your wallpaper. Move the mouse or press a key to bring it back."
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span>Fade to the clock after</span>
          <Segmented label="Idle screen after" value={String(idleAfter)} onChange={(v) => update({ idleAfter: Number(v) })} options={IDLE_AFTER} />
        </div>
        <button type="button" onClick={() => setIdle(true)} className={`${ghostButton} -mx-1 flex items-center gap-2 !px-3`}>
          <MonitorPause size={16} className="text-accent" /> Preview the idle screen
        </button>
      </Group>
    </>
  );
}
