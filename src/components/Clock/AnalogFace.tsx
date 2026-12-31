import { memo, useEffect, useLayoutEffect, useRef } from 'react';
import { useMotionAllowed } from '@/hooks/useMotionAllowed';
import { clockMs } from '@/lib/time';
import { useSettings } from '@/store/settings';
import { formatTime } from './format';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
/** How long each hand takes to go round once. */
const TURN = { hour: 12 * HOUR, minute: HOUR, second: MINUTE } as const;
type Hand = keyof typeof TURN;
const HANDS = Object.keys(TURN) as Hand[];

/** Minute marks, hour marks and the four main numerals. Never changes, so it's drawn once. */
const Dial = memo(function Dial() {
  return (
    <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden>
      {Array.from({ length: 60 }, (_, i) => {
        const hour = i % 5 === 0;
        return (
          <line
            key={i}
            x1="50"
            y1="4.5"
            x2="50"
            y2={hour ? 9.5 : 6.5}
            transform={`rotate(${i * 6} 50 50)`}
            className={hour ? 'ad-hour' : 'ad-minute'}
          />
        );
      })}
      {[12, 3, 6, 9].map((n, i) => (
        <text key={n} x={50 + 33 * Math.sin((i * Math.PI) / 2)} y={50 - 33 * Math.cos((i * Math.PI) / 2)} className="ad-num">
          {n}
        </text>
      ))}
    </svg>
  );
});

/**
 * A round clock. When animations are allowed every hand turns smoothly (the second hand sweeps);
 * otherwise, or with Clock digits set to Static, the hands step once a second.
 */
export function AnalogFace({ now }: { now: Date }) {
  const clock24h = useSettings((s) => s.clock24h);
  const secondHand = useSettings((s) => s.secondHand);
  const still = useSettings((s) => s.appearance.motion.clock === 'none');
  const sweep = useMotionAllowed() && !still;
  const hourRef = useRef<HTMLDivElement>(null);
  const minuteRef = useRef<HTMLDivElement>(null);
  const secondRef = useRef<HTMLDivElement>(null);
  const resync = useRef<(() => void) | null>(null);

  // Sweeping hands run as never-ending animations on the compositor, so nothing re-renders per
  // frame. They're put back in step with the wall clock once a minute and whenever the tab returns.
  useLayoutEffect(() => {
    if (!sweep) return;
    const els: Record<Hand, HTMLDivElement | null> = { hour: hourRef.current, minute: minuteRef.current, second: secondRef.current };
    const running = HANDS.flatMap((hand) => {
      const el = els[hand];
      if (!el) return [];
      const anim = el.animate([{ transform: 'rotate(0turn)' }, { transform: 'rotate(1turn)' }], {
        duration: TURN[hand],
        iterations: Infinity,
      });
      return [{ hand, anim }];
    });
    const sync = () => {
      const ms = clockMs();
      for (const { hand, anim } of running) anim.currentTime = ms % TURN[hand];
    };
    sync();
    resync.current = sync;
    document.addEventListener('visibilitychange', sync);
    return () => {
      resync.current = null;
      document.removeEventListener('visibilitychange', sync);
      for (const { anim } of running) anim.cancel();
    };
  }, [sweep, secondHand]);

  const minute = now.getMinutes();
  useEffect(() => resync.current?.(), [minute]);

  // Stepping hands: placed from the current second on every render.
  const ms = clockMs(now) - now.getMilliseconds();
  const placed = (hand: Hand) => (sweep ? undefined : { transform: `rotate(${(ms % TURN[hand]) / TURN[hand]}turn)` });
  const { time, dayPeriod } = formatTime(now, clock24h, false);

  return (
    <div role="img" aria-label={dayPeriod ? `${time} ${dayPeriod}` : time} className="face-analog glass rounded-full">
      <Dial />
      <div ref={hourRef} className="ah ah-hour" style={placed('hour')}>
        <i />
      </div>
      <div ref={minuteRef} className="ah ah-minute" style={placed('minute')}>
        <i />
      </div>
      {secondHand && (
        <div ref={secondRef} className="ah ah-second" style={placed('second')}>
          <i />
        </div>
      )}
      <span className="ah-cap" />
    </div>
  );
}
