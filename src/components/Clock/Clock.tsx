import { useLayoutEffect, useRef, useState } from 'react';
import { Moon, Sun, Sunrise, Sunset, type LucideIcon } from 'lucide-react';
import { phaseFor, type DayPhase } from '@/hooks/useDayPhase';
import { useNow } from '@/hooks/useNow';
import type { Motion } from '@/data/themes';
import { isoDate } from '@/lib/time';
import { useSettings, type ClockStyle } from '@/store/settings';

const GREETING: Record<DayPhase, { text: string; icon: LucideIcon }> = {
  dawn: { text: 'Good morning', icon: Sunrise },
  day: { text: 'Good afternoon', icon: Sun },
  dusk: { text: 'Good evening', icon: Sunset },
  night: { text: 'Good evening', icon: Moon },
};

function greetingFor(hour: number) {
  // Morning runs until noon even though the "day" palette starts at 8.
  if (hour >= 5 && hour < 12) return { text: 'Good morning', icon: hour < 8 ? Sunrise : Sun };
  return GREETING[phaseFor(hour)];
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

const DIGITS = '0123456789'.split('');

/**
 * Measures how wide each digit 0–9 is (in em) in the clock's current font. A rolling digit is then
 * sized to the digit it shows, instead of to the widest digit — otherwise a narrow "1" leaves a gap.
 * Re-measures when the font or clock style changes (the measuring row resizes) and once web fonts load.
 */
function useDigitWidths(enabled: boolean) {
  const ref = useRef<HTMLSpanElement>(null);
  const [widths, setWidths] = useState<number[] | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    const measure = () => {
      const fontSize = parseFloat(getComputedStyle(el).fontSize) || 1;
      // offsetWidth ignores transforms, so the entrance animation can't skew the numbers.
      const next = [...el.children].map((c) => (c as HTMLElement).offsetWidth / fontSize);
      if (next.some((w) => !w)) return;
      setWidths((prev) => (prev && prev.every((w, i) => Math.abs(w - next[i]) < 0.002) ? prev : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    document.fonts?.addEventListener('loadingdone', measure);
    void document.fonts?.ready.then(measure);
    return () => {
      ro.disconnect();
      document.fonts?.removeEventListener('loadingdone', measure);
    };
  }, [enabled]);

  return { ref, widths };
}

/** A digit that rolls vertically to its new value, like a mechanical counter. */
function RollingDigit({ value, width }: { value: number; width?: number }) {
  return (
    <span className={`roll-digit ${width ? 'is-measured' : ''}`} style={width ? { width: `${width}em` } : undefined}>
      <span className="roll-strip" style={{ transform: `translateY(-${value * 10}%)` }}>
        {DIGITS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </span>
    </span>
  );
}

/** Remounts on change so the flip/fade keyframes replay for the new value. */
function SwapDigit({ value, mode }: { value: string; mode: 'flip' | 'fade' }) {
  return (
    <span className="digit-swap">
      <span key={value} className={mode === 'flip' ? 'digit-flip' : 'digit-fade'}>
        {value}
      </span>
    </span>
  );
}

/** Renders a time string with animated digits (keeping position keys stable so digits animate). */
export function RollingTime({ text, mode = 'roll' }: { text: string; mode?: Motion['clock'] }) {
  const chars = [...text];
  const { ref, widths } = useDigitWidths(mode === 'roll');
  if (mode === 'none') return <span className="leading-none">{text}</span>;
  return (
    <span aria-hidden className={`relative inline-flex leading-none ${mode === 'roll' ? 'proportional-nums' : ''}`}>
      {mode === 'roll' && (
        // Invisible row of 0–9 in the same font, used for measuring.
        <span ref={ref} className="pointer-events-none invisible absolute top-0 left-0 flex whitespace-nowrap">
          {DIGITS.map((d) => (
            <span key={d} className="inline-block">
              {d}
            </span>
          ))}
        </span>
      )}
      {chars.map((ch, i) => {
        const key = chars.length - i; // count from the right so "9:59" → "10:00" keeps minutes in place
        if (!/\d/.test(ch)) {
          return (
            <span key={key} className="inline-block h-[1em] leading-none">
              {ch}
            </span>
          );
        }
        return mode === 'roll' ? (
          <RollingDigit key={key} value={Number(ch)} width={widths?.[Number(ch)]} />
        ) : (
          <SwapDigit key={key} value={ch} mode={mode} />
        );
      })}
    </span>
  );
}

export function Clock() {
  const now = useNow();
  const { userName, clock24h, showSeconds, clockStyle, showGreeting, showDate, layout } = useSettings();
  const clockMotion = useSettings((s) => s.appearance.motion.clock);
  const skin = useSettings((s) => s.appearance.skin);
  const dev = skin === 'developer';
  const hacker = skin === 'hacker';
  const { time, dayPeriod } = formatTime(now, clock24h, showSeconds);
  const date = now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  const name = userName.trim();
  const compact = layout === 'compact';
  const zen = layout === 'zen';
  const align = layout === 'left' || layout === 'split' ? 'text-left items-start' : 'text-center items-center';
  const size = compact ? 'text-6xl sm:text-7xl' : zen ? 'text-8xl sm:text-[10rem]' : 'text-8xl sm:text-9xl';
  const greeting = greetingFor(now.getHours());
  const GreetingIcon = greeting.icon;

  return (
    <section className={`flex flex-col select-none ${align}`}>
      {showGreeting && dev && (
        <p className={`font-mono text-slate-500 dark:text-slate-400 ${compact ? 'mb-1 text-sm' : 'mb-3 text-base sm:text-lg'}`}>
          <span className="opacity-70">// </span>
          {greeting.text.toLowerCase()}
          {name && (
            <>
              , <span className="font-semibold text-accent">{name}</span>
            </>
          )}
        </p>
      )}
      {showGreeting && hacker && (
        <p className={`font-mono tracking-[0.18em] text-accent uppercase phosphor ${compact ? 'mb-1 text-xs' : 'mb-3 text-sm sm:text-base'}`}>
          <span className="opacity-60">root@nextab:~$ </span>
          {greeting.text}
          {name && <>, {name}</>}
        </p>
      )}
      {showGreeting && !dev && !hacker && (
        <p className={`flex items-center gap-2 font-medium ${compact ? 'mb-1 text-base' : 'mb-2 text-lg sm:text-xl'}`}>
          <GreetingIcon size={compact ? 16 : 20} className="text-accent" />
          <span>
            {greeting.text}
            {name && (
              <>
                , <span className="accent-text font-semibold">{name}</span>
              </>
            )}
          </span>
        </p>
      )}
      <div className="flex items-baseline gap-2">
        <time
          dateTime={now.toISOString()}
          aria-label={dayPeriod ? `${time} ${dayPeriod}` : time}
          className={`whitespace-nowrap tabular-nums ${size} ${CLOCK_STYLE_CLASS[clockStyle]} ${hacker ? 'phosphor text-accent' : ''}`}
        >
          <RollingTime text={time} mode={clockMotion} />
          {hacker && <span aria-hidden className="caret-blink ml-[0.08em] inline-block h-[0.74em] w-[0.2em] bg-accent/80 align-[-0.04em] phosphor" />}
          {dev && <span aria-hidden className="caret-blink ml-[0.06em] inline-block h-[0.78em] w-[0.1em] bg-accent align-[-0.02em]" />}
        </time>
        {dayPeriod && (
          <span className={`font-medium text-slate-500 dark:text-slate-400 ${compact ? 'text-lg' : 'text-2xl'}`}>{dayPeriod}</span>
        )}
      </div>
      {showDate && dev && (
        <p className="mt-3 font-mono text-xs text-slate-500 dark:text-slate-400">
          <span className="text-accent">❯</span> {now.toLocaleDateString(undefined, { weekday: 'short' }).toLowerCase()} {isoDate(now)}
        </p>
      )}
      {showDate && hacker && (
        <p className="mt-3 font-mono text-xs tracking-[0.2em] text-accent/70 uppercase">
          sys.date {isoDate(now)} <span className="opacity-60">//</span> {now.toLocaleDateString(undefined, { weekday: 'short' })}
        </p>
      )}
      {showDate && !dev && !hacker && (
        <p className="mt-3 text-xs font-medium tracking-[0.2em] text-slate-500 uppercase dark:text-slate-400">{date}</p>
      )}
    </section>
  );
}
