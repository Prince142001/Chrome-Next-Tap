import type { ReactNode } from 'react';
import {
  ALargeSmall,
  CalendarDays,
  Clock,
  Hand,
  LayoutTemplate,
  ListTodo,
  Monitor,
  MonitorPause,
  Moon,
  PanelBottom,
  Pause,
  PencilRuler,
  Play,
  Plus,
  RotateCcw,
  Search,
  Shuffle,
  SkipForward,
  Sparkles,
  StickyNote,
  Sun,
  Timer,
  WandSparkles,
  type LucideIcon,
} from 'lucide-react';
import { LAYOUTS } from '@/components/Settings/sections/LayoutSection';
import { previewCss } from '@/components/Settings/sections/AppearanceSection';
import { SECTIONS } from '@/components/Settings/SettingsPanel';
import { Favicon } from '@/components/ui/Favicon';
import { SiteIcon } from '@/components/ui/SiteIcon';
import { allEngines, buildSearchUrl, getEngine } from '@/data/searchEngines';
import { BUILT_IN_THEMES, MOTION_PRESETS, matchesTheme, sameMotion, type Appearance, type Theme, type ThemeMode } from '@/data/themes';
import { WALLPAPERS } from '@/data/wallpapers';
import { WIDGETS, type WidgetId, type WidgetMeta } from '@/data/widgets';
import { useImageUrl } from '@/hooks/useImageUrl';
import { glide, reveal } from '@/lib/motion';
import { removePermissions, requestPermissions } from '@/lib/permissions';
import { switchProfile } from '@/lib/profiles';
import { formatDuration } from '@/lib/time';
import { hostnameOf, looksLikeUrl, normalizeUrl, titleFromUrl } from '@/lib/url';
import type { App } from '@/store/apps';
import { useBookmarks, type Bookmark, type Folder } from '@/store/bookmarks';
import { useNotes } from '@/store/notes';
import { durationMs, usePomodoro, type PomodoroPhase } from '@/store/pomodoro';
import type { Profile } from '@/store/profiles';
import { useSettings, type ClockFace, type ClockSize } from '@/store/settings';
import { quoted, undoToast, useToasts } from '@/store/toast';
import { useTodos } from '@/store/todos';
import { useUI, type SettingsSection } from '@/store/ui';
import { useWidgets } from '@/store/widgets';

export type GroupId =
  | 'quick'
  | 'recent'
  | 'suggested'
  | 'shortcuts'
  | 'apps'
  | 'timer'
  | 'widgets'
  | 'themes'
  | 'layout'
  | 'clock'
  | 'wallpapers'
  | 'motion'
  | 'actions'
  | 'settings'
  | 'profiles'
  | 'engines'
  | 'web';

export interface RunContext {
  /** Ctrl/⌘ was held (or it was a middle click): pages open in a new tab. */
  newTab: boolean;
  openAddShortcut: () => void;
}

export interface Command {
  /** Stable id, remembered in Recent. */
  id: string;
  group: GroupId;
  title: string;
  subtitle?: string;
  /** Extra words it can be found by. */
  keywords?: string;
  icon: ReactNode;
  /** Small label on the right, e.g. "Current". */
  badge?: string;
  /** Opens a page, so Ctrl/⌘+Enter means "in a new tab". */
  link?: boolean;
  /** Types this into the box instead of running, to browse a category ("theme "). */
  fill?: string;
  /** Made from what you typed: not kept in Recent. */
  transient?: boolean;
  /** Shown first and alone (to-do / note mode). */
  exclusive?: boolean;
  disabled?: boolean;
  /** Nudges the ranking between equally good matches. */
  boost?: number;
  run?: (ctx: RunContext) => void;
}

export interface GroupMeta {
  id: GroupId;
  label: string;
  /** Typing one of these and a space lists the whole group ("theme "). */
  aliases?: string[];
  /** Results shown before "Show all". */
  cap: number;
  /** For "Show all 20 themes". */
  noun?: string;
}

