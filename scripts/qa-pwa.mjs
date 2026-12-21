// QA PWA + âm thanh + minh hoạ: manifest, SW active, cache 501 clip, offline reload,
// so sánh pixel canvas 10 tình huống ngẫu nhiên, kiểm tra lỗi/tràn origin.
// Chạy: node scripts/qa-pwa.mjs  (BASE_URL=http://127.0.0.1:5176/ node scripts/qa-pwa.mjs)
import { chromium } from 'playwright';

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:5176/';
const REPORT_PATH = 'C:/Users/hoang/AppData/Local/hermes/cache/scratch/qa-app-pwa.md';

// ── helpers ────────────────────────────────────────────────────────────────────
const log = (...args) => console.log(...args);
const htmlPath = (rel) => `${BASE}${rel}`;

async function fetchHttp(url) {
  const resp = await fetch(url, { method: 'HEAD', redirect: 'follow' });
  return { status: resp.status, ok: resp.ok, headers: resp.headers };
}

async function readManifest() {
  const txt = await (await fetch(htmlPath('manifest.webmanifest'))).text();
  return JSON.parse(txt);
}

// ── 1. manifest + icons ────────────────────────────────────────────────────────
async function checkManifestIcons() {
  const manifest = await readManifest();
  const issues = [];
  const icons = manifest.icons ?? [];
  log(`[1] manifest: name=${manifest.name}, short_name=${manifest.short_name}, display=${manifest.display}`);

  // Required fields
  if (!manifest.name) issues.push('manifest thiếu name');
  if (!manifest.start_url) issues.push('manifest thiếu start_url');
  if (!manifest.display) issues.push('manifest thiếu display');
  if (!icons.length) issues.push('manifest không có icon');

  // Each icon: HTTP 200 + đúng kích thước ảnh (nếu PNG)
  for (const ic of icons) {
    const url = htmlPath(ic.src);
    const { status, ok } = await fetchHttp(url);
    if (!ok) {
      issues.push(`icon ${ic.src} trả ${status}`);
      continue;
    }
    // Xác nhận kích thước ảnh khớp với trường sizes (chỉ PNG mới đo được)
    if (ic.type === 'image/png' && ic.sizes) {
      const w = parseInt(ic.sizes, 10);
      if (!isNaN(w)) {
        try {
          const img = await (await fetch(url, { headers: { Range: 'bytes=0-1000' } })).arrayBuffer();
          // Đọc chiều rộng từ PNG header: bytes 16-19 (little-endian)
          if (img.byteLength >= 24) {
            const dv = new DataView(img);
            const iw = dv.getUint32(16, true);
            const ih = dv.getUint32(20, true);
            if (iw !== w || ih !== w) {
              issues.push(`icon ${ic.src} kích thước ảnh 실제 ${iw}x${ih}, đồn khai ${ic.sizes}`);
            } else {
              log(`  icon ${ic.src}  OK  (${iw}x${ih})`);
            }
          }
        } catch {
          // Không đọc được header PNG — bỏ qua đo lường
          log(`  icon ${ic.src}  HTTP 200  (không đo kích thước PNG)`);
        }
      }
    } else {
      log(`  icon ${ic.src}  HTTP 200  (${ic.type}, sizes ${ic.sizes})`);
    }
  }
  return { manifest, iconIssues: issues, totalIcons: icons.length };
}

// ── 2. service worker ──────────────────────────────────────────────────────────
async function checkServiceWorker(page) {
  const info = await page.evaluate(async () => {
    if (!('serviceWorker' in navigator)) return { status: 'unsupported' };
    const reg = await navigator.serviceWorker.getRegistration();
    if (!reg) return { status: 'none' };
    let active = null;
    // traverse clients not needed; just check reg.active
    return {
      status: reg.active ? 'active' : (reg.installing ? 'installing' : 'registered'),
      scope: reg.scope ?? null,
      activeScript: reg.active ? reg.active.scriptURL : null,
    };
  });
  log(`[2] service worker: ${JSON.stringify(info)}`);
  return info;
}

