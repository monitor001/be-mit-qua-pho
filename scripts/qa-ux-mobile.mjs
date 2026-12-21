// QA UX Mobile — Bé Mít Qua Phố
// 4 thiết bị: iPhone SE 375x667, iPhone 14 Pro 393x852, iPad 820x1180, Android nhỏ 360x740
import { chromium } from 'playwright';

const BASE_URL = 'http://127.0.0.1:5176/';
const DEVICES = [
  { id: 'iphone-se', name: 'iPhone SE', w: 375, h: 667 },
  { id: 'iphone14-pro', name: 'iPhone 14 Pro', w: 393, h: 852 },
  { id: 'ipad', name: 'iPad', w: 820, h: 1180 },
  { id: 'android-nho', name: 'Android nhỏ', w: 360, h: 740 },
];
const MIN_TAP = 44;
const SCRATCH = 'C:/Users/hoang/AppData/Local/hermes/cache/scratch';

async function box(selector, page) {
  const els = await page.locator(selector).all();
  if (els.length === 0) return null;
  const handle = await els[0].elementHandle();
  if (!handle) return null;
  const bb = await handle.boundingBox();
  handle.dispose();
  return bb;
}

async function boxMulti(selector, page) {
  const els = await page.locator(selector).all();
  const out = [];
  for (const el of els) {
    const handle = await el.elementHandle();
    if (handle) {
      const bb = await handle.boundingBox();
      handle.dispose();
      out.push(bb);
    }
  }
  return out;
}

async function screenshot(page, label) {
  const path = `${SCRATCH}/qa-ux-${label}.png`;
  await page.screenshot({ path, fullPage: false });
  return path;
}

