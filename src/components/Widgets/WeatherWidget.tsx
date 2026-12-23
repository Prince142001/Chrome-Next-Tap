import { useCallback, useEffect, useState } from 'react';
import { CloudSun, Droplets, MapPin, RefreshCw, Wind } from 'lucide-react';
import { describeWeather, fetchWeather } from '@/lib/weather';
import { useSettings } from '@/store/settings';
import { cacheKey, useWeather } from '@/store/weather';
import { LocationPicker } from './LocationPicker';
import { WidgetCard, widgetIconButton } from './WidgetCard';

const STALE_MS = 30 * 60 * 1000;

export function WeatherWidget() {
  const { location, unit, cache, setLocation, setCache } = useWeather();
  const clock24h = useSettings((s) => s.clock24h);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [picking, setPicking] = useState(false);

  const key = location ? cacheKey(location, unit) : '';
  const data = cache && cache.key === key ? cache.data : null;

  const refresh = useCallback(async () => {
    if (!location) return;
    setLoading(true);
    setError('');
    try {
      setCache({ key: cacheKey(location, unit), fetchedAt: Date.now(), data: await fetchWeather(location, unit) });
    } catch {
      setError('Couldn’t load the weather.');
    } finally {
      setLoading(false);
    }
  }, [location, unit, setCache]);

  // Fetch when the location/unit changes or the cached forecast is older than 30 minutes.
  useEffect(() => {
    if (location && (!cache || cache.key !== key || Date.now() - cache.fetchedAt > STALE_MS)) refresh();
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  const actions = location && (
    <>
      <button type="button" className={widgetIconButton} onClick={() => setPicking((p) => !p)} aria-label="Change location" title="Change location">
        <MapPin size={14} />
      </button>
      <button type="button" className={widgetIconButton} onClick={refresh} aria-label="Refresh weather" title="Refresh">
        <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
      </button>
    </>
  );

  if (!location || picking) {
    return (
      <WidgetCard title="Weather" file="weather.json" icon={CloudSun} actions={actions}>
        {!location && <p className="mb-2 text-xs text-slate-500 dark:text-slate-400">Choose a city to see the forecast.</p>}
        <LocationPicker
          onPick={(loc) => {
            setLocation(loc);
            setPicking(false);
          }}
        />
      </WidgetCard>
    );
  }

  const deg = '°';
  const windUnit = unit === 'f' ? 'mph' : 'km/h';
  const hourLabel = (iso: string) =>
    new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', hourCycle: clock24h ? 'h23' : 'h12' });
  const dayLabel = (iso: string, i: number) =>
    i === 0 ? 'Today' : new Date(`${iso}T12:00`).toLocaleDateString(undefined, { weekday: 'short' });

  return (
    <WidgetCard title={location.name} file="weather.json" meta={location.name} icon={CloudSun} actions={actions}>
      {!data ? (
        <p className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">{error || 'Loading forecast…'}</p>
      ) : (
        (() => {
          const now = describeWeather(data.current.code, data.current.isDay);
          return (
            <div className="min-h-0 space-y-3 overflow-y-auto">
              <div className="flex items-center gap-3">
                <now.Icon size={44} strokeWidth={1.5} className="shrink-0 text-accent" />
                <div className="min-w-0 flex-1">
                  <p className="text-4xl font-semibold tabular-nums">
                    {Math.round(data.current.temp)}
                    {deg}
                  </p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {now.label} · Feels {Math.round(data.current.feels)}
                    {deg}
                  </p>
                </div>
                <div className="space-y-1 text-right text-xs text-slate-500 dark:text-slate-400">
                  <p className="flex items-center justify-end gap-1">
                    <Droplets size={12} /> {data.current.humidity}%
                  </p>
                  <p className="flex items-center justify-end gap-1">
                    <Wind size={12} /> {Math.round(data.current.wind)} {windUnit}
                  </p>
                </div>
              </div>

              <ul className="grid grid-cols-5 gap-1 rounded-xl bg-slate-900/5 p-2 text-center dark:bg-white/5" aria-label="Next hours">
                {data.hourly.map((h) => {
                  const { Icon, label } = describeWeather(h.code);
                  return (
                    <li key={h.time} className="space-y-1" title={label}>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">{hourLabel(h.time)}</p>
                      <Icon size={16} className="mx-auto" />
                      <p className="text-xs font-medium tabular-nums">
                        {Math.round(h.temp)}
                        {deg}
                      </p>
                    </li>
                  );
                })}
              </ul>

              <ul className="space-y-1" aria-label="5-day forecast">
                {data.daily.map((d, i) => {
                  const { Icon, label } = describeWeather(d.code);
                  return (
                    <li key={d.date} className="flex items-center gap-2 text-xs">
                      <span className="w-12 font-medium">{dayLabel(d.date, i)}</span>
                      <Icon size={14} className="shrink-0" aria-label={label} />
                      <span className="flex-1 truncate text-slate-500 dark:text-slate-400">{label}</span>
                      <span className="tabular-nums">
                        {Math.round(d.max)}
                        {deg}
                      </span>
                      <span className="w-8 text-right text-slate-500 tabular-nums dark:text-slate-400">
                        {Math.round(d.min)}
                        {deg}
                      </span>
                    </li>
                  );
                })}
              </ul>
              {error && <p className="text-[11px] text-red-500">{error} Showing the last forecast.</p>}
            </div>
          );
        })()
      )}
    </WidgetCard>
  );
}
