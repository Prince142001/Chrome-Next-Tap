import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Pencil, Pin } from 'lucide-react';
import { SiteIcon } from '@/components/ui/SiteIcon';
import { shouldSuppressClick } from '@/lib/dnd';
import { hostnameOf } from '@/lib/url';
import type { Bookmark, ViewMode } from '@/store/bookmarks';

interface Props {
  bookmark: Bookmark;
  view: ViewMode;
  sortable: boolean;
  onEdit: () => void;
}

export function BookmarkItem({ bookmark: b, view, sortable, onEdit }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: b.id,
    disabled: !sortable,
  });

  const link =
    view === 'grid' ? (
      <a
        href={b.url}
        title={b.url}
        draggable={false}
        onClick={(e) => shouldSuppressClick() && e.preventDefault()}
        className="group/tile flex h-28 flex-col items-center justify-center gap-2.5 rounded-2xl px-2 text-center"
      >
        <span
          data-spotlight
          className="glass grid size-14 place-items-center rounded-2xl transition duration-300 ease-out group-hover/tile:-translate-y-1 group-hover/tile:shadow-xl group-hover/tile:shadow-accent/25"
        >
          <SiteIcon url={b.url} icon={b.icon} size={30} className="transition duration-300 group-hover/tile:scale-110" />
        </span>
        <span className="w-full truncate text-xs font-medium opacity-80 transition group-hover/tile:opacity-100">{b.title}</span>
      </a>
    ) : (
      <a
        href={b.url}
        title={b.url}
        draggable={false}
        onClick={(e) => shouldSuppressClick() && e.preventDefault()}
        data-spotlight
        className="glass flex items-center gap-3 rounded-2xl py-2.5 pr-16 pl-3 transition hover:-translate-y-0.5"
      >
        <SiteIcon url={b.url} icon={b.icon} size={20} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">{b.title}</span>
          <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{hostnameOf(b.url)}</span>
        </span>
      </a>
    );

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`group relative ${isDragging ? 'z-10 opacity-80' : ''}`}
      {...(sortable ? { ...attributes, ...listeners } : {})}
    >
      {link}
      {b.pinned && (
        <Pin
          size={12}
          aria-label="Pinned"
          className={`absolute text-accent ${view === 'grid' ? 'top-2 left-2' : 'top-1/2 right-10 -translate-y-1/2'}`}
        />
      )}
      <button
        type="button"
        aria-label={`Edit ${b.title}`}
        title="Edit"
        onClick={onEdit}
        className={`glass-strong absolute grid size-7 place-items-center rounded-full opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100 ${
          view === 'grid' ? 'top-1 right-1' : 'top-1/2 right-2 -translate-y-1/2'
        }`}
      >
        <Pencil size={13} />
      </button>
    </li>
  );
}
