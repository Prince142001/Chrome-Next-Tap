import { SiteIcon } from '@/components/ui/SiteIcon';
import { useApps } from '@/store/apps';
import { useSettings } from '@/store/settings';

/** Pinned apps shown as a row under the search bar. */
export function AppDock() {
  const showDock = useSettings((s) => s.showDock);
  const layout = useSettings((s) => s.layout);
  const pinned = useApps((s) => s.apps).filter((a) => a.pinned);
  if (!showDock || pinned.length === 0) return null;

  return (
    <nav aria-label="Pinned apps" className={`-mt-4 flex w-full flex-wrap gap-2 ${layout === 'left' ? 'justify-start' : 'justify-center'}`}>
      {pinned.map((app) => (
        <a
          key={app.id}
          href={app.url}
          target="_blank"
          rel="noopener noreferrer"
          title={app.name}
          className="glass flex items-center gap-2 rounded-full py-1.5 pr-3.5 pl-2 text-xs font-medium transition hover:-translate-y-0.5"
        >
          <SiteIcon url={app.url} icon={app.icon} size={18} />
          {app.name}
        </a>
      ))}
    </nav>
  );
}
