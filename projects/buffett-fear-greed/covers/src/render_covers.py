"""Render every *_3x4.html (1200x1600) and *_4x3.html (1600x1200) in this
directory into ../ as PNG and JPG (quality 92) using headless Chrome + ffmpeg.

Usage:
    python render_covers.py
    CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" python render_covers.py
"""
from __future__ import annotations

import os
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE.parent

DEFAULT_CHROMES = [
    os.environ.get("CHROME", ""),
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    shutil.which("google-chrome") or "",
    shutil.which("chromium") or "",
]


def find_chrome() -> str:
    for c in DEFAULT_CHROMES:
        if c and Path(c).exists():
            return c
    sys.exit("Chrome/Chromium not found. Set CHROME env var to your browser executable.")


def find_ffmpeg() -> str:
    for f in [shutil.which("ffmpeg") or "", "/opt/homebrew/bin/ffmpeg", "/usr/local/bin/ffmpeg"]:
        if f and Path(f).exists():
            return f
    sys.exit("ffmpeg not found.")


def main() -> None:
    chrome = find_chrome()
    ffmpeg = find_ffmpeg()
    htmls = sorted(p for p in HERE.iterdir() if p.name.endswith(("_3x4.html", "_4x3.html")))
    if not htmls:
        sys.exit("No *_3x4.html or *_4x3.html files found. Run make_covers.py first.")

    for html in htmls:
        w, h = (1200, 1600) if "_3x4.html" in html.name else (1600, 1200)
        stem = html.stem
        png = OUT / f"{stem}.png"
        jpg = OUT / f"{stem}.jpg"

        cmd = [
            chrome,
            "--headless=new",
            "--disable-gpu",
            "--hide-scrollbars",
            "--force-device-scale-factor=1",
            f"--window-size={w},{h}",
            "--virtual-time-budget=2500",
            f"--screenshot={png}",
            html.as_uri(),
        ]
        subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

        # Convert PNG -> high-quality JPG (q:v 2 ≈ quality 92)
        subprocess.run(
            [ffmpeg, "-y", "-v", "error", "-i", str(png), "-q:v", "2", str(jpg)],
            check=True,
        )
        print(f"rendered {png.name} ({w}x{h}) + {jpg.name}")


if __name__ == "__main__":
    main()
