import { useEffect, useState } from 'react';
import { CheckSquare, CloudSun, ShieldCheck, Terminal, Timer, Wifi, WifiOff } from 'lucide-react';
import { useNow } from '@/hooks/useNow';
import { formatDuration, isoWeek, utcOffset } from '@/lib/time';
import { usePomodoro } from '@/store/pomodoro';
import { isTerminalSkin } from '@/data/themes';
import { useSettings } from '@/store/settings';
import { useTodos } from '@/store/todos';
import { useUI } from '@/store/ui';
import { useWeather } from '@/store/weather';
import { useWidgets } from '@/store/widgets';

function useOnline() {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  return online;
}

const dayOfYear = (d: Date) => Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 86400000);

const item = 'flex items-center gap-1.5 px-2.5 h-full whitespace-nowrap';

/** Editor-style status bar along the bottom edge (Developer interface style only). */
export function StatusBar() {
  const skin = useSettings((s) => s.appearance.skin);
  const dev = isTerminalSkin(skin);
  const hacker = skin === 'hacker';
  const openSettings = useUI((s) => s.openSettings);
  const enabled = useWidgets((s) => s.enabled);
  const openTodos = useTodos((s) => s.todos.filter((t) => !t.done).length);
  const pomo = usePomodoro();
  const weather = useWeather();
  const online = useOnline();
  const now = useNow();

  if (!dev) return null;

  const remaining = pomo.running && pomo.endsAt ? Math.max(0, pomo.endsAt - now.getTime()) : null;
  const temp = enabled.weather && weather.cache && weather.location ? Math.round(weather.cache.data.current.temp) : null;

  return (
    <footer
      aria-label="Status bar"
      className={`glass-strong fixed inset-x-0 bottom-0 z-30 flex h-7 items-stretch justify-between border-x-0 border-b-0 font-mono text-[11px] text-slate-600 dark:text-slate-400 ${hacker ? 'tracking-wider uppercase' : ''}`}
    >
      <div className="flex items-stretch">
        <button
          type="button"
          onClick={() => openSettings('appearance')}
          title="Customize"
          className="flex items-center gap-1.5 bg-accent px-3 font-semibold text-slate-950 transition hover:brightness-110"
        >
          {hacker ? <ShieldCheck size={12} strokeWidth={2.5} /> : <Terminal size={12} strokeWidth={2.5} />} {hacker ? 'ROOT' : 'nextab'}
        </button>
        <span className={item} title={online ? 'Online' : 'Offline'}>
          {online ? <Wifi size={12} className="text-accent" /> : <WifiOff size={12} className="text-red-400" />}
          {hacker ? (online ? 'link: secure' : 'link: down') : online ? 'online' : 'offline'}
        </span>
        {enabled.todo && (
          <span className={item} title="Open tasks">
            <CheckSquare size={12} />
            {openTodos} open
          </span>
        )}
        {remaining !== null && (
          <span className={`${item} text-accent`} title="Focus timer">
            <Timer size={12} />
            {formatDuration(remaining)} {pomo.phase === 'work' ? 'focus' : 'break'}
          </span>
        )}
      </div>
      <div className="flex items-stretch">
        {temp !== null && (
          <span className={`${item} hidden sm:flex`} title={weather.location!.name}>
            <CloudSun size={12} />
            {temp}°{weather.unit.toUpperCase()}
          </span>
        )}
        <span className={`${item} hidden sm:flex`}>{utcOffset(now)}</span>
        <span className={item}>W{isoWeek(now)}</span>
        <span className={`${item} hidden md:flex`} title="Day of the year">
          day {dayOfYear(now)}
        </span>
      </div>
    </footer>
  );
}
