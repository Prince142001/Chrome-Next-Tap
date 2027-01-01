import { Check, PencilRuler } from 'lucide-react';
import { Toggle } from '@/components/ui/Toggle';
import { glide } from '@/lib/motion';
import type { Layout } from '@/data/themes';
import { useSettings } from '@/store/settings';
import { useUI } from '@/store/ui';
import { Group } from '../parts';

/** Tiny wireframe of each layout: c = clock, s = search, t = shortcut tiles. */
export function Wireframe({ layout }: { layout: Layout }) {
  const bar = 'rounded-full bg-current';
  const clock = (w: string) => <div className={`${bar} h-2.5 ${w} opacity-80`} />;
  const search = (w: string) => <div className={`${bar} h-1.5 ${w} opacity-40`} />;
  const tiles = (n: number) => (
    <div className="flex gap-1">
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="size-2 rounded-[3px] bg-current opacity-30" />
      ))}
    </div>
  );

  switch (layout) {
    case 'split':
      return (
        <div className="grid h-full grid-cols-2 items-center gap-2 px-3">
          <div className="space-y-1">{clock('w-14')}</div>
          <div className="space-y-2">
            {search('w-full')}
            {tiles(4)}
          </div>
        </div>
      );
    case 'zen':
      return (
        <div className="flex h-full flex-col items-center justify-center gap-2.5">
          <div className={`${bar} h-4 w-20 opacity-80`} />
          {search('w-20')}
        </div>
      );
    case 'left':
      return (
        <div className="flex h-full flex-col items-start justify-center gap-2 px-4">
          {clock('w-12')}
          {search('w-24')}
          {tiles(5)}
        </div>
      );
    case 'compact':
      return (
        <div className="flex h-full flex-col items-center justify-center gap-1.5">
          <div className={`${bar} h-1.5 w-8 opacity-80`} />
          {search('w-16')}
          {tiles(5)}
        </div>
      );
    default:
      return (
        <div className="flex h-full flex-col items-center justify-center gap-2">
          {clock('w-14')}
          {search('w-24')}
          {tiles(5)}
        </div>
      );
  }
}

export const LAYOUTS: { value: Layout; label: string; hint: string }[] = [
  { value: 'center', label: 'Centered', hint: 'Classic, everything in the middle' },
  { value: 'left', label: 'Left', hint: 'Editorial, aligned to the left' },
  { value: 'split', label: 'Split', hint: 'Clock left, search & shortcuts right' },
  { value: 'compact', label: 'Compact', hint: 'Smaller clock, tighter spacing' },
  { value: 'zen', label: 'Zen', hint: 'Just a big clock and search' },
];

export function LayoutSection() {
  const { layout, showDock, update } = useSettings();
  const setEditingLayout = useUI((s) => s.setEditingLayout);

  return (
    <>
      <Group title="Layout" description="How the clock, search and shortcuts are arranged. Saved themes remember this too.">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Layout">
          {LAYOUTS.map(({ value, label, hint }) => {
            const active = layout === value;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => glide(() => update({ layout: value }))}
                className={`overflow-hidden rounded-xl border-2 text-left transition ${active ? 'border-accent' : 'border-transparent hover:border-slate-400/40'}`}
              >
                <div className={`relative h-24 ${active ? 'bg-accent/15 text-accent' : 'bg-slate-900/5 text-slate-500 dark:bg-white/5 dark:text-slate-300'}`}>
                  <Wireframe layout={value} />
                  {active && (
                    <span className="absolute top-1.5 left-1.5 grid size-5 place-items-center rounded-full bg-accent text-white">
                      <Check size={12} />
                    </span>
                  )}
                </div>
                <div className="px-2.5 py-2">
                  <span className="block text-sm font-medium">{label}</span>
                  <span className="block text-[11px] leading-tight text-slate-500 dark:text-slate-400">{hint}</span>
                </div>
              </button>
            );
          })}
        </div>
      </Group>

      <Group title="Arrange & hide" description="Reorder or hide the clock, search, shortcuts and widgets, drag widgets around and make them wider — right on the page.">
        <button
          type="button"
          onClick={() => glide(() => setEditingLayout(true))}
          className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition hover:brightness-110"
        >
          <PencilRuler size={15} /> Edit layout on the page
        </button>
      </Group>

      <Group title="Dock">
        <Toggle label="Show the app dock (pinned apps)" checked={showDock} onChange={(v) => update({ showDock: v })} />
        <p className="text-xs text-slate-500 dark:text-slate-400">Pin apps from the app launcher or Settings → Apps.</p>
      </Group>
    </>
  );
}
