export interface SearchEngine {
  id: string;
  name: string;
  /** Search URL template; `%s` is replaced with the encoded query. */
  url: string;
  /** Used to show the engine's favicon. */
  homepage: string;
  custom?: boolean;
}

export const SEARCH_ENGINES: SearchEngine[] = [
  { id: 'google', name: 'Google', url: 'https://www.google.com/search?q=%s', homepage: 'https://www.google.com' },
  { id: 'bing', name: 'Bing', url: 'https://www.bing.com/search?q=%s', homepage: 'https://www.bing.com' },
  { id: 'duckduckgo', name: 'DuckDuckGo', url: 'https://duckduckgo.com/?q=%s', homepage: 'https://duckduckgo.com' },
  { id: 'brave', name: 'Brave', url: 'https://search.brave.com/search?q=%s', homepage: 'https://search.brave.com' },
  { id: 'yahoo', name: 'Yahoo', url: 'https://search.yahoo.com/search?p=%s', homepage: 'https://search.yahoo.com' },
  { id: 'ecosia', name: 'Ecosia', url: 'https://www.ecosia.org/search?q=%s', homepage: 'https://www.ecosia.org' },
];

export const DEFAULT_ENGINE_ID = 'google';

export const allEngines = (custom: SearchEngine[]) => [...SEARCH_ENGINES, ...custom];

export function getEngine(id: string, custom: SearchEngine[] = []): SearchEngine {
  return allEngines(custom).find((e) => e.id === id) ?? SEARCH_ENGINES[0];
}

export function buildSearchUrl(engine: SearchEngine, query: string): string {
  return engine.url.replaceAll('%s', encodeURIComponent(query));
}
