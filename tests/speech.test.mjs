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

test('pre-recorded Piper clips win over synthesized speech, and respect the mute switch', () => {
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

test('prefers Piper clips, then Capacitor TextToSpeech on APK, then Web Speech API', () => {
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
