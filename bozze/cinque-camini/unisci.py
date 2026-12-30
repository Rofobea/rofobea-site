"""Mette tutto in un solo file, anteprima.html, da aprire sul telefono. Uso: python3 unisci.py"""
import base64, re
from pathlib import Path
Q = Path(__file__).parent
b64 = lambda f: base64.b64encode((Q / f).read_bytes()).decode()
css = (Q / "stile.css").read_text().replace("url(brygada.woff2)", f"url(data:font/woff2;base64,{b64('brygada.woff2')})")
h = re.sub(r"<!--.*?-->\n?", "", (Q / "index.html").read_text(), flags=re.S)
h = re.sub(r'<link rel="preload"[^>]*>\n', "", h)
h = h.replace('<link rel="stylesheet" href="stile.css">', f"<style>{css}</style>")
h = re.sub(r'<script src="(\w+\.js)"></script>', lambda m: f"<script>{(Q / m[1]).read_text()}</script>", h)
h = re.sub(r'src="(foto/[^"]+\.(jpe?g|webp|png))"', lambda m: f'src="data:image/{"jpeg" if m[2].startswith("jp") else m[2]};base64,{b64(m[1])}"', h)
(Q / "anteprima.html").write_text(h)
print("anteprima.html", len(h) // 1024, "KB")
