import { create } from 'zustand';

/** A short message in the bottom-left corner, optionally with one action (e.g. "Undo"). */
export interface Toast {
  id: number;
  message: string;
  action?: { label: string; run: () => void };
  /** How long it stays, in ms (the timer pauses while you hover it). */
  duration: number;
}

interface ToastState {
  toasts: Toast[];
  show: (toast: Omit<Toast, 'id' | 'duration'> & { duration?: number }) => number;
  dismiss: (id: number) => void;
}

/** At most this many at once; older ones make room. */
const MAX_TOASTS = 3;
let nextId = 1;

export const useToasts = create<ToastState>()((set) => ({
  toasts: [],
  show: (toast) => {
    const id = nextId++;
    set((s) => ({ toasts: [...s.toasts, { duration: 5000, ...toast, id }].slice(-MAX_TOASTS) }));
    return id;
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

/** Shortens a name for a message: “A very long title…”. */
export const quoted = (text: string, max = 28) => {
  const t = text.trim().replace(/\s+/g, ' ');
  return `“${t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t}”`;
};

/** "<message> · Undo" for something that was just deleted. */
export const undoToast = (message: string, undo: () => void) => useToasts.getState().show({ message, action: { label: 'Undo', run: undo } });
