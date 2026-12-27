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

/* ------------------------------------------------- raw key/value access */
// Used by profiles, backups and sync, which move whole saved stores around as strings.

/** Reads saved values. `null` reads every NexTab key. */
export async function rawGet(keys: string[] | null): Promise<Record<string, string>> {
  if (isExtension) {
    const all = await chrome.storage.local.get(keys ?? null);
    return Object.fromEntries(
      Object.entries(all).filter(([k, v]) => typeof v === 'string' && (keys || k.startsWith('nextab'))),
    ) as Record<string, string>;
  }
  const out: Record<string, string> = {};
  const names = keys ?? Object.keys(localStorage).filter((k) => k.startsWith('nextab'));
  for (const k of names) {
    const v = localStorage.getItem(k);
    if (v !== null) out[k] = v;
  }
  return out;
}

export async function rawSet(items: Record<string, string>) {
  if (Object.keys(items).length === 0) return;
  if (isExtension) return chrome.storage.local.set(items);
  for (const [k, v] of Object.entries(items)) localStorage.setItem(k, v);
}

export async function rawRemove(keys: string[]) {
  if (keys.length === 0) return;
  if (isExtension) return chrome.storage.local.remove(keys);
  for (const k of keys) localStorage.removeItem(k);
}
