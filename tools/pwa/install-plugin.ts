import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { HtmlTagDescriptor, Plugin } from 'vite';
import { decodeLogo, generateIcons, ICONS } from './app-icons';

/** The only image the icons are made from (TASK-2.11). */
export const LOGO_PATH = 'src/assets/limitflash-logo.jpg';
export const MANIFEST_FILE = 'manifest.webmanifest';
export const APPLE_TOUCH_ICON = 'icons/apple-touch-icon-180.png';
// App colours until the palette lands (TASK-2.15); TASK-2.3 D-5 / Q-1.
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
    icons: ICONS.filter((icon) => icon.purpose !== 'apple').map((icon) => ({
      src: base + icon.file,
      sizes: `${icon.size}x${icon.size}`,
      type: 'image/png' as const,
      purpose: icon.purpose,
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

/** Emits the manifest and the icons generated from the logo, and links them from index.html (build only, A-3). */
export function installPlugin(): Plugin {
  let base = '/';
  let root = '';
  return {
    name: 'limitflash-install',
    apply: 'build',
    configResolved(config) {
      base = config.base;
      root = config.root;
    },
    transformIndexHtml: () => installHeadTags(base),
    generateBundle() {
      const logo = decodeLogo(readFileSync(resolve(root, LOGO_PATH)), LOGO_PATH);
      for (const { file, bytes } of generateIcons(logo)) {
        this.emitFile({ type: 'asset', fileName: file, source: bytes });
      }
      this.emitFile({
        type: 'asset',
        fileName: MANIFEST_FILE,
        source: `${JSON.stringify(appManifest(base), null, 2)}\n`,
      });
    },
  };
}
