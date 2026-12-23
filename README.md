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
| `history` (optional) | *Recently visited* widget | When you turn that widget on (removed when you turn it off) |
| `sessions`, `tabs` (optional) | *Recently closed* widget | When you turn that widget on (removed when you turn it off) |
| `geolocation` (optional) | Weather for your current location | Only when you click **Use my current location** |

Weather comes from [Open-Meteo](https://open-meteo.com) (free, no API key); only the chosen coordinates are sent.

All data stays on your device.

## Roadmap

- [x] **Phase 1 – Core:** new-tab override, clock & greeting, search engine selector, app launcher, shortcuts grid, light/dark/system theme
- [x] **Phase 2 – Customization:** 8 built-in themes + saved custom themes, wallpapers / colors / gradients / uploads / random, accent, fonts, blur & opacity, layouts, clock styles, full settings panel, custom search engines, editable app launcher + pinned-apps dock, shortcut folders, search, pin, A–Z/manual sort, grid/list view, drag & drop, custom icons
- [x] **Phase 3 – Productivity:** optional widget row — weather (current, hourly, 5-day), to-do (priority, due dates), auto-saving notes with pins, Pomodoro, daily quote, recently visited, recently closed tabs/windows; live sync between open tabs
- [x] **Redesign:** living time-of-day aurora, rolling/flip/fade clock, magnifying dock, layout gallery (center, left, compact, split, zen) and motion presets
- [x] **Developer theme:** JetBrains Mono, animated code wallpaper, and a *Developer* interface style — editor status bar (online, open tasks, focus timer, weather, UTC offset, ISO week), file-tab widget headers, shell-prompt search and a blinking cursor
- [x] **Vibe themes:** Hacker (own interface style, live terminal log, hex dump, radar), Studio (animated design canvas), Creator (camera viewfinder with REC timer and audio meters), Neon Arcade (animated grid), Blossom (soft pink)
- [ ] **Phase 4 – Advanced:** layout editor, profiles, sync, backup/restore
- [ ] **Phase 5 – Publishing:** branding, privacy policy, store listing
