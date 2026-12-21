import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { GRADES } from '../src/curriculum.mjs';

const baseUrl = process.env.GAME_URL ?? 'http://127.0.0.1:5176/';
const browser = await chromium.launch({ headless: true, channel: 'msedge' });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const pageErrors = [];
const externalRequests = [];
page.on('pageerror', (error) => pageErrors.push(error.message));
page.on('request', (request) => {
  if (!request.url().startsWith('http://127.0.0.1:5176/')) externalRequests.push(request.url());
});

try {
  await page.goto(baseUrl, { waitUntil: 'networkidle' });
  assert.equal(await page.locator('#coverPanel').isVisible(), true, 'course cover should introduce the learning path');
  assert.match(await page.locator('#coverTitle').innerText(), /Mít/i);
  assert.match(await page.locator('#coverIntro').innerText(), /5 tình huống/i);
  assert.equal(await page.locator('#gradePanel').isVisible(), false);
  assert.equal(await page.locator('#soundToggle').getAttribute('aria-pressed'), 'true');
  await page.locator('#soundToggle').click();
  assert.equal(await page.locator('#soundToggle').getAttribute('aria-pressed'), 'false');
  assert.match(await page.locator('#soundToggleLabel').innerText(), /tắt/i);
  await page.locator('#soundToggle').click();
  assert.equal(await page.locator('#soundToggle').getAttribute('aria-pressed'), 'true');
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'cover should fit a phone viewport');
  await page.setViewportSize({ width: 1280, height: 900 });
  assert.equal(await page.locator('#practiceTab').count(), 0, 'free-play tab should be removed');
  assert.equal(await page.locator('#activityGrid').count(), 0, 'bonus theme games should be removed');
  assert.equal(await page.locator('#teacherNote').count(), 0, 'non-lesson note banners should be removed');
  assert.equal(await page.locator('.footer-note, #backHomeButton').count(), 0);
  await page.locator('#startCourseButton').click();
  assert.equal(await page.locator('#gradePanel').isVisible(), true);
  assert.equal(await page.locator('#gradeGrid .grade-card-button').count(), 5);

  let completedLessons = 0;
  for (const grade of GRADES) {
    await page.getByRole('button', { name: new RegExp(`Xem 5 bài của ${grade.title}`, 'i') }).click();
    assert.equal(await page.locator('#lessonPanel').isVisible(), true);
    assert.equal(await page.locator('#lessonPageTitle').innerText(), `${grade.title} · Chọn bài`);
    assert.equal(await page.locator('#lessonGrid .lesson-card').count(), 5);
    assert.deepEqual(await page.locator('#lessonGrid .lesson-title').allInnerTexts(), grade.lessons.map((lesson) => lesson.title));

    for (let lessonIndex = 0; lessonIndex < grade.lessons.length; lessonIndex += 1) {
      const lesson = grade.lessons[lessonIndex];
      assert.equal(lesson.situations.length, 5);
      await page.getByRole('button', { name: new RegExp(`Bắt đầu bài ${lessonIndex + 1}:`, 'i') }).click();
      assert.equal(await page.locator('#gamePanel').isVisible(), true);
      assert.equal(await page.locator('#sceneTitle').innerText(), lesson.title);
      assert.equal(await page.locator('#sceneProgress').innerText(), '1 / 5');
      assert.equal(await page.locator('#lessonObjective').innerText(), lesson.objective);
      assert.equal(await page.locator('#choiceGrid .choice-button').count(), 3);
      for (let situationIndex = 0; situationIndex < lesson.situations.length; situationIndex += 1) {
        const situation = lesson.situations[situationIndex];
        if (grade.grade === 1 && lessonIndex === 0 && situationIndex === 0) {
          const wrong = situation.choices.find((choice) => !choice.safe);
          await page.locator('#choiceGrid .choice-button', { hasText: wrong.text }).click();
          assert.equal(await page.locator('#sceneProgress').innerText(), '1 / 5');
          assert.equal(await page.locator('#feedback').innerText(), wrong.feedback);
          assert.equal(await page.locator('#verdict').innerText(), 'Bé chọn chưa đúng rồi.');
          assert.equal(await page.locator('#nextSceneButton').isVisible(), false);
        }
        const safe = situation.choices.find((choice) => choice.safe);
        await page.locator('#choiceGrid .choice-button', { hasText: safe.text }).click();
        assert.equal(await page.locator('#verdict').innerText(), 'Đúng rồi!');
        assert.equal(await page.locator('#nextSceneButton').isVisible(), true, 'phải bấm nút mới sang tình huống kế');
        await page.locator('#nextSceneButton').click();
        if (situationIndex < 4) {
          assert.equal(await page.locator('#sceneProgress').innerText(), `${situationIndex + 2} / 5`);
          assert.equal(await page.locator('#hazardLabel').innerText(), `NGUY CƠ: ${lesson.situations[situationIndex + 1].hazard}`);
        }
      }
      completedLessons += 1;
      assert.equal(await page.locator('#finishPanel').isVisible(), true);
      assert.equal(await page.locator('#curriculumProgress').innerText(), `${completedLessons} / 25`);
      assert.equal(await page.locator('#classPrompt').innerText(), lesson.teacherPrompt);
      assert.match(await page.locator('#finishCopy').innerText(), /5 tình huống/i);
      await page.getByRole('button', { name: new RegExp(`Về 5 bài lớp ${grade.grade}`, 'i') }).click();
      assert.equal(await page.locator('#lessonPanel').isVisible(), true);
    }

    assert.equal(await page.locator('#lessonGrid .lesson-card.is-complete').count(), 5);
    await page.locator('#backToGrades').click();
    assert.equal(await page.locator('#gradePanel').isVisible(), true);
  }

  assert.equal(completedLessons, 25);
  assert.equal(await page.locator('#curriculumProgress').innerText(), '25 / 25');
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  assert.deepEqual(pageErrors, []);
  assert.deepEqual(externalRequests, []);
  console.log('BROWSER SMOKE PASS: cover → five class cards → five lesson cards/class → five hazard situations/lesson; 125 safe choices; non-lesson menus absent; mobile/no external requests/errors.');
} finally {
  await browser.close();
}
