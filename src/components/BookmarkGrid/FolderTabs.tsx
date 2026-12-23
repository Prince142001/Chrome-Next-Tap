import { useRef, useState, type FormEvent } from 'react';
import { FolderPlus } from 'lucide-react';
import { useBookmarks } from '@/store/bookmarks';

const tab = (active: boolean) =>
  `shrink-0 rounded-full px-3 py-1 text-xs font-medium transition ${
    active
      ? 'bg-accent text-white shadow-md shadow-accent/30'
      : 'text-slate-600 hover:bg-slate-900/5 dark:text-slate-300 dark:hover:bg-white/10'
  }`;

/** "All" + one tab per folder, with an inline "new folder" input. */
export function FolderTabs() {
  const { folders, activeFolderId, setActiveFolder, addFolder } = useBookmarks();
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const done = useRef(false); // Enter + the blur that follows must only create one folder

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (done.current) return;
    done.current = true;
    const trimmed = name.trim();
    if (trimmed) setActiveFolder(addFolder(trimmed));
    setName('');
    setAdding(false);
  };

  return (
    <div role="tablist" aria-label="Shortcut folders" className="flex min-w-0 items-center gap-1 overflow-x-auto">
      <button type="button" role="tab" aria-selected={activeFolderId === null} onClick={() => setActiveFolder(null)} className={tab(activeFolderId === null)}>
        All
      </button>
      {folders.map((f) => (
        <button key={f.id} type="button" role="tab" aria-selected={activeFolderId === f.id} onClick={() => setActiveFolder(f.id)} className={tab(activeFolderId === f.id)}>
          {f.name}
        </button>
      ))}
      {adding ? (
        <form onSubmit={submit}>
          <input
            autoFocus
            value={name}
            maxLength={30}
            onChange={(e) => setName(e.target.value)}
            onBlur={submit}
            onKeyDown={(e) => e.key === 'Escape' && (setName(''), setAdding(false))}
            placeholder="Folder name"
            aria-label="New folder name"
            className="w-28 rounded-full border border-accent/50 bg-transparent px-3 py-1 text-xs outline-none"
          />
        </form>
      ) : (
        <button type="button" onClick={() => ((done.current = false), setAdding(true))} title="New folder" aria-label="New folder" className={tab(false)}>
          <FolderPlus size={14} />
        </button>
      )}
    </div>
  );
}
