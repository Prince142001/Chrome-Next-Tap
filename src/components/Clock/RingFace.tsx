import { memo, useId } from 'react';
import { Moon, Sun } from 'lucide-react';
import { dayProgress } from '@/lib/time';
import { useSettings } from '@/store/settings';
import { CLOCK_STYLE_CLASS, formatTime } from './format';
import { RollingTime } from './RollingTime';

const R = 86;
const LENGTH = 2 * Math.PI * R;

/** "7h 42m left today" */
function leftLabel(ms: number) {
  const mins = Math.ceil(ms / 60_000);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${[h && `${h}h`, (m || !h) && `${m}m`].filter(Boolean).join(' ')} left today`;
}

/**
 * The ring itself: today from midnight (top) round to midnight, filled up to now, with a glowing
 * marker at the current moment. Redrawn once a minute — a minute is a quarter of a degree.
 */
const DayRing = memo(function DayRing({ done }: { done: number }) {
  const gradient = useId();
  return (
    <svg viewBox="0 0 200 200" className="absolute inset-0 size-full" aria-hidden>
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" className="ring-stop-a" />
          <stop offset="100%" className="ring-stop-b" />
        </linearGradient>
      </defs>
      <circle cx="100" cy="100" r={R} className="ring-track" />
      {/* Hour marks just inside the ring; longer at 6 and 18. */}
      {Array.from({ length: 24 }, (_, i) => (
        <line key={i} x1="100" y1="22" x2="100" y2={i % 6 === 0 ? 28 : 25} transform={`rotate(${i * 15} 100 100)`} className="ring-tick" />
      ))}
      <circle
        cx="100"
        cy="100"
        r={R}
        transform="rotate(-90 100 100)"
        className="ring-arc"
        stroke={`url(#${gradient})`}
        strokeDasharray={LENGTH}
        style={{ strokeDashoffset: LENGTH * (1 - done), '--ring-length': LENGTH } as React.CSSProperties}
      />
      <g className="ring-now" style={{ '--ring-turn': `${done}turn` } as React.CSSProperties}>
        <circle cx="100" cy={100 - R} r="6.5" className="ring-dot" />
      </g>
    </svg>
  );
});

/** Today as a ring: how much of the day has gone, how much is left, and the time in the middle. */
export function RingFace({ now }: { now: Date }) {
  const { clock24h, showSeconds, clockStyle } = useSettings();
  const clockMotion = useSettings((s) => s.appearance.motion.clock);
  const hacker = useSettings((s) => s.appearance.skin === 'hacker');
  const { time, dayPeriod } = formatTime(now, clock24h, showSeconds);
  // Measured at the start of the minute so the ring and the caption only change once a minute.
  const minuteStart = new Date(now);
  minuteStart.setSeconds(0, 0);
  const { done, left } = dayProgress(minuteStart);

  return (
    <div role="img" aria-label={`${dayPeriod ? `${time} ${dayPeriod}` : time}, ${leftLabel(left)}`} className="face-ring glass rounded-full">
      <DayRing done={done} />
      <Moon className="ring-icon top-[16%]" aria-hidden />
      <Sun className="ring-icon bottom-[16%]" aria-hidden />
      <div className="absolute inset-0 flex flex-col items-center justify-center" aria-hidden>
        <div
          className={`flex items-baseline gap-[0.08em] whitespace-nowrap leading-none ${CLOCK_STYLE_CLASS[clockStyle]} ${hacker ? 'phosphor text-accent' : ''}`}
          style={{ fontSize: showSeconds ? '13.5cqi' : '18cqi', WebkitTextStrokeWidth: clockStyle === 'outline' ? 1.5 : undefined }}
        >
          <RollingTime text={time} mode={clockMotion} hourCycle={clock24h ? 24 : 12} />
          {dayPeriod && <span className="text-[0.3em] font-medium tracking-normal text-slate-500 [-webkit-text-stroke-width:0] dark:text-slate-400">{dayPeriod}</span>}
        </div>
        <p className="ring-caption">{leftLabel(left)}</p>
      </div>
    </div>
  );
}
