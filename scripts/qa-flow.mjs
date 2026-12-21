// Kiểm thử vận hành luồng học — Bé Mít Qua Phố
// Chạy: cd D:/AI Kiem Tien/ideas/be-mit-qua-pho && node scripts/qa-flow.mjs
import { chromium } from 'playwright';
import { GRADES } from '../src/curriculum.mjs';

const baseUrl = 'http://127.0.0.1:5176/';
const phoneVp = { width: 390, height: 844 };
const deskVp = { width: 1280, height: 900 };

const browser = await chromium.launch({ headless: true, channel: 'msedge' });
const page = await browser.newPage({ viewport: deskVp });

const pageErrors = [];
const externalReqs = [];
page.on('pageerror', (e) => pageErrors.push(e.message));
page.on('request', (r) => {
  if (!r.url().startsWith(baseUrl)) externalReqs.push(r.url());
});

const wait = (ms) => page.waitForTimeout(ms);

// ── helpers ────────────────────────────────────────────────────────────────

/** Click a choice button by its exact visible text (matches getByRole behavior). */
async function pickChoice(text) {
  await page.getByRole('button', { name: text }).click();
}

/** Ensure the page is on the cover panel; navigate back if needed. */
async function ensureCover() {
  const onCover = await page.locator('#coverPanel').isVisible();
  if (onCover) return;
  // If in game, exit to lessons.
  if (await page.locator('#gamePanel').isVisible()) {
    await page.locator('#exitActivityButton').click();
    await wait(400);
  }
  // If in lessons, go back to grades.
  if (await page.locator('#lessonPanel').isVisible()) {
    const b = page.locator('#backToGrades');
    if (await b.count() > 0 && await b.isVisible()) {
      await b.click();
      await wait(400);
    }
  }
  // If in grades, go back to cover.
  if (await page.locator('#gradePanel').isVisible()) {
    const b = page.locator('#backToCoverButton');
    if (await b.count() > 0 && await b.isVisible()) {
      await b.click();
      await wait(400);
    }
  }
  // Final fallback: reload.
  if (!(await page.locator('#coverPanel').isVisible())) {
    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    await wait(400);
  }
}

/** Navigate from cover → Lớp 1 → Bài 1, wait for game panel with 1/5. */
async function startLesson1() {
  await ensureCover();
  await page.locator('#startCourseButton').click();
  await wait(350);
  await page.locator('.grade-card-button').nth(0).click();
  await wait(350);
  await page.locator('.lesson-card-button').nth(0).click();
  await wait(500);
  await page.waitForFunction(
    () => {
      const g = document.querySelector('#gamePanel');
      const p = document.querySelector('#sceneProgress');
      return g && !g.hidden && p && p.textContent === '1 / 5';
    },
    { timeout: 10000 }
  );
}

/** Wait for #sceneProgress to show a specific value. */
async function waitForProgress(expected) {
  await page.waitForFunction(
    (exp) => document.querySelector('#sceneProgress').textContent === exp,
    expected,
    { timeout: 8000 }
  );
}

// ── results ────────────────────────────────────────────────────────────────

const R = {
  a: { status: 'FAIL', ev: '' },
  b: { status: 'FAIL', ev: '' },
  c: { status: 'FAIL', ev: '' },
  d: { status: 'FAIL', ev: '' },
  e: { status: 'FAIL', ev: '' },
  f: { status: 'FAIL', ev: '' },
};

// ── (a) An toàn: 5 tình huống → 5/5, sao tăng, màn kết thúc ───────────────

