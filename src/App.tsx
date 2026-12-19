import { AppDock } from '@/components/AppLauncher/AppDock';
import { Background } from '@/components/Background/Background';
import { BookmarkGrid } from '@/components/BookmarkGrid/BookmarkGrid';
import { Clock } from '@/components/Clock/Clock';
import { Header } from '@/components/Header/Header';
import { SearchBar } from '@/components/SearchBar/SearchBar';
import { SettingsPanel } from '@/components/Settings/SettingsPanel';
import { WidgetRow } from '@/components/Widgets/WidgetRow';
import { useApplyAppearance } from '@/hooks/useApplyAppearance';
import { useSettings, type Layout } from '@/store/settings';

const MAIN_CLASS: Record<Layout, string> = {
  center: 'max-w-3xl items-center gap-10 pt-[8vh]',
  left: 'max-w-5xl items-start gap-10 pt-[8vh] sm:px-12',
  compact: 'max-w-2xl items-center gap-6 pt-[4vh]',
};

export default function App() {
  useApplyAppearance();
  const layout = useSettings((s) => s.layout);

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden">
      <Background />
      <Header />
      <main className={`mx-auto flex w-full flex-1 flex-col px-4 pb-12 sm:px-6 ${MAIN_CLASS[layout]}`}>
        <Clock />
        <div className={`flex w-full flex-col gap-10 ${layout === 'left' ? 'max-w-2xl' : ''}`}>
          <SearchBar />
          <AppDock />
        </div>
        <div className={`w-full ${layout === 'left' ? 'max-w-3xl' : ''}`}>
          <BookmarkGrid />
        </div>
      </main>
      <WidgetRow />
      <SettingsPanel />
    </div>
  );
}
