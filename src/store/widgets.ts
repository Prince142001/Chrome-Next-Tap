import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { extensionStorage } from '@/lib/storage';
import { WIDGETS, type WidgetId } from '@/data/widgets';

interface WidgetsState {
  enabled: Record<WidgetId, boolean>;
  order: WidgetId[];
  setEnabled: (id: WidgetId, on: boolean) => void;
}

const allOff = Object.fromEntries(WIDGETS.map((w) => [w.id, false])) as Record<WidgetId, boolean>;

export const useWidgets = create<WidgetsState>()(
  persist(
    (set) => ({
      // Minimal by default: every widget starts hidden.
      enabled: allOff,
      order: WIDGETS.map((w) => w.id),
      setEnabled: (id, on) => set((s) => ({ enabled: { ...s.enabled, [id]: on } })),
    }),
    {
      name: 'nextab-widgets',
      version: 1,
      storage: createJSONStorage(() => extensionStorage),
      partialize: ({ enabled, order }) => ({ enabled, order }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<WidgetsState>;
        const order = [...(p.order ?? []), ...current.order].filter((id, i, a) => a.indexOf(id) === i && id in allOff);
        return { ...current, ...p, enabled: { ...current.enabled, ...p.enabled }, order };
      },
    },
  ),
);
