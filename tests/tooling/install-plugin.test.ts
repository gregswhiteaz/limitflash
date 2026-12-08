import { Buffer } from 'node:buffer';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { crc32, inflateSync } from 'node:zlib';
import { encode } from 'jpeg-js';
import type { ResolvedConfig } from 'vite';
import { describe, expect, it } from 'vitest';
import {
  decodeLogo,
  encodePng,
  generateIcons,
  ICONS,
  padSquare,
  resizeArea,
  type Rgb,
} from '../../tools/pwa/app-icons';
import {
  appManifest,
  installHeadTags,
  installPlugin,
  LOGO_PATH,
} from '../../tools/pwa/install-plugin';
import { REPO_ROOT } from './support/sandbox';

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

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

/** A width x height grey JPEG made with jpeg-js (which takes RGBA). */
function jpeg(width: number, height: number): Uint8Array {
  return encode({ width, height, data: new Uint8Array(width * height * 4).fill(128) }, 90).data;
}

const hex = (img: Rgb, x: number, y: number) =>
  `#${Buffer.from(img.data.subarray((y * img.width + x) * 3, (y * img.width + x + 1) * 3)).toString('hex')}`;

type Emitted = Map<string, string | Uint8Array>;

/** Runs the plugin's build hooks with a fake emitFile and returns what it emitted. */
function runPlugin(config: { base: string; root: string }): { emitted: Emitted; tags: unknown } {
  const plugin = installPlugin();
  const emitted: Emitted = new Map();
  const context = {
    emitFile: (file: { fileName: string; source: string | Uint8Array }) => {
      emitted.set(file.fileName, file.source);
      return file.fileName;
    },
  };
  (plugin.configResolved as (config: ResolvedConfig) => void)(config as ResolvedConfig);
  const tags = (plugin.transformIndexHtml as () => unknown)();
  (plugin.generateBundle as unknown as (this: typeof context) => void).call(context);
  return { emitted, tags };
}

describe('install plugin', () => {
  it('installPlugin follows the configured base and emits the manifest and four logo icons', () => {
    const plugin = installPlugin();
    expect(plugin.name).toBe('limitflash-install');
    expect(plugin.apply).toBe('build');

    const { emitted, tags } = runPlugin({ base: '/other/', root: REPO_ROOT });

    expect(tags).toEqual(installHeadTags('/other/'));
    expect(installHeadTags('/other/').map((tag) => tag.attrs?.href)).toEqual([
      '/other/manifest.webmanifest',
      '/other/icons/apple-touch-icon-180.png',
    ]);
    expect([...emitted.keys()].sort()).toEqual([
      'icons/apple-touch-icon-180.png',
      'icons/icon-192.png',
      'icons/icon-512.png',
      'icons/icon-maskable-512.png',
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
    expect(manifest.icons.map((icon) => icon.src)).toEqual([
      '/other/icons/icon-192.png',
      '/other/icons/icon-512.png',
      '/other/icons/icon-maskable-512.png',
    ]);
    expect(manifest.icons.map((icon) => icon.purpose)).toEqual(['any', 'any', 'maskable']);
    const logo = decodeLogo(readFileSync(join(REPO_ROOT, LOGO_PATH)), LOGO_PATH);
    for (const { file, bytes } of generateIcons(logo)) {
      expect(emitted.get(file), file).toEqual(bytes);
    }
  });

  it('generateBundle fails naming the logo path when the logo is missing', () => {
    const root = mkdtempSync(join(tmpdir(), 'limitflash-no-logo-'));
    try {
      expect(() => runPlugin({ base: '/', root })).toThrow('src/assets/limitflash-logo.jpg');
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('decodeLogo reads a square JPEG and names the file when it cannot', () => {
    const img = decodeLogo(jpeg(4, 4), 'x.jpg');
    expect([img.width, img.height, img.data.length]).toEqual([4, 4, 48]);
    expect(() => decodeLogo(new Uint8Array([1, 2, 3]), 'x.jpg')).toThrow(
      'x.jpg is not a readable JPEG',
    );
    expect(() => decodeLogo(jpeg(4, 2), 'x.jpg')).toThrow('x.jpg must be square, got 4x2');
  });

  it('resizeArea, padSquare and generateIcons make each icon size from one image', () => {
    const square = {
      width: 2,
      height: 2,
      data: new Uint8Array([0, 0, 0, 255, 255, 255, 255, 0, 0, 0, 0, 255]),
    };
    expect(hex(resizeArea(square, 1), 0, 0)).toBe('#804080');
    expect(resizeArea(square, 2)).toEqual(square);

    const red = { width: 1, height: 1, data: new Uint8Array([255, 0, 0]) };
    const padded = padSquare(red, 3);
    expect([padded.width, padded.height]).toEqual([3, 3]);
    for (let y = 0; y < 3; y++) {
      for (let x = 0; x < 3; x++) {
        expect(hex(padded, x, y), `${x},${y}`).toBe(x === 1 && y === 1 ? '#ff0000' : '#000000');
      }
    }
    const four = { width: 4, height: 4, data: new Uint8Array(48) };
    expect(() => padSquare(four, 3)).toThrow('cannot pad a 4 px image into 3 px');

    const logo = { width: 512, height: 512, data: new Uint8Array(512 * 512 * 3).fill(200) };
    const icons = generateIcons(logo);
    expect(icons.map((icon) => icon.file)).toEqual(ICONS.map((icon) => icon.file));
    icons.forEach(({ file, bytes }, i) => {
      const size = ICONS[i]?.size ?? 0;
      expect([...bytes.subarray(0, 8)], file).toEqual(PNG_SIGNATURE);
      const ihdr = Buffer.from(bytes.subarray(16, 24));
      expect([ihdr.readUInt32BE(0), ihdr.readUInt32BE(4)], file).toEqual([size, size]);
    });
  });

  it('encodePng writes a valid deterministic PNG', () => {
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