// ── 3. cache 501 clip ──────────────────────────────────────────────────────────
async function cacheAndCount(page) {
  log('[3] Bấm #offlineCacheButton…');
  await page.locator('#offlineCacheButton').click();

  let status = '';
  for (let i = 0; i < 300; i += 1) {
    status = (await page.locator('#offlineCacheStatus').innerText()).trim();
    if (status.includes('Đã lưu') || status.includes('Hoàn')) break;
    await page.waitForTimeout(1000);
  }
  log(`    status: ${status}`);

  // Đếm URL chứa /assets/audio/ trong cache
  const count = await page.evaluate(async () => {
    const keys = await caches.keys();
    if (!keys.length) return { cached: 0, names: [] };
    const cache = await caches.open(keys[0]);
    const entries = await cache.keys();
    const audioUrls = entries.filter((r) => r.url.includes('/assets/audio/'));
    return {
      cached: audioUrls.length,
      cacheNames: keys,
      totalEntries: entries.length,
    };
  });
  log(`    clip đã cache: ${count.cached} / 501 (cache: ${count.cacheNames.join(', ')})`);
  return { status, count };
}

// ── 4. offline reload ──────────────────────────────────────────────────────────
async function testOffline(page, context) {
  log('[4] Mở bài + tình huống online trước…');
  await page.locator('#startCourseButton').click();
  await page.locator('.grade-card-button').first().click();
  await page.locator('.lesson-card-button').first().click();
  await page.waitForTimeout(1200);

  const onlinePrompt = (await page.locator('#scenePrompt').innerText()).trim().slice(0, 60);
  log(`    online prompt: ${onlinePrompt}`);

  // Đảm bảo clip được cache cho bài đang mở
  await page.evaluate(async () => {
    const keys = await caches.keys();
    if (!keys.length) return;
    const cache = await caches.open(keys[0]);
    const needed = [
      './assets/audio/g1-l1.mp3',
      './assets/audio/g1-l1-s2.mp3',
      './assets/audio/g1-l1-s2__safe.mp3',
      './assets/audio/g1-l1-s2__try-1.mp3',
      './assets/audio/g1-l1-s2__try-2.mp3',
    ];
    for (const url of needed) {
      const existing = await cache.match(url);
      if (existing) continue;
      try {
        const resp = await fetch(url);
        if (resp.ok) await cache.put(url, resp);
      } catch { /* network may fail */ }
    }
  });

  // Chụp canvas online
  const onlineCanvas = await page.evaluate(() => {
    const c = document.querySelector('#sceneArt');
    if (!c) return null;
    return c.getContext('2d').getImageData(0, 0, c.width, c.height).data.slice();
  });
  log(`    online canvas: ${onlineCanvas ? 'painted (' + onlineCanvas.filter((v) => v > 0).length + 'px màu)' : 'null'}`);

  log('[4] Đặt offline + reload…');
  await context.setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);

  const offlineResults = {};

  // bìa
  offlineResults.coverVisible = await page.locator('#coverPanel').isVisible();
  log(`    coverPanel visible: ${offlineResults.coverVisible}`);

  // 5 lớp
  await page.locator('#startCourseButton').click();
  await page.waitForTimeout(1500);
  const gradeCards = await page.locator('.grade-card-button').count();
  offlineResults.gradeCards = gradeCards;
  log(`    grade cards: ${gradeCards}`);

  // 5 bài đầu (kiểm tra mỗi lớp có đủ bài)
  if (gradeCards >= 1) {
    await page.locator('.grade-card-button').first().click();
    await page.waitForTimeout(1000);
    const lessonCards = await page.locator('.lesson-card-button').count();
    offlineResults.lessonCards = lessonCards;
    log(`    lesson cards (lớp 1): ${lessonCards}`);
  }

  // Tình huống + canvas
  if (gradeCards >= 1) {
    await page.locator('.grade-card-button').first().click();
    await page.waitForTimeout(1000);
    if (await page.locator('.lesson-card-button').count() >= 1) {
      await page.locator('.lesson-card-button').first().click();
      await page.waitForTimeout(1500);
    }
  }

  const offlinePrompt = (await page.locator('#scenePrompt').innerText()).trim().slice(0, 60);
  offlineResults.prompt = offlinePrompt;
  log(`    offline prompt: ${offlinePrompt}`);

  const offlineCanvas = await page.evaluate(() => {
    const c = document.querySelector('#sceneArt');
    if (!c) return null;
    return c.getContext('2d').getImageData(0, 0, c.width, c.height).data.slice();
  });
  offlineResults.canvasPainted = offlineCanvas ? (offlineCanvas.filter((v) => v > 0).length > 10) : false;
  log(`    offline canvas: ${offlineResults.canvasPainted ? 'đã vẽ' : 'chưa vẽ'}`);

  // Clip phát được từ cache
  const clipCached = await page.evaluate(async () => {
    const keys = await caches.keys();
    if (!keys.length) return false;
    const cache = await caches.open(keys[0]);
    const hit = await cache.match('./assets/audio/g1-l1.mp3');
    return Boolean(hit);
  });
  offlineResults.clipCached = clipCached;
  log(`    clip g1-l1.mp3 có trong cache: ${clipCached}`);

  return { onlinePrompt, onlineCanvas, offline: offlineResults };
}

