import { create } from 'zustand';

export type SettingsSection = 'general' | 'appearance' | 'layout' | 'motion' | 'clock' | 'search' | 'shortcuts' | 'apps' | 'widgets' | 'about';

interface UIState {
  settingsOpen: boolean;
  section: SettingsSection;
  openSettings: (section?: SettingsSection) => void;
  closeSettings: () => void;
  setSection: (section: SettingsSection) => void;
}

/** Transient (not persisted) UI state. */
export const useUI = create<UIState>()((set) => ({
  settingsOpen: false,
  section: 'general',
  openSettings: (section) => set((s) => ({ settingsOpen: true, section: section ?? s.section })),
  closeSettings: () => set({ settingsOpen: false }),
  setSection: (section) => set({ section }),
}));
