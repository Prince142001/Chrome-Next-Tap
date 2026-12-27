import { useState } from 'react';
import { DndContext, closestCenter, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, rectSortingStrategy } from '@dnd-kit/sortable';
import { ArrowDownAZ, GripVertical, LayoutGrid, List, Plus, Search, X } from 'lucide-react';
import { suppressNextClick, useSortSensors } from '@/lib/dnd';
import { useBookmarks, visibleBookmarks, type Bookmark } from '@/store/bookmarks';
import { useSettings } from '@/store/settings';
import { BookmarkDialog } from './BookmarkDialog';
import { BookmarkItem } from './BookmarkItem';
import { FolderTabs } from './FolderTabs';

type DialogState = { mode: 'add' } | { mode: 'edit'; bookmark: Bookmark } | null;

const toolButton =
  'grid size-8 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white';

export function BookmarkGrid() {
  const state = useBookmarks();
  const { viewMode, sortMode, setViewMode, setSortMode, move } = state;
  const [dialog, setDialog] = useState<DialogState>(null);
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const sensors = useSortSensors();
  // Left-aligned layouts line the tiles up under the search bar's left edge; the rest centre them.
  const alignStart = useSettings((s) => s.layout === 'left' || s.layout === 'split');

  const items = visibleBookmarks(state, query);
  const sortable = sortMode === 'manual' && !query.trim();

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    suppressNextClick();
    if (over && active.id !== over.id) move(String(active.id), String(over.id));
  };

  // Fixed-width tiles (they never stretch into wide, sparse columns). auto-fit drops empty columns,
  // so a short row can be centred.
  const listClass =
    viewMode === 'grid'
      ? `grid grid-cols-[repeat(auto-fit,5.5rem)] gap-x-2 gap-y-1 ${alignStart ? 'justify-start' : 'justify-center'}`
      : 'grid gap-2 sm:grid-cols-2';

  return (
    <section aria-label="Shortcuts" className="w-full">
      <div className="mb-3 flex items-center gap-2 px-1">
        {searching ? (
          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full bg-slate-900/5 px-3 py-1 dark:bg-white/5">
            <Search size={14} className="shrink-0 text-slate-500" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Escape' && (setQuery(''), setSearching(false))}
              placeholder="Search shortcuts"
              aria-label="Search shortcuts"
              className="min-w-0 flex-1 bg-transparent text-xs outline-none"
            />
            <button type="button" aria-label="Close search" onClick={() => (setQuery(''), setSearching(false))}>
              <X size={14} className="text-slate-500" />
            </button>
          </div>
        ) : (
          <div className="min-w-0 flex-1">
            <FolderTabs />
          </div>
        )}
        <div className="flex shrink-0 items-center">
          {!searching && (
            <button type="button" className={toolButton} onClick={() => setSearching(true)} aria-label="Search shortcuts" title="Search shortcuts">
              <Search size={16} />
            </button>
          )}
          <button
            type="button"
            className={toolButton}
            onClick={() => setSortMode(sortMode === 'manual' ? 'alpha' : 'manual')}
            aria-label={sortMode === 'manual' ? 'Sort A–Z' : 'Sort manually'}
            title={sortMode === 'manual' ? 'Manual order (drag to rearrange) — click for A–Z' : 'A–Z — click for manual order'}
          >
            {sortMode === 'manual' ? <GripVertical size={16} /> : <ArrowDownAZ size={16} />}
          </button>
          <button
            type="button"
            className={toolButton}
            onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
            aria-label={viewMode === 'grid' ? 'Switch to list view' : 'Switch to grid view'}
            title={viewMode === 'grid' ? 'List view' : 'Grid view'}
          >
            {viewMode === 'grid' ? <List size={16} /> : <LayoutGrid size={16} />}
          </button>
        </div>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={items.map((b) => b.id)} strategy={rectSortingStrategy}>
          <ul className={listClass}>
            {items.map((b) => (
              <BookmarkItem
                key={b.id}
                bookmark={b}
                view={viewMode}
                sortable={sortable}
                onEdit={() => setDialog({ mode: 'edit', bookmark: b })}
              />
            ))}
            {!query && (
              <li>
                {viewMode === 'grid' ? (
                  <button
                    type="button"
                    onClick={() => setDialog({ mode: 'add' })}
                    className="group/add flex h-28 w-full flex-col items-center justify-center gap-2.5 rounded-2xl px-1"
                  >
                    <span className="grid size-14 place-items-center rounded-2xl border-2 border-dashed border-slate-500/40 bg-[rgb(var(--surface-rgb)/calc(var(--surface-alpha)*0.6))] text-slate-600 backdrop-blur-md transition duration-300 group-hover/add:-translate-y-1 group-hover/add:border-accent group-hover/add:text-accent dark:border-white/25 dark:text-slate-300">
                      <Plus size={22} className="transition duration-300 group-hover/add:rotate-90" />
                    </span>
                    <span className="w-full truncate text-xs font-medium opacity-70 transition group-hover/add:opacity-100">Add shortcut</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setDialog({ mode: 'add' })}
                    className="flex w-full items-center gap-3 rounded-xl border-2 border-dashed border-slate-400/40 px-3 py-2.5 text-sm font-medium text-slate-500 transition hover:bg-white/40 dark:text-slate-400 dark:hover:bg-white/5"
                  >
                    <Plus size={18} /> Add shortcut
                  </button>
                )}
              </li>
            )}
          </ul>
        </SortableContext>
      </DndContext>

      {query && items.length === 0 && (
        <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">No shortcuts match “{query}”.</p>
      )}

      {dialog && (
        <BookmarkDialog bookmark={dialog.mode === 'edit' ? dialog.bookmark : undefined} onClose={() => setDialog(null)} />
      )}
    </section>
  );
}
