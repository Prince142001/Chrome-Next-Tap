import { useRef, type MouseEvent, type PointerEvent } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Pencil, Pin } from 'lucide-react';
import { SiteIcon } from '@/components/ui/SiteIcon';
import { SPRING_TRANSITION, shouldSuppressClick, useDropSettle } from '@/lib/dnd';
import { playClass } from '@/lib/motion';
import { hostnameOf } from '@/lib/url';
import type { Bookmark, ViewMode } from '@/store/bookmarks';

interface Props {
  bookmark: Bookmark;
  view: ViewMode;
  sortable: boolean;
  onEdit: () => void;
}

/** How far (degrees) the icon tilts when the mouse is at the edge of the tile. */
const TILT = 20;

/** Points the icon at the mouse (index.css applies the tilt only while the tile is hovered). */
function tiltTowards(e: PointerEvent<HTMLElement>, icon: HTMLElement | null) {
  if (!icon || e.pointerType === 'touch') return;
  const r = e.currentTarget.getBoundingClientRect();
  const x = ((e.clientX - r.left) / r.width) * 2 - 1;
  const y = ((e.clientY - r.top) / r.height) * 2 - 1;
  icon.style.setProperty('--tx', `${(x * TILT).toFixed(1)}deg`);
  icon.style.setProperty('--ty', `${(-y * TILT).toFixed(1)}deg`);
}

/** Opened in another tab or window (Ctrl/⌘/Shift-click), so this page stays. */
const opensElsewhere = (e: MouseEvent) => e.ctrlKey || e.metaKey || e.shiftKey;

export function BookmarkItem({ bookmark: b, view, sortable, onEdit }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: b.id,
    disabled: !sortable,
    transition: SPRING_TRANSITION,
  });
  const settling = useDropSettle(isDragging);
  const lift = `drag-lift ${isDragging ? 'is-lifted' : ''} ${settling ? 'is-settling' : ''}`;
  const iconRef = useRef<HTMLSpanElement>(null);

  // Click: the icon zooms towards you as the page opens (or bounces if it opens in the background).
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (shouldSuppressClick()) return e.preventDefault();
    if (view === 'grid') playClass(iconRef.current, opensElsewhere(e) ? 'is-popping' : 'is-launching');
    else playClass(e.currentTarget, 'is-popping');
  };
  const onAuxClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button === 1) playClass(view === 'grid' ? iconRef.current : e.currentTarget, 'is-popping');
  };

  const link =
    view === 'grid' ? (
      <a
        href={b.url}
        title={b.url}
        draggable={false}
        onClick={onClick}
        onAuxClick={onAuxClick}
        onPointerMove={(e) => tiltTowards(e, iconRef.current)}
        className={`group/tile flex h-28 flex-col items-center justify-center gap-2.5 rounded-2xl px-1 text-center [--lift-rotate:-4deg] [--lift-scale:1.1] ${lift}`}
      >
        <span
          ref={iconRef}
          data-spotlight
          className="tile-tilt glass grid size-14 place-items-center rounded-2xl group-hover/tile:-translate-y-1 group-hover/tile:shadow-xl group-hover/tile:shadow-accent/25"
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
        onClick={onClick}
        onAuxClick={onAuxClick}
        data-spotlight
        className={`glass flex items-center gap-3 rounded-2xl py-2.5 pr-16 pl-3 transition [--pop-scale:0.96] hover:-translate-y-0.5 ${lift}`}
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
      className={`group relative ${isDragging ? 'z-10' : ''}`}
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
