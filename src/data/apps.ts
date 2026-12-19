export interface LauncherApp {
  id: string;
  name: string;
  url: string;
}

/** Default launcher apps. Phase 2 makes this list editable (pin, reorder, custom apps). */
export const DEFAULT_APPS: LauncherApp[] = [
  { id: 'google', name: 'Google', url: 'https://www.google.com' },
  { id: 'gmail', name: 'Gmail', url: 'https://mail.google.com' },
  { id: 'youtube', name: 'YouTube', url: 'https://www.youtube.com' },
  { id: 'drive', name: 'Drive', url: 'https://drive.google.com' },
  { id: 'maps', name: 'Maps', url: 'https://maps.google.com' },
  { id: 'calendar', name: 'Calendar', url: 'https://calendar.google.com' },
  { id: 'photos', name: 'Photos', url: 'https://photos.google.com' },
  { id: 'meet', name: 'Meet', url: 'https://meet.google.com' },
  { id: 'translate', name: 'Translate', url: 'https://translate.google.com' },
  { id: 'news', name: 'News', url: 'https://news.google.com' },
  { id: 'keep', name: 'Keep', url: 'https://keep.google.com' },
  { id: 'docs', name: 'Docs', url: 'https://docs.google.com' },
  { id: 'github', name: 'GitHub', url: 'https://github.com' },
  { id: 'chatgpt', name: 'ChatGPT', url: 'https://chatgpt.com' },
  { id: 'instagram', name: 'Instagram', url: 'https://www.instagram.com' },
  { id: 'whatsapp', name: 'WhatsApp', url: 'https://web.whatsapp.com' },
];