/** In display order (used to break ties between equally good groups). */
export const GROUPS: GroupMeta[] = [
  { id: 'quick', label: 'Quick actions', cap: 3 },
  { id: 'recent', label: 'Recent', cap: 5 },
  { id: 'suggested', label: 'Suggestions', cap: 8 },
  { id: 'shortcuts', label: 'Shortcuts', aliases: ['shortcut', 'shortcuts', 'bookmark', 'bookmarks', 'site', 'sites'], cap: 6, noun: 'shortcuts' },
  { id: 'apps', label: 'Apps', aliases: ['app', 'apps'], cap: 5, noun: 'apps' },
  { id: 'timer', label: 'Pomodoro', aliases: ['timer', 'pomodoro'], cap: 4, noun: 'timer actions' },
  { id: 'widgets', label: 'Widgets', aliases: ['widget', 'widgets'], cap: 4, noun: 'widgets' },
  { id: 'themes', label: 'Themes', aliases: ['theme', 'themes'], cap: 6, noun: 'themes' },
  { id: 'layout', label: 'Layout', aliases: ['layout', 'layouts'], cap: 5, noun: 'layouts' },
  { id: 'clock', label: 'Clock', aliases: ['clock'], cap: 5, noun: 'clock options' },
  { id: 'wallpapers', label: 'Wallpapers', aliases: ['wallpaper', 'wallpapers', 'background', 'backgrounds'], cap: 5, noun: 'wallpapers' },
  { id: 'motion', label: 'Motion', aliases: ['motion', 'animation', 'animations'], cap: 4, noun: 'motion options' },
  { id: 'actions', label: 'Actions', cap: 5 },
  { id: 'settings', label: 'Settings', aliases: ['settings', 'setting'], cap: 4, noun: 'settings pages' },
  { id: 'profiles', label: 'Profiles', aliases: ['profile', 'profiles'], cap: 4, noun: 'profiles' },
  { id: 'engines', label: 'Search engine', aliases: ['engine', 'engines'], cap: 3, noun: 'search engines' },
  { id: 'web', label: 'Search the web', cap: 2 },
];

/** Shown when the box is empty (after Recent), if they exist. */
export const SUGGESTED = ['browse:themes', 'timer:main', 'fill:todo', 'browse:layout', 'browse:wallpapers', 'action:add-shortcut', 'browse:settings'];

/** Everything the command list is built from. */
export interface Sources {
  settings: ReturnType<typeof useSettings.getState>;
  bookmarks: Bookmark[];
  folders: Folder[];
  apps: App[];
  widgets: Record<WidgetId, boolean>;
  pomodoro: ReturnType<typeof usePomodoro.getState>;
  profiles: Profile[];
  activeProfileId: string;
}

/* ------------------------------------------------------------------ helpers */

const icon = (Icon: LucideIcon) => <Icon size={16} />;

const openUrl = (url: string, newTab: boolean) => {
  if (newTab) window.open(url, '_blank', 'noopener');
  else window.location.assign(url);
};

const say = (message: string, action?: { label: string; run: () => void }) => useToasts.getState().show({ message, action });

function showWidget(id: WidgetId) {
  const w = useWidgets.getState();
  if (!w.enabled[id]) glide(() => w.setEnabled(id, true));
}

/** Same as the switch in Settings → Widgets, permissions included (we still have the key press's user gesture). */
function setWidget(meta: WidgetMeta, on: boolean) {
  glide(() => useWidgets.getState().setEnabled(meta.id, on));
  if (!meta.permissions) return;
  if (on) void requestPermissions(meta.permissions);
  else void removePermissions(meta.permissions);
}

/** A confirmation, with a "Show" button when the widget it went into is hidden. */
function savedTo(widget: WidgetId, message: string) {
  const hidden = !useWidgets.getState().enabled[widget];
  say(message, hidden ? { label: 'Show', run: () => showWidget(widget) } : undefined);
}

/** Small preview of a theme: its wallpaper with an accent dot. */
function ThemeSwatch({ appearance }: { appearance: Appearance }) {
  const bg = appearance.background;
  const image = useImageUrl(bg.type === 'image' ? bg.imageId : undefined);
  const css = bg.type === 'image' ? ((image ?? bg.url) ? `center / cover url("${image ?? bg.url}")` : previewCss(bg)) : previewCss(bg);
  return (
    <span className="relative block size-full" style={{ background: css }}>
      <span className="absolute right-1 bottom-1 size-2.5 rounded-full ring-2 ring-white/70" style={{ backgroundColor: appearance.accent }} />
    </span>
  );
}

