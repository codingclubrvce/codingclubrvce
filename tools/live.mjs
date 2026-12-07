import { join } from 'node:path';
import {
  ROOT,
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
  rubberStamp,
  starSvg,
} from './lib.mjs';
import { repoScene } from './scenes.mjs';

const DIST = join(ROOT, 'dist');
const OWNER = 'codingclubrvce';
const TOKEN = process.env.GITHUB_TOKEN || '';

const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'codingclubrvce-profile-builder',
  ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
};

async function gh(path) {
  try {
    const res = await fetch(`https://api.github.com${path}`, { headers });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

const fmtDate = (iso) => (iso ? String(iso).slice(0, 10) : '-');
const shortDate = (iso) => {
  if (!iso) return '-';
  const d = new Date(iso);
  const m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][
    d.getUTCMonth()
  ];
  return `${m} ${String(d.getUTCDate()).padStart(2, '0')}, ${d.getUTCFullYear()}`;
};

/* ----------------------------------------------------- fetch live club data */
const apiRepos = (await gh(`/users/${OWNER}/repos?per_page=100&sort=updated`)) || [];
const repoMap = new Map(apiRepos.map((r) => [r.name, r]));

const commitRepos = apiRepos.length
  ? apiRepos.filter((r) => r.name !== OWNER).map((r) => r.name)
  : DATA.repos.map((r) => r.slug);

const commitLists = await Promise.all(
  commitRepos.map(async (name) => {
    const list = await gh(`/repos/${OWNER}/${name}/commits?per_page=4`);
    if (!Array.isArray(list)) return [];
    return list.map((c) => ({
      repo: name,
      sha: (c.sha || '').slice(0, 7),
      msg: (c.commit?.message || '').split('\n')[0].trim(),
      when: c.commit?.author?.date || c.commit?.committer?.date || '',
    }));
  })
);

const latestCommits = commitLists
  .flat()
  .filter((c) => c.msg && !c.msg.startsWith('Merge '))
  .sort((a, b) => (b.when || '').localeCompare(a.when || ''))
  .slice(0, 6);

/* ------------------------------------------- 4 taped risograph repo flyers */
const stocks = [C.paper, C.butter, C.xerox, C.paper];
const accents = [C.cobalt, C.vermilion, C.cobalt, C.vermilion];
const tilts = [-0.9, 0.8, 0.7, -0.8];

DATA.repos.forEach((cfg, idx) => {
  const live = repoMap.get(cfg.slug);
  const stars = live ? live.stargazers_count : cfg.fallbackStars;
  const forks = live ? live.forks_count : cfg.fallbackForks;
  const langRaw = live ? live.language || cfg.fallbackLang : cfg.fallbackLang;
  const lang = langRaw === 'Jupyter Notebook' ? 'Jupyter' : langRaw;
  const pushed = live ? fmtDate(live.pushed_at) : cfg.fallbackPushed;
  const stock = stocks[idx % stocks.length];
  const accent = accents[idx % accents.length];
  const deg = tilts[idx % tilts.length];

  const W = 490,
    H = 386;
  const d = new Doc(
    W,
    H,
    `Repository ${cfg.slug}: ${cfg.summary} ${stars} stars, ${forks} forks, ${lang}.`
  );
  risoDefs(d);
  d.css = `.sc-cur{animation:bl 1s steps(1) infinite}@keyframes bl{50%{opacity:0}}.sc-bar{animation:sb 4s ease-in-out infinite}@keyframes sb{0%,100%{opacity:.78}50%{opacity:1}}${still('.sc-cur,.sc-bar')}`;

  d.add(`<rect width="${W}" height="${H}" rx="12" fill="${C.board}"/>`);
  d.add(`<g transform="translate(${W / 2} ${H / 2 + 4}) rotate(${deg}) translate(${-W / 2} ${-H / 2})" filter="url(#sh)">`);
  d.add(`<g filter="url(#torn)"><rect x="18" y="18" width="${W - 36}" height="${H - 36}" fill="${stock}" stroke="${C.ink}" stroke-width="1.8"/></g>`);

  // Bespoke illustrated mini-scene at top of flyer
  d.add(repoScene(d, cfg.slug, 34, 34, W - 68, 152));

  // Repo title in big Anton
  let tSize = 36;
  while (d.measure(POSTER, cfg.slug, tSize, 0.8) > W - 76 && tSize > 22) tSize -= 2;
  d.add(d.text(POSTER, cfg.slug, 34, 228, tSize, { fill: C.ink, track: 0.8 }));

  // Plain summary
  d.add(d.wrap(BODY, cfg.summary, 34, 256, 14.5, W - 72, 20, { fill: C.ink2 }));

  // Stamped metadata chips (language + stars + forks)
  d.add(`<line x1="34" y1="${H - 76}" x2="${W - 34}" y2="${H - 76}" stroke="${C.ink}" stroke-width="1.2" opacity=".25"/>`);
  const langUp = lang.toUpperCase();
  const pw = Math.max(66, Math.ceil(d.measure(TYPEB, langUp, 11.5) + 18));
  d.add(`<rect x="34" y="${H - 64}" width="${pw}" height="24" fill="${accent}"/>`);
  d.add(d.text(TYPEB, langUp, 34 + pw / 2, H - 48, 11.5, { fill: C.paper, anchor: 'middle' }));

  const sx = 34 + pw + 18;
  d.add(starSvg(sx + 6, H - 52, 6, C.vermilion));
  d.add(d.text(TYPEB, `${stars} stars`, sx + 17, H - 48, 12.5, { fill: C.ink }));
  d.add(d.text(TYPE, `${forks} forks`, sx + 104, H - 48, 12, { fill: C.ink2 }));
  d.add(d.text(TYPE, pushed, W - 34, H - 48, 11.5, { fill: C.ink2, anchor: 'end' }));
  d.add(`</g>`);

  // Masking tape holding the flyer to the pinboard
  d.add(tape(W / 2, 18, 86, 22, idx % 2 ? 3 : -3));

  d.write(`repo-${cfg.slug}.svg`, DIST);
});

/* ------------------------------------------- xeroxed lab commit log sheet */
{
  const W = 1000,
    ROW = 48,
    TOP = 108,
    H = TOP + Math.max(latestCommits.length, 1) * ROW + 56;
  const d = new Doc(W, H, 'Recent public commits across Coding Club RVCE repositories.');
  risoDefs(d);

  d.css = `
.stmp{transform-box:fill-box;transform-origin:center;animation:stmp 14s ease-in-out infinite}
@keyframes stmp{0%,72%{opacity:1;transform:scale(1) rotate(-8deg)}76%{opacity:0;transform:scale(1.5) rotate(-14deg)}82%,100%{opacity:1;transform:scale(1) rotate(-8deg)}}
.cur{animation:bl 1s steps(1) infinite}@keyframes bl{50%{opacity:0}}
${still('.stmp,.cur')}
@media (prefers-reduced-motion: reduce){.stmp{opacity:1;transform:rotate(-8deg)}}`;

  d.add(`<rect width="${W}" height="${H}" rx="14" fill="${C.board}"/>`);
  d.add(`<g filter="url(#sh)"><g filter="url(#torn)">`);
  d.add(`<rect x="22" y="22" width="${W - 44}" height="${H - 44}" fill="${C.paper}" stroke="${C.ink}" stroke-width="1.8"/>`);
  d.add(`</g></g>`);

  // Blue xerox top margin rule
  d.add(`<rect x="24" y="24" width="${W - 48}" height="68" fill="url(#dots-blue)"/>`);
  d.add(d.text(POSTER, 'LATEST PUBLIC PUSHES', 54, 72, 34, { fill: C.ink, track: 1 }));
  d.add(d.text(TYPEB, `Synced ${fmtDate(new Date().toISOString())}`, 368, 70, 13, { fill: C.cobalt }));
  d.add(`<line x1="48" y1="92" x2="${W - 48}" y2="92" stroke="${C.ink}" stroke-width="2"/>`);

  // Animated red rubber stamp on top-right
  d.add(`<g class="stmp">${rubberStamp(d, 'SHIPPED', W - 134, 62, -8, C.vermilion, 132, 38)}</g>`);

  latestCommits.forEach((c, i) => {
    const y = TOP + i * ROW + 20;
    let msg = c.msg;
    while (d.measure(BODY, msg, 15.5) > 410 && msg.length > 10) msg = msg.slice(0, -2);
    if (msg !== c.msg) msg = msg.trimEnd() + '...';

    d.add(
      `<rect x="52" y="${y - 16}" width="72" height="24" fill="${C.ink}"/>` +
        d.text(TYPEB, c.sha, 88, y, 12, { fill: C.butter, anchor: 'middle' }) +
        d.text(BODYB, c.repo, 140, y, 15.5, { fill: C.cobalt }) +
        d.text(BODY, msg, 368, y, 15.5, { fill: C.ink }) +
        d.text(TYPE, shortDate(c.when), W - 54, y, 12.5, { fill: C.ink2, anchor: 'end' }) +
        `<line x1="52" y1="${y + 18}" x2="${W - 52}" y2="${y + 18}" stroke="${C.ink}" stroke-width="1" opacity=".18"/>`
    );
  });

  if (!latestCommits.length) {
    d.add(d.text(BODY, 'No recent public commits found.', 54, TOP + 30, 16, { fill: C.ink2 }));
  }

  d.add(`<rect class="cur" x="54" y="${H - 46}" width="10" height="16" fill="${C.vermilion}"/>`);
  d.add(d.text(TYPE, 'Refreshed automatically every day by GitHub Actions.', 74, H - 33, 12, { fill: C.ink2 }));
  d.add(tape(86, 22, 74, 20, -10));
  d.add(tape(W - 86, 22, 74, 20, 8));

  d.write('log.svg', DIST);
}

console.log('Risograph live SVGs built in dist/.');
