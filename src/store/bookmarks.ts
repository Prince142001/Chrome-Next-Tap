import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { arrayMove } from '@dnd-kit/sortable';
import { extensionStorage } from '@/lib/storage';
import { newId } from '@/lib/id';

export interface Bookmark {
  id: string;
  title: string;
  url: string;
  /** Custom icon as a data URL; falls back to the site favicon. */
  icon?: string;
  pinned: boolean;
  folderId: string | null;
  createdAt: number;
}

export interface Folder {
  id: string;
  name: string;
}

export type BookmarkInput = Pick<Bookmark, 'title' | 'url'> & Partial<Pick<Bookmark, 'icon' | 'pinned' | 'folderId'>>;
export type ViewMode = 'grid' | 'list';
export type SortMode = 'manual' | 'alpha';

interface BookmarksState {
  bookmarks: Bookmark[];
  folders: Folder[];
  /** null = "All". */
  activeFolderId: string | null;
  viewMode: ViewMode;
  sortMode: SortMode;
  add: (input: BookmarkInput) => void;
  update: (id: string, patch: Partial<BookmarkInput>) => void;
  remove: (id: string) => void;
  /** Puts a deleted shortcut back where it was (Undo). */
  restore: (bookmark: Bookmark, index: number) => void;
  togglePin: (id: string) => void;
  move: (activeId: string, overId: string) => void;
  importMany: (items: BookmarkInput[]) => number;
  addFolder: (name: string) => string;
  renameFolder: (id: string, name: string) => void;
  removeFolder: (id: string) => void;
  setActiveFolder: (id: string | null) => void;
  setViewMode: (mode: ViewMode) => void;
  setSortMode: (mode: SortMode) => void;
  resetShortcuts: () => void;
}

const make = (input: BookmarkInput): Bookmark => ({
  pinned: false,
  folderId: null,
  ...input,
  id: newId(),
  createdAt: Date.now(),
});

const defaultBookmarks = () =>
  [
    { title: 'YouTube', url: 'https://www.youtube.com/' },
    { title: 'GitHub', url: 'https://github.com/' },
    { title: 'Netflix', url: 'https://www.netflix.com/' },
    { title: 'Reddit', url: 'https://www.reddit.com/' },
  ].map(make);

/** What the grid shows: folder filter, then pinned first, then manual or A–Z order. */
export function visibleBookmarks(
  s: Pick<BookmarksState, 'bookmarks' | 'activeFolderId' | 'sortMode'>,
  query = '',
): Bookmark[] {
  const q = query.trim().toLowerCase();
  let list = s.bookmarks.filter((b) => s.activeFolderId === null || b.folderId === s.activeFolderId);
  if (q) list = list.filter((b) => b.title.toLowerCase().includes(q) || b.url.toLowerCase().includes(q));
  if (s.sortMode === 'alpha') list = [...list].sort((a, b) => a.title.localeCompare(b.title));
  return [...list.filter((b) => b.pinned), ...list.filter((b) => !b.pinned)];
}

export const useBookmarks = create<BookmarksState>()(
  persist(
    (set, get) => ({
      bookmarks: defaultBookmarks(),
      folders: [],
      activeFolderId: null,
      viewMode: 'grid',
      sortMode: 'manual',
      add: (input) =>
        set((s) => ({ bookmarks: [...s.bookmarks, make({ folderId: s.activeFolderId, ...input })] })),
      update: (id, patch) =>
        set((s) => ({ bookmarks: s.bookmarks.map((b) => (b.id === id ? { ...b, ...patch } : b)) })),
      remove: (id) => set((s) => ({ bookmarks: s.bookmarks.filter((b) => b.id !== id) })),
      restore: (bookmark, index) =>
        set((s) => {
          if (s.bookmarks.some((b) => b.id === bookmark.id)) return s;
          // Its folder may have been deleted in the meantime.
          const folderId = s.folders.some((f) => f.id === bookmark.folderId) ? bookmark.folderId : null;
          const bookmarks = [...s.bookmarks];
          bookmarks.splice(index < 0 ? bookmarks.length : Math.min(index, bookmarks.length), 0, { ...bookmark, folderId });
          return { bookmarks };
        }),
      togglePin: (id) =>
        set((s) => ({ bookmarks: s.bookmarks.map((b) => (b.id === id ? { ...b, pinned: !b.pinned } : b)) })),
      move: (activeId, overId) =>
        set((s) => {
          const from = s.bookmarks.findIndex((b) => b.id === activeId);
          const to = s.bookmarks.findIndex((b) => b.id === overId);
          if (from < 0 || to < 0) return s;
          return { bookmarks: arrayMove(s.bookmarks, from, to) };
        }),
      importMany: (items) => {
        const seen = new Set(get().bookmarks.map((b) => b.url));
        const fresh: Bookmark[] = [];
        for (const item of items) {
          if (seen.has(item.url)) continue;
          seen.add(item.url);
          fresh.push(make(item));
        }
        if (fresh.length) set((s) => ({ bookmarks: [...s.bookmarks, ...fresh] }));
        return fresh.length;
      },
      addFolder: (name) => {
        const id = newId();
        set((s) => ({ folders: [...s.folders, { id, name }] }));
        return id;
      },
      renameFolder: (id, name) => set((s) => ({ folders: s.folders.map((f) => (f.id === id ? { ...f, name } : f)) })),
      removeFolder: (id) =>
        set((s) => ({
          folders: s.folders.filter((f) => f.id !== id),
          // Shortcuts in a deleted folder are kept, just unfiled.
          bookmarks: s.bookmarks.map((b) => (b.folderId === id ? { ...b, folderId: null } : b)),
          activeFolderId: s.activeFolderId === id ? null : s.activeFolderId,
        })),
      setActiveFolder: (activeFolderId) => set({ activeFolderId }),
      setViewMode: (viewMode) => set({ viewMode }),
      setSortMode: (sortMode) => set({ sortMode }),
      resetShortcuts: () => set({ bookmarks: defaultBookmarks(), folders: [], activeFolderId: null }),
    }),
    {
      name: 'nextab-bookmarks',
      version: 2,
      storage: createJSONStorage(() => extensionStorage),
      partialize: ({ bookmarks, folders, activeFolderId, viewMode, sortMode }) => ({
        bookmarks,
        folders,
        activeFolderId,
        viewMode,
        sortMode,
      }),
      migrate: (persisted, version) => {
        const old = (persisted ?? {}) as { bookmarks?: Partial<Bookmark>[] };
        if (version < 2) {
          return {
            ...old,
            bookmarks: (old.bookmarks ?? []).map((b) => ({ pinned: false, folderId: null, ...b })),
            folders: [],
          };
        }
        return old;
      },
    },
  ),
);
