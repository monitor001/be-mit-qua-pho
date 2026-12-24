import {
  chooseOption,
  advanceScene,
  VERDICT,
} from './game.mjs';
import { createAudioController, getCueDurationMs } from './audio.mjs';
import { createSpeechController } from './speech.mjs';
import { pickSceneArt, ILLUSTRATION_FILES } from './scene-art.mjs';
import { AUDIO_CLIPS } from './audio-clips.mjs';
import {
  GRADES,
  createCurriculumState,
  selectLesson,
  completeLesson,
  returnToGradeHub,
  getCurriculumProgress,
} from './curriculum.mjs';

const $ = (selector) => document.querySelector(selector);
const coverPanel = $('#coverPanel');
const gradePanel = $('#gradePanel');
const lessonPanel = $('#lessonPanel');
const gamePanel = $('#gamePanel');
const finishPanel = $('#finishPanel');
const gradeGrid = $('#gradeGrid');
const lessonGrid = $('#lessonGrid');
const choiceGrid = $('#choiceGrid');
const PROGRESS_STORAGE_KEY = 'be-mit-qua-pho-progress-v1';
const CACHE_NAME = 'be-mit-v6';
const illustrationCache = new Map();

function loadIllustration(src, onLoad) {
  if (!src || typeof Image === 'undefined') return null;
  let entry = illustrationCache.get(src);
  if (!entry) {
    const img = new Image();
    img.decoding = 'async';
    entry = { img, status: 'loading', listeners: [] };
    img.onload = () => {
      entry.status = 'loaded';
      const pending = entry.listeners.splice(0);
      for (const fn of pending) fn();
    };
    img.onerror = () => {
      entry.status = 'error';
      entry.listeners.length = 0;
    };
    img.src = src;
    illustrationCache.set(src, entry);
  }
  if (entry.status === 'loaded') return entry.img;
  if (entry.status === 'loading' && typeof onLoad === 'function') {
    entry.listeners.push(onLoad);
  }
  return null;
}

function preloadIllustrations() {
  for (const src of ILLUSTRATION_FILES) loadIllustration(src);
}

function loadSavedCurriculum() {
  const base = createCurriculumState();
  try {
    const raw = window.localStorage?.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    const validLessonIds = new Set(GRADES.flatMap((grade) => grade.lessons.map((lesson) => lesson.id)));
    const savedIds = Array.isArray(parsed?.completedLessonIds)
      ? [...new Set(parsed.completedLessonIds.filter((id) => validLessonIds.has(id)))]
      : [];
    const completedGradeIds = GRADES
      .filter((grade) => grade.lessons.every((lesson) => savedIds.includes(lesson.id)))
      .map((grade) => grade.id);
    return {
      ...base,
      completedLessonIds: savedIds,
      completedGradeIds,
    };
  } catch {
    return base;
  }
}

function saveCurriculumProgress(state) {
  try {
    window.localStorage?.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({ completedLessonIds: state.completedLessonIds ?? [] }),
    );
  } catch { /* chế độ ẩn danh hoặc tắt lưu trữ: vẫn học bình thường */ }
}

function clearSavedCurriculumProgress() {
  try {
    window.localStorage?.removeItem(PROGRESS_STORAGE_KEY);
  } catch { /* bỏ qua */ }
}

let curriculum = loadSavedCurriculum();
let activeGrade = null;
let activeLesson = null;
let game = null;
let lastScene = null;
const audio = createAudioController();
const speech = createSpeechController({ muted: () => audio.isMuted() });
let lastCueKey = null;
let speechDelayTimer = null;
let speechDelayToken = 0;
/** Đáp án đang chọn (chưa xác nhận) — chỉ nghe text, chưa chấm. */
let pendingChoice = null;

function focusWithoutScroll(element) {
  if (!element || typeof element.focus !== 'function') return;
  try {
    element.focus({ preventScroll: true });
  } catch {
    element.focus();
  }
}

function cancelPendingSpeech() {
  speechDelayToken += 1;
  if (speechDelayTimer) {
    clearTimeout(speechDelayTimer);
    speechDelayTimer = null;
  }
}

function playCue(kind) {
  try { return audio.play(kind); } catch { /* âm thanh không được phép: bỏ qua, bài học vẫn chạy */ return false; }
}

function say(text, options) {
  try { speech.speak(text, options); } catch { /* không có giọng đọc: vẫn giữ chữ trên màn hình */ }
}

function stopSpeaking() {
  cancelPendingSpeech();
  try { audio.stop(); } catch { /* bỏ qua */ }
  try { speech.cancel(); } catch { /* bỏ qua */ }
}

function playCueAndSay(kind, speakFn) {
  stopSpeaking();
  const played = playCue(kind);
  if (audio.isMuted()) return;
  const delayMs = played ? getCueDurationMs(kind) : 0;
  if (delayMs <= 0) {
    speakFn();
    return;
  }
  const token = speechDelayToken;
  speechDelayTimer = setTimeout(() => {
    speechDelayTimer = null;
    if (token !== speechDelayToken || audio.isMuted()) return;
    speakFn();
  }, delayMs);
}

function setScreen(screen) {
  coverPanel.hidden = screen !== 'cover';
  gradePanel.hidden = screen !== 'grades';
  lessonPanel.hidden = screen !== 'lessons';
  gamePanel.hidden = screen !== 'game';
  finishPanel.hidden = screen !== 'finish';
}

function renderProgress() {
  const progress = getCurriculumProgress(curriculum);
  $('#curriculumProgress').textContent = `${progress.completed} / ${progress.total}`;
  $('#curriculumProgressFill').style.width = `${(progress.completed / progress.total) * 100}%`;
  const resetWrap = $('#resetProgressWrap');
  const confirmBox = $('#resetConfirmBox');
  const resetButton = $('#resetProgressButton');
  if (resetWrap) {
    resetWrap.hidden = progress.completed === 0;
  }
  if (progress.completed === 0) {
    if (confirmBox) confirmBox.hidden = true;
    if (resetButton) resetButton.hidden = false;
  }
}

