import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceScene, chooseOption } from '../src/game.mjs';
import { GRADES, createCurriculumState, selectGrade, selectLesson, completeGrade, completeLesson, returnToGradeHub, getCurriculumProgress } from '../src/curriculum.mjs';

const expectedTitles = [
  ['Đường em tới trường', 'Đèn tín hiệu giao thông', 'Đi bộ trên đường an toàn', 'Ngồi an toàn trên các phương tiện giao thông', 'Nhớ đội mũ bảo hiểm'],
  ['Những nơi vui chơi an toàn', 'Đi bộ qua đường an toàn', 'Lên, xuống xe đạp, xe máy an toàn', 'Biển báo hiệu giao thông đường bộ', 'Chọn và đội mũ bảo hiểm đúng cách'],
  ['Cổng trường an toàn giao thông', 'Biển báo hiệu giao thông đường bộ', 'Đi bộ tại những nơi đường giao nhau', 'Tham gia giao thông an toàn trên các phương tiện giao thông công cộng', 'Làm quen với xe đạp'],
  ['Điều khiển xe đạp an toàn', 'Hiệu lệnh của người điều khiển giao thông', 'Hậu quả của tai nạn giao thông', 'Dự đoán để phòng tránh tai nạn giao thông đường bộ', 'An toàn giao thông đường thủy'],
  ['Điều khiển xe đạp chuyển hướng an toàn', 'Phòng tránh tai nạn giao thông nơi tầm nhìn bị che khuất', 'Tham gia giao thông đường hàng không an toàn', 'Ứng xử khi gặp sự cố giao thông', 'Em làm tuyên truyền viên an toàn giao thông'],
];

test('curriculum follows five approved grade books with five original interactive lessons each', () => {
  assert.equal(GRADES.length, 5);
  assert.equal(new Set(GRADES.map((grade) => grade.id)).size, 5);
  assert.deepEqual(GRADES.map((grade) => grade.lessons.map((lesson) => lesson.title)), expectedTitles);
  assert.equal(GRADES.reduce((sum, grade) => sum + grade.lessons.length, 0), 25);
  for (const grade of GRADES) {
    for (const lesson of grade.lessons) {
      assert.ok(lesson.objective);
      assert.ok(lesson.teacherPrompt);
      assert.equal(lesson.scene.title, lesson.title);
      assert.equal(lesson.scene.adultPresent, true);
      assert.equal(lesson.scene.choices.length, 3);
      assert.equal(lesson.scene.choices.filter((choice) => choice.safe).length, 1);
      assert.ok(lesson.scene.choices.every((choice) => choice.feedback));
      assert.equal(lesson.situations?.length, 5, `${lesson.id} must teach five danger situations`);
      assert.equal(new Set(lesson.situations.map((situation) => situation.hazard)).size, 5, `${lesson.id} hazards must be distinct`);
      for (const situation of lesson.situations) {
        assert.ok(situation.hazard?.trim(), `${lesson.id} has an unlabeled hazard`);
        assert.equal(situation.adultPresent, true);
        assert.equal(situation.choices.length, 3);
        assert.equal(situation.choices.filter((choice) => choice.safe).length, 1);
        assert.ok(situation.prompt?.trim());
        assert.ok(situation.choices.every((choice) => choice.feedback));
      }
    }
  }
  const situations = GRADES.flatMap((grade) => grade.lessons.flatMap((lesson) => lesson.situations ?? []));
  assert.equal(situations.length, 125);
  assert.equal(new Set(situations.map((situation) => situation.id)).size, 125);
});

