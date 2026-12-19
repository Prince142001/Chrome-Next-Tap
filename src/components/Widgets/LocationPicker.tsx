import { useEffect, useState } from 'react';
import { LocateFixed, Loader2, MapPin } from 'lucide-react';
import { inputClass } from '@/components/ui/field';
import { currentLocation, searchCities, type WeatherLocation } from '@/lib/weather';

type Result = WeatherLocation & { detail: string };

/** City search (Open-Meteo geocoding) + "use my location". */
export function LocationPicker({ onPick }: { onPick: (loc: WeatherLocation) => void }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Result[]>([]);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [locating, setLocating] = useState(false);

  // Debounced search as you type.
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) return setResults([]);
    setStatus('loading');
    const timer = window.setTimeout(() => {
      searchCities(q)
        .then((r) => {
          setResults(r);
          setStatus('idle');
        })
        .catch(() => setStatus('error'));
    }, 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  const locate = async () => {
    setLocating(true);
    try {
      onPick(await currentLocation());
    } catch {
      setStatus('error');
    } finally {
      setLocating(false);
    }
  };

  return (
    <div className="space-y-2">
      <input className={inputClass} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search for a city…" aria-label="City" />
      {status === 'loading' && <p className="text-xs text-slate-500">Searching…</p>}
      {status === 'error' && <p className="text-xs text-red-500">Couldn’t get a location. Check your connection and try again.</p>}
      {results.length > 0 && (
        <ul className="max-h-40 overflow-y-auto rounded-lg bg-slate-900/5 p-1 dark:bg-white/5">
          {results.map((r) => (
            <li key={`${r.latitude},${r.longitude}`}>
              <button
                type="button"
                onClick={() => onPick({ name: r.name, latitude: r.latitude, longitude: r.longitude })}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition hover:bg-slate-900/5 dark:hover:bg-white/10"
              >
                <MapPin size={13} className="shrink-0 text-slate-400" />
                <span className="truncate">
                  {r.name}
                  {r.detail && <span className="text-xs text-slate-500"> · {r.detail}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <button
        type="button"
        onClick={locate}
        disabled={locating}
        className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-accent transition hover:bg-accent/10 disabled:opacity-60"
      >
        {locating ? <Loader2 size={14} className="animate-spin" /> : <LocateFixed size={14} />} Use my current location
      </button>
    </div>
  );
}
