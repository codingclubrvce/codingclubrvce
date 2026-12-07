import { C, POSTER, TYPE, TYPEB, r1 } from './lib.mjs';

/**
 * Bespoke two-color risograph mini-scenes for each flagship repository flyer.
 */
export function repoScene(d, slug, x, y, w, h) {
  const frame = (inner, bg = C.paper2) =>
    `<g transform="translate(${x} ${y})">` +
    `<rect width="${w}" height="${h}" fill="${bg}" stroke="${C.ink}" stroke-width="1.6"/>` +
    `<rect width="${w}" height="${h}" fill="url(#grid-paper)"/>` +
    inner +
    `</g>`;

  if (slug === 'RVCE-Coding-Bootkit') {
    // Starter terminal + git branch graph in cobalt & vermilion
    return frame(
      `<rect x="16" y="16" width="230" height="${h - 32}" fill="${C.ink}"/>` +
        `<rect x="16" y="16" width="230" height="20" fill="${C.cobalt}"/>` +
        `<circle cx="28" cy="26" r="3" fill="${C.paper}"/>` +
        `<circle cx="38" cy="26" r="3" fill="${C.butter}"/>` +
        `<circle cx="48" cy="26" r="3" fill="${C.vermilion}"/>` +
        d.text(TYPEB, '$ git init bootkit', 28, 56, 12.5, { fill: C.paper }) +
        d.text(TYPE, '> linux · git · c++', 28, 76, 11.5, { fill: C.butter }) +
        d.text(TYPE, '> web · db · networks', 28, 94, 11.5, { fill: '#8ec5ff' }) +
        d.text(TYPEB, '$ make ready', 28, 116, 12.5, { fill: C.paper }) +
        `<rect class="sc-cur" x="128" y="106" width="8" height="12" fill="${C.vermilion}"/>` +
        // Right side: cobalt halftone git branch diagram
        `<rect x="262" y="16" width="${w - 278}" height="${h - 32}" fill="url(#dots-blue)" stroke="${C.cobalt}" stroke-width="1.2"/>` +
        `<line x1="292" y1="32" x2="292" y2="${h - 30}" stroke="${C.cobalt}" stroke-width="3"/>` +
        `<path d="M292 52 C328 52 328 74 328 92 C328 110 292 114 292 114" fill="none" stroke="${C.vermilion}" stroke-width="3"/>` +
        `<circle cx="292" cy="40" r="6" fill="${C.cobalt}" stroke="${C.paper}" stroke-width="2"/>` +
        `<circle cx="292" cy="78" r="6" fill="${C.cobalt}" stroke="${C.paper}" stroke-width="2"/>` +
        `<circle cx="328" cy="84" r="6" fill="${C.vermilion}" stroke="${C.paper}" stroke-width="2"/>` +
        `<circle cx="292" cy="116" r="6" fill="${C.ink}" stroke="${C.paper}" stroke-width="2"/>` +
        d.text(TYPEB, 'MAIN', 346, 44, 10, { fill: C.cobalt }) +
        d.text(TYPEB, 'PR #1', 346, 88, 10, { fill: C.vermilion }),
      C.xerox
    );
  }

  if (slug === 'Placement_Prep') {
    // Binary search tree + Big-O curve sketched on graph paper
    const nodes = [
      [110, 34, '42', C.vermilion],
      [62, 74, '18', C.cobalt],
      [158, 74, '76', C.vermilion],
      [36, 116, '09', C.ink],
      [88, 116, '27', C.ink],
      [134, 116, '61', C.vermilion],
      [184, 116, '95', C.ink],
    ];
    const edges = [
      [110, 34, 62, 74, C.ink],
      [110, 34, 158, 74, C.vermilion],
      [62, 74, 36, 116, C.ink],
      [62, 74, 88, 116, C.ink],
      [158, 74, 134, 116, C.vermilion],
      [158, 74, 184, 116, C.ink],
    ];
    const edgeSvg = edges
      .map(
        ([x1, y1, x2, y2, col]) =>
          `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${
            col === C.vermilion ? 3 : 1.8
          }"/>`
      )
      .join('');
    const nodeSvg = nodes
      .map(
        ([nx, ny, lbl, col]) =>
          `<circle cx="${nx}" cy="${ny}" r="14" fill="${col === C.vermilion ? C.vermilion : C.paper}" stroke="${col}" stroke-width="2.2"/>` +
          d.text(TYPEB, lbl, nx, ny + 4, 10.5, {
            fill: col === C.vermilion ? C.paper : C.ink,
            anchor: 'middle',
          })
      )
      .join('');

    return frame(
      edgeSvg +
        nodeSvg +
        // Right panel: Big-O complexity graph
        `<rect x="226" y="18" width="${w - 244}" height="${h - 36}" fill="${C.paper}" stroke="${C.ink}" stroke-width="1.3"/>` +
        `<line x1="244" y1="${h - 32}" x2="${w - 30}" y2="${h - 32}" stroke="${C.ink}" stroke-width="1.6"/>` +
        `<line x1="244" y1="30" x2="244" y2="${h - 32}" stroke="${C.ink}" stroke-width="1.6"/>` +
        `<path d="M244 ${h - 34} Q 310 ${h - 42} ${w - 36} 36" fill="none" stroke="${C.vermilion}" stroke-width="2.4" stroke-dasharray="4 3"/>` +
        `<path d="M244 ${h - 34} Q 290 ${h - 68} ${w - 36} ${h - 76}" fill="none" stroke="${C.cobalt}" stroke-width="3"/>` +
        d.text(TYPEB, 'O(n log n)', w - 42, h - 82, 10.5, { fill: C.cobalt, anchor: 'end' }) +
        d.text(TYPEB, 'O(n^2)', w - 42, 46, 10.5, { fill: C.vermilion, anchor: 'end' }),
      C.butter
    );
  }

  if (slug === 'AI-ML-101') {
    // 3-layer neural network + descending loss curve
    const layers = [
      [44, [38, 72, 106]],
      [118, [26, 56, 86, 116]],
      [192, [48, 94]],
    ];
    let lines = '';
    for (let l = 0; l < layers.length - 1; l++) {
      const [x1, ys1] = layers[l];
      const [x2, ys2] = layers[l + 1];
      ys1.forEach((y1, i) =>
        ys2.forEach((y2, j) => {
          const hot = (i + j) % 3 === 0;
          lines += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${
            hot ? C.vermilion : C.cobalt
          }" stroke-width="${hot ? 2 : 1.1}" opacity="${hot ? 0.85 : 0.45}"/>`;
        })
      );
    }
    let dots = '';
    layers.forEach(([lx, ys], li) =>
      ys.forEach((ly) => {
        dots += `<circle cx="${lx}" cy="${ly}" r="8" fill="${
          li === 1 ? C.cobalt : li === 2 ? C.vermilion : C.paper
        }" stroke="${C.ink}" stroke-width="2"/>`;
      })
    );

    return frame(
      `<rect x="0" y="0" width="224" height="${h}" fill="url(#dots-blue)"/>` +
        lines +
        dots +
        // Loss plot on right
        `<rect x="234" y="18" width="${w - 252}" height="${h - 36}" fill="${C.ink}"/>` +
        `<path d="M248 38 C278 44 290 98 332 106 C358 111 378 112 396 113" fill="none" stroke="${C.glowCyan}" stroke-width="2.8"/>` +
        `<path d="M248 46 C284 62 304 106 396 116" fill="none" stroke="${C.glowAmber}" stroke-width="2" stroke-dasharray="4 3"/>` +
        d.text(TYPEB, 'LOSS 0.042', 248, 34, 10, { fill: C.glowAmber }) +
        d.text(TYPE, 'EPOCH 100', w - 28, h - 26, 9.5, { fill: C.paper, anchor: 'end' }),
      C.paper
    );
  }

  // overnight-hackthon-2025: 03:00 AM sprint poster graphic
  return frame(
    `<rect width="${w}" height="${h}" fill="${C.ink}"/>` +
      `<rect width="${w}" height="${h}" fill="url(#dots-red)"/>` +
      // Giant 03:00 poster readout
      d.text(POSTER, '03:00 AM', 26, 94, 72, { fill: C.glowAmber, track: 2 }) +
      d.text(TYPEB, 'SUNSET -> SUNRISE SPRINT', 28, 120, 12, { fill: C.paper, track: 0.8 }) +
      // Moon + star on right
      `<path d="M${w - 72} 34 A26 26 0 1 0 ${w - 42} 72 A20 20 0 1 1 ${w - 72} 34 Z" fill="${C.butter}"/>` +
      `<circle cx="${w - 38}" cy="34" r="3" fill="${C.vermilion}"/>` +
      `<circle cx="${w - 94}" cy="46" r="2.2" fill="${C.glowCyan}"/>` +
      // Sprint progress bar
      `<rect x="28" y="130" width="${w - 56}" height="8" fill="#2c2927"/>` +
      `<rect class="sc-bar" x="28" y="130" width="${r1((w - 56) * 0.72)}" height="8" fill="${C.vermilion}"/>`,
    C.ink
  );
}
