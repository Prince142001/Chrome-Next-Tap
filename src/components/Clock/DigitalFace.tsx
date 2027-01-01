import { useLayoutEffect, useRef, useState } from 'react';
import { useSettings } from '@/store/settings';
import { CLOCK_STYLE_CLASS, formatTime } from './format';
import { RollingTime } from './RollingTime';

/**
 * Shrinks the clock to fit its column when it would be wider (e.g. with seconds in the split layout),
 * so it can never push the content beside it. The row is sized in em, so its width ÷ font size is
 * the same at any size — that ratio gives the largest font size that fits.
 */
function useFitWidth() {
  const boxRef = useRef<HTMLDivElement>(null);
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

const PREFERRED = 'calc(var(--clock-size) * var(--clock-scale, 1))';

/**
 * The classic face: big digits that roll, flip or fade as they change. `size` replaces the
 * layout's preferred size (a class setting --clock-size), e.g. for the idle screen.
 */
export function DigitalFace({ now, size: sizeClass }: { now: Date; size?: string }) {
  const { clock24h, showSeconds, clockStyle, layout } = useSettings();
  const clockMotion = useSettings((s) => s.appearance.motion.clock);
  const skin = useSettings((s) => s.appearance.skin);
  const dev = skin === 'developer';
  const hacker = skin === 'hacker';
  const { time, dayPeriod } = formatTime(now, clock24h, showSeconds);
  const compact = layout === 'compact';
  // Preferred clock size (times Clock → Size); useFitWidth may shrink it to fit the column.
  const size =
    sizeClass ??
    (compact
      ? '[--clock-size:3.75rem] sm:[--clock-size:4.5rem]'
      : layout === 'zen'
        ? '[--clock-size:6rem] sm:[--clock-size:10rem]'
        : '[--clock-size:6rem] sm:[--clock-size:8rem]');
  const { boxRef, rowRef, fit } = useFitWidth();

  return (
    // justify-content is inherited, so the digits line up the way the clock block does.
    <div ref={boxRef} className="flex w-full [justify-content:inherit]">
      <div
        ref={rowRef}
        className={`flex items-baseline gap-[0.07em] whitespace-nowrap ${size}`}
        style={{ fontSize: fit ? `min(${PREFERRED}, ${fit}px)` : PREFERRED }}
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
    </div>
  );
}
