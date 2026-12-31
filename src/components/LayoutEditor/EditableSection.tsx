import type { ReactNode } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff } from 'lucide-react';
import { glide } from '@/lib/motion';
import { useSettings, type SectionId } from '@/store/settings';
import { useUI } from '@/store/ui';

const LABELS: Record<SectionId, string> = { clock: 'Clock & greeting', search: 'Search', shortcuts: 'Shortcuts', widgets: 'Widgets' };

const control =
  'grid size-7 place-items-center rounded-lg text-slate-600 transition hover:bg-slate-900/10 hover:text-slate-900 disabled:opacity-30 disabled:hover:bg-transparent dark:text-slate-300 dark:hover:bg-white/15 dark:hover:text-white';

interface Props {
  id: SectionId;
  /** Neighbours in the same column, for the move buttons (absent = can't move that way). */
  prev?: SectionId;
  next?: SectionId;
  children: ReactNode;
}

/** In layout-edit mode, outlines a page block with move and show/hide controls. Otherwise renders it (or nothing if hidden). */
export function EditableSection({ id, prev, next, children }: Props) {
  const editing = useUI((s) => s.editingLayout);
  const hidden = useSettings((s) => s.hiddenSections.includes(id));
  const swapSections = useSettings((s) => s.swapSections);
  const toggleSection = useSettings((s) => s.toggleSection);

  if (!editing) return hidden ? null : <>{children}</>;

  return (
    <div className="relative mt-12 w-full rounded-3xl outline-2 outline-offset-8 outline-accent/60 outline-dashed">
      <div className="absolute -top-11 right-0 left-0 z-30 flex items-center justify-between gap-2">
        <span className="glass-strong rounded-full px-3 py-1 text-xs font-semibold">
          {LABELS[id]}
          {hidden && <span className="ml-1.5 font-normal text-slate-500 dark:text-slate-400">· hidden</span>}
        </span>
        <div className="glass-strong flex items-center gap-0.5 rounded-xl p-0.5">
          {(prev || next) && (
            <>
              <button type="button" className={control} disabled={!prev} onClick={() => prev && glide(() => swapSections(id, prev))} aria-label={`Move ${LABELS[id]} up`} title="Move up">
                <ArrowUp size={15} />
              </button>
              <button type="button" className={control} disabled={!next} onClick={() => next && glide(() => swapSections(id, next))} aria-label={`Move ${LABELS[id]} down`} title="Move down">
                <ArrowDown size={15} />
              </button>
            </>
          )}
          <button
            type="button"
            className={control}
            onClick={() => glide(() => toggleSection(id))}
            aria-label={hidden ? `Show ${LABELS[id]}` : `Hide ${LABELS[id]}`}
            aria-pressed={!hidden}
            title={hidden ? 'Show' : 'Hide'}
          >
            {hidden ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        </div>
      </div>
      <div className={hidden ? 'pointer-events-none opacity-30 grayscale' : ''}>{children}</div>
    </div>
  );
}
