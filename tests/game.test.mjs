import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceScene, chooseOption, createGame, VERDICT } from '../src/game.mjs';

const sampleScenes = [
  { choices: [{ id: 'safe', safe: true, feedback: 'Đúng!' }, { id: 'unsafe', safe: false, feedback: 'Mình thử lại nhé.' }] },
  { choices: [{ id: 'safe-2', safe: true, feedback: 'Tốt lắm!' }] },
];

test('starts the child journey at the first scene with no stars', () => {
  const game = createGame();
  assert.equal(game.sceneIndex, 0);
  assert.equal(game.stars, 0);
  assert.equal(game.completed, false);
});

test('a wrong choice keeps the child on the same scene and gives gentle feedback', () => {
  const game = createGame(sampleScenes);
  const next = chooseOption(game, 'unsafe');
  assert.equal(next.sceneIndex, 0);
  assert.equal(next.stars, 0);
  assert.equal(next.completed, false);
  assert.equal(next.attempts, 1);
  assert.equal(next.feedbackKind, 'gentle');
  assert.match(next.feedback, /thử lại/);
});

test('a safe choice earns a star, shows the verdict and waits for the next-scene press', () => {
  const game = createGame(sampleScenes);
  const next = chooseOption(game, 'safe');
  assert.equal(next.stars, 1);
  assert.equal(next.sceneIndex, 0, 'không tự chuyển tình huống');
  assert.equal(next.verdict, 'correct');
  assert.equal(next.awaitingNext, true);
  assert.equal(next.completed, false);
  assert.equal(next.feedbackKind, 'success');
});

test('advanceScene only moves on after a correct choice', () => {
  const game = createGame(sampleScenes);
  assert.equal(advanceScene(game).sceneIndex, 0, 'chưa chọn đúng thì không đi tiếp');
  const chosen = chooseOption(game, 'safe');
  const advanced = advanceScene(chosen);
  assert.equal(advanced.sceneIndex, 1);
  assert.equal(advanced.verdict, null);
  assert.equal(advanced.awaitingNext, false);
});

test('the wrong verdict is wording a child can hear without blame', () => {
  assert.equal(VERDICT.correct, 'Đúng rồi!');
  assert.match(VERDICT.wrong, /chưa đúng/);
  assert.doesNotMatch(VERDICT.wrong, /sai rồi|hỏng|nguy hiểm/);
  const game = chooseOption(createGame(sampleScenes), 'unsafe');
  assert.equal(game.verdict, 'wrong');
  assert.equal(game.awaitingNext, false);
});

test('completing the last safe scene finishes the journey with all stars', () => {
  let game = createGame(sampleScenes);
  game = advanceScene(chooseOption(game, 'safe'));
  game = advanceScene(chooseOption(game, 'safe-2'));
  assert.equal(game.completed, true);
  assert.equal(game.stars, 2);
  assert.equal(game.sceneIndex, 2);
});

test('does not accept another choice after the journey is complete', () => {
  let game = createGame(sampleScenes);
  game = advanceScene(chooseOption(game, 'safe'));
  game = advanceScene(chooseOption(game, 'safe-2'));
  assert.throws(() => chooseOption(game, 'safe'), /đã hoàn thành/);
});

test('ships three child scenes with an accompanying adult and a safe choice each', () => {
  const game = createGame();
  assert.equal(game.scenes.length, 3);
  for (const scene of game.scenes) {
    assert.equal(scene.adultPresent, true);
    const safeChoice = scene.choices.find((choice) => choice.safe);
    assert.ok(safeChoice, `missing safe choice in ${scene.id}`);
    assert.match(safeChoice.text, /mẹ|người lớn/);
  }
});
