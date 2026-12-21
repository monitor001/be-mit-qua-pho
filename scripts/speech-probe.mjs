import { chromium } from 'playwright';

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const pageErrors = [];
page.on('pageerror', (error) => pageErrors.push(error.message));
await page.addInitScript(() => {
  window.__spoken = [];
  window.__cancels = 0;
  window.__voices = [{ name: 'Microsoft An Online (Natural) - Vietnamese (Vietnam)', lang: 'vi-VN', localService: false }];
  const fake = {
    getVoices: () => window.__voices,
    speak(utterance) { window.__spoken.push({ text: utterance.text, lang: utterance.lang, voice: utterance.voice?.name ?? null }); },
    cancel() { window.__cancels += 1; },
  };
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, get: () => fake });
});

const read = () => page.evaluate(() => ({ spoken: window.__spoken, cancels: window.__cancels }));

await page.goto('http://127.0.0.1:5176/', { waitUntil: 'networkidle' });
await page.locator('#startCourseButton').click();
await page.getByRole('button', { name: /Xem 5 bài của Lớp 1/i }).click();
await page.getByRole('button', { name: /Bắt đầu bài 1/i }).click();
const afterScene = await read();
const wrongId = await page.evaluate(() => [...document.querySelectorAll('#choiceGrid .choice-button')].find((b) => b.id !== 'choice-safe')?.id);
await page.locator(`#${wrongId}`).click();
const afterWrong = await read();
await page.locator('#choice-safe').click();
const afterSafe = await read();

console.log(JSON.stringify({
  situationSpeech: afterScene.spoken,
  wrongAnswerSpeech: afterWrong.spoken.at(-1),
  afterSafeTail: afterSafe.spoken.slice(-2),
  cancels: afterSafe.cancels,
  pageErrors,
}, null, 2));
await browser.close();
