import { useRef, useState } from 'react';
import { Check, ChevronDown, Users } from 'lucide-react';
import { useDismiss } from '@/hooks/useDismiss';
import { switchProfile } from '@/lib/profiles';
import { activeProfile, useProfiles } from '@/store/profiles';
import { useUI } from '@/store/ui';

/** Header chip for switching profiles (only shown once a second profile exists). */
export function ProfileSwitcher() {
  const profiles = useProfiles((s) => s.profiles);
  const current = useProfiles(activeProfile);
  const openSettings = useUI((s) => s.openSettings);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, open, () => setOpen(false));

  if (profiles.length < 2) return null;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Profile: ${current.name}`}
        title="Switch profile"
        className="flex h-9 items-center gap-2 rounded-full pr-2 pl-2.5 text-sm font-medium transition hover:bg-slate-900/5 dark:hover:bg-white/10"
      >
        <span className="size-2.5 rounded-full" style={{ backgroundColor: current.color }} />
        <span className="hidden max-w-28 truncate sm:inline">{current.name}</span>
        <ChevronDown size={14} className="text-slate-500" />
      </button>
      {open && (
        <div role="menu" className="glass-strong absolute top-full right-0 z-40 mt-2 w-56 animate-pop-in rounded-xl p-1.5">
          {profiles.map((p) => (
            <button
              key={p.id}
              type="button"
              role="menuitemradio"
              aria-checked={p.id === current.id}
              disabled={busy}
              onClick={async () => {
                if (p.id === current.id) return setOpen(false);
                setBusy(true);
                await switchProfile(p.id);
              }}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition hover:bg-slate-900/5 dark:hover:bg-white/10"
            >
              <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: p.color }} />
              <span className="flex-1 truncate">{p.name}</span>
              {p.id === current.id && <Check size={15} className="text-accent" />}
            </button>
          ))}
          <div className="my-1 border-t border-slate-900/10 dark:border-white/10" />
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              openSettings('profiles');
            }}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-slate-500 transition hover:bg-slate-900/5 dark:text-slate-400 dark:hover:bg-white/10"
          >
            <Users size={15} /> Manage profiles
          </button>
        </div>
      )}
    </div>
  );
}
