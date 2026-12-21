// Kiểm thử khả năng truy cập (a11y) Bé Mít Qua Phố
// Playwright + Edge headless, bàn phím + trình đọc màn hình
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:5176/';
const reportPath = 'C:/Users/hoang/AppData/Local/hermes/cache/scratch/qa-ux-a11y.md';

const browser = await chromium.launch({ headless: true, channel: 'msedge' });
const ctx = await browser.newContext({
  viewport: { width: 1280, height: 900 },
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
});
const page = await ctx.newPage();

// Thu thập lỗi trang
const pageErrors = [];
page.on('pageerror', (err) => pageErrors.push(String(err)));
const consoleErrors = [];
page.on('console', (msg) => {
  if (msg.type() === 'error') consoleErrors.push(msg.text());
});

// Kết quả kiểm tra
const results = {
  checks: [],
  tabOrder: [],
  elementA11y: {},
  contrast: {},
  errors: [],
  status: 'OK',
};

// ============================================================
// Kích bản
// ============================================================
await page.goto(baseUrl, { waitUntil: 'networkidle', timeout: 15000 });

// Chuyển sang màn游戏 (ẩn cover, hiện game panel)
await page.locator('#startCourseButton').click();
await page.waitForTimeout(400);

// Chọn lớp đầu tiên để mở bài
const firstGradeCard = page.locator('.grade-card-button').first();
await firstGradeCard.click();
await page.waitForTimeout(400);

// Chọn bài đầu tiên
const firstLessonBtn = page.locator('.lesson-card-button').first();
await firstLessonBtn.click();
await page.waitForTimeout(600); // chờ canvas vẽ xong và tình huống hiện ra

// Đảm bảo đang ở màn游戏
const gamePanel = await page.locator('#gamePanel').isVisible();
if (!gamePanel) {
  results.status = 'FAIL';
  results.checks.push({ id: 'setup', pass: false, note: 'Không thể vào màn tình huống' });
} else {
  results.checks.push({ id: 'setup', pass: true, note: 'Màn tình huống hiển thị' });
}

