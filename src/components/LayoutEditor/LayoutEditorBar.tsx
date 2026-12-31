import { useEffect } from 'react';
import { Check, PencilRuler, RotateCcw } from 'lucide-react';
import { glide } from '@/lib/motion';
import { useSettings } from '@/store/settings';
import { useUI } from '@/store/ui';

/** Floating toolbar shown while editing the layout on the page. */
export function LayoutEditorBar() {
  const editing = useUI((s) => s.editingLayout);
  const setEditing = useUI((s) => s.setEditingLayout);
  const resetSections = useSettings((s) => s.resetSections);

  useEffect(() => {
    if (!editing) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !document.querySelector('[data-modal]') && glide(() => setEditing(false));
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [editing, setEditing]);

  if (!editing) return null;

  return (
    <div
      role="toolbar"
      aria-label="Layout editor"
      className="glass-strong fixed top-3 left-1/2 z-40 flex max-w-[calc(100vw-1.5rem)] -translate-x-1/2 animate-pop-in items-center gap-3 rounded-2xl py-2 pr-2 pl-4 shadow-2xl"
    >
      <PencilRuler size={18} className="shrink-0 text-accent" />
      <div className="min-w-0">
        <p className="text-sm font-semibold">Editing layout</p>
        <p className="hidden truncate text-xs text-slate-500 sm:block dark:text-slate-400">
          Move or hide blocks · drag widgets to reorder · widen a widget across two columns
        </p>
      </div>
      <button
        type="button"
        onClick={() => glide(resetSections)}
        className="flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-900/5 dark:text-slate-300 dark:hover:bg-white/10"
      >
        <RotateCcw size={14} /> Reset
      </button>
      <button
        type="button"
        onClick={() => glide(() => setEditing(false))}
        className="flex shrink-0 items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-accent/30 transition hover:brightness-110"
      >
        <Check size={15} /> Done
      </button>
    </div>
  );
}
