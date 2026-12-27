import { PROFILE_DATA_KEYS, profileSnapshotKey } from './keys';
import { rawGet, rawRemove, rawSet } from './storage';
import { useProfiles } from '@/store/profiles';

const KEYS = [...PROFILE_DATA_KEYS];

/** Parks the live data under the current profile, then loads the target profile's data and reloads. */
export async function switchProfile(targetId: string) {
  const { activeId } = useProfiles.getState();
  if (targetId === activeId) return;

  const live = await rawGet(KEYS);
  await rawSet({ [profileSnapshotKey(activeId)]: JSON.stringify(live) });

  const snapshotKey = profileSnapshotKey(targetId);
  const stored = (await rawGet([snapshotKey]))[snapshotKey];
  const target: Record<string, string> = stored ? JSON.parse(stored) : {};

  // Keys the target never saved fall back to defaults.
  await rawRemove(KEYS.filter((k) => !(k in target)));
  await rawSet(target);
  await rawRemove([snapshotKey]);

  useProfiles.setState({ activeId: targetId });
  // Give the persist middleware a moment to write activeId before reloading.
  await new Promise((r) => setTimeout(r, 120));
  location.reload();
}

/** Creates a profile, either empty (defaults) or as a copy of the current one. */
export async function createProfile(name: string, color: string, copyCurrent: boolean): Promise<string> {
  const id = useProfiles.getState().add(name, color);
  if (copyCurrent) {
    const live = await rawGet(KEYS);
    await rawSet({ [profileSnapshotKey(id)]: JSON.stringify(live) });
  }
  return id;
}

export async function deleteProfile(id: string) {
  const { activeId } = useProfiles.getState();
  if (id === activeId) return;
  useProfiles.getState().remove(id);
  await rawRemove([profileSnapshotKey(id)]);
}
