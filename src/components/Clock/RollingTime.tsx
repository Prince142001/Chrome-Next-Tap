import { useLayoutEffect, useRef, useState } from 'react';
import type { Motion } from '@/data/themes';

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
