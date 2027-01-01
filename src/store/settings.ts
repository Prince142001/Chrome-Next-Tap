import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { extensionStorage } from '@/lib/storage';
import { newId } from '@/lib/id';
import { DEFAULT_ENGINE_ID, type SearchEngine } from '@/data/searchEngines';
import { DEFAULT_APPEARANCE, normalizeAppearance, type Appearance, type Layout, type Motion, type Theme, type ThemeMode } from '@/data/themes';

export type { Layout, ThemeMode };
export type ClockStyle = 'classic' | 'thin' | 'bold' | 'mono' | 'outline';
export type ClockFace = 'digital' | 'analog' | 'words' | 'ring';
export type ClockSize = 'small' | 'medium' | 'large';
/** Page blocks the layout editor can reorder or hide. */
export type SectionId = 'clock' | 'search' | 'shortcuts' | 'widgets';
export const DEFAULT_SECTION_ORDER: SectionId[] = ['clock', 'search', 'shortcuts'];

export interface Settings {
  userName: string;
  layout: Layout;
  showDock: boolean;
  clock24h: boolean;
  showSeconds: boolean;
  clockStyle: ClockStyle;
  clockFace: ClockFace;
  clockSize: ClockSize;
  /** Second hand on the analog face (separate from showSeconds, which is for digits). */
  secondHand: boolean;
  showGreeting: boolean;
  showDate: boolean;
  searchEngineId: string;
  customEngines: SearchEngine[];
  searchNewTab: boolean;
  appearance: Appearance;
  savedThemes: Theme[];
  /** Order of clock / search / shortcuts (widgets always sit at the bottom). */
  sectionOrder: SectionId[];
  hiddenSections: SectionId[];
  /** The welcome screen has been finished or skipped. */
  onboarded: boolean;
  /** Seconds without input before the page fades to the idle clock (0 = never). */
  idleAfter: number;
}

interface SettingsState extends Settings {
  update: (patch: Partial<Settings>) => void;
  updateAppearance: (patch: Partial<Appearance>) => void;
  updateMotion: (patch: Partial<Motion>) => void;
  applyTheme: (theme: Theme) => void;
  saveTheme: (name: string) => void;
  deleteTheme: (id: string) => void;
  addEngine: (engine: Omit<SearchEngine, 'id' | 'custom'>) => void;
  removeEngine: (id: string) => void;
  /** Swaps two sections' positions. */
  swapSections: (a: SectionId, b: SectionId) => void;
  toggleSection: (id: SectionId) => void;
  resetSections: () => void;
  reset: () => void;
}

export const DEFAULT_SETTINGS: Settings = {
  userName: '',
  layout: 'center',
  showDock: true,
  clock24h: false,
  showSeconds: false,
  clockStyle: 'classic',
  clockFace: 'digital',
  clockSize: 'medium',
  secondHand: true,
  showGreeting: true,
  showDate: true,
  searchEngineId: DEFAULT_ENGINE_ID,
  customEngines: [],
  searchNewTab: false,
  appearance: DEFAULT_APPEARANCE,
  savedThemes: [],
  sectionOrder: DEFAULT_SECTION_ORDER,
  hiddenSections: [],
  onboarded: false,
  idleAfter: 60,
};

export const useSettings = create<SettingsState>()(
  persist(
    (set, get) => ({
      ...DEFAULT_SETTINGS,
      update: (patch) => set(patch),
      updateAppearance: (patch) => set((s) => ({ appearance: { ...s.appearance, ...patch } })),
      updateMotion: (patch) => set((s) => ({ appearance: { ...s.appearance, motion: { ...s.appearance.motion, ...patch } } })),
      applyTheme: (theme) =>
        set((s) => ({
          // Built-in themes are colour schemes: keep the user's motion settings.
          appearance: theme.builtIn
            ? { ...normalizeAppearance(theme.appearance), motion: s.appearance.motion, animations: s.appearance.animations }
            : // Themes saved before motion existed keep the current motion.
              normalizeAppearance({ ...theme.appearance, motion: theme.appearance.motion ?? s.appearance.motion }),
          ...(theme.layout ? { layout: theme.layout } : {}),
        })),
      saveTheme: (name) =>
        set((s) => ({
          savedThemes: [...s.savedThemes, { id: newId(), name, appearance: { ...s.appearance }, layout: s.layout }],
        })),
      deleteTheme: (id) => set((s) => ({ savedThemes: s.savedThemes.filter((t) => t.id !== id) })),
      addEngine: (engine) =>
        set((s) => {
          const id = `custom-${newId()}`;
          return { customEngines: [...s.customEngines, { ...engine, id, custom: true }], searchEngineId: id };
        }),
      removeEngine: (id) =>
        set((s) => ({
          customEngines: s.customEngines.filter((e) => e.id !== id),
          searchEngineId: s.searchEngineId === id ? DEFAULT_ENGINE_ID : s.searchEngineId,
        })),
      swapSections: (a, b) =>
        set((s) => {
          const order = [...s.sectionOrder];
          const i = order.indexOf(a);
          const j = order.indexOf(b);
          if (i < 0 || j < 0) return s;
          [order[i], order[j]] = [order[j], order[i]];
          return { sectionOrder: order };
        }),
      toggleSection: (id) =>
        set((s) => ({
          hiddenSections: s.hiddenSections.includes(id) ? s.hiddenSections.filter((x) => x !== id) : [...s.hiddenSections, id],
        })),
      resetSections: () => set({ sectionOrder: DEFAULT_SECTION_ORDER, hiddenSections: [] }),
      reset: () => set({ ...DEFAULT_SETTINGS, savedThemes: get().savedThemes, onboarded: get().onboarded }),
    }),
    {
      name: 'nextab-settings',
      version: 2,
      storage: createJSONStorage(() => extensionStorage),
      migrate: (persisted, version) => {
        const old = (persisted ?? {}) as Record<string, unknown>;
        if (version < 2) {
          // v1 kept `theme` at the top level; it now lives in appearance.mode.
          const { theme, ...rest } = old;
          return { ...rest, appearance: { ...DEFAULT_APPEARANCE, mode: (theme as ThemeMode) ?? 'system' } };
        }
        return old;
      },
      // Deep-merge appearance so newly added appearance options get their defaults.
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<Settings>;
        const sectionOrder = [...(p.sectionOrder ?? []), ...DEFAULT_SECTION_ORDER].filter(
          (id, i, a) => a.indexOf(id) === i && DEFAULT_SECTION_ORDER.includes(id),
        );
        return {
          ...current,
          ...p,
          sectionOrder,
          appearance: normalizeAppearance({ ...current.appearance, ...p.appearance }),
          // Nothing saved yet means a fresh install (or a new, empty profile): show the welcome screen.
          // Settings saved before it existed belong to someone already using NexTab.
          onboarded: p.onboarded ?? persisted != null,
        };
      },
    },
  ),
);
