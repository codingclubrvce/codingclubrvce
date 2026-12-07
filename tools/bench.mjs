import * as k from './kit/iso-kit.mjs';

/**
 * The 3rd-Floor ISE Dept hackathon bench.
 * Built with anatomy's isometric solid kit and shaded by facing; every material
 * reads its tones from CSS variables so one geometry serves both 2 PM lab light
 * and 3 AM hackathon lights-out.
 */

export const BENCH_W = 760;
export const BENCH_H = 580;

const DESK = { x: -210, y: -115, w: 420, d: 230, r: 8 };
const DESK_T = 14;

const P = k.fitProjection(
  [
    ...k.boxCorners(DESK, -76, 0),
    [-190, -110, 175],
    [195, -110, 200],
    [0, -90, 185],
  ],
  BENCH_W,
  BENCH_H,
  { pad: 14, azimuth: 39, elevation: 30 }
);

const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const at = (x, y, z) => k.iso([x, y, z], P);
const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);

const mat = (name, svg, extra = '') =>
  `<g style="--anatomy-shade-0:var(--${name}-0);--anatomy-shade-1:var(--${name}-1);--anatomy-shade-2:var(--${name}-2);--anatomy-shade-3:var(--${name}-3);--anatomy-top:var(--${name}-t);--anatomy-paper:var(--${name}-p);${extra}">${svg}</g>`;

const faceRect = (axis, c, u0, z0, u1, z1) => {
  const pts =
    axis === 'x'
      ? [at(c, u0, z0), at(c, u1, z0), at(c, u1, z1), at(c, u0, z1)]
      : [at(u0, c, z0), at(u1, c, z0), at(u1, c, z1), at(u0, c, z1)];
  return `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')}Z`;
};

const faceLine = (axis, c, u0, z0, u1, z1) =>
  axis === 'x'
    ? k.segment([c, u0, z0], [c, u1, z1], P)
    : k.segment([u0, c, z0], [u1, c, z1], P);

/* ------------------------------------------------------------------ desk */
function desk() {
  const out = [`<path class="iso-halo" d="${k.haloOf(DESK, -76, 76, P)}" style="filter:blur(14px)"/>`];
  const legs = [
    [DESK.x + 14, DESK.y + 14],
    [DESK.x + DESK.w - 30, DESK.y + 14],
    [DESK.x + 14, DESK.y + DESK.d - 30],
    [DESK.x + DESK.w - 30, DESK.y + DESK.d - 30],
  ];
  [...legs]
    .sort((a, b) => depth(a[0], a[1]) - depth(b[0], b[1]))
    .forEach(([x, y]) => {
      out.push(
        mat(
          'steel',
          S(k.slabOf({ x, y, w: 16, d: 16, r: 2 }, -76, 76 - DESK_T, P, 3, 0.6), { tone: 'lo' })
        )
      );
    });

  // Under-frame apron
  out.push(
    mat(
      'steel',
      S(
        k.slabOf(
          { x: DESK.x + 10, y: DESK.y + 10, w: DESK.w - 20, d: DESK.d - 20, r: 4 },
          -DESK_T - 20,
          20,
          P,
          4,
          0.6
        ),
        { tone: 'lo', crease: 'faint' }
      )
    )
  );

  // Laminated bench top
  out.push(
    mat(
      'wood',
      S(k.slabOf(DESK, -DESK_T, DESK_T, P, 8, 1.4), { tone: 'hi', crease: 'faint' }) +
        L(k.planOutline(k.insetPlan(DESK, 6), 0, P), { tone: 'faint' }) +
        D(
          k.corners(DESK, 12).map(([x, y]) => at(x, y, 0)),
          { size: 0.8, tone: 'mid' }
        )
    )
  );

  // ESD desk mat on front-center/left with engraved ruler ticks
  const pad = { x: -176, y: -12, w: 266, d: 112, r: 5 };
  const ticks = k.topTicks(pad.x + 14, pad.x + pad.w - 14, 6, 5, pad.y + pad.d - 8, 1.2, [2.4, 4.6], P);
  out.push(
    mat(
      'mat',
      S(k.slabOf(pad, 0, 1.2, P, 5), { tone: 'mid', crease: 'none' }) +
        L(k.planOutline(k.insetPlan(pad, 5), 1.2, P), { tone: 'faint' }) +
        L(ticks.minor, { tone: 'lo' }) +
        L(ticks.major, { tone: 'mid' })
    )
  );

  return out.join('');
}

