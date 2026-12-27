import { syncAcrossTabs } from '@/lib/storage';
import { useApps } from './apps';
import { useBookmarks } from './bookmarks';
import { useNotes } from './notes';
import { usePomodoro } from './pomodoro';
import { useProfiles } from './profiles';
import { useRecent } from './recent';
import { useSettings } from './settings';
import { useTodos } from './todos';
import { useWeather } from './weather';
import { useWidgets } from './widgets';

interface PersistedStore {
  persist: {
    hasHydrated: () => boolean;
    onFinishHydration: (fn: () => void) => () => void;
    rehydrate: () => unknown;
    getOptions: () => { name?: string };
  };
}

const STORES: PersistedStore[] = [
  useSettings,
  useBookmarks,
  useApps,
  useWidgets,
  useTodos,
  useNotes,
  usePomodoro,
  useWeather,
  useRecent,
  useProfiles,
];

function waitFor(store: PersistedStore): Promise<void> {
  return new Promise((resolve) => {
    if (store.persist.hasHydrated()) return resolve();
    const unsubscribe = store.persist.onFinishHydration(() => {
      unsubscribe();
      resolve();
    });
  });
}

/** Resolves once every persisted store has loaded, then keeps them in sync with other open tabs. */
export { STORES };

export async function hydrateStores() {
  await Promise.all(STORES.map(waitFor));
  syncAcrossTabs(STORES);
}
