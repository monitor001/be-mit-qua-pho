// Kiểm tra luồng mới: nút loa, thông báo đúng/sai, nút “Tình huống kế tiếp”.
import { chromium } from 'playwright';

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:5176/';
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
const clips = [];
page.on('pageerror', (error) => errors.push(String(error)));
page.on('response', (r) => { if (r.url().includes('/assets/audio/')) clips.push(r.url().split('/').pop()); });

await page.goto(baseUrl, { waitUntil: 'networkidle' });
await page.locator('#startCourseButton').click();
await page.locator('.grade-card-button').first().click();
await page.locator('.lesson-card-button').first().click();
await page.waitForTimeout(900);

// Nút loa tình huống
await page.locator('#speakSceneButton').click();
await page.waitForTimeout(400);
const sceneClip = clips.at(-1);
const sceneSpeakCount = clips.filter((c) => c === sceneClip).length;

// Nút loa của từng đáp án (3 cái)
const rows = await page.locator('#choiceGrid .choice-button').count();
const speakButtons = await page.locator('.choice-speak').count();
const insideButton = await page.evaluate(() => document.querySelectorAll('.choice-button .choice-speak').length);
clips.length = 0;
await page.locator('.choice-button .choice-speak').first().click();
await page.waitForTimeout(500);
const speakOnlyAnswer = {
  requested: [...new Set(clips)],
  hasAnswerClip: clips.some((c) => c.includes('__ans-')),
  hasFeedbackClip: clips.some((c) => c.includes('__fb-')),
  verdictUnchanged: await page.locator('#verdict').isHidden(),
  progressUnchanged: (await page.locator('#sceneProgress').innerText()) === '1 / 5',
};

// Mở lại bài từ đầu để thử từng lựa chọn trên trạng thái sạch.
async function freshLesson() {
  await page.locator('#exitActivityButton').click();
  await page.locator('.lesson-card-button').first().click();
  await page.waitForTimeout(500);
}

let wrongIndex = -1;
let safeIndex = -1;
for (let i = 0; i < 3; i += 1) {
  await freshLesson();
  await page.locator('#choiceGrid .choice-button').nth(i).click();
  await page.waitForTimeout(450);
  const verdict = await page.locator('#verdict').innerText();
  if (verdict.includes('chưa đúng')) { if (wrongIndex < 0) wrongIndex = i; }
  else if (safeIndex < 0) safeIndex = i;
}

// Chọn sai: thông báo + giao diện buồn + không hiện nút kế tiếp, không đổi tình huống
await freshLesson();
clips.length = 0;
const progressBefore = await page.locator('#sceneProgress').innerText();
await page.locator('#choiceGrid .choice-button').nth(wrongIndex).click();
await page.waitForTimeout(500);
const afterWrong = {
  chosenIndex: wrongIndex,
  verdict: await page.locator('#verdict').innerText(),
  progress: await page.locator('#sceneProgress').innerText(),
  progressUnchanged: (await page.locator('#sceneProgress').innerText()) === progressBefore,
  nextHidden: await page.locator('#nextSceneButton').isHidden(),
  feedback: (await page.locator('#feedback').innerText()).slice(0, 30),
  mood: await page.locator('.scene-art-wrap').getAttribute('data-mood'),
  clipOrder: [...new Set(clips)],
};

// Chọn đúng: thông báo đúng + hiện nút kế tiếp + vẫn ở tình huống cũ
await page.locator('#choiceGrid .choice-button').nth(safeIndex).click();
await page.waitForTimeout(500);
await page.waitForTimeout(500);
const afterCorrect = {
  verdict: await page.locator('#verdict').innerText(),
  progress: await page.locator('#sceneProgress').innerText(),
  nextVisible: await page.locator('#nextSceneButton').isVisible(),
};
await page.locator('#nextSceneButton').click();
await page.waitForTimeout(700);
const afterNext = {
  progress: await page.locator('#sceneProgress').innerText(),
  verdictHidden: await page.locator('#verdict').isHidden(),
  nextHidden: await page.locator('#nextSceneButton').isHidden(),
};

console.log(JSON.stringify({
  sceneSpeakerPlays: sceneSpeakCount >= 2,
  choiceRows: rows,
  choiceSpeakButtons: speakButtons,
  speakInsideChoiceButton: insideButton,
  speakOnlyAnswer,
  afterWrong,
  afterCorrect,
  afterNext,
  verdictClips: clips.filter((c) => c.startsWith('verdict')),
  pageErrors: errors,
}, null, 1));
await browser.close();
