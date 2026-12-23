import { Dock } from '@/components/AppLauncher/Dock';
import { Background } from '@/components/Background/Background';
import { BookmarkGrid } from '@/components/BookmarkGrid/BookmarkGrid';
import { Clock } from '@/components/Clock/Clock';
import { Header } from '@/components/Header/Header';
import { SearchBar } from '@/components/SearchBar/SearchBar';
import { SettingsPanel } from '@/components/Settings/SettingsPanel';
import { StatusBar } from '@/components/StatusBar/StatusBar';
import { WidgetRow } from '@/components/Widgets/WidgetRow';
import { useApplyAppearance } from '@/hooks/useApplyAppearance';
import { useSpotlight } from '@/hooks/useSpotlight';
import { useApps } from '@/store/apps';
import { useSettings, type Layout } from '@/store/settings';

/** Staggered entrance: each block fades/slides in a beat after the previous one. */
const stagger = (i: number) => ({ '--i': i }) as React.CSSProperties;

function Main({ layout }: { layout: Layout }) {
  const clock = (
    <div className="reveal w-full" style={stagger(1)}>
      <Clock />
    </div>
  );
  // Raised above the shortcuts/widgets: each .reveal wrapper is its own stacking context,
  // so without this the engine dropdown would render underneath the blocks that follow it.
  const search = (
    <div className="reveal relative z-20 w-full" style={stagger(2)}>
      <SearchBar />
    </div>
  );
  const shortcuts = (
    <div className="reveal w-full" style={stagger(3)}>
      <BookmarkGrid />
    </div>
  );

  switch (layout) {
    case 'split':
      // Clock on the left, search + shortcuts on the right (stacks on narrow screens).
      return (
        <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-4 pt-[6vh] pb-12 sm:px-10 lg:min-h-[72vh] lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          {clock}
          <div className="flex w-full flex-col gap-8">
            {search}
            {shortcuts}
          </div>
        </main>
      );
    case 'zen':
      // Just time and search — nothing else competes for attention.
      return (
        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-12 px-4 pb-[12vh] sm:px-6">
          {clock}
          {search}
        </main>
      );
    case 'left':
      return (
        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-start gap-12 px-4 pt-[9vh] pb-12 sm:px-12">
          {clock}
          <div className="w-full max-w-2xl">{search}</div>
          <div className="w-full max-w-3xl">{shortcuts}</div>
        </main>
      );
    case 'compact':
      return (
        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center gap-7 px-4 pt-[4vh] pb-12 sm:px-6">
          {clock}
          {search}
          {shortcuts}
        </main>
      );
    default:
      return (
        <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center gap-12 px-4 pt-[9vh] pb-12 sm:px-6">
          {clock}
          {search}
          {shortcuts}
        </main>
      );
  }
}

export default function App() {
  useApplyAppearance();
  useSpotlight();
  const layout = useSettings((s) => s.layout);
  const showDock = useSettings((s) => s.showDock);
  const hasPinned = useApps((s) => s.apps.some((a) => a.pinned));
  const dockVisible = showDock && hasPinned;
  const statusBar = useSettings((s) => s.appearance.skin === 'developer');
  const padding = dockVisible ? (statusBar ? 'pb-32' : 'pb-24') : statusBar ? 'pb-10' : '';

  return (
    <div className={`relative flex min-h-screen flex-col overflow-x-hidden ${padding}`}>
      <Background />
      <Header />
      <Main layout={layout} />
      <div className="reveal" style={stagger(4)}>
        <WidgetRow />
      </div>
      <Dock />
      <StatusBar />
      <SettingsPanel />
    </div>
  );
}
