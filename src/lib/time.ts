const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto', style: 'short' });

/** "5 min. ago", "yesterday"… */
export function relativeTime(timestamp: number, now = Date.now()): string {
  const diff = (timestamp - now) / 1000;
  const abs = Math.abs(diff);
  if (abs < 45) return 'just now';
  if (abs < 3600) return rtf.format(Math.round(diff / 60), 'minute');
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), 'hour');
  return rtf.format(Math.round(diff / 86400), 'day');
}

/** Local date as YYYY-MM-DD. */
export function isoDate(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Due-date label and whether it's overdue. */
export function dueLabel(due: string): { text: string; overdue: boolean; today: boolean } {
  const today = isoDate();
  const tomorrow = isoDate(new Date(Date.now() + 86400000));
  if (due === today) return { text: 'Today', overdue: false, today: true };
  if (due === tomorrow) return { text: 'Tomorrow', overdue: false, today: false };
  const [y, m, d] = due.split('-').map(Number);
  const text = new Date(y, m - 1, d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  return { text, overdue: due < today, today: false };
}

/** Days since the Unix epoch in local time — changes once per day. */
export const dayNumber = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);

export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

/** ISO-8601 week number (weeks start Monday; week 1 contains the first Thursday). */
export function isoWeek(d = new Date()): number {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  return Math.ceil(((t.getTime() - Date.UTC(t.getUTCFullYear(), 0, 1)) / 86400000 + 1) / 7);
}

/** Local UTC offset like "UTC+5:30" or "UTC−3". */
export function utcOffset(d = new Date()): string {
  const mins = -d.getTimezoneOffset();
  const sign = mins >= 0 ? '+' : '−';
  const h = Math.floor(Math.abs(mins) / 60);
  const m = Math.abs(mins) % 60;
  return `UTC${sign}${h}${m ? `:${String(m).padStart(2, '0')}` : ''}`;
}

/** How far the wall clock has gone round today, in ms (what an analog clock's hands show). */
export function clockMs(d = new Date()): number {
  return ((d.getHours() * 60 + d.getMinutes()) * 60 + d.getSeconds()) * 1000 + d.getMilliseconds();
}

/** Share of today that has passed (0–1) and the ms left until midnight; right on days the clocks change. */
export function dayProgress(d = new Date()): { done: number; left: number } {
  const start = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const end = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
  return { done: (d.getTime() - start) / (end - start), left: end - d.getTime() };
}
