// Kiểm thử UX trên màn hình lớn (1280x900 và 1440x1100) — Bé Mít Qua Phố
// Kiểm tra 9 mục: âm thanh, luồng chọn, thứ tự clip, chuyển cảnh, tắt âm thanh, errors
import { chromium } from 'playwright';
import { writeFileSync } from 'fs';

const BASE_URL = 'http://127.0.0.1:5176/';
const VIEWPORTS = [
  { name: '1280x900', width: 1280, height: 900 },
  { name: '1440x1100', width: 1440, height: 1100 },
];

const AUDIO_ORIGIN = new URL(BASE_URL).origin;

// ======================== HELPERS ========================

async function gotoLesson(page, lessonIndex = 0) {
  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  await page.locator('#startCourseButton').click();
  await page.waitForSelector('.grade-card-button', { timeout: 5000 });
  await page.locator('.grade-card-button').first().click();
  await page.waitForSelector('.lesson-card-button', { timeout: 5000 });
  await page.locator('.lesson-card-button').nth(lessonIndex).click();
  await page.waitForSelector('#gamePanel:not([hidden])', { timeout: 8000 });
  await page.waitForTimeout(600);
}

async function findSafeButton(page) {
  // Tìm button an toàn bằng cách thử từng nút
  const buttons = await page.locator('.choice-row .choice-button').all();
  for (let i = 0; i < buttons.length; i++) {
    await gotoLesson(page);
    await page.locator('.choice-row .choice-button').nth(i).click();
    await page.waitForTimeout(400);
    const v = await page.locator('#verdict').innerText();
    if (v.includes('Đúng')) {
      return i;
    }
  }
  return 0; // fallback
}

async function findWrongButton(page) {
  // Tìm button không an toàn
  const buttons = await page.locator('.choice-row .choice-button').all();
  for (let i = 0; i < buttons.length; i++) {
    await gotoLesson(page);
    await page.locator('.choice-row .choice-button').nth(i).click();
    await page.waitForTimeout(400);
    const v = await page.locator('#verdict').innerText();
    if (v.includes('chưa đúng')) {
      return i;
    }
  }
  return 1; // fallback
}

async function selectSafeForCurrentScene(page) {
  // Chọn đáp án đúng cho tình huống hiện tại
  const safeIdx = await findSafeButton(page);
  await page.locator('.choice-row .choice-button').nth(safeIdx).click();
  await page.waitForTimeout(400);
  return safeIdx;
}

async function advanceToNextScene(page) {
  // Chờ nút kế tiếp hiện ra rồi click
  await page.waitForSelector('#nextSceneButton:not([hidden])', { timeout: 5000 });
  await page.locator('#nextSceneButton').click();
  await page.waitForTimeout(600);
}

// ======================== TEST SUITE ========================