async function run() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const results = {};

  for (const device of DEVICES) {
    const page = await browser.newPage({
      viewport: { width: device.w, height: device.h },
      deviceScaleFactor: 2,
    });

    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(`[console.error] ${msg.text()}`);
    });

    const id = device.id;

    // ===== 1. Đến trang bìa =====
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    const coverOverflow = await page.evaluate(() => {
      const main = document.querySelector('.app-shell');
      if (!main) return 'no-app-shell';
      const style = window.getComputedStyle(main);
      const margin = parseFloat(style.marginLeft) + parseFloat(style.marginRight);
      const w = main.scrollWidth;
      const vpw = window.innerWidth || document.documentElement.clientWidth;
      return { scrollWidth: w, viewWidth: vpw, overflow: w > vpw + 1, margin };
    });

    const startBtn = await box('#startCourseButton', page);
    const offlineBtn = await box('#offlineCacheButton', page);
    await screenshot(page, `${id}-cover`);

    // ===== 2. Vào danh sách lớp =====
    await page.locator('#startCourseButton').click();
    await page.waitForTimeout(600);

    const gradeOverflow = await page.evaluate(() => {
      const main = document.querySelector('.app-shell');
      const w = main.scrollWidth;
      const vpw = window.innerWidth || document.documentElement.clientWidth;
      return { scrollWidth: w, viewWidth: vpw, overflow: w > vpw + 1 };
    });

    const backToCoverBtn = await box('#backToCoverButton', page);
    const gradeButtons = await boxMulti('.grade-card-button', page);
    await screenshot(page, `${id}-grades`);

    // ===== 3. Vào danh sách bài =====
    if (gradeButtons.length > 0) {
      const gradeEls = await page.locator('.grade-card-button').all();
      await gradeEls[0].click();
      await page.waitForTimeout(600);
    }

    const lessonOverflow = await page.evaluate(() => {
      const main = document.querySelector('.app-shell');
      const w = main.scrollWidth;
      const vpw = window.innerWidth || document.documentElement.clientWidth;
      return { scrollWidth: w, viewWidth: vpw, overflow: w > vpw + 1 };
    });

    const backToGradesBtn = await box('#backToGrades', page);
    const lessonButtons = await boxMulti('.lesson-card-button', page);
    await screenshot(page, `${id}-lessons`);

    // ===== 4. Vào màn tình huống =====
    if (lessonButtons.length > 0) {
      const lessonEls = await page.locator('.lesson-card-button').all();
      await lessonEls[0].click();
      await page.waitForTimeout(900);
    }

    const sceneOverflowBefore = await page.evaluate(() => {
      const main = document.querySelector('.app-shell');
      const w = main.scrollWidth;
      const vpw = window.innerWidth || document.documentElement.clientWidth;
      return { scrollWidth: w, viewWidth: vpw, overflow: w > vpw + 1 };
    });

    const speakSceneBtn = await box('#speakSceneButton', page);
    const choiceButtons = await boxMulti('.choice-button', page);
    const choiceSpeaks = await boxMulti('.choice-speak', page);

    const overlapInfo = await page.evaluate(() => {
      const rows = document.querySelectorAll('.choice-row');
      const rowsInfo = [];
      rows.forEach((row, ri) => {
        const btns = row.querySelectorAll('.choice-button, .choice-speak');
        const rects = [];
        btns.forEach((b) => {
          const r = b.getBoundingClientRect();
          rects.push({ tag: b.tagName, cls: b.className, x: r.x, y: r.y, w: r.width, h: r.height });
        });
        rowsInfo.push({ rowIndex: ri, rects });
      });
      return rowsInfo;
    });

    // Tìm đáp án sai và đúng
    let wrongIndex = -1;
    let safeIndex = -1;
    for (let i = 0; i < 3; i++) {
      const rowBtns = page.locator('.choice-row').nth(i).locator('.choice-button');
      await rowBtns.click();
      await page.waitForTimeout(500);
      const verdictText = await page.locator('#verdict').innerText().catch(() => '');
      if (verdictText.includes('chưa đúng') || verdictText.includes('sai') || verdictText.includes('không an toàn')) {
        if (wrongIndex < 0) wrongIndex = i;
      } else if (verdictText.length > 0 && safeIndex < 0) {
        safeIndex = i;
      }
      await page.locator('#exitActivityButton').click();
      await page.waitForTimeout(400);
      await page.locator('.lesson-card-button').first().click();
      await page.waitForTimeout(900);
    }

    if (wrongIndex < 0) wrongIndex = 0;
    if (safeIndex < 0) safeIndex = wrongIndex === 0 ? 1 : 0;

    // ===== Chọn sai =====
    const choiceBtnsWrong = await page.locator('.choice-button').all();
    if (choiceBtnsWrong[wrongIndex]) {
      await choiceBtnsWrong[wrongIndex].click();
      await page.waitForTimeout(600);
    }

    const sceneOverflowAfterWrong = await page.evaluate(() => {
      const main = document.querySelector('.app-shell');
      const w = main.scrollWidth;
      const vpw = window.innerWidth || document.documentElement.clientWidth;
      return { scrollWidth: w, viewWidth: vpw, overflow: w > vpw + 1 };
    });

    const verdictAfterWrong = await page.locator('#verdict').isVisible();
    const verdictTextAfterWrong = await page.locator('#verdict').innerText().catch(() => '(không có)');
    const nextAfterWrong = await page.locator('#nextSceneButton').isVisible();

    const speakSceneBtnAfter = await box('#speakSceneButton', page);
    const nextSceneBtnAfter = await box('#nextSceneButton', page);
    await screenshot(page, `${id}-wrong`);

    // Quay lại
    await page.locator('#exitActivityButton').click();
    await page.waitForTimeout(400);
    await page.locator('.lesson-card-button').first().click();
    await page.waitForTimeout(900);

    // ===== Chọn đúng =====
    const choiceBtnsCorrect = await page.locator('.choice-button').all();
    if (choiceBtnsCorrect[safeIndex]) {
      await choiceBtnsCorrect[safeIndex].click();
      await page.waitForTimeout(600);
    }

    const sceneOverflowAfterCorrect = await page.evaluate(() => {
      const main = document.querySelector('.app-shell');
      const w = main.scrollWidth;
      const vpw = window.innerWidth || document.documentElement.clientWidth;
      return { scrollWidth: w, viewWidth: vpw, overflow: w > vpw + 1 };
    });

    const verdictAfterCorrect = await page.locator('#verdict').isVisible();
    const verdictTextAfterCorrect = await page.locator('#verdict').innerText().catch(() => '(không có)');
    const nextAfterCorrect = await page.locator('#nextSceneButton').isVisible();

    const speakSceneBtnCorrect = await box('#speakSceneButton', page);
    const nextSceneBtnCorrect = await box('#nextSceneButton', page);
    await screenshot(page, `${id}-correct`);

    // ===== 5. Hoàn thành bằng tap =====
    if (nextAfterCorrect) {
      await page.locator('#nextSceneButton').click();
      await page.waitForTimeout(700);
    }

    results[id] = {
      device: device.name,
      viewport: { width: device.w, height: device.h },
      cover: {
        overflow: coverOverflow,
        startBtn,
        offlineBtn,
      },
      grades: {
        overflow: gradeOverflow,
        backBtn: backToCoverBtn,
        gradeButtons,
      },
      lessons: {
        overflow: lessonOverflow,
        backBtn: backToGradesBtn,
        lessonButtons,
      },
      sceneBeforeVerdict: {
        overflow: sceneOverflowBefore,
        speakSceneBtn,
        choiceButtons,
        choiceSpeaks,
        overlap: overlapInfo,
      },
      sceneAfterWrong: {
        overflow: sceneOverflowAfterWrong,
        verdictVisible: verdictAfterWrong,
        verdictText: verdictTextAfterWrong.slice(0, 100),
        nextVisible: nextAfterWrong,
        speakSceneBtn: speakSceneBtnAfter,
        nextSceneBtn: nextSceneBtnAfter,
        screenshotWrong: `${SCRATCH}/qa-ux-${id}-wrong.png`,
      },
      sceneAfterCorrect: {
        overflow: sceneOverflowAfterCorrect,
        verdictVisible: verdictAfterCorrect,
        verdictText: verdictTextAfterCorrect.slice(0, 100),
        nextVisible: nextAfterCorrect,
        speakSceneBtn: speakSceneBtnCorrect,
        nextSceneBtn: nextSceneBtnCorrect,
        screenshotCorrect: `${SCRATCH}/qa-ux-${id}-correct.png`,
      },
      tapComplete: nextAfterCorrect ? 'YES' : 'NO_NEXT_BUTTON',
      pageErrors: errors,
    };

    await page.close();
  }

  await browser.close();
  console.log(JSON.stringify(results, null, 2));
}

run().catch((e) => {
  console.error('FATAL:', e);
  process.exit(1);
});
