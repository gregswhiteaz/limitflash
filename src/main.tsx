import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { sharedAppUpdate } from './pwa/app-update';
import { browserServiceWorkerHost, registerServiceWorker } from './pwa/register-service-worker';
import { browserPersist, requestPersistenceOnce } from './storage/persistent-storage';
import { sharedProgressStore } from './storage/progress-store';
import { App } from './ui/App';
import { StorageGate } from './ui/StorageGate';
import { AppUpdateProvider } from './ui/UpdateNotice';
import './ui/app.css';

const root = document.getElementById('root');
if (!root) {
  throw new Error('Missing #root element');
}
createRoot(root).render(
  <StrictMode>
    <AppUpdateProvider update={sharedAppUpdate()}>
      <StorageGate>
        <App />
      </StorageGate>
    </AppUpdateProvider>
  </StrictMode>,
);

void requestPersistenceOnce(sharedProgressStore(), browserPersist(navigator));

registerServiceWorker(browserServiceWorkerHost(), (registration, container) =>
  sharedAppUpdate().watch(registration, container),
);
