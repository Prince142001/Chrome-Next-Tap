import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { extensionStorage } from '@/lib/storage';
import { newId } from '@/lib/id';

export type Priority = 'low' | 'medium' | 'high';

export interface Todo {
  id: string;
  text: string;
  done: boolean;
  priority: Priority;
  /** YYYY-MM-DD or null. */
  due: string | null;
  createdAt: number;
}

interface TodosState {
  todos: Todo[];
  add: (input: Pick<Todo, 'text' | 'priority' | 'due'>) => void;
  toggle: (id: string) => void;
  update: (id: string, patch: Partial<Pick<Todo, 'text' | 'priority' | 'due'>>) => void;
  remove: (id: string) => void;
  clearDone: () => void;
  /** Brings deleted tasks back (Undo). */
  restore: (todos: Todo[]) => void;
}

const RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

/** Open tasks first, then by priority, due date (soonest first) and age. */
export function sortTodos(todos: Todo[]): Todo[] {
  return [...todos].sort(
    (a, b) =>
      Number(a.done) - Number(b.done) ||
      RANK[a.priority] - RANK[b.priority] ||
      (a.due ?? '9999').localeCompare(b.due ?? '9999') ||
      a.createdAt - b.createdAt,
  );
}

export const useTodos = create<TodosState>()(
  persist(
    (set) => ({
      todos: [],
      add: (input) => set((s) => ({ todos: [...s.todos, { ...input, id: newId(), done: false, createdAt: Date.now() }] })),
      toggle: (id) => set((s) => ({ todos: s.todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) })),
      update: (id, patch) => set((s) => ({ todos: s.todos.map((t) => (t.id === id ? { ...t, ...patch } : t)) })),
      remove: (id) => set((s) => ({ todos: s.todos.filter((t) => t.id !== id) })),
      clearDone: () => set((s) => ({ todos: s.todos.filter((t) => !t.done) })),
      restore: (todos) =>
        set((s) => {
          const have = new Set(s.todos.map((t) => t.id));
          return { todos: [...s.todos, ...todos.filter((t) => !have.has(t.id))] };
        }),
    }),
    { name: 'nextab-todos', version: 1, storage: createJSONStorage(() => extensionStorage), partialize: ({ todos }) => ({ todos }) },
  ),
);
