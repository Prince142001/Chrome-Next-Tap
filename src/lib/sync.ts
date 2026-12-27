import { create } from 'zustand';
import { isExtension } from './chrome';
import { SYNCED_KEYS } from './keys';
import { rawGet, rawSet } from './storage';
import { useApps } from '@/store/apps';
import { useBookmarks } from '@/store/bookmarks';
import { useProfiles } from '@/store/profiles';
import { useSettings } from '@/store/settings';
import { useTodos } from '@/store/todos';
import { useWidgets } from '@/store/widgets';

/*
 * Chrome sync (chrome.storage.sync): ~100 KB total, 8 KB per item, ~120 writes a minute.
 * Each profile's synced stores are serialised into one string, split into chunks
 *   p:<profileId>:meta  { updatedAt, deviceId, chunks, hash }
 *   p:<profileId>:0..n  payload pieces
 * and the profile list lives under "profiles". Newest change wins.
 * Custom icon images (data URLs) are too big for sync and stay on each computer.
 */

export interface SyncStatus {
  state: 'off' | 'idle' | 'syncing' | 'error';
  lastSyncAt: number | null;
  error: string | null;
  bytesInUse: number | null;
}

export const useSyncStatus = create<SyncStatus>(() => ({ state: 'off', lastSyncAt: null, error: null, bytesInUse: null }));

export const SYNC_QUOTA = 102_400;
const LIST_KEY = 'profiles';
const LOCAL_STATE_KEY = 'sync-state'; // no "nextab" prefix: kept out of backups
const metaKey = (pid: string) => `p:${pid}:meta`;
const chunkKey = (pid: string, i: number) => `p:${pid}:${i}`;

interface Meta {
  updatedAt: number;
  deviceId: string;
  chunks: number;
  hash: string;
}
interface LocalState {
  /** Last remote version applied (or written) per profile. */
  applied: Record<string, number>;
  /** Hash of the last payload written per profile, to skip no-op writes. */
  pushed: Record<string, string>;
}

const hash = (s: string) => {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36) + s.length.toString(36);
};

async function loadState(): Promise<LocalState> {
  const raw = (await chrome.storage.local.get(LOCAL_STATE_KEY))[LOCAL_STATE_KEY] as LocalState | undefined;
  return { applied: raw?.applied ?? {}, pushed: raw?.pushed ?? {} };
}
const saveState = (s: LocalState) => chrome.storage.local.set({ [LOCAL_STATE_KEY]: s });

/* --------------------------------------------------------------- payload */

type Item = { id: string; icon?: string };
const LISTS: Partial<Record<string, string>> = { 'nextab-bookmarks': 'bookmarks', 'nextab-apps': 'apps' };

/** Drops custom icon images (data URLs) — they'd blow the sync quota. */
function stripLocalOnly(key: string, value: string): string {
  const field = LISTS[key];
  if (!field) return value;
  const parsed = JSON.parse(value);
  const items = parsed.state?.[field] as Item[] | undefined;
  if (items) parsed.state[field] = items.map(({ icon, ...rest }) => (icon?.startsWith('data:') ? rest : { ...rest, icon }));
  return JSON.stringify(parsed);
}

/** Puts this computer's custom icon images back onto incoming items. */
function restoreLocalOnly(key: string, remote: string, local: string | undefined): string {
  const field = LISTS[key];
  if (!field || !local) return remote;
  const r = JSON.parse(remote);
  const icons = new Map(((JSON.parse(local).state?.[field] ?? []) as Item[]).filter((i) => i.icon?.startsWith('data:')).map((i) => [i.id, i.icon]));
  const items = r.state?.[field] as Item[] | undefined;
  if (items) r.state[field] = items.map((i) => (!i.icon && icons.has(i.id) ? { ...i, icon: icons.get(i.id) } : i));
  return JSON.stringify(r);
}

async function buildPayload(): Promise<string> {
  const raw = await rawGet([...SYNCED_KEYS]);
  const out: Record<string, string> = {};
  for (const k of SYNCED_KEYS) if (raw[k]) out[k] = stripLocalOnly(k, raw[k]);
  return JSON.stringify(out);
}

async function applyPayload(payload: string) {
  const remote = JSON.parse(payload) as Record<string, string>;
  const local = await rawGet([...SYNCED_KEYS]);
  const writes: Record<string, string> = {};
  for (const k of SYNCED_KEYS) if (remote[k]) writes[k] = restoreLocalOnly(k, remote[k], local[k]);
  // Written raw (not through the stores), so every open tab — this one included — sees a
  // foreign change and reloads its stores from storage.
  await rawSet(writes);
}

/** Splits a string into pieces that each stay under the 8 KB per-item limit once JSON-encoded. */
function split(payload: string): string[] {
  const out: string[] = [];
  let i = 0;
  while (i < payload.length) {
    let size = 6500;
    while (JSON.stringify(payload.slice(i, i + size)).length > 7900) size -= 500;
    out.push(payload.slice(i, i + size));
    i += size;
  }
  return out.length ? out : [''];
}

/* ------------------------------------------------------------ operations */

const activeId = () => useProfiles.getState().activeId;

