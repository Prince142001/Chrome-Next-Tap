import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { CornerDownLeft, Search } from 'lucide-react';
import { BookmarkDialog } from '@/components/BookmarkGrid/BookmarkDialog';
import { isTerminalSkin } from '@/data/themes';
import type { Range } from '@/lib/fuzzy';
import { MOD_KEY } from '@/lib/platform';
import { useApps } from '@/store/apps';
import { useBookmarks } from '@/store/bookmarks';
import { usePomodoro } from '@/store/pomodoro';
import { useProfiles } from '@/store/profiles';
import { useSettings } from '@/store/settings';
import { useUI } from '@/store/ui';
import { useWidgets } from '@/store/widgets';
import { buildCommands, typedCommands, type Command } from './commands';
import { loadRecent, rememberRecent } from './recent';
import { searchCommands } from './search';

/**
 * Ctrl/⌘+K from anywhere on the page (Chrome keeps it for the address bar while that has focus).
 * Pressing it again closes the bar. Not over the welcome screen or another dialog.
 */
function useCommandShortcut() {
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || e.repeat) return;
      if (e.key.toLowerCase() !== 'k' && e.code !== 'KeyK') return;
      e.preventDefault();
      const ui = useUI.getState();
      if (ui.commandOpen) ui.closeCommand();
      else if (!('welcome' in document.documentElement.dataset) && !document.querySelector('[data-modal]')) ui.openCommand();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}

/** The command bar, plus the "Add a shortcut" dialog it can open once it has closed. */
export function CommandBar() {
  const open = useUI((s) => s.commandOpen);
  const [addingShortcut, setAddingShortcut] = useState(false);
  useCommandShortcut();
  return (
    <>
      {open && <Palette onAddShortcut={() => setAddingShortcut(true)} />}
      {addingShortcut && <BookmarkDialog onClose={() => setAddingShortcut(false)} />}
    </>
  );
}

const Kbd = ({ children }: { children: ReactNode }) => (
  <kbd className="rounded-md border border-slate-900/10 bg-slate-900/5 px-1.5 py-px font-sans text-[10px] font-medium dark:border-white/10 dark:bg-white/10">
    {children}
  </kbd>
);

/** The title with the matched letters picked out. */
function Highlight({ text, ranges }: { text: string; ranges: Range[] }) {
  if (!ranges.length) return <>{text}</>;
  const parts: ReactNode[] = [];
  let at = 0;
  ranges.forEach(([from, to], i) => {
    if (from > at) parts.push(text.slice(at, from));
    parts.push(
      <mark key={i} className="bg-transparent font-semibold text-accent">
        {text.slice(from, to)}
      </mark>,
    );
    at = to;
  });
  parts.push(text.slice(at));
  return <>{parts}</>;
}

