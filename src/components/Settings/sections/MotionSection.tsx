import { Check, Feather, Sparkles, Wand2, ZapOff, type LucideIcon } from 'lucide-react';
import { RollingTime } from '@/components/Clock/RollingTime';
import { Segmented } from '@/components/ui/Segmented';
import { Toggle } from '@/components/ui/Toggle';
import { MOTION_PRESETS, sameMotion, type Motion } from '@/data/themes';
import { useNow } from '@/hooks/useNow';
import { useSettings } from '@/store/settings';
import { Group } from '../parts';

const PRESET_ICON: Record<string, LucideIcon> = { lively: Sparkles, calm: Feather, playful: Wand2, still: ZapOff };

/** Live seconds counter so each clock style can be previewed in motion. */
function ClockPreview({ mode }: { mode: Motion['clock'] }) {
  const s = String(useNow().getSeconds()).padStart(2, '0');
  return (
    <span className="text-2xl font-semibold tabular-nums">
      <RollingTime text={`0:${s}`} mode={mode} />
    </span>
  );
}

export function MotionSection() {
  const { appearance, updateMotion, updateAppearance } = useSettings();
  const m = appearance.motion;

  return (
    <>
      <Group title="Motion style" description="A starting point for how lively the page feels. Fine-tune each part below.">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup" aria-label="Motion style">
          {MOTION_PRESETS.map((p) => {
            const active = sameMotion(p.motion, m);
            const Icon = PRESET_ICON[p.id];
            return (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => updateMotion(p.motion)}
                className={`relative rounded-xl border-2 p-3 text-left transition ${
                  active ? 'border-accent bg-accent/10' : 'border-transparent bg-slate-900/5 hover:border-slate-400/40 dark:bg-white/5'
                }`}
              >
                <Icon size={18} className={active ? 'text-accent' : 'text-slate-500'} />
                <span className="mt-2 block text-sm font-medium">{p.name}</span>
                <span className="block text-[11px] leading-tight text-slate-500 dark:text-slate-400">{p.description}</span>
                {active && (
                  <span className="absolute top-2 right-2 grid size-5 place-items-center rounded-full bg-accent text-white">
                    <Check size={12} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </Group>

      <Group title="Clock digits" description="How the numbers change. Static also makes the analog clock’s hands tick instead of sweep.">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup" aria-label="Clock animation">
          {(['roll', 'flip', 'fade', 'none'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={m.clock === mode}
              onClick={() => updateMotion({ clock: mode })}
              className={`rounded-xl border-2 px-2 py-3 text-center transition ${
                m.clock === mode ? 'border-accent bg-accent/10' : 'border-transparent bg-slate-900/5 hover:border-slate-400/40 dark:bg-white/5'
              }`}
            >
              <ClockPreview mode={mode} />
              <span className="mt-1 block text-xs text-slate-500 capitalize dark:text-slate-400">{mode === 'none' ? 'Static' : mode}</span>
            </button>
          ))}
        </div>
      </Group>

      <Group title="Background & entrance">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span>Wallpaper speed</span>
          <Segmented<Motion['background']>
            label="Wallpaper speed"
            value={m.background}
            onChange={(background) => updateMotion({ background })}
            options={[
              { value: 'off', label: 'Off' },
              { value: 'slow', label: 'Slow' },
              { value: 'normal', label: 'Normal' },
              { value: 'fast', label: 'Fast' },
            ]}
          />
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">How fast every animated wallpaper moves. Off holds it still.</p>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-sm">
          <span>New-tab entrance</span>
          <Segmented<Motion['entrance']>
            label="Entrance animation"
            value={m.entrance}
            onChange={(entrance) => updateMotion({ entrance })}
            options={[
              { value: 'rise', label: 'Rise' },
              { value: 'zoom', label: 'Zoom' },
              { value: 'blur', label: 'Blur in' },
              { value: 'none', label: 'None' },
            ]}
          />
        </div>
      </Group>

      <Group title="Interaction">
        <Toggle label="Glow, lift and tilt on hover" checked={m.hover} onChange={(hover) => updateMotion({ hover })} />
        <Toggle label="Magnify dock icons" checked={m.magnify} onChange={(magnify) => updateMotion({ magnify })} />
      </Group>

      <Group title="Effects">
        <Toggle
          label="Animate theme and layout changes"
          description="A new look spreads out from where you click, and blocks glide to their new places."
          checked={m.transitions}
          onChange={(transitions) => updateMotion({ transitions })}
        />
        <Toggle
          label="Wallpaper follows the mouse"
          description="Its layers shift with depth as you move the mouse."
          checked={m.parallax}
          onChange={(parallax) => updateMotion({ parallax })}
        />
        <Toggle
          label="Click effects on the wallpaper"
          description="Click an empty spot for a little effect that suits the wallpaper."
          checked={m.clickFx}
          onChange={(clickFx) => updateMotion({ clickFx })}
        />
      </Group>

      <Group title="Everything" description="Turns off every animation and transition at once (also follows your system’s reduce-motion setting).">
        <Toggle label="Animations" checked={appearance.animations} onChange={(animations) => updateAppearance({ animations })} />
      </Group>
    </>
  );
}