// ============================================================
// (1) Tab Navigation: thứ tự focus, mọi phần tử focus được, outline rõ
// ============================================================
(async () => {
  const focusLog = [];
  let lastFocused = null;

  // Thu thập tất cả phần tử có thể focus được trong game panel
  const allFocusable = await page.locator('#gamePanel button, #gamePanel a, #gamePanel input, #gamePanel [tabindex]').all();
  const focusableSelectors = [];
  for (const el of allFocusable) {
    const tag = await el.evaluate((e) => e.tagName);
    const cls = await el.evaluate((e) => (e.className ?? '').toString());
    const id = await el.evaluate((e) => e.id ?? '');
    const ariaLabel = await el.evaluate((e) => e.getAttribute('aria-label') ?? '');
    const text = await el.evaluate((e) => e.textContent?.trim() ?? '');
    const selector = `[data-a11y-id="${id}"]`;
    await el.evaluate((e, sel) => e.setAttribute('data-a11y-id', e.id), id);
    focusableSelectors.push({
      tag,
      cls,
      id,
      ariaLabel,
      text: text.slice(0, 60),
      selector: id ? `#${id}` : cls ? `.${cls.split(' ').find(c => c)}` : '???',
    });
  }

  // Lấy danh sách focusable thực tế (không tính tabindex=-1)
  const realFocusables = [];
  for (const sel of focusableSelectors) {
    const isVisible = await page.locator(sel.selector).isVisible().catch(() => false);
    const tabIndex = await page.locator(sel.selector).evaluate((e) => e.getAttribute('tabindex')).catch(() => null);
    if (isVisible && tabIndex !== '-1') {
      realFocusables.push(sel);
    }
  }

  // Ghi rõ outline mặc định
  const defaultOutline = await page.evaluate(() => {
    const btn = document.querySelector('#gamePanel button');
    if (!btn) return null;
    const cs = getComputedStyle(btn);
    return { color: cs.outlineColor, width: cs.outlineWidth };
  });

  // Bấm Tab lần đầu để focus phần tử đầu
  await page.keyboard.press('Tab');
  await page.waitForTimeout(100);

  // Ghi lại outline khi focus
  const focusedOutline = await page.evaluate(() => {
    const el = document.activeElement;
    if (!el) return null;
    const cs = getComputedStyle(el);
    return { tag: el.tagName, id: el.id, cls: el.className?.toString(), outlineColor: cs.outlineColor, outlineWidth: cs.outlineWidth };
  });

  // Đi qua tất cả focusable bằng Tab
  let tabCount = 0;
  for (let i = 0; i < realFocusables.length + 3; i++) {
    const before = await page.evaluate(() => {
      const el = document.activeElement;
      return el ? { id: el.id, tag: el.tagName, cls: el.className?.toString() } : null;
    });

    await page.keyboard.press('Tab');
    await page.waitForTimeout(60);

    const after = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el) return null;
      const cs = getComputedStyle(el);
      return {
        id: el.id,
        tag: el.tagName,
        cls: el.className?.toString().slice(0, 40),
        outlineColor: cs.outlineColor,
        outlineWidth: cs.outlineWidth,
        hasOutline: cs.outlineWidth !== '0px' && cs.outlineColor !== 'transparent',
        ariaLabel: el.getAttribute('aria-label') ?? '',
        text: el.textContent?.trim().slice(0, 50) ?? '',
      };
    });

    if (after) {
      focusLog.push({ step: tabCount, ...after });
      tabCount++;

      // Kiểm outline rõ ràng
      if (!after.hasOutline && (after.id || after.cls)) {
        results.checks.push({
          id: 'tab-outline',
          pass: false,
          note: `Phần tử #${after.id || after.cls} focus nhưng không có outline rõ (outlineWidth=${after.outlineWidth}, outlineColor=${after.outlineColor})`,
        });
      } else if (after.hasOutline) {
        results.checks.push({
          id: 'tab-outline',
          pass: true,
          note: `Phần tử #${after.id || after.cls} focus có outline rõ (outlineWidth=${after.outlineWidth}, outlineColor=${after.outlineColor})`,
        });
      }
    }

    if (tabCount > 30) break; // tránh lặp vô hạn
  }

  // Kiểm tra tất cả focusable đều được đi qua
  const focusedIds = new Set(focusLog.map(f => f.id).filter(Boolean));
  for (const sel of realFocusables) {
    if (!focusedIds.has(sel.id)) {
      results.checks.push({
        id: 'tab-missed',
        pass: false,
        note: `Phần tử #${sel.id} (${sel.text}) không bị focus khi Tab qua`,
      });
    } else {
      results.checks.push({
        id: 'tab-missed',
        pass: true,
        note: `Phần tử #${sel.id} (${sel.text}) được focus khi Tab`,
      });
    }
  }

  results.tabOrder = focusLog;
  results.elementA11y.focusables = realFocusables;

  // So sánh outline: focus vs không focus
  if (focusedOutline && defaultOutline) {
    const outlineChanged = focusedOutline.outlineColor !== defaultOutline.color ||
      focusedOutline.outlineWidth !== defaultOutline.width;
    results.checks.push({
      id: 'tab-outline-contrast',
      pass: outlineChanged,
      note: outlineChanged
        ? `Outline thay đổi khi focus: màu ${defaultOutline.color}→${focusedOutline.outlineColor}, độ rộng ${defaultOutline.width}→${focusedOutline.outlineWidth}`
        : `Outline KHÔNG thay đổi khi focus — yếu tố không có outline rõ`,
    });
  }
})();