try {
  await startLesson1();
  const lesson = GRADES[0].lessons[0];
  if (lesson.situations.length !== 5) throw new Error('Lesson không có 5 tình huống');

  const progressLog = [];
  for (let i = 0; i < 5; i++) {
    const sit = lesson.situations[i];
    const safe = sit.choices.find((c) => c.safe);
    if (!safe) throw new Error(`Tình huống ${i + 1}: không có đáp án an toàn`);

    // Kiểm tra nhãn nguy cơ.
    const hazard = await page.locator('#hazardLabel').innerText();
    if (!hazard.includes(sit.hazard)) {
      throw new Error(`hazardMismatch tình huống ${i + 1}: "${hazard}"`);
    }

    // Chọn đáp án an toàn.
    await pickChoice(safe.text);

    // Chờ tiến trình cập nhật (trừ tình huống cuối cùng).
    if (i < 4) {
      const expected = `${i + 2} / 5`;
      await waitForProgress(expected);
      progressLog.push(expected);
    }
  }

  // Chờ màn kết thúc hiện.
  await page.waitForFunction(() => !document.querySelector('#finishPanel').hidden, { timeout: 10000 });

  const finishVis = await page.locator('#finishPanel').isVisible();
  if (!finishVis) throw new Error('Màn kết thúc không hiện');

  // Sao trên màn kết thúc (đọc từ #finishStars).
  const starsText = await page.locator('#finishStars').innerText();
  const starCount = (starsText.match(/★/g) || []).length;
  if (starCount !== 5) throw new Error(`Expected 5 sao, có ${starCount}`);

  const finishCopy = await page.locator('#finishCopy').innerText();
  const prog = await page.locator('#curriculumProgress').innerText();

  R.a = {
    status: 'PASS',
    ev: [
      `Bìa → 5 lớp → 5 bài → 5 tình huống`,
      `Đếm: ${progressLog.join(' → ')}`,
      `Sao: ${starCount}/5 ★`,
      `Màn kết thúc: "${finishCopy.substring(0, 70).trim()}"`,
      `Tiến độ: ${prog}`,
    ].join('; '),
  };
} catch (err) {
  R.a = { status: 'FAIL', ev: `Lỗi: ${err.message}` };
}

// ── (b) Chưa an toàn: không bị chặn, phản hồi nhẹ, thử lại được ───────────

try {
  await startLesson1();
  const lesson = GRADES[0].lessons[0];
  const sit1 = lesson.situations[0];
  const unsafe = sit1.choices.find((c) => !c.safe);
  if (!unsafe) throw new Error('Không có đáp án chưa an toàn');

  // Xác nhận đang ở 1/5.
  const progBefore = await page.locator('#sceneProgress').innerText();
  if (progBefore !== '1 / 5') throw new Error(`Expected 1/5, có ${progBefore}`);

  // Chọn đáp án chưa an toàn.
  await pickChoice(unsafe.text);
  await wait(300);

  // Kiểm tra: vẫn 1/5 (không bị chặn).
  const progAfter = await page.locator('#sceneProgress').innerText();
  if (progAfter !== '1 / 5') throw new Error(`Sau chọn không an toàn: mong đợi 1/5, có ${progAfter}`);

  // Phản hồi nhẹ nhàng.
  const feedback = await page.locator('#feedback').innerText();
  if (!feedback.includes(unsafe.feedback)) throw new Error(`Feedback không khớp: "${feedback}"`);

  // Sao không tăng.
  const starsBefore = await page.locator('#stars').innerText();
  const starCountBefore = (starsBefore.match(/★/g) || []).length;
  if (starCountBefore !== 0) throw new Error(`Sao phải 0, có ${starCountBefore}`);

  // Thử lại: chọn đáp án an toàn.
  const safe = sit1.choices.find((c) => c.safe);
  if (!safe) throw new Error('Không có đáp án an toàn (thử lại)');

  await pickChoice(safe.text);
  await waitForProgress('2 / 5');

  R.b = {
    status: 'PASS',
    ev: [
      `Chọn "${unsafe.text.substring(0, 45)}" → không bị chặn, vẫn 1/5`,
      `Phản hồi: "${feedback.substring(0, 60).trim()}"`,
      `Sao: ${starCountBefore}/5 ★ (không tăng)`,
      `Thử lại "${safe.text.substring(0, 45)}" → 2/5`,
    ].join('; '),
  };
} catch (err) {
  R.b = { status: 'FAIL', ev: `Lỗi: ${err.message}` };
}

// ── (c) Nút quay lại: bài → danh sách lớp → bìa ───────────────────────────

