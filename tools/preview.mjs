import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib.mjs';

const RAW = 'https://raw.githubusercontent.com/codingclubrvce/codingclubrvce/output/';
const readme = readFileSync(join(ROOT, 'README.md'), 'utf8')
  .replaceAll(RAW, 'dist/')
  // Turn Markdown links in the intro & list into HTML for clean local preview
  .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Coding Club RVCE | GitHub Profile Preview</title>
<style>
  :root { --bg: #0d1117; --border: #30363d; --fg: #e6edf3; --link: #58a6ff; }
  body.light { --bg: #ffffff; --border: #d0d7de; --fg: #1f2328; --link: #0969da; }
  body { margin: 0; padding: 28px 16px 80px; background: var(--bg); color: var(--fg); font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; line-height: 1.55; }
  .bar { max-width: 912px; margin: 0 auto 16px; display: flex; justify-content: space-between; align-items: center; font-size: 13px; opacity: .85; }
  .bar button { background: #21262d; color: #e6edf3; border: 1px solid #30363d; border-radius: 6px; padding: 6px 12px; cursor: pointer; font: inherit; }
  body.light .bar button { background: #f6f8fa; color: #1f2328; border-color: #d0d7de; }
  .box { max-width: 896px; margin: 0 auto; border: 1px solid var(--border); border-radius: 6px; padding: 32px; background: var(--bg); }
  a { color: var(--link); }
  table { width: 100%; border-collapse: separate; border-spacing: 8px; margin: 8px 0; }
  td { padding: 0; vertical-align: top; }
  img { display: inline-block; max-width: 100%; height: auto; }
  p { margin: 14px 0; }
</style>
</head>
<body>
  <div class="bar">
    <span>Local GitHub README Preview (assets/ + dist/)</span>
    <button onclick="document.body.classList.toggle('light')">Toggle GitHub Light / Dark</button>
  </div>
  <main class="box">${readme}</main>
</body>
</html>`;

writeFileSync(join(ROOT, 'preview.html'), html, 'utf8');
console.log('preview.html generated.');
