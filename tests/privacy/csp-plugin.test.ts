import { readFileSync } from 'node:fs';
import type { IndexHtmlTransformHook } from 'vite';
import { describe, expect, it } from 'vitest';
import { CONTENT_SECURITY_POLICY, cspPlugin, injectCsp } from '../../tools/privacy/csp-plugin';

const SOURCE_HTML = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
const CHARSET = '<meta charset="UTF-8" />';
const CSP_LINE = `    <meta http-equiv="Content-Security-Policy" content="${CONTENT_SECURITY_POLICY}" />`;
const ANCHOR_ERROR =
  'index.html must contain exactly one <meta charset="UTF-8" /> to anchor the Content-Security-Policy';

describe('csp plugin', () => {
  it('injectCsp adds the CSP meta right after the charset meta and changes nothing else', () => {
    expect(CONTENT_SECURITY_POLICY).toBe(
      "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'",
    );
    const lines = injectCsp(SOURCE_HTML).split('\n');
    const charsetAt = lines.findIndex((line) => line.trim() === CHARSET);
    expect(charsetAt).toBeGreaterThanOrEqual(0);
    expect(lines[charsetAt + 1]).toBe(CSP_LINE);
    lines.splice(charsetAt + 1, 1);
    expect(lines.join('\n')).toBe(SOURCE_HTML);
  });

  it('injectCsp throws without exactly one charset meta', () => {
    expect(() => injectCsp(SOURCE_HTML.replace(CHARSET, ''))).toThrow(new Error(ANCHOR_ERROR));
    expect(() => injectCsp(SOURCE_HTML.replace(CHARSET, `${CHARSET}\n    ${CHARSET}`))).toThrow(
      new Error(ANCHOR_ERROR),
    );
  });

  it('cspPlugin runs at build time and injects the policy', () => {
    const plugin = cspPlugin();
    expect(plugin.name).toBe('limitflash-csp');
    expect(plugin.apply).toBe('build');
    const transform = plugin.transformIndexHtml as IndexHtmlTransformHook;
    expect(transform.call(undefined as never, SOURCE_HTML, undefined as never)).toBe(
      injectCsp(SOURCE_HTML),
    );
  });
});