function Palette({ onAddShortcut }: { onAddShortcut: () => void }) {
  const close = useUI((s) => s.closeCommand);
  const [query, setQuery] = useState(() => useUI.getState().commandQuery);
  const [active, setActive] = useState(0);
  const [recent] = useState(loadRecent);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const settings = useSettings();
  const bookmarks = useBookmarks((s) => s.bookmarks);
  const folders = useBookmarks((s) => s.folders);
  const apps = useApps((s) => s.apps);
  const widgets = useWidgets((s) => s.enabled);
  const pomodoro = usePomodoro();
  const profiles = useProfiles((s) => s.profiles);
  const activeProfileId = useProfiles((s) => s.activeId);
  const all = useMemo(
    () => buildCommands({ settings, bookmarks, folders, apps, widgets, pomodoro, profiles, activeProfileId }),
    [settings, bookmarks, folders, apps, widgets, pomodoro, profiles, activeProfileId],
  );
  const sections = useMemo(() => searchCommands(query, all, typedCommands(query, settings), recent), [query, all, settings, recent]);
  const rows = useMemo(() => sections.flatMap((s) => s.rows), [sections]);
  const current = rows.length ? Math.min(active, rows.length - 1) : -1;

  const skin = settings.appearance.skin;
  const prompt = skin === 'hacker' ? '$' : isTerminalSkin(skin) ? '❯' : null;

  // Focus the box while open; give focus back to where it was on close (unless a dialog took it).
  useLayoutEffect(() => {
    const before = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    inputRef.current?.focus();
    inputRef.current?.select();
    return () => {
      if (before?.isConnected && !document.querySelector('[data-modal]:not([data-command])')) before.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [current, sections]);

  const type = (text: string) => {
    setQuery(text);
    setActive(0);
  };

  const run = (cmd: Command, newTab: boolean) => {
    if (cmd.disabled) return;
    if (cmd.fill !== undefined) {
      type(cmd.fill);
      inputRef.current?.focus();
      return;
    }
    if (!cmd.transient) rememberRecent(cmd.id);
    // Close first, so theme reveals and layout glides capture the page without the bar on it.
    flushSync(close);
    cmd.run?.({ newTab, openAddShortcut: onAddShortcut });
  };

  const move = (by: number, wrap = true) => {
    const n = rows.length;
    if (!n) return;
    const next = current + by;
    setActive(wrap ? (next + n) % n : Math.max(0, Math.min(n - 1, next)));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        move(1);
        break;
      case 'ArrowUp':
        e.preventDefault();
        move(-1);
        break;
      case 'PageDown':
        e.preventDefault();
        move(5, false);
        break;
      case 'PageUp':
        e.preventDefault();
        move(-5, false);
        break;
      case 'Enter':
        e.preventDefault();
        if (current >= 0) run(rows[current].cmd, e.ctrlKey || e.metaKey);
        break;
      case 'Escape':
        // Stop here, or Settings / the layout editor underneath would close too.
        e.preventDefault();
        e.stopPropagation();
        close();
        break;
      case 'Tab':
        // Keeps focus in the box; Tab on a "browse" row opens it, like Enter.
        e.preventDefault();
        if (current >= 0 && rows[current].cmd.fill !== undefined) run(rows[current].cmd, false);
        break;
    }
  };

  let index = -1;
  return createPortal(
    <div
      data-modal
      data-command
      className="cmd-overlay fixed inset-0 z-50 flex justify-center bg-slate-950/35 px-4 pt-[12vh] backdrop-blur-[3px]"
      onPointerDown={(e) => e.target === e.currentTarget && close()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command bar"
        className="cmd-panel glass-strong flex h-fit max-h-[min(36rem,78vh)] w-full max-w-xl flex-col overflow-hidden rounded-2xl"
      >
        <div className="flex items-center gap-3 border-b border-slate-900/10 px-4 dark:border-white/10">
          {prompt ? (
            <span aria-hidden className="font-mono text-lg font-semibold text-accent select-none">
              {prompt}
            </span>
          ) : (
            <Search size={18} className="shrink-0 text-slate-400" aria-hidden />
          )}
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => type(e.target.value)}
            onKeyDown={onKeyDown}
            role="combobox"
            aria-expanded="true"
            aria-controls="cmd-list"
            aria-autocomplete="list"
            aria-activedescendant={current >= 0 ? `cmd-row-${current}` : undefined}
            aria-label="Type a command"
            placeholder={prompt ? 'run a command, theme, shortcut or search…' : 'Type a command, theme, shortcut or search…'}
            spellCheck={false}
            autoComplete="off"
            className={`h-14 min-w-0 flex-1 bg-transparent outline-none placeholder:text-slate-400 ${prompt ? 'font-mono text-[15px]' : 'text-base'}`}
          />
          <Kbd>Esc</Kbd>
        </div>

        <div ref={listRef} id="cmd-list" role="listbox" aria-label="Results" className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
          {sections.map((s) => (
            <div key={s.id} role="group" aria-labelledby={`cmd-group-${s.id}`} className="pb-1">
              <div id={`cmd-group-${s.id}`} className="px-3 pt-2 pb-1 text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                {s.label}
              </div>
              {s.rows.map(({ cmd, ranges }) => {
                const i = ++index;
                const selected = i === current;
                return (
                  <div
                    key={`${s.id}:${cmd.id}`}
                    id={`cmd-row-${i}`}
                    role="option"
                    aria-selected={selected}
                    aria-disabled={cmd.disabled || undefined}
                    onPointerMove={() => i !== current && setActive(i)}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={(e) => run(cmd, e.ctrlKey || e.metaKey)}
                    onAuxClick={(e) => e.button === 1 && cmd.link && run(cmd, true)}
                    className={`cmd-row flex items-center gap-3 rounded-xl px-3 py-2 ${selected ? 'bg-accent/15' : ''} ${cmd.disabled ? 'cursor-default opacity-60' : 'cursor-pointer'}`}
                  >
                    <span
                      className={`grid size-8 shrink-0 place-items-center overflow-hidden rounded-lg transition-colors ${
                        selected ? 'bg-accent/20 text-accent' : 'bg-slate-900/5 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                      }`}
                    >
                      {cmd.icon}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">
                        <Highlight text={cmd.title} ranges={ranges} />
                      </span>
                      {cmd.subtitle && <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{cmd.subtitle}</span>}
                    </span>
                    {cmd.badge && <span className="shrink-0 rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-semibold text-accent">{cmd.badge}</span>}
                    {selected && !cmd.disabled && <CornerDownLeft size={14} className="shrink-0 text-slate-400" aria-hidden />}
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <div className="hidden items-center gap-4 border-t border-slate-900/10 px-4 py-2 text-[11px] text-slate-500 sm:flex dark:border-white/10 dark:text-slate-400">
          <span className="flex items-center gap-1">
            <Kbd>↑</Kbd>
            <Kbd>↓</Kbd> move
          </span>
          <span className="flex items-center gap-1">
            <Kbd>↵</Kbd> run
          </span>
          <span className="flex items-center gap-1">
            <Kbd>{MOD_KEY}</Kbd>
            <Kbd>↵</Kbd> new tab
          </span>
          <span className="ml-auto flex items-center gap-1">
            <Kbd>{MOD_KEY}</Kbd>
            <Kbd>K</Kbd> open or close
          </span>
        </div>
      </div>
    </div>,
    document.body,
  );
}
