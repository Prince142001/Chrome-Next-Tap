import { isExtension } from './chrome';
import { hostnameOf } from './url';

/**
 * Inside the extension we use Chrome's local favicon cache (the "favicon"
 * permission), so no browsing data leaves the device. During plain-browser
 * development we fall back to a public favicon service.
 */
export function faviconUrl(pageUrl: string, size = 64): string {
  if (isExtension) {
    const url = new URL(chrome.runtime.getURL('/_favicon/'));
    url.searchParams.set('pageUrl', pageUrl);
    url.searchParams.set('size', String(size));
    return url.toString();
  }
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostnameOf(pageUrl))}&sz=${size}`;
}
