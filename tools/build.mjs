import * as kit from './kit/iso-kit.mjs';
import { benchFigure, benchCss } from './bench.mjs';
import {
  C,
  DATA,
  POSTER,
  BODY,
  BODYB,
  TYPE,
  TYPEB,
  Doc,
  still,
  risoDefs,
  tape,
  pin,
  regMark,
  ticketPath,
  rubberStamp,
  iconSvg,
  r1,
} from './lib.mjs';

/* -------------------------------------------------------------------- hero */
function hero() {
  const W = 1000,
    H = 680;
  const d = new Doc(
    W,
    H,
    'Coding Club RVCE poster wall and 3rd-floor hackathon bench. Shifts from 2 PM lab daylight to 3 AM overnight hackathon glow.'
  );
  risoDefs(d);

  d.css = `
.night{animation:lights 32s linear infinite}
@keyframes lights{
  0%,28%{opacity:0}
  28.6%{opacity:.45}
  29.2%{opacity:.05}
  29.8%{opacity:.9}
  30.4%{opacity:.2}
  31%,78%{opacity:1}
  79%{opacity:.35}
  80%{opacity:.95}
  81.5%,100%{opacity:0}
}
.sway-flyer{transform-box:fill-box;transform-origin:50% 0;animation:swayF 7s ease-in-out infinite}
@keyframes swayF{0%,100%{transform:rotate(-1.8deg)}50%{transform:rotate(-.6deg)}}
${still('.night,.sway-flyer,.ch-glow,.screen-cur,.pcb-led,.st1,.st2')}
@media (prefers-reduced-motion: reduce){.night{opacity:1}}
${kit.ISO_CSS}
${benchCss()}`;

  d.defs.push(`<g id="bench">${benchFigure().body}</g>`);
  d.defs.push(
    `<clipPath id="hclip"><rect width="${W}" height="${H}" rx="14"/></clipPath>` +
      `<linearGradient id="lampGlow" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0" stop-color="#ffc845" stop-opacity=".34"/>` +
      `<stop offset=".65" stop-color="#f59e0b" stop-opacity=".1"/>` +
      `<stop offset="1" stop-color="#f59e0b" stop-opacity="0"/>` +
      `</linearGradient>` +
      `<radialGradient id="nightSpot" cx="68%" cy="62%" r="48%">` +
      `<stop offset="0" stop-color="#1d4ed8" stop-opacity=".28"/>` +
      `<stop offset="1" stop-color="#0c0b0f" stop-opacity="0"/>` +
      `</radialGradient>`
  );

  // Measure full-width poster title so it spans cleanly across the top
  let titleSize = 114;
  while (d.measure(POSTER, 'CODING CLUB RVCE', titleSize, 2) > W - 92 && titleSize > 48) {
    titleSize -= 2;
  }

  const scene = (night) => {
    const g = [];
    const ground = night ? C.nightBoard : C.paper;
    const ink = night ? C.glowPaper : C.ink;
    const cobalt = night ? C.glowCyan : C.cobalt;
    const red = night ? C.glowAmber : C.vermilion;

    // Background poster sheet / night corridor wall
    g.push(`<rect width="${W}" height="${H}" fill="${ground}"/>`);
    if (!night) {
      g.push(`<rect width="${W}" height="${H}" fill="url(#dots-ink)"/>`);
      // Bold risograph cobalt & vermilion halftone ink blocks behind the masthead
      g.push(`<rect x="0" y="0" width="${W}" height="176" fill="url(#dots-blue)"/>`);
      g.push(`<polygon points="640,0 1000,0 1000,220 740,220" fill="${C.cobalt}" opacity=".11"/>`);
      g.push(`<rect x="0" y="172" width="${W}" height="6" fill="${C.ink}"/>`);
      g.push(`<rect x="0" y="181" width="${W}" height="2.5" fill="${C.vermilion}"/>`);
    } else {
      g.push(`<rect width="${W}" height="${H}" fill="url(#nightSpot)"/>`);
      g.push(`<rect x="0" y="172" width="${W}" height="4" fill="${C.glowCyan}" opacity=".55"/>`);
      g.push(`<rect x="0" y="179" width="${W}" height="2" fill="${C.glowAmber}" opacity=".65"/>`);
    }

    // Registration marks in corners
    g.push(regMark(28, 28, night ? C.glowCyan : C.cobalt, 6));
    g.push(regMark(W - 28, 28, night ? C.glowAmber : C.vermilion, 6));

    // Giant full-width poster masthead (slightly offset risograph overprint shadow!)
    const ty = 156;
    g.push(
      d.text(POSTER, 'CODING CLUB RVCE', 50, ty + 4, titleSize, {
        fill: night ? C.cobalt : C.vermilion,
        track: 2,
        extra: `opacity="${night ? '.35' : '.28'}"`,
      })
    );
    g.push(d.text(POSTER, 'CODING CLUB RVCE', 46, ty, titleSize, { fill: ink, track: 2 }));

    // Top-right rotated masking-tape label
    g.push(
      `<g transform="translate(822 26) rotate(1.8)">` +
        `<rect x="-132" y="-14" width="264" height="28" fill="${night ? '#26211c' : C.tape}" stroke="${
          night ? C.glowAmber : C.tapeEdge
        }" stroke-width="1"/>` +
        d.text(TYPEB, 'EST. 2016 · RVCE BENGALURU', 0, 5, 11.5, {
          fill: night ? C.glowAmber : C.ink,
          anchor: 'middle',
          track: 0.7,
        }) +
        `</g>`
    );

    // Left pinned campus notice flyer
    g.push(`<g transform="translate(46 218)" filter="url(#sh)"><g class="sway-flyer">`);
    g.push(
      `<g filter="url(#torn)"><rect x="0" y="0" width="296" height="368" fill="${
        night ? '#19171c' : C.butter
      }" stroke="${night ? C.glowCyan : C.ink}" stroke-width="1.8"/></g>`
    );
    if (!night) g.push(`<rect x="0" y="0" width="296" height="58" fill="${C.cobalt}"/>`);
    else g.push(`<rect x="0" y="0" width="296" height="58" fill="#132247"/>`);

    g.push(d.text(POSTER, 'A DECADE OF CODE', 20, 40, 32, { fill: C.paper, track: 1 }));
    g.push(
      d.text(TYPEB, '2016 - 2026', 20, 86, 14, {
        fill: red,
        track: 1,
      })
    );
    g.push(
      d.wrap(
        BODY,
        "RV College of Engineering's student developer community, 3rd Floor ISE Dept.",
        20,
        118,
        15.5,
        256,
        22,
        { fill: ink }
      )
    );
    g.push(
      `<line x1="20" y1="204" x2="276" y2="204" stroke="${ink}" stroke-width="1.2" opacity=".3"/>`
    );
    g.push(
      d.wrap(
        TYPE,
        'Workshops, overnight hackathons, CTFs, weekly contests, and open-source tools.',
        20,
        228,
        12.5,
        256,
        19,
        { fill: night ? C.glowMuted : C.ink2 }
      )
    );
    g.push(rubberStamp(d, '10 YEARS', 194, 322, -10, red, 124, 38));
    g.push(tape(148, -2, 92, 24, -3));
    g.push(`</g></g>`);

    // Large isometric bench filling the right/center of the wall
    g.push(
      `<g transform="translate(290 142) scale(0.92)"><g class="iso ${
        night ? 'bench-night' : 'bench-day'
      }"><use href="#bench"/></g></g>`
    );

    // Bottom print margin bar with club < > mark
    g.push(`<rect x="0" y="${H - 46}" width="${W}" height="46" fill="${night ? '#121017' : C.ink}"/>`);
    g.push(
      d.text(TYPEB, '< >', 36, H - 17, 14, { fill: night ? C.glowCyan : C.vermilion }) +
        d.text(
          TYPEB,
          '3RD FLOOR, ISE DEPT · RVCE, MYSURU ROAD, BENGALURU',
          74,
          H - 18,
          13,
          { fill: night ? C.glowAmber : C.butter, track: 0.9 }
        )
    );
    g.push(
      d.text(TYPEB, 'codingclubrvce.com', W - 36, H - 18, 13, {
        fill: night ? C.glowCyan : C.paper,
        anchor: 'end',
        track: 0.6,
      })
    );

    return g.join('');
  };

  d.add(`<g clip-path="url(#hclip)">`);
  d.add(`<g>${scene(false)}</g>`);
  d.add(`<g class="night">${scene(true)}</g>`);
  d.add(`</g>`);
  d.write('hero.svg');
}

