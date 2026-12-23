import { useRef, useState } from 'react';
import { DndContext, closestCenter, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, rectSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { LayoutGrid, Pin, SlidersHorizontal } from 'lucide-react';
import { IconButton } from '@/components/ui/IconButton';
import { SiteIcon } from '@/components/ui/SiteIcon';
import { useDismiss } from '@/hooks/useDismiss';
import { shouldSuppressClick, suppressNextClick, useSortSensors } from '@/lib/dnd';
import { useApps, type App } from '@/store/apps';
import { useUI } from '@/store/ui';

function LauncherTile({ app, onOpen }: { app: App; onOpen: () => void }) {
  const togglePin = useApps((s) => s.togglePin);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: app.id });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`group relative ${isDragging ? 'z-10 opacity-80' : ''}`}
      {...attributes}
      {...listeners}
    >
      <a
        href={app.url}
        target="_blank"
        rel="noopener noreferrer"
        draggable={false}
        onClick={(e) => (shouldSuppressClick() ? e.preventDefault() : onOpen())}
        className="flex flex-col items-center gap-2 rounded-xl px-2 py-3 text-center transition hover:bg-slate-900/5 dark:hover:bg-white/10"
      >
        <SiteIcon url={app.url} icon={app.icon} size={32} />
        <span className="w-full truncate text-xs font-medium">{app.name}</span>
      </a>
      <button
        type="button"
        onClick={() => togglePin(app.id)}
        aria-label={app.pinned ? `Unpin ${app.name} from dock` : `Pin ${app.name} to dock`}
        title={app.pinned ? 'Unpin from dock' : 'Pin to dock'}
        className={`absolute top-1 right-1 grid size-6 place-items-center rounded-full transition hover:bg-slate-900/10 focus-visible:opacity-100 dark:hover:bg-white/15 ${
          app.pinned ? 'text-accent opacity-100' : 'text-slate-500 opacity-0 group-hover:opacity-100'
        }`}
      >
        <Pin size={12} fill={app.pinned ? 'currentColor' : 'none'} />
      </button>
    </li>
  );
}

export function AppLauncher() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const allApps = useApps((s) => s.apps);
  const move = useApps((s) => s.move);
  const openSettings = useUI((s) => s.openSettings);
  const sensors = useSortSensors();
  const apps = allApps.filter((a) => a.visible);
  useDismiss(ref, open, () => setOpen(false));

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    suppressNextClick();
    if (over && active.id !== over.id) move(String(active.id), String(over.id));
  };

  return (
    <div ref={ref} className="relative">
      <IconButton label="Apps" active={open} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <LayoutGrid size={18} />
      </IconButton>

      {open && (
        <div className="glass-strong absolute top-full right-0 z-40 mt-2 w-80 animate-pop-in rounded-2xl p-3">
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={apps.map((a) => a.id)} strategy={rectSortingStrategy}>
              <ul className="grid max-h-[60vh] grid-cols-3 gap-1 overflow-y-auto">
                {apps.map((app) => (
                  <LauncherTile key={app.id} app={app} onOpen={() => setOpen(false)} />
                ))}
              </ul>
            </SortableContext>
          </DndContext>
          {apps.length === 0 && <p className="py-6 text-center text-sm text-slate-500">No apps shown.</p>}
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              openSettings('apps');
            }}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg py-2 text-xs font-medium text-slate-500 transition hover:bg-slate-900/5 dark:text-slate-400 dark:hover:bg-white/10"
          >
            <SlidersHorizontal size={14} /> Manage apps
          </button>
        </div>
      )}
    </div>
  );
}
