// One-off: draws src/assets/limitflash-logo.jpg from TLH Trainer's logo, plus a side-by-side preview
// (TASK-2.11 D-2). Not part of the build. Run from anywhere:
//   node tools/pwa/make-logo.ts [tlhLogoPath] [previewDir]
import { chromium } from '@playwright/test';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const tlhPath = resolve(process.argv[2] ?? join(ROOT, '../limitholdem/src/assets/tlh-logo.jpg'));
const previewDir = resolve(process.argv[3] ?? join(ROOT, 'doit/TASK-2.11/preview'));
const LOGO_OUT = join(ROOT, 'src/assets/limitflash-logo.jpg');

let tlh: Buffer;
try {
  tlh = readFileSync(tlhPath);
} catch {
  console.error(`cannot read ${tlhPath}`);
  process.exit(1);
}
const dataUrl = (type: string, bytes: Buffer) => `data:${type};base64,${bytes.toString('base64')}`;

// The inside of TLH's banner from its top edge to just above the tagline, traced from tlh-logo.jpg.
const WORDMARK_AREA =
  '70,251 446,251 434,300 426,345 428,353 446,357 435,397 75,397 66,354 77,344 90,309 89,300 73,299 70,268';
const BOLT = '256,417 266,417 260,428 268,428 251,449 255,435 247,435';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="chrome" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="0.45" stop-color="#e6e8ea"/>
      <stop offset="0.55" stop-color="#a4a9ae"/>
      <stop offset="1" stop-color="#dde0e3"/>
    </linearGradient>
    <linearGradient id="red" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#e8283f"/>
      <stop offset="1" stop-color="#a00c22"/>
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffe27a"/>
      <stop offset="1" stop-color="#d79a12"/>
    </linearGradient>
  </defs>
  <image href="${dataUrl('image/jpeg', tlh)}" width="512" height="512"/>
  <polygon points="${WORDMARK_AREA}" fill="#000000"/>
  <circle cx="256" cy="434" r="13" fill="#000000"/>
  <g font-family="'Arial Black', Impact, sans-serif" font-weight="900" text-anchor="middle"
     stroke="#111111" stroke-linejoin="round" paint-order="stroke">
    <text x="256" y="340" transform="skewX(-14) translate(75 0)" font-size="104" textLength="340"
          lengthAdjust="spacingAndGlyphs" fill="url(#chrome)" stroke-width="4">LIMIT</text>
    <text x="256" y="391" transform="skewX(-14) translate(93 0)" font-size="46" textLength="270"
          lengthAdjust="spacingAndGlyphs" fill="url(#red)" stroke-width="3">FLASH</text>
  </g>
  <polygon points="${BOLT}" fill="url(#gold)" stroke="#3a2a00" stroke-width="1"/>
</svg>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 512, height: 512 } });
  // Nothing may load over the network; the TLH logo is inlined as a data URL.
  await page.route('**/*', (route) => route.abort());
  const show = (body: string) =>
    page.setContent(`<!doctype html><body style="margin:0;background:#000">${body}</body>`);

  await show(svg);
  const logo = await page.screenshot({ type: 'jpeg', quality: 92 });
  mkdirSync(join(ROOT, 'src/assets'), { recursive: true });
  writeFileSync(LOGO_OUT, logo);

  await page.setViewportSize({ width: 1024, height: 512 });
  await show(
    `<img src="${dataUrl('image/jpeg', tlh)}" width="512" height="512" style="float:left">` +
      `<img src="${dataUrl('image/jpeg', logo)}" width="512" height="512" style="float:left">`,
  );
  mkdirSync(previewDir, { recursive: true });
  writeFileSync(join(previewDir, 'compare.png'), await page.screenshot({ type: 'png' }));
} finally {
  await browser.close();
}
console.log(`wrote ${LOGO_OUT} and ${join(previewDir, 'compare.png')}`);