test('safe answers across all 125 situations are not exposed by a fixed position or a star icon', () => {
  const situations = GRADES.flatMap((grade) => grade.lessons.flatMap((lesson) => lesson.situations ?? []));
  assert.equal(situations.length, 125);
  const safePositions = situations.map((situation) => situation.choices.findIndex((choice) => choice.safe));
  assert.deepEqual(new Set(safePositions), new Set([0, 1, 2]));
  const positionCounts = [0, 1, 2].map((position) => safePositions.filter((index) => index === position).length);
  assert.ok(positionCounts.every((count) => count >= 41 && count <= 42));
  for (const situation of situations) {
    assert.deepEqual(situation.choices.map((choice) => choice.icon), ['1', '2', '3']);
    assert.notEqual(situation.choices.find((choice) => choice.safe).icon, '🌟');
  }
});

test('selecting a class exposes five lessons and 25 distinct situations; progress begins empty', () => {
  const initial = createCurriculumState();
  assert.deepEqual(getCurriculumProgress(initial), { completed: 0, total: 25, completedGrades: 0, allCompleted: false });
  const selected = selectGrade(initial, 'grade-1');
  assert.equal(selected.currentGradeId, 'grade-1');
  assert.equal(selected.currentGame.scenes.length, 25);
  assert.equal(selected.currentGame.sceneIndex, 0);
  assert.equal(selected.currentGame.stars, 0);
});

test('every lesson can be opened and completed alone by safely resolving all five situations', () => {
  let state = createCurriculumState();
  for (const lesson of GRADES[0].lessons) {
    state = selectLesson(state, lesson.id);
    assert.equal(state.currentGame.scenes.length, 5);
    assert.deepEqual(state.currentGame.scenes.map((scene) => scene.hazard), lesson.situations.map((situation) => situation.hazard));
    for (const scene of state.currentGame.scenes) {
      const safe = scene.choices.find((choice) => choice.safe);
      state.currentGame = advanceScene(chooseOption(state.currentGame, safe.id));
    }
    state = completeLesson(state);
  }
  assert.equal(getCurriculumProgress(state).completed, 5);
  assert.deepEqual(state.completedGradeIds, ['grade-1']);
  assert.equal(state.completedLessonIds.length, 5);
});

test('unknown classes and lessons cannot be opened', () => {
  assert.throws(() => selectGrade(createCurriculumState(), 'grade-6'), /không tồn tại/i);
  assert.throws(() => selectLesson(createCurriculumState(), 'not-a-real-lesson'), /không tồn tại/i);
});

test('a class badge is only earned after all five lesson choices are completed safely', () => {
  let state = selectGrade(createCurriculumState(), 'grade-1');
  assert.throws(() => completeGrade(state), /chưa hoàn thành/i);
  for (const scene of state.currentGame.scenes) {
    const safe = scene.choices.find((choice) => choice.safe);
    state.currentGame = advanceScene(chooseOption(state.currentGame, safe.id));
  }
  state = completeGrade(state);
  assert.deepEqual(state.completedGradeIds, ['grade-1']);
  assert.equal(state.currentGradeId, null);
  assert.deepEqual(getCurriculumProgress(state), { completed: 5, total: 25, completedGrades: 1, allCompleted: false });
  assert.deepEqual(returnToGradeHub(state).completedGradeIds, ['grade-1']);
});

test('completing every class produces exactly 25 lesson completions without duplicate badges', () => {
  let state = createCurriculumState();
  for (const grade of GRADES) {
    state = selectGrade(state, grade.id);
    for (const scene of state.currentGame.scenes) {
      const safe = scene.choices.find((choice) => choice.safe);
      state.currentGame = advanceScene(chooseOption(state.currentGame, safe.id));
    }
    state = completeGrade(state);
  }
  state = selectGrade(state, GRADES[0].id);
  for (const scene of state.currentGame.scenes) {
    const safe = scene.choices.find((choice) => choice.safe);
    state.currentGame = advanceScene(chooseOption(state.currentGame, safe.id));
  }
  state = completeGrade(state);
  assert.equal(state.completedGradeIds.length, 5);
  assert.deepEqual(getCurriculumProgress(state), { completed: 25, total: 25, completedGrades: 5, allCompleted: true });
});
