import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react';
import { CalendarDays, Check, CheckSquare, Flag, X } from 'lucide-react';
import { burstFrom } from '@/lib/burst';
import { motionAllowed, reorder } from '@/lib/motion';
import { dueLabel } from '@/lib/time';
import { quoted, undoToast } from '@/store/toast';
import { sortTodos, useTodos, type Priority, type Todo } from '@/store/todos';
import { WidgetCard } from './WidgetCard';

const PRIORITY_COLOR: Record<Priority, string> = {
  high: 'text-red-500',
  medium: 'text-amber-500',
  low: 'text-slate-400',
};
const NEXT_PRIORITY: Record<Priority, Priority> = { low: 'medium', medium: 'high', high: 'low' };

/** A task you tick off stays put this long (while its strike-through draws), then glides down. */
const SETTLE_MS = 700;

export function TodoWidget() {
  const { todos, add, toggle, remove, clearDone, update, restore } = useTodos();
  const [text, setText] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [due, setDue] = useState('');
  const listRef = useRef<HTMLUListElement>(null);
  // Tasks just ticked off, still sorted among the open ones for a moment.
  const [settling, setSettling] = useState<string[]>([]);
  const timers = useRef(new Set<number>());
  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const sorted = sortTodos(todos.map((t) => (settling.includes(t.id) ? { ...t, done: false } : t))).map(
    (s) => todos.find((t) => t.id === s.id)!,
  );
  const left = todos.filter((t) => !t.done).length;
  const doneCount = todos.length - left;

  const onToggle = (t: Todo, e: MouseEvent<HTMLButtonElement>) => {
    if (t.done || !motionAllowed()) {
      reorder(() => toggle(t.id), listRef.current);
      return;
    }
    burstFrom(e.currentTarget, { count: 10, distance: [12, 26] });
    toggle(t.id);
    setSettling((ids) => [...ids, t.id]);
    const timer = window.setTimeout(() => {
      timers.current.delete(timer);
      reorder(() => setSettling((ids) => ids.filter((id) => id !== t.id)), listRef.current);
    }, SETTLE_MS);
    timers.current.add(timer);
  };

  const onRemove = (t: Todo) => {
    reorder(() => remove(t.id), listRef.current);
    undoToast(`${quoted(t.text)} deleted`, () => reorder(() => restore([t]), listRef.current));
  };

  const onClearDone = () => {
    const done = todos.filter((t) => t.done);
    clearDone();
    undoToast(`Cleared ${done.length} completed ${done.length === 1 ? 'task' : 'tasks'}`, () => restore(done));
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    add({ text: text.trim(), priority, due: due || null });
    setText('');
    setDue('');
  };

  return (
    <WidgetCard title="To-do" file="todo.md" icon={CheckSquare}>
      <form onSubmit={onSubmit} className="mb-2 flex items-center gap-1 rounded-lg bg-slate-900/5 py-1 pr-1 pl-2.5 dark:bg-white/5">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a task…"
          aria-label="New task"
          maxLength={200}
          className="min-w-0 flex-1 bg-transparent py-1 text-sm outline-none placeholder:text-slate-400"
        />
        <button
          type="button"
          onClick={() => setPriority(NEXT_PRIORITY[priority])}
          aria-label={`Priority: ${priority}`}
          title={`Priority: ${priority} (click to change)`}
          className={`grid size-7 place-items-center rounded-md transition hover:bg-slate-900/5 dark:hover:bg-white/10 ${PRIORITY_COLOR[priority]}`}
        >
          <Flag size={14} fill={priority === 'low' ? 'none' : 'currentColor'} />
        </button>
        <label
          title={due ? `Due ${dueLabel(due).text}` : 'Set a due date'}
          className={`relative grid h-7 cursor-pointer place-items-center rounded-md px-1.5 text-xs transition hover:bg-slate-900/5 dark:hover:bg-white/10 ${due ? 'text-accent' : 'text-slate-400'}`}
        >
          {due ? dueLabel(due).text : <CalendarDays size={14} />}
          <input
            type="date"
            value={due}
            onChange={(e) => setDue(e.target.value)}
            aria-label="Due date"
            className="absolute inset-0 cursor-pointer opacity-0"
            onClick={(e) => (e.currentTarget as HTMLInputElement).showPicker?.()}
          />
        </label>
      </form>

      {todos.length === 0 ? (
        <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">Nothing to do. Enjoy the calm ✨</p>
      ) : (
        <ul ref={listRef} className="-mx-1 min-h-0 flex-1 space-y-0.5 overflow-y-auto">
          {sorted.map((t) => {
            const d = t.due ? dueLabel(t.due) : null;
            return (
              <li key={t.id} data-flip={t.id} className="group flex items-start gap-2 rounded-lg px-1 py-1.5 hover:bg-slate-900/5 dark:hover:bg-white/5">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={t.done}
                  aria-label={t.done ? `Mark “${t.text}” as not done` : `Mark “${t.text}” as done`}
                  onClick={(e) => onToggle(t, e)}
                  className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border transition ${
                    t.done ? 'border-accent bg-accent text-white' : 'border-slate-400 hover:border-accent'
                  } ${settling.includes(t.id) ? 'check-pop' : ''}`}
                >
                  {t.done && <Check size={10} strokeWidth={3} />}
                </button>
                <span className="min-w-0 flex-1">
                  <span className={`block text-sm break-words transition-colors duration-300 ${t.done ? 'text-slate-400' : ''}`}>
                    <span className={`todo-strike ${t.done ? 'is-done' : ''}`}>{t.text}</span>
                  </span>
                  {d && !t.done && (
                    <span className={`text-[11px] ${d.overdue ? 'text-red-500' : d.today ? 'text-accent' : 'text-slate-500 dark:text-slate-400'}`}>
                      {d.overdue ? 'Overdue · ' : ''}
                      {d.text}
                    </span>
                  )}
                </span>
                {!t.done && (
                  <button
                    type="button"
                    onClick={() => update(t.id, { priority: NEXT_PRIORITY[t.priority] })}
                    aria-label={`Priority ${t.priority}`}
                    title={`Priority: ${t.priority}`}
                    className={`mt-0.5 ${PRIORITY_COLOR[t.priority]}`}
                  >
                    <Flag size={12} fill={t.priority === 'low' ? 'none' : 'currentColor'} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onRemove(t)}
                  aria-label={`Delete “${t.text}”`}
                  className="mt-0.5 text-slate-400 opacity-0 transition group-hover:opacity-100 hover:text-red-500 focus-visible:opacity-100"
                >
                  <X size={14} />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {todos.length > 0 && (
        <footer className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>{left === 0 ? 'All done!' : `${left} left`}</span>
          {doneCount > 0 && (
            <button type="button" onClick={onClearDone} className="hover:text-slate-900 dark:hover:text-white">
              Clear completed
            </button>
          )}
        </footer>
      )}
    </WidgetCard>
  );
}
