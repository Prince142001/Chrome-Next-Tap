import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { PROFILES_KEY } from '@/lib/keys';
import { newId } from '@/lib/id';
import { extensionStorage } from '@/lib/storage';

export interface Profile {
  id: string;
  name: string;
  color: string;
  createdAt: number;
}

export const PROFILE_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#06b6d4', '#8b5cf6', '#64748b'];

export const DEFAULT_PROFILE: Profile = { id: 'default', name: 'Personal', color: '#6366f1', createdAt: 0 };

interface ProfilesState {
  profiles: Profile[];
  activeId: string;
  /** Profile ids deleted here, so Chrome sync doesn't bring them back from another computer. */
  deleted: string[];
  /** Device setting: keep this computer in sync through the Chrome account. */
  syncEnabled: boolean;
  /** Random per-install id, used to ignore our own changes coming back through sync. */
  deviceId: string;
  /** Bumped whenever the list itself changes (names, colours, added/removed). */
  updatedAt: number;
  add: (name: string, color: string) => string;
  rename: (id: string, name: string) => void;
  setColor: (id: string, color: string) => void;
  remove: (id: string) => void;
  setSyncEnabled: (on: boolean) => void;
  /** Applies the profile list received from another computer. */
  mergeRemote: (remote: { profiles: Profile[]; deleted: string[]; updatedAt: number }) => void;
}

export const useProfiles = create<ProfilesState>()(
  persist(
    (set) => ({
      profiles: [DEFAULT_PROFILE],
      activeId: DEFAULT_PROFILE.id,
      deleted: [],
      syncEnabled: false,
      deviceId: newId(),
      updatedAt: 0,
      add: (name, color) => {
        const id = newId();
        set((s) => ({ profiles: [...s.profiles, { id, name, color, createdAt: Date.now() }], updatedAt: Date.now() }));
        return id;
      },
      rename: (id, name) =>
        set((s) => ({ profiles: s.profiles.map((p) => (p.id === id ? { ...p, name } : p)), updatedAt: Date.now() })),
      setColor: (id, color) =>
        set((s) => ({ profiles: s.profiles.map((p) => (p.id === id ? { ...p, color } : p)), updatedAt: Date.now() })),
      remove: (id) =>
        set((s) =>
          id === s.activeId || id === DEFAULT_PROFILE.id
            ? s
            : { profiles: s.profiles.filter((p) => p.id !== id), deleted: [...s.deleted, id], updatedAt: Date.now() },
        ),
      setSyncEnabled: (syncEnabled) => set({ syncEnabled }),
      mergeRemote: (remote) =>
        set((s) => {
          const deleted = [...new Set([...s.deleted, ...remote.deleted])];
          const newer = remote.updatedAt > s.updatedAt;
          const byId = new Map(s.profiles.map((p) => [p.id, p]));
          for (const p of remote.profiles) if (newer || !byId.has(p.id)) byId.set(p.id, p);
          // Never drop the profile in use here, even if another computer deleted it.
          const profiles = [...byId.values()]
            .filter((p) => p.id === s.activeId || !deleted.includes(p.id))
            .sort((a, b) => a.createdAt - b.createdAt);
          return { profiles, deleted, updatedAt: Math.max(s.updatedAt, remote.updatedAt) };
        }),
    }),
    {
      name: PROFILES_KEY,
      version: 1,
      storage: createJSONStorage(() => extensionStorage),
      partialize: ({ profiles, activeId, deleted, syncEnabled, deviceId, updatedAt }) => ({
        profiles,
        activeId,
        deleted,
        syncEnabled,
        deviceId,
        updatedAt,
      }),
    },
  ),
);

export const activeProfile = (s: Pick<ProfilesState, 'profiles' | 'activeId'>) =>
  s.profiles.find((p) => p.id === s.activeId) ?? s.profiles[0] ?? DEFAULT_PROFILE;
