import { useState } from 'react';
import { ArrowLeft, Pin, Plus, StickyNote, Trash2 } from 'lucide-react';
import { relativeTime } from '@/lib/time';
import { sortNotes, useNotes } from '@/store/notes';
import { quoted, undoToast } from '@/store/toast';
import { WidgetCard, widgetIconButton } from './WidgetCard';

export function NotesWidget() {
  const { notes, add, update, togglePin, remove, restore } = useNotes();
  const [editingId, setEditingId] = useState<string | null>(null);
  const editing = notes.find((n) => n.id === editingId);

  const close = () => {
    // Don't keep notes that were opened and left empty.
    if (editing && !editing.text.trim()) remove(editing.id);
    setEditingId(null);
  };

  if (editing) {
    return (
      <WidgetCard
        title="Notes"
        file="notes.md"
        icon={StickyNote}
        actions={
          <>
            <button type="button" className={widgetIconButton} onClick={close} aria-label="Back to all notes" title="Back">
              <ArrowLeft size={15} />
            </button>
            <button
              type="button"
              className={`${widgetIconButton} ${editing.pinned ? 'text-accent' : ''}`}
              onClick={() => togglePin(editing.id)}
              aria-label={editing.pinned ? 'Unpin note' : 'Pin note'}
              title={editing.pinned ? 'Unpin' : 'Pin'}
            >
              <Pin size={14} fill={editing.pinned ? 'currentColor' : 'none'} />
            </button>
            <button
              type="button"
              className={`${widgetIconButton} hover:text-red-500`}
              onClick={() => {
                const note = editing;
                remove(note.id);
                setEditingId(null);
                if (note.text.trim()) undoToast(`${quoted(note.text.trim().split('\n')[0])} deleted`, () => restore(note));
              }}
              aria-label="Delete note"
              title="Delete"
            >
              <Trash2 size={14} />
            </button>
          </>
        }
      >
        <textarea
          autoFocus
          value={editing.text}
          onChange={(e) => update(editing.id, e.target.value)}
          onKeyDown={(e) => e.key === 'Escape' && (e.stopPropagation(), close())}
          placeholder="Write something… (saved automatically)"
          aria-label="Note text"
          className="min-h-40 flex-1 resize-none rounded-lg bg-slate-900/5 p-3 text-sm leading-relaxed outline-none placeholder:text-slate-400 dark:bg-white/5"
        />
        <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">Saved · {relativeTime(editing.updatedAt)}</p>
      </WidgetCard>
    );
  }

  return (
    <WidgetCard
      title="Notes"
      file="notes.md"
      icon={StickyNote}
      actions={
        <button type="button" className={widgetIconButton} onClick={() => setEditingId(add())} aria-label="New note" title="New note">
          <Plus size={16} />
        </button>
      }
    >
      {notes.length === 0 ? (
        <button
          type="button"
          onClick={() => setEditingId(add())}
          className="flex flex-1 flex-col items-center justify-center gap-1 rounded-lg py-6 text-xs text-slate-500 transition hover:bg-slate-900/5 dark:text-slate-400 dark:hover:bg-white/5"
        >
          <Plus size={18} /> Write your first note
        </button>
      ) : (
        <ul className="-mx-1 min-h-0 flex-1 space-y-1 overflow-y-auto">
          {sortNotes(notes).map((n) => {
            const [first, ...rest] = n.text.trim().split('\n');
            return (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => setEditingId(n.id)}
                  className="w-full rounded-lg px-2 py-2 text-left transition hover:bg-slate-900/5 dark:hover:bg-white/5"
                >
                  <span className="flex items-center gap-1.5">
                    {n.pinned && <Pin size={11} className="shrink-0 text-accent" fill="currentColor" />}
                    <span className="truncate text-sm font-medium">{first || 'Untitled'}</span>
                  </span>
                  <span className="mt-0.5 flex gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="shrink-0">{relativeTime(n.updatedAt)}</span>
                    <span className="truncate">{rest.join(' ').trim()}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </WidgetCard>
  );
}
