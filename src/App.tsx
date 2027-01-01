import { useEffect, type ReactNode } from 'react';
import { Dock } from '@/components/AppLauncher/Dock';
import { Background } from '@/components/Background/Background';
import { BookmarkGrid } from '@/components/BookmarkGrid/BookmarkGrid';
import { CommandBar } from '@/components/CommandBar/CommandBar';
import { Clock } from '@/components/Clock/Clock';
import { Header } from '@/components/Header/Header';
import { IdleScreen } from '@/components/Idle/IdleScreen';
import { EditableSection } from '@/components/LayoutEditor/EditableSection';
import { LayoutEditorBar } from '@/components/LayoutEditor/LayoutEditorBar';
import { SearchBar } from '@/components/SearchBar/SearchBar';
import { SettingsPanel } from '@/components/Settings/SettingsPanel';
import { StatusBar } from '@/components/StatusBar/StatusBar';
import { Toaster } from '@/components/ui/Toaster';
import { Welcome } from '@/components/Welcome/Welcome';
import { WidgetRow } from '@/components/Widgets/WidgetRow';
import { useApplyAppearance } from '@/hooks/useApplyAppearance';
import { useSpotlight } from '@/hooks/useSpotlight';
import { useApps } from '@/store/apps';
import { isTerminalSkin } from '@/data/themes';
import { useSettings, type Layout, type SectionId } from '@/store/settings';
import { useUI } from '@/store/ui';

/** Staggered entrance: each block fades/slides in a beat after the previous one. */
const stagger = (i: number) => ({ '--i': i }) as React.CSSProperties;

/** Extra wrapper classes per block in the "left" layout (narrower search and grid). */
const LEFT_WIDTH: Partial<Record<SectionId, string>> = { search: 'max-w-2xl', shortcuts: 'max-w-3xl' };

function Main({ layout }: { layout: Layout }) {
  const order = useSettings((s) => s.sectionOrder);

  const content: Record<SectionId, ReactNode> = {
    clock: <Clock />,
    search: <SearchBar />,
    shortcuts: <BookmarkGrid />,
    widgets: null,
  };

  /** Renders a column of blocks in the saved order, with move buttons between neighbours. */
  const column = (ids: SectionId[], extra?: Partial<Record<SectionId, string>>) =>
    ids.map((id, i) => (
      <div
        key={id}
        data-glide={id}
        // The search block is raised so its engine dropdown stays above the blocks after it
        // (every .reveal wrapper is its own stacking context).
        className={`reveal w-full ${id === 'search' ? 'relative z-20' : ''} ${extra?.[id] ?? ''}`}
        style={stagger(order.indexOf(id) + 1)}
      >
        <EditableSection id={id} prev={ids[i - 1]} next={ids[i + 1]}>
          {content[id]}
        </EditableSection>
      </div>
    ));

  switch (layout) {
    case 'split':
      // Clock on the left, search + shortcuts on the right (stacks on narrow screens). minmax(0, …)
      // fixes the column widths, so the clock (which shrinks to fit) can never push the right side.
      return (
        <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-4 pt-[6vh] pb-12 sm:px-10 lg:min-h-[72vh] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16">
          {column(['clock'])}
          <div className="flex w-full flex-col gap-8">{column(order.filter((id) => id !== 'clock'))}</div>
        </main>
      );
    case 'zen':
      // Just time and search — nothing else competes for attention.
      return (
        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-12 px-4 pb-[12vh] sm:px-6">
          {column(order.filter((id) => id !== 'shortcuts'))}
        </main>
      );
    case 'left':
      return (
        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-start gap-12 px-4 pt-[9vh] pb-12 sm:px-12">
          {column(order, LEFT_WIDTH)}
        </main>
      );
    case 'compact':
      return (
        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center gap-7 px-4 pt-[4vh] pb-12 sm:px-6">{column(order)}</main>
      );
    default:
      return (
        <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center gap-12 px-4 pt-[9vh] pb-12 sm:px-6">{column(order)}</main>
      );
  }
}

/**
 * Marks the page as "entered" once the opening animation has played, so blocks that re-mount later
 * (switching layout, moving a block) appear in place instead of playing it again.
 */
function useEnteredFlag() {
  useEffect(() => {
    const id = setTimeout(() => (document.documentElement.dataset.entered = ''), 1600);
    return () => clearTimeout(id);
  }, []);
}

export default function App() {
  useApplyAppearance();
  useSpotlight();
  useEnteredFlag();
  const layout = useSettings((s) => s.layout);
  const showDock = useSettings((s) => s.showDock);
  const hasPinned = useApps((s) => s.apps.some((a) => a.pinned));
  const editing = useUI((s) => s.editingLayout);
  const dockVisible = showDock && hasPinned;
  const statusBar = useSettings((s) => isTerminalSkin(s.appearance.skin));
  const padding = dockVisible ? (statusBar ? 'pb-32' : 'pb-24') : statusBar ? 'pb-10' : '';

  return (
    // .app-root: the welcome screen shrinks this into its live preview.
    <div className={`app-root relative flex min-h-screen flex-col overflow-x-hidden ${padding} ${editing ? 'pt-16' : ''}`}>
      <Background />
      <Header />
      <Main layout={layout} />
      <div className="reveal" style={stagger(4)}>
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <EditableSection id="widgets">
            <WidgetRow />
          </EditableSection>
        </div>
      </div>
      <Dock />
      <StatusBar />
      <LayoutEditorBar />
      <SettingsPanel />
      <CommandBar />
      <Toaster />
      <IdleScreen />
      <Welcome />
    </div>
  );
}
