// Kiểm tra PWA: service worker hoạt động, nút tải offline cache được toàn bộ clip,
// và mở lại được khi mất mạng.
import { chromium } from 'playwright';

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:5176/';
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(String(error)));

await page.goto(baseUrl, { waitUntil: 'networkidle' });
const registered = await page.evaluate(async () => {
  if (!('serviceWorker' in navigator)) return 'unsupported';
  const registration = await navigator.serviceWorker.getRegistration();
  return registration ? (registration.active ? 'active' : 'registered') : 'none';
});
await page.waitForTimeout(600);

// Bấm nút tải toàn bộ âm thanh để học offline.
await page.locator('#offlineCacheButton').click();
let status = '';
for (let i = 0; i < 120; i += 1) {
  status = await page.locator('#offlineCacheStatus').innerText();
  if (status.includes('Đã lưu') || status.includes('Chưa tải')) break;
  await page.waitForTimeout(1000);
}
const audioCached = await page.evaluate(async () => {
  const keys = await caches.keys();
  const cache = await caches.open(keys[0]);
  const entries = await cache.keys();
  return entries.filter((request) => request.url.includes('/assets/audio/')).length;
});

// Mở một bài để cache thêm tình huống, rồi ngắt mạng.
await page.locator('#startCourseButton').click();
await page.locator('.grade-card-button').first().click();
await page.locator('.lesson-card-button').first().click();
await page.waitForTimeout(1000);
const onlinePrompt = (await page.locator('#scenePrompt').innerText()).slice(0, 40);

await context.setOffline(true);
await page.reload({ waitUntil: 'domcontentloaded' });
const offlineCover = await page.locator('#coverPanel').isVisible();
await page.locator('#startCourseButton').click();
const offlineGrades = await page.locator('.grade-card-button').count();
await page.locator('.grade-card-button').first().click();
const offlineLessons = await page.locator('.lesson-card-button').count();
await page.locator('.lesson-card-button').first().click();
await page.waitForTimeout(700);
const offlinePrompt = (await page.locator('#scenePrompt').innerText()).slice(0, 40);
const offlineCanvasPainted = await page.evaluate(() => {
  const canvas = document.querySelector('#sceneArt');
  const ctx = canvas.getContext('2d');
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  let filled = 0;
  for (let i = 3; i < data.length; i += 4000) if (data[i] > 0) filled += 1;
  return filled > 10;
});
const clipWhileOffline = await page.evaluate(async () => {
  const keys = await caches.keys();
  const cache = await caches.open(keys[0]);
  const hit = await cache.match('./assets/audio/g1-l1.mp3');
  return Boolean(hit);
});

console.log(JSON.stringify({
  serviceWorker: registered,
  cacheStatus: status,
  audioClipsCached: audioCached,
  onlinePrompt,
  offline: {
    cover: offlineCover,
    gradeCards: offlineGrades,
    lessonCards: offlineLessons,
    prompt: offlinePrompt,
    canvasPainted: offlineCanvasPainted,
    clipCachedOffline: clipWhileOffline,
  },
  pageErrors: errors,
}, null, 1));
await browser.close();
