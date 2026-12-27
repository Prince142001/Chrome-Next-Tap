import { useRef, useState } from 'react';
import { AlertTriangle, CloudCheck, CloudOff, Download, FileUp, Loader2, RefreshCw } from 'lucide-react';
import { Toggle } from '@/components/ui/Toggle';
import { primaryButton } from '@/components/ui/field';
import { useNow } from '@/hooks/useNow';
import { exportBackup, readBackup, restoreBackup, type BackupFile, type BackupSummary } from '@/lib/backup';
import { isExtension } from '@/lib/chrome';
import { SYNC_QUOTA, syncNow, useSyncStatus } from '@/lib/sync';
import { relativeTime } from '@/lib/time';
import { useProfiles } from '@/store/profiles';
import { ConfirmButton, Group } from '../parts';

function SyncGroup() {
  const enabled = useProfiles((s) => s.syncEnabled);
  const setSyncEnabled = useProfiles((s) => s.setSyncEnabled);
  const status = useSyncStatus();
  const now = useNow().getTime();
  const used = status.bytesInUse ?? 0;
  const pct = Math.min(100, Math.round((used / SYNC_QUOTA) * 100));

  return (
    <Group
      title="Sync with Chrome"
      description="Keeps settings, themes, shortcuts, apps, widgets and to-dos the same on every computer where you’re signed in to Chrome. No extra account needed."
    >
      {!isExtension ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">Sync is available once NexTab is installed as an extension.</p>
      ) : (
        <>
          <Toggle label="Sync this computer" checked={enabled} onChange={setSyncEnabled} />
          {enabled && (
            <div className="space-y-3 pt-1">
              <div className="flex items-center gap-2 text-sm">
                {status.state === 'syncing' ? (
                  <Loader2 size={16} className="animate-spin text-accent" />
                ) : status.state === 'error' ? (
                  <AlertTriangle size={16} className="text-amber-500" />
                ) : (
                  <CloudCheck size={16} className="text-emerald-500" />
                )}
                <span className="flex-1">
                  {status.state === 'syncing'
                    ? 'Syncing…'
                    : status.state === 'error'
                      ? 'Sync problem'
                      : status.lastSyncAt
                        ? `Up to date · ${relativeTime(status.lastSyncAt, now)}`
                        : 'Up to date'}
                </span>
                <button
                  type="button"
                  onClick={() => syncNow()}
                  disabled={status.state === 'syncing'}
                  className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-accent transition hover:bg-accent/10 disabled:opacity-50"
                >
                  <RefreshCw size={13} /> Sync now
                </button>
              </div>
              {status.error && <p className="rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">{status.error}</p>}
              {status.bytesInUse !== null && (
                <div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
                    <div className={`h-full rounded-full ${pct > 85 ? 'bg-amber-500' : 'bg-accent'}`} style={{ width: `${Math.max(pct, 2)}%` }} />
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {(used / 1024).toFixed(1)} KB of Chrome’s 100 KB sync space used
                  </p>
                </div>
              )}
            </div>
          )}
          <p className="flex gap-2 text-xs text-slate-500 dark:text-slate-400">
            <CloudOff size={14} className="mt-px shrink-0" />
            Stays on this computer: notes, the timer, uploaded wallpapers and custom icon images (they’re too big for Chrome sync — use a backup
            file to move them). Turning sync on loads the newest copy if another computer already synced.
          </p>
        </>
      )}
    </Group>
  );
}

function BackupGroup() {
  const [exporting, setExporting] = useState(false);
  const [pending, setPending] = useState<{ backup: BackupFile; summary: BackupSummary } | null>(null);
  const [error, setError] = useState('');
  const [restoring, setRestoring] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const onExport = async () => {
    setExporting(true);
    try {
      await exportBackup();
    } finally {
      setExporting(false);
    }
  };

  const onFile = async (file: File) => {
    setError('');
    try {
      setPending(await readBackup(file));
    } catch (e) {
      setPending(null);
      setError((e as Error).message);
    }
  };

  return (
    <Group
      title="Backup & restore"
      description="A backup file contains everything: every profile, settings, shortcuts, to-dos, notes and uploaded wallpapers. Keep one before reinstalling or moving to a new computer."
    >
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={onExport} disabled={exporting} className={`${primaryButton} flex items-center gap-2`}>
          <Download size={15} /> {exporting ? 'Preparing…' : 'Download backup'}
        </button>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex items-center gap-2 rounded-lg border border-slate-900/10 px-4 py-2 text-sm font-medium transition hover:bg-slate-900/5 dark:border-white/10 dark:hover:bg-white/10"
        >
          <FileUp size={15} /> Restore from file…
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) onFile(f);
          }}
        />
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
      {pending && (
        <div className="space-y-3 rounded-xl border border-amber-500/40 bg-amber-500/5 p-3">
          <p className="text-sm">
            Backup from <strong>{pending.summary.exportedAt ? new Date(pending.summary.exportedAt).toLocaleString() : 'an unknown date'}</strong>{' '}
            (NexTab {pending.summary.appVersion}) — {pending.summary.keys} saved items
            {pending.summary.images ? `, ${pending.summary.images} wallpaper${pending.summary.images > 1 ? 's' : ''}` : ''}.
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-300">Restoring replaces everything currently in NexTab on this computer.</p>
          <div className="flex items-center gap-2">
            {restoring ? (
              <span className="flex items-center gap-2 text-sm">
                <Loader2 size={15} className="animate-spin" /> Restoring…
              </span>
            ) : (
              <ConfirmButton
                label="Restore & replace"
                confirmLabel="Yes, replace everything"
                onConfirm={async () => {
                  setRestoring(true);
                  await restoreBackup(pending.backup);
                }}
              />
            )}
            {!restoring && (
              <button type="button" onClick={() => setPending(null)} className="rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-slate-900/5 dark:hover:bg-white/10">
                Cancel
              </button>
            )}
          </div>
        </div>
      )}
    </Group>
  );
}

export function BackupSection() {
  return (
    <>
      <SyncGroup />
      <BackupGroup />
    </>
  );
}