/* ----------------------------------------------------- notched action tabs */
function ticketButton(filename, label, sub, bg, ink, accent) {
  const W = 296,
    H = 74;
  const d = new Doc(W, H, `${label}: ${sub}`);
  risoDefs(d);
  d.add(`<g filter="url(#sh)">`);
  d.add(`<path d="${ticketPath(12, 8, W - 24, H - 16, 8)}" fill="${bg}" stroke="${C.ink}" stroke-width="1.8"/>`);
  d.add(`<line x1="${W - 64}" y1="12" x2="${W - 64}" y2="${H - 12}" stroke="${C.ink}" stroke-width="1.2" stroke-dasharray="4 3" opacity=".45"/>`);
  d.add(d.text(POSTER, label, 32, 36, 22, { fill: ink, track: 0.7 }));
  d.add(d.text(TYPEB, sub, 32, 54, 11, { fill: accent }));
  d.add(d.text(POSTER, '->', W - 38, 46, 24, { fill: accent, anchor: 'middle' }));
  d.add(`</g>`);
  d.add(tape(28, 10, 44, 14, -22));
  d.write(filename);
}

/* ----------------------------------------------------- torn section plates */
function plate(filename, num, title, subtitle, accent = C.cobalt, paper = C.paper) {
  const W = 1000,
    H = 112;
  const d = new Doc(W, H, `${title}. ${subtitle}`);
  risoDefs(d);

  d.add(`<rect width="${W}" height="${H}" rx="12" fill="${C.board}"/>`);
  d.add(`<g filter="url(#sh)"><g filter="url(#torn)">`);
  d.add(`<rect x="18" y="18" width="${W - 36}" height="${H - 36}" fill="${paper}" stroke="${C.ink}" stroke-width="1.6"/>`);
  d.add(`</g></g>`);
  // Halftone ink accent stripe on right
  d.add(`<rect x="${W - 320}" y="20" width="300" height="${H - 40}" fill="url(#${accent === C.vermilion ? 'dots-red' : 'dots-blue'})"/>`);
  // Number stamp circle
  d.add(`<circle cx="62" cy="56" r="22" fill="${accent}" stroke="${C.ink}" stroke-width="1.8"/>`);
  d.add(d.text(POSTER, num, 62, 65, 24, { fill: C.paper, anchor: 'middle' }));
  // Plain human heading in massive Anton
  d.add(d.text(POSTER, title, 102, 71, 46, { fill: C.ink, track: 1.2 }));
  d.add(d.text(TYPEB, subtitle, W - 40, 61, 13, { fill: C.ink2, anchor: 'end' }));
  // Masking tape on corners
  d.add(tape(42, 18, 66, 18, -14));
  d.add(tape(W - 44, 18, 66, 18, 11));
  d.write(filename);
}