const CssSwatch = ({ css }: { css: string }) => <span className="block size-full" style={{ background: css }} />;

const PHASE_LABEL: Record<PomodoroPhase, string> = { work: 'Focus', short: 'Short break', long: 'Long break' };
const FACES: { id: ClockFace; title: string }[] = [
  { id: 'digital', title: 'Digital clock' },
  { id: 'analog', title: 'Analog clock' },
  { id: 'words', title: 'Word clock' },
  { id: 'ring', title: 'Day ring clock' },
];
const SIZES: ClockSize[] = ['small', 'medium', 'large'];
const MODES: { id: ThemeMode; title: string; subtitle: string; Icon: LucideIcon }[] = [
  { id: 'light', title: 'Light mode', subtitle: 'Keep your theme, just lighter', Icon: Sun },
  { id: 'dark', title: 'Dark mode', subtitle: 'Keep your theme, just darker', Icon: Moon },
  { id: 'system', title: 'Match system light/dark', subtitle: 'Follow your computer’s setting', Icon: Monitor },
];
const SECTION_KEYWORDS: Record<SettingsSection, string> = {
  general: 'name greeting welcome setup reset preferences',
  profiles: 'profile work personal switch account',
  appearance: 'theme colours colors wallpaper background accent font blur glass dark light',
  layout: 'layout dock arrange sections blocks hide',
  motion: 'animations motion effects parallax reduce still',
  clock: 'clock time 24 hour seconds face analog digital word ring date greeting idle screensaver',
  search: 'search engine google bing duckduckgo custom',
  shortcuts: 'shortcuts bookmarks import folders sites',
  apps: 'apps launcher dock pin',
  widgets: 'widgets weather todo notes pomodoro quote',
  backup: 'sync backup export import restore chrome account',
  about: 'about version help privacy',
};

/* ----------------------------------------------------------------- commands */

