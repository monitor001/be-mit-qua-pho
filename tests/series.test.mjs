import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceScene, chooseOption } from '../src/game.mjs';
import { ACTIVITIES, createSeriesState, selectActivity, completeActivity, returnToHub, getSeriesProgress } from '../src/series.mjs';

test('the series contains five classroom mini-games with three guided rounds each', () => {
  assert.equal(ACTIVITIES.length, 5);
  assert.equal(new Set(ACTIVITIES.map((activity) => activity.id)).size, 5);
  for (const activity of ACTIVITIES) {
    assert.ok(activity.title);
    assert.ok(activity.learningObjective);
    assert.ok(activity.classPrompt);
    assert.equal(activity.scenes.length, 3, `${activity.id} should have three rounds`);
    for (const scene of activity.scenes) {
      assert.equal(scene.adultPresent, true, `${activity.id}/${scene.id} must keep the adult present`);
      assert.equal(scene.choices.length, 3);
      assert.equal(scene.choices.filter((choice) => choice.safe).length, 1);
      assert.ok(scene.choices.find((choice) => choice.safe).feedback);
    }
  }
});

test('safe answers are not exposed by a fixed position or a star icon', () => {
  const scenes = ACTIVITIES.flatMap((activity) => activity.scenes);
  const safePositions = scenes.map((scene) => scene.choices.findIndex((choice) => choice.safe));
  assert.deepEqual(new Set(safePositions), new Set([0, 1, 2]));
  assert.deepEqual([0, 1, 2].map((position) => safePositions.filter((index) => index === position).length), [5, 5, 5]);
  for (const scene of scenes) {
    assert.deepEqual(scene.choices.map((choice) => choice.icon), ['1', '2', '3']);
    assert.notEqual(scene.choices.find((choice) => choice.safe).icon, '🌟');
  }
});

test('a series starts with no progress and selecting a mini-game creates its own run', () => {
  const initial = createSeriesState();
  assert.deepEqual(getSeriesProgress(initial), { completed: 0, total: 5, allCompleted: false });
  assert.equal(initial.currentActivityId, null);
  const selected = selectActivity(initial, 'di-bo');
  assert.equal(selected.currentActivityId, 'di-bo');
  assert.equal(selected.currentGame.sceneIndex, 0);
  assert.equal(selected.currentGame.stars, 0);
});

test('unknown activities cannot be opened', () => {
  assert.throws(() => selectActivity(createSeriesState(), 'missing'), /không tồn tại/i);
});

test('a mini-game is not counted until all safe rounds are complete', () => {
  let state = selectActivity(createSeriesState(), 'di-bo');
  assert.throws(() => completeActivity(state), /chưa hoàn thành/i);
  assert.equal(getSeriesProgress(state).completed, 0);
});

test('completed game badges persist in the session and returning to hub clears the run', () => {
  let state = selectActivity(createSeriesState(), 'di-bo');
  for (const scene of state.currentGame.scenes) {
    const safeChoice = scene.choices.find((choice) => choice.safe);
    state.currentGame = advanceScene(chooseOption(state.currentGame, safeChoice.id));
  }
  state = completeActivity(state);
  assert.deepEqual(state.completedActivityIds, ['di-bo']);
  assert.equal(state.currentActivityId, null);
  assert.equal(state.currentGame, null);
  assert.deepEqual(getSeriesProgress(state), { completed: 1, total: 5, allCompleted: false });
  const backAtHub = returnToHub(state);
  assert.deepEqual(backAtHub.completedActivityIds, ['di-bo']);
});

test('replaying a completed game does not duplicate its badge; completing all five closes the series', () => {
  let state = createSeriesState();
  for (const activity of ACTIVITIES) {
    state = selectActivity(state, activity.id);
    for (const scene of state.currentGame.scenes) {
      const safeChoice = scene.choices.find((choice) => choice.safe);
      state.currentGame = advanceScene(chooseOption(state.currentGame, safeChoice.id));
    }
    state = completeActivity(state);
  }
  state = selectActivity(state, ACTIVITIES[0].id);
  for (const scene of state.currentGame.scenes) {
    const safeChoice = scene.choices.find((choice) => choice.safe);
    state.currentGame = advanceScene(chooseOption(state.currentGame, safeChoice.id));
  }
  state = completeActivity(state);
  assert.equal(state.completedActivityIds.length, 5);
  assert.deepEqual(getSeriesProgress(state), { completed: 5, total: 5, allCompleted: true });
});
