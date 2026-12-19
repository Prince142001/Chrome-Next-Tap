import { useState } from 'react';
import { Download, FolderPlus, Trash2 } from 'lucide-react';
import { Segmented } from '@/components/ui/Segmented';
import { inputClass } from '@/components/ui/field';
import { readChromeBookmarks } from '@/lib/chromeBookmarks';
import { useBookmarks, type SortMode, type ViewMode } from '@/store/bookmarks';
import { ConfirmButton, Group } from '../parts';

export function ShortcutsSection() {
  const { bookmarks, folders, viewMode, sortMode, setViewMode, setSortMode, addFolder, renameFolder, removeFolder, importMany, resetShortcuts } =
    useBookmarks();
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  const onImport = async () => {
    setBusy(true);
    try {
      const items = await readChromeBookmarks();
      if (items === null) return setStatus('Permission was not granted — nothing imported.');
      const added = importMany(items);
      setStatus(added ? `Imported ${added} shortcut${added === 1 ? '' : 's'} from your bookmarks bar.` : 'No new bookmarks to import.');
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Import failed.');
    } finally {
      setBusy(false);
    }
  };

  const count = (id: string) => bookmarks.filter((b) => b.folderId === id).length;

  return (
    <>
      <Group title="Display">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span>View</span>
          <Segmented<ViewMode> label="View" value={viewMode} onChange={setViewMode} options={[{ value: 'grid', label: 'Grid' }, { value: 'list', label: 'List' }]} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span>Order</span>
          <Segmented<SortMode>
            label="Order"
            value={sortMode}
            onChange={setSortMode}
            options={[
              { value: 'manual', label: 'Manual (drag)' },
              { value: 'alpha', label: 'A–Z' },
            ]}
          />
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">Pinned shortcuts always come first.</p>
      </Group>

      <Group title="Folders" description="Group shortcuts into folders like Work, Entertainment or Learning. Deleting a folder keeps its shortcuts.">
        {folders.length === 0 && <p className="text-sm text-slate-500 dark:text-slate-400">No folders yet.</p>}
        <ul className="space-y-2">
          {folders.map((f) => (
            <li key={f.id} className="flex items-center gap-2">
              <input
                className={inputClass}
                defaultValue={f.name}
                maxLength={30}
                aria-label={`Rename folder ${f.name}`}
                onBlur={(e) => e.target.value.trim() && renameFolder(f.id, e.target.value.trim())}
              />
              <span className="w-20 shrink-0 text-xs text-slate-500">{count(f.id)} shortcuts</span>
              <button
                type="button"
                onClick={() => removeFolder(f.id)}
                aria-label={`Delete folder ${f.name}`}
                className="rounded-lg p-2 text-slate-500 transition hover:bg-red-500/10 hover:text-red-600"
              >
                <Trash2 size={15} />
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => addFolder(`Folder ${folders.length + 1}`)}
          className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-accent transition hover:bg-accent/10"
        >
          <FolderPlus size={16} /> New folder
        </button>
      </Group>

      <Group title="Import" description="Copies links from your Chrome bookmarks bar. Chrome will ask for permission to read bookmarks the first time.">
        <button
          type="button"
          onClick={onImport}
          disabled={busy}
          className="flex items-center gap-2 rounded-lg bg-slate-900/5 px-3 py-2 text-sm font-medium transition hover:bg-slate-900/10 disabled:opacity-50 dark:bg-white/10 dark:hover:bg-white/15"
        >
          <Download size={16} /> Import from Chrome bookmarks
        </button>
        <p role="status" aria-live="polite" className="text-xs text-slate-500 dark:text-slate-400">
          {status}
        </p>
      </Group>

      <Group title="Reset" description="Replaces all your shortcuts and folders with the default four.">
        <ConfirmButton label="Restore default shortcuts" confirmLabel="Click again — this deletes your shortcuts" onConfirm={resetShortcuts} />
      </Group>
    </>
  );
}