function renderClassList() {
  renderProgress();
  gradeGrid.replaceChildren(...GRADES.map((grade) => {
    const done = grade.lessons.filter((lesson) => curriculum.completedLessonIds.includes(lesson.id)).length;
    const card = document.createElement('article');
    card.className = `grade-card${done === grade.lessons.length ? ' completed' : ''}`;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'grade-card-button';
    button.setAttribute('aria-label', `Xem 5 bài của ${grade.title}`);

    const icon = document.createElement('span');
    icon.className = 'grade-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = grade.icon;
    const label = document.createElement('span');
    label.className = 'grade-label';
    label.textContent = `LỚP ${grade.grade}`;
    const title = document.createElement('strong');
    title.className = 'grade-title';
    title.textContent = grade.title;
    const overview = document.createElement('span');
    overview.className = 'grade-overview';
    overview.textContent = grade.overview;
    const meta = document.createElement('span');
    meta.className = 'grade-meta';
    meta.textContent = `${done} / 5 bài đã học`;
    const action = document.createElement('span');
    action.className = 'grade-card-action';
    action.textContent = 'Xem 5 bài →';

    button.append(icon, label, title, overview, meta, action);
    button.addEventListener('click', () => openGrade(grade.id));
    card.append(button);
    return card;
  }));
}

