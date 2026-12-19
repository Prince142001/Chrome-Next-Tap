import { useState, type FormEvent } from 'react';
import { Check, Trash2 } from 'lucide-react';
import { Favicon } from '@/components/ui/Favicon';
import { Toggle } from '@/components/ui/Toggle';
import { inputClass, primaryButton } from '@/components/ui/field';
import { allEngines } from '@/data/searchEngines';
import { normalizeUrl } from '@/lib/url';
import { useSettings } from '@/store/settings';
import { Group } from '../parts';

export function SearchSection() {
  const { searchEngineId, customEngines, searchNewTab, update, addEngine, removeEngine } = useSettings();
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');

  const onAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError('Give the engine a name.');
    if (!url.includes('%s')) return setError('The URL must contain %s where the search terms go.');
    const normalized = normalizeUrl(url.replaceAll('%s', 'NEXTAB_QUERY'));
    if (!normalized) return setError('Enter a valid URL, e.g. https://example.com/search?q=%s');
    const template = normalized.replaceAll('NEXTAB_QUERY', '%s');
    addEngine({ name: name.trim(), url: template, homepage: new URL(normalized).origin });
    setName('');
    setUrl('');
    setError('');
  };

  return (
    <>
      <Group title="Default search engine" description="Also remembered when you switch engines from the search bar.">
        <ul className="space-y-1">
          {allEngines(customEngines).map((e) => {
            const active = e.id === searchEngineId;
            return (
              <li key={e.id} className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => update({ searchEngineId: e.id })}
                  aria-pressed={active}
                  className={`flex flex-1 items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition ${active ? 'bg-accent/10' : 'hover:bg-slate-900/5 dark:hover:bg-white/5'}`}
                >
                  <Favicon url={e.homepage} size={18} />
                  <span className="flex-1">
                    {e.name}
                    {e.custom && <span className="ml-2 text-xs text-slate-500">custom</span>}
                  </span>
                  {active && <Check size={16} className="text-accent" />}
                </button>
                {e.custom && (
                  <button
                    type="button"
                    onClick={() => removeEngine(e.id)}
                    aria-label={`Remove ${e.name}`}
                    className="rounded-lg p-2 text-slate-500 transition hover:bg-red-500/10 hover:text-red-600"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </Group>

      <Group title="Add a custom search engine" description="Use %s where the search terms should go.">
        <form onSubmit={onAdd} className="space-y-2" noValidate>
          <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} placeholder="Name, e.g. Wikipedia" aria-label="Engine name" maxLength={30} />
          <input
            className={inputClass}
            value={url}
            onChange={(e) => (setUrl(e.target.value), setError(''))}
            placeholder="https://en.wikipedia.org/w/index.php?search=%s"
            aria-label="Search URL"
          />
          {error && <p className="text-xs text-red-500">{error}</p>}
          <button type="submit" className={primaryButton}>
            Add engine
          </button>
        </form>
      </Group>

      <Group title="Behavior">
        <Toggle label="Open search results in a new tab" checked={searchNewTab} onChange={(v) => update({ searchNewTab: v })} />
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Tip: press <kbd className="rounded border border-slate-400/40 px-1">/</kbd> to focus search, and{' '}
          <kbd className="rounded border border-slate-400/40 px-1">Ctrl</kbd>+<kbd className="rounded border border-slate-400/40 px-1">Enter</kbd> to
          search in a new tab. Typing an address like github.com opens it directly.
        </p>
      </Group>
    </>
  );
}
