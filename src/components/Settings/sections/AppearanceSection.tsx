import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, ImageUp, Plus, Shuffle, Trash2, X } from 'lucide-react';
import { Segmented } from '@/components/ui/Segmented';
import { Slider } from '@/components/ui/Slider';
import { Toggle } from '@/components/ui/Toggle';
import { inputClass, primaryButton } from '@/components/ui/field';
import { FONTS } from '@/data/fonts';
import {
  ACCENT_SWATCHES,
  BUILT_IN_THEMES,
  matchesTheme,
  type Appearance,
  type Background,
  type Theme,
  type Skin,
  type ThemeMode,
} from '@/data/themes';
import { WALLPAPERS, getWallpaper } from '@/data/wallpapers';
import { useImageUrl } from '@/hooks/useImageUrl';
import { isImageFile, prepareWallpaper } from '@/lib/image';
import { deleteImage, listImageIds, putImage } from '@/lib/imageDb';
import { newId } from '@/lib/id';
import { reveal } from '@/lib/motion';
import { normalizeUrl } from '@/lib/url';
import { useSettings } from '@/store/settings';
import { ColorField, Group } from '../parts';

/** CSS background used for small previews (images are handled separately). */
export function previewCss(bg: Background): string {
  switch (bg.type) {
    case 'preset':
      return getWallpaper(bg.id).css;
    case 'color':
      return bg.color;
    case 'gradient':
      return `linear-gradient(${bg.angle}deg, ${bg.from}, ${bg.to})`;
    case 'image':
      return '#64748b';
  }
}

/* ---------------------------------------------------------------- themes */