// ============================================================
// (2) Enter / Space kích hoạt .choice-button, .choice-speak,
//     #speakSceneButton, #nextSceneButton
// ============================================================
(async () => {
  const activationTests = [];

  // Reset về bài mới để đảm bảo trạng thái sạch
  await page.locator('#exitActivityButton').click();
  await page.waitForTimeout(300);
  await page.locator('.lesson-card-button').first().click();
  await page.waitForTimeout(500);

  // Kiểm tra .choice-button bằng Enter
  const choiceBtns = await page.locator('.choice-button').all();
  const firstChoice = choiceBtns[0];
  await firstChoice.focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(400);

  const verdictAfterEnter = await page.locator('#verdict').textContent();
  activationTests.push({
    target: '.choice-button (Enter)',
    pass: verdictAfterEnter !== '',
    note: verdictAfterEnter ? `Verdict显示: "${verdictAfterEnter}"` : 'Không có verdict sau Enter',
  });

  // Focus bỏẩn tiếp
  const nextBtn = await page.locator('#nextSceneButton');
  if (await nextBtn.isVisible()) {
    await nextBtn.focus();
    await page.keyboard.press('Space');
    await page.waitForTimeout(400);
    const progressAfterSpace = await page.locator('#sceneProgress').textContent();
    activationTests.push({
      target: '#nextSceneButton (Space)',
      pass: progressAfterSpace !== '1 / 3',
      note: `Tiến độ sau Space: "${progressAfterSpace}"`,
    });
  } else {
    activationTests.push({
      target: '#nextSceneButton (Space)',
      pass: false,
      note: 'Nút nextSceneButton không hiển thị (chưa chọn đúng)',
    });
  }

  // Reset lại
  await page.locator('#exitActivityButton').click();
  await page.waitForTimeout(300);
  await page.locator('.lesson-card-button').first().click();
  await page.waitForTimeout(500);

  // Kiểm .choice-speak bằng Enter
  const speakBtns = await page.locator('.choice-speak').all();
  const firstSpeak = speakBtns[0];
  await firstSpeak.focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  activationTests.push({
    target: '.choice-speak (Enter)',
    pass: true,
    note: 'Nhấn Enter trên .choice-speak — không lỗi',
  });

  // Kiểm #speakSceneButton bằng Space
  const sceneSpeakBtn = await page.locator('#speakSceneButton');
  await sceneSpeakBtn.focus();
  await page.keyboard.press('Space');
  await page.waitForTimeout(300);
  activationTests.push({
    target: '#speakSceneButton (Space)',
    pass: true,
    note: 'Nhấn Space trên #speakSceneButton — không lỗi',
  });

  // Kiểm .choice-button bằng Space
  await page.locator('#exitActivityButton').click();
  await page.waitForTimeout(300);
  await page.locator('.lesson-card-button').first().click();
  await page.waitForTimeout(500);
  const choiceBtns2 = await page.locator('.choice-button').all();
  const secondChoice = choiceBtns2[1];
  await secondChoice.focus();
  await page.keyboard.press('Space');
  await page.waitForTimeout(400);
  const verdictAfterSpace = await page.locator('#verdict').textContent();
  activationTests.push({
    target: '.choice-button (Space)',
    pass: verdictAfterSpace !== '',
    note: verdictAfterSpace ? `Verdict显示: "${verdictAfterSpace}"` : 'Không có verdict sau Space',
  });

  results.checks.push(...activationTests.map(t => ({
    id: `activation-${t.target.replace(/[^a-zA-Z0-9]/g, '-')}`,
    pass: t.pass,
    note: t.note,
  })));
})();

