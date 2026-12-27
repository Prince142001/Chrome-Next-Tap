/// <reference types="chrome" />
// Service worker: shows the Pomodoro "session finished" notification. Self-contained (no app imports).

const MESSAGES: Record<string, { title: string; message: string }> = {
  work: { title: 'Focus session complete', message: 'Nice work — time for a break.' },
  short: { title: 'Break’s over', message: 'Ready for the next focus session?' },
  long: { title: 'Long break’s over', message: 'Recharged? Let’s start a new round.' },
};

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (!alarm.name.startsWith('pomodoro:')) return;
  const granted = await chrome.permissions.contains({ permissions: ['notifications'] });
  if (!granted) return;
  const text = MESSAGES[alarm.name.slice('pomodoro:'.length)] ?? MESSAGES.work;
  chrome.notifications.create('pomodoro', {
    type: 'basic',
    iconUrl: 'icons/icon128.png',
    title: text.title,
    message: text.message,
    priority: 2,
  });
});

// Clicking the notification opens a new tab (which is NexTab).
chrome.notifications?.onClicked.addListener((id) => {
  if (id !== 'pomodoro') return;
  chrome.notifications.clear(id);
  chrome.tabs.create({});
});
