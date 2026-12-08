import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { inflateSync } from 'node:zlib';
import { decode as decodeJpeg } from 'jpeg-js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { appManifest } from '../../tools/pwa/install-plugin';
import { REPO_ROOT, sandboxEnv, TOOLING_TIMEOUT_MS } from './support/sandbox';

const BASE = '/limitflash/';
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const MANIFEST_LINK = '<link rel="manifest" href="/limitflash/manifest.webmanifest">';
const APPLE_LINK =
  '<link rel="apple-touch-icon" href="/limitflash/icons/apple-touch-icon-180.png">';
// The TASK-2.3 placeholder's colours, kept to prove no icon is still the "LF" placeholder.
const ICON_BACKGROUND = '#2f6b4f';
const ICON_TEXT = '#f2f3f5';
const LOGO_FILE = 'src/assets/limitflash-logo.jpg';
const MASKABLE_CONTENT = 410;
const MASKABLE_OFFSET = 51;
const SAFE_RADIUS = 204.8;
const MANIFEST_COLOR = '#0e0f12';
const ICON_SIZES = {
  'apple-touch-icon-180.png': 180,
  'icon-192.png': 192,
  'icon-512.png': 512,
  'icon-maskable-512.png': 512,
} as const;
// Grid units (20 × 20) of the "LF" glyph (TASK-2.3 spec §5).
const TEXT_POINTS: [number, number][] = [
  [4, 10],
  [8, 14],
  [12, 10],
  [16, 6],
  [15, 10],
];
const BACKGROUND_POINTS: [number, number][] = [
  [0.5, 0.5],
  [19.5, 19.5],
  [7, 9],
  [15, 8],
  [15, 13],
  [10, 10],
];

type Manifest = ReturnType<typeof appManifest>;

const occurrences = (text: string, part: string) => text.split(part).length - 1;

function chunks(png: Buffer): { type: string; data: Buffer }[] {
  const found: { type: string; data: Buffer }[] = [];
  for (let at = 8; at < png.length;) {
    const length = png.readUInt32BE(at);
    found.push({
      type: png.toString('latin1', at + 4, at + 8),
      data: png.subarray(at + 8, at + 8 + length),
    });
    at += length + 12;
  }
  return found;
}

function ihdrSize(png: Buffer): string {
  return `${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`;
}

/** Pixel lookup for an 8-bit RGB PNG whose rows all use filter 0. */
function decode(png: Buffer): {
  size: number;
  colourAt: (x: number, y: number) => string;
  pixel: (x: number, y: number) => Buffer;
} {
  const all = chunks(png);
  const [ihdr] = all.filter((c) => c.type === 'IHDR').map((c) => c.data);
  if (!ihdr) throw new Error('no IHDR chunk');
  expect([ihdr[8], ihdr[9]]).toEqual([8, 2]);
  const size = ihdr.readUInt32BE(0);
  const raw = inflateSync(Buffer.concat(all.filter((c) => c.type === 'IDAT').map((c) => c.data)));
  const stride = size * 3 + 1;
  expect(raw.length).toBe(size * stride);
  for (let y = 0; y < size; y++) expect(raw[y * stride], `filter byte of row ${y}`).toBe(0);
  const pixel = (x: number, y: number) =>
    raw.subarray(y * stride + 1 + x * 3, y * stride + 4 + x * 3);
  const colourAt = (x: number, y: number) => `#${pixel(x, y).toString('hex')}`;
  return { size, colourAt, pixel };
}

/** The committed logo, decoded independently of tools/ (TASK-2.11 §5). */
function readLogo(): { size: number; pixel: (x: number, y: number) => Uint8Array } {
  const logo = decodeJpeg(readFileSync(join(REPO_ROOT, LOGO_FILE)), {
    useTArray: true,
    formatAsRGBA: false,
  });
  expect(logo.width).toBe(logo.height);
  const pixel = (x: number, y: number) =>
    logo.data.subarray((y * logo.width + x) * 3, (y * logo.width + x + 1) * 3);
  return { size: logo.width, pixel };
}

