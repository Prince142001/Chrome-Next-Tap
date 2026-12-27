import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { initPomodoroAlarm } from './lib/pomodoroAlarm';
import { initSync } from './lib/sync';
import { hydrateStores } from './store/hydration';
import './styles/index.css';

// Wait for saved settings so the first paint already uses them (no flash of defaults).
hydrateStores().then(() => {
  initSync();
  initPomodoroAlarm();
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
