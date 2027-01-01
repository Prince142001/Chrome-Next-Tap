/**
 * Small fuzzy matcher for the command bar. Every word you type has to match the title or the
 * keywords somewhere. Matches at the start of the title or of a word rank highest, then anywhere
 * inside a word, then letters in order ("lfr" finds "Lo-fi Rain"). Title matches report which
 * characters matched, for highlighting.
 */

/** [start, end) positions in the title. */
export type Range = [number, number];

export interface Match {
  score: number;
  ranges: Range[];
}

/** Lower-cases and drops accents one character for one, so positions still line up with the original. */
export function fold(text: string): string {
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const base = ch.normalize('NFD')[0].toLowerCase();
    out += base.length === 1 ? base : ch;
  }
  return out;
}

const isWordChar = (c: string | undefined) => c !== undefined && /[\p{L}\p{N}]/u.test(c);
const isWordStart = (s: string, i: number) => i === 0 || !isWordChar(s[i - 1]);

/** Letters of `t` in order inside `s`. Prefers the starts of words ("lfr" → Lo-fi Rain), then any order-keeping spread. */
function lettersInOrder(t: string, s: string): Match | null {
  if (t.length < 2) return null;
  // Word starts, each letter either continuing the previous match or starting a new word.
  const starts: number[] = [];
  for (const c of t) {
    const prev = starts.at(-1);
    if (prev !== undefined && s[prev + 1] === c) {
      starts.push(prev + 1);
      continue;
    }
    let j = prev === undefined ? 0 : prev + 1;
    while (j < s.length && !(s[j] === c && isWordStart(s, j))) j++;
    if (j >= s.length) {
      starts.length = 0;
      break;
    }
    starts.push(j);
  }
  if (starts.length === t.length) return { score: 62, ranges: toRanges(starts) };

  // Any spread, as long as the letters stay fairly close together.
  const hits: number[] = [];
  let from = 0;
  for (const c of t) {
    const j = s.indexOf(c, from);
    if (j < 0) return null;
    hits.push(j);
    from = j + 1;
  }
  const density = t.length / (hits.at(-1)! - hits[0] + 1);
  if (density < 0.5 || !isWordStart(s, hits[0])) return null;
  return { score: 25 + 15 * density, ranges: toRanges(hits) };
}

/** Runs of consecutive positions → ranges. */
function toRanges(positions: number[]): Range[] {
  const ranges: Range[] = [];
  for (const p of positions) {
    const last = ranges.at(-1);
    if (last && last[1] === p) last[1] = p + 1;
    else ranges.push([p, p + 1]);
  }
  return ranges;
}

function wordInTitle(t: string, title: string): Match | null {
  if (title === t) return { score: 100, ranges: [[0, t.length]] };
  if (title.startsWith(t)) return { score: 90, ranges: [[0, t.length]] };
  let inside = -1;
  for (let i = title.indexOf(t); i !== -1; i = title.indexOf(t, i + 1)) {
    if (isWordStart(title, i)) return { score: 75, ranges: [[i, i + t.length]] };
    if (inside < 0) inside = i;
  }
  // Inside a word only from two letters on, so a single "a" doesn't match everything.
  if (inside >= 0 && t.length >= 2) return { score: 50, ranges: [[inside, inside + t.length]] };
  return lettersInOrder(t, title);
}

/** Keywords only match from the start of a word: "git" shouldn't find "digital". */
function wordInKeywords(t: string, keywords: string): number {
  for (let i = keywords.indexOf(t); i !== -1; i = keywords.indexOf(t, i + 1)) if (isWordStart(keywords, i)) return 45;
  return 0;
}

function mergeRanges(ranges: Range[]): Range[] {
  const sorted = [...ranges].sort((a, b) => a[0] - b[0]);
  const out: Range[] = [];
  for (const r of sorted) {
    const last = out.at(-1);
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else out.push([r[0], r[1]]);
  }
  return out;
}

/** Scores `query` against an item; null when some word of the query matches nothing. */
export function matchItem(query: string, title: string, keywords = ''): Match | null {
  const q = fold(query).trim().replace(/\s+/g, ' ');
  if (!q) return { score: 0, ranges: [] };
  const t = fold(title);
  const k = fold(keywords);
  const words = q.split(' ');
  let total = 0;
  const ranges: Range[] = [];
  for (const w of words) {
    const inTitle = wordInTitle(w, t);
    const inKeywords = wordInKeywords(w, k);
    if (!inTitle && !inKeywords) return null;
    if (inTitle && inTitle.score >= inKeywords) {
      total += inTitle.score;
      ranges.push(...inTitle.ranges);
    } else total += inKeywords;
  }
  let score = total / words.length;
  // The whole phrase, in order, beats the same words scattered around.
  if (words.length > 1) {
    if (t.startsWith(q)) score += 20;
    else if (t.includes(q)) score += 10;
  }
  // Between equal matches, the shorter title is the closer one ("Dark" before "Dark mode").
  score -= Math.min(title.length, 60) * 0.05;
  return { score, ranges: mergeRanges(ranges) };
}