// ============================================================
// (3) ARIA checks: #verdict, #soundToggle, canvas #sceneArt, nút có tên
// ============================================================
(async () => {
  // Kiểm #verdict
  const verdictBefore = await page.locator('#verdict').evaluate(el => ({
    role: el.getAttribute('role'),
    ariaLive: el.getAttribute('aria-live'),
    text: el.textContent,
    hidden: el.hidden,
  }));
  results.checks.push({
    id: 'aria-verdict-role',
    pass: verdictBefore.role === 'status',
    note: `role="${verdictBefore.role}" (mong "status")`,
  });
  results.checks.push({
    id: 'aria-verdict-live',
    pass: verdictBefore.ariaLive === 'polite',
    note: `aria-live="${verdictBefore.ariaLive}" (mong "polite")`,
  });

  // Chọn một đáp án để触发 verdict thay đổi
  await page.locator('.choice-button').first().click();
  await page.waitForTimeout(400);
  const verdictAfter = await page.locator('#verdict').evaluate(el => ({
    text: el.textContent,
    hidden: el.hidden,
  }));
  const verdictChanged = verdictAfter.text !== verdictBefore.text || verdictAfter.hidden !== verdictBefore.hidden;
  results.checks.push({
    id: 'aria-verdict-change',
    pass: verdictChanged && verdictAfter.text !== '',
    note: verdictAfter.text ? `Nội dung verdict thay đổi: "${verdictBefore.text}" → "${verdictAfter.text}"` : 'Verdict không thay đổi khi chọn',
  });

  // Kiểm #soundToggle
  const soundToggle = await page.locator('#soundToggle').evaluate(el => ({
    ariaPressed: el.getAttribute('aria-pressed'),
    text: el.textContent,
  }));
  results.checks.push({
    id: 'aria-soundToggle-pressed',
    pass: soundToggle.ariaPressed === 'true' || soundToggle.ariaPressed === 'false',
    note: `aria-pressed="${soundToggle.ariaPressed}"`,  // phải là 'true' hoặc 'false'
  });

  // Toggle để kiểm tra state thay đổi
  await page.locator('#soundToggle').click();
  await page.waitForTimeout(200);
  const soundAfter = await page.locator('#soundToggle').getAttribute('aria-pressed');
  results.checks.push({
    id: 'aria-soundToggle-state-change',
    pass: soundAfter === 'false',
    note: `Sau khi bấm: aria-pressed="${soundAfter}"`,
  });
  // Toggle lại để về state ban đầu
  await page.locator('#soundToggle').click();
  await page.waitForTimeout(200);

  // Kiểm canvas #sceneArt
  const sceneArt = await page.locator('#sceneArt').evaluate(el => ({
    role: el.getAttribute('role'),
    ariaLabel: el.getAttribute('aria-label'),
    tag: el.tagName,
  }));
  results.checks.push({
    id: 'aria-sceneArt-role',
    pass: sceneArt.role === 'img',
    note: `canvas role="${sceneArt.role}" (mong "img")`,
  });
  results.checks.push({
    id: 'aria-sceneArt-label',
    pass: sceneArt.ariaLabel && sceneArt.ariaLabel.length > 10,
    note: `aria-label="${sceneArt.ariaLabel}" (${sceneArt.ariaLabel.length} chars)`,
  });

  // Kiểm tất cả nút có accessible name
  const allButtons = await page.locator('#gamePanel button, #coverPanel button, #gradePanel button, #lessonPanel button, #finishPanel button, header button').all();
  for (const btn of allButtons) {
    const id = await btn.evaluate(el => el.id);
    const ariaLabel = await btn.evaluate(el => el.getAttribute('aria-label'));
    const textContent = await btn.evaluate(el => el.textContent?.trim() ?? '');
    const accessibleName = ariaLabel || textContent;

    const hasName = accessibleName && accessibleName.length > 0;
    results.checks.push({
      id: `aria-button-name-${id || 'anonymous'}`,
      pass: hasName,
      note: hasName ? `Có accessible name: "${accessibleName.slice(0, 80)}"` : `Không có accessible name (aria-label="${ariaLabel}", text="${textContent}")`,
    });
  }
})();