/* ------------------------------------------------------- perforated divider */
function divider() {
  const W = 1000,
    H = 26;
  const d = new Doc(W, H, 'Perforated print line divider');
  d.add(
    `<line x1="24" y1="13" x2="${W - 24}" y2="13" stroke="#575148" stroke-width="1.6" stroke-dasharray="8 6"/>` +
      regMark(24, 13, C.vermilion, 5) +
      regMark(W / 2, 13, C.cobalt, 5) +
      regMark(W - 24, 13, C.vermilion, 5)
  );
  d.write('divider.svg');
}

/* ------------------------------------------- tear-off noticeboard verticals */
function verticals() {
  const W = 1000,
    H = 420;
  const d = new Doc(
    W,
    H,
    'Coding Club RVCE six verticals as a campus tear-off poster: AIML, Blockchain, Competitive Programming, Cybersecurity, Development, and Design.'
  );
  risoDefs(d);

  d.css = `
.tab{transform-box:fill-box;transform-origin:50% 0;animation:sw 5.5s ease-in-out infinite}
@keyframes sw{0%,100%{transform:rotate(-1.2deg)}50%{transform:rotate(1.2deg)}}
${still('.tab')}`;

  d.add(`<rect width="${W}" height="${H}" rx="14" fill="${C.board}"/>`);

  // Top poster header pinned to board
  d.add(`<g filter="url(#sh)">`);
  d.add(`<rect x="26" y="22" width="${W - 52}" height="106" fill="${C.paper}" stroke="${C.ink}" stroke-width="1.8"/>`);
  d.add(`<rect x="26" y="22" width="${W - 52}" height="46" fill="${C.cobalt}"/>`);
  d.add(d.text(POSTER, 'PICK A VERTICAL  ·  START SHIPPING', 72, 55, 28, { fill: C.paper, track: 1.5 }));
  d.add(
    d.text(
      TYPEB,
      'Six student-led tracks running workshops, bootcamps, CTFs, and projects every semester.',
      72,
      98,
      13.5,
      { fill: C.ink }
    )
  );
  d.add(`</g>`);
  d.add(pin(48, 36, C.vermilion));
  d.add(pin(W - 48, 36, C.vermilion));

  // Perforated scissor line between poster top and 6 tear-off tabs
  d.add(`<line x1="26" y1="132" x2="${W - 26}" y2="132" stroke="${C.paper}" stroke-width="1.6" stroke-dasharray="6 5" opacity=".75"/>`);

  // 6 swaying vertical tear-off paper strips!
  const stocks = [C.paper, C.butter, C.xerox, C.paper, C.butter, C.xerox];
  const inks = [C.cobalt, C.vermilion, C.ink, C.emerald, C.cobalt, C.vermilion];
  const gap = 10;
  const tw = (W - 52 - gap * 5) / 6;

  DATA.verticals.forEach((v, i) => {
    const x = 26 + i * (tw + gap);
    const y = 136;
    const th = 258;
    const stock = stocks[i % stocks.length];
    const accent = inks[i % inks.length];
    const delay = -((i * 1.1) % 5).toFixed(1);

    d.add(`<g class="tab" style="animation-delay:${delay}s" filter="url(#sh)">`);
    d.add(`<rect x="${r1(x)}" y="${y}" width="${r1(tw)}" height="${th}" fill="${stock}" stroke="${C.ink}" stroke-width="1.5"/>`);
    // Color header strip on each tear-off tab
    d.add(`<rect x="${r1(x)}" y="${y}" width="${r1(tw)}" height="12" fill="${accent}"/>`);
    // Icon circle
    const cx = x + tw / 2;
    d.add(`<circle cx="${r1(cx)}" cy="${y + 46}" r="22" fill="${C.paper}" stroke="${C.ink}" stroke-width="1.5"/>`);
    d.add(iconSvg(v.icon, cx - 12, y + 34, 24, accent));
    // Vertical name (wrapped cleanly for Competitive Prog.)
    const shortName = v.name === 'Competitive Prog.' ? 'COMP. PROG.' : v.name.toUpperCase();
    d.add(d.text(POSTER, shortName, cx, y + 98, 22, { fill: C.ink, anchor: 'middle', track: 0.6 }));
    d.add(`<line x1="${r1(x + 14)}" y1="${y + 110}" x2="${r1(x + tw - 14)}" y2="${y + 110}" stroke="${accent}" stroke-width="2"/>`);
    // Plain focus text
    d.add(d.wrap(BODY, v.focus, x + 12, y + 134, 12.5, tw - 24, 17, { fill: C.ink2 }));
    // Tear-off bottom notch label
    d.add(d.text(TYPEB, `TRACK 0${i + 1}`, cx, y + th - 14, 10, { fill: accent, anchor: 'middle', track: 0.8 }));
    d.add(`</g>`);
  });

  d.write('verticals.svg');
}

