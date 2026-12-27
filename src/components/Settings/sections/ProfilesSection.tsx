import { useState, type FormEvent } from 'react';
import { ArrowRightLeft, Check, Pencil, Plus } from 'lucide-react';
import { Segmented } from '@/components/ui/Segmented';
import { inputClass, primaryButton } from '@/components/ui/field';
import { createProfile, deleteProfile, switchProfile } from '@/lib/profiles';
import { DEFAULT_PROFILE, PROFILE_COLORS, useProfiles, type Profile } from '@/store/profiles';
import { ConfirmButton, Group } from '../parts';

function ColorDots({ value, onChange }: { value: string; onChange: (c: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {PROFILE_COLORS.map((c) => (
        <button
          key={c}
          type="button"
          onClick={() => onChange(c)}
          aria-label={`Colour ${c}`}
          aria-pressed={value === c}
          className={`size-6 rounded-full transition ${value === c ? 'ring-2 ring-slate-900 ring-offset-2 ring-offset-white dark:ring-white dark:ring-offset-slate-900' : 'hover:scale-110'}`}
          style={{ backgroundColor: c }}
        />
      ))}
    </div>
  );
}

function ProfileRow({ profile, active }: { profile: Profile; active: boolean }) {
  const { rename, setColor } = useProfiles();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const [busy, setBusy] = useState(false);

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim()) rename(profile.id, name.trim());
    setEditing(false);
  };

  return (
    <li className={`rounded-xl border p-3 transition ${active ? 'border-accent/60 bg-accent/5' : 'border-transparent bg-slate-900/[0.03] dark:bg-white/[0.03]'}`}>
      {editing ? (
        <form onSubmit={save} className="space-y-2.5">
          <input autoFocus className={inputClass} value={name} maxLength={24} onChange={(e) => setName(e.target.value)} aria-label="Profile name" />
          <ColorDots value={profile.color} onChange={(c) => setColor(profile.id, c)} />
          <button type="submit" className={primaryButton}>
            Done
          </button>
        </form>
      ) : (
        <div className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full text-sm font-semibold text-white" style={{ backgroundColor: profile.color }}>
            {profile.name.slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{profile.name}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{active ? 'In use on this computer' : 'Saved'}</p>
          </div>
          <button
            type="button"
            onClick={() => setEditing(true)}
            aria-label={`Edit ${profile.name}`}
            title="Rename / colour"
            className="grid size-8 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-900/5 dark:hover:bg-white/10"
          >
            <Pencil size={14} />
          </button>
          {active ? (
            <span className="flex items-center gap-1 px-2 text-xs font-semibold text-accent">
              <Check size={14} /> Active
            </span>
          ) : (
            <>
              {profile.id !== DEFAULT_PROFILE.id && (
                <ConfirmButton label="Delete" confirmLabel="Delete?" onConfirm={() => deleteProfile(profile.id)} />
              )}
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  await switchProfile(profile.id);
                }}
                className="flex items-center gap-1.5 rounded-lg bg-accent px-3 py-2 text-sm font-medium text-white transition hover:brightness-110 disabled:opacity-50"
              >
                <ArrowRightLeft size={14} /> {busy ? 'Switching…' : 'Switch'}
              </button>
            </>
          )}
        </div>
      )}
    </li>
  );
}

function NewProfile() {
  const count = useProfiles((s) => s.profiles.length);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [color, setColor] = useState(PROFILE_COLORS[count % PROFILE_COLORS.length]);
  const [start, setStart] = useState<'empty' | 'copy'>('copy');
  const [busy, setBusy] = useState(false);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    const id = await createProfile(name.trim(), color, start === 'copy');
    await switchProfile(id);
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-accent transition hover:bg-accent/10"
      >
        <Plus size={16} /> New profile
      </button>
    );
  }

  return (
    <form onSubmit={create} className="space-y-3 rounded-xl border border-dashed border-slate-400/50 p-3">
      <input
        autoFocus
        className={inputClass}
        value={name}
        maxLength={24}
        placeholder="Profile name, e.g. Work"
        aria-label="New profile name"
        onChange={(e) => setName(e.target.value)}
      />
      <ColorDots value={color} onChange={setColor} />
      <Segmented<'empty' | 'copy'>
        label="Start from"
        value={start}
        onChange={setStart}
        options={[
          { value: 'copy', label: 'Copy of current' },
          { value: 'empty', label: 'Fresh start' },
        ]}
      />
      <div className="flex gap-2">
        <button type="submit" className={primaryButton} disabled={!name.trim() || busy}>
          {busy ? 'Creating…' : 'Create & switch'}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-slate-900/5 dark:hover:bg-white/10">
          Cancel
        </button>
      </div>
    </form>
  );
}

export function ProfilesSection() {
  const { profiles, activeId } = useProfiles();

  return (
    <>
      <Group
        title="Profiles"
        description="Each profile keeps its own shortcuts, apps, widgets, to-dos, notes, theme and layout — handy for separating work, study and personal. Uploaded wallpapers are shared."
      >
        <ul className="space-y-2">
          {profiles.map((p) => (
            <ProfileRow key={p.id} profile={p} active={p.id === activeId} />
          ))}
        </ul>
        <NewProfile />
      </Group>
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Switching reloads the page. With two or more profiles, a switcher appears in the top bar.
      </p>
    </>
  );
}
