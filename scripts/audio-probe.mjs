import { chromium } from 'playwright';

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const pageErrors = [];
const externalRequests = [];
page.on('pageerror', (error) => pageErrors.push(error.message));
page.on('request', (request) => { if (!request.url().startsWith('http://127.0.0.1:5176/')) externalRequests.push(request.url()); });
await page.addInitScript(() => {
  window.__osc = 0;
  window.__ctx = 0;
  const Orig = window.AudioContext || window.webkitAudioContext;
  window.AudioContext = class extends Orig {
    constructor(...args) { super(...args); window.__ctx += 1; }
    createOscillator() { window.__osc += 1; return super.createOscillator(); }
  };
});

const read = () => page.evaluate(() => ({ ctx: window.__ctx, osc: window.__osc }));

await page.goto('http://127.0.0.1:5176/', { waitUntil: 'networkidle' });
const onCover = await read();
await page.locator('#startCourseButton').click();
await page.getByRole('button', { name: /Xem 5 bài của Lớp 1/i }).click();
await page.getByRole('button', { name: /Bắt đầu bài 1/i }).click();
const onScene = await read();
const wrong = await page.evaluate(() => {
  const buttons = [...document.querySelectorAll('#choiceGrid .choice-button')];
  return buttons.find((button) => button.id !== 'choice-safe')?.id ?? null;
});
await page.locator(`#${wrong}`).click();
const afterWrong = await read();
await page.locator('#choice-safe').click();
const afterSafe = await read();

await page.getByRole('button', { name: /Về 5 bài lớp 1/i }).click();
await page.getByRole('button', { name: /Bắt đầu bài 2/i }).click();
const sceneTwoStart = await read();
await page.locator('#soundToggle').click();
const beforeMutedClick = await read();
const wrong2 = await page.evaluate(() => {
  const buttons = [...document.querySelectorAll('#choiceGrid .choice-button')];
  return buttons.find((button) => button.id !== 'choice-safe')?.id ?? null;
});
await page.locator(`#${wrong2}`).click();
const afterMutedClick = await read();

console.log(JSON.stringify({
  onCover,
  onScene,
  afterWrong,
  afterSafe,
  sceneTwoStart,
  mutedDelta: afterMutedClick.osc - beforeMutedClick.osc,
  externalRequests,
  pageErrors,
}, null, 2));
await browser.close();
