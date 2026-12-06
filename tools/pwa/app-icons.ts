import { Buffer } from 'node:buffer';
import { crc32, deflateSync } from 'node:zlib';

/** An RGB image: 3 bytes per pixel, row-major, `data.length === width * height * 3`. */
export interface Rgb {
  width: number;
  height: number;
  data: Uint8Array;
}

export interface AppIcon {
  file: string;
  /** Width and height of the PNG. */
  size: number;
  purpose: 'any' | 'apple';
}

/** The generated install icons (TASK-2.3 A-2, A-7). */
export const ICONS: readonly AppIcon[] = [
  { file: 'icons/icon-192.png', size: 192, purpose: 'any' },
  { file: 'icons/icon-512.png', size: 512, purpose: 'any' },
  { file: 'icons/apple-touch-icon-180.png', size: 180, purpose: 'apple' },
];

export const GLYPH_GRID = 20;

/** [x, y, width, height] in grid units: L stem, L foot, F stem, F top bar, F middle bar. */
export const GLYPH_RECTS: readonly (readonly [number, number, number, number])[] = [
  [3, 5, 2, 10],
  [3, 13, 6, 2],
  [11, 5, 2, 10],
  [11, 5, 6, 2],
  [11, 9, 5, 2],
];

function parseColour(value: string): [number, number, number] {
  if (!/^#[0-9a-f]{6}$/i.test(value)) throw new Error(`colour must be #rrggbb, got ${value}`);
  const n = Number.parseInt(value.slice(1), 16);
  return [(n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff];
}

/** A size × size image: every pixel `background`, then every GLYPH_RECTS cell `text`. Colours are '#rrggbb'. */
export function renderPlaceholder(size: number, background: string, text: string): Rgb {
  if (!Number.isInteger(size) || size <= 0) {
    throw new Error(`size must be a positive integer, got ${size}`);
  }
  const bg = parseColour(background);
  const fg = parseColour(text);
  const data = new Uint8Array(size * size * 3);
  for (let i = 0; i < size * size; i++) data.set(bg, i * 3);
  const px = (u: number) => Math.round((u * size) / GLYPH_GRID);
  for (const [x, y, w, h] of GLYPH_RECTS) {
    for (let row = px(y); row < px(y + h); row++) {
      for (let col = px(x); col < px(x + w); col++) data.set(fg, (row * size + col) * 3);
    }
  }
  return { width: size, height: size, data };
}

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function pngChunk(type: string, data: Uint8Array): Buffer {
  const typeAndData = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  const chunk = Buffer.alloc(typeAndData.length + 8);
  chunk.writeUInt32BE(data.length, 0);
  typeAndData.copy(chunk, 4);
  chunk.writeUInt32BE(crc32(typeAndData), typeAndData.length + 4);
  return chunk;
}

/** Deterministic 8-bit RGB PNG: signature, IHDR, one IDAT (filter 0 on every row, deflate level 9), IEND. */
export function encodePng(img: Rgb): Uint8Array {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(img.width, 0);
  header.writeUInt32BE(img.height, 4);
  header.set([8, 2, 0, 0, 0], 8);
  const stride = img.width * 3;
  const rows = Buffer.alloc(img.height * (stride + 1));
  for (let y = 0; y < img.height; y++) {
    rows.set(img.data.subarray(y * stride, (y + 1) * stride), y * (stride + 1) + 1);
  }
  return new Uint8Array(
    Buffer.concat([
      Buffer.from(PNG_SIGNATURE),
      pngChunk('IHDR', header),
      pngChunk('IDAT', deflateSync(rows, { level: 9 })),
      pngChunk('IEND', new Uint8Array(0)),
    ]),
  );
}