/** Every command for the current state of the page. */
export function buildCommands(s: Sources): Command[] {
  const st = s.settings;
  const { appearance, layout } = st;
  const out: Command[] = [];
  const add = (c: Command) => out.push(c);

  // Shortcuts open like their tiles (this tab); apps like the launcher (a new tab).
  const folderName = new Map(s.folders.map((f) => [f.id, f.name]));
  for (const b of s.bookmarks) {
    const folder = b.folderId ? folderName.get(b.folderId) : undefined;
    add({
      id: `bookmark:${b.id}`,
      group: 'shortcuts',
      title: b.title,
      subtitle: folder ? `${hostnameOf(b.url)} · ${folder}` : hostnameOf(b.url),
      keywords: `${hostnameOf(b.url)} ${folder ?? ''} shortcut`,
      icon: <SiteIcon url={b.url} icon={b.icon} size={18} />,
      link: true,
      run: ({ newTab }) => openUrl(b.url, newTab),
    });
  }
  for (const a of s.apps.filter((x) => x.visible || x.pinned)) {
    add({
      id: `app:${a.id}`,
      group: 'apps',
      title: a.name,
      subtitle: hostnameOf(a.url),
      keywords: `${hostnameOf(a.url)} app`,
      icon: <SiteIcon url={a.url} icon={a.icon} size={18} />,
      link: true,
      run: () => openUrl(a.url, true),
    });
  }

  // Pomodoro. Starting also shows the widget: it's what rings and moves on when the time is up.
  const p = s.pomodoro;
  const label = PHASE_LABEL[p.phase];
  const full = durationMs(p, p.phase);
  const left = p.running && p.endsAt ? Math.max(0, p.endsAt - Date.now()) : p.remainingMs;
  const timerKw = 'pomodoro timer focus break work session countdown';
  const start = () => {
    showWidget('pomodoro');
    const t = usePomodoro.getState();
    t.start();
    say(`${PHASE_LABEL[t.phase]} timer started · ${formatDuration(t.remainingMs)}`);
  };
  if (p.running) {
    add({ id: 'timer:main', group: 'timer', title: 'Pause timer', subtitle: `${label} · ${formatDuration(left)} left`, keywords: `${timerKw} stop`, icon: icon(Pause), run: () => usePomodoro.getState().pause() });
  } else if (left < full) {
    add({ id: 'timer:main', group: 'timer', title: 'Resume timer', subtitle: `${label} · ${formatDuration(left)} left`, keywords: `${timerKw} continue start`, icon: icon(Play), run: start });
  } else {
    add({
      id: 'timer:main',
      group: 'timer',
      title: p.phase === 'work' ? 'Start focus timer' : `Start ${label.toLowerCase()}`,
      subtitle: `Pomodoro · ${formatDuration(full)}`,
      keywords: `${timerKw} start`,
      icon: icon(Play),
      run: start,
    });
  }
  for (const phase of ['work', 'short', 'long'] as PomodoroPhase[]) {
    if (phase === p.phase) continue;
    add({
      id: `timer:${phase}`,
      group: 'timer',
      title: phase === 'work' ? 'Start focus timer' : `Start a ${PHASE_LABEL[phase].toLowerCase()}`,
      subtitle: `Pomodoro · ${formatDuration(durationMs(p, phase))}`,
      keywords: `${timerKw} start`,
      icon: icon(Timer),
      run: () => {
        usePomodoro.getState().setPhase(phase);
        start();
      },
    });
  }
  if (p.running || left < full) {
    add({ id: 'timer:reset', group: 'timer', title: 'Reset timer', subtitle: `Back to ${formatDuration(full)}`, keywords: `${timerKw} restart`, icon: icon(RotateCcw), run: () => usePomodoro.getState().reset() });
    const next = p.phase !== 'work' ? 'focus' : (p.completed + 1) % p.longEvery === 0 ? 'long break' : 'short break';
    add({ id: 'timer:skip', group: 'timer', title: `Skip to ${next}`, subtitle: 'Pomodoro', keywords: `${timerKw} next`, icon: icon(SkipForward), run: () => usePomodoro.getState().advance() });
  }

  for (const w of WIDGETS) {
    const on = s.widgets[w.id];
    add({
      id: `widget:${w.id}`,
      group: 'widgets',
      title: `${on ? 'Hide' : 'Show'} ${w.name}`,
      subtitle: on ? 'Widget · showing' : w.description,
      keywords: `widget ${w.id} ${on ? 'hide remove off disable' : 'show add on enable'}`,
      icon: icon(w.icon),
      run: () => setWidget(w, !on),
    });
  }

  // Themes spread out in a circle, like picking them in Settings. Light/dark alone ranks above the
  // full "Light"/"Dark" themes, which also reset the wallpaper.
  for (const m of MODES) {
    add({
      id: `mode:${m.id}`,
      group: 'themes',
      title: m.title,
      subtitle: m.subtitle,
      keywords: 'theme mode appearance toggle',
      icon: icon(m.Icon),
      badge: appearance.mode === m.id ? 'Current' : undefined,
      boost: 12,
      run: () => reveal(() => useSettings.getState().updateAppearance({ mode: m.id })),
    });
  }
  const themeCommand = (t: Theme, saved: boolean): Command => ({
    id: saved ? `theme:saved:${t.id}` : `theme:${t.id}`,
    group: 'themes',
    title: t.name,
    subtitle: saved ? 'Your theme' : (t.tagline ?? 'Theme'),
    keywords: `theme look ${t.appearance.mode}${saved ? ' saved mine custom' : ''}`,
    icon: <ThemeSwatch appearance={t.appearance} />,
    badge: matchesTheme(t, appearance, layout) ? 'Current' : undefined,
    run: () => reveal(() => useSettings.getState().applyTheme(t)),
  });
  for (const t of BUILT_IN_THEMES) add(themeCommand(t, false));
  for (const t of st.savedThemes) add(themeCommand(t, true));

  for (const l of LAYOUTS) {
    add({
      id: `layout:${l.value}`,
      group: 'layout',
      title: `${l.label} layout`,
      subtitle: l.hint,
      keywords: 'layout arrange page',
      icon: icon(LayoutTemplate),
      badge: layout === l.value ? 'Current' : undefined,
      run: () => glide(() => useSettings.getState().update({ layout: l.value })),
    });
  }

  const setClock = (patch: Parameters<typeof st.update>[0]) => () => glide(() => useSettings.getState().update(patch));
  for (const f of FACES) {
    add({ id: `face:${f.id}`, group: 'clock', title: f.title, subtitle: 'Clock face', keywords: 'clock face style', icon: icon(Clock), badge: st.clockFace === f.id ? 'Current' : undefined, run: setClock({ clockFace: f.id }) });
  }
  for (const size of SIZES) {
    add({
      id: `clock-size:${size}`,
      group: 'clock',
      title: `${size[0].toUpperCase()}${size.slice(1)} clock`,
      subtitle: 'Clock size',
      keywords: 'clock size bigger smaller',
      icon: icon(ALargeSmall),
      badge: st.clockSize === size ? 'Current' : undefined,
      run: setClock({ clockSize: size }),
    });
  }
  add({ id: 'clock:24h', group: 'clock', title: st.clock24h ? 'Use 12-hour time' : 'Use 24-hour time', subtitle: 'Clock', keywords: 'clock 24 hour 12 hour am pm time format', icon: icon(Clock), run: setClock({ clock24h: !st.clock24h }) });
  if (st.clockFace === 'analog') {
    add({ id: 'clock:seconds', group: 'clock', title: st.secondHand ? 'Hide second hand' : 'Show second hand', subtitle: 'Clock', keywords: 'clock seconds', icon: icon(Clock), run: setClock({ secondHand: !st.secondHand }) });
  } else if (st.clockFace !== 'words') {
    add({ id: 'clock:seconds', group: 'clock', title: st.showSeconds ? 'Hide seconds' : 'Show seconds', subtitle: 'Clock', keywords: 'clock seconds', icon: icon(Clock), run: setClock({ showSeconds: !st.showSeconds }) });
  }
  add({ id: 'clock:greeting', group: 'clock', title: st.showGreeting ? 'Hide greeting' : 'Show greeting', subtitle: 'Clock', keywords: 'clock greeting good morning name hello', icon: icon(Hand), run: setClock({ showGreeting: !st.showGreeting }) });
  add({
    id: 'clock:idle',
    group: 'clock',
    title: st.idleAfter ? 'Turn off the idle screen' : 'Turn on the idle screen',
    subtitle: st.idleAfter ? 'The big clock when you leave the page alone' : 'A big clock after a minute without input',
    keywords: 'idle screen saver screensaver away afk fade clock',
    icon: icon(MonitorPause),
    run: () => useSettings.getState().update({ idleAfter: st.idleAfter ? 0 : 60 }),
  });
  add({ id: 'clock:date', group: 'clock', title: st.showDate ? 'Hide date' : 'Show date', subtitle: 'Clock', keywords: 'clock date day today', icon: icon(CalendarDays), run: setClock({ showDate: !st.showDate }) });

  const bg = appearance.background;
  for (const w of WALLPAPERS) {
    add({
      id: `wallpaper:${w.id}`,
      group: 'wallpapers',
      title: w.name,
      subtitle: w.animated ? 'Animated wallpaper' : 'Wallpaper',
      keywords: `wallpaper background ${w.tone}`,
      icon: <CssSwatch css={w.css} />,
      badge: !appearance.randomWallpaper && bg.type === 'preset' && bg.id === w.id ? 'Current' : undefined,
      // Same as Settings: static wallpapers bring the light/dark mode that keeps text readable.
      run: () =>
        reveal(() =>
          useSettings.getState().updateAppearance({ background: { type: 'preset', id: w.id }, randomWallpaper: false, ...(w.animated ? {} : { mode: w.tone }) }),
        ),
    });
  }
  add({
    id: 'wallpaper:random',
    group: 'wallpapers',
    title: appearance.randomWallpaper ? 'Turn off random wallpaper' : 'Turn on random wallpaper',
    subtitle: 'A different wallpaper on every new tab',
    keywords: 'wallpaper background random shuffle',
    icon: icon(Shuffle),
    run: () => reveal(() => useSettings.getState().updateAppearance({ randomWallpaper: !appearance.randomWallpaper })),
  });

  for (const m of MOTION_PRESETS) {
    add({
      id: `motion:${m.id}`,
      group: 'motion',
      title: `${m.name} motion`,
      subtitle: m.description,
      keywords: 'motion animation preset effects',
      icon: icon(Sparkles),
      badge: appearance.animations && sameMotion(m.motion, appearance.motion) ? 'Current' : undefined,
      run: () => useSettings.getState().updateMotion(m.motion),
    });
  }
  add({
    id: 'motion:animations',
    group: 'motion',
    title: appearance.animations ? 'Turn off animations' : 'Turn on animations',
    subtitle: appearance.animations ? 'Everything stays still' : 'Bring back motion and effects',
    keywords: 'motion animations effects reduce still disable enable',
    icon: icon(Sparkles),
    run: () => useSettings.getState().updateAppearance({ animations: !appearance.animations }),
  });

  const ui = useUI.getState;
  add({ id: 'action:edit-layout', group: 'actions', title: 'Edit layout', subtitle: 'Move and hide blocks on the page', keywords: 'layout edit arrange move hide blocks sections', icon: icon(PencilRuler), run: () => glide(() => ui().setEditingLayout(true)) });
  add({ id: 'action:add-shortcut', group: 'actions', title: 'Add a shortcut', subtitle: 'Put a site on your new tab', keywords: 'shortcut bookmark add new site', icon: icon(Plus), run: ({ openAddShortcut }) => openAddShortcut() });
  add({ id: 'fill:todo', group: 'actions', title: 'Add a to-do…', subtitle: 'Type “todo” and the task', keywords: 'todo task add new list', icon: icon(ListTodo), fill: 'todo ' });
  add({ id: 'fill:note', group: 'actions', title: 'New note…', subtitle: 'Type “note” and the text', keywords: 'note notes add new write', icon: icon(StickyNote), fill: 'note ' });
  add({
    id: 'action:dock',
    group: 'actions',
    title: st.showDock ? 'Hide the dock' : 'Show the dock',
    subtitle: 'Pinned apps at the bottom',
    keywords: 'dock apps bottom bar pinned',
    icon: icon(PanelBottom),
    run: () => useSettings.getState().update({ showDock: !st.showDock }),
  });
  add({ id: 'action:idle', group: 'actions', title: 'Idle screen now', subtitle: 'Fade to a big clock until you move the mouse', keywords: 'idle screen saver screensaver away afk fade clock', icon: icon(MonitorPause), run: () => ui().setIdle(true) });
  add({ id: 'action:welcome', group: 'actions', title: 'Run setup again', subtitle: 'The welcome screen', keywords: 'welcome setup onboarding tour start', icon: icon(WandSparkles), run: () => ui().openWelcome() });

  // Category openers for the empty box.
  const browse = (group: GroupId, title: string, fill: string, Icon: LucideIcon) =>
    add({ id: `browse:${group}`, group: 'actions', title, subtitle: `Type “${fill.trim()}” to see them all`, keywords: 'browse change', icon: icon(Icon), fill, boost: -30 });
  browse('themes', 'Change theme…', 'theme ', Sparkles);
  browse('layout', 'Change layout…', 'layout ', LayoutTemplate);
  browse('wallpapers', 'Change wallpaper…', 'wallpaper ', Shuffle);
  browse('settings', 'Open settings…', 'settings ', PencilRuler);

  for (const sec of SECTIONS) {
    add({
      id: `settings:${sec.id}`,
      group: 'settings',
      title: sec.id === 'about' ? 'About NexTab' : `${sec.label} settings`,
      subtitle: 'Settings',
      keywords: `settings preferences ${SECTION_KEYWORDS[sec.id]}`,
      icon: icon(sec.icon),
      // A way in, not the thing itself: below a matching command when they tie.
      boost: -5,
      run: () => ui().openSettings(sec.id),
    });
  }

  if (s.profiles.length > 1) {
    for (const pr of s.profiles) {
      if (pr.id === s.activeProfileId) continue;
      add({
        id: `profile:${pr.id}`,
        group: 'profiles',
        title: `Switch to ${pr.name}`,
        subtitle: 'Profile',
        keywords: 'profile switch account',
        icon: <span className="size-3 rounded-full" style={{ backgroundColor: pr.color }} />,
        run: () => void switchProfile(pr.id),
      });
    }
  }

  for (const e of allEngines(st.customEngines)) {
    const current = e.id === st.searchEngineId;
    add({
      id: `engine:${e.id}`,
      group: 'engines',
      title: `Use ${e.name} for search`,
      subtitle: current ? 'Your search engine' : 'Search engine',
      keywords: 'search engine default',
      icon: <Favicon url={e.homepage} size={18} />,
      badge: current ? 'Current' : undefined,
      run: () => {
        useSettings.getState().update({ searchEngineId: e.id });
        say(`Searching with ${e.name} from now on`);
      },
    });
  }

  return out;
}