/* ------------------------------------------- notched concert/fest tickets */
function events() {
  const W = 1000,
    H = 472;
  const d = new Doc(
    W,
    H,
    'Coding Club RVCE flagship events from 2016 to 2026: DECACODE, THE DECADE, Voyage to Ithaca CTF, Overnight Hackathon, Volvo Hackathon, Friday Night Contests.'
  );
  risoDefs(d);

  d.add(`<rect width="${W}" height="${H}" rx="14" fill="${C.board}"/>`);

  const pad = 26,
    gapX = 20,
    gapY = 16;
  const tw = (W - pad * 2 - gapX) / 2;
  const th = 110;
  const stocks = [C.butter, C.paper, C.xerox, C.paper, C.butter, C.xerox];

  DATA.events.forEach((ev, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = pad + col * (tw + gapX);
    const y = 26 + row * (th + gapY);
    const isOct = ev.code === 'OCT 2026';
    const accent = isOct ? C.vermilion : C.cobalt;
    const stock = stocks[i % stocks.length];
    const stubX = x + tw - 116;

    d.add(`<g filter="url(#sh)">`);
    d.add(`<path d="${ticketPath(x, y, tw, th, 9)}" fill="${stock}" stroke="${C.ink}" stroke-width="1.6"/>`);
    // Left color edge bar
    d.add(`<rect x="${x + 1}" y="${y + 1}" width="10" height="${th - 2}" fill="${accent}"/>`);
    // Perforated stub line
    d.add(`<line x1="${stubX}" y1="${y + 8}" x2="${stubX}" y2="${y + th - 8}" stroke="${C.ink}" stroke-width="1.2" stroke-dasharray="4 4" opacity=".45"/>`);
    // Title & place (auto-sized so title never crosses into right stub)
    const [rawHead, ...rest] = ev.title.split(': ');
    const head = rawHead.replace(' & Code Quest', '');
    let hSize = 24;
    while (d.measure(POSTER, head.toUpperCase(), hSize, 0.6) > stubX - x - 34 && hSize > 16) hSize -= 1;
    d.add(d.text(POSTER, head.toUpperCase(), x + 24, y + 40, hSize, { fill: C.ink, track: 0.6 }));
    const sub = rest.length
      ? rest.join(' · ')
      : ev.title.includes('Code Quest')
        ? 'Weekly CP series & Code Quest'
        : ev.kind;
    d.add(d.text(BODYB, sub, x + 24, y + 66, 13.5, { fill: C.ink2 }));
    d.add(d.text(TYPEB, ev.place, x + 24, y + 90, 11.5, { fill: accent }));
    // Right stub: date & kind
    const scx = stubX + 58;
    d.add(d.text(POSTER, ev.code, scx, y + 48, 20, { fill: accent, anchor: 'middle', track: 0.6 }));
    d.add(d.text(TYPEB, ev.kind.toUpperCase(), scx, y + 74, 9.5, { fill: C.ink, anchor: 'middle' }));
    d.add(`</g>`);
  });

  // Taped faculty advisors strip at bottom
  const fy = H - 66;
  d.add(`<g filter="url(#sh)">`);
  d.add(`<rect x="26" y="${fy}" width="${W - 52}" height="44" fill="${C.paper}" stroke="${C.ink}" stroke-width="1.5"/>`);
  d.add(d.text(POSTER, 'FACULTY ADVISORS', 48, fy + 30, 21, { fill: C.cobalt, track: 0.8 }));
  d.add(d.text(BODYB, DATA.faculty.join('   ·   '), 246, fy + 28, 15, { fill: C.ink }));
  d.add(`</g>`);
  d.add(tape(W - 60, fy + 2, 64, 16, 10));

  d.write('events.svg');
}