export function ThemeCard({
  theme,
  active,
  onApply,
  onDelete,
  compact,
}: {
  theme: Theme;
  active: boolean;
  onApply: () => void;
  onDelete?: () => void;
  /** Shorter preview, for the welcome screen. */
  compact?: boolean;
}) {
  const a = theme.appearance;
  const imageUrl = useImageUrl(a.background.type === 'image' ? a.background.imageId : undefined);
  const bgImage = a.background.type === 'image' ? imageUrl ?? a.background.url : undefined;
  const dark = a.mode === 'dark';

  return (
    <div className="group relative">
      <button
        type="button"
        onClick={onApply}
        aria-pressed={active}
        className={`w-full overflow-hidden rounded-xl border-2 text-left transition ${active ? 'border-accent' : 'border-transparent hover:border-slate-400/40'}`}
      >
        <div
          className={`relative bg-cover bg-center ${compact ? 'h-12' : 'h-20'}`}
          style={{ background: bgImage ? `center / cover url("${bgImage}")` : previewCss(a.background) }}
        >
          <div
            className="absolute inset-x-4 top-1/2 h-4 -translate-y-1/2 rounded-full"
            style={{ backgroundColor: a.surface ?? (dark ? '#0f172a' : '#ffffff'), opacity: Math.max(a.surfaceOpacity / 100, 0.35) }}
          />
          <span className="absolute right-5 top-1/2 size-2.5 -translate-y-1/2 rounded-full" style={{ backgroundColor: a.accent }} />
          {active && (
            <span className="absolute top-1.5 left-1.5 grid size-5 place-items-center rounded-full bg-accent text-white">
              <Check size={12} />
            </span>
          )}
        </div>
        <div className="px-2 py-1.5">
          <div className="truncate text-xs font-medium">{theme.name}</div>
          {theme.tagline && <div className="truncate text-[10px] text-slate-500 dark:text-slate-400">{theme.tagline}</div>}
        </div>
      </button>
      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Delete theme ${theme.name}`}
          title="Delete theme"
          className="glass-strong absolute top-1.5 right-1.5 grid size-6 place-items-center rounded-full opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100"
        >
          <X size={12} />
        </button>
      )}
    </div>
  );
}

const ThemeHeading = ({ children }: { children: string }) => (
  <p className="pt-1 text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">{children}</p>
);

function ThemeGallery() {
  const { appearance, layout, savedThemes, applyTheme, saveTheme, deleteTheme } = useSettings();
  const isActive = (t: Theme) => matchesTheme(t, appearance, layout);
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState('');
  const matchesAny = savedThemes.some(isActive);

  const onSave = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    saveTheme(name.trim());
    setName('');
    setNaming(false);
  };

  return (
    <Group
      title="Themes"
      description="Built-in themes change colours only. “Save current look” stores colours, layout and motion together, so one click brings the whole look back."
    >
      <ThemeHeading>Classic</ThemeHeading>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {BUILT_IN_THEMES.filter((t) => !t.tagline).map((t) => (
          <ThemeCard key={t.id} theme={t} active={isActive(t)} onApply={() => reveal(() => applyTheme(t))} />
        ))}
      </div>
      <ThemeHeading>Made for you</ThemeHeading>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {BUILT_IN_THEMES.filter((t) => t.tagline).map((t) => (
          <ThemeCard key={t.id} theme={t} active={isActive(t)} onApply={() => reveal(() => applyTheme(t))} />
        ))}
      </div>
      {savedThemes.length > 0 && (
        <>
          <ThemeHeading>Your themes</ThemeHeading>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {savedThemes.map((t) => (
              <ThemeCard
                key={t.id}
                theme={t}
                active={isActive(t)}
                onApply={() => reveal(() => applyTheme(t))}
                onDelete={() => deleteTheme(t.id)}
              />
            ))}
          </div>
        </>
      )}
      {naming ? (
        <form onSubmit={onSave} className="flex gap-2 pt-1">
          <input
            autoFocus
            className={inputClass}
            value={name}
            maxLength={30}
            placeholder="Theme name"
            aria-label="Theme name"
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && (e.stopPropagation(), setNaming(false))}
          />
          <button type="submit" className={primaryButton} disabled={!name.trim()}>
            Save
          </button>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setNaming(true)}
          disabled={matchesAny}
          title={matchesAny ? 'Change something first — this look is already saved' : undefined}
          className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-accent transition hover:bg-accent/10 disabled:opacity-40 disabled:hover:bg-transparent"
        >
          <Plus size={16} /> Save current look as theme
        </button>
      )}
    </Group>
  );
}

/* ------------------------------------------------------------ background */

type BgTab = 'preset' | 'color' | 'gradient' | 'image';

const COLOR_SWATCHES = ['#000000', '#0f172a', '#1e293b', '#1e1b4b', '#14532d', '#7f1d1d', '#f8fafc', '#fafaf9', '#fef3c7', '#e0f2fe', '#fce7f3', '#ede9fe'];
const GRADIENT_PRESETS: [string, string][] = [
  ['#4c1d95', '#db2777'],
  ['#0ea5e9', '#6366f1'],
  ['#f97316', '#facc15'],
  ['#10b981', '#0e7490'],
  ['#1e293b', '#0f172a'],
  ['#fbcfe8', '#c7d2fe'],
];

function Swatch({ css, label, active, onClick, dashed }: { css: string; label: string; active: boolean; onClick: () => void; dashed?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      title={label}
      className={`relative block aspect-4/3 w-full rounded-lg border-2 transition ${active ? 'border-accent' : dashed ? 'border-slate-300 dark:border-slate-600' : 'border-transparent hover:border-slate-400/50'}`}
      style={{ background: css }}
    >
      {active && (
        <span className="absolute top-1 left-1 grid size-4 place-items-center rounded-full bg-accent text-white">
          <Check size={10} />
        </span>
      )}
    </button>
  );
}

function UploadedThumb({ id, active, onSelect, onDelete }: { id: string; active: boolean; onSelect: () => void; onDelete: () => void }) {
  const url = useImageUrl(id);
  return (
    <div className="group relative">
      <Swatch css={url ? `center / cover url("${url}")` : '#94a3b8'} label="Uploaded wallpaper" active={active} onClick={onSelect} />
      <button
        type="button"
        onClick={onDelete}
        aria-label="Delete uploaded wallpaper"
        className="glass-strong absolute top-1 right-1 grid size-6 place-items-center rounded-full opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100"
      >
        <Trash2 size={12} />
      </button>
    </div>
  );
}

function ImageTab({ bg, setBg }: { bg: Background; setBg: (b: Background) => void }) {
  const [ids, setIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [url, setUrl] = useState(bg.type === 'image' && bg.url ? bg.url : '');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listImageIds().then(setIds).catch(() => setIds([]));
  }, []);

  const upload = async (file: File) => {
    if (!isImageFile(file)) return setError('Please choose an image file.');
    setBusy(true);
    setError('');
    try {
      const id = await putImage(newId(), await prepareWallpaper(file));
      setIds((prev) => [...prev, id]);
      setBg({ type: 'image', imageId: id });
    } catch {
      setError('Could not process that image.');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    await deleteImage(id);
    setIds((prev) => prev.filter((x) => x !== id));
    if (bg.type === 'image' && bg.imageId === id) setBg({ type: 'preset', id: 'nextab' });
  };

  const applyUrl = (e: FormEvent) => {
    e.preventDefault();
    const normalized = normalizeUrl(url);
    if (!normalized) return setError('Enter a valid image URL.');
    setError('');
    setBg({ type: 'image', url: normalized });
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {ids.map((id) => (
          <UploadedThumb
            key={id}
            id={id}
            active={bg.type === 'image' && bg.imageId === id}
            onSelect={() => setBg({ type: 'image', imageId: id })}
            onDelete={() => remove(id)}
          />
        ))}
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={busy}
          className="flex aspect-4/3 flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-slate-400/50 text-xs font-medium text-slate-500 transition hover:bg-slate-900/5 dark:text-slate-400 dark:hover:bg-white/5"
        >
          <ImageUp size={18} />
          {busy ? 'Processing…' : 'Upload'}
        </button>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) upload(file);
        }}
      />
      <form onSubmit={applyUrl} className="flex gap-2">
        <input className={inputClass} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="…or paste an image URL" aria-label="Image URL" />
        <button type="submit" className={primaryButton} disabled={!url.trim()}>
          Use
        </button>
      </form>
      {error && <p className="text-xs text-red-500">{error}</p>}
      <p className="text-xs text-slate-500 dark:text-slate-400">Uploads are resized and stored only on this device.</p>
    </div>
  );
}

function BackgroundPicker() {
  const { appearance, updateAppearance } = useSettings();
  const bg = appearance.background;
  const [tab, setTab] = useState<BgTab>(bg.type);
  const setBg = (background: Background) => updateAppearance({ background, randomWallpaper: false });
  const gradient = bg.type === 'gradient' ? bg : { type: 'gradient' as const, from: '#4c1d95', to: '#db2777', angle: 135 };
  const color = bg.type === 'color' ? bg.color : '#0f172a';

  return (
    <Group title="Background">
      <Segmented<BgTab>
        label="Background type"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'preset', label: 'Wallpapers' },
          { value: 'color', label: 'Color' },
          { value: 'gradient', label: 'Gradient' },
          { value: 'image', label: 'Image' },
        ]}
      />

      <div className="pt-2">
        {tab === 'preset' && (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {WALLPAPERS.map((w) => (
                <div key={w.id} className="space-y-1">
                  <Swatch
                    css={w.css}
                    label={w.name}
                    active={!appearance.randomWallpaper && bg.type === 'preset' && bg.id === w.id}
                    onClick={() =>
                      reveal(() =>
                        // Switch light/dark to match static wallpapers so text stays readable (animated ones adapt).
                        updateAppearance({
                          background: { type: 'preset', id: w.id },
                          randomWallpaper: false,
                          ...(w.animated ? {} : { mode: w.tone }),
                        }),
                      )
                    }
                  />
                  <p className="truncate text-center text-[11px] text-slate-500 dark:text-slate-400">{w.name}</p>
                </div>
              ))}
            </div>
            <Toggle
              label="Random wallpaper on every new tab"
              checked={appearance.randomWallpaper}
              onChange={(v) => reveal(() => updateAppearance({ randomWallpaper: v }))}
            />
            {appearance.randomWallpaper && (
              <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Shuffle size={12} /> Picks wallpapers that suit the current light/dark mode.
              </p>
            )}
          </div>
        )}

        {tab === 'color' && (
          <div className="space-y-3">
            <div className="grid grid-cols-6 gap-2">
              {COLOR_SWATCHES.map((c) => (
                <Swatch key={c} css={c} label={c} active={bg.type === 'color' && bg.color === c} onClick={() => reveal(() => setBg({ type: 'color', color: c }))} dashed />
              ))}
            </div>
            <ColorField label="Custom color" value={color} onChange={(c) => setBg({ type: 'color', color: c })} />
          </div>
        )}

        {tab === 'gradient' && (
          <div className="space-y-3">
            <div className="grid grid-cols-6 gap-2">
              {GRADIENT_PRESETS.map(([from, to]) => (
                <Swatch
                  key={from + to}
                  css={`linear-gradient(135deg, ${from}, ${to})`}
                  label={`Gradient ${from} to ${to}`}
                  active={bg.type === 'gradient' && bg.from === from && bg.to === to}
                  onClick={() => reveal(() => setBg({ type: 'gradient', from, to, angle: gradient.angle }))}
                />
              ))}
            </div>
            <div className="flex flex-wrap gap-4">
              <ColorField label="From" value={gradient.from} onChange={(from) => setBg({ ...gradient, from })} />
              <ColorField label="To" value={gradient.to} onChange={(to) => setBg({ ...gradient, to })} />
            </div>
            <Slider label="Angle" value={gradient.angle} min={0} max={360} step={5} unit="°" onChange={(angle) => setBg({ ...gradient, angle })} />
          </div>
        )}

        {tab === 'image' && <ImageTab bg={bg} setBg={setBg} />}
      </div>
    </Group>
  );
}

/* --------------------------------------------------------------- section */

export function AppearanceSection() {
  const { appearance: a, updateAppearance } = useSettings();
  const set = (patch: Partial<Appearance>) => updateAppearance(patch);

  return (
    <>
      <ThemeGallery />

      <Group title="Mode">
        <Segmented<ThemeMode>
          label="Color mode"
          value={a.mode}
          onChange={(mode) => reveal(() => set({ mode }))}
          options={[
            { value: 'light', label: 'Light' },
            { value: 'dark', label: 'Dark' },
            { value: 'system', label: 'System' },
          ]}
        />
      </Group>

      <Group
        title="Interface style"
        description="Developer adds an editor feel (status bar, file-tab widgets, shell prompt, blinking cursor). Hacker goes further: sharp corners, phosphor glow, a root prompt and a block cursor. Liquid turns every card into thick, shiny glass with soft round corners and a springy press."
      >
        <Segmented<Skin>
          label="Interface style"
          value={a.skin}
          onChange={(skin) => reveal(() => set({ skin }))}
          options={[
            { value: 'default', label: 'Default' },
            { value: 'developer', label: 'Developer' },
            { value: 'hacker', label: 'Hacker' },
            { value: 'liquid', label: 'Liquid' },
          ]}
        />
      </Group>

      <BackgroundPicker />

      <Group title="Accent color">
        <div className="flex flex-wrap items-center gap-2">
          {ACCENT_SWATCHES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => reveal(() => set({ accent: c }))}
              aria-label={`Accent ${c}`}
              aria-pressed={a.accent === c}
              className={`size-8 rounded-full ring-offset-2 ring-offset-white transition dark:ring-offset-slate-900 ${a.accent === c ? 'ring-2 ring-slate-900 dark:ring-white' : 'hover:scale-110'}`}
              style={{ backgroundColor: c }}
            />
          ))}
          <input
            type="color"
            value={a.accent}
            onChange={(e) => set({ accent: e.target.value })}
            aria-label="Custom accent color"
            title="Custom color"
            className="size-8 cursor-pointer rounded-full border border-slate-900/10 bg-transparent p-0.5 dark:border-white/10"
          />
        </div>
      </Group>

      <Group title="Font">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {FONTS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => reveal(() => set({ font: f.id }))}
              aria-pressed={a.font === f.id}
              style={{ fontFamily: f.stack }}
              className={`rounded-lg border-2 px-3 py-2.5 text-left transition ${a.font === f.id ? 'border-accent bg-accent/10' : 'border-transparent bg-slate-900/5 hover:border-slate-400/40 dark:bg-white/5'}`}
            >
              <span className="block text-lg leading-tight">Aa 12:45</span>
              <span className="block text-xs text-slate-500 dark:text-slate-400">{f.name}</span>
            </button>
          ))}
        </div>
      </Group>

      <Group title="Cards & effects">
        <Slider label="Card opacity" value={a.surfaceOpacity} min={0} max={100} unit="%" onChange={(surfaceOpacity) => set({ surfaceOpacity })} />
        <Slider label="Blur" value={a.blur} min={0} max={40} unit="px" onChange={(blur) => set({ blur })} />
        <Slider label="Background dimming" value={a.overlay} min={0} max={80} unit="%" onChange={(overlay) => set({ overlay })} />
        <div className="flex flex-wrap items-center gap-3 py-1">
          <ColorField label="Card tint" value={a.surface ?? (a.mode === 'light' ? '#ffffff' : '#0f172a')} onChange={(surface) => set({ surface })} />
          {a.surface && (
            <button type="button" onClick={() => set({ surface: null })} className="text-xs font-medium text-accent hover:underline">
              Automatic
            </button>
          )}
        </div>
        <Toggle label="Film grain texture" checked={a.grain} onChange={(grain) => set({ grain })} />
      </Group>
    </>
  );
}
