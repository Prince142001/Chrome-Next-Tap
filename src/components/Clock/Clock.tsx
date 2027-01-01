import { useState } from 'react';
import { Moon, Sun, Sunrise, Sunset, type LucideIcon } from 'lucide-react';
import { phaseFor, type DayPhase } from '@/hooks/useDayPhase';
import { useNow } from '@/hooks/useNow';
import { isoDate } from '@/lib/time';
import { useSettings, type ClockFace, type ClockSize, type Layout } from '@/store/settings';
import { AnalogFace } from './AnalogFace';
import { DigitalFace } from './DigitalFace';
import { RingFace } from './RingFace';
import { WordFace } from './WordFace';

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

/**
 * How big the analog, word and ring faces are in each layout. Capped by the window height too, so
 * on a short window (laptop, browser zoom) they leave room for search and shortcuts; they also
 * shrink to fit a narrow column.
 */
const FACE_SIZE: Record<Layout, string> = {
  center: '[--face:min(11rem,21vh)] sm:[--face:min(12.5rem,21vh)]',
  left: '[--face:min(11rem,21vh)] sm:[--face:min(12.5rem,21vh)]',
  split: '[--face:min(13rem,32vh)] sm:[--face:min(15rem,32vh)]',
  compact: '[--face:min(8rem,18vh)] sm:[--face:min(9rem,18vh)]',
  zen: '[--face:min(12rem,24vh)] sm:[--face:min(14rem,24vh)]',
};

/** Clock → Size: scales every face (digital included) from its size in the layout. */
const SIZE_SCALE: Record<ClockSize, number> = { small: 0.8, medium: 1, large: 1.25 };

/** The chosen face. `digitalSize` replaces the digital face's size for the layout (see DigitalFace). */
export function Face({ face, now, digitalSize }: { face: ClockFace; now: Date; digitalSize?: string }) {
  switch (face) {
    case 'analog':
      return <AnalogFace now={now} />;
    case 'words':
      return <WordFace hour={now.getHours()} minute={now.getMinutes()} />;
    case 'ring':
      return <RingFace now={now} />;
    default:
      return <DigitalFace now={now} size={digitalSize} />;
  }
}

/** The date under the clock, in the skin's voice. `className` sets its size and spacing. */
export function ClockDate({ now, className = 'mt-3 text-xs' }: { now: Date; className?: string }) {
  const skin = useSettings((s) => s.appearance.skin);
  if (skin === 'developer') {
    return (
      <p className={`font-mono text-slate-500 dark:text-slate-400 ${className}`}>
        <span className="text-accent">❯</span> {now.toLocaleDateString(undefined, { weekday: 'short' }).toLowerCase()} {isoDate(now)}
      </p>
    );
  }
  if (skin === 'hacker') {
    return (
      <p className={`font-mono tracking-[0.2em] text-accent/70 uppercase ${className}`}>
        sys.date {isoDate(now)} <span className="opacity-60">//</span> {now.toLocaleDateString(undefined, { weekday: 'short' })}
      </p>
    );
  }
  return (
    <p className={`font-medium tracking-[0.2em] text-slate-500 uppercase dark:text-slate-400 ${className}`}>
      {now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
    </p>
  );
}

export function Clock() {
  const now = useNow();
  const { userName, showGreeting, showDate, layout, clockFace, clockSize } = useSettings();
  const skin = useSettings((s) => s.appearance.skin);
  const dev = skin === 'developer';
  const hacker = skin === 'hacker';
  const name = userName.trim();
  const compact = layout === 'compact';
  const left = layout === 'left' || layout === 'split';
  const greeting = greetingFor(now.getHours());
  const GreetingIcon = greeting.icon;
  const graphic = clockFace !== 'digital';

  // A face picked after the page opened eases in; the one on show at load just uses the entrance.
  const [shownFace, setShownFace] = useState(clockFace);
  const [switched, setSwitched] = useState(false);
  if (shownFace !== clockFace) {
    setShownFace(clockFace);
    setSwitched(true);
  }

  return (
    <section
      className={`flex w-full flex-col select-none ${left ? 'items-start text-left' : 'items-center text-center'} ${FACE_SIZE[layout]}`}
      style={{ '--clock-scale': SIZE_SCALE[clockSize] } as React.CSSProperties}
    >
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
      <div key={clockFace} className={`flex w-full ${left ? 'justify-start' : 'justify-center'} ${graphic && !compact ? 'my-1' : ''} ${switched ? 'face-in' : ''}`}>
        <Face face={clockFace} now={now} />
      </div>
      {showDate && <ClockDate now={now} />}
    </section>
  );
}