/* ----------------------------------------------------- taped contact cards */
function contactTag(filename, title, handle, iconName, bg, accent, deg) {
  const W = 244,
    H = 128;
  const d = new Doc(W, H, `${title}: ${handle}`);
  risoDefs(d);
  d.add(`<rect width="${W}" height="${H}" rx="10" fill="${C.board}"/>`);
  d.add(`<g transform="translate(${W / 2} ${H / 2 + 4}) rotate(${deg})" filter="url(#sh)">`);
  d.add(`<rect x="-106" y="-48" width="212" height="96" fill="${bg}" stroke="${C.ink}" stroke-width="1.6"/>`);
  d.add(`<rect x="-106" y="-48" width="212" height="9" fill="${accent}"/>`);
  d.add(iconSvg(iconName, 70, -28, 22, accent));
  d.add(d.text(POSTER, title, -92, 6, 26, { fill: C.ink, track: 0.7 }));
  d.add(d.text(TYPEB, handle, -92, 30, 11, { fill: C.ink2 }));
  d.add(`</g>`);
  d.add(tape(W / 2, 16, 62, 18, -deg * 1.4));
  d.write(filename);
}

/* -------------------------------------------------------- colophon footer */
function footer() {
  const W = 1000,
    H = 104;
  const d = new Doc(W, H, 'Coding Club RVCE, 2016 to 2026, 3rd Floor ISE Dept, Mysuru Road, Bengaluru.');
  risoDefs(d);
  d.add(`<rect width="${W}" height="${H}" rx="12" fill="${C.board}"/>`);
  d.add(`<g filter="url(#sh)"><g filter="url(#torn)">`);
  d.add(`<rect x="18" y="18" width="${W - 36}" height="${H - 36}" fill="${C.paper}" stroke="${C.ink}" stroke-width="1.6"/>`);
  d.add(`</g></g>`);
  // Club < > angle-bracket stamp
  d.add(`<rect x="34" y="34" width="44" height="36" fill="${C.cobalt}" stroke="${C.ink}" stroke-width="1.5"/>`);
  d.add(d.text(POSTER, '< >', 56, 61, 24, { fill: C.paper, anchor: 'middle', track: 1 }));
  d.add(d.text(POSTER, 'CODING CLUB RVCE', 92, 62, 30, { fill: C.ink, track: 1.2 }));
  d.add(
    d.text(TYPEB, '3RD FLOOR, ISE DEPT · MYSURU ROAD, BENGALURU · 2016-2026', W - 40, 58, 12, {
      fill: C.ink2,
      anchor: 'end',
    })
  );
  d.add(tape(W / 2, 18, 78, 18, -2));
  d.write('footer.svg');
}

