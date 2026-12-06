import { Buffer } from 'node:buffer';
import { crc32, inflateSync } from 'node:zlib';
import type { ResolvedConfig } from 'vite';
import { describe, expect, it } from 'vitest';
import { encodePng, ICONS, renderPlaceholder } from '../../tools/pwa/app-icons';
import {
  appManifest,
  ICON_BACKGROUND,
  ICON_TEXT,
  installHeadTags,
  installPlugin,
} from '../../tools/pwa/install-plugin';

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const BG = '#2f6b4f';
const FG = '#f2f3f5';

// Spec §5 worked example: rows 5-14 of the 20 px icon (`#` text, `.` background); other rows are background.
const LF_ROWS = [
  '...##......######...',
  '...##......##.......',
  '...##......#####....',
  '...##......##.......',
  '...######..##.......',
].flatMap((row) => [row, row]);
const LF_20 = [
  ...Array<string>(5).fill('.'.repeat(20)),
  ...LF_ROWS,
  ...Array<string>(5).fill('.'.repeat(20)),
];

interface Chunk {
  type: string;
  data: Buffer;
  crc: number;
}

function pngChunks(png: Uint8Array): Chunk[] {
  const bytes = Buffer.from(png);
  const chunks: Chunk[] = [];
  for (let at = 8; at < bytes.length;) {
    const length = bytes.readUInt32BE(at);
    chunks.push({
      type: bytes.toString('latin1', at + 4, at + 8),
      data: bytes.subarray(at + 8, at + 8 + length),
      crc: bytes.readUInt32BE(at + 8 + length),
    });
    at += length + 12;
  }
  return chunks;
}

/** One string per row, `#` where the pixel is FG and `.` where it is BG. */
function pixelMap(img: { width: number; height: number; data: Uint8Array }): string[] {
  const fg = Buffer.from(FG.slice(1), 'hex');
  const bg = Buffer.from(BG.slice(1), 'hex');
  const rows: string[] = [];
  for (let y = 0; y < img.height; y++) {
    let row = '';
    for (let x = 0; x < img.width; x++) {
      const pixel = Buffer.from(
        img.data.subarray((y * img.width + x) * 3, (y * img.width + x + 1) * 3),
      );
      row += pixel.equals(fg) ? '#' : pixel.equals(bg) ? '.' : '?';
    }
    rows.push(row);
  }
  return rows;
}

const textPixels = (rows: string[]) => rows.join('').split('#').length - 1;

describe('install plugin', () => {
  it('installPlugin follows the configured base and emits the manifest and three icons', () => {
    const plugin = installPlugin();
    expect(plugin.name).toBe('limitflash-install');
    expect(plugin.apply).toBe('build');

    const emitted = new Map<string, string | Uint8Array>();
    const context = {
      emitFile: (file: { fileName: string; source: string | Uint8Array }) => {
        emitted.set(file.fileName, file.source);
        return file.fileName;
      },
    };
    (plugin.configResolved as (config: ResolvedConfig) => void)({
      base: '/other/',
    } as ResolvedConfig);
    const tags = (plugin.transformIndexHtml as () => unknown)();
    (plugin.generateBundle as unknown as (this: typeof context) => void).call(context);

    expect(tags).toEqual(installHeadTags('/other/'));
    expect(installHeadTags('/other/').map((tag) => tag.attrs?.href)).toEqual([
      '/other/manifest.webmanifest',
      '/other/icons/apple-touch-icon-180.png',
    ]);
    expect([...emitted.keys()].sort()).toEqual([
      'icons/apple-touch-icon-180.png',
      'icons/icon-192.png',
      'icons/icon-512.png',
      'manifest.webmanifest',
    ]);
    const manifest = JSON.parse(String(emitted.get('manifest.webmanifest'))) as ReturnType<
      typeof appManifest
    >;
    expect(manifest).toEqual(appManifest('/other/'));
    expect([manifest.start_url, manifest.scope, manifest.id]).toEqual([
      '/other/',
      '/other/',
      '/other/',
    ]);
    for (const icon of manifest.icons)
      expect(icon.src.startsWith('/other/icons/'), icon.src).toBe(true);
    for (const { file, size } of ICONS) {
      expect(emitted.get(file), file).toEqual(
        encodePng(renderPlaceholder(size, ICON_BACKGROUND, ICON_TEXT)),
      );
    }
  });

  it('renderPlaceholder draws LF on the grid and encodePng writes a valid deterministic PNG', () => {
    const small = pixelMap(renderPlaceholder(20, BG, FG));
    expect(small).toEqual(LF_20);
    expect(textPixels(small)).toBe(62);
    expect(textPixels(pixelMap(renderPlaceholder(180, BG, FG)))).toBe(5022);

    expect(() => renderPlaceholder(0, BG, FG)).toThrow('size must be a positive integer, got 0');
    expect(() => renderPlaceholder(20, 'green', FG)).toThrow('colour must be #rrggbb, got green');

    const image = { width: 2, height: 1, data: new Uint8Array([255, 0, 0, 0, 255, 0]) };
    const png = encodePng(image);
    expect([...png.subarray(0, 8)]).toEqual(PNG_SIGNATURE);
    const chunks = pngChunks(png);
    expect(chunks.map((chunk) => chunk.type)).toEqual(['IHDR', 'IDAT', 'IEND']);
    const [{ data: ihdr }, { data: idat }] = chunks as [Chunk, Chunk, Chunk];
    expect([ihdr.readUInt32BE(0), ihdr.readUInt32BE(4), ...ihdr.subarray(8)]).toEqual([
      2, 1, 8, 2, 0, 0, 0,
    ]);
    for (const chunk of chunks) {
      expect(chunk.crc, chunk.type).toBe(
        crc32(Buffer.concat([Buffer.from(chunk.type, 'latin1'), chunk.data])),
      );
    }
    expect([...inflateSync(idat)]).toEqual([0, 255, 0, 0, 0, 255, 0]);
    expect(encodePng(image)).toEqual(png);
  });
});