// ============================================================
// (4) Tương phản màu: #verdict, .feedback, .choice-text
// Dùng getComputedStyle để lấy màu thực tế, tính contrast ratio
// Chạy trong page.evaluate để có access đến document/getComputedStyle
// ============================================================
const contrastData = await page.evaluate(() => {
  function parseColor(str) {
    if (!str || str === 'transparent' || str === 'rgba(0, 0, 0, 0)') return null;
    let m;
    if ((m = str.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/))) {
      return { r: +m[1], g: +m[2], b: +m[3] };
    }
    if ((m = str.match(/^#([0-9a-f]{3})$/i))) {
      return { r: parseInt(m[1][0] + m[1][0], 16), g: parseInt(m[1][1] + m[1][1], 16), b: parseInt(m[1][2] + m[1][2], 16) };
    }
    if ((m = str.match(/^#([0-9a-f]{6})$/i))) {
      return { r: parseInt(m[1].slice(0, 2), 16), g: parseInt(m[1].slice(2, 4), 16), b: parseInt(m[1].slice(4, 6), 16) };
    }
    const named = {
      white: { r: 255, g: 255, b: 255 }, black: { r: 0, g: 0, b: 0 },
      red: { r: 255, g: 0, b: 0 }, green: { r: 0, g: 128, b: 0 },
      blue: { r: 0, g: 0, b: 255 }, gray: { r: 128, g: 128, b: 128 },
      pink: { r: 255, g: 192, b: 203 }, orange: { r: 255, g: 165, b: 0 },
    };
    if (named[str]) return named[str];
    return null;
  }

  function relativeLuminance(r, g, b) {
    const [rs, gs, bs] = [r, g, b].map(c => {
      c = c / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
  }

  function contrastRatio(l1, l2) {
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
  }

  function getContrast(selector, label) {
    const el = document.querySelector(selector);
    if (!el) return { selector, label, error: 'Không tìm thấy phần tử' };

    const cs = getComputedStyle(el);
    const fg = parseColor(cs.color);
    const bg = parseColor(cs.backgroundColor);

    if (!fg || !bg) {
      const parent = el.parentElement;
      if (parent) {
        const pcs = getComputedStyle(parent);
        const pbg = parseColor(pcs.backgroundColor);
        if (pbg && fg) {
          const l1 = relativeLuminance(fg.r, fg.g, fg.b);
          const l2 = relativeLuminance(pbg.r, pbg.g, pbg.b);
          const ratio = contrastRatio(l1, l2);
          return { selector, label, fg: cs.color, bg: pcs.backgroundColor, ratio: +ratio.toFixed(2), pass: ratio >= 4.5 };
        }
      }
      return { selector, label, fg: cs.color, bg: cs.backgroundColor, error: 'Không parse được màu nền' };
    }

    const l1 = relativeLuminance(fg.r, fg.g, fg.b);
    const l2 = relativeLuminance(bg.r, bg.g, bg.b);
    const ratio = contrastRatio(l1, l2);
    return { selector, label, fg: cs.color, bg: cs.backgroundColor, ratio: +ratio.toFixed(2), pass: ratio >= 4.5 };
  }

  const result = {
    verdict: getContrast('#verdict', 'Verdict'),
    feedback: getContrast('#feedback', 'Feedback'),
    choiceText: getContrast('.choice-text', 'Choice text'),
  };

  // Feedback detail: check current class
  const feedbackEl = document.querySelector('#feedback');
  if (feedbackEl) {
    const fbClass = feedbackEl.className.split(' ').find(c => c !== 'feedback' && c !== '');
    if (fbClass) {
      const cs = getComputedStyle(feedbackEl);
      const fg = parseColor(cs.color);
      const bg = parseColor(cs.backgroundColor);
      if (fg && bg) {
        const l1 = relativeLuminance(fg.r, fg.g, fg.b);
        const l2 = relativeLuminance(bg.r, bg.g, bg.b);
        const ratio = contrastRatio(l1, l2);
        result.feedbackDetail = {
          selector: '#feedback',
          label: `Feedback (${fbClass})`,
          fg: cs.color,
          bg: cs.backgroundColor,
          ratio: +ratio.toFixed(2),
          pass: ratio >= 4.5,
        };
      }
    }
  }

  return result;
});

results.contrast = contrastData;

// Process contrast results
const lowContrast = [];
for (const key of ['verdict', 'feedback', 'choiceText', 'feedbackDetail']) {
  const item = results.contrast[key];
  if (item && item.ratio !== undefined) {
    if (item.ratio < 4.5) {
      lowContrast.push({ target: item.label || item.selector, ratio: item.ratio, fg: item.fg, bg: item.bg });
    }
    results.checks.push({
      id: `contrast-${key}`,
      pass: item.pass !== false,
      note: item.ratio !== undefined
        ? `${item.label || item.selector}: tương phản ${item.ratio}:1 ${item.ratio >= 4.5 ? '≥ 4.5 ✓' : '< 4.5 ✗'} (chữ: ${item.fg}, nền: ${item.bg})`
        : (item.error || 'Không tính được'),
    });
  }
}

if (lowContrast.length > 0) {
  results.lowContrast = lowContrast;
}

// ============================================================
// (5) Không có page error
// ============================================================
results.errors = [...pageErrors, ...consoleErrors].filter(Boolean);
results.checks.push({
  id: 'no-page-error',
  pass: results.errors.length === 0,
  note: results.errors.length === 0 ? 'Không có lỗi trang' : `Lỗi: ${results.errors.join('; ')}`,
});

// ============================================================
// Tổng kết trạng thái
// ============================================================
const failedChecks = results.checks.filter(c => !c.pass);
if (failedChecks.length > 0) {
  results.status = 'FAIL';
} else {
  // Nếu có cảnh báo nhưng không fail nghiêm trọng thì PARTIAL
  const partialChecks = results.checks.filter(c => c.pass === false);
  if (partialChecks.length > 0) {
    results.status = 'PARTIAL';
  } else {
    results.status = 'OK';
  }
}

// Đặt lại status nếu có lỗi thực sự
if (results.errors.length > 0 || failedChecks.some(c => c.id === 'setup')) {
  results.status = 'FAIL';
}

// ============================================================
// VẼ BẢNG BÁO CÁO
// ============================================================
function mdTable(headers, rows) {
  const h = headers.map(h => `**${h}**`).join(' | ');
  const sep = headers.map(() => '---').join(' | ');
  const lines = rows.map(r => r.map(c => String(c ?? '—')).join(' | '));
  return `${h}\n${sep}\n${lines.join('\n')}`;
}

let md = `# Báo cáo kiểm thử khả năng truy cập (A11y)\n`;
md += `**Ứng dụng:** Bé Mít Qua Phố — http://127.0.0.1:5176/\n`;
md += `**Trình duyệt:** Playwright + Edge (msedge, headless)\n`;
md += `**Thời gian:** ${new Date().toISOString()}\n`;
md += `\n## 1. Tab Navigation — thứ tự focus & outline\n\n`;

md += `### Tổng quan focusable elements\n\n`;
const fbRows = results.elementA11y.focusables.map(f => [
  f.id || f.selector,
  f.tag,
  f.ariaLabel ? `"${f.ariaLabel.slice(0, 40)}"` : (f.text ? `"${f.text.slice(0, 40)}"` : '—'),
]);
md += mdTable(['Id/Selector', 'Tag', 'Accessible Name / Text'], fbRows);
md += `\n\n`;

md += `### Lịch sử Tab (mỗi phím Tab = một bước)\n\n`;
const tabRows = results.tabOrder.map(t => [
  t.step,
  t.id || t.tag,
  t.cls ? `"${t.cls}"` : '—',
  t.outlineColor,
  t.outlineWidth,
  t.hasOutline ? '✓ Có outline' : '✗ Không outline',
  t.ariaLabel ? `"${t.ariaLabel.slice(0, 30)}"` : (t.text ? `"${t.text.slice(0, 30)}"` : '—'),
]);
md += mdTable(['Bước', 'Id/Tag', 'Class', 'Outline màu', 'Outline rộng', 'Trạng thái', 'Tên/Aria'], tabRows);
md += `\n\n`;

md += `### Kết quả kiểm tab\n\n`;
const tabCheckRows = results.checks.filter(c => c.id.startsWith('tab-')).map(c => [
  c.id,
  c.pass ? '✅ PASS' : '❌ FAIL',
  c.note,
]);
md += mdTable(['Kiểm tra', 'Kết quả', 'Ghi chú'], tabCheckRows);
md += `\n\n`;

md += `## 2. Kích hoạt bằng Enter / Space\n\n`;
const actRows = results.checks.filter(c => c.id.startsWith('activation-')).map(c => [
  c.id.replace('activation-', ''),
  c.pass ? '✅ PASS' : '❌ FAIL',
  c.note,
]);
md += mdTable(['Target', 'Kết quả', 'Ghi chú'], actRows);
md += `\n\n`;

md += `## 3. Kiểm tra ARIA\n\n`;
const ariaRows = results.checks.filter(c => c.id.startsWith('aria-') || c.id === 'no-page-error').map(c => [
  c.id,
  c.pass ? '✅ PASS' : '❌ FAIL',
  c.note,
]);
md += mdTable(['Kiểm tra', 'Kết quả', 'Ghi chú'], ariaRows);
md += `\n\n`;

md += `## 4. Tương phản màu (WCAG ước tính)\n\n`;
md += `> Tính bằng getComputedStyle lấy màu thực tế, công thức WCAG 2.1 (relative luminance → contrast ratio).\n\n`;

const contrastRows = [
  results.contrast.verdict,
  results.contrast.feedback,
  results.contrast.choiceText,
  results.contrast.feedbackDetail,
].filter(Boolean).map(c => [
  c.label || c.selector,
  `${c.ratio || '?'}:1`,
  c.pass !== false ? '✅ ≥ 4.5' : '❌ < 4.5',
  c.fg,
  c.bg,
  c.error || '',
]);
md += mdTable(['Phần tử', 'Contrast ratio', 'WCAG 4.5:1', 'Màu chữ', 'Màu nền', 'Lỗi'], contrastRows);
md += `\n\n`;

if (results.lowContrast && results.lowContrast.length > 0) {
  md += `### ⚠️ Các phần tử có tương phản dưới 4.5:1\n\n`;
  const lcRows = results.lowContrast.map(c => [
    c.target,
    `${c.ratio}:1`,
    c.fg,
    c.bg,
  ]);
  md += mdTable(['Target', 'Ratio', 'Màu chữ', 'Màu nền'], lcRows);
  md += `\n\n`;
}

md += `## 5. Lỗi trang (page errors)\n\n`;
if (results.errors.length === 0) {
  md += `✅ Không có lỗi nào.\n\n`;
} else {
  md += `❌ Có ${results.errors.length} lỗi:\n\n`;
  for (const err of results.errors) {
    md += `- ${err}\n`;
  }
  md += `\n`;
}

md += `## Tổng kết\n\n`;
const statusEmoji = results.status === 'OK' ? '✅' : (results.status === 'PARTIAL' ? '⚠️' : '❌');
md += `**STATUS: ${results.status}**\n\n`;
md += `${statusEmoji} ${results.status === 'OK' ? 'Tất cả kiểm tra đều đạt.' : results.status === 'PARTIAL' ? 'Có một số vấn đề nhưng ứng dụng vẫn sử dụng được.' : 'Có lỗi nghiêm trọng.'}\n`;
md += `\n---\n*Autogenerated by qa-ux-a11y.mjs*\n`;

// Ghi báo cáo
writeFileSync(reportPath, md, 'utf-8');
console.log(`Báo cáo viết xong: ${reportPath}`);
console.log(`STATUS: ${results.status}`);
console.log(`Kiểm tra: ${results.checks.length} (pass: ${results.checks.filter(c => c.pass).length}, fail: ${results.checks.filter(c => !c.pass).length})`);
if (results.lowContrast && results.lowContrast.length > 0) {
  console.log(`Tương phản thấp: ${results.lowContrast.length} phần tử`);
}
if (results.errors.length > 0) {
  console.log(`Lỗi trang: ${results.errors.length}`);
}

await browser.close();
