import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { createContainer } from './di/container';
import { createBrowserStorage } from './models/storage/KeyValueStorage';
import './styles/theme.css';
import './styles/global.css';

const services = createContainer({
  storage: createBrowserStorage(),
  // Small artificial latency in development so loading states are visible.
  latencyMs: import.meta.env.DEV ? 250 : 0,
});

const root = document.getElementById('root');
if (!root) throw new Error('Root element #root not found.');

createRoot(root).render(
  <StrictMode>
    <App services={services} />
  </StrictMode>,
);
