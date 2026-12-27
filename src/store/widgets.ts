import { create } from 'zustand';
import { arrayMove } from '@dnd-kit/sortable';
import { createJSONStorage, persist } from 'zustand/middleware';
import { extensionStorage } from '@/lib/storage';
import { WIDGETS, type WidgetId } from '@/data/widgets';

interface WidgetsState {
  enabled: Record<WidgetId, boolean>;
  order: WidgetId[];
  /** Widgets stretched across two columns. */
  wide: WidgetId[];
  setEnabled: (id: WidgetId, on: boolean) => void;
  move: (from: WidgetId, to: WidgetId) => void;
  toggleWide: (id: WidgetId) => void;
}

const allOff = Object.fromEntries(WIDGETS.map((w) => [w.id, false])) as Record<WidgetId, boolean>;

export const useWidgets = create<WidgetsState>()(
  persist(
    (set) => ({
      // Minimal by default: every widget starts hidden.
      enabled: allOff,
      order: WIDGETS.map((w) => w.id),
      wide: [],
      setEnabled: (id, on) => set((s) => ({ enabled: { ...s.enabled, [id]: on } })),
      move: (from, to) => set((s) => ({ order: arrayMove(s.order, s.order.indexOf(from), s.order.indexOf(to)) })),
      toggleWide: (id) => set((s) => ({ wide: s.wide.includes(id) ? s.wide.filter((x) => x !== id) : [...s.wide, id] })),
    }),
    {
      name: 'nextab-widgets',
      version: 1,
      storage: createJSONStorage(() => extensionStorage),
      partialize: ({ enabled, order, wide }) => ({ enabled, order, wide }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<WidgetsState>;
        const order = [...(p.order ?? []), ...current.order].filter((id, i, a) => a.indexOf(id) === i && id in allOff);
        return { ...current, ...p, enabled: { ...current.enabled, ...p.enabled }, order };
      },
    },
  ),
);