/* ----------------------------------------------------- 6-bay vertical rack */
function verticalRack() {
  const R = { x: -190, y: -96, w: 122, d: 46, r: 4 };
  const H = 64;
  const out = [];

  // Chassis
  out.push(S(k.slabOf(R, 0, H, P, 4, 1.0), { tone: 'mid', crease: 'faint' }));
  // Top louver vents
  for (let i = 0; i < 6; i++) {
    const vx = R.x + 12 + i * 17;
    out.push(L(k.segment([vx, R.y + 10, H], [vx + 10, R.y + 10, H], P), { tone: 'lo' }));
    out.push(L(k.segment([vx, R.y + 16, H], [vx + 10, R.y + 16, H], P), { tone: 'lo' }));
  }

  // Front recessed faceplate (y = R.y + R.d)
  const fy = R.y + R.d + 0.3;
  out.push(`<path class="rack-face" d="${faceRect('y', fy, R.x + 6, 6, R.x + R.w - 6, H - 6)}"/>`);

  // 6 vertical channel bays (AIML, Blockchain, CP, Cyber, Dev, Design)
  const colors = ['#38bdf8', '#a78bfa', '#fbbf24', '#34d399', '#60a5fa', '#fb7185'];
  const bayW = (R.w - 18) / 6;
  colors.forEach((col, i) => {
    const bx = R.x + 9 + i * bayW;
    if (i > 0) {
      out.push(L(faceLine('y', fy + 0.1, bx, 8, bx, H - 8), { tone: 'lo' }));
    }
    const cx = bx + bayW / 2;
    // Physical toggle switch nub
    const [sx, sy] = at(cx, fy + 1.5, 22);
    out.push(`<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="2.8" class="knob-base"/>`);
    out.push(`<circle cx="${sx.toFixed(1)}" cy="${(sy - 1.2).toFixed(1)}" r="1.5" class="knob-top"/>`);
    // Glowing channel LED
    const [lx, ly] = at(cx, fy + 0.8, 44);
    out.push(
      `<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="3.4" class="ch-led ch-${i}" style="fill:${col}"/>` +
        `<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="7.5" class="ch-glow ch-${i}" style="fill:${col}"/>`
    );
  });

  return mat('chassis', out.join(''));
}

/* ----------------------------------------------------- dual monitor rig */
function monitorRig() {
  const out = [];
  // Heavy stand base
  const base = { x: -46, y: -90, w: 96, d: 44, r: 5 };
  out.push(mat('steel', S(k.slabOf(base, 0, 5, P, 4, 0.8), { tone: 'mid' })));
  // Vertical post
  out.push(mat('steel', S(k.slabOf({ x: -6, y: -80, w: 14, d: 14, r: 2 }, 5, 58, P, 3, 0.5), { tone: 'lo' })));

  // Main wide monitor housing
  const mon = { x: -66, y: -74, w: 138, d: 10, r: 3 };
  const mz = 34, mh = 86;
  out.push(mat('chassis', S(k.slabOf(mon, mz, mh, P, 4, 0.9), { tone: 'hi', crease: 'faint' })));

  // Screen surface on front face (y = mon.y + mon.d)
  const sy = mon.y + mon.d + 0.4;
  out.push(`<path class="screen-bg" d="${faceRect('y', sy, mon.x + 6, mz + 7, mon.x + mon.w - 6, mz + mh - 7)}"/>`);

  // Syntax-colored code lines drawn in isometric plane
  const codeLines = [
    [12, 54, 72, 'c-blue'],
    [12, 82, 64, 'c-cyan'],
    [20, 96, 56, 'c-bone'],
    [20, 68, 48, 'c-amber'],
    [28, 108, 40, 'c-emerald'],
    [20, 76, 32, 'c-bone'],
    [12, 48, 24, 'c-cyan'],
    [12, 92, 16, 'c-blue'],
  ];
  codeLines.forEach(([x0, x1, dz, cls]) => {
    out.push(
      `<path class="code-line ${cls}" d="${faceLine('y', sy + 0.2, mon.x + x0, mz + dz, mon.x + x1, mz + dz)}"/>`
    );
  });
  // Blinking terminal cursor on screen
  out.push(
    `<path class="screen-cur" d="${faceRect('y', sy + 0.3, mon.x + 95, mz + 13, mon.x + 101, mz + 19)}"/>`
  );

  // Power LED on bottom-right bezel
  const [px, py] = at(mon.x + mon.w - 12, sy + 0.3, mz + 3.5);
  out.push(`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="2" class="pwr-led"/>`);

  return out.join('');
}