/* --------------------------------------------------------------------- run */
hero();
ticketButton('btn-site.svg', 'CODINGCLUBRVCE.COM', 'Website & gallery', C.paper, C.ink, C.cobalt);
ticketButton('btn-events.svg', 'UPCOMING EVENTS', 'Hackathons & CTFs', C.butter, C.ink, C.vermilion);
ticketButton('btn-team.svg', 'TEAM (2020-27)', 'Core & mentors', C.xerox, C.ink, C.cobalt);

plate('plate-repos.svg', '1', 'REPOSITORIES', 'Open-source kits, prep guides & hackathon repos', C.cobalt, C.paper);
plate('plate-verticals.svg', '2', 'SIX VERTICALS', 'Six student-led technical and design tracks', C.vermilion, C.butter);
plate('plate-log.svg', '3', 'RECENT COMMITS', 'Latest public commits across club repositories', C.cobalt, C.xerox);
plate('plate-events.svg', '4', 'EVENTS', 'Flagship hackathons, CTFs & weekly contests', C.vermilion, C.butter);
plate('plate-contact.svg', '5', 'FIND US', 'Official club website, socials & email', C.cobalt, C.paper);

divider();
verticals();
events();

contactTag('tag-web.svg', 'WEBSITE', 'codingclubrvce.com', 'siGooglechrome', C.paper, C.cobalt, -1.4);
contactTag('tag-linkedin.svg', 'LINKEDIN', '/company/coding-club-rvce', 'siLinkedin', C.xerox, C.cobalt, 1.2);
contactTag('tag-instagram.svg', 'INSTAGRAM', '@codingclubrvce', 'siInstagram', C.butter, C.vermilion, -1.1);
contactTag('tag-email.svg', 'EMAIL', 'codingclub@rvce.edu.in', 'siGmail', C.paper, C.vermilion, 1.5);

footer();
console.log('Risograph poster wall static SVGs built in assets/.');
