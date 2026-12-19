# NexTab — Your Browser, Your Space

A customizable Chrome new-tab dashboard (Manifest V3, React + TypeScript + Tailwind CSS v4 + Zustand).

## Develop

```bash
npm install
npm run dev      # open http://localhost:5173 in a normal tab (uses localStorage instead of chrome.storage)
npm run build    # type-check + production build into dist/
npm run icons    # regenerate public/icons/*.png
```

## Load in Chrome

1. `npm run build`
2. Open `chrome://extensions`, enable **Developer mode**
3. **Load unpacked** → select the `dist/` folder
4. Open a new tab. After code changes, rebuild and click the reload ↻ icon on the extension card.

## Permissions

| Permission | Why | When |
|---|---|---|
| `storage` | Save settings and shortcuts locally | Install |
| `unlimitedStorage` | Room for custom icons and uploaded wallpapers (kept on-device) | Install |
| `favicon` | Show site icons from Chrome's local cache (no external requests) | Install |
| `bookmarks` (optional) | Import your Chrome bookmarks bar | Only when you click **Import from Chrome** |

All data stays on your device.

## Roadmap

- [x] **Phase 1 – Core:** new-tab override, clock & greeting, search engine selector, app launcher, shortcuts grid, light/dark/system theme
- [x] **Phase 2 – Customization:** 8 built-in themes + saved custom themes, wallpapers / colors / gradients / uploads / random, accent, fonts, blur & opacity, layouts, clock styles, full settings panel, custom search engines, editable app launcher + pinned-apps dock, shortcut folders, search, pin, A–Z/manual sort, grid/list view, drag & drop, custom icons
- [ ] **Phase 3 – Productivity:** to-do, notes, weather, recent history, recently closed tabs, Pomodoro
- [ ] **Phase 4 – Advanced:** layout editor, profiles, sync, backup/restore
- [ ] **Phase 5 – Publishing:** branding, privacy policy, store listing
