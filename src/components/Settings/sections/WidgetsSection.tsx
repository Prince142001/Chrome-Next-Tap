import { MapPin } from 'lucide-react';
import { LocationPicker } from '@/components/Widgets/LocationPicker';
import { Segmented } from '@/components/ui/Segmented';
import { Slider } from '@/components/ui/Slider';
import { Toggle } from '@/components/ui/Toggle';
import { WIDGETS, type WidgetMeta } from '@/data/widgets';
import { glide } from '@/lib/motion';
import { hasPermissions, removePermissions, requestPermissions } from '@/lib/permissions';
import type { TempUnit } from '@/lib/weather';
import { usePomodoro } from '@/store/pomodoro';
import { useRecent } from '@/store/recent';
import { useWeather } from '@/store/weather';
import { useWidgets } from '@/store/widgets';
import { Group } from '../parts';

function WeatherOptions() {
  const { location, unit, setLocation, setUnit } = useWeather();
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span>Units</span>
        <Segmented<TempUnit>
          label="Temperature units"
          value={unit}
          onChange={setUnit}
          options={[
            { value: 'c', label: '°C, km/h' },
            { value: 'f', label: '°F, mph' },
          ]}
        />
      </div>
      {location && (
        <p className="flex items-center gap-1.5 text-sm">
          <MapPin size={14} className="text-accent" /> {location.name}
        </p>
      )}
      <LocationPicker onPick={setLocation} />
    </div>
  );
}

function PomodoroOptions() {
  const p = usePomodoro();
  return (
    <div>
      <Slider label="Focus" value={p.workMin} min={5} max={90} step={5} unit=" min" onChange={(workMin) => p.setConfig({ workMin })} />
      <Slider label="Short break" value={p.shortMin} min={1} max={30} unit=" min" onChange={(shortMin) => p.setConfig({ shortMin })} />
      <Slider label="Long break" value={p.longMin} min={5} max={60} step={5} unit=" min" onChange={(longMin) => p.setConfig({ longMin })} />
      <Slider label="Long break after" value={p.longEvery} min={2} max={8} unit=" sessions" onChange={(longEvery) => p.setConfig({ longEvery })} />
      <Toggle label="Start the next session automatically" checked={p.autoStart} onChange={(autoStart) => p.setConfig({ autoStart })} />
      <Toggle label="Play a sound when a session ends" checked={p.sound} onChange={(sound) => p.setConfig({ sound })} />
      <Toggle
        label="Desktop notification when a session ends (even if this tab is closed)"
        checked={p.notify}
        onChange={async (notify) => {
          // Chrome asks once; the permission is only requested when you turn this on.
          if (notify && !(await hasPermissions(['notifications'])) && !(await requestPermissions(['notifications']))) return;
          p.setConfig({ notify });
        }}
      />
    </div>
  );
}

function RecentOptions() {
  const { limit, setLimit } = useRecent();
  return <Slider label="Sites to show" value={limit} min={3} max={20} onChange={setLimit} />;
}

const OPTIONS: Partial<Record<WidgetMeta['id'], () => React.JSX.Element>> = {
  weather: WeatherOptions,
  pomodoro: PomodoroOptions,
  recent: RecentOptions,
};

export function WidgetsSection() {
  const { enabled, setEnabled } = useWidgets();

  const toggle = async (w: WidgetMeta, on: boolean) => {
    glide(() => setEnabled(w.id, on));
    if (!w.permissions) return;
    // Ask while we still have the click's user gesture; drop access again when the widget is turned off.
    if (on) await requestPermissions(w.permissions);
    else await removePermissions(w.permissions);
  };

  return (
    <>
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Widgets appear in a row at the bottom of your new tab. They’re all off by default to keep things clean.
      </p>
      {WIDGETS.map((w) => {
        const Options = OPTIONS[w.id];
        const Icon = w.icon;
        return (
          <Group key={w.id} title="">
            <div className="flex items-start gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent/15 text-accent">
                <Icon size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <Toggle label={w.name} checked={enabled[w.id]} onChange={(on) => toggle(w, on)} />
                <p className="text-xs text-slate-500 dark:text-slate-400">{w.description}</p>
                {w.permissionNote && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">🔒 {w.permissionNote}</p>}
              </div>
            </div>
            {enabled[w.id] && Options && (
              <div className="mt-3 border-t border-slate-900/10 pt-3 dark:border-white/10">
                <Options />
              </div>
            )}
          </Group>
        );
      })}
    </>
  );
}