function fail(e: unknown) {
  const msg = String((e as Error)?.message ?? e);
  useSyncStatus.setState({
    state: 'error',
    error: /quota/i.test(msg)
      ? 'Chrome sync storage is full (about 100 KB). Remove some profiles or long to-do lists.'
      : /MAX_WRITE/i.test(msg)
        ? 'Too many changes in a short time — sync will catch up in a minute.'
        : msg,
  });
}

async function refreshUsage() {
  const bytesInUse = await chrome.storage.sync.getBytesInUse(null);
  useSyncStatus.setState({ state: 'idle', error: null, lastSyncAt: Date.now(), bytesInUse });
}

async function push() {
  const pid = activeId();
  const payload = await buildPayload();
  const h = hash(payload);
  const st = await loadState();
  if (st.pushed[pid] === h) return;
  useSyncStatus.setState({ state: 'syncing' });
  const chunks = split(payload);
  const meta: Meta = { updatedAt: Date.now(), deviceId: useProfiles.getState().deviceId, chunks: chunks.length, hash: h };
  await chrome.storage.sync.set({ [metaKey(pid)]: meta, ...Object.fromEntries(chunks.map((c, i) => [chunkKey(pid, i), c])) });
  // Clear pieces left over from an earlier, longer payload.
  await chrome.storage.sync.remove(Array.from({ length: 16 }, (_, i) => chunkKey(pid, chunks.length + i)));
  st.pushed[pid] = h;
  st.applied[pid] = meta.updatedAt;
  await saveState(st);
  await refreshUsage();
}

async function pull() {
  const pid = activeId();
  const meta = (await chrome.storage.sync.get(metaKey(pid)))[metaKey(pid)] as Meta | undefined;
  if (!meta) return push(); // nothing in the cloud yet: this computer goes first
  const st = await loadState();
  if (meta.deviceId === useProfiles.getState().deviceId || meta.updatedAt <= (st.applied[pid] ?? 0)) return push();

  useSyncStatus.setState({ state: 'syncing' });
  const keys = Array.from({ length: meta.chunks }, (_, i) => chunkKey(pid, i));
  const got = await chrome.storage.sync.get(keys);
  const payload = keys.map((k) => (got[k] as string | undefined) ?? '').join('');
  if (hash(payload) !== meta.hash) return refreshUsage(); // still arriving — the next change event retries

  await applyPayload(payload);
  st.applied[pid] = meta.updatedAt;
  st.pushed[pid] = meta.hash; // what we now hold equals the cloud copy: don't echo it back
  await saveState(st);
  await refreshUsage();
}

let lastListJson = '';
async function pushList() {
  const { profiles, deleted, updatedAt } = useProfiles.getState();
  const json = JSON.stringify({ profiles, deleted, updatedAt });
  if (json === lastListJson) return;
  lastListJson = json;
  await chrome.storage.sync.set({ [LIST_KEY]: { profiles, deleted, updatedAt } });
}

async function pullList() {
  type RemoteList = Parameters<ReturnType<typeof useProfiles.getState>['mergeRemote']>[0];
  const remote = (await chrome.storage.sync.get(LIST_KEY))[LIST_KEY] as RemoteList | undefined;
  if (remote?.profiles) useProfiles.getState().mergeRemote(remote);
  await pushList();
}

/* ------------------------------------------------------------- lifecycle */

let cleanup: (() => void) | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;

const guarded = (fn: () => Promise<unknown>) => () => fn().catch(fail);

/** Push local edits a few seconds after the last change (keeps well under Chrome's write limits). */
const schedulePush = () => {
  clearTimeout(timer);
  timer = setTimeout(guarded(push), 3000);
};

function start() {
  if (cleanup) return;
  const stores = [useSettings, useBookmarks, useApps, useWidgets, useTodos];
  const unsubs = stores.map((s) => (s as { subscribe: (fn: () => void) => () => void }).subscribe(schedulePush));
  unsubs.push(
    useProfiles.subscribe((s, prev) => {
      if (s.profiles !== prev.profiles || s.deleted !== prev.deleted) guarded(pushList)();
    }),
  );
  const onChanged = (changes: Record<string, chrome.storage.StorageChange>, area: string) => {
    if (area !== 'sync') return;
    if (LIST_KEY in changes) guarded(pullList)();
    if (metaKey(activeId()) in changes) guarded(pull)();
  };
  chrome.storage.onChanged.addListener(onChanged);
  cleanup = () => {
    unsubs.forEach((u) => u());
    chrome.storage.onChanged.removeListener(onChanged);
    clearTimeout(timer);
  };
  useSyncStatus.setState({ state: 'syncing', error: null });
  guarded(async () => {
    await pullList();
    await pull();
  })();
}

function stop() {
  cleanup?.();
  cleanup = null;
  useSyncStatus.setState({ state: 'off', error: null });
}

/** Call once at startup: follows the "Sync with Chrome" setting from then on. */
export function initSync() {
  if (!isExtension || !chrome.storage.sync) return;
  const apply = () => (useProfiles.getState().syncEnabled ? start() : stop());
  useProfiles.subscribe((s, prev) => s.syncEnabled !== prev.syncEnabled && apply());
  apply();
}

/** Manual "Sync now". */
export const syncNow = guarded(async () => {
  await pullList();
  await pull();
  await push();
});
