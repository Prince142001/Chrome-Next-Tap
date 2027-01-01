import { create } from 'zustand';

export type SettingsSection =
  | 'general'
  | 'profiles'
  | 'appearance'
  | 'layout'
  | 'motion'
  | 'clock'
  | 'search'
  | 'shortcuts'
  | 'apps'
  | 'widgets'
  | 'backup'
  | 'about';

interface UIState {
  settingsOpen: boolean;
  section: SettingsSection;
  openSettings: (section?: SettingsSection) => void;
  closeSettings: () => void;
  setSection: (section: SettingsSection) => void;
  /** On-page layout editor. */
  editingLayout: boolean;
  setEditingLayout: (on: boolean) => void;
  /** Welcome screen opened again from Settings (it also shows until `onboarded` is set). */
  welcomeOpen: boolean;
  openWelcome: () => void;
  closeWelcome: () => void;
  /** Ctrl+K command bar, optionally opened with some text already typed. */
  commandOpen: boolean;
  commandQuery: string;
  openCommand: (query?: string) => void;
  closeCommand: () => void;
  /** Idle screen: everything fades away except a big clock, until the mouse moves or a key is pressed. */
  idle: boolean;
  setIdle: (idle: boolean) => void;
}

/** Transient (not persisted) UI state. */
export const useUI = create<UIState>()((set) => ({
  settingsOpen: false,
  section: 'general',
  openSettings: (section) => set((s) => ({ settingsOpen: true, section: section ?? s.section })),
  closeSettings: () => set({ settingsOpen: false }),
  setSection: (section) => set({ section }),
  editingLayout: false,
  setEditingLayout: (editingLayout) => set({ editingLayout, ...(editingLayout ? { settingsOpen: false } : {}) }),
  welcomeOpen: false,
  openWelcome: () => set({ welcomeOpen: true, settingsOpen: false, editingLayout: false }),
  closeWelcome: () => set({ welcomeOpen: false }),
  commandOpen: false,
  commandQuery: '',
  openCommand: (commandQuery = '') => set({ commandOpen: true, commandQuery }),
  closeCommand: () => set({ commandOpen: false }),
  idle: false,
  setIdle: (idle) => set({ idle }),
}));
