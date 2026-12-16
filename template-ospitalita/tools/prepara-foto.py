#!/usr/bin/env python3
"""Prepara le foto del cliente per il sito.

    python3 tools/prepara-foto.py ~/Desktop/foto-cliente

Per ogni foto crea in photos/ due versioni:
  nome.jpg       lato lungo 1800 px (per schermi grandi)
  nome-800.jpg   lato lungo 800 px (per telefoni)
Raddrizza le foto ruotate dal telefono e toglie i metadati (posizione GPS compresa).
Serve Pillow:  pip install pillow
"""
import sys
from pathlib import Path
from PIL import Image, ImageOps

OUT = Path(__file__).resolve().parent.parent / "photos"
SIZES = [("", 1800), ("-800", 800)]


def main(src):
    src = Path(src)
    files = sorted(p for p in src.iterdir() if p.suffix.lower() in (".jpg", ".jpeg", ".png"))
    if not files:
        sys.exit(f"Nessuna foto .jpg/.png in {src}")
    OUT.mkdir(exist_ok=True)
    for f in files:
        im = ImageOps.exif_transpose(Image.open(f)).convert("RGB")
        stem = f.stem.lower().replace(" ", "-")
        for suffix, side in SIZES:
            w, h = im.size
            k = min(1, side / max(w, h))
            out = im.resize((round(w * k), round(h * k)), Image.LANCZOS) if k < 1 else im
            out.save(OUT / f"{stem}{suffix}.jpg", "JPEG", quality=82, optimize=True, progressive=True)
        print("ok", stem)
    print(f"\n{len(files)} foto in {OUT}. Nel JSON scrivi il nome, es. \"{files[0].stem.lower().replace(' ', '-')}.jpg\"")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
