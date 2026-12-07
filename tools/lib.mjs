import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as fontkit from 'fontkit';
import wawoff2 from 'wawoff2';
import * as icons from 'simple-icons';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const OUT = join(ROOT, 'assets');
mkdirSync(OUT, { recursive: true });

export const DATA = JSON.parse(readFileSync(join(ROOT, 'data/club.json'), 'utf8'));

/**
 * RVCE Corridor Poster Wall palette:
 * Heavy newsprint, butter flyers, cobalt & vermilion risograph ink, masking tape, dark pinboard.
 */
export const C = {
  board: '#171513',
  board2: '#221e1b',
  nightBoard: '#0c0b0f',

  paper: '#f4eee1',
  paper2: '#ebe3d2',
  butter: '#f5e4b8',
  xerox: '#dce7f7',

  ink: '#161412',
  ink2: '#4d463e',
  cobalt: '#1646d4',
  cobaltDark: '#0f3099',
  vermilion: '#df3826',
  vermilionDark: '#a82214',
  ochre: '#d99a1e',
  emerald: '#127a4d',

  tape: '#ebd594',
  tapeEdge: '#c9b06b',

  // 3 AM glow ink accents
  glowCyan: '#60d6ff',
  glowAmber: '#ffc845',
  glowPaper: '#f2ece1',
  glowMuted: '#b5ada1',
};

export const r1 = (n) => Math.round(n * 10) / 10;
export const r2 = (n) => Math.round(n * 100) / 100;
export const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const rng = (seed) => {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
};

export const seedOf = (str) =>
  [...str].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

const load = async (name) =>
  fontkit.create(
    Buffer.from(await wawoff2.decompress(readFileSync(join(ROOT, 'tools/fonts', name))))
  );

export const fonts = {
  poster: await load('anton-400.woff2'),
  body: await load('bricolage-500.woff2'),
  bodyBold: await load('bricolage-700.woff2'),
  type: await load('courier-prime-400.woff2'),
  typeBold: await load('courier-prime-700.woff2'),
};

const face = (font) => ({ font, key: font.postscriptName });
export const POSTER = face(fonts.poster);
export const BODY = face(fonts.body);
export const BODYB = face(fonts.bodyBold);
export const TYPE = face(fonts.type);
export const TYPEB = face(fonts.typeBold);

export const still = (sel) =>
  `@media (prefers-reduced-motion: reduce){${sel}{animation:none!important}}`;

export class Doc {
  constructor(w, h, label) {
    this.w = w;
    this.h = h;
    this.label = label;
    this.glyphs = new Map();
    this.defs = [];
    this.body = [];
    this.css = '';
  }

  measure(f, str, size, track = 0) {
    const run = f.font.layout(String(str));
    const s = size / f.font.unitsPerEm;
    return (
      run.glyphs.reduce((w, g, i) => w + run.positions[i].xAdvance * s, 0) +
      track * Math.max(0, run.glyphs.length - 1)
    );
  }

  glyph(f, g) {
    const key = `${f.key}:${g.id}`;
    let id = this.glyphs.get(key);
    if (!id) {
      id = `g${this.glyphs.size}`;
      this.defs.push(`<path id="${id}" d="${g.path.toSVG()}"/>`);
      this.glyphs.set(key, id);
    }
    return id;
  }

  text(f, str, x, y, size, { fill = C.ink, anchor = 'start', track = 0, extra = '' } = {}) {
    const s = String(str);
    if (!s) return '';
    const run = f.font.layout(s);
    const sc = size / f.font.unitsPerEm;
    const width = this.measure(f, s, size, track);
    let cx = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x;
    const uses = [];
    run.glyphs.forEach((g, i) => {
      const pos = run.positions[i];
      if (g.path.commands.length) {
        const gid = this.glyph(f, g);
        const gx = cx + pos.xOffset * sc;
        const gy = y - pos.yOffset * sc;
        uses.push(
          `<use href="#${gid}" transform="translate(${r2(gx)} ${r2(gy)}) scale(${sc.toFixed(5)} ${(-sc).toFixed(5)})"/>`
        );
      }
      cx += pos.xAdvance * sc + track;
    });
    return `<g fill="${fill}"${extra ? ' ' + extra : ''}>${uses.join('')}</g>`;
  }

  wrapLines(f, str, size, maxW, track = 0) {
    const words = String(str).split(/\s+/);
    const lines = [];
    let cur = '';
    for (const w of words) {
      const next = cur ? `${cur} ${w}` : w;
      if (this.measure(f, next, size, track) <= maxW || !cur) {
        cur = next;
      } else {
        lines.push(cur);
        cur = w;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  wrap(f, str, x, y, size, maxW, lineH, opts = {}) {
    return this.wrapLines(f, str, size, maxW, opts.track || 0)
      .map((line, i) => this.text(f, line, x, y + i * lineH, size, opts))
      .join('');
  }

  add(s) {
    this.body.push(s);
  }

  svg() {
    const defs = this.defs.length ? `<defs>${this.defs.join('')}</defs>` : '';
    const style = this.css ? `<style>${this.css}</style>` : '';
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${this.w} ${this.h}" width="${this.w}" height="${this.h}" role="img" aria-label="${esc(this.label)}">` +
      `${defs}${style}${this.body.join('')}</svg>`
    );
  }

  write(filename, dir = OUT) {
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, filename), this.svg(), 'utf8');
  }
}

