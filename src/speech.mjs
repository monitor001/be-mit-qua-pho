// Đọc tiếng Việt cho tình huống và đáp án.
// Ưu tiên 1: file âm thanh có sẵn (tạo bằng VieNeu-TTS, chạy local) theo khóa tình huống/lựa chọn.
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
  let playbackToken = 0;
  let clipQueue = [];
  let detachClipListeners = null;

  function resolveSynth() {
    return typeof synth === 'function' ? synth() : synth;
  }

  function resolveCapacitorTts() {
    return typeof capacitorTts === 'function' ? capacitorTts() : capacitorTts;
  }

  function clearClipListeners() {
    if (typeof detachClipListeners === 'function') {
      detachClipListeners();
      detachClipListeners = null;
    }
  }

  function stopClip() {
    clearClipListeners();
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

  function startClip(src, token) {
    if (token !== playbackToken || muted()) {
      currentClip = null;
      clipQueue.length = 0;
      return;
    }
    clearClipListeners();
    const clip = playClip(src);
    currentClip = clip;
    if (clip && typeof clip.addEventListener === 'function') {
      const onFinish = () => {
        clearClipListeners();
        if (currentClip === clip) currentClip = null;
        if (token !== playbackToken) return;
        if (muted()) {
          clipQueue.length = 0;
          return;
        }
        while (clipQueue.length > 0) {
          const next = clipQueue.shift();
          if (next.token === playbackToken) {
            startClip(next.src, next.token);
            break;
          }
        }
      };
      clip.addEventListener('ended', onFinish);
      clip.addEventListener('error', onFinish);
      detachClipListeners = () => {
        if (typeof clip.removeEventListener === 'function') {
          clip.removeEventListener('ended', onFinish);
          clip.removeEventListener('error', onFinish);
        }
      };
    }
  }

  // Phát file ghi âm: `queue: true` thì đợi clip đang phát xong mới phát tiếp.
  function playFile(src, queue) {
    if (queue && currentClip && !currentClip.ended && typeof currentClip.addEventListener === 'function') {
      clipQueue.push({ src, token: playbackToken });
      return 'clip';
    }
    playbackToken += 1;
    clipQueue.length = 0;
    stopClip();
    stopCapacitorTts();
    stopSynth();
    startClip(src, playbackToken);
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

    playbackToken += 1;
    clipQueue.length = 0;
    stopClip();

    const plugin = resolveCapacitorTts();
    if (plugin && typeof plugin.speak === 'function') {
      if (!queue) {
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
      playbackToken += 1;
      clipQueue.length = 0;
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
