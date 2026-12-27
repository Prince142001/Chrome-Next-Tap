import { useRef, type MouseEvent } from 'react';
import { Plus } from 'lucide-react';
import { SiteIcon } from '@/components/ui/SiteIcon';
import { useApps } from '@/store/apps';
import { isTerminalSkin } from '@/data/themes';
import { useSettings } from '@/store/settings';
import { useUI } from '@/store/ui';

const BASE = 46;
const MAX = 72;
const RANGE = 140;

/** Floating bottom dock of pinned apps that magnifies under the cursor. */
export function Dock() {
  const showDock = useSettings((s) => s.showDock);
  const magnify = useSettings((s) => s.appearance.animations && s.appearance.motion.magnify);
  const aboveStatusBar = useSettings((s) => isTerminalSkin(s.appearance.skin));
  const pinned = useApps((s) => s.apps).filter((a) => a.pinned);
  const openSettings = useUI((s) => s.openSettings);
  const ref = useRef<HTMLElement>(null);

  const editing = useUI((s) => s.editingLayout);
  if (!showDock || pinned.length === 0 || editing) return null;

  const items = () => ref.current?.querySelectorAll<HTMLElement>('[data-dock-item]') ?? [];
  const onMove = (e: MouseEvent) => {
    if (!magnify) return;
    for (const el of items()) {
      const r = el.getBoundingClientRect();
      const dist = Math.abs(e.clientX - (r.left + r.width / 2));
      const t = Math.max(0, 1 - dist / RANGE);
      el.style.setProperty('--size', `${BASE + (MAX - BASE) * t * t * (3 - 2 * t)}px`); // smoothstep
    }
  };
  const onLeave = () => items().forEach((el) => el.style.setProperty('--size', `${BASE}px`));

  const itemClass =
    'group relative grid shrink-0 place-items-center rounded-2xl bg-white/80 shadow-sm transition-[width,height] duration-150 ease-out dark:bg-white/10';

  return (
    <nav
      ref={ref}
      aria-label="Dock"
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={`reveal glass-strong fixed left-1/2 ${aboveStatusBar ? 'bottom-10' : 'bottom-4'} z-30 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-end gap-2 rounded-3xl p-2`}
      style={{ '--i': 6 } as React.CSSProperties}
    >
      {pinned.map((app) => (
        <a
          key={app.id}
          data-dock-item
          href={app.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={app.name}
          className={itemClass}
          style={{ width: `var(--size, ${BASE}px)`, height: `var(--size, ${BASE}px)` }}
        >
          <SiteIcon url={app.url} icon={app.icon} size={26} className="size-[56%]" />
          <span className="glass-strong pointer-events-none absolute -top-9 rounded-lg px-2 py-1 text-[11px] font-medium whitespace-nowrap opacity-0 transition group-hover:opacity-100">
            {app.name}
          </span>
        </a>
      ))}
      <span className="mx-0.5 h-8 w-px self-center bg-slate-900/15 dark:bg-white/15" />
      <button
        type="button"
        data-dock-item
        onClick={() => openSettings('apps')}
        aria-label="Manage dock apps"
        className={`${itemClass} text-slate-500 dark:text-slate-300`}
        style={{ width: `var(--size, ${BASE}px)`, height: `var(--size, ${BASE}px)` }}
      >
        <Plus size={20} />
        <span className="glass-strong pointer-events-none absolute -top-9 rounded-lg px-2 py-1 text-[11px] font-medium whitespace-nowrap opacity-0 transition group-hover:opacity-100">
          Manage apps
        </span>
      </button>
    </nav>
  );
}