/** Per-channel mean absolute difference between an icon region and the logo sampled at the matching point. */
function meanDifference(
  icon: ReturnType<typeof decode>,
  logo: ReturnType<typeof readLogo>,
  offset: number,
  content: number,
): number[] {
  const sums = [0, 0, 0];
  for (let y = 0; y < content; y++) {
    for (let x = 0; x < content; x++) {
      const got = icon.pixel(x + offset, y + offset);
      const want = logo.pixel(
        Math.floor(((x + 0.5) * logo.size) / content),
        Math.floor(((y + 0.5) * logo.size) / content),
      );
      for (let c = 0; c < 3; c++)
        sums[c] = (sums[c] ?? 0) + Math.abs((got[c] ?? 0) - (want[c] ?? 0));
    }
  }
  return sums.map((sum) => sum / (content * content));
}

// TASK-2.3 / TASK-2.11: the production build is installable under /limitflash/ with the LimitFlash logo icons.
describe('installable production build', () => {
  let outDir = '';
  let manifest: Manifest;
  let html = '';

  beforeAll(() => {
    outDir = mkdtempSync(join(tmpdir(), 'limitflash-install-build-'));
    // The real production build: no Vitest, test-group or NODE_ENV=test variables.
    const env = sandboxEnv({});
    delete env.NODE_ENV;
    const result = spawnSync('npm', ['run', 'build', '--', '--outDir', outDir, '--emptyOutDir'], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      timeout: TOOLING_TIMEOUT_MS,
      env,
    });
    expect(result.status, result.stdout + result.stderr).toBe(0);
    manifest = JSON.parse(readFileSync(join(outDir, 'manifest.webmanifest'), 'utf8')) as Manifest;
    html = readFileSync(join(outDir, 'index.html'), 'utf8');
  }, TOOLING_TIMEOUT_MS);

  afterAll(() => {
    rmSync(outDir, { recursive: true, force: true });
  });

  const fileFor = (url: string) => join(outDir, url.slice(BASE.length));
  const linkHrefs = (rels: string[]) =>
    [...html.matchAll(/<link\s+rel="([^"]*)"\s+href="([^"]*)"/g)]
      .filter(([, rel = '']) => rels.includes(rel))
      .map(([, , href = '']) => href);

  it('the built manifest names LimitFlash, is standalone and lists the 192, 512 and maskable 512 px logo icons, and index.html links the 180 px apple-touch-icon', () => {
    expect(manifest.name).toBe('LimitFlash');
    expect(manifest.short_name).toBe('LimitFlash');
    expect(manifest.display).toBe('standalone');
    expect(manifest.icons).toEqual([
      {
        src: '/limitflash/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/limitflash/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/limitflash/icons/icon-maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ]);
    for (const icon of manifest.icons) {
      const png = readFileSync(fileFor(icon.src));
      expect([...png.subarray(0, 8)], icon.src).toEqual(PNG_SIGNATURE);
      expect(ihdrSize(png), icon.src).toBe(icon.sizes);
    }
    const headEnd = html.indexOf('</head>');
    for (const link of [MANIFEST_LINK, APPLE_LINK]) {
      expect(occurrences(html, link), link).toBe(1);
      expect(html.indexOf(link), link).toBeLessThan(headEnd);
    }
    expect(ihdrSize(readFileSync(join(outDir, 'icons/apple-touch-icon-180.png')))).toBe('180x180');
  });

  it('every icon the manifest or index.html names exists and the icons are exactly 180, 192, 512 and maskable 512 px', () => {
    const urls = [
      ...manifest.icons.map((icon) => icon.src),
      ...linkHrefs(['apple-touch-icon', 'icon', 'manifest']),
    ];
    expect(urls.length).toBe(5);
    for (const url of urls) {
      expect(url.startsWith(BASE), url).toBe(true);
      expect(existsSync(fileFor(url)), url).toBe(true);
    }
    const pngs = readdirSync(join(outDir, 'icons'))
      .filter((file) => file.endsWith('.png'))
      .sort();
    expect(pngs).toEqual([
      'apple-touch-icon-180.png',
      'icon-192.png',
      'icon-512.png',
      'icon-maskable-512.png',
    ]);
    for (const file of pngs) {
      const size = ICON_SIZES[file as keyof typeof ICON_SIZES];
      expect(ihdrSize(readFileSync(join(outDir, 'icons', file))), file).toBe(`${size}x${size}`);
    }
  });

  it('each icon is the LimitFlash logo at its size and the maskable icon keeps the art inside the safe zone', () => {
    const logo = readLogo();
    expect(logo.size).toBe(512);
    for (const file of ['apple-touch-icon-180.png', 'icon-192.png', 'icon-512.png'] as const) {
      const icon = decode(readFileSync(join(outDir, 'icons', file)));
      expect(icon.size, file).toBe(ICON_SIZES[file]);
      for (const mean of meanDifference(icon, logo, 0, icon.size)) {
        expect(mean, file).toBeLessThanOrEqual(12);
      }
    }
    const full = decode(readFileSync(join(outDir, 'icons/icon-512.png')));
    for (let y = 0; y < 512; y++) {
      for (let x = 0; x < 512; x++) {
        if (!full.pixel(x, y).equals(logo.pixel(x, y))) {
          expect.fail(`icon-512.png differs from the logo at ${x},${y}`);
        }
      }
    }

    const maskable = decode(readFileSync(join(outDir, 'icons/icon-maskable-512.png')));
    expect(maskable.size).toBe(512);
    for (const mean of meanDifference(maskable, logo, MASKABLE_OFFSET, MASKABLE_CONTENT)) {
      expect(mean, 'icon-maskable-512.png').toBeLessThanOrEqual(12);
    }
    const inContent = (v: number) => v >= MASKABLE_OFFSET && v < MASKABLE_OFFSET + MASKABLE_CONTENT;
    for (let y = 0; y < 512; y++) {
      for (let x = 0; x < 512; x++) {
        const px = maskable.pixel(x, y);
        if (!(inContent(x) && inContent(y)) && maskable.colourAt(x, y) !== '#000000') {
          expect.fail(`maskable padding at ${x},${y} is ${maskable.colourAt(x, y)}, not #000000`);
        }
        if (Math.hypot(x + 0.5 - 256, y + 0.5 - 256) > SAFE_RADIUS && Math.max(...px) > 48) {
          expect.fail(
            `maskable art outside the safe zone at ${x},${y}: ${maskable.colourAt(x, y)}`,
          );
        }
      }
    }
  });

  it('no icon is the LF placeholder', () => {
    for (const file of Object.keys(ICON_SIZES)) {
      const { size, colourAt } = decode(readFileSync(join(outDir, 'icons', file)));
      const colours = new Set<string>();
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) colours.add(colourAt(x, y));
      expect([...colours].sort(), file).not.toEqual([ICON_BACKGROUND, ICON_TEXT].sort());
      expect(colours.size, file).toBeGreaterThan(16);
      const at = ([u, v]: [number, number]) =>
        colourAt(Math.floor((u * size) / 20), Math.floor((v * size) / 20));
      const lfPoints = [
        ...TEXT_POINTS.map((point) => at(point) === ICON_TEXT),
        ...BACKGROUND_POINTS.map((point) => at(point) === ICON_BACKGROUND),
      ];
      expect(lfPoints.length).toBe(11);
      expect(lfPoints.every(Boolean), `${file} matches every LF sample point`).toBe(false);
    }
  });

  it('start_url, scope and id are /limitflash/ and every install URL is under it', () => {
    expect(manifest.start_url).toBe(BASE);
    expect(manifest.scope).toBe(BASE);
    expect(manifest.id).toBe(BASE);
    const hrefs = linkHrefs(['manifest', 'apple-touch-icon']);
    expect(hrefs.length).toBe(2);
    const urls = [
      manifest.id,
      manifest.start_url,
      manifest.scope,
      ...manifest.icons.map((i) => i.src),
      ...hrefs,
    ];
    for (const url of urls) expect(url, url).toMatch(/^\/limitflash\//);
    expect(manifest.background_color).toBe(MANIFEST_COLOR);
    expect(manifest.theme_color).toBe(MANIFEST_COLOR);
  });
});
