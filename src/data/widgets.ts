import { CheckSquare, CloudSun, History, Quote, RotateCcw, StickyNote, Timer, type LucideIcon } from 'lucide-react';

export type WidgetId = 'weather' | 'todo' | 'notes' | 'pomodoro' | 'quote' | 'recent' | 'closed';

export interface WidgetMeta {
  id: WidgetId;
  name: string;
  description: string;
  icon: LucideIcon;
  /** Optional Chrome permissions requested when the widget is turned on. */
  permissions?: string[];
  permissionNote?: string;
}

export const WIDGETS: WidgetMeta[] = [
  { id: 'weather', name: 'Weather', description: 'Current conditions, today’s forecast and the next 5 days.', icon: CloudSun },
  { id: 'todo', name: 'To-do list', description: 'Tasks with priorities and due dates.', icon: CheckSquare },
  { id: 'notes', name: 'Quick notes', description: 'Auto-saving notes you can pin.', icon: StickyNote },
  { id: 'pomodoro', name: 'Pomodoro timer', description: 'Focus sessions with short and long breaks.', icon: Timer },
  { id: 'quote', name: 'Daily inspiration', description: 'A new quote every day.', icon: Quote },
  {
    id: 'recent',
    name: 'Recently visited',
    description: 'Sites you visited in the last week.',
    icon: History,
    permissions: ['history'],
    permissionNote: 'Needs permission to read your browsing history. It never leaves your device.',
  },
  {
    id: 'closed',
    name: 'Recently closed',
    description: 'Reopen tabs and windows you closed.',
    icon: RotateCcw,
    permissions: ['sessions', 'tabs'],
    permissionNote: 'Needs permission to read recently closed tabs. It never leaves your device.',
  },
];

export const getWidgetMeta = (id: WidgetId) => WIDGETS.find((w) => w.id === id)!;
