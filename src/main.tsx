import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { hydrateStores } from './store/hydration';
import './styles/index.css';

// Wait for saved settings so the first paint already uses them (no flash of defaults).
hydrateStores().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
