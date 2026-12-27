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
 * Measures how wide each digit 0–9 is (in em) in the clock's current font. Re-measures when the font
 * or clock style changes (the measuring row resizes) and once web fonts have loaded.
 */
function useDigitWidths() {
  const ref = useRef<HTMLSpanElement>(null);
  const [widths, setWidths] = useState<number[] | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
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
  }, []);

  return { ref, widths };
}

/**
 * How wide each digit's slot is, in em:
 * - hour digits take their own width, so "12" sits tight (they only change once an hour);
 * - minute and second digits get a fixed slot as wide as the widest digit that can appear there
 *   (0–5 for tens, 0–9 for ones), so the clock never changes width while it ticks.
 */
function slotWidths(chars: string[], widths: number[] | null, hourCycle: 12 | 24) {
  if (!widths) return { slots: chars.map(() => undefined), hourSlack: 0 };
  const tensMax = Math.max(...widths.slice(0, 6));
  const onesMax = Math.max(...widths);
  const firstSeparator = chars.findIndex((c) => !/\d/.test(c));
  const hourEnd = firstSeparator === -1 ? chars.length : firstSeparator;
  const slots = chars.map((ch, i) => {
    if (!/\d/.test(ch)) return undefined;
    if (i < hourEnd) return widths[Number(ch)];
    return /\d/.test(chars[i + 1] ?? '') ? tensMax : onesMax;
  });
  // How much wider the widest possible hour (10–12, or 00–23) is than the one on show. The clock is
  // sized for that, so it keeps the same size all day instead of resizing when the hour changes.
  const lead = Math.max(widths[0], widths[1], widths[2]);
  const widestHour = hourCycle === 12 ? Math.max(widths[1] + lead, onesMax) : lead + onesMax;
  const hourNow = chars.slice(0, hourEnd).reduce((sum, ch) => sum + widths[Number(ch)], 0);
  return { slots, hourSlack: Math.max(0, widestHour - hourNow) };
}

const slotStyle = (width?: number) => (width ? { width: `${width}em` } : undefined);

/** A digit that rolls vertically to its new value, like a mechanical counter. */
function RollingDigit({ value, width }: { value: number; width?: number }) {
  return (
    <span className="roll-digit" style={slotStyle(width)}>
      <span className="roll-strip" style={{ transform: `translateY(-${value * 10}%)` }}>
        {DIGITS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </span>
    </span>
  );
}

/** Remounts on change so the flip/fade keyframes replay for the new value. */
function SwapDigit({ value, mode, width }: { value: string; mode: 'flip' | 'fade'; width?: number }) {
  return (
    <span className="digit-swap text-center" style={slotStyle(width)}>
      <span key={value} className={mode === 'flip' ? 'digit-flip' : 'digit-fade'}>
        {value}
      </span>
    </span>
  );
}

/** Renders a time string with animated digits (keeping position keys stable so digits animate). */
export function RollingTime({ text, mode = 'roll', hourCycle = 24 }: { text: string; mode?: Motion['clock']; hourCycle?: 12 | 24 }) {
  const chars = [...text];
  const { ref, widths } = useDigitWidths();
  const { slots, hourSlack } = slotWidths(chars, widths, hourCycle);
  return (
    <span aria-hidden data-fit-slack={hourSlack} className="relative inline-flex leading-none proportional-nums">
      {/* Invisible row of 0–9 in the same font, used for measuring. */}
      <span ref={ref} className="pointer-events-none invisible absolute top-0 left-0 flex whitespace-nowrap">
        {DIGITS.map((d) => (
          <span key={d} className="inline-block">
            {d}
          </span>
        ))}
      </span>
      {chars.map((ch, i) => {
        const key = chars.length - i; // count from the right so "9:59" → "10:00" keeps minutes in place
        if (!/\d/.test(ch)) {
          return (
            <span key={key} className="inline-block h-[1em] leading-none">
              {ch}
            </span>
          );
        }
        if (mode === 'roll') return <RollingDigit key={key} value={Number(ch)} width={slots[i]} />;
        if (mode === 'none') {
          return (
            <span key={key} className="inline-block text-center" style={slotStyle(slots[i])}>
              {ch}
            </span>
          );
        }
        return <SwapDigit key={key} value={ch} mode={mode} width={slots[i]} />;
      })}
    </span>
  );
}

/**
 * Shrinks the clock to fit its column when it would be wider (e.g. with seconds in the split layout),
 * so it can never push the content beside it. The row is sized in em, so its width ÷ font size is
 * the same at any size — that ratio gives the largest font size that fits.
 */
function useFitWidth() {
  const boxRef = useRef<HTMLElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<number | null>(null);

  useLayoutEffect(() => {
    const box = boxRef.current;
    const row = rowRef.current;
    if (!box || !row) return;
    const measure = () => {
      const fontSize = parseFloat(getComputedStyle(row).fontSize) || 1;
      // Width in em, plus room for the widest hour (see slotWidths).
      const slack = Number(row.querySelector<HTMLElement>('[data-fit-slack]')?.dataset.fitSlack) || 0;
      const ratio = row.offsetWidth / fontSize + slack;
      if (!ratio || !box.clientWidth) return;
      const next = Math.floor(box.clientWidth / ratio);
      // Shrink straight away; only grow by 2px or more, so rounding wobble can't feed back into itself.
      setFit((prev) => (prev === null || next < prev || next - prev >= 2 ? next : prev));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    ro.observe(row);
    return () => ro.disconnect();
  }, []);

  return { boxRef, rowRef, fit };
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
  // Preferred clock size; useFitWidth may shrink it to fit the column.
  const size = compact
    ? '[--clock-size:3.75rem] sm:[--clock-size:4.5rem]'
    : zen
      ? '[--clock-size:6rem] sm:[--clock-size:10rem]'
      : '[--clock-size:6rem] sm:[--clock-size:8rem]';
  const { boxRef, rowRef, fit } = useFitWidth();
  const greeting = greetingFor(now.getHours());
  const GreetingIcon = greeting.icon;

  return (
    <section ref={boxRef} className={`flex w-full flex-col select-none ${align}`}>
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
      <div
        ref={rowRef}
        className={`flex items-baseline gap-[0.07em] whitespace-nowrap ${size}`}
        style={{ fontSize: fit ? `min(var(--clock-size), ${fit}px)` : 'var(--clock-size)' }}
      >
        <time
          dateTime={now.toISOString()}
          aria-label={dayPeriod ? `${time} ${dayPeriod}` : time}
          className={`leading-none ${CLOCK_STYLE_CLASS[clockStyle]} ${hacker ? 'phosphor text-accent' : ''}`}
        >
          <RollingTime text={time} mode={clockMotion} hourCycle={clock24h ? 24 : 12} />
          {hacker && <span aria-hidden className="caret-blink ml-[0.08em] inline-block h-[0.74em] w-[0.2em] bg-accent/80 align-[-0.04em] phosphor" />}
          {dev && <span aria-hidden className="caret-blink ml-[0.06em] inline-block h-[0.78em] w-[0.1em] bg-accent align-[-0.02em]" />}
        </time>
        {dayPeriod && (
          <span className={`font-medium text-slate-500 dark:text-slate-400 ${compact ? 'text-[0.25em]' : 'text-[0.19em]'}`}>{dayPeriod}</span>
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
