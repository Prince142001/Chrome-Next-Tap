import { isExtension } from './chrome';

type Permission = chrome.runtime.ManifestPermissions;

export const hasPermissions = (permissions: string[]): Promise<boolean> =>
  isExtension ? chrome.permissions.contains({ permissions: permissions as Permission[] }) : Promise.resolve(false);

/** Must be called from a click handler (Chrome requires a user gesture). */
export const requestPermissions = (permissions: string[]): Promise<boolean> =>
  isExtension ? chrome.permissions.request({ permissions: permissions as Permission[] }) : Promise.resolve(false);

export const removePermissions = (permissions: string[]): Promise<boolean> =>
  isExtension ? chrome.permissions.remove({ permissions: permissions as Permission[] }).catch(() => false) : Promise.resolve(false);
