"""Сжимает исходники из raw/ в готовые файлы для сайта (полное видео + превью-петля).
Запуск из папки video/:  python make_videos.py
Нужен ffmpeg в PATH. Уже готовые файлы не пересоздаются (удали их, чтобы пересоздать)."""
import subprocess, sys
from pathlib import Path

here = Path(__file__).parent
raw = here / "raw"
exts = {".mp4", ".mov", ".mkv", ".webm", ".avi"}
files = sorted(p for p in raw.glob("*") if p.suffix.lower() in exts) if raw.exists() else []
if not files:
    sys.exit("Положи исходники в video/raw/ (имя файла = ключ карточки, см. README.txt)")

def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        print(r.stderr[-500:]); return False
    return True

for src in files:
    key = src.stem
    full, prev = here / f"{key}.mp4", here / f"{key}-preview.mp4"
    if not full.exists():
        print(f"[{key}] полное видео...")
        # ограничиваем большую сторону до 1280 px (для вертикальной записи приложения это высота)
        run(["ffmpeg", "-y", "-i", str(src), "-vf", "scale='if(gt(iw,ih),min(1280,iw),-2)':'if(gt(iw,ih),-2,min(1280,ih))'",
             "-c:v", "libx264", "-crf", "26", "-preset", "slow", "-pix_fmt", "yuv420p",
             "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", str(full)])
    if key != "app-demo" and not prev.exists():
        print(f"[{key}] превью...")
        run(["ffmpeg", "-y", "-ss", "1", "-t", "3", "-i", str(src), "-vf", "scale=640:-2,fps=24", "-an",
             "-c:v", "libx264", "-crf", "30", "-preset", "slow", "-pix_fmt", "yuv420p",
             "-movflags", "+faststart", str(prev)])
print("Готово. Загрузи папку video/ на хостинг.")
