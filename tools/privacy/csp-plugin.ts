import type { Plugin } from 'vite';

/** The production Content-Security-Policy (TASK-2.8 D-1): everything from the app's own origin only. */
export const CONTENT_SECURITY_POLICY =
  "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'";

const CHARSET_META = '<meta charset="UTF-8" />';

/** Inserts the CSP meta directly after the single `<meta charset="UTF-8" />` (D-2); throws without exactly one. */
export function injectCsp(html: string): string {
  const parts = html.split(CHARSET_META);
  if (parts.length !== 2) {
    throw new Error(
      'index.html must contain exactly one <meta charset="UTF-8" /> to anchor the Content-Security-Policy',
    );
  }
  const meta = `<meta http-equiv="Content-Security-Policy" content="${CONTENT_SECURITY_POLICY}" />`;
  return parts.join(`${CHARSET_META}\n    ${meta}`);
}

/**
 * Adds the CSP meta to the built index.html only: the dev server needs inline scripts and `<style>` for HMR.
 * It runs in transformIndexHtml, before precachePlugin hashes the written files (D-3).
 */
export function cspPlugin(): Plugin {
  return {
    name: 'limitflash-csp',
    apply: 'build',
    transformIndexHtml(html) {
      return injectCsp(html);
    },
  };
}
