<p align="center"><img src="brand/nextab-icon.svg" width="96" alt="NexTab logo"></p>

# NexTab — Your Browser, Your Space

A customizable Chrome new-tab dashboard (Manifest V3, React + TypeScript + Tailwind CSS v4 + Zustand).

Logo files and colours: [brand/](brand/README.md).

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
| `alarms` | Lets the background worker know when a Pomodoro session ends | Install (no warning shown) |
| `bookmarks` (optional) | Import your Chrome bookmarks bar | Only when you click **Import from Chrome** |
| `history` (optional) | *Recently visited* widget | When you turn that widget on (removed when you turn it off) |
| `sessions`, `tabs` (optional) | *Recently closed* widget | When you turn that widget on (removed when you turn it off) |
| `geolocation` (optional) | Weather for your current location | Only when you click **Use my current location** |
| `notifications` (optional) | Desktop alert when a Pomodoro session ends | When you turn that option on in Widgets → Pomodoro |

Weather comes from [Open-Meteo](https://open-meteo.com) (free, no API key); only the chosen coordinates are sent.

All data stays on your device — unless you turn on **Sync with Chrome**, which stores your settings in your own Chrome account's sync storage (no NexTab server involved).

## Roadmap

- [x] **Phase 1 – Core:** new-tab override, clock & greeting, search engine selector, app launcher, shortcuts grid, light/dark/system theme
- [x] **Phase 2 – Customization:** 8 built-in themes + saved custom themes, wallpapers / colors / gradients / uploads / random, accent, fonts, blur & opacity, layouts, clock styles, full settings panel, custom search engines, editable app launcher + pinned-apps dock, shortcut folders, search, pin, A–Z/manual sort, grid/list view, drag & drop, custom icons
- [x] **Phase 3 – Productivity:** optional widget row — weather (current, hourly, 5-day), to-do (priority, due dates), auto-saving notes with pins, Pomodoro, daily quote, recently visited, recently closed tabs/windows; live sync between open tabs
- [x] **Redesign:** living time-of-day aurora, rolling/flip/fade clock, magnifying dock, layout gallery (center, left, compact, split, zen) and motion presets
- [x] **Developer theme:** JetBrains Mono, animated code wallpaper, and a *Developer* interface style — editor status bar (online, open tasks, focus timer, weather, UTC offset, ISO week), file-tab widget headers, shell-prompt search and a blinking cursor
- [x] **Vibe themes:** Hacker (own interface style, live terminal log, hex dump, radar), Studio (animated design canvas), Creator (camera viewfinder with REC timer and audio meters), Neon Arcade (animated grid), Blossom (soft pink)
- [x] **Liquid theme:** a *Liquid* interface style (thick frosted glass with a bright rim, light that glides across cards on hover, a white specular cursor highlight, extra-round corners, springy press on buttons) and an animated wallpaper of glossy colour blobs that merge and split, with glass bubbles rising through them
- [x] **Lo-fi Rain & Cosmos themes, falling Blossom petals:** a rainy window over a blurred city at night (drops on the glass that run down, a warm lamp glow); deep space with parallax stars, a turning planet and shooting stars; Blossom now has cherry petals drifting down. All adapt to light and dark mode
- [x] **Solar System theme:** an animated orrery on a tilted plane — a glowing, breathing Sun and all eight planets on their orbits, passing in front of the Sun and behind it, lit on the side facing it, with Saturn's ring, Earth's Moon and an asteroid belt. Text gets a soft halo so it stays readable when a planet drifts behind it
- [x] **Motion & micro-interactions:** theme and light/dark changes spread out in a circle from where you click, and blocks glide to their new places when the layout changes; wallpapers follow the mouse with depth (the Solar System tilts, petals are blown aside) and play a small themed effect where you click empty space (shooting star, ripples on the rainy glass, a puff of petals, bubbles, camera focus, …); shortcut icons tilt towards the cursor and zoom out as they open; drag & drop lifts and springs into place; ticked-off tasks get a burst and a drawn strike-through; confetti when a focus session ends; *Deleted · Undo* for shortcuts, tasks and notes. Each effect can be switched off under Motion
- [x] **Clock faces:** pick Digital, Analog (smoothly sweeping hands, or ticking with animations off), Word clock (the time spelled out in lit letters, with minute dots) or Day ring (how much of today is left, with the time in the middle); each one adapts to every theme and layout and fits the window height, with a Small / Medium / Large size
- [x] **Phase 4 – Advanced:** on-page layout editor (reorder/hide blocks, drag & widen widgets), profiles (separate data per profile, header switcher), Chrome sync (chunked, last-write-wins, custom icon images and wallpapers stay local), backup/restore to a JSON file, Pomodoro desktop notifications via a background worker
- [x] **Welcome screen:** on a fresh install (or a new, empty profile) an animated setup asks for your name, a theme and a layout and clock, while the page shrinks into a live preview beside it; skip any time, or run it again from Settings → General
- [x] **Command bar (Ctrl/⌘+K):** one box for everything — open shortcuts and apps, switch themes, light/dark, wallpapers, layouts and clock faces, start or pause the Pomodoro, show or hide widgets, jump to any settings page, switch profile or search engine. Type `todo …` or `note …` to add one straight away, type an address to open it or add it as a shortcut, or just search the web. Forgiving matching (`lfr` finds Lo-fi Rain), Recent commands, and `theme ` / `wallpaper ` / `settings ` to list a whole category
- [x] **Idle screen:** leave the page alone for a while (30 seconds to 10 minutes, or off) and everything fades away except a big, soft clock over your wallpaper, in your clock face, with the date and a running Pomodoro; move the mouse or press a key to bring it all back. Preview it from Settings → Clock, or start it from the command bar
- [ ] **Phase 5 – Publishing:** branding, privacy policy, store listing