try {
  await ensureCover();
  await page.locator('#startCourseButton').click();
  await wait(350);
  await page.locator('.grade-card-button').nth(0).click();
  await wait(350);

  if (!(await page.locator('#lessonPanel').isVisible())) throw new Error('Lesson panel không hiện');

  await page.locator('.lesson-card-button').nth(0).click();
  await wait(500);

  if (!(await page.locator('#gamePanel').isVisible())) throw new Error('Game panel không hiện');

  // Game → Lessons.
  await page.locator('#exitActivityButton').click();
  await wait(400);

  if (!(await page.locator('#lessonPanel').isVisible())) throw new Error('Lesson panel không hiện sau exit');
  const titleAfter = await page.locator('#lessonPageTitle').innerText();
  const expectedTitle = `${GRADES[0].title} · Chọn bài`;
  if (titleAfter !== expectedTitle) throw new Error(`Tiêu đề lesson: mong đợi "${expectedTitle}", có "${titleAfter}"`);

  // Lessons → Grades.
  await page.locator('#backToGrades').click();
  await wait(400);

  if (!(await page.locator('#gradePanel').isVisible())) throw new Error('Grade panel không hiện');
  const hubTitle = await page.locator('#hubTitle').innerText();
  if (hubTitle !== 'Chọn lớp học') throw new Error(`Tiêu đề grade: mong đợi "Chọn lớp học", có "${hubTitle}"`);

  // Grades → Cover.
  await page.locator('#backToCoverButton').click();
  await wait(400);

  if (!(await page.locator('#coverPanel').isVisible())) throw new Error('Cover panel không hiện');
  const coverTitle = await page.locator('#coverTitle').innerText();
  if (!coverTitle.includes('Mít')) throw new Error(`Tiêu đề cover: "${coverTitle}"`);

  R.c = {
    status: 'PASS',
    ev: [
      `Game → #exitActivityButton → LessonPanel ("${expectedTitle}")`,
      `LessonPanel → #backToGrades → GradePanel ("Chọn lớp học")`,
      `GradePanel → #backToCoverButton → CoverPanel`,
    ].join('; '),
  };
} catch (err) {
  R.c = { status: 'FAIL', ev: `Lỗi: ${err.message}` };
}

// ── (d) Tắt âm thanh: không phát gì ────────────────────────────────────────

try {
  await ensureCover();

  const toggle = page.locator('#soundToggle');
  const ariaOn = await toggle.getAttribute('aria-pressed');
  if (ariaOn !== 'true') throw new Error(`Expected aria-pressed=true, có ${ariaOn}`);

  // Tắt âm thanh.
  await toggle.click();
  await wait(300);

  const ariaOff = await toggle.getAttribute('aria-pressed');
  if (ariaOff !== 'false') throw new Error(`Expected aria-pressed=false, có ${ariaOff}`);

  // Kiểm tra icon + nhãn.
  const icon = await page.locator('#soundToggle .sound-icon').innerText();
  const label = await page.locator('#soundToggleLabel').innerText();
  if (icon !== '🔇') throw new Error(`Icon: mong đợi 🔇, có ${icon}`);
  if (!label.includes('tắt')) throw new Error(`Nhãn: mong đợi chứa "tắt", có "${label}"`);

  // Hook AudioContext để đếm.
  await page.evaluate((tracker) => {
    window.__qaTracker = tracker;
    const Native = window.AudioContext || window.webkitAudioContext;
    if (Native) {
      window.__qaNative = Native;
      const Proxy = function (...a) {
        window.__qaTracker.contextCreated = true;
        const ctx = new Native(...a);
        const origOsc = ctx.createOscillator.bind(ctx);
        ctx.createOscillator = function (...a) {
          window.__qaTracker.oscillatorsCreated++;
          return origOsc(...a);
        };
        return ctx;
      };
      Proxy.prototype = Native.prototype;
      window.AudioContext = Proxy;
      window.webkitAudioContext = Proxy;
    }
  }, { contextCreated: false, oscillatorsCreated: 0 });

  // Đi qua 5 tình huống với âm thanh tắt.
  await page.locator('#startCourseButton').click();
  await wait(350);
  await page.locator('.grade-card-button').nth(0).click();
  await wait(350);
  await page.locator('.lesson-card-button').nth(0).click();
  await wait(500);
  await page.waitForFunction(
    () => !document.querySelector('#gamePanel').hidden && document.querySelector('#sceneProgress').textContent === '1 / 5',
    { timeout: 10000 }
  );

  const lessonD = GRADES[0].lessons[0];
  for (let i = 0; i < 5; i++) {
    const sit = lessonD.situations[i];
    const safe = sit.choices.find((c) => c.safe);
    await pickChoice(safe.text);
    await wait(300);
  }

  // Thu thập thống kê.
  const track = await page.evaluate(() => window.__qaTracker || { contextCreated: false, oscillatorsCreated: 0 });
  const ctxCreated = track.contextCreated === true;
  const oscCreated = track.oscillatorsCreated || 0;

  // Khôi phục AudioContext gốc.
  await page.evaluate(() => {
    if (window.__qaNative) {
      window.AudioContext = window.__qaNative;
      window.webkitAudioContext = window.__qaNative;
    }
    delete window.__qaTracker;
    delete window.__qaNative;
  });

  if (ctxCreated || oscCreated > 0) {
    throw new Error(`Âm thanh vẫn phát: context=${ctxCreated}, oscillators=${oscCreated}`);
  }

  R.d = {
    status: 'PASS',
    ev: [
      `aria-pressed: ${ariaOn} → ${ariaOff}`,
      `Icon: ${icon} | Nhãn: "${label}"`,
      `AudioContext tạo: ${ctxCreated ? 'Có' : 'Không'}`,
      `Oscillators tạo: ${oscCreated}`,
    ].join('; '),
  };
} catch (err) {
  R.d = { status: 'FAIL', ev: `Lỗi: ${err.message}` };
}

