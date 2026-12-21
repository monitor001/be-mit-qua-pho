// Sinh icon PNG từ SVG bằng trình duyệt (không cần thư viện đồ hoạ).
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#b8e6ee"/><stop offset="0.55" stop-color="#e5f3d9"/><stop offset="1" stop-color="#ffe6be"/>
  </linearGradient></defs>
  <rect width="512" height="512" rx="96" fill="url(#bg)"/>
  <rect x="0" y="352" width="512" height="96" fill="#626f70"/>
  <g fill="#fffdf3"><rect x="60" y="366" width="42" height="72"/><rect x="150" y="366" width="42" height="72"/><rect x="240" y="366" width="42" height="72"/><rect x="330" y="366" width="42" height="72"/><rect x="420" y="366" width="42" height="72"/></g>
  <g transform="translate(150 300)">
    <path d="M-46-58 L-30-104 L-6-72 Z" fill="#8ec0a6"/>
    <path d="M6-72 L30-104 L46-58 Z" fill="#8ec0a6"/>
    <circle cx="0" cy="-58" r="52" fill="#9fd0b4"/>
    <circle cx="-18" cy="-66" r="6" fill="#3c4a44"/><circle cx="18" cy="-66" r="6" fill="#3c4a44"/>
    <path d="M-14-46 q14 12 28 0" stroke="#3c4a44" stroke-width="5" fill="none" stroke-linecap="round"/>
    <rect x="-44" y="-14" width="88" height="94" rx="30" fill="#f2c14e"/>
  </g>
  <g transform="translate(324 306)">
    <path d="M-38-46 L-24-90 L-2-60 Z" fill="#e8a07a"/>
    <path d="M2-60 L24-90 L38-46 Z" fill="#e8a07a"/>
    <circle cx="0" cy="-44" r="42" fill="#f6bb95"/>
    <circle cx="-15" cy="-52" r="5" fill="#3c4a44"/><circle cx="15" cy="-52" r="5" fill="#3c4a44"/>
    <rect x="-34" y="-6" width="68" height="72" rx="24" fill="#ed9971"/>
  </g>
</svg>`;

const ROOT = new URL('../', import.meta.url);
mkdirSync(new URL('icons/', ROOT), { recursive: true });
writeFileSync(new URL('favicon.svg', ROOT), svg);

const OUT = (rel) => decodeURIComponent(new URL(rel, ROOT).pathname).replace(/^\/([A-Za-z]:)/, '$1');

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: 1 });
for (const size of [192, 512]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>html,body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`);
  await page.locator('svg').screenshot({ path: OUT(`icons/icon-${size}.png`) });
}
// Maskable: cùng ảnh nhưng thu nhỏ vào vùng an toàn (80%).
await page.setViewportSize({ width: 512, height: 512 });
await page.setContent(`<style>html,body{margin:0;background:#fff8e9;display:grid;place-items:center;width:512px;height:512px}svg{width:410px;height:410px}</style>${svg}`);
await page.locator('svg').screenshot({ path: OUT('icons/icon-maskable-512.png') });
await browser.close();
console.log('icons written');
