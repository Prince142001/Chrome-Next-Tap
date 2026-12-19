import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { extensionStorage } from '@/lib/storage';

/**
 * "Remove" and "Clear" only hide sites from the widget — they never delete
 * anything from Chrome's real history.
 */
interface RecentState {
  hidden: string[];
  clearedAt: number;
  limit: number;
  hide: (url: string) => void;
  clear: () => void;
  setLimit: (limit: number) => void;
}

export const useRecent = create<RecentState>()(
  persist(
    (set) => ({
      hidden: [],
      clearedAt: 0,
      limit: 8,
      hide: (url) => set((s) => ({ hidden: [...s.hidden.slice(-200), url] })),
      clear: () => set({ clearedAt: Date.now(), hidden: [] }),
      setLimit: (limit) => set({ limit }),
    }),
    {
      name: 'nextab-recent',
      version: 1,
      storage: createJSONStorage(() => extensionStorage),
      partialize: ({ hidden, clearedAt, limit }) => ({ hidden, clearedAt, limit }),
    },
  ),
);
