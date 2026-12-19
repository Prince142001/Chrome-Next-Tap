import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { arrayMove } from '@dnd-kit/sortable';
import { extensionStorage } from '@/lib/storage';
import { newId } from '@/lib/id';
import { DEFAULT_APPS } from '@/data/apps';

export interface App {
  id: string;
  name: string;
  url: string;
  icon?: string;
  /** Shown in the launcher popover. */
  visible: boolean;
  /** Also shown in the quick-apps dock under the search bar. */
  pinned: boolean;
  custom: boolean;
}

export type AppInput = Pick<App, 'name' | 'url'> & { icon?: string };

interface AppsState {
  apps: App[];
  add: (input: AppInput) => void;
  update: (id: string, patch: Partial<AppInput>) => void;
  remove: (id: string) => void;
  toggleVisible: (id: string) => void;
  togglePin: (id: string) => void;
  move: (activeId: string, overId: string) => void;
  reset: () => void;
}

const DEFAULT_PINNED = new Set(['gmail', 'drive', 'calendar', 'chatgpt']);
const defaults = (): App[] =>
  DEFAULT_APPS.map((a) => ({ ...a, visible: true, pinned: DEFAULT_PINNED.has(a.id), custom: false }));

const toggle = (key: 'visible' | 'pinned') => (id: string) => (s: AppsState) => ({
  apps: s.apps.map((a) => (a.id === id ? { ...a, [key]: !a[key] } : a)),
});

export const useApps = create<AppsState>()(
  persist(
    (set) => ({
      apps: defaults(),
      add: (input) =>
        set((s) => ({ apps: [...s.apps, { ...input, id: newId(), visible: true, pinned: false, custom: true }] })),
      update: (id, patch) => set((s) => ({ apps: s.apps.map((a) => (a.id === id ? { ...a, ...patch } : a)) })),
      remove: (id) => set((s) => ({ apps: s.apps.filter((a) => a.id !== id) })),
      toggleVisible: (id) => set(toggle('visible')(id)),
      togglePin: (id) => set(toggle('pinned')(id)),
      move: (activeId, overId) =>
        set((s) => {
          const from = s.apps.findIndex((a) => a.id === activeId);
          const to = s.apps.findIndex((a) => a.id === overId);
          return from < 0 || to < 0 ? s : { apps: arrayMove(s.apps, from, to) };
        }),
      reset: () => set({ apps: defaults() }),
    }),
    {
      name: 'nextab-apps',
      version: 1,
      storage: createJSONStorage(() => extensionStorage),
      partialize: ({ apps }) => ({ apps }),
    },
  ),
);