/** Shared risograph filters, shadows, and halftone dot screens */
export function risoDefs(d) {
  d.defs.push(
    `<filter id="torn" x="-3%" y="-3%" width="106%" height="106%">` +
      `<feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="11" result="n"/>` +
      `<feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G"/>` +
      `</filter>` +
      `<filter id="sh" x="-8%" y="-8%" width="118%" height="122%">` +
      `<feDropShadow dx="2" dy="6" stdDeviation="6" flood-color="#000" flood-opacity=".48"/>` +
      `</filter>` +
      `<pattern id="dots-blue" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(22)">` +
      `<circle cx="3" cy="3" r="1.4" fill="${C.cobalt}" opacity=".2"/>` +
      `</pattern>` +
      `<pattern id="dots-red" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)">` +
      `<circle cx="3" cy="3" r="1.4" fill="${C.vermilion}" opacity=".2"/>` +
      `</pattern>` +
      `<pattern id="dots-ink" width="10" height="10" patternUnits="userSpaceOnUse">` +
      `<circle cx="2" cy="2" r="0.9" fill="${C.ink}" opacity=".09"/>` +
      `</pattern>` +
      `<pattern id="grid-paper" width="22" height="22" patternUnits="userSpaceOnUse">` +
      `<path d="M22 0H0V22" fill="none" stroke="${C.cobalt}" stroke-width=".6" opacity=".13"/>` +
      `</pattern>`
  );
}

/** Translucent masking tape strip */
export function tape(cx, cy, w = 78, h = 22, deg = -4) {
  const x = -w / 2,
    y = -h / 2;
  return (
    `<g transform="translate(${r1(cx)} ${r1(cy)}) rotate(${deg})">` +
    `<polygon points="${x},${y + 2} ${x + 3},${y} ${x + w - 3},${y} ${x + w},${y + 3} ${x + w - 2},${y + h - 2} ${x + w},${y + h} ${x + 2},${y + h} ${x},${y + h - 3}" fill="${C.tape}" opacity=".88" stroke="${C.tapeEdge}" stroke-width=".7"/>` +
    `</g>`
  );
}

/** Pushpin with cast shadow */
export function pin(cx, cy, color = C.vermilion) {
  return (
    `<g>` +
    `<circle cx="${r1(cx + 2.5)}" cy="${r1(cy + 3.5)}" r="7" fill="#000" opacity=".32"/>` +
    `<circle cx="${cx}" cy="${cy}" r="7" fill="${color}" stroke="${C.ink}" stroke-width="1.2"/>` +
    `<circle cx="${r1(cx - 2)}" cy="${r1(cy - 2)}" r="2.2" fill="#fff" opacity=".55"/>` +
    `</g>`
  );
}

/** Registration crosshair mark from risograph print sheets */
export function regMark(cx, cy, color = C.ink, r = 7) {
  return (
    `<g stroke="${color}" stroke-width="1.1" fill="none" opacity=".55">` +
    `<circle cx="${cx}" cy="${cy}" r="${r}"/>` +
    `<line x1="${cx - r - 4}" y1="${cy}" x2="${cx + r + 4}" y2="${cy}"/>` +
    `<line x1="${cx}" y1="${cy - r - 4}" x2="${cx}" y2="${cy + r + 4}"/>` +
    `</g>`
  );
}

/** Notched ticket outline with semicircular cutouts on left and right edges */
export function ticketPath(x, y, w, h, notch = 9) {
  const ym = y + h / 2;
  return (
    `M${x} ${y} H${x + w} V${ym - notch} ` +
    `A${notch} ${notch} 0 0 0 ${x + w} ${ym + notch} ` +
    `V${y + h} H${x} V${ym + notch} ` +
    `A${notch} ${notch} 0 0 0 ${x} ${ym - notch} Z`
  );
}

/** Double-bordered rubber stamp */
export function rubberStamp(d, label, cx, cy, deg = -9, color = C.vermilion, w = 136, h = 40) {
  return (
    `<g transform="translate(${r1(cx)} ${r1(cy)}) rotate(${deg})">` +
    `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="4" fill="none" stroke="${color}" stroke-width="3.2"/>` +
    `<rect x="${-w / 2 + 4}" y="${-h / 2 + 4}" width="${w - 8}" height="${h - 8}" rx="2" fill="none" stroke="${color}" stroke-width="1.2"/>` +
    d.text(POSTER, label, 0, 9, 22, { fill: color, anchor: 'middle', track: 1.4 }) +
    `</g>`
  );
}

const EXTRA_ICONS = {
  siLinkedin:
    'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
};

export function iconSvg(name, x, y, size, fill) {
  const path = icons[name]?.path || EXTRA_ICONS[name];
  if (!path) return '';
  const sc = size / 24;
  return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r2(sc)})" fill="${fill}"><path d="${path}"/></g>`;
}

export function starSvg(cx, cy, r, fill) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.44;
    pts.push(`${r1(cx + Math.cos(a) * rr)},${r1(cy + Math.sin(a) * rr)}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${fill}"/>`;
}
