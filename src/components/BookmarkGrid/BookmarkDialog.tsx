import { useState, type FormEvent } from 'react';
import { Trash2 } from 'lucide-react';
import { IconPicker } from '@/components/ui/IconPicker';
import { Modal } from '@/components/ui/Modal';
import { Toggle } from '@/components/ui/Toggle';
import { ghostButton, inputClass, primaryButton } from '@/components/ui/field';
import { normalizeUrl, titleFromUrl } from '@/lib/url';
import { useBookmarks, type Bookmark } from '@/store/bookmarks';
import { quoted, undoToast } from '@/store/toast';

interface Props {
  /** Bookmark being edited; omit to create a new one. */
  bookmark?: Bookmark;
  onClose: () => void;
}

export function BookmarkDialog({ bookmark, onClose }: Props) {
  const { add, update, remove, restore, folders, activeFolderId } = useBookmarks();
  const [title, setTitle] = useState(bookmark?.title ?? '');
  const [url, setUrl] = useState(bookmark?.url ?? '');
  const [icon, setIcon] = useState(bookmark?.icon);
  const [pinned, setPinned] = useState(bookmark?.pinned ?? false);
  const [folderId, setFolderId] = useState<string | null>(bookmark ? bookmark.folderId : activeFolderId);
  const [error, setError] = useState('');
  const previewUrl = normalizeUrl(url) ?? '';

  const onDelete = (target: Bookmark) => {
    const all = useBookmarks.getState().bookmarks;
    const index = all.findIndex((b) => b.id === target.id);
    const saved = all[index] ?? target;
    remove(target.id);
    onClose();
    undoToast(`${quoted(saved.title)} deleted`, () => restore(saved, index));
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const normalized = normalizeUrl(url);
    if (!normalized) return setError('Enter a valid web address, e.g. github.com');
    const input = { title: title.trim() || titleFromUrl(normalized), url: normalized, icon, pinned, folderId };
    if (bookmark) update(bookmark.id, input);
    else add(input);
    onClose();
  };

  return (
    <Modal title={bookmark ? 'Edit shortcut' : 'Add shortcut'} onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <label className="block space-y-1.5 text-sm">
          <span>URL</span>
          <input
            className={inputClass}
            value={url}
            inputMode="url"
            placeholder="https://example.com"
            aria-invalid={!!error}
            onChange={(e) => {
              setUrl(e.target.value);
              setError('');
            }}
          />
          {error && <span className="block text-xs text-red-500">{error}</span>}
        </label>
        <label className="block space-y-1.5 text-sm">
          <span>Name</span>
          <input
            className={inputClass}
            value={title}
            maxLength={60}
            placeholder="Optional — taken from the address"
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>

        {folders.length > 0 && (
          <label className="block space-y-1.5 text-sm">
            <span>Folder</span>
            <select
              className={inputClass}
              value={folderId ?? ''}
              onChange={(e) => setFolderId(e.target.value || null)}
            >
              <option value="">No folder</option>
              {folders.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </label>
        )}

        <div className="space-y-1.5 text-sm">
          <span>Icon</span>
          <IconPicker url={previewUrl} icon={icon} onChange={setIcon} />
        </div>

        <Toggle label="Pin to the front" checked={pinned} onChange={setPinned} />

        <div className="flex items-center gap-2 pt-2">
          {bookmark && (
            <button
              type="button"
              onClick={() => onDelete(bookmark)}
              className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-500/10 dark:text-red-400"
            >
              <Trash2 size={16} /> Delete
            </button>
          )}
          <div className="ml-auto flex gap-2">
            <button type="button" onClick={onClose} className={ghostButton}>
              Cancel
            </button>
            <button type="submit" className={primaryButton} disabled={!url.trim()}>
              {bookmark ? 'Save' : 'Add'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
