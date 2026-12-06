import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { browserServiceWorkerHost, registerServiceWorker } from './pwa/register-service-worker';
import { browserPersist, requestPersistenceOnce } from './storage/persistent-storage';
import { sharedProgressStore } from './storage/progress-store';
import { App } from './ui/App';
import './ui/app.css';

const root = document.getElementById('root');
if (!root) {
  throw new Error('Missing #root element');
}
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

void requestPersistenceOnce(sharedProgressStore(), browserPersist(navigator));

registerServiceWorker(browserServiceWorkerHost());
