import { useEffect, useState } from 'react';
import { AppWindow, RotateCcw } from 'lucide-react';
import { Favicon } from '@/components/ui/Favicon';
import { getWidgetMeta } from '@/data/widgets';
import { relativeTime } from '@/lib/time';
import { PermissionGate } from './PermissionGate';
import { WidgetCard } from './WidgetCard';

function ClosedList() {
  const [sessions, setSessions] = useState<chrome.sessions.Session[] | null>(null);

  useEffect(() => {
    const load = () =>
      chrome.sessions
        .getRecentlyClosed({ maxResults: 10 })
        .then(setSessions)
        .catch(() => setSessions([]));
    load();
    chrome.sessions.onChanged.addListener(load);
    return () => chrome.sessions.onChanged.removeListener(load);
  }, []);

  if (!sessions) return null;
  const items = sessions.filter((s) => (s.tab?.url && /^https?:/.test(s.tab.url)) || s.window);
  if (items.length === 0) return <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">No recently closed tabs.</p>;

  return (
    <ul className="-mx-1 min-h-0 flex-1 overflow-y-auto">
      {items.map((s) => {
        const id = s.tab?.sessionId ?? s.window?.sessionId;
        const when = s.lastModified * 1000;
        const restore = () => id && chrome.sessions.restore(id);
        if (s.window) {
          const tabs = s.window.tabs ?? [];
          return (
            <li key={id}>
              <button type="button" onClick={restore} className="flex w-full items-center gap-2.5 rounded-lg px-1.5 py-1.5 text-left hover:bg-slate-900/5 dark:hover:bg-white/5">
                <AppWindow size={16} className="shrink-0 text-slate-500" />
                <span className="min-w-0 flex-1 truncate text-sm">
                  Window · {tabs.length} tab{tabs.length === 1 ? '' : 's'}
                </span>
                <span className="shrink-0 text-[11px] text-slate-500 dark:text-slate-400">{relativeTime(when)}</span>
              </button>
            </li>
          );
        }
        const tab = s.tab!;
        return (
          <li key={id}>
            <button
              type="button"
              onClick={restore}
              title={`Reopen ${tab.url}`}
              className="group flex w-full items-center gap-2.5 rounded-lg px-1.5 py-1.5 text-left hover:bg-slate-900/5 dark:hover:bg-white/5"
            >
              <Favicon url={tab.url!} size={16} />
              <span className="min-w-0 flex-1 truncate text-sm">{tab.title || tab.url}</span>
              <RotateCcw size={12} className="shrink-0 text-slate-400 opacity-0 group-hover:opacity-100" />
              <span className="shrink-0 text-[11px] text-slate-500 dark:text-slate-400">{relativeTime(when)}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function ClosedTabsWidget() {
  const meta = getWidgetMeta('closed');
  return (
    <WidgetCard title="Recently closed" file="closed-tabs.log" icon={RotateCcw}>
      <PermissionGate permissions={meta.permissions!} note={meta.permissionNote!}>
        <ClosedList />
      </PermissionGate>
    </WidgetCard>
  );
}