/* ------------------------------------------- decade counter (2016 -> 2026) */
function decadeCounter() {
  const B = { x: 88, y: -92, w: 94, d: 44, r: 4 };
  const H = 52;
  const out = [];

  out.push(S(k.slabOf(B, 0, H, P, 4, 1.0), { tone: 'hi', crease: 'faint' }));
  // Top rotary calibration knob
  out.push(
    S(
      k.slabOf({ x: B.x + B.w - 24, y: B.y + 12, w: 14, d: 14, r: 7 }, H, 10, P, 6, 0.5),
      { tone: 'mid' }
    )
  );
  // 10-year LED strip across top front edge (2016..2026)
  for (let i = 0; i < 10; i++) {
    const [dx, dy] = at(B.x + 10 + i * 7.8, B.y + B.d - 8, H + 0.8);
    out.push(
      `<circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="2" class="dec-led ${i === 9 ? 'dec-now' : ''}"/>`
    );
  }

  // Front nixie/7-segment window
  const fy = B.y + B.d + 0.3;
  out.push(`<path class="nixie-win" d="${faceRect('y', fy, B.x + 8, 12, B.x + B.w - 8, H - 10)}"/>`);

  // 4 glowing digit cells: "2 0 2 6" drawn as crisp 7-segment bars in isometric plane
  const segs = {
    '2': ['a', 'b', 'g', 'e', 'd'],
    '0': ['a', 'b', 'c', 'd', 'e', 'f'],
    '6': ['a', 'f', 'e', 'd', 'c', 'g'],
  };
  const digits = ['2', '0', '2', '6'];
  digits.forEach((dg, idx) => {
    const x0 = B.x + 15 + idx * 17.5;
    const x1 = x0 + 10.5;
    const z0 = 17, zm = 26, z1 = 35;
    const map = {
      a: [x0, z1, x1, z1],
      b: [x1, z1, x1, zm],
      c: [x1, zm, x1, z0],
      d: [x0, z0, x1, z0],
      e: [x0, zm, x0, z0],
      f: [x0, z1, x0, zm],
      g: [x0, zm, x1, zm],
    };
    // Dim unlit segments
    Object.values(map).forEach(([u0, v0, u1, v1]) => {
      out.push(`<path class="seg-off" d="${faceLine('y', fy + 0.15, u0, v0, u1, v1)}"/>`);
    });
    // Lit segments
    segs[dg].forEach((s) => {
      const [u0, v0, u1, v1] = map[s];
      out.push(`<path class="seg-on" d="${faceLine('y', fy + 0.25, u0, v0, u1, v1)}"/>`);
    });
  });

  return mat('chassis', out.join(''));
}

/* -------------------------------------------------------- desk lamp (right) */
function deskLamp() {
  const out = [];
  // Clamp base tucked at far back-right corner so the 2026 decade counter stays 100% unobstructed
  out.push(mat('steel', S(k.slabOf({ x: 174, y: -104, w: 26, d: 24, r: 5 }, 0, 10, P, 4, 0.7), { tone: 'mid' })));
  // Lower arm + upper arm arcing over the back-right
  out.push(
    `<path class="lamp-arm" d="${k.segment([187, -92, 10], [198, -100, 104], P)}"/>` +
      `<path class="lamp-arm" d="${k.segment([198, -100, 104], [146, -54, 146], P)}"/>`
  );
  // Joint dot
  const [jx, jy] = at(198, -100, 104);
  out.push(`<circle cx="${jx.toFixed(1)}" cy="${jy.toFixed(1)}" r="4.2" class="knob-base"/>`);
  // Lamp shade head
  out.push(
    mat('brass', S(k.slabOf({ x: 128, y: -66, w: 30, d: 22, r: 6 }, 134, 16, P, 5, 0.8), { tone: 'hi' }))
  );
  // Warm 3 AM lamp light cone (visible in night mode)
  const [hx, hy] = at(138, -50, 134);
  const [b1x, b1y] = at(18, 72, 2);
  const [b2x, b2y] = at(196, 84, 2);
  out.push(
    `<polygon class="lamp-cone" points="${hx.toFixed(1)},${hy.toFixed(1)} ${b1x.toFixed(1)},${b1y.toFixed(1)} ${b2x.toFixed(1)},${b2y.toFixed(1)}"/>`
  );
  return out.join('');
}

