import { memo } from 'react';
import { useSettings } from '@/store/settings';
import { COLS, GRID, wordTime } from './words';

/**
 * A word clock: the time is spelled out in lit letters, rounded down to five minutes, with a dot
 * lighting for each minute past that. Only re-renders when the minute changes.
 */
export const WordFace = memo(function WordFace({ hour, minute }: { hour: number; minute: number }) {
  const still = useSettings((s) => s.appearance.motion.clock === 'none');
  const words = wordTime(hour, minute);
  // Lit cells in reading order, so a new phrase can light up letter by letter.
  const order = new Map<number, number>();
  for (const word of words) for (let i = 0; i < word.len; i++) order.set(word.row * COLS + word.col + i, order.size);
  const extra = minute % 5;
  const said = words.map((x) => x.say).join(' ');
  const label = `${said.charAt(0).toUpperCase()}${said.slice(1)}${extra ? `, plus ${extra} minute${extra > 1 ? 's' : ''}` : ''}`;

  return (
    <div role="img" aria-label={label} className={`face-words glass rounded-3xl ${still ? 'is-still' : ''}`}>
      {/* Padded inside, not on the face: the face is what the letters measure their size against. */}
      <div className="wc-board">
        <div className="wc-grid" aria-hidden>
          {GRID.flatMap((row, r) =>
            [...row].map((ch, c) => {
              const lit = order.get(r * COLS + c);
              return (
                <span
                  key={r * COLS + c}
                  className={lit === undefined ? 'wc-letter' : 'wc-letter is-on'}
                  style={lit === undefined ? undefined : { transitionDelay: `${lit * 35}ms` }}
                >
                  {ch}
                </span>
              );
            }),
          )}
        </div>
        <div className="wc-dots" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={i < extra ? 'is-on' : undefined} />
          ))}
        </div>
      </div>
    </div>
  );
});