// ── (e) Viewport điện thoại 390x844 ────────────────────────────────────────

try {
  await page.setViewportSize(phoneVp);
  await wait(350);

  const noOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  if (!noOverflow) {
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    const iw = await page.evaluate(() => window.innerWidth);
    throw new Error(`Tràn ngang: scrollWidth=${sw} > innerWidth=${iw}`);
  }

  R.e = { status: 'PASS', ev: `390x844: scrollWidth ≤ innerWidth ✓` };
} catch (err) {
  R.e = { status: 'FAIL', ev: `Lỗi: ${err.message}` };
}

// ── (f) Không page error, không request ngoài ──────────────────────────────

const hasErrors = pageErrors.length > 0;
const hasExternal = externalReqs.length > 0;
R.f = {
  status: (hasErrors || hasExternal) ? 'FAIL' : 'PASS',
  ev: [
    `Page errors: ${hasErrors ? pageErrors.join('; ') : 'Không có'}`,
    `External requests: ${hasExternal ? externalReqs.join('; ') : 'Không có'}`,
  ].join('; '),
};

// ── báo cáo ────────────────────────────────────────────────────────────────

const allPass = Object.values(R).every((r) => r.status === 'PASS');
const status = allPass ? 'OK' : 'FAIL';

const report = [
  '# Báo cáo kiểm thử vận hành luồng học — Bé Mít Qua Phố',
  '',
  `**Thời gian:** ${new Date().toISOString()}`,
  `**Môi trường:** Playwright + MS Edge (headless), ${deskVp.width}x${deskVp.height}`,
  `**Cơ sở:** ${baseUrl}`,
  '',
  '## Kết quả từng mục',
  '',
  ...Object.entries(R).map(([k, r]) => {
    const labels = {
      a: '(a) Đường an toàn: 5 tình huống → 5/5, sao tăng, màn kết thúc',
      b: '(b) Đường chưa an toàn: không bị chặn, phản hồi nhẹ, thử lại được',
      c: '(c) Nút quay lại: bài → danh sách lớp → bìa',
      d: '(d) Tắt âm thanh (#soundToggle aria-pressed=false): không phát gì',
      e: '(e) Viewport điện thoại 390x844: không tràn ngang',
      f: '(f) Không page error, không request ra ngoài origin',
    };
    return [
      `### ${r.status === 'PASS' ? '✅' : '❌'} ${labels[k] || k}`,
      '',
      `> **Kết quả:** ${r.status}`,
      '',
      `**Bằng chứng:**`,
      '',
      r.ev.split('; ').map((l) => `- ${l}`).join('\n'),
      '',
    ].join('\n');
  }),
  '## Tổng hợp',
  '',
  `**STATUS: ${status}**`,
  '',
  (status === 'FAIL' ? `Các mục FAIL:` : 'Không có mục FAIL.') +
    '\n\n' +
    Object.entries(R)
      .filter(([, r]) => r.status === 'FAIL')
      .map(([k, r]) => `- **${k}**: ${r.ev}`)
      .join('\n') +
    '\n',
  '---',
  '*Script này không sửa mã nguồn ứng dụng. Chỉ kiểm thử vận hành.*',
  '',
].join('\n');

const reportPath = 'C:/Users/hoang/AppData/Local/hermes/cache/scratch/qa-app-flow.md';
const fs = await import('node:fs/promises');
await fs.writeFile(reportPath, report, 'utf-8');
console.log(report);

await browser.close();