/* ----------------------------------------------------- mechanical keyboard */
function keyboard() {
  const K = { x: -78, y: 12, w: 146, d: 56, r: 4 };
  const out = [];
  // Subtle royal-blue underglow halo in 3 AM mode
  out.push(`<path class="kb-glow" d="${k.planOutline(K, 1.5, P)}"/>`);
  // Aluminum case
  out.push(mat('chassis', S(k.slabOf(K, 1.2, 10, P, 4, 0.8), { tone: 'hi', crease: 'faint' })));

  // 4 rows of keycaps
  const rows = [
    { y: K.y + 6, keys: [12, 10, 10, 10, 10, 10, 10, 10, 10, 10, 14] },
    { y: K.y + 18, keys: [16, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10] },
    { y: K.y + 30, keys: [19, 10, 10, 10, 10, 10, 10, 10, 10, 17] },
    { y: K.y + 42, keys: [14, 14, 52, 14, 14, 14] },
  ];
  rows.forEach((row, ri) => {
    let kx = K.x + 6;
    row.keys.forEach((kw, ki) => {
      const isEsc = ri === 0 && ki === 0;
      const isEnter = ri === 2 && ki === row.keys.length - 1;
      const m = isEsc ? 'amber' : isEnter ? 'accent' : 'keycap';
      out.push(
        mat(m, S(k.slabOf({ x: kx, y: row.y, w: kw - 1.6, d: 9.2, r: 1.5 }, 11.2, 4.4, P, 2, 0.4), { tone: 'hi', crease: 'none' }))
      );
      kx += kw + 1.2;
    });
  });

  // Coiled cable from keyboard back edge toward monitor hub
  out.push(
    `<path class="cable" d="${k.segment([-6, K.y, 6], [-6, -24, 3], P)}"/>` +
      `<path class="cable" d="${k.segment([-6, -24, 3], [-6, -64, 3], P)}"/>`
  );
  return out.join('');
}

/* ----------------------------------------------------- dev board (front-left) */
function devBoard() {
  const B = { x: -166, y: 20, w: 64, d: 44, r: 3 };
  const out = [];
  // Navy/emerald PCB
  out.push(mat('pcb', S(k.slabOf(B, 1.2, 4, P, 3, 0.5), { tone: 'mid', crease: 'none' })));
  // Central microcontroller chip
  out.push(
    mat('chassis', S(k.slabOf({ x: B.x + 22, y: B.y + 13, w: 18, d: 18, r: 1 }, 5.2, 3.2, P, 2, 0.3), { tone: 'lo' }))
  );
  // Pin headers along top and bottom
  const pins = [];
  for (let i = 0; i < 8; i++) {
    pins.push(at(B.x + 8 + i * 6.5, B.y + 5, 6));
    pins.push(at(B.x + 8 + i * 6.5, B.y + B.d - 5, 6));
  }
  out.push(mat('brass', D(pins, { size: 1.2, tone: 'hi' })));
  // Heartbeat LED
  const [lx, ly] = at(B.x + 12, B.y + 22, 6);
  out.push(`<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="2.6" class="pcb-led"/>`);
  return out.join('');
}

