import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import manifest from './full-ring.manifest.json';

const SHA256 = '985159dcadaa124f6abd45b1eb0cc90be4ead99472f9e2a544685c86e40edcf5';
const chartBytes = readFileSync(new URL('./full-ring.json', import.meta.url));

const sha256 = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex');

function expectChecksumMatches(bytes: Uint8Array): void {
  expect(sha256(bytes), `chart SHA-256 must equal the manifest's ${manifest.sha256}`).toBe(
    manifest.sha256,
  );
}

it('bundled chart is format tlh-preflop-chart version 1 and matches the manifest SHA-256', () => {
  expect(sha256(chartBytes)).toBe(SHA256);
  const chart = JSON.parse(chartBytes.toString('utf8')) as { format: unknown; version: unknown };
  expect(chart.format).toBe('tlh-preflop-chart');
  expect(chart.version).toBe(1);
  expect(manifest).toEqual({
    source: 'limitholdem/src/advice/charts/full-ring.json',
    format: 'tlh-preflop-chart',
    version: 1,
    sha256: SHA256,
  });
  expectChecksumMatches(chartBytes);
});

it('a one-byte change to the chart fails the checksum check', () => {
  const copy = Uint8Array.from(chartBytes);
  copy[1000] = (copy[1000] as number) ^ 0x01;
  expect(sha256(copy)).not.toBe(manifest.sha256);
  expect(() => expectChecksumMatches(copy)).toThrow(manifest.sha256);
  expect(sha256(readFileSync(new URL('./full-ring.json', import.meta.url)))).toBe(SHA256);
});
