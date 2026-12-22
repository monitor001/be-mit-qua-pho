// Âm thanh tự tổng hợp bằng Web Audio, chạy hoàn toàn trong trình duyệt.
// Không tải tệp âm thanh, không gọi mạng, không thu dữ liệu.

export const AUDIO_KINDS = ['situation', 'success', 'warning', 'complete'];

const TONE_SEQUENCES = {
  // Mở đầu một tình huống: hai nốt nhẹ, gợi chú ý.
  situation: [
    { freq: 523.25, dur: 0.16, type: 'sine', gain: 0.14, delay: 0 },
    { freq: 659.25, dur: 0.2, type: 'sine', gain: 0.12, delay: 0.12 },
  ],
  // Chọn đúng: hợp âm ngắn đi lên.
  success: [
    { freq: 523.25, dur: 0.14, type: 'sine', gain: 0.16, delay: 0 },
    { freq: 659.25, dur: 0.14, type: 'sine', gain: 0.15, delay: 0.1 },
    { freq: 783.99, dur: 0.22, type: 'sine', gain: 0.14, delay: 0.2 },
  ],
  // Chọn chưa an toàn: tiếng nhắc dịu, không phải còi báo lỗi.
  warning: [
    { freq: 392.0, dur: 0.18, type: 'triangle', gain: 0.1, delay: 0 },
    { freq: 349.23, dur: 0.22, type: 'triangle', gain: 0.09, delay: 0.12 },
  ],
  // Hoàn thành bài: năm nốt đi lên.
  complete: [
    { freq: 523.25, dur: 0.13, type: 'sine', gain: 0.14, delay: 0 },
    { freq: 587.33, dur: 0.13, type: 'sine', gain: 0.14, delay: 0.11 },
    { freq: 659.25, dur: 0.13, type: 'sine', gain: 0.14, delay: 0.22 },
    { freq: 783.99, dur: 0.13, type: 'sine', gain: 0.14, delay: 0.33 },
    { freq: 880.0, dur: 0.3, type: 'sine', gain: 0.13, delay: 0.44 },
  ],
};

function defaultContextFactory() {
  const Ctor = typeof window === 'undefined' ? null : (window.AudioContext || window.webkitAudioContext);
  if (!Ctor) return null;
  return new Ctor();
}

export function getCueDurationMs(kind) {
  const sequence = TONE_SEQUENCES[kind];
  if (!sequence?.length) return 0;
  const maxSec = Math.max(...sequence.map((tone) => (tone.delay ?? 0) + tone.dur));
  return Math.ceil(maxSec * 1000) + 30;
}

function scheduleTone(ctx, tone, startTime, activeNodes) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = tone.type;
  osc.frequency.value = tone.freq;
  const start = startTime + (tone.delay ?? 0);
  const end = start + tone.dur;
  gain.gain.setValueAtTime(tone.gain, start);
  gain.gain.linearRampToValueAtTime(0.0001, end);
  osc.connect(gain);
  gain.connect(ctx.destination);
  const entry = { osc, gain };
  activeNodes.add(entry);
  osc.onended = () => {
    activeNodes.delete(entry);
    try { osc.disconnect?.(); } catch { /* bỏ qua */ }
    try { gain.disconnect?.(); } catch { /* bỏ qua */ }
  };
  osc.start(start);
  osc.stop(end + 0.02);
}

export function createAudioController({ createContext = defaultContextFactory } = {}) {
  let muted = false;
  let context = null;
  let unavailable = false;
  const activeNodes = new Set();

  function stop() {
    for (const entry of activeNodes) {
      try { entry.osc.stop?.(0); } catch { /* bỏ qua */ }
      try { entry.osc.disconnect?.(); } catch { /* bỏ qua */ }
      try { entry.gain.disconnect?.(); } catch { /* bỏ qua */ }
    }
    activeNodes.clear();
  }

  function resolveContext() {
    if (unavailable) return null;
    if (context) return context;
    try {
      context = createContext() || null;
    } catch {
      unavailable = true;
      context = null;
    }
    if (!context) unavailable = true;
    return context;
  }

  function play(kind) {
    if (muted) return false;
    const sequence = TONE_SEQUENCES[kind];
    if (!sequence) return false;
    const ctx = resolveContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      try { ctx.resume(); } catch { /* trình duyệt chờ thao tác người dùng */ }
    }
    const startTime = typeof ctx.currentTime === 'number' ? ctx.currentTime : 0;
    for (const tone of sequence) scheduleTone(ctx, tone, startTime, activeNodes);
    return true;
  }

  return {
    play,
    stop,
    isMuted: () => muted,
    setMuted(value) {
      muted = Boolean(value);
      if (muted) stop();
      return muted;
    },
    toggle() {
      muted = !muted;
      if (muted) stop();
      return muted;
    },
    getContext: () => context,
  };
}
