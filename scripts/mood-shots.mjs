// Chụp ba trạng thái: bình thường, chọn sai (Mít buồn), chọn đúng (Mít vui).
import { chromium } from 'playwright';

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:5176/';
const out = 'C:/Users/hoang/AppData/Local/hermes/cache/scratch/mood-';
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage({ viewport: { width: 1180, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));

await page.goto(baseUrl, { waitUntil: 'networkidle' });
await page.locator('#startCourseButton').click();
await page.locator('.grade-card-button').first().click();
await page.locator('.lesson-card-button').first().click();
await page.waitForTimeout(800);

async function shot(name) {
  await page.locator('.scene-card').screenshot({ path: `${out}${name}.png` });
}

async function freshLesson() {
  await page.locator('#exitActivityButton').click();
  await page.locator('.lesson-card-button').first().click();
  await page.waitForTimeout(500);
}

await shot('neutral');
const buttons = page.locator('#choiceGrid .choice-button');
const count = await buttons.count();
let wrongIndex = -1;
let safeIndex = -1;
for (let i = 0; i < count; i += 1) {
  await freshLesson();
  await buttons.nth(i).click();
  await page.waitForTimeout(400);
  const verdict = await page.locator('#verdict').innerText();
  if (verdict.includes('chưa đúng')) { if (wrongIndex < 0) wrongIndex = i; }
  else if (safeIndex < 0) safeIndex = i;
}
await freshLesson();
await buttons.nth(wrongIndex).click();
await page.waitForTimeout(400);
await shot('wrong');
const moodWrong = await page.locator('.scene-art-wrap').getAttribute('data-mood');
await buttons.nth(safeIndex).click();
await page.waitForTimeout(400);
await shot('correct');
console.log(JSON.stringify({ moodWrong, moodCorrect: await page.locator('.scene-art-wrap').getAttribute('data-mood'), pageErrors: errors }));
await browser.close();
