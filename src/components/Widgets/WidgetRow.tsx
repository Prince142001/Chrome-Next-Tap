import type { ComponentType } from 'react';
import type { WidgetId } from '@/data/widgets';
import { useWidgets } from '@/store/widgets';
import { ClosedTabsWidget } from './ClosedTabsWidget';
import { NotesWidget } from './NotesWidget';
import { PomodoroWidget } from './PomodoroWidget';
import { QuoteWidget } from './QuoteWidget';
import { RecentWidget } from './RecentWidget';
import { TodoWidget } from './TodoWidget';
import { WeatherWidget } from './WeatherWidget';

const COMPONENTS: Record<WidgetId, ComponentType> = {
  weather: WeatherWidget,
  todo: TodoWidget,
  notes: NotesWidget,
  pomodoro: PomodoroWidget,
  quote: QuoteWidget,
  recent: RecentWidget,
  closed: ClosedTabsWidget,
};

/** The optional widgets, laid out in a responsive row at the bottom of the page. */
export function WidgetRow() {
  const { enabled, order } = useWidgets();
  const active = order.filter((id) => enabled[id]);
  if (active.length === 0) return null;

  return (
    <section aria-label="Widgets" className="mx-auto w-full max-w-6xl px-4 pb-10 sm:px-6">
      <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {active.map((id) => {
          const Widget = COMPONENTS[id];
          return <Widget key={id} />;
        })}
      </div>
    </section>
  );
}
