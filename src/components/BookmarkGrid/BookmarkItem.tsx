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
        className="flex h-24 flex-col items-center justify-center gap-2 rounded-2xl px-2 text-center transition hover:bg-white/50 dark:hover:bg-white/10"
      >
        <span className="glass grid size-12 place-items-center rounded-xl">
          <SiteIcon url={b.url} icon={b.icon} size={28} />
        </span>
        <span className="w-full truncate text-xs font-medium">{b.title}</span>
      </a>
    ) : (
      <a
        href={b.url}
        title={b.url}
        draggable={false}
        onClick={(e) => shouldSuppressClick() && e.preventDefault()}
        className="glass flex items-center gap-3 rounded-xl py-2.5 pr-16 pl-3 transition hover:bg-white/50 dark:hover:bg-white/10"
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
