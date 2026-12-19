const URL_LIKE = /^(https?:\/\/)?(localhost|(\d{1,3}\.){3}\d{1,3}|([\w-]+\.)+[a-z]{2,})(:\d+)?([/?#]\S*)?$/i;

/** Does the search-box input look like an address rather than a query? */
export function looksLikeUrl(input: string): boolean {
  return URL_LIKE.test(input.trim());
}

/** Turns "github.com" into "https://github.com/". Returns null if invalid. */
export function normalizeUrl(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const withProtocol = /^[a-z][a-z\d+\-.]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(withProtocol);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    if (!url.hostname.includes('.') && url.hostname !== 'localhost') return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function hostnameOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

/** "github.com" → "Github" — a sensible default name for a new shortcut. */
export function titleFromUrl(url: string): string {
  const label = hostnameOf(url).split('.').slice(-2, -1)[0] ?? hostnameOf(url);
  return label ? label.charAt(0).toUpperCase() + label.slice(1) : url;
}