function openGradeCatalogue() {
  renderClassList();
  setScreen('grades');
  $('#hubTitle').focus && focusWithoutScroll($('#hubTitle'));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function returnToCover() {
  curriculum = returnToGradeHub(curriculum);
  activeGrade = null;
  activeLesson = null;
  game = null;
  lastCueKey = null;
  stopSpeaking();
  setScreen('cover');
  focusWithoutScroll($('#coverTitle'));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openGrade(gradeId) {
  activeGrade = GRADES.find((grade) => grade.id === gradeId);
  if (!activeGrade) return;
  renderLessonList();
  setScreen('lessons');
  focusWithoutScroll($('#lessonPageTitle'));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderLessonList() {
  const lessons = activeGrade.lessons;
  const done = lessons.filter((lesson) => curriculum.completedLessonIds.includes(lesson.id)).length;
  $('#lessonPageEyebrow').textContent = `LỚP ${activeGrade.grade} · 5 BÀI HỌC`;
  $('#lessonPageTitle').textContent = `${activeGrade.title} · Chọn bài`;
  $('#lessonPageDescription').textContent = activeGrade.overview;
  $('#gradeLessonProgress').textContent = `${done} / 5`;
  lessonGrid.replaceChildren(...lessons.map((lesson, index) => {
    const completed = curriculum.completedLessonIds.includes(lesson.id);
    const card = document.createElement('article');
    card.className = `lesson-card${completed ? ' is-complete' : ''}`;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'lesson-card-button';
    button.setAttribute('aria-label', `Bắt đầu bài ${index + 1}: ${lesson.title}`);
    const heading = document.createElement('span');
    heading.className = 'lesson-card-heading';
    const number = document.createElement('span');
    number.className = 'lesson-number';
    number.textContent = `BÀI ${index + 1}`;
    const status = document.createElement('span');
    status.className = 'lesson-status';
    status.textContent = completed ? 'ĐÃ HỌC ✓' : '5 TÌNH HUỐNG';
    heading.append(number, status);
    const title = document.createElement('strong');
    title.className = 'lesson-title';
    title.textContent = lesson.title;
    const objective = document.createElement('span');
    objective.className = 'lesson-card-objective';
    objective.textContent = lesson.objective;
    const action = document.createElement('span');
    action.className = 'lesson-card-action';
    action.textContent = completed ? 'Học lại bài →' : 'Bắt đầu bài →';
    button.append(heading, title, objective, action);
    button.addEventListener('click', () => startLesson(lesson.id));
    card.append(button);
    return card;
  }));
}

function startLesson(lessonId) {
  curriculum = selectLesson(curriculum, lessonId);
  activeLesson = activeGrade.lessons.find((lesson) => lesson.id === lessonId);
  game = curriculum.currentGame;
  lastCueKey = null;
  stopSpeaking();
  renderGame();
  focusWithoutScroll($('#sceneTitle'));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function returnToLessons() {
  curriculum = returnToGradeHub(curriculum);
  game = null;
  lastCueKey = null;
  stopSpeaking();
  if (!activeGrade) {
    returnToGrades();
    return;
  }
  renderLessonList();
  setScreen('lessons');
  focusWithoutScroll($('#lessonPageTitle'));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function returnToGrades() {
  curriculum = returnToGradeHub(curriculum);
  activeGrade = null;
  activeLesson = null;
  game = null;
  lastCueKey = null;
  stopSpeaking();
  renderClassList();
  setScreen('grades');
  focusWithoutScroll($('#hubTitle'));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Màn kết thúc bài: chỉ hiện khi đã chọn đúng tình huống cuối và bấm "Xem kết quả".
function completeLessonFlow() {
  curriculum = completeLesson({ ...curriculum, currentGame: game });
  saveCurriculumProgress(curriculum);
  const status = $('#progressStatus');
  if (status) status.textContent = '';
  renderProgress();
  const progress = getCurriculumProgress(curriculum);
  const lessonNumber = activeGrade.lessons.findIndex((lesson) => lesson.id === activeLesson.id) + 1;
  $('#finishEyebrow').textContent = `${progress.completed} / ${progress.total} BÀI ĐÃ HỌC`;
  $('#finishTitle').textContent = `Bài ${lessonNumber}: ${activeLesson.title} · Hoàn thành!`;
  $('#finishCopy').textContent = `Bé đã xử lý ${game.scenes.length} tình huống trong bài này. Tiến độ: ${progress.completed}/${progress.total} bài.`;
  $('#classPrompt').textContent = activeLesson.teacherPrompt;
  $('#returnHubButton').textContent = `Về 5 bài lớp ${activeGrade.grade}`;
  $('#restartButton').textContent = 'Học lại bài này ↻';
  $('#finishSafetyNote').textContent = 'Ngoài đời, luôn đi cùng người lớn và làm theo hướng dẫn.';
  $('#finishStars').textContent = Array(game.scenes.length).fill('★').join(' ');
  $('#finishStars').setAttribute('aria-label', `${game.scenes.length} tình huống đã hoàn thành`);
  lastCueKey = null;
  playCueAndSay('complete', () => {
    say(`Bé đã hoàn thành bài ${activeLesson.title}. Hãy cùng người lớn trò chuyện nhé.`, { clipKey: 'complete' });
  });
  setScreen('finish');
}

function renderGame() {
  if (game.completed) {
    completeLessonFlow();
    return;
  }
  setScreen('game');
  const scene = game.scenes[game.sceneIndex];
  lastScene = scene;
  const lessonNumber = activeGrade.lessons.findIndex((lesson) => lesson.id === activeLesson.id) + 1;
  const topicIcon = scene.icon || activeGrade.icon;
  $('#activityLabel').textContent = `${activeGrade.title} · BÀI ${lessonNumber}`.toLocaleUpperCase('vi-VN');
  $('#sceneProgress').textContent = `${game.sceneIndex + 1} / ${game.scenes.length}`;
  $('#sceneKicker').textContent = `TÌNH HUỐNG ${game.sceneIndex + 1} / ${game.scenes.length} · LỚP ${activeGrade.grade} · BÀI ${lessonNumber}`;
  $('#sceneTitle').textContent = scene.title;
  $('#scenePrompt').textContent = scene.prompt;
  $('#lessonObjective').textContent = activeLesson.objective;
  $('#sceneStamp').textContent = `${topicIcon} · LỚP ${activeGrade.grade}`;
  $('#hazardLabel').textContent = `NGUY CƠ: ${scene.hazard || 'Tình huống cần chú ý'}`;
  $('#stars').textContent = `${'★ '.repeat(game.stars)}${'☆ '.repeat(game.scenes.length - game.stars)}`.trim();
  $('#stars').setAttribute('aria-label', `${game.stars} trên ${game.scenes.length} tình huống đã hoàn thành`);
  $('#progressFill').style.width = `${(game.stars / game.scenes.length) * 100}%`;
  $('#exitActivityButton').textContent = '← Danh sách bài';

  const canvas = $('#sceneArt');
  canvas.setAttribute('aria-label', `${scene.title}. ${scene.prompt} Cùng người lớn lựa chọn.`);
  drawLessonScene(scene);
  pendingChoice = null;
  const locked = Boolean(game.awaitingNext);
  choiceGrid.replaceChildren(...scene.choices.map((choice) => {
    const button = document.createElement('button');
    button.className = 'choice-button';
    button.id = `choice-${choice.id}`;
    button.type = 'button';
    button.disabled = locked;
    button.setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-label', `Nghe đáp án: ${choice.text}`);
    button.title = 'Chạm để nghe đáp án';

    const icon = document.createElement('span');
    icon.className = 'choice-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = choice.icon;
    const text = document.createElement('span');
    text.className = 'choice-text';
    text.textContent = choice.text;
    const audioHint = document.createElement('span');
    audioHint.className = 'choice-audio-hint';
    audioHint.setAttribute('aria-hidden', 'true');
    audioHint.textContent = '🔊';

    button.append(icon, text, audioHint);
    button.addEventListener('click', () => onPickChoice(choice));
    return button;
  }));
  renderConfirmAndFeedback();
  cueCurrentSituation();
}

function speakChoiceText(choice, scene = lastScene) {
  if (!choice || !scene) return;
  playCueAndSay('situation', () => {
    say(choice.text.replace(/[.\s]+$/, ''), { clipKey: `${scene.id}__ans-${choice.id}` });
  });
}

/** Bước 1: chạm đáp án → chỉ đọc nội dung (không chấm). */
function onPickChoice(choice) {
  if (!game || game.awaitingNext || game.completed) return;
  if (game.verdict) {
    game = {
      ...game,
      verdict: null,
      feedback: 'Chạm một đáp án để nghe nội dung.',
      feedbackKind: 'hint',
    };
  }
  pendingChoice = choice;
  speakChoiceText(choice);
  highlightPendingChoice();
  renderConfirmAndFeedback();
  if (lastScene) drawLessonScene(lastScene, { mood: null });
}

/** Bước 2: bấm “Chọn đáp án” → đúng/sai → khuyến nghị. */
function onConfirmChoice() {
  if (!game || !pendingChoice || game.awaitingNext || game.completed) return;
  const choice = pendingChoice;
  const confirmedId = choice.id;
  const scene = game.scenes[game.sceneIndex];
  pendingChoice = null;
  const wasSafe = choice.safe;
  game = chooseOption(game, choice.id);
  playCueAndSay(wasSafe ? 'success' : 'warning', () => {
    say(VERDICT[game.verdict], { clipKey: game.verdict === 'correct' ? 'verdict-correct' : 'verdict-retry' });
    say(choice.feedback, { clipKey: `${scene.id}__fb-${choice.id}`, queue: true });
  });
  choiceGrid.querySelectorAll('.choice-button').forEach((button) => {
    const selected = button.id === `choice-${confirmedId}`;
    button.classList.toggle('is-selected', selected);
    button.setAttribute('aria-pressed', selected ? 'true' : 'false');
  });
  renderConfirmAndFeedback();
  drawLessonScene(scene, { mood: game.verdict });
}

function highlightPendingChoice() {
  choiceGrid.querySelectorAll('.choice-button').forEach((button) => {
    const selected = pendingChoice && button.id === `choice-${pendingChoice.id}`;
    button.classList.toggle('is-selected', Boolean(selected));
    button.setAttribute('aria-pressed', selected ? 'true' : 'false');
  });
}

function cueCurrentSituation() {
  if (!activeLesson || !game) return;
  const scene = game.scenes[game.sceneIndex];
  const cueKey = `${activeLesson.id}:${game.sceneIndex}`;
  if (cueKey === lastCueKey) return;
  lastCueKey = cueKey;
  playCueAndSay('situation', () => {
    const hazard = scene?.hazard ? `Nguy cơ: ${scene.hazard}. ` : '';
    const prompt = (scene?.prompt ?? '').replace(/[.\s]+$/, '');
    say(`${hazard}${prompt}`, { clipKey: scene?.id ?? null, queue: false });
  });
}

function renderConfirmAndFeedback() {
  const confirm = $('#confirmChoiceButton');
  const verdict = $('#verdict');
  const next = $('#nextSceneButton');
  const feedback = $('#feedback');
  if (!confirm || !verdict || !next || !feedback) return;

  const waitingNext = Boolean(game?.awaitingNext);
  const canConfirm = Boolean(pendingChoice && game && !waitingNext && !game.completed);

  confirm.hidden = waitingNext;
  confirm.disabled = !canConfirm;
  confirm.setAttribute('aria-disabled', canConfirm ? 'false' : 'true');

  if (game?.verdict) {
    verdict.hidden = false;
    verdict.textContent = VERDICT[game.verdict];
    verdict.className = `verdict verdict-${game.verdict}`;
  } else {
    verdict.hidden = true;
    verdict.textContent = '';
    verdict.className = 'verdict';
  }

  next.hidden = !waitingNext;
  next.textContent = game && game.sceneIndex + 1 >= game.scenes.length
    ? 'Xem kết quả bài học →'
    : 'Tình huống kế tiếp →';

  if (game?.verdict) {
    feedback.textContent = game.feedback;
    feedback.className = `feedback ${game.feedbackKind}`;
  } else if (pendingChoice) {
    feedback.textContent = 'Đã nghe đáp án. Bấm “Chọn đáp án” để xem đúng hay sai.';
    feedback.className = 'feedback hint';
  } else {
    feedback.textContent = 'Chạm một đáp án để nghe nội dung. Chưa chấm điểm.';
    feedback.className = 'feedback hint';
  }

  const artWrap = document.querySelector('.scene-art-wrap');
  if (artWrap) artWrap.dataset.mood = game?.verdict ?? '';
}

function roundRectPath(ctx, x, y, w, h, r) {
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  const radius = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawMoodSticker(ctx, w, h, mood) {
  if (mood !== 'correct' && mood !== 'wrong') return;
  const isCorrect = mood === 'correct';
  const text = isCorrect ? '⭐ Gấu chọn đúng rồi!' : '🌼 Thử lại cùng mẹ nhé!';
  ctx.save();
  ctx.font = '800 20px "Nunito", "Trebuchet MS", sans-serif';
  const metrics = ctx.measureText(text);
  const padX = 20;
  const boxW = Math.ceil(metrics.width + padX * 2);
  const boxH = 44;
  const x = w - boxW - 18;
  const y = h - boxH - 18;
  ctx.fillStyle = isCorrect ? 'rgba(229, 245, 233, 0.95)' : 'rgba(255, 241, 222, 0.95)';
  ctx.strokeStyle = isCorrect ? '#5ea67c' : '#e08e5a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  roundRectPath(ctx, x, y, boxW, boxH, 22);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = isCorrect ? '#2e6b4a' : '#8e4c24';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + boxW / 2, y + boxH / 2 + 1);
  ctx.restore();
}

function drawCoverImage(ctx, img, w, h) {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const drawW = img.naturalWidth * scale;
  const drawH = img.naturalHeight * scale;
  const dx = (w - drawW) / 2;
  const dy = (h - drawH) / 2;
  ctx.drawImage(img, dx, dy, drawW, drawH);
}

function drawLessonScene(scene, { mood = null } = {}) {
  const canvas = $('#sceneArt');
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const { backdrop, props, variant, image } = pickSceneArt(scene);
  ctx.clearRect(0, 0, w, h);

  if (image) {
    const loaded = loadIllustration(image, () => {
      if (lastScene === scene) drawLessonScene(scene, { mood: game?.verdict ?? null });
    });
    if (loaded) {
      drawCoverImage(ctx, loaded, w, h);
      drawMoodSticker(ctx, w, h, mood);
      return { backdrop, props, image };
    }
  }

  ctx.save();
  ctx.scale(w / 960, h / 380);
  const sky = ctx.createLinearGradient(0, 0, 0, 380);
  sky.addColorStop(0, backdrop === 'air' ? '#cfe9f5' : '#b8e6ee');
  sky.addColorStop(0.55, '#e5f3d9');
  sky.addColorStop(1, '#ffe6be');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 960, 380);
  if (backdrop === 'air') drawAirport(ctx);
  else if (backdrop === 'water') drawWaterfront(ctx, props.includes('boat') || props.includes('crowd'));
  else if (backdrop === 'rail') drawRailway(ctx);
  else drawRoadBase(ctx);
  drawProps(ctx, props, backdrop, variant);
  drawCompanions(ctx, props.includes('helmet'), props.includes('earphone'), props.includes('lifejacket'), mood);
  drawTopicBadge(ctx, scene.icon || activeGrade?.icon || '🚸');
  ctx.restore();
  drawMoodSticker(ctx, w, h, mood);
  return { backdrop, props, image };
}

// Nền đường bộ (mặc định) và đạo cụ được vẽ theo nội dung từng tình huống.
function drawRoadBase(ctx) {
  ctx.fillStyle = '#fff0cc'; ctx.beginPath(); ctx.arc(815, 58, 31, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#626f70'; ctx.fillRect(0, 178, 960, 112);
  ctx.fillStyle = '#f7f0d7'; ctx.fillRect(0, 290, 960, 90);
  ctx.fillStyle = '#f3c789'; ctx.fillRect(0, 282, 960, 8);
  ctx.fillStyle = '#e6d9a6';
  for (let x = 35; x < 940; x += 150) ctx.fillRect(x, 228, 72, 4);
}

function drawRailway(ctx) {
  ctx.fillStyle = '#7d8a8c'; ctx.fillRect(0, 178, 960, 112);
  ctx.fillStyle = '#b9b0a0'; ctx.fillRect(0, 205, 960, 9); ctx.fillRect(0, 250, 960, 9);
  ctx.fillStyle = '#8d7f6c';
  for (let x = 20; x < 950; x += 42) ctx.fillRect(x, 199, 26, 66);
  ctx.fillStyle = '#f7f0d7'; ctx.fillRect(0, 290, 960, 90);
}

function drawProps(ctx, props, backdrop, variant = 0) {
  const dx = (variant - 1) * 26; // dịch chuyển nhẹ để năm tình huống không vẽ y hệt nhau
  if (props.includes('school')) {
    ctx.fillStyle = '#fffaf0'; ctx.beginPath(); roundRectPath(ctx, 68, 108, 128, 62, 12); ctx.fill();
    ctx.fillStyle = '#df8756'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('TRƯỜNG', 132, 146);
  }
  if (props.includes('crosswalk') && backdrop !== 'rail') {
    ctx.fillStyle = '#fffdf3';
    for (let i = 0; i < 6; i += 1) ctx.fillRect(440 + i * 31, 187, 21, 95);
  }
  if (props.includes('signal')) drawSignal(ctx, 806, 96);
  if (props.includes('sign')) drawSign(ctx, 686, 96);
  if (props.includes('bus')) drawBus(ctx, 600, 196);
  if (props.includes('car')) drawCar(ctx, 612 + dx, 208);
  if (props.includes('motorbike')) drawMotorbike(ctx, 726 + dx, 240);
  if (props.includes('door')) {
    ctx.fillStyle = '#f2c14e'; ctx.beginPath(); roundRectPath(ctx, 600 + dx, 200, 74, 62, 10); ctx.fill();
    ctx.strokeStyle = '#b8862f'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(668 + dx, 214); ctx.lineTo(668 + dx, 250); ctx.stroke();
  }
  if (props.includes('seat')) {
    ctx.strokeStyle = '#f6f1e2'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(618 + dx, 214); ctx.lineTo(690 + dx, 262); ctx.stroke();
    ctx.fillStyle = '#d9534f'; ctx.beginPath(); roundRectPath(ctx, 650 + dx, 232, 12, 34, 5); ctx.fill();
  }
  if (props.includes('bicycle')) drawBicycle(ctx, 748 + dx, 257);
  if (props.includes('works')) drawCones(ctx, dx);
  if (props.includes('shop')) drawShop(ctx, 30 + (dx > 0 ? 12 : 0), 120);
  if (props.includes('ball')) {
    ctx.fillStyle = '#ef7f5a'; ctx.beginPath(); ctx.arc(520 + dx, 305, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff6e6'; ctx.beginPath(); ctx.arc(515 + dx, 300, 5, 0, Math.PI * 2); ctx.fill();
  }
  if (props.includes('stairs')) drawStairs(ctx, 620, 300);
  if (props.includes('lanes')) {
    ctx.strokeStyle = '#fffdf3'; ctx.lineWidth = 4; ctx.setLineDash([26, 22]);
    ctx.beginPath(); ctx.moveTo(0, 234); ctx.lineTo(960, 234); ctx.stroke();
    ctx.setLineDash([]);
  }
  if (props.includes('crowd')) {
    drawPerson(ctx, 500, 336, 0.6, '#9db6d8', '');
    drawPerson(ctx, 546, 338, 0.56, '#d8a0b6', '');
  }
  if (props.includes('train')) drawTrain(ctx, 470, 196);
  if (props.includes('boat') && backdrop === 'road') drawBoat(ctx, 600, 250);
}

function drawSignal(ctx, x, y) {
  ctx.fillStyle = '#6b6f72'; ctx.fillRect(x + 17, y + 40, 8, 96);
  ctx.fillStyle = '#4b5154'; ctx.beginPath(); roundRectPath(ctx, x, y, 44, 96, 12); ctx.fill();
  ctx.fillStyle = '#e2584f'; ctx.beginPath(); ctx.arc(x + 22, y + 24, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.arc(x + 22, y + 50, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#63b26a'; ctx.beginPath(); ctx.arc(x + 22, y + 76, 12, 0, Math.PI * 2); ctx.fill();
}

function drawSign(ctx, x, y) {
  ctx.fillStyle = '#8a8f92'; ctx.fillRect(x + 20, y + 46, 7, 74);
  ctx.fillStyle = '#e8ae64';
  ctx.beginPath(); ctx.moveTo(x + 23, y); ctx.lineTo(x + 52, y + 50); ctx.lineTo(x - 6, y + 50); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillRect(x + 20, y + 16, 6, 20);
  ctx.beginPath(); ctx.arc(x + 23, y + 42, 3, 0, Math.PI * 2); ctx.fill();
}

function drawBus(ctx, x, y) {
  ctx.fillStyle = '#f0b95c'; ctx.beginPath(); roundRectPath(ctx, x, y, 236, 84, 14); ctx.fill();
  ctx.fillStyle = '#fdf3d8'; ctx.fillRect(x + 14, y + 12, 46, 30); ctx.fillRect(x + 70, y + 12, 46, 30); ctx.fillRect(x + 126, y + 12, 46, 30);
  ctx.fillStyle = '#4b5154'; ctx.beginPath(); ctx.arc(x + 56, y + 84, 16, 0, Math.PI * 2); ctx.arc(x + 182, y + 84, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff6e6'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('XE BUÝT', x + 188, y + 46);
}

function drawCar(ctx, x, y) {
  ctx.fillStyle = '#7fa8c9'; ctx.beginPath(); roundRectPath(ctx, x, y + 22, 168, 46, 12); ctx.fill();
  ctx.fillStyle = '#cfe3f2'; ctx.beginPath(); roundRectPath(ctx, x + 30, y, 96, 34, 10); ctx.fill();
  ctx.fillStyle = '#3f4548'; ctx.beginPath(); ctx.arc(x + 42, y + 68, 15, 0, Math.PI * 2); ctx.arc(x + 130, y + 68, 15, 0, Math.PI * 2); ctx.fill();
}

function drawMotorbike(ctx, x, y) {
  ctx.strokeStyle = '#4f5c63'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y, 16, 0, Math.PI * 2); ctx.arc(x + 74, y, 16, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#e07a5f'; ctx.beginPath(); roundRectPath(ctx, x + 6, y - 48, 62, 30, 9); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 20, y - 46); ctx.lineTo(x + 8, y - 18); ctx.stroke();
  ctx.fillStyle = '#f2c14e'; ctx.beginPath(); roundRectPath(ctx, x + 30, y - 66, 34, 20, 8); ctx.fill();
}

// Công trình/chướng ngại vẽ trên VỈA HÈ (chỗ Gấu đang đi), không phải dưới lòng đường.
function drawCones(ctx, dx = 0) {
  for (const [baseX, y] of [[242, 330], [286, 342], [330, 330]]) {
    const x = baseX + dx;
    ctx.fillStyle = '#ef8a4f'; ctx.beginPath(); ctx.moveTo(x, y - 34); ctx.lineTo(x + 16, y); ctx.lineTo(x - 16, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff3dd'; ctx.fillRect(x - 11, y - 18, 22, 6);
  }
}

function drawShop(ctx, x, y) {
  ctx.fillStyle = '#fffaf0'; ctx.beginPath(); roundRectPath(ctx, x, y, 150, 74, 12); ctx.fill();
  ctx.fillStyle = '#e0715a'; ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x + 158, y); ctx.lineTo(x + 142, y - 18); ctx.lineTo(x + 8, y - 18); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f4b942'; ctx.fillRect(x + 16, y + 40, 36, 26); ctx.fillRect(x + 96, y + 40, 36, 26);
  ctx.fillStyle = '#7b6a55'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('CỬA HÀNG', x + 75, y + 30);
}

function drawStairs(ctx, x, y) {
  ctx.fillStyle = '#d9c8a5';
  for (let i = 0; i < 4; i += 1) ctx.fillRect(x + i * 26, y - i * 14, 26, 14 + i * 14);
  ctx.strokeStyle = '#a58a63'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y - 56); ctx.lineTo(x + 104, y); ctx.stroke();
}

function drawTrain(ctx, x, y) {
  ctx.fillStyle = '#8fa9c4'; ctx.beginPath(); roundRectPath(ctx, x, y, 300, 74, 16); ctx.fill();
  ctx.fillStyle = '#e9f2f8'; ctx.fillRect(x + 18, y + 14, 44, 30); ctx.fillRect(x + 76, y + 14, 44, 30); ctx.fillRect(x + 134, y + 14, 44, 30);
  ctx.fillStyle = '#4b5154'; ctx.beginPath(); ctx.arc(x + 54, y + 74, 14, 0, Math.PI * 2); ctx.arc(x + 236, y + 74, 14, 0, Math.PI * 2); ctx.fill();
}

function drawBoat(ctx, x, y) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#e9825c'; ctx.beginPath(); ctx.moveTo(-90, -18); ctx.lineTo(90, -18); ctx.lineTo(64, 22); ctx.lineTo(-64, 22); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff3d5'; ctx.beginPath(); roundRectPath(ctx, -40, -50, 76, 30, 8); ctx.fill();
  ctx.restore();
}
function drawBicycle(ctx, x, y) {
  ctx.strokeStyle = '#549b83'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(x, y, 18, 0, Math.PI * 2); ctx.arc(x + 68, y, 18, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y - 28); ctx.lineTo(x + 40, y); ctx.lineTo(x, y); ctx.lineTo(x + 68, y); ctx.lineTo(x + 40, y); ctx.lineTo(x + 54, y - 28); ctx.lineTo(x + 68, y); ctx.stroke();
}

function drawWaterfront(ctx) {
  ctx.fillStyle = '#80cbd7'; ctx.fillRect(0, 190, 960, 135);
  ctx.fillStyle = '#d8b27a'; ctx.fillRect(0, 325, 960, 55);
  ctx.fillStyle = '#e9825c';
  ctx.beginPath(); ctx.moveTo(610, 254); ctx.lineTo(836, 254); ctx.lineTo(795, 294); ctx.lineTo(650, 294); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff3d5'; ctx.beginPath(); roundRectPath(ctx, 666, 218, 118, 37, 9); ctx.fill();
  ctx.fillStyle = '#84bfc7'; ctx.fillRect(681, 226, 28, 18); ctx.fillRect(718, 226, 28, 18);
}

function drawAirport(ctx) {
  ctx.fillStyle = '#e8f5f2'; ctx.fillRect(0, 0, 960, 276);
  ctx.fillStyle = '#a9dce5'; ctx.beginPath(); roundRectPath(ctx, 45, 30, 870, 220, 22); ctx.fill();
  ctx.fillStyle = '#edf8f2';
  for (let x = 66; x < 900; x += 145) { ctx.beginPath(); roundRectPath(ctx, x, 46, 122, 186, 13); ctx.fill(); }
  ctx.fillStyle = '#91b8ba'; ctx.fillRect(600, 215, 240, 22);
  ctx.fillStyle = '#fffdf4';
  ctx.beginPath(); ctx.moveTo(575, 166); ctx.lineTo(686, 166); ctx.lineTo(733, 148); ctx.lineTo(751, 154); ctx.lineTo(724, 166); ctx.lineTo(817, 166); ctx.lineTo(849, 181); ctx.lineTo(726, 181); ctx.lineTo(694, 209); ctx.lineTo(674, 209); ctx.lineTo(689, 181); ctx.lineTo(600, 181); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ebd8bb'; ctx.fillRect(0, 276, 960, 104);
}

function drawCompanions(ctx, withHelmet = false, withEarphone = false, withVest = false, mood = null) {
  ctx.strokeStyle = '#a26b50'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(352, 258); ctx.lineTo(391, 258); ctx.stroke();
  drawPerson(ctx, 346, 335, 1, '#ed9971', 'MẸ');
  drawPerson(ctx, 407, 342, 0.76, '#80c7ad', 'GẤU', withHelmet, withEarphone, withVest, mood);
}

function drawTopicBadge(ctx, icon) {
  ctx.fillStyle = '#fffdf4';
  ctx.beginPath(); roundRectPath(ctx, 18, 17, 68, 60, 17); ctx.fill();
  ctx.font = '34px "Segoe UI Emoji", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#514237'; ctx.fillText(icon, 52, 47);
}

function drawPerson(ctx, x, baseline, scale, coat, label, withHelmet = false, withEarphone = false, withVest = false, mood = null) {
  ctx.save(); ctx.translate(x, baseline); ctx.scale(scale, scale);
  ctx.fillStyle = '#f2c49a'; ctx.beginPath(); roundRectPath(ctx, -13, -30, 12, 32, 6); ctx.fill(); ctx.beginPath(); roundRectPath(ctx, 5, -30, 12, 32, 6); ctx.fill();
  ctx.fillStyle = coat; ctx.beginPath(); roundRectPath(ctx, -24, -88, 48, 60, 18); ctx.fill();
  ctx.fillStyle = '#ffe0b0'; ctx.beginPath(); ctx.arc(0, -103, 28, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c88c68'; ctx.beginPath(); ctx.moveTo(-23, -116); ctx.lineTo(-18, -142); ctx.lineTo(-2, -124); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(4, -124); ctx.lineTo(22, -143); ctx.lineTo(26, -114); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#514237';
  if (mood === 'wrong') {
    // Gấu buồn: mắt cụp, nước mắt, miệng cong xuống.
    ctx.strokeStyle = '#514237'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-9, -102, 5, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    ctx.beginPath(); ctx.arc(9, -102, 5, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    ctx.fillStyle = '#6fa8dc';
    ctx.beginPath(); ctx.ellipse(-9, -92, 3, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(9, -92, 3, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#514237'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -90, 7, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(-9, -105, 2.5, 0, Math.PI * 2); ctx.arc(9, -105, 2.5, 0, Math.PI * 2); ctx.fill();
    if (mood === 'correct') {
      ctx.strokeStyle = '#514237'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, -96, 8, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    } else {
      ctx.strokeStyle = '#514237'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, -95, 5, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
    }
  }
  if (withVest) {
    ctx.fillStyle = '#f5a623';
    ctx.beginPath(); roundRectPath(ctx, -27, -90, 54, 62, 16); ctx.fill();
    ctx.fillStyle = '#fff3d5'; ctx.fillRect(-27, -74, 54, 7); ctx.fillRect(-27, -56, 54, 7);
  }
  if (withHelmet) {
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath(); ctx.arc(0, -108, 30, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillRect(-30, -110, 60, 8);
    ctx.fillStyle = '#c99439'; ctx.fillRect(-3, -88, 6, 12);
  }
  if (withEarphone) {
    ctx.fillStyle = '#4b5154';
    ctx.beginPath(); ctx.arc(-9, -105, 7, 0, Math.PI * 2); ctx.arc(9, -105, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#4b5154'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -108, 24, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  }
  ctx.fillStyle = '#fff8e9'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(label, 0, -53);
  ctx.restore();
}

// Đăng ký service worker để mở lại được khi không có mạng (chỉ chạy qua http/https).
function registerOfflineCache() {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloaded) return;
    reloaded = true;
    window.location.reload();
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
      .then((reg) => reg.update().catch(() => {}))
      .catch(() => { /* bỏ qua nếu trình duyệt chặn */ });
  });
}

// Tải sẵn toàn bộ file đọc tiếng Việt vào cache để học khi không có mạng.
async function cacheAllAudio(button) {
  const status = $('#offlineCacheStatus');
  const sources = Object.values(AUDIO_CLIPS).map((src) => (src.startsWith('./') ? src : `./${src}`));
  if (!('caches' in window) || location.protocol === 'file:') {
    status.textContent = 'Trình duyệt này không hỗ trợ lưu offline; bạn vẫn học được khi có mạng.';
    return;
  }
  button.disabled = true;
  try {
    const cache = await caches.open(CACHE_NAME);
    let done = 0;
    for (let index = 0; index < sources.length; index += 25) {
      await cache.addAll(sources.slice(index, index + 25));
      done = Math.min(index + 25, sources.length);
      status.textContent = `Đã tải ${done}/${sources.length} câu đọc…`;
    }
    status.textContent = `Đã lưu ${sources.length} câu đọc tiếng Việt. Có thể học offline.`;
  } catch {
    status.textContent = 'Chưa tải được hết; thử lại khi mạng ổn định.';
  } finally {
    button.disabled = false;
  }
}

function renderSoundToggle() {
  const muted = audio.isMuted();
  $('#soundToggle').setAttribute('aria-pressed', String(!muted));
  $('#soundToggleLabel').textContent = muted ? 'Âm thanh: tắt' : 'Âm thanh: bật';
  $('#soundToggle').querySelector('.sound-icon').textContent = muted ? '🔇' : '🔊';
}

function attachHorizontalSwipe(element, onSwipe) {
  if (!element) return;
  let drag = null;
  const blocked = (target) => Boolean(target && target.closest
    && target.closest('button, a, input, select, textarea, label, [role="button"]'));

  element.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (blocked(e.target)) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: Date.now(), axis: null };
    try { element.setPointerCapture(e.pointerId); } catch { /* ignore */ }
  });

  element.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.axis) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) drag.axis = 'x';
      else if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) drag.axis = 'y';
    }
  });

  const endDrag = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    const elapsed = Date.now() - drag.t;
    const horizontal = drag.axis === 'x' || (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2);
    const threshold = Math.min(90, Math.max(42, element.clientWidth * 0.14));
    const isSwipe = horizontal && Math.abs(dx) >= threshold && elapsed < 900;
    drag = null;
    try { element.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
    if (isSwipe) onSwipe(dx < 0 ? 1 : -1);
  };

  element.addEventListener('pointerup', endDrag);
  element.addEventListener('pointercancel', (e) => {
    if (drag && e.pointerId === drag.id) drag = null;
  });
}

function goToNextScene() {
  const next = $('#nextSceneButton');
  if (next && next.getClientRects().length > 0 && !next.disabled) {
    next.click();
    return true;
  }
  return false;
}

function rewindScene() {
  if (!game || game.completed || game.sceneIndex <= 0) return;
  stopSpeaking();
  pendingChoice = null;
  const prevIndex = game.sceneIndex - 1;
  game = {
    ...game,
    sceneIndex: prevIndex,
    stars: prevIndex,
    awaitingNext: false,
    verdict: null,
    feedback: 'Chọn cách giúp Gấu nhé!',
    feedbackKind: 'hint',
  };
  lastCueKey = null;
  renderGame();
}

function goToAdjacentLesson(delta) {
  if (!activeGrade || !activeLesson) return;
  const index = activeGrade.lessons.findIndex((lesson) => lesson.id === activeLesson.id);
  const target = activeGrade.lessons[index + delta];
  if (target) startLesson(target.id);
}

function handleLessonKeydown(e) {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  const target = e.target;
  if (target && target.closest && target.closest('input, textarea, select, [contenteditable="true"]')) return;
  const gameVisible = $('#gamePanel').getClientRects().length > 0;
  const finishVisible = $('#finishPanel').getClientRects().length > 0;
  if (gameVisible) {
    e.preventDefault();
    if (e.key === 'ArrowRight') goToNextScene();
    else rewindScene();
  } else if (finishVisible) {
    e.preventDefault();
    goToAdjacentLesson(e.key === 'ArrowRight' ? 1 : -1);
  }
}

function setupLessonSwipe() {
  attachHorizontalSwipe(document.querySelector('.scene-card'), (direction) => {
    if (direction > 0) goToNextScene();
    else rewindScene();
  });
  attachHorizontalSwipe($('#finishPanel'), (direction) => goToAdjacentLesson(direction));
}

$('#soundToggle').addEventListener('click', () => {
  const muted = audio.toggle();
  renderSoundToggle();
  if (muted) stopSpeaking();
  else playCue('situation');
});
$('#startCourseButton').addEventListener('click', openGradeCatalogue);
$('#offlineCacheButton').addEventListener('click', (event) => cacheAllAudio(event.currentTarget));
$('#backToCoverButton').addEventListener('click', returnToCover);
$('#backToGrades').addEventListener('click', returnToGrades);
$('#exitActivityButton').addEventListener('click', returnToLessons);
$('#speakSceneButton').addEventListener('click', () => {
  const scene = game?.scenes?.[game.sceneIndex];
  if (!scene) return;
  stopSpeaking();
  const hazard = scene.hazard ? `Nguy cơ: ${scene.hazard}. ` : '';
  say(`${hazard}${(scene.prompt ?? '').replace(/[.\s]+$/, '')}`, { clipKey: scene.id, queue: false });
});
$('#resetProgressButton')?.addEventListener('click', () => {
  const confirmBox = $('#resetConfirmBox');
  const resetButton = $('#resetProgressButton');
  if (confirmBox) confirmBox.hidden = false;
  if (resetButton) resetButton.hidden = true;
  const status = $('#progressStatus');
  if (status) status.textContent = '';
  focusWithoutScroll($('#cancelResetButton'));
});
$('#cancelResetButton')?.addEventListener('click', () => {
  const confirmBox = $('#resetConfirmBox');
  const resetButton = $('#resetProgressButton');
  if (confirmBox) confirmBox.hidden = true;
  if (resetButton) resetButton.hidden = false;
  focusWithoutScroll(resetButton);
});
$('#confirmResetButton')?.addEventListener('click', () => {
  clearSavedCurriculumProgress();
  curriculum = createCurriculumState();
  renderClassList();
  const status = $('#progressStatus');
  if (status) status.textContent = 'Đã đặt lại tiến độ. Bé có thể bắt đầu học lại từ đầu nhé!';
  focusWithoutScroll($('#hubTitle'));
});
$('#confirmChoiceButton').addEventListener('click', onConfirmChoice);
$('#nextSceneButton').addEventListener('click', () => {
  if (!game?.awaitingNext) return;
  pendingChoice = null;
  game = advanceScene(game);
  lastCueKey = null;
  renderGame();
});
$('#returnHubButton').addEventListener('click', returnToLessons);
$('#restartButton').addEventListener('click', () => {
  if (activeLesson) startLesson(activeLesson.id);
});
$('.brand').addEventListener('click', (event) => {
  event.preventDefault();
  returnToCover();
});
window.addEventListener('resize', () => {
  if (lastScene && !gamePanel.hidden) drawLessonScene(lastScene, { mood: game?.verdict ?? null });
});

function isBundledOfflineEnvironment() {
  const isCapacitorNative = Boolean(
    window.Capacitor?.isNativePlatform?.()
    || (window.Capacitor?.getPlatform?.() && window.Capacitor.getPlatform() !== 'web')
    || (window.Capacitor?.platform && window.Capacitor.platform !== 'web')
    || location.protocol === 'capacitor:'
    || location.protocol === 'file:'
  );
  let isEmbedded = false;
  try { isEmbedded = window.self !== window.top; } catch { isEmbedded = true; }
  return isCapacitorNative || isEmbedded;
}

function initOfflineCacheButton() {
  if (!isBundledOfflineEnvironment()) return;
  const button = $('#offlineCacheButton');
  const status = $('#offlineCacheStatus');
  if (button) button.hidden = true;
  if (status) status.hidden = true;
}

setupLessonSwipe();
window.addEventListener('keydown', handleLessonKeydown);

renderSoundToggle();
initOfflineCacheButton();
registerOfflineCache();
preloadIllustrations();
setScreen('cover');
