import { useNow } from '@/hooks/useNow';
import { useSettings, type ClockStyle } from '@/store/settings';

function greetingFor(hour: number): string {
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export const CLOCK_STYLE_CLASS: Record<ClockStyle, string> = {
  classic: 'font-semibold tracking-tight',
  thin: 'font-extralight tracking-tight',
  bold: 'font-extrabold tracking-tighter',
  mono: 'font-mono font-medium tracking-tight',
  outline:
    // Static Poppins: variable fonts (Inter) have overlapping contours that show through a stroke.
    "font-['Poppins'] font-semibold tracking-tight text-transparent [-webkit-text-stroke-width:2px] [-webkit-text-stroke-color:var(--color-slate-900)] dark:[-webkit-text-stroke-color:white]",
};

export function formatTime(now: Date, clock24h: boolean, showSeconds: boolean) {
  const parts = new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    second: showSeconds ? '2-digit' : undefined,
    hourCycle: clock24h ? 'h23' : 'h12',
  }).formatToParts(now);
  return {
    time: parts
      .filter((p) => p.type !== 'dayPeriod')
      .map((p) => p.value)
      .join('')
      .trim(),
    dayPeriod: parts.find((p) => p.type === 'dayPeriod')?.value,
  };
}

export function Clock() {
  const now = useNow();
  const { userName, clock24h, showSeconds, clockStyle, showGreeting, showDate, layout } = useSettings();
  const { time, dayPeriod } = formatTime(now, clock24h, showSeconds);
  const date = now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  const name = userName.trim();
  const compact = layout === 'compact';
  const align = layout === 'left' ? 'text-left items-start' : 'text-center items-center';

  return (
    <section className={`flex flex-col select-none ${align}`}>
      <div className="flex items-baseline gap-2">
        <time
          dateTime={now.toISOString()}
          className={`tabular-nums ${compact ? 'text-5xl sm:text-6xl' : 'text-7xl sm:text-8xl'} ${CLOCK_STYLE_CLASS[clockStyle]}`}
        >
          {time}
        </time>
        {dayPeriod && (
          <span className={`font-medium text-slate-500 dark:text-slate-400 ${compact ? 'text-lg' : 'text-2xl'}`}>
            {dayPeriod}
          </span>
        )}
      </div>
      {showGreeting && (
        <p className={`font-medium ${compact ? 'mt-1 text-lg' : 'mt-3 text-xl sm:text-2xl'}`}>
          {greetingFor(now.getHours())}
          {name && <>, {name}</>}
        </p>
      )}
      {showDate && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{date}</p>}
    </section>
  );
}