/** Commands made from what's typed: quick to-do / note, opening an address, and searching the web. */
export function typedCommands(query: string, st: Sources['settings']): Command[] {
  const text = query.trimStart();
  const q = text.trim();
  if (!q) return [];

  const todo = /^(todo|to-do|task)\s+(.*)$/i.exec(text);
  if (todo) {
    const task = todo[2].trim();
    return [
      task
        ? {
            id: 'typed:todo',
            group: 'quick',
            title: `Add to-do: ${task}`,
            subtitle: 'To-do list',
            icon: icon(ListTodo),
            transient: true,
            exclusive: true,
            run: () => {
              useTodos.getState().add({ text: task, priority: 'medium', due: null });
              savedTo('todo', `Added ${quoted(task)} to your to-do list`);
            },
          }
        : { id: 'typed:todo', group: 'quick', title: 'Type the task…', subtitle: 'Then press Enter to add it to your to-do list', icon: icon(ListTodo), transient: true, exclusive: true, disabled: true },
    ];
  }
  const note = /^note\s+(.*)$/i.exec(text);
  if (note) {
    const body = note[1].trim();
    return [
      body
        ? {
            id: 'typed:note',
            group: 'quick',
            title: `New note: ${body}`,
            subtitle: 'Quick notes',
            icon: icon(StickyNote),
            transient: true,
            exclusive: true,
            run: () => {
              const notes = useNotes.getState();
              notes.update(notes.add(), body);
              savedTo('notes', 'Saved to your notes');
            },
          }
        : { id: 'typed:note', group: 'quick', title: 'Type your note…', subtitle: 'Then press Enter to save it', icon: icon(StickyNote), transient: true, exclusive: true, disabled: true },
    ];
  }

  const out: Command[] = [];
  const url = looksLikeUrl(q) ? normalizeUrl(q) : null;
  if (url) {
    out.push({
      id: 'typed:open',
      group: 'quick',
      title: `Open ${q.replace(/^https?:\/\//i, '')}`,
      subtitle: url,
      icon: <SiteIcon url={url} size={18} />,
      link: true,
      transient: true,
      run: ({ newTab }) => openUrl(url, newTab || st.searchNewTab),
    });
    out.push({
      id: 'typed:add-shortcut',
      group: 'quick',
      title: `Add ${hostnameOf(url)} to shortcuts`,
      subtitle: 'Shortcut',
      icon: icon(Plus),
      transient: true,
      run: () => {
        const title = titleFromUrl(url);
        useBookmarks.getState().add({ title, url });
        const added = useBookmarks.getState().bookmarks.at(-1);
        if (added) undoToast(`Added ${quoted(title)} to shortcuts`, () => useBookmarks.getState().remove(added.id));
      },
    });
  }
  const engine = getEngine(st.searchEngineId, st.customEngines);
  out.push({
    id: 'typed:search',
    group: 'web',
    title: `Search ${engine.name} for ${quoted(q, 40)}`,
    subtitle: url ? undefined : 'Press Enter to search',
    icon: url ? icon(Search) : <Favicon url={engine.homepage} size={18} />,
    link: true,
    transient: true,
    run: ({ newTab }) => openUrl(buildSearchUrl(engine, q), newTab || st.searchNewTab),
  });
  return out;
}
