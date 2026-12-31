import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { extensionStorage } from '@/lib/storage';
import { newId } from '@/lib/id';

export interface Note {
  id: string;
  text: string;
  pinned: boolean;
  updatedAt: number;
}

interface NotesState {
  notes: Note[];
  add: () => string;
  update: (id: string, text: string) => void;
  togglePin: (id: string) => void;
  remove: (id: string) => void;
  /** Brings a deleted note back (Undo). */
  restore: (note: Note) => void;
}

/** Pinned first, then most recently edited. */
export const sortNotes = (notes: Note[]) =>
  [...notes].sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt);

export const useNotes = create<NotesState>()(
  persist(
    (set) => ({
      notes: [],
      add: () => {
        const id = newId();
        set((s) => ({ notes: [{ id, text: '', pinned: false, updatedAt: Date.now() }, ...s.notes] }));
        return id;
      },
      update: (id, text) =>
        set((s) => ({ notes: s.notes.map((n) => (n.id === id ? { ...n, text, updatedAt: Date.now() } : n)) })),
      togglePin: (id) => set((s) => ({ notes: s.notes.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n)) })),
      remove: (id) => set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),
      restore: (note) => set((s) => (s.notes.some((n) => n.id === note.id) ? s : { notes: [...s.notes, note] })),
    }),
    { name: 'nextab-notes', version: 1, storage: createJSONStorage(() => extensionStorage), partialize: ({ notes }) => ({ notes }) },
  ),
);
