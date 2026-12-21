// Chụp minh hoạ của các tình huống để kiểm tra bằng mắt (không chỉnh sửa dữ liệu).
import { chromium } from 'playwright';

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:5176/';
const picks = [
  { grade: 0, lesson: 0 },
  { grade: 1, lesson: 3 },
  { grade: 3, lesson: 4 },
  { grade: 4, lesson: 2 },
];
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on('pageerror', (error) => errors.push(String(error)));

await page.goto(baseUrl, { waitUntil: 'networkidle' });
await page.locator('#soundToggle').click(); // tắt tiếng để chụp nhanh
for (const { grade, lesson } of picks) {
  await page.locator('#startCourseButton').click();
  await page.locator('.grade-card-button').nth(grade).click();
  await page.locator('.lesson-card-button').nth(lesson).click();
  for (let index = 1; index <= 5; index += 1) {
    const hazard = await page.locator('#hazardLabel').innerText();
    const name = `${grade + 1}-${lesson + 1}-s${index}`;
    await page.locator('#sceneArt').screenshot({ path: `C:/Users/hoang/AppData/Local/hermes/cache/scratch/art-${name}.png` });
    console.log(name, '|', hazard.replace('NGUY CƠ: ', ''));
    if (index === 5) break;
    const before = await page.locator('#sceneProgress').innerText();
    const count = await page.locator('#choiceGrid button').count();
    for (let i = 0; i < count; i += 1) {
      await page.locator('#choiceGrid button').nth(i).click();
      const after = await page.locator('#sceneProgress').innerText();
      if (after !== before) break;
      await page.waitForTimeout(60);
    }
  }
  await page.locator('#exitActivityButton').click();
  await page.locator('#backToGrades').click();
  await page.locator('#backToCoverButton').click();
}
console.log('PAGE_ERRORS', errors.length);
await browser.close();