/* ----------------------------------------- Bengaluru steel filter-coffee cup */
function filterCoffee() {
  const cx = 132, cy = 44;
  const out = [];
  // Wide davara saucer
  out.push(
    mat(
      'steel',
      S(k.slabOf({ x: cx - 22, y: cy - 22, w: 44, d: 44, r: 22 }, 0, 14, P, 10, 0.8), { tone: 'hi', crease: 'none' })
    )
  );
  // Inner tumbler rising from the davara
  out.push(
    mat(
      'steel',
      S(k.slabOf({ x: cx - 15, y: cy - 15, w: 30, d: 30, r: 15 }, 6, 30, P, 10, 0.8), { tone: 'hi', crease: 'none' })
    )
  );
  // Coffee surface disc
  out.push(
    mat(
      'coffee',
      S(k.slabOf({ x: cx - 12.5, y: cy - 12.5, w: 25, d: 25, r: 12.5 }, 34.5, 1.5, P, 10), { tone: 'mid', crease: 'none' })
    )
  );
  // Animated rising steam wisps
  const [sx, sy] = at(cx, cy, 42);
  out.push(
    `<g class="steam">` +
      `<path class="st st1" d="M${(sx - 5).toFixed(1)} ${sy.toFixed(1)} q -5 -10 2 -20 t -2 -18"/>` +
      `<path class="st st2" d="M${(sx + 4).toFixed(1)} ${(sy - 3).toFixed(1)} q 5 -9 -2 -19 t 2 -16"/>` +
      `</g>`
  );
  return out.join('');
}

export function benchFigure() {
  // Painter's order: desk -> back row (rack, monitor, counter, lamp) -> front row (devBoard, keyboard, coffee)
  return {
    body: [
      desk(),
      verticalRack(),
      monitorRig(),
      decadeCounter(),
      deskLamp(),
      devBoard(),
      keyboard(),
      filterCoffee(),
    ].join(''),
  };
}

