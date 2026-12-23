import { useEffect, useState } from 'react';
import { History, X } from 'lucide-react';
import { Favicon } from '@/components/ui/Favicon';
import { getWidgetMeta } from '@/data/widgets';
import { relativeTime } from '@/lib/time';
import { hostnameOf } from '@/lib/url';
import { useRecent } from '@/store/recent';
import { PermissionGate } from './PermissionGate';
import { WidgetCard } from './WidgetCard';

interface Visit {
  url: string;
  title: string;
  lastVisitTime: number;
}

const WEEK = 7 * 86400000;

function RecentList() {
  const { hidden, clearedAt, limit, hide, clear } = useRecent();
  const [visits, setVisits] = useState<Visit[] | null>(null);

  useEffect(() => {
    chrome.history
      .search({ text: '', startTime: Math.max(clearedAt, Date.now() - WEEK), maxResults: 100 })
      .then((items) => {
        const seen = new Set(hidden);
        const out: Visit[] = [];
        for (const i of items) {
          if (!i.url || !/^https?:/.test(i.url) || seen.has(i.url)) continue;
          seen.add(i.url);
          out.push({ url: i.url, title: i.title || hostnameOf(i.url), lastVisitTime: i.lastVisitTime ?? 0 });
          if (out.length >= limit) break;
        }
        setVisits(out);
      })
      .catch(() => setVisits([]));
  }, [hidden, clearedAt, limit]);

  if (!visits) return null;
  if (visits.length === 0) return <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">No recent sites.</p>;

  return (
    <>
      <ul className="-mx-1 min-h-0 flex-1 overflow-y-auto">
        {visits.map((v) => (
          <li key={v.url} className="group flex items-center rounded-lg hover:bg-slate-900/5 dark:hover:bg-white/5">
            <a href={v.url} title={v.url} className="flex min-w-0 flex-1 items-center gap-2.5 px-1.5 py-1.5">
              <Favicon url={v.url} size={16} />
              <span className="min-w-0 flex-1 truncate text-sm">{v.title}</span>
              <span className="shrink-0 text-[11px] text-slate-500 dark:text-slate-400">{relativeTime(v.lastVisitTime)}</span>
            </a>
            <button
              type="button"
              onClick={() => hide(v.url)}
              aria-label={`Remove ${v.title} from this list`}
              title="Remove from list"
              className="mr-1 text-slate-400 opacity-0 transition group-hover:opacity-100 hover:text-red-500 focus-visible:opacity-100"
            >
              <X size={14} />
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={clear}
        title="Hides these sites from NexTab (your Chrome history is not touched)"
        className="mt-2 self-end text-[11px] text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
      >
        Clear list
      </button>
    </>
  );
}

export function RecentWidget() {
  const meta = getWidgetMeta('recent');
  return (
    <WidgetCard title="Recently visited" file="history.log" icon={History}>
      <PermissionGate permissions={meta.permissions!} note={meta.permissionNote!}>
        <RecentList />
      </PermissionGate>
    </WidgetCard>
  );
}
