"""Regenerate broken mojibake MP3 clips in Be Gau ATGT using VieNeu-TTS-Rust HTTP API."""
import argparse
import io
import json
import pathlib
import re
import struct
import subprocess
import sys
import time
import urllib.error
import urllib.request
import wave

import lameenc

ROOT = pathlib.Path(r"G:\APP Be Mit Qua Pho")
VIENEU_DIR = pathlib.Path(r"G:\AI-Stack\TTS\VieNeu-TTS-Rust")
VIENEU_EXE = VIENEU_DIR / "vieneu.exe"
TEXTS_PATH = ROOT / "scripts" / "tts-texts.json"
CLIPS_JS_PATH = ROOT / "src" / "audio-clips.mjs"

BR_V2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0]
BR_V1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0]
SR_MAP = {3: [44100, 48000, 32000, 0], 2: [22050, 24000, 16000, 0], 0: [11025, 12000, 8000, 0]}


def exact_mp3_dur(path: pathlib.Path) -> float:
    b = path.read_bytes()
    n = len(b)
    i = 0
    if n > 10 and b[:3] == b"ID3":
        i = 10 + (((b[6] & 0x7F) << 21) | ((b[7] & 0x7F) << 14) | ((b[8] & 0x7F) << 7) | (b[9] & 0x7F))
    total_sec = 0.0
    while i < n - 4:
        if b[i] == 0xFF and (b[i + 1] & 0xE0) == 0xE0:
            ver = (b[i + 1] >> 3) & 3
            layer = (b[i + 1] >> 1) & 3
            br_i = (b[i + 2] >> 4) & 0xF
            sr_i = (b[i + 2] >> 2) & 3
            pad = (b[i + 2] >> 1) & 1
            if ver in SR_MAP and layer == 1 and br_i not in (0, 15) and sr_i != 3:
                sr = SR_MAP[ver][sr_i]
                br = (BR_V1 if ver == 3 else BR_V2)[br_i] * 1000
                spf = 1152 if ver == 3 else 576
                flen = int((spf / 8 * br) / sr) + pad
                if flen >= 4 and i + flen <= n:
                    total_sec += spf / sr
                    i += flen
                    continue
        i += 1
    return total_sec


def normalize_for_tts(text: str) -> str:
    s = text.strip()
    s = re.sub(r"\bATGT\b", "an toàn giao thông", s)
    s = s.replace(" / ", " hoặc ").replace("/", " hoặc ")
    s = s.replace("—", ", ").replace("–", " đến ")
    s = re.sub(r"\s+", " ", s)
    if s and s[-1] not in ".!?":
        s += "."
    return s


def wav_bytes_to_mp3(wav_bytes: bytes, target_bitrate: int = 64) -> bytes:
    with wave.open(io.BytesIO(wav_bytes), "rb") as wf:
        ch = wf.getnchannels()
        sw = wf.getsampwidth()
        sr = wf.getframerate()
        raw = wf.readframes(wf.getnframes())
    if sw != 2:
        raise ValueError(f"Unsupported sample width: {sw}")
    # Convert to mono if needed
    samples = struct.unpack(f"<{len(raw)//2}h", raw)
    if ch == 2:
        samples = [(samples[i] + samples[i + 1]) // 2 for i in range(0, len(samples) - 1, 2)]
    # Downsample 48kHz -> 24kHz by 2-tap averaging to match existing 24kHz ATGT clips
    if sr == 48000:
        samples = [(samples[i] + samples[i + 1]) // 2 for i in range(0, len(samples) - 1, 2)]
        sr = 24000
    pcm = struct.pack(f"<{len(samples)}h", *samples)
    enc = lameenc.Encoder()
    enc.set_bit_rate(target_bitrate)
    enc.set_in_sample_rate(sr)
    enc.set_channels(1)
    enc.set_quality(2)
    return bytes(enc.encode(pcm) + enc.flush())


def wait_server(port: int, timeout: float = 90.0) -> None:
    url = f"http://127.0.0.1:{port}/health"
    t0 = time.time()
    while time.time() - t0 < timeout:
        try:
            with urllib.request.urlopen(url, timeout=2) as r:
                if r.status == 200:
                    return
        except Exception:
            time.sleep(0.5)
    raise RuntimeError(f"VieNeu server did not become healthy on port {port} within {timeout}s")


def synthesize(port: int, text: str, voice: str) -> bytes:
    payload = json.dumps(
        {
            "model": "vieneu",
            "voice": voice,
            "input": text,
            "response_format": "wav",
        },
        ensure_ascii=False,
    ).encode("utf-8")
    req = urllib.request.Request(
        f"http://127.0.0.1:{port}/v1/audio/speech",
        data=payload,
        headers={"Content-Type": "application/json; charset=utf-8"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=120) as resp:
        return resp.read()


def find_broken_clips():
    texts = json.loads(TEXTS_PATH.read_text(encoding="utf-8"))
    text_by_key = {t["key"]: t["text"] for t in texts}
    clips_js = CLIPS_JS_PATH.read_text(encoding="utf-8")
    clip_map = dict(re.findall(r"['\"]([^'\"]+)['\"]\s*:\s*['\"]([^'\"]+)['\"]", clips_js))

    broken = []
    for k, rel in clip_map.items():
        txt = text_by_key.get(k, "")
        if not re.search(r"Gấu", txt, re.I):
            continue
        p = ROOT / rel.lstrip("./")
        dur = exact_mp3_dur(p) if p.exists() else 0.0
        w = len(txt.split())
        wps = w / dur if dur > 0 else 0.0
        if wps < 3.0:
            broken.append((k, p, txt, wps, dur))
    return broken


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--voice", default="ngoc_huyen")
    ap.add_argument("--port", type=int, default=18765)
    ap.add_argument("--limit", type=int, default=0)
    args = ap.parse_args()

    broken = find_broken_clips()
    print(f"Found {len(broken)} broken mojibake clips to regenerate.", flush=True)
    if not broken:
        return
    if args.limit > 0:
        broken = broken[: args.limit]
        print(f"Limiting to first {len(broken)} clips for test.", flush=True)

    proc = subprocess.Popen(
        [str(VIENEU_EXE), "serve", "--host", "127.0.0.1", "--port", str(args.port)],
        cwd=str(VIENEU_DIR),
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
    )
    try:
        wait_server(args.port)
        print(f"VieNeu-TTS-Rust server ready on port {args.port} (voice={args.voice})", flush=True)
        t_start = time.time()
        for idx, (key, mp3_path, raw_text, old_wps, old_dur) in enumerate(broken, 1):
            tts_text = normalize_for_tts(raw_text)
            t0 = time.time()
            wav_data = synthesize(args.port, tts_text, args.voice)
            mp3_data = wav_bytes_to_mp3(wav_data, target_bitrate=64)
            mp3_path.write_bytes(mp3_data)
            new_dur = exact_mp3_dur(mp3_path)
            dt = time.time() - t0
            if idx <= 3 or idx % 20 == 0 or idx == len(broken):
                elapsed = time.time() - t_start
                eta = (elapsed / idx) * (len(broken) - idx)
                print(
                    f"[{idx:3d}/{len(broken)}] {key:26s} | old={old_dur:5.2f}s -> new={new_dur:5.2f}s | {dt:.2f}s/clip | ETA {eta/60:.1f}m",
                    flush=True,
                )
        print(f"ALL DONE: regenerated {len(broken)} clips in {(time.time()-t_start)/60:.1f} min.", flush=True)
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except Exception:
            proc.kill()


if __name__ == "__main__":
    main()
