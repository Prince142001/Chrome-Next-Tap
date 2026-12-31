/**
 * The letter board. Every phrase reads left to right, top to bottom, and the spare letters hide
 * "NEXTAB" in the first row.
 */
export const GRID = [
  'ITNISEXTABL',
  'QUARTERDTEN',
  'TWENTYRFIVE',
  'HALFBPASTTO',
  'ONETWOTHREE',
  'FOURFIVESIX',
  'SEVENEIGHTM',
  'NINEKTWELVE',
  'TENZELEVENW',
  'AYVZEOCLOCK',
];
export const COLS = GRID[0].length;

/** A word on the board: its row, first column and length, plus how it's read aloud. */
export type Word = { row: number; col: number; len: number; say: string };
const w = (row: number, col: number, len: number, say = GRID[row].slice(col, col + len).toLowerCase()): Word => ({ row, col, len, say });

const IT = w(0, 0, 2);
const IS = w(0, 3, 2);
const QUARTER = w(1, 0, 7);
const TEN_MIN = w(1, 8, 3);
const TWENTY = w(2, 0, 6);
const FIVE_MIN = w(2, 7, 4);
const HALF = w(3, 0, 4);
const PAST = w(3, 5, 4);
const TO = w(3, 9, 2);
const OCLOCK = w(9, 5, 6, 'o’clock');
/** Hour words, starting with twelve so the index is the hour on a 12-hour dial. */
const HOURS = [w(7, 5, 6), w(4, 0, 3), w(4, 3, 3), w(4, 6, 5), w(5, 0, 4), w(5, 4, 4), w(5, 8, 3), w(6, 0, 5), w(6, 5, 5), w(7, 0, 4), w(8, 0, 3), w(8, 4, 6)];
/** What comes before "past"/"to" for each five minutes of the hour. */
const MINUTES: Word[][] = [[], [FIVE_MIN], [TEN_MIN], [QUARTER], [TWENTY], [TWENTY, FIVE_MIN], [HALF], [TWENTY, FIVE_MIN], [TWENTY], [QUARTER], [TEN_MIN], [FIVE_MIN]];

/** The words to light for a time, e.g. 10:27 → IT IS TWENTY FIVE PAST TEN (+2 minute dots). */
export function wordTime(hour: number, minute: number): Word[] {
  const step = Math.floor(minute / 5);
  if (step === 0) return [IT, IS, HOURS[hour % 12], OCLOCK];
  return step <= 6 ? [IT, IS, ...MINUTES[step], PAST, HOURS[hour % 12]] : [IT, IS, ...MINUTES[step], TO, HOURS[(hour + 1) % 12]];
}
