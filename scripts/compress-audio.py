"""Nén lại các file MP3 đã sinh (48 kbps → 32 kbps, mono 22 kHz).

Dùng khi muốn nhẹ bản đóng gói mà không cần tổng hợp lại bằng Piper.
Mỗi file được mã hoá ra thư mục tạm rồi mới thay file gốc.
"""

import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
AUDIO = ROOT / "assets" / "audio"
TMP = ROOT / ".tmp-audio" / "mp3"
FFMPEG = shutil.which("ffmpeg")
if not FFMPEG:
    raise SystemExit("Không tìm thấy ffmpeg trong PATH.")

TMP.mkdir(parents=True, exist_ok=True)
before = sum(p.stat().st_size for p in AUDIO.glob("*.mp3"))
count = 0
for source in sorted(AUDIO.glob("*.mp3")):
    target = TMP / source.name
    subprocess.run(
        [FFMPEG, "-y", "-loglevel", "error", "-i", str(source), "-codec:a", "libmp3lame", "-b:a", "32k", "-ar", "22050", "-ac", "1", str(target)],
        check=True,
    )
    target.replace(source)
    count += 1
after = sum(p.stat().st_size for p in AUDIO.glob("*.mp3"))
shutil.rmtree(TMP, ignore_errors=True)
print(f"files={count} before_MB={round(before / 1048576, 1)} after_MB={round(after / 1048576, 1)}")
