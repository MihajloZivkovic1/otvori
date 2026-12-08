// Renders the raster assets with the Chrome that is already on the machine (no npm dependency):
//   public/og.png + public/og-en.png (1200×630), public/icon-192.png, public/icon-512.png, app/apple-icon.png (180), app/favicon.ico (48).
// Run: npm run assets            (CHROME_PATH=/path/to/chrome if it is not in the default place)
// The Open Graph headlines repeat the hero titles of content/sr.ts and content/en.ts — keep `OG` below in step with them.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// One share image per language. `lines` is the hero headline (the last entries in terracotta, like on the page).
const OG = {
  sr: {
    out: 'public/og.png',
    size: 78,
    lines: [
      { text: 'Meni koji sam prima', accent: false },
      { text: 'narudžbine sa stola.', accent: true },
    ],
    underline: 700,
    tagline: 'Skeniraj. Otvori. Naruči.',
    cover: 'Meni',
    table: 'Sto 7',
  },
  en: {
    out: 'public/og-en.png',
    size: 78,
    lines: [
      { text: 'The menu that takes', accent: false },
      { text: 'orders at the table.', accent: true },
    ],
    underline: 660,
    tagline: 'Scan. Open. Order.',
    cover: 'Menu',
    table: 'Table 7',
  },
};
const DOMAIN = 'otvori.menu';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const chrome =
  process.env.CHROME_PATH ??
  (process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'google-chrome');

const wordmarkSource = await fs.readFile(path.join(root, 'components/brand/wordmark-path.ts'), 'utf8');
const WORDMARK = /WORDMARK_PATH =\s*"([^"]+)"/.exec(wordmarkSource)?.[1] ?? '';

const mark = (colour) =>
  `<path d="M23 6H9a3 3 0 0 0-3 3v14a3 3 0 0 0 3 3h14" fill="none" stroke="${colour}" stroke-width="3.2" stroke-linejoin="round"/>` +
  `<rect x="11.3" y="12" width="8" height="8" rx="1.5" fill="${colour}"/><path d="M24.5 6.4 30 2.2v27.6l-5.5-4.2z" fill="${colour}"/>`;

const page = (width, height, body, fonts = false) => `<!doctype html><html><head><meta charset="utf-8">
${fonts ? '<link href="https://fonts.googleapis.com/css2?family=Fraunces:wght@500;560&family=Instrument+Sans:wght@500;600&display=block" rel="stylesheet">' : ''}
<style>html,body{margin:0;width:${width}px;height:${height}px;overflow:hidden;background:transparent}svg{display:block}</style></head><body>${body}</body></html>`;

const icon = (size, radius = 7) =>
  page(
    size,
    size,
    `<svg width="${size}" height="${size}" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><rect width="32" height="32" rx="${radius}" fill="#a94a24"/><g transform="translate(4 4) scale(.75)">${mark('#fffcf6')}</g></svg>`,
  );

const og = ({ size, lines, underline, tagline, cover, table }) => {
  const gap = Math.round(size * 1.13);
  const first = lines.length === 2 ? 290 : 250;
  const last = first + gap * (lines.length - 1);
  const headline = lines
    .map(
      (line, index) =>
        `<text x="80" y="${first + gap * index}" font-family="Fraunces,Georgia,serif" font-size="${size}" font-weight="560" letter-spacing="${-size * 0.03}" fill="${line.accent ? '#8f3d1c' : '#1f1a15'}">${line.text}</text>`,
    )
    .join('\n');
  return page(
    1200,
    630,
    `<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
<rect width="1200" height="630" fill="#f6efe3"/>
<path d="M770 630V330a215 215 0 0 1 430 0v300z" fill="#ede2cf"/>
<circle cx="1120" cy="110" r="58" fill="#e0b04c" opacity=".75"/>
<g transform="translate(80 70)"><g transform="scale(1.5)" >${mark('#1f1a15')}</g><g transform="translate(68 40) scale(.4)"><path d="${WORDMARK}" fill="#1f1a15"/></g></g>
${headline}
<path d="M82 ${last + 20}c${underline / 6.1}-10 ${underline / 2.66} 8 ${underline / 1.75} 0s${underline / 3.6}-9 ${underline / 2.34} 1" fill="none" stroke="#a94a24" stroke-opacity=".7" stroke-width="5" stroke-linecap="round"/>
<text x="80" y="${last + 108}" font-family="'Instrument Sans',sans-serif" font-size="32" font-weight="500" fill="#4a4238">${tagline}</text>
<text x="80" y="570" font-family="'Instrument Sans',sans-serif" font-size="26" font-weight="600" letter-spacing="1" fill="#6b6155">${DOMAIN}</text>
<g transform="translate(852 96)">
  <rect width="250" height="470" rx="44" fill="#172c23"/>
  <rect x="12" y="12" width="226" height="446" rx="34" fill="none" stroke="#e0b04c" stroke-opacity=".5"/>
  <g transform="translate(105 44) scale(1.25)">${mark('#e0b04c')}</g>
  <text x="125" y="252" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-size="62" font-weight="500" fill="#f6efe3">${cover}</text>
  <rect x="119" y="280" width="12" height="12" transform="rotate(45 125 286)" fill="#e0b04c"/>
  <rect x="56" y="372" width="138" height="50" rx="12" fill="#f6efe3"/>
  <text x="125" y="405" text-anchor="middle" font-family="'Instrument Sans',sans-serif" font-size="22" font-weight="600" fill="#1f1a15">${table}</text>
</g>
</svg>`,
    true,
  );
};

const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'otvori-assets-'));

async function shoot(name, html, width, height, out, transparent = false) {
  const file = path.join(tmp, `${name}.html`);
  await fs.writeFile(file, html);
  execFileSync(
    chrome,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      ...(transparent ? ['--default-background-color=00000000'] : []),
      `--window-size=${width},${height}`,
      '--virtual-time-budget=8000',
      `--screenshot=${out}`,
      pathToFileURL(file).href,
    ],
    { stdio: 'ignore' },
  );
  const { size } = await fs.stat(out);
  console.log('wrote', path.relative(root, out), `${Math.round(size / 1024)} KB`);
}

/** A .ico file is a small header in front of a PNG. */
async function pngToIco(png, out, size) {
  const data = await fs.readFile(png);
  const header = Buffer.alloc(22);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(1, 4); // one image
  header.writeUInt8(size, 6);
  header.writeUInt8(size, 7);
  header.writeUInt16LE(1, 10); // colour planes
  header.writeUInt16LE(32, 12); // bits per pixel
  header.writeUInt32LE(data.length, 14);
  header.writeUInt32LE(22, 18); // offset of the PNG
  await fs.writeFile(out, Buffer.concat([header, data]));
  console.log('wrote', path.relative(root, out));
}

for (const [locale, spec] of Object.entries(OG)) await shoot(`og-${locale}`, og(spec), 1200, 630, path.join(root, spec.out));
await shoot('icon-512', icon(512), 512, 512, path.join(root, 'public/icon-512.png'), true);
await shoot('icon-192', icon(192), 192, 192, path.join(root, 'public/icon-192.png'), true);
// iOS masks the icon itself, so the apple icon is a full square.
await shoot('apple', icon(180, 0), 180, 180, path.join(root, 'app/apple-icon.png'));
const favicon = path.join(tmp, 'favicon-48.png');
await shoot('favicon', icon(48), 48, 48, favicon, true);
await pngToIco(favicon, path.join(root, 'app/favicon.ico'), 48);
await fs.rm(tmp, { recursive: true, force: true });
