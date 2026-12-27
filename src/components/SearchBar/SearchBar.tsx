import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, ChevronDown, Search, SlidersHorizontal } from 'lucide-react';
import { Favicon } from '@/components/ui/Favicon';
import { useDismiss } from '@/hooks/useDismiss';
import { allEngines, buildSearchUrl, getEngine } from '@/data/searchEngines';
import { looksLikeUrl, normalizeUrl } from '@/lib/url';
import { isTerminalSkin } from '@/data/themes';
import { useSettings } from '@/store/settings';
import { useUI } from '@/store/ui';

export function SearchBar() {
  const { searchEngineId, customEngines, searchNewTab, update } = useSettings();
  const skin = useSettings((s) => s.appearance.skin);
  const dev = isTerminalSkin(skin);
  const hacker = skin === 'hacker';
  const openSettings = useUI((s) => s.openSettings);
  const engine = getEngine(searchEngineId, customEngines);
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useDismiss(menuRef, menuOpen, () => setMenuOpen(false));

  // "/" focuses the search box from anywhere on the page (Ctrl/⌘+K too, if the browser lets it through).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest('input, textarea, select, [contenteditable="true"]');
      const slash = e.key === '/' && !typing;
      const cmdK = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k';
      if (!slash && !cmdK) return;
      e.preventDefault();
      inputRef.current?.focus();
      inputRef.current?.select();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const go = (newTab: boolean) => {
    const q = query.trim();
    if (!q) return;
    const target = (looksLikeUrl(q) && normalizeUrl(q)) || buildSearchUrl(engine, q);
    if (newTab) window.open(target, '_blank', 'noopener');
    else window.location.assign(target);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    go(searchNewTab);
  };

  return (
    <form onSubmit={onSubmit} role="search" className="command-bar glass relative z-10 flex w-full items-center rounded-2xl p-2 transition-shadow duration-300">
      <div ref={menuRef} className="relative">
        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          aria-haspopup="listbox"
          aria-expanded={menuOpen}
          aria-label={`Search engine: ${engine.name}`}
          title="Change search engine"
          className="flex h-11 items-center gap-1.5 rounded-xl px-3 transition hover:bg-slate-900/5 dark:hover:bg-white/10"
        >
          <Favicon url={engine.homepage} size={20} />
          <ChevronDown size={14} className="text-slate-500" />
        </button>

        {menuOpen && (
          <div className="glass-strong absolute top-full left-0 z-30 mt-2 w-56 animate-pop-in rounded-xl p-1.5">
            <ul role="listbox" aria-label="Search engines" className="max-h-80 overflow-y-auto">
              {allEngines(customEngines).map((e) => (
                <li key={e.id} role="option" aria-selected={e.id === engine.id}>
                  <button
                    type="button"
                    onClick={() => {
                      update({ searchEngineId: e.id });
                      setMenuOpen(false);
                      inputRef.current?.focus();
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition hover:bg-slate-900/5 dark:hover:bg-white/10"
                  >
                    <Favicon url={e.homepage} size={18} />
                    <span className="flex-1 truncate">{e.name}</span>
                    {e.id === engine.id && <Check size={16} className="text-accent" />}
                  </button>
                </li>
              ))}
            </ul>
            <div className="my-1 border-t border-slate-900/10 dark:border-white/10" />
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                openSettings('search');
              }}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-slate-500 transition hover:bg-slate-900/5 dark:text-slate-400 dark:hover:bg-white/10"
            >
              <SlidersHorizontal size={16} /> Manage search engines
            </button>
          </div>
        )}
      </div>

      {dev && (
        <span aria-hidden className="pl-2 font-mono text-lg font-semibold text-accent select-none">
          {hacker ? '$' : '❯'}
        </span>
      )}
      <input
        ref={inputRef}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            go(true);
          }
        }}
        type="text"
        autoComplete="off"
        spellCheck={false}
        placeholder={hacker ? `query --engine=${engine.name.toLowerCase()} <terms|url>` : dev ? `search ${engine.name.toLowerCase()} or open a url…` : `Search ${engine.name} or type a URL`}
        aria-label="Search"
        className={`h-12 min-w-0 flex-1 bg-transparent outline-none placeholder:text-slate-400 ${dev ? 'px-2 font-mono text-base' : 'px-3 text-lg'}`}
      />

      <kbd className="mr-2 hidden rounded-md border border-slate-900/10 px-1.5 py-0.5 text-xs text-slate-400 sm:block dark:border-white/10">
        /
      </kbd>
      <button
        type="submit"
        aria-label="Search"
        className="grid size-12 place-items-center rounded-xl bg-accent text-white shadow-lg shadow-accent/30 transition hover:scale-105 hover:brightness-110"
      >
        <Search size={18} />
      </button>
    </form>
  );
}