export function benchCss() {
  return `
.bench-day{
  --wood-0:#c9a97e;--wood-1:#b59164;--wood-2:#9c7a4f;--wood-3:#82623c;--wood-t:#dfc49c;--wood-p:#b59164;
  --steel-0:#9fa6b2;--steel-1:#828a99;--steel-2:#69707d;--steel-3:#505663;--steel-t:#bcc3cf;--steel-p:#828a99;
  --chassis-0:#2d3138;--chassis-1:#21252b;--chassis-2:#181b20;--chassis-3:#101216;--chassis-t:#3c424d;--chassis-p:#21252b;
  --mat-0:#1c47b8;--mat-1:#163996;--mat-2:#112d78;--mat-3:#0c2159;--mat-t:#2656d6;--mat-p:#163996;
  --keycap-0:#f4eee1;--keycap-1:#ded6c5;--keycap-2:#c7beab;--keycap-3:#afa693;--keycap-t:#faf6ed;--keycap-p:#ded6c5;
  --accent-0:#1646d4;--accent-1:#1238ad;--accent-2:#0d2b87;--accent-3:#091f63;--accent-t:#2859eb;--accent-p:#1238ad;
  --amber-0:#df3826;--amber-1:#b82a1a;--amber-2:#911f13;--amber-3:#6b150c;--amber-t:#f24e3c;--amber-p:#b82a1a;
  --brass-0:#d99a1e;--brass-1:#b57e14;--brass-2:#91630d;--brass-3:#6e4a08;--brass-t:#f0b435;--brass-p:#b57e14;
  --pcb-0:#127a4d;--pcb-1:#0d613c;--pcb-2:#094a2d;--pcb-3:#05331e;--pcb-t:#19945f;--pcb-p:#0d613c;
  --coffee-0:#5c341d;--coffee-1:#4a2815;--coffee-2:#3b1f10;--coffee-3:#2c160b;--coffee-t:#6e3f24;--coffee-p:#4a2815;
}
.bench-night{
  --wood-0:#261f1a;--wood-1:#1c1713;--wood-2:#14100d;--wood-3:#0d0a08;--wood-t:#302720;--wood-p:#1c1713;
  --steel-0:#33302e;--steel-1:#262422;--steel-2:#1c1a19;--steel-3:#121110;--steel-t:#423e3b;--steel-p:#262422;
  --chassis-0:#1e2026;--chassis-1:#15171c;--chassis-2:#0f1014;--chassis-3:#090a0d;--chassis-t:#2a2d36;--chassis-p:#15171c;
  --mat-0:#142861;--mat-1:#0f1f4d;--mat-2:#0a1638;--mat-3:#060e24;--mat-t:#1a347d;--mat-p:#0f1f4d;
  --keycap-0:#2c2a29;--keycap-1:#211f1e;--keycap-2:#181615;--keycap-3:#100f0e;--keycap-t:#383533;--keycap-p:#211f1e;
  --accent-0:#4d82ff;--accent-1:#2b60e6;--accent-2:#1a47bf;--accent-3:#11318a;--accent-t:#709cff;--accent-p:#2b60e6;
  --amber-0:#ff523b;--amber-1:#df3826;--amber-2:#b02315;--amber-3:#80160b;--amber-t:#ff715e;--amber-p:#df3826;
  --brass-0:#a37624;--brass-1:#825d1a;--brass-2:#634612;--brass-3:#45300b;--brass-t:#c49131;--brass-p:#825d1a;
  --pcb-0:#104f35;--pcb-1:#0b3b27;--pcb-2:#07291b;--pcb-3:#041a11;--pcb-t:#156645;--pcb-p:#0b3b27;
  --coffee-0:#3d2212;--coffee-1:#2e190d;--coffee-2:#211209;--coffee-3:#170c06;--coffee-t:#4d2b17;--coffee-p:#2e190d;
}
.iso-halo{fill:#000;opacity:.22}
.bench-night .iso-halo{opacity:.55}
.rack-face{fill:#141b29;stroke:#26344d;stroke-width:1}
.knob-base{fill:#111722;stroke:#475569;stroke-width:.8}
.knob-top{fill:#94a3b8}
.ch-led{opacity:.85}
.ch-glow{opacity:0;filter:blur(4px)}
.bench-night .ch-glow{opacity:.55;animation:ledPulse 3.6s ease-in-out infinite}
.bench-night .ch-1{animation-delay:.5s}
.bench-night .ch-2{animation-delay:1.0s}
.bench-night .ch-3{animation-delay:1.5s}
.bench-night .ch-4{animation-delay:2.0s}
.bench-night .ch-5{animation-delay:2.5s}
@keyframes ledPulse{0%,100%{opacity:.28}50%{opacity:.78}}

.screen-bg{fill:#0a101d;stroke:#1e293b;stroke-width:1}
.bench-night .screen-bg{fill:#050a14;stroke:#22d3ee;stroke-width:1.1}
.code-line{fill:none;stroke-width:2.6;stroke-linecap:round;opacity:.82}
.bench-night .code-line{opacity:1}
.c-blue{stroke:#3b82f6}.c-cyan{stroke:#22d3ee}.c-bone{stroke:#cbd5e1}.c-amber{stroke:#fbbf24}.c-emerald{stroke:#34d399}
.screen-cur{fill:#22d3ee;animation:curBlink 1.1s steps(1) infinite}
@keyframes curBlink{50%{opacity:0}}
.pwr-led{fill:#10b981}

.nixie-win{fill:#120d0a;stroke:#33261d;stroke-width:1}
.seg-off{fill:none;stroke:#2a1d14;stroke-width:1.4;stroke-linecap:round}
.seg-on{fill:none;stroke:#d97706;stroke-width:2.1;stroke-linecap:round}
.bench-night .seg-on{stroke:#fbbf24;filter:drop-shadow(0 0 3px #f59e0b)}
.dec-led{fill:#3b82f6;opacity:.45}
.bench-night .dec-led{opacity:.9}
.dec-now{fill:#f59e0b;opacity:1}

.lamp-arm{fill:none;stroke:#64748b;stroke-width:4;stroke-linecap:round}
.bench-night .lamp-arm{stroke:#334155}
.lamp-cone{fill:url(#lampGlow);opacity:0;pointer-events:none}
.bench-night .lamp-cone{opacity:.9}

.kb-glow{fill:none;stroke:#3b82f6;stroke-width:6;opacity:0;filter:blur(6px)}
.bench-night .kb-glow{opacity:.55}
.cable{fill:none;stroke:#334155;stroke-width:2.4;stroke-linecap:round}

.pcb-led{fill:#10b981;animation:pcbBlink 2.2s ease-in-out infinite}
@keyframes pcbBlink{0%,100%{opacity:.35}50%{opacity:1}}

.st{fill:none;stroke:#94a3b8;stroke-width:1.8;stroke-linecap:round;opacity:.35}
.bench-night .st{stroke:#cbd5e1;opacity:.48}
.st1{animation:steamRise 4.2s ease-in-out infinite}
.st2{animation:steamRise 4.2s ease-in-out 1.8s infinite}
@keyframes steamRise{0%{opacity:0;transform:translateY(5px)}45%{opacity:.5}100%{opacity:0;transform:translateY(-10px)}}
`;
}