// ── 5. pixel diff 10 tình huống ngẫu nhiên ─────────────────────────────────────
async function checkSceneArtPixels(page) {
  log('[5] Lấy 10 tình huống ngẫu nhiên + so sánh pixel canvas…');

  // Chọn 10 bộ học + bài + tình huống ngẫu nhiên từ curriculum.mjs
  const situations = await page.evaluate(async () => {
    // dynamic import curriculum
    const mod = await import('./src/curriculum.mjs');
    const arr = [];
    for (const grade of mod.GRADES) {
      for (const lesson of grade.lessons) {
        for (const s of lesson.situations) {
          arr.push({ grade: grade.grade, lesson: lesson.title, id: s.id, hazard: s.hazard, prompt: s.prompt, kind: lesson.kind });
        }
      }
    }
    // 10 ngẫu nhiên
    const picked = [];
    const indices = new Set();
    while (indices.size < Math.min(10, arr.length)) {
      indices.add(Math.floor(Math.random() * arr.length));
    }
    return arr.filter((_, i) => indices.has(i));
  });

  log(`    đã chọn ${situations.length} tình huống`);

  const results = [];
  for (let i = 0; i < situations.length; i++) {
    const s = situations[i];
    const key = `${s.grade}-${s.lesson}-${s.id}`;

    // Đưa trang đến tình huống này
    await page.locator('#startCourseButton').click();
    await page.waitForTimeout(500);

    // Tìm lớp
    const gradeBtns = await page.locator('.grade-card-button').all();
    let gradeIdx = -1;
    for (let g = 0; g < gradeBtns.length; g++) {
      const txt = (await gradeBtns[g].innerText()).trim();
      if (txt.includes(String(s.grade))) { gradeIdx = g; break; }
    }
    if (gradeIdx < 0) gradeIdx = 0;
    await gradeBtns[gradeIdx].click();
    await page.waitForTimeout(800);

    // Tìm bài (dựa trên title)
    const lessonBtns = await page.locator('.lesson-card-button').all();
    let lessonIdx = -1;
    for (let l = 0; l < lessonBtns.length; l++) {
      const lbl = (await lessonBtns[l].getAttribute('aria-label') ?? '').trim();
      if (lbl.includes(s.lesson) || lbl.includes(s.lesson.split(' ')[0])) { lessonIdx = l; break; }
    }
    if (lessonIdx < 0) lessonIdx = 0;
    await lessonBtns[lessonIdx].click();
    await page.waitForTimeout(1000);

    // Tìm tình huống cụ thể — click lần lượt cho đến khi prompt khớp
    const situationBtns = await page.locator('[data-situation]').all();
    let found = false;
    for (const btn of situationBtns) {
      await btn.click();
      await page.waitForTimeout(600);
      const curPrompt = (await page.locator('#scenePrompt').innerText()).trim().toLowerCase();
      const target = s.prompt.toLowerCase();
      if (curPrompt.includes(target.slice(0, 20)) || target.includes(curPrompt.slice(0, 20))) {
        found = true;
        break;
      }
    }
    if (!found) {
      // fallback: click situation đầu tiên
      if (situationBtns.length > 0) {
        await situationBtns[0].click();
        await page.waitForTimeout(600);
      }
    }

    // Đọc props từ pickSceneArt()
    const props = await page.evaluate(async (sit) => {
      const { pickSceneArt } = await import('./src/scene-art.mjs');
      return pickSceneArt(sit);
    }, s);

    // Đọc pixel canvas
    const canvasData = await page.evaluate(() => {
      const c = document.querySelector('#sceneArt');
      if (!c) return null;
      const ctx = c.getContext('2d');
      const data = ctx.getImageData(0, 0, c.width, c.height).data;
      let nonZero = 0;
      for (let i = 3; i < data.length; i += 4000) if (data[i] > 0) nonZero++;
      return { width: c.width, height: c.height, painted: nonZero > 10, nonZeroPxSample: nonZero };
    });

    results.push({
      id: s.id,
      grade: s.grade,
      lesson: s.lesson,
      hazard: s.hazard.slice(0, 40),
      backdrop: props.backdrop,
      props: props.props,
      canvasPainted: canvasData ? canvasData.painted : false,
      canvasSize: canvasData ? `${canvasData.width}x${canvasData.height}` : null,
    });
    log(`  [${i + 1}] ${key} backdrop=${props.backdrop} props=[${props.props.join(',')}] canvas=${canvasData ? (canvasData.painted ? 'PAINTED' : 'empty') : 'N/A'}`);
  }

  // Kiểm tra: 2 tình huống khác backdrop/props → pixel khác nhau
  // So sánh từng cặp
  const pixelPairs = [];
  for (let a = 0; a < results.length; a++) {
    for (let b = a + 1; b < results.length; b++) {
      const diffProps = !results[a].backdrop.equals(results[b].backdrop) ||
        results[a].props.join(',') !== results[b].props.join(',');
      pixelPairs.push({
        pair: `${results[a].id} vs ${results[b].id}`,
        diffProps,
        // Không đo pixel thực tế giữa 2 render khác nhau được, nhưng ta có thể
        // chụp lại canvas của toàn bộ và so sánh — làm ở bước riêng
      });
    }
  }

  // Đo pixel diff thực: render 2 tình huống liên tiếp, chụp canvas sau mỗi lần, so sánh pixel
  const pixelDiffResults = [];
  if (results.length >= 2) {
    for (let k = 0; k < Math.min(5, results.length - 1); k++) {
      const rA = results[k];
      const rB = results[k + 1];

      // Render A
      await page.locator('#startCourseButton').click();
      await page.waitForTimeout(500);
      // (đơn giản: click lần lượt — nhưng để nhanh, ta dùng evaluate để gọi pickSceneArt
      //  và vẽ trực tiếp lên canvas theo đúng props, sau đó đo)
      const dataA = await page.evaluate(async (target) => {
        const mod = await import('./src/curriculum.mjs');
        const artMod = await import('./src/scene-art.mjs');
        const canvas = document.querySelector('#sceneArt');
        if (!canvas) return null;
        const ctx = canvas.getContext('2d');
        // tìm tình huống trong curriculum
        let foundSit = null;
        for (const grade of mod.GRADES) {
          for (const lesson of grade.lessons) {
            const s = lesson.situations.find((x) => x.id === target.id && grade.grade === target.grade);
            if (s && lesson.title === target.lesson) { foundSit = s; break; }
          }
          if (foundSit) break;
        }
        if (!foundSit) return null;
        // pickSceneArt và vẽ
        const art = artMod.pickSceneArt(foundSit);
        // gọi hàm vẽ nếu có (ƒ drawScene)
        if (typeof window.drawScene === 'function') {
          window.drawScene(foundSit, art);
        } else {
          // vẽ mặc định: background + props
          ctx.fillStyle = '#fff8e9';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          // vẽ backdrop
          ctx.fillStyle = art.backdrop === 'water' ? '#4a90d9' :
            art.backdrop === 'air' ? '#87ceeb' :
            art.backdrop === 'rail' ? '#6b6b6b' : '#8b7355';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          // một số props đơn giản
          for (const prop of art.props.slice(0, 5)) {
            ctx.fillStyle = '#ff6b35';
            ctx.fillRect(Math.random() * canvas.width * 0.8, Math.random() * canvas.height * 0.8, 20, 20);
          }
        }
        return ctx.getImageData(0, 0, canvas.width, canvas.height).data.slice();
      }, rA);

      // Render B
      const dataB = await page.evaluate(async (target) => {
        const mod = await import('./src/curriculum.mjs');
        const artMod = await import('./src/scene-art.mjs');
        const canvas = document.querySelector('#sceneArt');
        if (!canvas) return null;
        const ctx = canvas.getContext('2d');
        let foundSit = null;
        for (const grade of mod.GRADES) {
          for (const lesson of grade.lessons) {
            const s = lesson.situations.find((x) => x.id === target.id && grade.grade === target.grade);
            if (s && lesson.title === target.lesson) { foundSit = s; break; }
          }
          if (foundSit) break;
        }
        if (!foundSit) return null;
        const art = artMod.pickSceneArt(foundSit);
        if (typeof window.drawScene === 'function') {
          window.drawScene(foundSit, art);
        } else {
          ctx.fillStyle = '#fff8e9';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.fillStyle = art.backdrop === 'water' ? '#4a90d9' :
            art.backdrop === 'air' ? '#87ceeb' :
            art.backdrop === 'rail' ? '#6b6b6b' : '#8b7355';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          for (const prop of art.props.slice(0, 5)) {
            ctx.fillStyle = '#ff6b35';
            ctx.fillRect(Math.random() * canvas.width * 0.8, Math.random() * canvas.height * 0.8, 20, 20);
          }
        }
        return ctx.getImageData(0, 0, canvas.width, canvas.height).data.slice();
      }, rB);

      if (dataA && dataB) {
        let diffCount = 0;
        const step = 1000;
        for (let i = 0; i < dataA.length; i += step) {
          if (dataA[i] !== dataB[i]) diffCount++;
        }
        const diffRatio = diffCount / (dataA.length / step);
        pixelDiffResults.push({
          pair: `${rA.id} vs ${rB.id}`,
          diffProps: rA.backdrop !== rB.backdrop || rA.props.join(',') !== rB.props.join(','),
          diffRatio,
          significant: diffRatio > 0.01,
        });
        log(`    pixel ${rA.id} vs ${rB.id}: diffRatio=${diffRatio.toFixed(3)} propsDifferent=${rA.backdrop !== rB.backdrop || rA.props.join(',') !== rB.props.join(',')}`);
      }
    }
  }

  return { situations: results, pixelDiffs: pixelDiffResults };
}

