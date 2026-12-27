import { isExtension } from './chrome';
import { usePomodoro } from '@/store/pomodoro';

/**
 * Keeps a Chrome alarm in step with the running timer, so the background worker can show a
 * desktop notification when it ends — even if no NexTab tab is open.
 * The alarm name carries the phase ("pomodoro:work"); every tab sets the same alarm, which is harmless.
 */
export function initPomodoroAlarm() {
  if (!isExtension || !chrome.alarms) return;
  let last = '';
  const apply = () => {
    const { running, endsAt, phase, notify } = usePomodoro.getState();
    const want = notify && running && endsAt && endsAt > Date.now() ? `pomodoro:${phase}@${endsAt}` : '';
    if (want === last) return;
    last = want;
    chrome.alarms.clear('pomodoro:work');
    chrome.alarms.clear('pomodoro:short');
    chrome.alarms.clear('pomodoro:long');
    if (want) chrome.alarms.create(`pomodoro:${phase}`, { when: endsAt! });
  };
  usePomodoro.subscribe(apply);
  apply();
}
