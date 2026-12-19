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
