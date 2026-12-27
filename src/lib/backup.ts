import { isoDate } from './time';
import { clearImages, getImage, listImageIds, putImage } from './imageDb';
import { PROFILES_KEY } from './keys';
import { rawGet, rawRemove, rawSet } from './storage';
import { useProfiles } from '@/store/profiles';

export interface BackupFile {
  app: 'nextab';
  format: 1;
  appVersion: string;
  exportedAt: string;
  /** Every saved store, exactly as stored (all profiles included). */
  data: Record<string, string>;
  /** Uploaded wallpapers as data URLs. */
  images: { id: string; dataUrl: string }[];
}

const toDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

/** Downloads everything — settings, shortcuts, to-dos, notes, profiles and wallpapers — as one JSON file. */
export async function exportBackup(): Promise<void> {
  const data = await rawGet(null);
  const images: BackupFile['images'] = [];
  for (const id of await listImageIds().catch(() => [])) {
    const blob = await getImage(id);
    if (blob) images.push({ id, dataUrl: await toDataUrl(blob) });
  }
  const file: BackupFile = { app: 'nextab', format: 1, appVersion: __APP_VERSION__, exportedAt: new Date().toISOString(), data, images };
  const url = URL.createObjectURL(new Blob([JSON.stringify(file)], { type: 'application/json' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: `nextab-backup-${isoDate()}.json` });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export interface BackupSummary {
  exportedAt: string;
  appVersion: string;
  keys: number;
  images: number;
}

/** Reads and validates a backup file without applying it. */
export async function readBackup(file: File): Promise<{ backup: BackupFile; summary: BackupSummary }> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(await file.text());
  } catch {
    throw new Error('That file isn’t valid JSON.');
  }
  const b = parsed as Partial<BackupFile>;
  if (b?.app !== 'nextab' || typeof b.data !== 'object' || !b.data) throw new Error('That isn’t a NexTab backup file.');
  if (b.format !== 1) throw new Error('This backup was made by a newer version of NexTab. Update the extension first.');
  const data = Object.fromEntries(Object.entries(b.data).filter(([k, v]) => k.startsWith('nextab') && typeof v === 'string'));
  const images = (b.images ?? []).filter((i) => typeof i?.id === 'string' && typeof i?.dataUrl === 'string' && i.dataUrl.startsWith('data:image/'));
  const backup = { ...(b as BackupFile), data, images };
  return {
    backup,
    summary: { exportedAt: b.exportedAt ?? '', appVersion: b.appVersion ?? '?', keys: Object.keys(data).length, images: images.length },
  };
}

/** Replaces all saved data with the backup, then reloads. */
export async function restoreBackup(backup: BackupFile): Promise<void> {
  const data = { ...backup.data };
  // Device-level settings stay with this computer: a shared device id would make sync ignore changes.
  const raw = data[PROFILES_KEY];
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      const { deviceId, syncEnabled } = useProfiles.getState();
      parsed.state = { ...parsed.state, deviceId, syncEnabled };
      data[PROFILES_KEY] = JSON.stringify(parsed);
    } catch {
      delete data[PROFILES_KEY];
    }
  }
  const current = await rawGet(null);
  await rawRemove(Object.keys(current));
  await rawSet(data);
  await clearImages().catch(() => undefined);
  for (const img of backup.images) {
    const blob = await (await fetch(img.dataUrl)).blob();
    await putImage(img.id, blob);
  }
  location.reload();
}
