// The picture shown when a page is shared (1200 × 630). Left: name and title. Right: the index ring, turned to the page
// being shared, or a photo behind the rim when the page has one. Text is drawn as IBM Plex outlines, because the build
// machine has no fonts of its own.
import { readFileSync } from 'node:fs';
import opentype, { type Font } from 'opentype.js';
import sharp, { type OverlayOptions } from 'sharp';
import { ring } from '../config/nav';
import { shareSize as CARD, site } from '../config/site';

export interface Card {
  title: string;
  /** One or two lines under the title. */
  text: string;
  /** Ring detent under the red mark. */
  nav: string;
  photo?: {
    file: string;
    /** Image pixels per card pixel is 1 / scale. */
    scale: number;
    /** Image point placed at the middle of the visible part. */
    center: [number, number];
    /** A measured line in image pixels, and its length. */
    line?: { a: [number, number]; b: [number, number]; text: string };
  };
}

const color = { paper: '#0f1a26', ink: '#e3ebf2', pm: '#93a4b3', line: '#3a4e62', acc: '#ff7a66' };
const fonts = new Map<string, Font>();
const font = (file: string) => {
  if (!fonts.has(file)) {
    const b = readFileSync(`node_modules/@fontsource/${file}.woff`);
    fonts.set(file, opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer));
  }
  return fonts.get(file)!;
};
const display = () => font('ibm-plex-sans-condensed/files/ibm-plex-sans-condensed-latin-500-normal');
const sans = () => font('ibm-plex-sans/files/ibm-plex-sans-latin-400-normal');
const mono = () => font('ibm-plex-mono/files/ibm-plex-mono-latin-400-normal');

const draw = (f: Font, text: string, x: number, y: number, size: number, fill: string, more = '') =>
  `<path fill="${fill}" ${more} d="${f.getPath(text.replaceAll('\u00a0', ' '), x, y, size).toPathData(1)}"/>`;
const wrap = (f: Font, text: string, size: number, width: number) => {
  const lines: string[] = [];
  // "928 ± 60 nm" and "n = 5" stay on one line.
  const glued = text.replace(/ ([±=]) /g, '\u00a0$1\u00a0').replace(/(\d) (?=\p{L})/gu, '$1\u00a0');
  for (const word of glued.split(' ')) {
    const longer = lines.length ? `${lines.at(-1)} ${word}` : word;
    if (lines.length && f.getAdvanceWidth(longer, size) <= width) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  return lines;
};

// Rim of the ring: center far to the left, so that it bows to the right as it does on the site.
const R = 1100;
const RIM = 640; // where the rim crosses the middle of the card
const cx = RIM - R;
const cy = CARD.h / 2;
const STEP = 0.125; // radians between detents
const on = (a: number, r: number): [number, number] => [cx + r * Math.cos(a), cy + r * Math.sin(a)];

export async function card({ title, text, nav, photo }: Card): Promise<Buffer> {
  const at = Math.max(0, ring.findIndex((p) => p.key === nav));
  let ticks = '';
  let major = '';
  for (let i = -30; i <= 30 + (ring.length - 1) * 10; i++) {
    const a = ((i - at * 10) / 10) * STEP;
    if (Math.abs(a) > 0.32) continue;
    const page = i % 10 === 0 && i >= 0 && i <= (ring.length - 1) * 10;
    const [x1, y1] = on(a, R), [x2, y2] = on(a, R - (page ? 34 : i % 5 === 0 ? 18 : 11));
    const d = `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`;
    if (page) major += d;
    else ticks += d;
  }
  const labels = photo
    ? ''
    : ring
        .map((p, i) => {
          const a = (i - at) * STEP, [x, y] = on(a, R + 30);
          return Math.abs(a) > 0.34 ? '' : draw(display(), p.label, x, y + 15, 46, i === at ? color.ink : color.pm, `transform="rotate(${((a * 180) / Math.PI).toFixed(2)} ${x.toFixed(1)} ${y.toFixed(1)})"`);
        })
        .join('');

  const WIDTH = 500, X = 64;
  let size = 72;
  let lines = wrap(display(), title, size, WIDTH);
  while (size > 48 && (lines.length > 3 || lines.some((l) => display().getAdvanceWidth(l, size) > WIDTH))) lines = wrap(display(), title, (size -= 2), WIDTH);
  const body = wrap(sans(), text, 28, WIDTH - 20).slice(0, 4);
  const lead = size * 1.04;
  let y = cy - 24 - (lines.length * lead + 18 + body.length * 40) / 2 + size * 0.8;
  let words = '';
  for (const l of lines) {
    words += draw(display(), l, X, y, size, color.ink);
    y += lead;
  }
  y += 6;
  for (const l of body) {
    words += draw(sans(), l, X, y, 28, color.pm);
    y += 40;
  }
  const foot = title === site.name ? new URL(site.url).host : `${site.name}, ${new URL(site.url).host}`;

  // Photo: everything to the right of the rim.
  const layers: OverlayOptions[] = [];
  let measured = '';
  if (photo) {
    const left = 548, w = CARD.w - left, mid = (RIM + CARD.w) / 2;
    const { width = 0, height = 0 } = await sharp(photo.file).metadata();
    const W = Math.round(width * photo.scale), H = Math.round(height * photo.scale);
    const clamp = (v: number, max: number) => Math.round(Math.max(0, Math.min(max, v)));
    const ox = clamp(photo.center[0] * photo.scale - (mid - left), W - w), oy = clamp(photo.center[1] * photo.scale - cy, H - CARD.h);
    const rim = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${CARD.h}"><path fill-rule="evenodd" d="M0 0H${w}V${CARD.h}H0ZM${cx - left - R} ${cy}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0Z"/></svg>`);
    const crop = await sharp(photo.file).resize(W, H).extract({ left: ox, top: oy, width: w, height: CARD.h }).png().toBuffer();
    layers.push({ input: await sharp(crop).ensureAlpha().composite([{ input: rim, blend: 'dest-in' }]).png().toBuffer(), left, top: 0 });
    if (photo.line) {
      const [a, b] = [photo.line.a, photo.line.b].map(([x, y]) => [x * photo.scale - ox + left, y * photo.scale - oy]);
      const tw = mono().getAdvanceWidth(photo.line.text, 30), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + 58;
      const end = ([x, y]: number[]) => `<rect x="${x - 8}" y="${y - 8}" width="16" height="16" fill="${color.acc}"/>`;
      measured = `<path d="M${a.join(' ')}L${b.join(' ')}" stroke="${color.acc}" stroke-width="4"/>${end(a)}${end(b)}<rect x="${mx - tw / 2 - 16}" y="${my - 24}" width="${tw + 32}" height="48" fill="${color.paper}"/>${draw(mono(), photo.line.text, mx - tw / 2, my + 10, 30, color.ink)}`;
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD.w}" height="${CARD.h}" fill="none">
<circle cx="${cx}" cy="${cy}" r="${R}" stroke="${color.line}" stroke-width="2"/>
<path d="${ticks}" stroke="${color.line}" stroke-width="2"/><path d="${major}" stroke="${color.ink}" stroke-width="3"/>
${labels}${words}${draw(mono(), foot, X, CARD.h - 44, 22, color.pm)}${measured}
<rect x="${RIM - 62}" y="${cy - 2}" width="74" height="4" fill="${color.acc}"/></svg>`;
  return sharp({ create: { width: CARD.w, height: CARD.h, channels: 3, background: color.paper } })
    .composite([...layers, { input: Buffer.from(svg) }])
    .jpeg({ quality: 86, chromaSubsampling: '4:4:4', mozjpeg: true })
    .toBuffer();
}
