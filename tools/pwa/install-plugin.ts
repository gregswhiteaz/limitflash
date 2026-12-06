import type { HtmlTagDescriptor, Plugin } from 'vite';
import { encodePng, ICONS, renderPlaceholder } from './app-icons';

export const MANIFEST_FILE = 'manifest.webmanifest';
export const APPLE_TOUCH_ICON = 'icons/apple-touch-icon-180.png';
// App colours until the palette lands (TASK-2.15); TASK-2.3 D-5 / Q-1.
export const ICON_BACKGROUND = '#2f6b4f';
export const ICON_TEXT = '#f2f3f5';
export const MANIFEST_COLOR = '#0e0f12';

/** The web app manifest; every URL is under Vite's `base` (D-4). */
export function appManifest(base: string) {
  return {
    id: base,
    name: 'LimitFlash' as const,
    short_name: 'LimitFlash' as const,
    start_url: base,
    scope: base,
    display: 'standalone' as const,
    background_color: MANIFEST_COLOR,
    theme_color: MANIFEST_COLOR,
    icons: ICONS.filter((icon) => icon.purpose === 'any').map((icon) => ({
      src: base + icon.file,
      sizes: `${icon.size}x${icon.size}`,
      type: 'image/png' as const,
      purpose: 'any' as const,
    })),
  };
}

export function installHeadTags(base: string): HtmlTagDescriptor[] {
  return [
    { tag: 'link', attrs: { rel: 'manifest', href: base + MANIFEST_FILE }, injectTo: 'head' },
    {
      tag: 'link',
      attrs: { rel: 'apple-touch-icon', href: base + APPLE_TOUCH_ICON },
      injectTo: 'head',
    },
  ];
}

/** Emits the manifest and the placeholder icons, and links them from index.html (build only, A-3). */
export function installPlugin(): Plugin {
  let base = '/';
  return {
    name: 'limitflash-install',
    apply: 'build',
    configResolved(config) {
      base = config.base;
    },
    transformIndexHtml: () => installHeadTags(base),
    generateBundle() {
      for (const { file, size } of ICONS) {
        this.emitFile({
          type: 'asset',
          fileName: file,
          source: encodePng(renderPlaceholder(size, ICON_BACKGROUND, ICON_TEXT)),
        });
      }
      this.emitFile({
        type: 'asset',
        fileName: MANIFEST_FILE,
        source: `${JSON.stringify(appManifest(base), null, 2)}\n`,
      });
    },
  };
}
