import type { UpdateContainer, UpdateRegistration } from './app-update';

export type ServiceWorkerContainerLike = {
  register(url: string, options: { scope: string }): Promise<UpdateRegistration>;
} & UpdateContainer;

export interface ServiceWorkerHost {
  readonly production: boolean;
  readonly baseUrl: string;
  readonly container: ServiceWorkerContainerLike | undefined;
  onLoad(listener: () => void): void;
}

/**
 * Registers `<base>sw.js` after load in production builds and hands the registration to `onRegistered`
 * (TASK-2.10). A failure is swallowed (TASK-2.4 A-4), and `onRegistered` is not called then. Playwright's
 * blocked service workers resolve with no registration; the throw that gives is swallowed too.
 */
export function registerServiceWorker(
  host: ServiceWorkerHost,
  onRegistered: (registration: UpdateRegistration, container: UpdateContainer) => void = () =>
    undefined,
): void {
  const { container } = host;
  if (!host.production || container === undefined) return;
  host.onLoad(() => {
    void container
      .register(`${host.baseUrl}sw.js`, { scope: host.baseUrl })
      .then((registration) => onRegistered(registration, container))
      .catch(() => undefined);
  });
}

export function browserServiceWorkerHost(): ServiceWorkerHost {
  return {
    production: import.meta.env.PROD,
    baseUrl: import.meta.env.BASE_URL,
    container: 'serviceWorker' in navigator ? navigator.serviceWorker : undefined,
    onLoad(listener) {
      if (document.readyState === 'complete') listener();
      else window.addEventListener('load', listener, { once: true });
    },
  };
}
