import { useState, type FormEvent } from 'react';
import { DndContext, closestCenter, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Eye, EyeOff, GripVertical, Pencil, Pin, Plus, Trash2 } from 'lucide-react';
import { IconPicker } from '@/components/ui/IconPicker';
import { Modal } from '@/components/ui/Modal';
import { SiteIcon } from '@/components/ui/SiteIcon';
import { ghostButton, inputClass, primaryButton } from '@/components/ui/field';
import { useSortSensors } from '@/lib/dnd';
import { hostnameOf, normalizeUrl, titleFromUrl } from '@/lib/url';
import { useApps, type App } from '@/store/apps';
import { ConfirmButton, Group } from '../parts';

const iconBtn = 'rounded-lg p-2 text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-white';

function AppDialog({ app, onClose }: { app?: App; onClose: () => void }) {
  const { add, update } = useApps();
  const [name, setName] = useState(app?.name ?? '');
  const [url, setUrl] = useState(app?.url ?? '');
  const [icon, setIcon] = useState(app?.icon);
  const [error, setError] = useState('');

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const normalized = normalizeUrl(url);
    if (!normalized) return setError('Enter a valid web address.');
    const input = { name: name.trim() || titleFromUrl(normalized), url: normalized, icon };
    if (app) update(app.id, input);
    else add(input);
    onClose();
  };

  return (
    <Modal title={app ? 'Edit app' : 'Add app'} onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <label className="block space-y-1.5 text-sm">
          <span>URL</span>
          <input className={inputClass} value={url} placeholder="https://example.com" onChange={(e) => (setUrl(e.target.value), setError(''))} />
          {error && <span className="block text-xs text-red-500">{error}</span>}
        </label>
        <label className="block space-y-1.5 text-sm">
          <span>Name</span>
          <input className={inputClass} value={name} maxLength={30} placeholder="Optional" onChange={(e) => setName(e.target.value)} />
        </label>
        <div className="space-y-1.5 text-sm">
          <span>Icon</span>
          <IconPicker url={normalizeUrl(url) ?? ''} icon={icon} onChange={setIcon} />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className={ghostButton}>
            Cancel
          </button>
          <button type="submit" className={primaryButton} disabled={!url.trim()}>
            {app ? 'Save' : 'Add'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function AppRow({ app, onEdit }: { app: App; onEdit: () => void }) {
  const { toggleVisible, togglePin, remove } = useApps();
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: app.id });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`flex items-center gap-2 rounded-lg bg-white/60 py-1.5 pr-1 pl-1 dark:bg-white/5 ${isDragging ? 'relative z-10 shadow-lg' : ''} ${app.visible ? '' : 'opacity-60'}`}
    >
      <button type="button" ref={setActivatorNodeRef} {...attributes} {...listeners} aria-label={`Reorder ${app.name}`} className="cursor-grab touch-none rounded p-1.5 text-slate-400 active:cursor-grabbing">
        <GripVertical size={16} />
      </button>
      <SiteIcon url={app.url} icon={app.icon} size={20} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{app.name}</span>
        <span className="block truncate text-xs text-slate-500">{hostnameOf(app.url)}</span>
      </span>
      <button type="button" className={iconBtn} onClick={() => toggleVisible(app.id)} aria-label={app.visible ? `Hide ${app.name}` : `Show ${app.name}`} title={app.visible ? 'Shown in launcher' : 'Hidden from launcher'}>
        {app.visible ? <Eye size={15} /> : <EyeOff size={15} />}
      </button>
      <button type="button" className={`${iconBtn} ${app.pinned ? 'text-accent' : ''}`} onClick={() => togglePin(app.id)} aria-label={app.pinned ? `Unpin ${app.name}` : `Pin ${app.name}`} title={app.pinned ? 'Pinned to dock' : 'Pin to dock'}>
        <Pin size={15} fill={app.pinned ? 'currentColor' : 'none'} />
      </button>
      <button type="button" className={iconBtn} onClick={onEdit} aria-label={`Edit ${app.name}`}>
        <Pencil size={15} />
      </button>
      <button type="button" className={`${iconBtn} hover:bg-red-500/10 hover:text-red-600`} onClick={() => remove(app.id)} aria-label={`Remove ${app.name}`}>
        <Trash2 size={15} />
      </button>
    </li>
  );
}

export function AppsSection() {
  const { apps, move, reset } = useApps();
  const sensors = useSortSensors();
  const [dialog, setDialog] = useState<{ app?: App } | null>(null);

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) move(String(active.id), String(over.id));
  };

  return (
    <>
      <Group
        title="App launcher"
        description="Drag to reorder. The eye shows or hides an app in the launcher; the pin adds it to the quick-apps row under the search bar."
      >
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={apps.map((a) => a.id)} strategy={verticalListSortingStrategy}>
            <ul className="space-y-1.5">
              {apps.map((app) => (
                <AppRow key={app.id} app={app} onEdit={() => setDialog({ app })} />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
        <button
          type="button"
          onClick={() => setDialog({})}
          className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-accent transition hover:bg-accent/10"
        >
          <Plus size={16} /> Add custom app
        </button>
      </Group>

      <Group title="Reset">
        <ConfirmButton label="Restore default apps" confirmLabel="Click again to restore" onConfirm={reset} />
      </Group>

      {dialog && <AppDialog app={dialog.app} onClose={() => setDialog(null)} />}
    </>
  );
}
