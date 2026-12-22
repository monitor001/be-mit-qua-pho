import test from 'node:test';
import assert from 'node:assert/strict';
import { SPEECH_LANG, createSpeechController, pickVietnameseVoice } from '../src/speech.mjs';

class FakeUtterance {
  constructor(text) { this.text = text; }
}
globalThis.SpeechSynthesisUtterance = FakeUtterance;

function fakeSynth(voices = []) {
  const spoken = [];
  let cancelled = 0;
  return {
    spoken,
    get cancelled() { return cancelled; },
    getVoices: () => voices,
    speak(utterance) { spoken.push(utterance); },
    cancel() { cancelled += 1; },
  };
}

test('prefers a vi-VN voice, then any Vietnamese voice, then none', () => {
  const voices = [
    { name: 'Microsoft David - English', lang: 'en-US' },
    { name: 'Microsoft An Online (Natural) - Vietnamese (Vietnam)', lang: 'vi-VN' },
    { name: 'Google Tiếng Việt', lang: 'vi' },
  ];
  assert.equal(pickVietnameseVoice(voices).lang, 'vi-VN');
  assert.equal(pickVietnameseVoice(voices.slice(2)).lang, 'vi');
  assert.equal(pickVietnameseVoice([{ name: 'Vietnamese Female', lang: '' }]).name, 'Vietnamese Female');
  assert.equal(pickVietnameseVoice([]), null);
});

test('reads a situation and an answer in Vietnamese with a child-friendly pace', () => {
  const synth = fakeSynth([{ name: 'An', lang: 'vi-VN' }]);
  const speech = createSpeechController({ synth: () => synth });
  assert.equal(speech.isAvailable(), true);
  assert.equal(speech.speak('Tình huống: Xe đang lùi. Gấu nên làm gì?'), 'voice');
  assert.equal(speech.speak('Nắm tay mẹ và đợi xe dừng hẳn.'), 'voice');
  assert.equal(synth.spoken.length, 2);
  for (const utterance of synth.spoken) {
    assert.equal(utterance.lang, SPEECH_LANG);
    assert.equal(utterance.voice.lang, 'vi-VN');
    assert.ok(utterance.rate <= 1 && utterance.rate >= 0.8);
    assert.ok(utterance.text.length > 5);
  }
  assert.equal(synth.cancelled, 2, 'mỗi lượt đọc mới ngắt câu đang đọc dở');
  speech.cancel();
  assert.equal(synth.cancelled, 3);
});

test('does not read anything while sound is muted', () => {
  const synth = fakeSynth([{ name: 'An', lang: 'vi-VN' }]);
  const speech = createSpeechController({ synth: () => synth, muted: () => true });
  assert.equal(speech.speak('Tình huống nguy hiểm'), false);
  assert.equal(synth.spoken.length, 0);
});

test('a browser with no speech synthesis degrades silently', () => {
  const speech = createSpeechController({ synth: () => null });
  assert.equal(speech.isAvailable(), false);
  assert.equal(speech.speak('Tình huống'), false);
});

test('pre-recorded VieNeu-TTS clips win over synthesized speech, and respect the mute switch', () => {
  const played = [];
  const synth = fakeSynth([{ name: 'An', lang: 'vi-VN' }]);
  const speech = createSpeechController({
    synth: () => synth,
    clips: { 'g1-l1-s1': './assets/audio/g1-l1-s1.mp3' },
    playClip: (src) => { played.push(src); return true; },
  });
  assert.equal(speech.hasClip('g1-l1-s1'), true);
  assert.equal(speech.speak('Văn bản dự phòng', { clipKey: 'g1-l1-s1' }), 'clip');
  assert.deepEqual(played, ['./assets/audio/g1-l1-s1.mp3']);
  assert.equal(synth.spoken.length, 0, 'a clip replaces synthesized speech');
  assert.equal(speech.speak('Không có clip', { clipKey: 'g9-l9-s9' }), 'voice');
});

