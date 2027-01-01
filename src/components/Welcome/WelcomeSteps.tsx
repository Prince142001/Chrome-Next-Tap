import { useEffect, useRef, type ReactNode } from 'react';
import { Command, Palette, PencilRuler, type LucideIcon } from 'lucide-react';
import { ThemeCard } from '@/components/Settings/sections/AppearanceSection';
import { LAYOUTS, Wireframe } from '@/components/Settings/sections/LayoutSection';
import { Segmented } from '@/components/ui/Segmented';
import { BUILT_IN_THEMES, matchesTheme, type Theme } from '@/data/themes';
import { burstFrom } from '@/lib/burst';
import { reveal } from '@/lib/motion';
import { MOD_KEY } from '@/lib/platform';
import { useSettings, type ClockFace } from '@/store/settings';

interface StepProps {
  /** "Step 1 of 3", "All done". */
  label: string;
  onNext: () => void;
}

/** Each step's heading. It takes focus (unless the step focuses a field) so screen readers announce the new step. */
function StepHeading({ label, title, children, focus = true }: { label: string; title: string; children?: ReactNode; focus?: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (focus) ref.current?.focus({ preventScroll: true });
  }, [focus]);
  return (
    // Tighter on short windows, so a whole step fits without scrolling.
    <div className="pt-7 pb-5 [@media(max-height:780px)]:pt-4 [@media(max-height:780px)]:pb-3">
      <p className="text-xs font-semibold tracking-[0.16em] text-accent uppercase">{label}</p>
      <h2 ref={ref} id="wl-title" tabIndex={-1} className="mt-2 text-2xl font-semibold tracking-tight outline-none">
        {title}
      </h2>
      {children && <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{children}</p>}
    </div>
  );
}

export function NameStep({ label, onNext }: StepProps) {
  const userName = useSettings((s) => s.userName);
  const update = useSettings((s) => s.update);
  return (
    <>
      <StepHeading label={label} title="What should we call you?" focus={false}>
        It goes in the greeting at the top of the page. You can leave it empty.
      </StepHeading>
      <input
        autoFocus
        value={userName}
        maxLength={40}
        placeholder="Your name"
        aria-labelledby="wl-title"
        autoComplete="given-name"
        onChange={(e) => update({ userName: e.target.value })}
        onKeyDown={(e) => e.key === 'Enter' && onNext()}
        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-lg outline-none transition placeholder:text-slate-500 focus:border-accent focus:ring-4 focus:ring-accent/20"
      />
      <p className="mt-3 text-xs text-slate-500">The preview updates as you type.</p>
    </>
  );
}

/** The themes offered here: the default, a dark one and every "made for you" theme. The rest are in Settings. */
const PICKS = ['system', 'dark', 'developer', 'terminal', 'studio', 'creator', 'arcade', 'blossom', 'liquid', 'lofi', 'cosmos', 'solar'];
const THEMES = PICKS.map((id) => BUILT_IN_THEMES.find((t) => t.id === id)).filter((t): t is Theme => !!t);

export function ThemeStep({ label }: StepProps) {
  const { appearance, layout, applyTheme } = useSettings();
  return (
    <>
      <StepHeading label={label} title="Pick a look">
        Each theme brings its own colours and wallpaper. You can fine-tune all of it later.
      </StepHeading>
      <div className="grid grid-cols-3 gap-2">
        {THEMES.map((t) => (
          <ThemeCard key={t.id} compact theme={t} active={matchesTheme(t, appearance, layout)} onApply={() => reveal(() => applyTheme(t))} />
        ))}
      </div>
      <p className="mt-4 text-xs text-slate-500">More themes, wallpapers and colours are in Settings → Appearance.</p>
    </>
  );
}

const FACES: { value: ClockFace; label: string }[] = [
  { value: 'digital', label: 'Digital' },
  { value: 'analog', label: 'Analog' },
  { value: 'words', label: 'Words' },
  { value: 'ring', label: 'Day ring' },
];

export function LayoutStep({ label }: StepProps) {
  const { layout, clockFace, update } = useSettings();
  return (
    <>
      <StepHeading label={label} title="Arrange your page">
        Where the clock, search and shortcuts sit, and which clock you’d like.
      </StepHeading>
      <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Layout">
        {LAYOUTS.map((l) => (
          <button
            key={l.value}
            type="button"
            role="radio"
            aria-checked={layout === l.value}
            title={l.hint}
            onClick={() => update({ layout: l.value })}
            className={`rounded-xl border-2 p-1.5 text-left transition ${
              layout === l.value ? 'border-accent bg-accent/10' : 'border-transparent bg-white/5 hover:border-white/20'
            }`}
          >
            <div className="h-14 rounded-lg bg-white/5 text-slate-200">
              <Wireframe layout={l.value} />
            </div>
            <div className="px-1 pt-1.5 text-xs font-medium">{l.label}</div>
          </button>
        ))}
      </div>
      <p className="mt-6 mb-2 text-sm font-medium">Clock</p>
      <Segmented<ClockFace> label="Clock face" value={clockFace} onChange={(clockFace) => update({ clockFace })} options={FACES} />
    </>
  );
}

const KBD = 'rounded border border-white/15 bg-white/10 px-1.5 py-0.5 font-mono text-xs';

const TIPS: { icon: LucideIcon; text: ReactNode }[] = [
  {
    icon: Command,
    text: (
      <>
        Press <kbd className={KBD}>{MOD_KEY} K</kbd> to do almost anything from the keyboard: switch themes, start a timer, open a shortcut.{' '}
        <kbd className={KBD}>/</kbd> jumps to search.
      </>
    ),
  },
  { icon: PencilRuler, text: 'Drag shortcuts to reorder them, or use Edit layout to move and hide whole blocks.' },
  { icon: Palette, text: 'Themes, widgets, clock faces and more are in Customize and Settings.' },
];

export function DoneStep({ label }: StepProps) {
  const name = useSettings((s) => s.userName.trim());
  const checkRef = useRef<SVGSVGElement>(null);
  // Confetti once the tick has drawn itself.
  useEffect(() => {
    const id = window.setTimeout(() => burstFrom(checkRef.current, { confetti: true, count: 44, distance: [80, 170], duration: 1600 }), 650);
    return () => window.clearTimeout(id);
  }, []);
  return (
    <>
      <svg ref={checkRef} viewBox="0 0 52 52" className="wl-check mt-8 size-14 text-accent" aria-hidden>
        <circle cx="26" cy="26" r="24" />
        <path d="M15 27l7 7 15-16" />
      </svg>
      <StepHeading label={label} title={name ? `You’re all set, ${name}!` : 'You’re all set!'}>
        Your new tab is ready. A few things worth knowing:
      </StepHeading>
      <ul className="space-y-3">
        {TIPS.map(({ icon: Icon, text }, i) => (
          <li key={i} className="wl-rise flex items-start gap-3 text-sm text-slate-300" style={{ '--d': i } as React.CSSProperties}>
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/5 text-accent">
              <Icon size={16} />
            </span>
            <span className="pt-1.5">{text}</span>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-xs text-slate-500">You can run this setup again any time from Settings → General.</p>
    </>
  );
}
