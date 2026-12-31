import type { ComponentType } from 'react';
import { DndContext, closestCenter, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, rectSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { EyeOff, GripVertical, Plus, StretchHorizontal } from 'lucide-react';
import { WIDGETS, type WidgetId } from '@/data/widgets';
import { SPRING_TRANSITION, useDropSettle, useSortSensors } from '@/lib/dnd';
import { glide } from '@/lib/motion';
import { useUI } from '@/store/ui';
import { useWidgets } from '@/store/widgets';
import { ClosedTabsWidget } from './ClosedTabsWidget';
import { NotesWidget } from './NotesWidget';
import { PomodoroWidget } from './PomodoroWidget';
import { QuoteWidget } from './QuoteWidget';
import { RecentWidget } from './RecentWidget';
import { TodoWidget } from './TodoWidget';
import { WeatherWidget } from './WeatherWidget';

const COMPONENTS: Record<WidgetId, ComponentType> = {
  weather: WeatherWidget,
  todo: TodoWidget,
  notes: NotesWidget,
  pomodoro: PomodoroWidget,
  quote: QuoteWidget,
  recent: RecentWidget,
  closed: ClosedTabsWidget,
};

const tool =
  'grid size-8 place-items-center rounded-lg text-slate-600 transition hover:bg-slate-900/10 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/15 dark:hover:text-white';

/** A widget in edit mode: draggable, with widen / hide controls over a non-interactive preview. */
function EditableWidget({ id, wide }: { id: WidgetId; wide: boolean }) {
  const { setEnabled, toggleWide } = useWidgets();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id, transition: SPRING_TRANSITION });
  const settling = useDropSettle(isDragging);
  const Widget = COMPONENTS[id];
  const name = WIDGETS.find((w) => w.id === id)!.name;

  return (
    <div
      ref={setNodeRef}
      data-glide={`widget-${id}`}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`relative ${wide ? 'sm:col-span-2' : ''} ${isDragging ? 'z-20' : ''}`}
    >
      <div className={`drag-lift pointer-events-none select-none ${isDragging ? 'is-lifted' : ''} ${settling ? 'is-settling' : ''}`}>
        <Widget />
      </div>
      <div className="absolute inset-0 rounded-3xl outline-2 outline-accent/60 outline-dashed" />
      <div className="glass-strong absolute top-2 right-2 flex items-center gap-0.5 rounded-xl p-0.5">
        <button
          type="button"
          className={`${tool} cursor-grab active:cursor-grabbing`}
          aria-label={`Drag ${name}`}
          title="Drag to reorder"
          {...attributes}
          {...listeners}
        >
          <GripVertical size={15} />
        </button>
        <button
          type="button"
          className={`${tool} ${wide ? 'text-accent!' : ''}`}
          onClick={() => glide(() => toggleWide(id))}
          aria-pressed={wide}
          aria-label={`${wide ? 'Narrow' : 'Widen'} ${name}`}
          title={wide ? 'Normal width' : 'Span two columns'}
        >
          <StretchHorizontal size={15} />
        </button>
        <button type="button" className={tool} onClick={() => glide(() => setEnabled(id, false))} aria-label={`Hide ${name}`} title="Hide widget">
          <EyeOff size={15} />
        </button>
      </div>
    </div>
  );
}

/** The optional widgets, laid out in a responsive grid at the bottom of the page. */
export function WidgetRow() {
  const { enabled, order, wide, move } = useWidgets();
  const editing = useUI((s) => s.editingLayout);
  const openSettings = useUI((s) => s.openSettings);
  const sensors = useSortSensors();
  const active = order.filter((id) => enabled[id]);
  if (active.length === 0 && !editing) return null;

  const grid = 'grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3';

  if (!editing) {
    return (
      <section aria-label="Widgets" className="pb-10">
        <div className={grid}>
          {active.map((id) => {
            const Widget = COMPONENTS[id];
            return (
              <div key={id} data-glide={`widget-${id}`} className={wide.includes(id) ? 'sm:col-span-2' : ''}>
                <Widget />
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  const onDragEnd = ({ active: a, over }: DragEndEvent) => {
    if (over && a.id !== over.id) move(a.id as WidgetId, over.id as WidgetId);
  };

  return (
    <section aria-label="Widgets" className="pb-10">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={active} strategy={rectSortingStrategy}>
          <div className={grid}>
            {active.map((id) => (
              <EditableWidget key={id} id={id} wide={wide.includes(id)} />
            ))}
            <button
              type="button"
              data-glide="widget-add"
              onClick={() => openSettings('widgets')}
              className="flex min-h-44 flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-slate-400/50 text-sm font-medium text-slate-500 transition hover:border-accent hover:text-accent dark:text-slate-400"
            >
              <Plus size={20} /> Add widget
            </button>
          </div>
        </SortableContext>
      </DndContext>
    </section>
  );
}
