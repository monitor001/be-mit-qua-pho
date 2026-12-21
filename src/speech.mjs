// Đọc tiếng Việt cho tình huống và đáp án.
// Ưu tiên 1: file âm thanh có sẵn (tạo bằng Piper, mã nguồn mở, chạy local) theo khóa tình huống/lựa chọn.
// Ưu tiên 2: plugin Capacitor TextToSpeech trên Android APK (lang: vi-VN, rate: 0.95, pitch: 1.05).
// Ưu tiên 3: giọng nói tiếng Việt của trình duyệt (Web Speech API, vi-VN).
// Không tự gọi API AI: muốn dùng giọng khác thì tạo file rồi khai báo vào `AUDIO_CLIPS`.

import { AUDIO_CLIPS } from './audio-clips.mjs';

export const SPEECH_LANG = 'vi-VN';
export const SPEECH_RATE = 0.95;
export const SPEECH_PITCH = 1.05;

function browserSynth() {
  return typeof window === 'undefined' ? null : (window.speechSynthesis ?? null);
}

function browserCapacitorTts() {
  return typeof window === 'undefined' ? null : (window.Capacitor?.Plugins?.TextToSpeech ?? null);
}

function playClipElement(src) {
  const element = new Audio(src);
  element.play().catch(() => {});
  return element;
}

export function pickVietnameseVoice(voices = []) {
  if (!voices.length) return null;
  const exact = voices.find((voice) => (voice.lang || '').toLowerCase() === 'vi-vn');
  if (exact) return exact;
  const vietnamese = voices.find((voice) => (voice.lang || '').toLowerCase().startsWith('vi'));
  if (vietnamese) return vietnamese;
  return voices.find((voice) => /vietnam|việt/i.test(voice.name || '')) ?? null;
}

export function createSpeechController({
  synth = browserSynth,
  capacitorTts = browserCapacitorTts,
  clips = AUDIO_CLIPS,
  playClip = playClipElement,
  muted = () => false,
} = {}) {
  let voice = null;
  let currentClip = null;

  function resolveSynth() {
    return typeof synth === 'function' ? synth() : synth;
  }

  function resolveCapacitorTts() {
    return typeof capacitorTts === 'function' ? capacitorTts() : capacitorTts;
  }

  function stopClip() {
    if (!currentClip) return;
    try { currentClip.pause?.(); } catch { /* bỏ qua */ }
    currentClip = null;
  }

  function stopCapacitorTts() {
    const plugin = resolveCapacitorTts();
    if (!plugin || typeof plugin.stop !== 'function') return;
    try {
      Promise.resolve(plugin.stop()).catch(() => {});
    } catch { /* bỏ qua */ }
  }

  function stopSynth() {
    const instance = resolveSynth();
    try { instance?.cancel?.(); } catch { /* bỏ qua */ }
  }

  // Phát file ghi âm: `queue: true` thì đợi clip đang phát xong mới phát tiếp.
  function playFile(src, queue) {
    const previous = currentClip;
    const start = () => { currentClip = playClip(src); };
    if (queue && previous && !previous.ended && typeof previous.addEventListener === 'function') {
      const go = () => start();
      previous.addEventListener('ended', go, { once: true });
      previous.addEventListener('error', go, { once: true });
      return 'clip';
    }
    stopClip();
    stopCapacitorTts();
    stopSynth();
    start();
    return 'clip';
  }

  function resolveVoice() {
    const instance = resolveSynth();
    if (!instance) return null;
    if (!voice) voice = pickVietnameseVoice(instance.getVoices?.() ?? []);
    return voice;
  }

  function speak(text, { clipKey = null, queue = false } = {}) {
    if (!text) return false;
    if (muted()) return false;
    if (clipKey && clips[clipKey]) return playFile(clips[clipKey], queue);

    const plugin = resolveCapacitorTts();
    if (plugin && typeof plugin.speak === 'function') {
      if (!queue) {
        stopClip();
        stopCapacitorTts();
        stopSynth();
      }
      try {
        Promise.resolve(plugin.speak({
          text,
          lang: SPEECH_LANG,
          rate: SPEECH_RATE,
          pitch: SPEECH_PITCH,
          volume: 1.0,
          category: 'ambient',
        })).catch(() => {});
        return 'capacitor';
      } catch {
        // Rơi xuống Web Speech API nếu plugin lỗi.
      }
    }

    const instance = resolveSynth();
    if (!instance || typeof instance.speak !== 'function') return false;
    if (!queue) {
      stopClip();
      stopCapacitorTts();
      instance.cancel();
    }
    const utterance = new (globalThis.SpeechSynthesisUtterance ?? Object)(text);
    utterance.text = text;
    utterance.lang = SPEECH_LANG;
    const chosen = resolveVoice();
    if (chosen) {
      try { utterance.voice = chosen; } catch { /* trình duyệt từ chối đối tượng giọng: giữ mặc định */ }
    }
    utterance.rate = SPEECH_RATE;
    utterance.pitch = SPEECH_PITCH;
    instance.speak(utterance);
    return 'voice';
  }

  return {
    speak,
    cancel() {
      stopClip();
      stopCapacitorTts();
      stopSynth();
    },
    isAvailable() {
      const plugin = resolveCapacitorTts();
      if (plugin && typeof plugin.speak === 'function') return true;
      const instance = resolveSynth();
      return Boolean(instance && typeof instance.speak === 'function');
    },
    hasClip: (clipKey) => Boolean(clips[clipKey]),
  };
}
