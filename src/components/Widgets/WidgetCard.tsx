import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { isTerminalSkin } from '@/data/themes';
import { useSettings } from '@/store/settings';

interface Props {
  title: string;
  icon: LucideIcon;
  /** File-tab name shown in the Developer interface style, e.g. "todo.md". */
  file?: string;
  /** Extra detail next to the file name in the Developer style (e.g. the weather city). */
  meta?: string;
  actions?: ReactNode;
  children: ReactNode;
}

export function WidgetCard({ title, icon: Icon, file, meta, actions, children }: Props) {
  const skin = useSettings((s) => s.appearance.skin);
  const dev = isTerminalSkin(skin) && !!file;
  const hacker = skin === 'hacker';

  return (
    <section aria-label={title} data-spotlight className="glass flex max-h-[26rem] min-h-44 flex-col rounded-3xl">
      {dev ? (
        <header className="mb-2 flex items-center gap-2 border-b border-(--surface-border) py-1.5 pr-3 pl-3.5">
          <Icon size={13} className="text-accent" />
          <h2 className="flex min-w-0 flex-1 items-baseline gap-2 font-mono text-xs">
            <span className={`truncate ${hacker ? 'tracking-widest text-accent uppercase' : ''}`}>{hacker ? `[ ${file} ]` : file}</span>
            {meta && <span className="truncate text-slate-500 dark:text-slate-400">{meta}</span>}
          </h2>
          <div className="-mr-1.5 flex items-center">{actions}</div>
        </header>
      ) : (
        <header className="flex items-center gap-2 px-4 pt-3.5 pb-2">
          <Icon size={15} className="text-accent" />
          <h2 className="flex-1 truncate text-sm font-semibold">{title}</h2>
          <div className="-mr-1.5 flex items-center">{actions}</div>
        </header>
      )}
      <div className="flex min-h-0 flex-1 flex-col px-4 pb-4">{children}</div>
    </section>
  );
}

export const widgetIconButton =
  'grid size-7 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white';