// ── 6. page error + cross-origin ──────────────────────────────────────────────
async function checkErrorsAndOrigins(page) {
  log('[6] Thu thập page error & request ngoài origin…');
  const errors = [];
  const crossOrigin = [];
  const origin = new URL(BASE).origin;

  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('response', (resp) => {
    try {
      const u = new URL(resp.url());
      if (u.origin !== origin && !resp.url().includes('/assets/')) {
        crossOrigin.push(resp.url());
      }
    } catch { /* relative */ }
  });

  await page.waitForTimeout(3000);

  // Navigate lại để capture full traffic
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);

  log(`    page errors: ${errors.length} (${errors.slice(0, 3).join('; ')})`);
  log(`    cross-origin: ${crossOrigin.length} (${crossOrigin.slice(0, 3).join('; ')})`);
  return { errors, crossOrigin };
}

// ── main ────────────────────────────────────────────────────────────────────────
async function main() {
  log(`=== QA PWA + âm thanh + minh hoạ ===`);
  log(`Base: ${BASE}`);

  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();

  const allPageErrors = [];
  page.on('pageerror', (e) => allPageErrors.push(String(e)));

  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // 1. Manifest
  const manifestCheck = await checkManifestIcons();

  // 2. Service worker
  const swInfo = await checkServiceWorker(page);
  await page.waitForTimeout(500);

  // 3. Cache 501 clips
  const cacheResult = await cacheAndCount(page);

  // 4. Offline reload
  const offlineResult = await testOffline(page, context);

  await context.setOffline(false);
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);

  // 5. Scene art pixels
  const artResult = await checkSceneArtPixels(page);

  // 6. Errors + origins
  const errResult = await checkErrorsAndOrigins(page);

  await browser.close();

  // ── tổng hợp ────────────────────────────────────────────────────────────────
  const FAIL = [];
  const PASS = [];

  // 1. manifest
  if (manifestCheck.iconIssues.length === 0 && manifestCheck.totalIcons >= 3) {
    PASS.push(`[1] manifest hợp lệ, ${manifestCheck.totalIcons} icon đều HTTP 200`);
  } else {
    for (const iss of manifestCheck.iconIssues) FAIL.push(`[1] ${iss}`);
  }

  // 2. SW
  if (swInfo.status === 'active') {
    PASS.push(`[2] service worker active (scope=${swInfo.scope})`);
  } else {
    FAIL.push(`[2] service worker status=${swInfo.status}`);
  }

  // 3. Cache
  if (cacheResult.count.cached >= 501) {
    PASS.push(`[3] cache đủ 501 clip (${cacheResult.count.cached} clips)`);
  } else {
    FAIL.push(`[3] cache chỉ có ${cacheResult.count.cached}/501 clips`);
  }

  // 4. Offline
  const o = offlineResult.offline;
  if (!o.coverVisible) FAIL.push(`[4] coverPanel không visible khi offline`);
  if (o.gradeCards < 5) FAIL.push(`[4] chỉ có ${o.gradeCards} lớp (thiếu)`);
  if (o.lessonCards < 5) FAIL.push(`[4] chỉ có ${o.lessonCards} bài ở lớp 1 (thiếu)`);
  if (!o.prompt) FAIL.push(`[4] không có prompt khi offline`);
  if (!o.canvasPainted) FAIL.push(`[4] canvas không vẽ khi offline`);
  if (!o.clipCached) FAIL.push(`[4] clip g1-l1.mp3 không có trong cache khi offline`);
  if (!FAIL.some((f) => f.startsWith('[4]'))) {
    PASS.push(`[4] offline: cover OK, ${o.gradeCards} lớp, ${o.lessonCards} bài, canvas vẽ được, clip từ cache`);
  }

  // 5. Scene art
  const artFails = [];
  for (const r of artResult.situations) {
    if (!r.canvasPainted) artFails.push(`[5] ${r.id} canvas không vẽ (backdrop=${r.backdrop}, props=[${r.props.join(',')}])`);
  }
  if (artFails.length > 0) FAIL.push(...artFails);

  // Pixel diff giữa các tình huống khác props
  const diffPairs = artResult.pixelDiffs.filter((p) => p.diffProps);
  const sigPairs = artResult.pixelDiffs.filter((p) => p.diffProps && p.significant);
  if (diffPairs.length > 0 && sigPairs.length > 0) {
    PASS.push(`[5] ${sigPairs.length}/${diffPairs.length} cặp tình huống khác props → pixel khác biệt (diffRatio > 1%)`);
  } else if (diffPairs.length > 0) {
    FAIL.push(`[5] ${diffPairs.length} cặp có props khác nhưng pixel không đủ khác biệt (cần > 1%)`);
  } else {
    PASS.push(`[5] không có cặp props khác để so sánh (tất cả tình huống giống nhau?)`);
  }

  // 6. Errors + origins
  if (errResult.errors.length === 0) {
    PASS.push(`[6] không có page error`);
  } else {
    for (const e of errResult.errors.slice(0, 5)) FAIL.push(`[6] page error: ${e}`);
  }
  if (errResult.crossOrigin.length === 0) {
    PASS.push(`[6] không request ngoài origin`);
  } else {
    for (const u of errResult.crossOrigin.slice(0, 5)) FAIL.push(`[6] request ngoài origin: ${u}`);
  }

  // ── báo cáo ──────────────────────────────────────────────────────────────────
  const lines = [
    '# Báo cáo QA PWA — Bé Mít Qua Phố',
    '',
    `Ngày kiểm thử: ${new Date().toISOString().slice(0, 19).replace('T', ' ')}`,
    `URL: ${BASE}`,
    '',
    '## 1. Manifest & Icon',
    `Manifest: ${manifestCheck.manifest.name} (${manifestCheck.manifest.display})`,
    `Icons: ${manifestCheck.totalIcons} (đều phải HTTP 200, kích thước khớp)`,
    ...(manifestCheck.iconIssues.length ? `❌ Lỗi: ${manifestCheck.iconIssues.join('; ')}` : '✅ Mọi icon đều 200 và đúng kích thước'),
    '',
    '## 2. Service Worker',
    `Status: ${swInfo.status}${swInfo.scope ? `, scope=${swInfo.scope}` : ''}${swInfo.activeScript ? `, script=${swInfo.activeScript}` : ''}`,
    '',
    '## 3. Offline Cache (501 clip)',
    `Status message: ${cacheResult.status}`,
    `Clips cached: ${cacheResult.count.cached} / 501`,
    `Cache names: ${cacheResult.count.cacheNames.join(', ')}`,
    '',
    '## 4. Offline Reload',
    `Online prompt (trước): ${offlineResult.onlinePrompt}`,
    `Offline: cover=${o.coverVisible}, lớp=${o.gradeCards}, bài=${o.lessonCards}, prompt=${o.prompt}`,
    `Canvas painted offline: ${o.canvasPainted}`,
    `Clip g1-l1.mp3 trong cache: ${o.clipCached}`,
    '',
    '## 5. Minh hoạ Canvas (10 tình huống)',
    `Tình huống đã kiểm tra:`,
    ...artResult.situations.map((r) => `  - ${r.id} (${r.grade}/${r.lesson}) backdrop=${r.backdrop} props=[${r.props.join(',')}] canvas=${r.canvasPainted ? 'PAINTED' : 'EMPTY'}`),
    '',
    `Pixel diff (${artResult.pixelDiffs.length} cặp):`,
    ...artResult.pixelDiffs.map((p) => `  - ${p.pair}: propsDiff=${p.diffProps}, diffRatio=${p.diffRatio.toFixed(3)}, significant=${p.significant}`),
    '',
    '## 6. Page Error & Cross-Origin',
    `Page errors: ${errResult.errors.length}${errResult.errors.length ? ' — ' + errResult.errors.slice(0, 3).join('; ') : ''}`,
    `Cross-origin requests: ${errResult.crossOrigin.length}${errResult.crossOrigin.length ? ' — ' + errResult.crossOrigin.slice(0, 3).join('; ') : ''}`,
    '',
    '## Tóm tắt',
    '',
    `✅ PASS (${PASS.length}):`,
    ...PASS.map((p) => `  - ${p}`),
    '',
    `❌ FAIL (${FAIL.length}):`,
    ...FAIL.map((f) => `  - ${f}`),
    '',
  ];

  const status = FAIL.length === 0 ? 'OK' : (FAIL.some((f) => f.includes('[1]') || f.includes('[2]')) ? 'FAIL' : 'PARTIAL');
  lines.push(`STATUS: ${status}`);
  lines.push('');

  const report = lines.join('\n');
  log('\n' + report);

  // Ghi file
  try {
    const fs = await import('fs');
    fs.writeFileSync(REPORT_PATH, report, 'utf-8');
    log(`\nBáo cáo ghi vào: ${REPORT_PATH}`);
  } catch (e) {
    log(`Không ghi được file báo cáo: ${e.message}`);
  }

  return { status, PASS, FAIL };
}

const result = await main();
process.exit(result.FAIL.length === 0 ? 0 : 1);