async function runTests(viewport) {
  const { name, width, height } = viewport;
  console.log(`\n=== Running tests on ${name} ===`);

  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({
    viewport: { width, height },
    ignoreHTTPSErrors: true,
  });

  const errors = [];
  const clips = [];
  const outOfOriginRequests = [];

  page.on('pageerror', (err) => errors.push({ type: 'pageError', msg: String(err) }));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push({ type: 'consoleError', msg: msg.text() });
  });
  page.on('request', (req) => {
    const url = req.url();
    if (url.includes('/assets/audio/')) {
      clips.push({ url, timestamp: Date.now() });
    }
    try {
      const reqOrigin = new URL(url).origin;
      if (reqOrigin !== AUDIO_ORIGIN && !url.startsWith('data:') && !url.startsWith('blob:')) {
        outOfOriginRequests.push({ url, type: req.resourceType() });
      }
    } catch { /* ignore */ }
  });

  const test = {
    viewport: name,
    tests: [],
    pageErrors: [],
    outOfOriginRequests: [],
  };

  // ---- Mở bài học ----
  await gotoLesson(page);
  const initialSceneTitle = await page.locator('#sceneTitle').innerText();
  const initialProgress = await page.locator('#sceneProgress').innerText();
  test.tests.push({
    name: '0. Màn hình game hiển thị đúng',
    pass: true,
    evidence: `sceneTitle="${initialSceneTitle}", progress="${initialProgress}"`,
  });

  // ==================== TEST 1: #speakSceneButton phát đúng clip ====================
  console.log('  [Test 1] #speakSceneButton phát lại clip tình huống...');
  const clipsBefore = clips.length;
  await page.locator('#speakSceneButton').click();
  await page.waitForTimeout(500);
  const sceneClips1 = clips.slice(clipsBefore);
  const sceneClipUrls1 = sceneClips1.map(c => c.url);

  // Click lần 2 để kiểm tra lặp lại
  const clipsBeforeSecond = clips.length;
  await page.locator('#speakSceneButton').click();
  await page.waitForTimeout(300);
  const clipsAfterSecond = clips.slice(clipsBeforeSecond);

  // Clip tình huống là file .mp3 với id của scene
  const situationClip = sceneClipUrls1.find(u => {
    const filename = u.split('/').pop();
    return filename.endsWith('.mp3') && !filename.includes('__');
  });

  test.tests.push({
    name: '1. #speakSceneButton phát đúng clip tình huống và lặp lại được',
    pass: Boolean(situationClip) && clipsAfterSecond.length > 0,
    evidence: `sceneClipUrls=${JSON.stringify(sceneClipUrls1)}, situationClip=${situationClip ? situationClip.split('/').pop() : 'none'}, secondClickClips=${clipsAfterSecond.length}`,
    detail: situationClip ? `Clip phát: ${situationClip.split('/').pop()}` : 'KHÔNG tìm thấy request clip tình huống',
  });

  // ==================== TEST 2: .choice-speak phát clip đáp án KHÔNG chọn ====================
  console.log('  [Test 2] .choice-speak phát clip đáp án mà không chọn...');
  await gotoLesson(page);
  const verdictBefore = await page.locator('#verdict').innerText();
  const progressBefore = await page.locator('#sceneProgress').innerText();
  const feedbackBefore = await page.locator('#feedback').innerText();

  const clipsBeforeChoiceSpeak = clips.length;
  await page.locator('.choice-speak').first().click();
  await page.waitForTimeout(500);

  const verdictAfter = await page.locator('#verdict').innerText();
  const progressAfter = await page.locator('#sceneProgress').innerText();
  const feedbackAfter = await page.locator('#feedback').innerText();

  const clipsFromChoiceSpeak = clips.slice(clipsBeforeChoiceSpeak);
  const answerClip = clipsFromChoiceSpeak.find(c => c.url.includes('__') && !c.url.includes('verdict'));

  test.tests.push({
    name: '2. .choice-speak phát clip đáp án KHÔNG kích hoạt chọn',
    pass: verdictAfter === '' && progressAfter === progressBefore && !verdictAfter.includes('chưa đúng') && verdictAfter !== 'Đúng rồi!',
    evidence: `verdict: "${verdictBefore}" → "${verdictAfter}", progress: "${progressBefore}" → "${progressAfter}", answerClip=${answerClip ? answerClip.url.split('/').pop() : 'none'}`,
    detail: answerClip ? `Đã phát clip: ${answerClip.url.split('/').pop()}` : 'KHÔNG phát clip đáp án',
  });

  // ==================== TEST 3: Thứ tự đọc — verdict clip TRƯỚC answer clip ====================
  console.log('  [Test 3] Kiểm tra thứ tự: verdict clip trước answer clip...');
  await gotoLesson(page);
  const clipsBeforeChoose = clips.length;
  await selectSafeForCurrentScene(page);
  await page.waitForTimeout(200);

  const clipsFromChoose = clips.slice(clipsBeforeChoose);
  let verdictIndex = -1;
  let answerIndex = -1;
  for (let i = 0; i < clipsFromChoose.length; i++) {
    const url = clipsFromChoose[i].url;
    const filename = url.split('/').pop();
    if (filename.includes('verdict-correct') || filename.includes('verdict-retry')) {
      verdictIndex = i;
    }
    if (filename.includes('__') && !filename.includes('verdict')) {
      answerIndex = i;
    }
  }

  test.tests.push({
    name: '3. Clip verdict được yêu cầu TRƯỚC clip đáp án',
    pass: verdictIndex >= 0 && answerIndex >= 0 && verdictIndex < answerIndex,
    evidence: `clips=[${clipsFromChoose.map(c => c.url.split('/').pop()).join(', ')}], verdictIndex=${verdictIndex}, answerIndex=${answerIndex}`,
    detail: verdictIndex >= 0 && answerIndex >= 0
      ? `Verdict clip thứ ${verdictIndex + 1}, answer clip thứ ${answerIndex + 1} → ${verdictIndex < answerIndex ? 'ĐÚNG THỨ TỰ' : 'THỨ TỰ SAI'}`
      : 'Không tìm thấy đủ 2 loại clip',
  });

  // ==================== TEST 4: Chọn sai — hiển thị đúng, ở lại tình huống ====================
  console.log('  [Test 4] Chọn sai hiển thị "Bé chọn chưa đúng rồi."...');
  const wrongIdx = await findWrongButton(page);
  
  await gotoLesson(page);
  const progressBeforeWrong = await page.locator('#sceneProgress').innerText();
  const sceneTitleBeforeWrong = await page.locator('#sceneTitle').innerText();
  await page.locator('.choice-row .choice-button').nth(wrongIdx).click();
  await page.waitForTimeout(500);

  const verdictWrong = await page.locator('#verdict').innerText();
  const progressWrong = await page.locator('#sceneProgress').innerText();
  const nextHiddenAfterWrong = await page.locator('#nextSceneButton').isHidden();
  const feedbackWrong = await page.locator('#feedback').innerText();

  // Kiểm tra có thể chọn lại và chọn đúng
  await page.locator('.choice-row .choice-button').nth(await findSafeButton(page)).click();
  await page.waitForTimeout(400);
  const verdictAfterReselect = await page.locator('#verdict').innerText();

  test.tests.push({
    name: '4. Chọn sai hiển thị "Bé chọn chưa đúng rồi.", ở lại tình huống, chọn lại được',
    pass: verdictWrong.includes('chưa đúng') && progressWrong === progressBeforeWrong && nextHiddenAfterWrong && verdictAfterReselect.includes('Đúng'),
    evidence: `verdict="${verdictWrong}", progress="${progressWrong}" (before: "${progressBeforeWrong}"), sceneTitle="${sceneTitleBeforeWrong}", nextHidden=${nextHiddenAfterWrong}, reselectedVerdict="${verdictAfterReselect}"`,
  });

  // ==================== TEST 5: Chọn đúng — hiển thị "Đúng rồi!" + nút kế tiếp ====================
  console.log('  [Test 5] Chọn đúng hiện "Đúng rồi!" + #nextSceneButton...');
  await gotoLesson(page);
  const progressBeforeCorrect = await page.locator('#sceneProgress').innerText();
  const sceneTitleBeforeCorrect = await page.locator('#sceneTitle').innerText();
  await selectSafeForCurrentScene(page);

  const verdictCorrect = await page.locator('#verdict').innerText();
  const progressCorrect = await page.locator('#sceneProgress').innerText();
  const nextVisibleAfterCorrect = await page.locator('#nextSceneButton').isVisible();
  const nextTextCorrect = await page.locator('#nextSceneButton').innerText();

  test.tests.push({
    name: '5. Chọn đúng hiển thị "Đúng rồi!" + #nextSceneButton, chưa bấm thì vẫn nguyên tình huống',
    pass: verdictCorrect.includes('Đúng') && nextVisibleAfterCorrect && progressCorrect === progressBeforeCorrect && sceneTitleBeforeCorrect === await page.locator('#sceneTitle').innerText(),
    evidence: `verdict="${verdictCorrect}", progress="${progressCorrect}" (before: "${progressBeforeCorrect}"), nextVisible=${nextVisibleAfterCorrect}, nextText="${nextTextCorrect}", sceneTitle="${await page.locator('#sceneTitle').innerText()}"`,
  });

  // ==================== TEST 6: Bấm next chuyển sang tình huống kế, #verdict ẩn ====================
  console.log('  [Test 6] Bấm next chuyển cảnh, verdict ẩn...');
  await gotoLesson(page);
  await selectSafeForCurrentScene(page);
  const sceneTitleBeforeNext = await page.locator('#sceneTitle').innerText();
  const progressBeforeNext = await page.locator('#sceneProgress').innerText();
  
  await advanceToNextScene(page);

  const progressAfterNext = await page.locator('#sceneProgress').innerText();
  const verdictHiddenAfterNext = await page.locator('#verdict').isHidden();
  const nextHiddenAfterNext = await page.locator('#nextSceneButton').isHidden();
  const sceneTitleAfterNext = await page.locator('#sceneTitle').innerText();

  test.tests.push({
    name: '6. Bấm next sang tình huống kế, #verdict ẩn',
    pass: verdictHiddenAfterNext && !nextHiddenAfterNext && progressAfterNext !== progressBeforeNext,
    evidence: `progress: "${progressBeforeNext}" → "${progressAfterNext}", verdictHidden=${verdictHiddenAfterNext}, nextHidden=${nextHiddenAfterNext}, sceneTitle: "${sceneTitleBeforeNext}" → "${sceneTitleAfterNext}"`,
  });

  // ==================== TEST 7: Tình huống cuối — nút "Xem kết quả bài học" → #finishPanel ====================
  console.log('  [Test 7] Tình huống cuối: nút "Xem kết quả bài học" → finishPanel...');

  // Đi đến tình huống cuối (3/3)
  await gotoLesson(page);
  
  // Chọn đúng và chuyển qua 2 tình huống đầu
  for (let i = 0; i < 2; i++) {
    await selectSafeForCurrentScene(page);
    await page.waitForTimeout(300);
    await advanceToNextScene(page);
  }

  // Giờ đang ở tình huống 3/3
  const progressAtLast = await page.locator('#sceneProgress').innerText();
  await selectSafeForCurrentScene(page);
  await page.waitForTimeout(300);

  const nextTextLast = await page.locator('#nextSceneButton').innerText();
  const isLastSituation = nextTextLast.includes('Xem kết quả');
  const finishPanelHiddenBefore = await page.locator('#finishPanel').isHidden();
  const gamePanelHiddenBefore = await page.locator('#gamePanel').isHidden();

  if (isLastSituation) {
    await page.locator('#nextSceneButton').click();
    await page.waitForTimeout(800);
  }

  const finishPanelHiddenAfter = await page.locator('#finishPanel').isHidden();
  const finishTitle = await page.locator('#finishTitle').innerText();
  const gamePanelHiddenAfter = await page.locator('#gamePanel').isHidden();

  test.tests.push({
    name: '7. Tình huống cuối: nút "Xem kết quả bài học" → màn #finishPanel',
    pass: isLastSituation && finishPanelHiddenBefore && !finishPanelHiddenAfter && gamePanelHiddenAfter,
    evidence: `progress="${progressAtLast}", nextText="${nextTextLast}", finishPanel hidden: ${finishPanelHiddenBefore} → ${finishPanelHiddenAfter}, finishTitle="${finishTitle}", gamePanelHidden: ${gamePanelHiddenBefore} → ${gamePanelHiddenAfter}`,
    detail: isLastSituation ? 'Nút đúng "Xem kết quả bài học"' : 'NÚT KHÔNG ĐÚNG: ' + nextTextLast,
  });

  // ==================== TEST 8: Tắt âm thanh → không phát clip ====================
  console.log('  [Test 8] Tắt âm thanh, kiểm tra không phát clip...');
  await gotoLesson(page);
  const ariaBeforeToggle = await page.locator('#soundToggle').getAttribute('aria-pressed');
  const labelBeforeToggle = await page.locator('#soundToggleLabel').innerText();

  await page.locator('#soundToggle').click();
  await page.waitForTimeout(300);

  const ariaAfterToggle = await page.locator('#soundToggle').getAttribute('aria-pressed');
  const labelAfterToggle = await page.locator('#soundToggleLabel').innerText();

  const clipsBeforeMute = clips.length;
  await page.locator('#speakSceneButton').click();
  await page.waitForTimeout(400);
  await page.locator('.choice-speak').first().click();
  await page.waitForTimeout(400);

  const clipsAfterMute = clips.length;

  test.tests.push({
    name: '8. Tắt âm thanh (#soundToggle aria-pressed=false) không phát clip',
    pass: ariaAfterToggle === 'false' && clipsAfterMute === clipsBeforeMute,
    evidence: `aria-pressed: "${ariaBeforeToggle}" → "${ariaAfterToggle}", label: "${labelBeforeToggle}" → "${labelAfterToggle}", clipsBefore=${clipsBeforeMute}, clipsAfter=${clipsAfterMute}`,
  });

  // ==================== TEST 9: Không page error, không request ngoài origin ====================
  console.log('  [Test 9] Kiểm tra page error và out-of-origin requests...');

  test.pageErrors = errors;
  test.outOfOriginRequests = outOfOriginRequests;

  const hasPageError = errors.some(e => e.type === 'pageError' || e.type === 'consoleError');
  const hasOutOfOrigin = outOfOriginRequests.length > 0;

  test.tests.push({
    name: '9. Không page error, không request ngoài origin',
    pass: !hasPageError && !hasOutOfOrigin,
    evidence: `pageErrors=${JSON.stringify(errors)}, outOfOriginRequests=${JSON.stringify(outOfOriginRequests)}`,
    detail: hasPageError ? ` Có ${errors.length} lỗi` : 'Không có lỗi',
  });

  await browser.close();

  const passed = test.tests.filter(t => t.pass).length;
  const failed = test.tests.filter(t => !t.pass).length;
  return { ...test, passed, failed, total: test.tests.length };
}

