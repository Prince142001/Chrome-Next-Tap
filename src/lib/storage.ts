import type { StateStorage } from 'zustand/middleware';
import { isExtension } from './chrome';

/**
 * Values this tab wrote recently, per key. chrome.storage.onChanged also fires
 * in the tab that wrote, so we use this to tell our own echoes from real
 * changes made in other tabs.
 */
const pendingWrites = new Map<string, string[]>();

/**
 * Zustand storage adapter: chrome.storage.local inside the extension,
 * localStorage during plain-browser development.
 */
export const extensionStorage: StateStorage = {
  async getItem(name) {
    if (!isExtension) return localStorage.getItem(name);
    const result = await chrome.storage.local.get(name);
    return (result[name] as string | undefined) ?? null;
  },
  async setItem(name, value) {
    if (!isExtension) return localStorage.setItem(name, value);
    const pending = pendingWrites.get(name) ?? [];
    pending.push(value);
    pendingWrites.set(name, pending.slice(-20));
    await chrome.storage.local.set({ [name]: value });
  },
  async removeItem(name) {
    if (!isExtension) return localStorage.removeItem(name);
    await chrome.storage.local.remove(name);
  },
};

interface Rehydratable {
  persist: { rehydrate: () => unknown; getOptions: () => { name?: string } };
}

/** Reloads a store whenever another tab changes its saved data (e.g. Pomodoro, notes). */
export function syncAcrossTabs(stores: Rehydratable[]) {
  const byName = new Map(stores.map((s) => [s.persist.getOptions().name, s]));

  const onChange = (key: string, newValue: unknown) => {
    const store = byName.get(key);
    if (!store) return;
    const pending = pendingWrites.get(key);
    const i = pending?.indexOf(newValue as string) ?? -1;
    if (pending && i >= 0) {
      pending.splice(0, i + 1); // our own write coming back — ignore
      return;
    }
    store.persist.rehydrate();
  };

  if (isExtension) {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local') return;
      for (const [key, change] of Object.entries(changes)) onChange(key, change.newValue);
    });
  } else {
    // The storage event only fires in *other* tabs, so no echo filtering needed.
    window.addEventListener('storage', (e) => e.key && byName.get(e.key)?.persist.rehydrate());
  }
}
