/** Apple keyboards say ⌘ where everyone else says Ctrl. */
export const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent);

/** Label of the key held for shortcuts like Ctrl+K. */
export const MOD_KEY = isMac ? '⌘' : 'Ctrl';