// ======================== RUN ========================

async function main() {
  console.log('Bắt đầu kiểm thử UX trên màn hình lớn...');
  const allResults = [];

  for (const vp of VIEWPORTS) {
    const result = await runTests(vp);
    allResults.push(result);
  }

  // Viết báo cáo
  const reportPath = 'C:/Users/hoang/AppData/Local/hermes/cache/scratch/qa-ux-desktop.md';
  const lines = [];
  lines.push('# Báo cáo kiểm thử UX — Bé Mít Qua Phố');
  lines.push('');
  lines.push(`- **Ngày kiểm thử:** ${new Date().toISOString()}`);
  lines.push(`- **Màn hình kiểm thử:** 1280×900 và 1440×1100`);
  lines.push(`- **Trình duyệt:** Microsoft Edge (headless)`);
  lines.push(`- **URL:** ${BASE_URL}`);
  lines.push('');

  let allPassed = true;

  for (const result of allResults) {
    lines.push(`## Kết quả trên ${result.viewport}`);
    lines.push('');
    lines.push(`| # | Tiêu chí | Kết quả | Bằng chứng |`);
    lines.push(`| --- | --- | --- | --- |`);

    for (let i = 0; i < result.tests.length; i++) {
      const t = result.tests[i];
      const status = t.pass ? '✅ PASS' : '❌ FAIL';
      lines.push(`| ${i + 1} | ${t.name} | ${status} | ${t.evidence}${(t.detail ? '<br/>' + t.detail : '')} |`);
      if (!t.pass) allPassed = false;
    }

    lines.push('');
    lines.push(`**Tổng: ${result.passed}/${result.total} mục PASS**`);

    if (result.pageErrors.length > 0) {
      lines.push('');
      lines.push('### Lỗi gặp phải');
      for (const e of result.pageErrors) {
        lines.push(`- **${e.type}:** ${e.msg}`);
      }
    }

    if (result.outOfOriginRequests.length > 0) {
      lines.push('');
      lines.push('### Request ngoài origin');
      for (const r of result.outOfOriginRequests) {
        lines.push(`- **${r.type}:** ${r.url}`);
      }
    }

    lines.push('');
  }

  // Kết luận chung
  const totalPass = allResults.reduce((s, r) => s + r.passed, 0);
  const totalAll = allResults.reduce((s, r) => s + r.total, 0);
  lines.push('## Kết luận chung');
  lines.push('');
  lines.push(`- Tổng thể: **${totalPass}/${totalAll}** mục kiểm thử PASS`);
  lines.push(`- Các màn hình:`);
  for (const r of allResults) {
    lines.push(`  - ${r.viewport}: ${r.passed}/${r.total} mục PASS`);
  }
  lines.push('');

  const overallStatus = allPassed ? 'OK' : 'FAIL';
  lines.push(`**STATUS: ${overallStatus}**`);

  const reportContent = lines.join('\n');
  
  // Ghi file
  writeFileSync(reportPath, reportContent, 'utf-8');
  
  console.log(`\nBáo cáo đã ghi: ${reportPath}`);
  console.log('\n' + reportContent);
}

main().catch(err => {
  console.error('Lỗi khi chạy kiểm thử:', err);
  process.exit(1);
});
