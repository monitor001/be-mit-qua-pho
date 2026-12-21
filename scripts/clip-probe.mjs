import { chromium } from 'playwright';

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:5176/';
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
const audioRequests = [];
const failures = [];

page.on('pageerror', (error) => errors.push(String(error)));
page.on('requestfailed', (request) => failures.push(request.url()));
page.on('response', (response) => {
  if (response.url().includes('/assets/audio/')) audioRequests.push({ url: response.url(), status: response.status() });
});

await page.goto(baseUrl, { waitUntil: 'networkidle' });
await page.locator('#startCourseButton').click();
await page.locator('.grade-card-button').first().click();
const lessonTitle = await page.locator('.lesson-card-button').first().getAttribute('aria-label');
await page.locator('.lesson-card-button').first().click();
await page.waitForTimeout(1500);

const situationAudio = audioRequests.length;
await page.locator('#choiceGrid button').nth(1).click();
await page.waitForTimeout(1200);
const afterChoice = audioRequests.length;

const mutedPlayback = await (async () => {
  await page.locator('#soundToggle').click();
  const before = audioRequests.length;
  await page.locator('#choiceGrid button').nth(0).click();
  await page.waitForTimeout(900);
  return audioRequests.length - before;
})();

console.log(JSON.stringify({
  lesson: lessonTitle,
  situationClips: situationAudio,
  afterChoiceClips: afterChoice,
  clipsWhileMuted: mutedPlayback,
  nonOk: audioRequests.filter((item) => item.status !== 200).length,
  sample: audioRequests.slice(0, 3).map((item) => item.url.split('/').pop()),
  requestFailures: failures,
  pageErrors: errors,
}, null, 1));
await browser.close();
