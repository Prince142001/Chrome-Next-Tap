import { isExtension } from './chrome';
import type { BookmarkInput } from '@/store/bookmarks';

/**
 * Asks for the optional "bookmarks" permission (must run from a click handler)
 * and returns the user's Bookmarks-bar links, flattened. Returns null if denied.
 */
export async function readChromeBookmarks(): Promise<BookmarkInput[] | null> {
  if (!isExtension) throw new Error('Importing works only when NexTab is loaded as an extension.');
  const granted = await chrome.permissions.request({ permissions: ['bookmarks'] });
  if (!granted) return null;

  const [root] = await chrome.bookmarks.getTree();
  const bookmarksBar = root.children?.[0];
  const out: BookmarkInput[] = [];
  const walk = (node: chrome.bookmarks.BookmarkTreeNode) => {
    if (node.url && /^https?:/.test(node.url)) out.push({ title: node.title || node.url, url: node.url });
    node.children?.forEach(walk);
  };
  walk(bookmarksBar?.children?.length ? bookmarksBar : root);
  return out;
}
