import { useEffect, useRef, type FocusEvent, type PointerEvent, type ReactNode } from 'react';
import { Plus } from 'lucide-react';
import { SiteIcon } from '@/components/ui/SiteIcon';
import { useMotionAllowed } from '@/hooks/useMotionAllowed';
import { useApps } from '@/store/apps';
import { isTerminalSkin } from '@/data/themes';
import { useSettings } from '@/store/settings';
import { useUI } from '@/store/ui';

const BASE = 46; // icon size at rest (px)
const MAX = 72; // icon size right under the pointer
const RANGE = 140; // how far either side of the pointer the swell reaches (px)
const PAD = 8; // dock padding at rest (p-2)
const FOLLOW_MS = 35; // how closely the swell tracks the pointer
const GROW_MS = 70; // how quickly it swells when the pointer arrives and settles when it leaves

/** How much an icon `d` px from the pointer swells, 0–1 (smoothstep falloff). */
function swell(d: number) {
  const t = Math.max(0, 1 - Math.abs(d) / RANGE);
  return t * t * (3 - 2 * t);
}

// Last value written per element: moving the pointer only changes the icons near it, so skipping
// repeat writes keeps the rest out of each frame's style pass.
type Prop = 'transform' | 'paddingInline' | 'paddingTop';
const written: Record<Prop, WeakMap<HTMLElement, string>> = {
  transform: new WeakMap(),
  paddingInline: new WeakMap(),
  paddingTop: new WeakMap(),
};
function setStyle(el: HTMLElement | null, prop: Prop, value: string) {
  if (!el || written[prop].get(el) === value) return;
  written[prop].set(el, value);
  el.style[prop] = value;
}

interface Part {
  el: HTMLElement;
  tile: HTMLElement | null;
  tip: HTMLElement | null;
  /** Centre at rest in viewport x, or null for the divider (slides aside but doesn't grow). */
  center: number | null;
}

/**
 * Icons swell under the pointer. Runs on animation frames: icons scale up from their base and
 * neighbours slide aside with transforms, and only the shelf's padding changes to make room.
 * Positions are measured once at rest, so the swell never chases its own movement.
 */
function useMagnify(enabled: boolean, resetKey: string) {
  const ref = useRef<HTMLElement>(null);
  const st = useRef({
    raf: 0,
    last: 0,
    target: null as number | null, // pointer x, or null once it has left
    x: 0, // smoothed pointer x
    amp: 0, // 0 at rest → 1 fully swollen
    byKey: false, // swollen around a keyboard-focused icon
    parts: [] as Part[],
  }).current;

  const measure = () => {
    const nav = ref.current;
    if (!nav) return;
    const left = nav.getBoundingClientRect().left + nav.clientLeft;
    st.parts = [...nav.querySelectorAll<HTMLElement>('[data-dock-item], [data-dock-divider]')].map((el) => ({
      el,
      tile: el.querySelector<HTMLElement>('[data-dock-tile]'),
      tip: el.querySelector<HTMLElement>('[data-dock-tip]'),
      center: el.hasAttribute('data-dock-item') ? left + el.offsetLeft + el.offsetWidth / 2 : null,
    }));
  };
  // Measure only at rest: mid-swell, the cached positions are still the right ones.
  const ensureMeasured = () => {
    if (st.amp === 0 || !st.parts[0]?.el.isConnected) measure();
  };

  const apply = () => {
    const nav = ref.current;
    if (!nav) return;
    const rest = st.amp === 0;
    const grow = st.parts.map((p) => (p.center == null ? 0 : (MAX - BASE) * st.amp * swell(st.x - p.center)));
    const total = grow.reduce((a, b) => a + b, 0);
    // Each part slides by the growth of everything to its left, centred so the dock widens evenly.
    let shift = -total / 2;
    st.parts.forEach((p, i) => {
      const g = grow[i];
      setStyle(p.el, 'transform', rest ? '' : `translateX(${(shift + g / 2).toFixed(2)}px)`);
      shift += g;
      setStyle(p.tile, 'transform', rest ? '' : `scale(${(1 + g / BASE).toFixed(4)})`);
      setStyle(p.tip, 'transform', rest ? '' : `translateY(${(-g).toFixed(2)}px)`);
    });
    // The dock stays centred, so extra padding on both sides widens the shelf without moving the
    // icons; it sits on the bottom edge, so extra top padding makes room for the tallest one.
    setStyle(nav, 'paddingInline', rest ? '' : `${(PAD + total / 2).toFixed(2)}px`);
    setStyle(nav, 'paddingTop', rest ? '' : `${(PAD + Math.max(0, ...grow)).toFixed(2)}px`);
  };

  const frame = (now: number) => {
    const dt = st.last ? Math.min(now - st.last, 50) : 16;
    st.last = now;
    const goal = st.target == null ? 0 : 1;
    if (st.target != null) st.x += (st.target - st.x) * (1 - Math.exp(-dt / FOLLOW_MS));
    st.amp += (goal - st.amp) * (1 - Math.exp(-dt / GROW_MS));
    const settled = Math.abs(goal - st.amp) < 0.003 && (st.target == null || Math.abs(st.target - st.x) < 0.3);
    if (settled) {
      st.amp = goal;
      if (st.target != null) st.x = st.target;
    }
    apply();
    st.raf = settled ? 0 : requestAnimationFrame(frame);
  };
  const kick = () => {
    if (st.raf) return;
    st.last = 0;
    st.raf = requestAnimationFrame(frame);
  };
  const point = (x: number) => {
    if (st.target == null && st.amp < 0.01) st.x = x; // fresh arrival: swell right here, don't slide in
    st.target = x;
    kick();
  };
  const release = () => {
    st.target = null;
    st.byKey = false;
    kick();
  };

  // Apps, visibility or the setting changed: forget cached positions and put everything back at rest.
  useEffect(() => {
    cancelAnimationFrame(st.raf);
    st.raf = 0;
    st.target = null;
    st.amp = 0;
    apply();
    st.parts = [];
    return () => cancelAnimationFrame(st.raf);
  }, [enabled, resetKey]);

  const handlers = {
    onPointerMove: (e: PointerEvent) => {
      if (!enabled || e.pointerType === 'touch') return;
      st.byKey = false;
      ensureMeasured();
      point(e.clientX);
    },
    onPointerLeave: (e: PointerEvent) => {
      if (enabled && e.pointerType !== 'touch') release();
    },
    // Tabbing through the dock swells around the focused icon too.
    onFocus: (e: FocusEvent) => {
      const item = (e.target as HTMLElement).closest<HTMLElement>('[data-dock-item]');
      if (!enabled || !item?.matches(':focus-visible')) return;
      ensureMeasured();
      const center = st.parts.find((p) => p.el === item)?.center;
      if (center == null) return;
      st.byKey = true;
      point(center);
    },
    onBlur: (e: FocusEvent) => {
      if (st.byKey && !ref.current?.contains(e.relatedTarget as Node | null)) release();
    },
  };
  return { ref, handlers };
}

