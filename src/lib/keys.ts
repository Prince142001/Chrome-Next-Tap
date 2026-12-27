/** Saved stores that belong to a profile (everything except device-level state). */
export const PROFILE_DATA_KEYS = [
  'nextab-settings',
  'nextab-bookmarks',
  'nextab-apps',
  'nextab-widgets',
  'nextab-todos',
  'nextab-notes',
  'nextab-pomodoro',
  'nextab-weather',
  'nextab-recent',
] as const;

/** Small stores that follow you to other computers with Chrome sync (notes, timer and caches stay local). */
export const SYNCED_KEYS = ['nextab-settings', 'nextab-bookmarks', 'nextab-apps', 'nextab-widgets', 'nextab-todos'] as const;

/** Device-level registry of profiles (not part of any profile). */
export const PROFILES_KEY = 'nextab-profiles';

/** Where an inactive profile's data is parked while another profile is in use. */
export const profileSnapshotKey = (id: string) => `nextab-profile:${id}`;
