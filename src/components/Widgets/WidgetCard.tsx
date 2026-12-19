import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

interface Props {
  title: string;
  icon: LucideIcon;
  actions?: ReactNode;
  children: ReactNode;
}

export function WidgetCard({ title, icon: Icon, actions, children }: Props) {
  return (
    <section aria-label={title} className="glass flex max-h-[26rem] min-h-44 flex-col rounded-2xl">
      <header className="flex items-center gap-2 px-4 pt-3.5 pb-2">
        <Icon size={15} className="text-accent" />
        <h2 className="flex-1 truncate text-sm font-semibold">{title}</h2>
        <div className="-mr-1.5 flex items-center">{actions}</div>
      </header>
      <div className="flex min-h-0 flex-1 flex-col px-4 pb-4">{children}</div>
    </section>
  );
}

export const widgetIconButton =
  'grid size-7 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white';
