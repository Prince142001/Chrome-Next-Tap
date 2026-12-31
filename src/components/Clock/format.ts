import type { ClockStyle } from '@/store/settings';

/** Font treatment for each Clock → Number style (digital clock and the day ring's centre). */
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
