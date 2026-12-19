/** True when running as a loaded extension (false in `npm run dev` in a normal tab). */
export const isExtension = typeof chrome !== 'undefined' && !!chrome.runtime?.id;
