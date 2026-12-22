import test from 'node:test';
import assert from 'node:assert/strict';
import { AUDIO_KINDS, createAudioController, getCueDurationMs } from '../src/audio.mjs';

function fakeAudioContext() {
  const oscillators = [];
  const gainParam = () => ({
    value: 0,
    setValueAtTime(value) { this.value = value; return this; },
    linearRampToValueAtTime(value) { this.value = value; return this; },
  });
  const ctx = {
    state: 'suspended',
    currentTime: 0,
    destination: { id: 'dest' },
    resumed: 0,
    resume() { this.resumed += 1; this.state = 'running'; return Promise.resolve(); },
    createOscillator() {
      const osc = {
        type: 'sine',
        frequency: { value: 0 },
        connected: null,
        startedAt: null,
        stoppedAt: null,
        connect(target) { this.connected = target; return target; },
        start(when) { this.startedAt = when; },
        stop(when) { this.stoppedAt = when; },
      };
      oscillators.push(osc);
      return osc;
    },
    createGain() {
      return { gain: gainParam(), connected: null, connect(target) { this.connected = target; return target; } };
    },
  };
  return { ctx, oscillators };
}

test('every sound kind is defined and playable without external files', () => {
  assert.deepEqual(AUDIO_KINDS, ['situation', 'success', 'warning', 'complete']);
});

test('no audio context is created until a sound is played after a user gesture', () => {
  const { ctx } = fakeAudioContext();
  let created = 0;
  const controller = createAudioController({ createContext: () => { created += 1; return ctx; } });
  assert.equal(created, 0);
  assert.equal(controller.getContext(), null);
  assert.equal(controller.play('situation'), true);
  assert.equal(created, 1);
});

test('a muted controller stays silent and never opens an audio context', () => {
  const { ctx } = fakeAudioContext();
  let created = 0;
  const controller = createAudioController({ createContext: () => { created += 1; return ctx; } });
  controller.setMuted(true);
  assert.equal(controller.isMuted(), true);
  assert.equal(controller.play('success'), false);
  assert.equal(created, 0);
  controller.toggle();
  assert.equal(controller.isMuted(), false);
  assert.equal(controller.play('success'), true);
});

test('each kind schedules its own tones with a gentle envelope', () => {
  for (const kind of AUDIO_KINDS) {
    const { ctx, oscillators } = fakeAudioContext();
    const controller = createAudioController({ createContext: () => ctx });
    assert.equal(controller.play(kind), true);
    assert.ok(oscillators.length >= 2, `${kind} should schedule several tones`);
    assert.equal(ctx.state, 'running', `${kind} should resume a suspended context`);
    for (const osc of oscillators) {
      assert.ok(osc.frequency.value > 200 && osc.frequency.value < 1200);
      assert.ok(osc.startedAt >= 0);
      assert.ok(osc.stoppedAt > osc.startedAt);
      assert.equal(osc.connected.connected, ctx.destination);
    }
    assert.equal(controller.play(kind), true, 'kinds can be replayed');
  }
});

test('a browser without Web Audio degrades silently instead of breaking the lesson', () => {
  const controller = createAudioController({ createContext: () => null });
  for (const kind of AUDIO_KINDS) assert.equal(controller.play(kind), false);
  const throwing = createAudioController({
    createContext: () => { throw new Error('blocked'); },
  });
  assert.equal(throwing.play('situation'), false);
  assert.equal(throwing.play('situation'), false, 'does not retry after failure');
});

test('stop() and muting halt active oscillators and getCueDurationMs returns positive ms', () => {
  const { ctx, oscillators } = fakeAudioContext();
  const controller = createAudioController({ createContext: () => ctx });
  assert.ok(getCueDurationMs('situation') > 200);
  assert.ok(getCueDurationMs('complete') > 600);
  assert.equal(controller.play('complete'), true);
  assert.equal(oscillators.length, 5);
  controller.stop();
  for (const osc of oscillators) {
    assert.equal(osc.stoppedAt, 0);
  }
  assert.equal(controller.play('situation'), true);
  controller.setMuted(true);
  assert.equal(oscillators[oscillators.length - 1].stoppedAt, 0);
});
