"""Mette tutto in un solo file da aprire sul telefono. Uso: python3 unisci.py
anteprima.html ha i disegni; anteprima-foto.html nasce solo se in foto/ ci sono immagini, e non va mai in git."""
import base64, re
from pathlib import Path
Q = Path(__file__).parent
b64 = lambda f: base64.b64encode((Q / f).read_bytes()).decode()
css = (Q / "stile.css").read_text().replace("url(brygada.woff2)", f"url(data:font/woff2;base64,{b64('brygada.woff2')})")
h = re.sub(r"<!--.*?-->\n?", "", (Q / "index.html").read_text(), flags=re.S)
h = re.sub(r'<link rel="preload"[^>]*>\n', "", h)
h = h.replace('<link rel="stylesheet" href="stile.css">', f"<style>{css}</style>")
h = re.sub(r'<script src="(\w+\.js)"></script>', lambda m: f"<script>{(Q / m[1]).read_text()}</script>", h)
(Q / "anteprima.html").write_text(h)
print("anteprima.html", len(h) // 1024, "KB")

messe = []
def metti(m):
    f = next((p for p in sorted((Q / "foto").glob(m[1] + ".*")) if p.suffix in (".jpg", ".webp", ".png")), None)
    if not f: return m[0]
    messe.append(f.name)
    return f'{m[0]}<img src="data:image/{f.suffix[1:].replace("jpg", "jpeg")};base64,{b64("foto/" + f.name)}" alt="">'
con_foto = re.sub(r'<figure data-foto="(\w+)"[^>]*>', metti, h)
if messe:
    (Q / "anteprima-foto.html").write_text(con_foto)
    print("anteprima-foto.html", len(con_foto) // 1024, "KB,", ", ".join(messe))
