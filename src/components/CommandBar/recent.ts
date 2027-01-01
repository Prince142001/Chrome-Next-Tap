/** Commands you ran lately, newest first. Kept per device (this browser), not per profile. */
const KEY = 'nextab-command-recent';
const MAX = 8;

export function loadRecent(): string[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function rememberRecent(id: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify([id, ...loadRecent().filter((x) => x !== id)].slice(0, MAX)));
  } catch {
    // Storage full or blocked: Recent just won't update.
  }
}