test('prefers VieNeu-TTS clips, then Capacitor TextToSpeech on APK, then Web Speech API', () => {
  const played = [];
  const capCalls = [];
  let capStopped = 0;
  const capPlugin = {
    async speak(options) { capCalls.push(options); },
    async stop() { capStopped += 1; },
  };
  const synth = fakeSynth([{ name: 'An', lang: 'vi-VN' }]);
  const speech = createSpeechController({
    synth: () => synth,
    capacitorTts: () => capPlugin,
    clips: { 'g1-l1': './assets/audio/g1-l1.mp3' },
    playClip: (src) => { played.push(src); return { pause() {}, ended: false }; },
  });

  assert.equal(speech.isAvailable(), true);
  assert.equal(speech.speak('Câu có clip', { clipKey: 'g1-l1' }), 'clip');
  assert.deepEqual(played, ['./assets/audio/g1-l1.mp3']);
  assert.equal(capCalls.length, 0);

  assert.equal(speech.speak('Câu không có clip', { clipKey: 'missing-key' }), 'capacitor');
  assert.equal(capCalls.length, 1);
  assert.equal(capCalls[0].lang, SPEECH_LANG);
  assert.equal(capCalls[0].rate, 0.95);
  assert.equal(capCalls[0].pitch, 1.05);
  assert.equal(synth.spoken.length, 0);

  speech.cancel();
  assert.ok(capStopped >= 2);
});

test('queued clips play sequentially, clean up listeners, and honor cancel/mute', () => {
  const clipsPlayed = [];
  const createdElements = [];
  let isMuted = false;

  function makeClip(src) {
    const listeners = new Map();
    let paused = false;
    const el = {
      src,
      ended: false,
      get paused() { return paused; },
      pause() { paused = true; },
      addEventListener(type, fn) {
        if (!listeners.has(type)) listeners.set(type, new Set());
        listeners.get(type).add(fn);
      },
      removeEventListener(type, fn) {
        listeners.get(type)?.delete(fn);
      },
      emit(type) {
        if (type === 'ended') el.ended = true;
        for (const fn of [...(listeners.get(type) ?? [])]) fn();
      },
      listenerCount(type) {
        return listeners.get(type)?.size ?? 0;
      },
    };
    createdElements.push(el);
    return el;
  }

  const speech = createSpeechController({
    synth: () => null,
    muted: () => isMuted,
    clips: { a: 'a.mp3', b: 'b.mp3', c: 'c.mp3' },
    playClip: (src) => {
      clipsPlayed.push(src);
      return makeClip(src);
    },
  });

  // Queue a -> b -> c: only 'a' starts immediately
  assert.equal(speech.speak('A', { clipKey: 'a' }), 'clip');
  assert.equal(speech.speak('B', { clipKey: 'b', queue: true }), 'clip');
  assert.equal(speech.speak('C', { clipKey: 'c', queue: true }), 'clip');
  assert.deepEqual(clipsPlayed, ['a.mp3']);

  // Finishing 'a' starts 'b' and detaches both 'ended' and 'error' from 'a'
  createdElements[0].emit('ended');
  assert.deepEqual(clipsPlayed, ['a.mp3', 'b.mp3']);
  assert.equal(createdElements[0].listenerCount('ended'), 0);
  assert.equal(createdElements[0].listenerCount('error'), 0);

  // Cancelling stops 'b', detaches its listeners, and prevents 'c' from playing even if 'b' emits error/ended later
  speech.cancel();
  assert.equal(createdElements[1].paused, true);
  assert.equal(createdElements[1].listenerCount('ended'), 0);
  assert.equal(createdElements[1].listenerCount('error'), 0);
  createdElements[1].emit('error');
  assert.deepEqual(clipsPlayed, ['a.mp3', 'b.mp3']);

  // Muting before queued clip finishes prevents next queued clip from starting
  assert.equal(speech.speak('A2', { clipKey: 'a' }), 'clip');
  assert.equal(speech.speak('B2', { clipKey: 'b', queue: true }), 'clip');
  isMuted = true;
  createdElements[2].emit('ended');
  assert.deepEqual(clipsPlayed, ['a.mp3', 'b.mp3', 'a.mp3']);
});