/**
 * Name bubble above an icon; rises with it as it swells. Hidden ones are `invisible`, not just
 * transparent: each has a backdrop blur, and moving them all every frame dropped frames.
 */
function DockTip({ children }: { children: ReactNode }) {
  return (
    <span
      data-dock-tip
      className="glass-strong pointer-events-none invisible absolute -top-9 rounded-lg px-2 py-1 text-[11px] font-medium whitespace-nowrap opacity-0 transition-[opacity,visibility] group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100"
    >
      {children}
    </span>
  );
}

/** Floating bottom dock of pinned apps that magnifies under the cursor. */
export function Dock() {
  const showDock = useSettings((s) => s.showDock);
  const magnifyOn = useSettings((s) => s.appearance.motion.magnify);
  const motion = useMotionAllowed();
  const magnify = magnifyOn && motion;
  const aboveStatusBar = useSettings((s) => isTerminalSkin(s.appearance.skin));
  const pinned = useApps((s) => s.apps).filter((a) => a.pinned);
  const openSettings = useUI((s) => s.openSettings);
  const editing = useUI((s) => s.editingLayout);
  const visible = showDock && pinned.length > 0 && !editing;
  const { ref, handlers } = useMagnify(magnify, `${visible}|${pinned.map((a) => a.id).join()}`);

  if (!visible) return null;

  // Fixed-size slots; the swell is drawn with transforms so nothing reflows while you move.
  // The focus ring is drawn on the tile so it swells with the icon.
  const itemClass = 'group relative grid size-[46px] shrink-0 place-items-center rounded-2xl focus-visible:outline-none';
  const tileClass =
    'grid size-full origin-bottom place-items-center rounded-2xl bg-white/80 shadow-sm outline-offset-2 outline-accent group-focus-visible:outline-2 dark:bg-white/10';

  return (
    <nav
      ref={ref}
      aria-label="Dock"
      {...handlers}
      className={`reveal glass-strong fixed left-1/2 ${aboveStatusBar ? 'bottom-10' : 'bottom-4'} z-30 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-end gap-2 rounded-3xl p-2`}
      style={{ '--i': 6 } as React.CSSProperties}
    >
      {pinned.map((app) => (
        <a key={app.id} data-dock-item href={app.url} target="_blank" rel="noopener noreferrer" aria-label={app.name} className={itemClass}>
          <span data-dock-tile className={tileClass}>
            <SiteIcon url={app.url} icon={app.icon} size={26} className="size-[56%]" />
          </span>
          <DockTip>{app.name}</DockTip>
        </a>
      ))}
      <span data-dock-divider className="mx-0.5 h-8 w-px self-center bg-slate-900/15 dark:bg-white/15" />
      <button type="button" data-dock-item onClick={() => openSettings('apps')} aria-label="Manage dock apps" className={itemClass}>
        <span data-dock-tile className={`${tileClass} text-slate-500 dark:text-slate-300`}>
          <Plus size={20} />
        </span>
        <DockTip>Manage apps</DockTip>
      </button>
    </nav>
  );
}
