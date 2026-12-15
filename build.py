#!/usr/bin/env python3
"""Build the static site for rofobea.com into dist/.

No dependencies beyond the Python standard library.
Content lives in content/ (JSON for works, bio, exhibitions; Markdown for journal posts).
Run:  python3 build.py   then open dist/index.html
"""
import html, json, re, shutil
from pathlib import Path

ROOT = Path(__file__).parent
C = ROOT / "content"
OUT = ROOT / "dist"
SITE = "Bea Roggero Fossati"
E = html.escape

all_works = json.loads((C / "works.json").read_text())
works = [w for w in all_works if not w.get("commissioned") and not w.get("project")]
commissions = [w for w in all_works if w.get("commissioned")]
projects = [w for w in all_works if w.get("project")]
about = json.loads((C / "about.json").read_text())
shows = json.loads((C / "exhibitions.json").read_text())
uva = json.loads((C / "uva.json").read_text())
takes = json.loads((C / "takes-untold.json").read_text())
planespotting = json.loads((C / "planespotting.json").read_text())


# photographers: their name links to their Instagram in every photo credit
PHOTOGRAPHERS = {"Nicola De Cecchi": "https://www.instagram.com/nicoladececchi/",
                 "Stefano Camera": "https://www.instagram.com/ste_room/",
                 "Leonardo Ventura": "https://www.instagram.com/leonardo.ventura/"}


def photo_links(h):
    for name, url in PHOTOGRAPHERS.items():
        h = re.sub(re.escape(E(name)) + r"(?![^<]*</a>)", f'<a href="{url}" rel="noopener">{E(name)}</a>', h)
    return h


# ---------- tiny markdown ----------
def inline(s):
    s = E(s, quote=False)
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"\*(.+?)\*", r"<em>\1</em>", s)
    s = re.sub(r"!\[(.*?)\]\((.+?)\)", r'<img src="\2" alt="\1" loading="lazy">', s)
    s = re.sub(r"\[(.+?)\]\((.+?)\)", r'<a href="\2">\1</a>', s)
    return s


def md(text):
    out = []
    for block in re.split(r"\n\s*\n", text.strip()):
        b = block.strip()
        if b.startswith("## "):
            out.append(f"<h2>{inline(b[3:])}</h2>")
        elif b.startswith("> "):
            out.append(f"<blockquote><p>{inline(b[2:])}</p></blockquote>")
        else:
            out.append(f"<p>{inline(' '.join(b.splitlines()))}</p>")
    return "\n".join(out)


def load_posts():
    posts = []
    for f in sorted((C / "journal").glob("*.md"), reverse=True):
        head, body = f.read_text().split("\n---\n", 1)
        meta = dict(l.split(": ", 1) for l in head.strip().splitlines())
        meta["slug"] = f.stem[11:] if re.match(r"\d{4}-\d\d-\d\d-", f.stem) else f.stem
        meta["body"] = body
        posts.append(meta)
    return posts


posts = load_posts()
MONTHS = "January February March April May June July August September October November December".split()


def nice_date(d):
    y, m, dd = d.split("-")
    return f"{int(dd)} {MONTHS[int(m) - 1]} {y}"


# ---------- page shell ----------
# chapters, numbered in order; Journal appears only once there is a post
_CH = [("works", "Works", "works/index.html"), ("commissions", "Commissions", "works/commissions.html"),
       ("projects", "Projects", "works/projects.html"), ("curatorial", "Curatorial", "curatorial.html"),
       ("about", "About", "about.html")] + ([("journal", "Journal", "journal/index.html")] if posts else []) + [
       ("contact", "Contact", "contact.html")]
NAV = [(k, str(i + 1), l, h) for i, (k, l, h) in enumerate(_CH)]
CH = {k: n for k, n, l, h in NAV}
# the two catalogues: key, chapter number, title, list, index file (inside works/)
GROUPS = [("works", "1", "Works", works, "index.html"), ("commissions", "2", "Commissions", commissions, "commissions.html"),
          ("projects", "3", "Projects", projects, "projects.html")]


YEAR = __import__("datetime").date.today().year
# version stamp so browsers fetch the new CSS/JS after every change
import hashlib
def _v(name):
    return hashlib.md5((ROOT / "assets" / name).read_bytes()).hexdigest()[:8]



BASE = "https://rofobea.com/"
OG_DEFAULT = "assets/img/perverse-all-monstrous-10.jpg"  # landscape: previews are wide


def og_tags(full, desc, image):
    """Open Graph + Twitter card tags: how a shared link looks on WhatsApp, Instagram, LinkedIn, Slack..."""
    img = BASE + image
    try:
        w, h = jpeg_size(ROOT / image)
        size = f'<meta property="og:image:width" content="{w}"><meta property="og:image:height" content="{h}">'
    except Exception:
        size = ""
    return (f'<meta property="og:type" content="website"><meta property="og:site_name" content="{E(SITE)}">'
            f'<meta property="og:title" content="{E(full)}"><meta property="og:description" content="{E(desc)}">'
            f'<meta property="og:image" content="{img}">{size}'
            f'<meta name="twitter:card" content="summary_large_image">')


def page(title, body, *, r="", active="", desc="", cls="", og=OG_DEFAULT):
    nav = "".join(
        f'<a href="{r}{href}"{" aria-current=\"page\"" if key == active else ""}><span class="no">{no}</span> <span class="l">{label}</span></a>'
        for key, no, label, href in NAV)
    full = f"{title} · {SITE}" if title else f"{SITE} · artist"
    header = "" if "home" in cls else f"""<header class="top">
  <a class="name" href="{r}index.html">Bea Roggero Fossati</a>
  <nav aria-label="Main">{nav}</nav>
</header>"""
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(full)}</title>
<meta name="description" content="{E(desc or 'Bea Roggero Fossati, artist.')}">
{og_tags(full, desc or 'Bea Roggero Fossati, artist.', og)}
<link rel="preload" href="{r}assets/fonts/cardo-400-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{r}assets/site.css?v={_v('site.css')}">
<link rel="icon" href="{r}assets/favicon.ico" sizes="any"><link rel="icon" href="{r}assets/favicon-32.png" type="image/png" sizes="32x32"><link rel="apple-touch-icon" href="{r}assets/apple-touch-icon.png">
</head>
<body class="{cls}">
<a class="skip" href="#main">Skip to content</a>
{header}
<main id="main">
{body}
</main>
<footer class="colophon"><p>Bea Roggero Fossati ©{YEAR}</p></footer>
<script src="{r}assets/site.js?v={_v('site.js')}" defer></script>
<script data-goatcounter="https://rofobea.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
</body>
</html>
"""


def jpeg_size(path):
    """Read width/height from a JPEG header (stdlib only)."""
    with open(path, "rb") as f:
        f.read(2)
        while True:
            m = f.read(2)
            if len(m) < 2:
                return 1600, 1200
            ln = int.from_bytes(f.read(2), "big")
            if m[1] in (0xC0, 0xC1, 0xC2):
                f.read(1)
                h = int.from_bytes(f.read(2), "big")
                w = int.from_bytes(f.read(2), "big")
                return w, h
            f.read(ln - 2)


def img(slug, n, alt, *, r="", sizes="(min-width: 760px) 60vw, 100vw", lazy=True, cls=""):
    base = f"{r}assets/img/{slug}-{n}"
    w, h = jpeg_size(ROOT / "assets" / "img" / f"{slug}-{n}.jpg")
    return (f'<img width="{w}" height="{h}" style="--ar:{w / h:.4f}"{" class=%s" % chr(34) + cls + chr(34) if cls else ""} src="{base}.jpg" '
            f'srcset="{base}-s.jpg {jpeg_size(ROOT / "assets" / "img" / f"{slug}-{n}-s.jpg")[0]}w, {base}.jpg {w}w" sizes="{sizes}" alt="{E(alt)}"'
            f'{" loading=\"lazy\"" if lazy else ""} decoding="async">')


def alt_of(slug, n):
    w = next((x for x in all_works if x["slug"] == slug), None)
    if not w:
        return ""
    n = int(n)
    d = w.get("alts", [])[n - 1] if n <= len(w.get("alts", [])) else ""
    base = f'{w["title"]}, {w.get("tech_short", short_medium(w["medium"]).lower())}.'
    return f"{base} {d}." if d else base


# ---------- home: a cover and a table of contents ----------
# the cover photo changes at every visit, picked among these (chosen by Bea, 15/12/2026)
HEROES = [("perverse-all-monstrous", 8), ("perverse-all-monstrous", 4), ("perverse-all-monstrous", 6),
          ("a-long-journey-through-the-night", 2), ("a-long-journey-through-the-night", 3),
          ("teach-light-to-counterfeit-the-gloom", 5), ("teach-light-to-counterfeit-the-gloom", 8),
          ("of-another-realm", 1), ("fruiting-bodies-hungry-ghosts", 2), ("fruiting-bodies-hungry-ghosts", 1)]
HERO = HEROES[0]
INTRO = ["perverse-all-monstrous-8", "of-another-realm-1", "fading-into-1", "teach-light-to-counterfeit-the-gloom-7", "the-depth-immeasurable-1"]


def catno(i, lst=None, ch="1"):
    lst = works if lst is None else lst
    return f"{ch}.{len(lst) - i:02d}"


def short_medium(m):
    import re
    return re.split(r"(?<!approx)\.\s+(?=[A-Z0-9])", m)[0].rstrip(".")


def home():
    hs, hn = HERO
    import json as _j
    heroes = []
    for a, b in HEROES:
        base = f"assets/img/{a}-{b}"
        w0, h0 = jpeg_size(ROOT / "assets" / "img" / f"{a}-{b}.jpg")
        ws = jpeg_size(ROOT / "assets" / "img" / f"{a}-{b}-s.jpg")[0]
        heroes.append({"src": f"{base}.jpg", "srcset": f"{base}-s.jpg {ws}w, {base}.jpg {w0}w", "alt": alt_of(a, b), "w": w0, "h": h0})
    hero_js = ("<script>(function(){var H=" + _j.dumps(heroes, ensure_ascii=False).replace("</", "<\\/") +
               ",h=H[Math.floor(Math.random()*H.length)],i=document.querySelector('.cover-img img');"
               "if(!i)return;i.srcset=h.srcset;i.src=h.src;i.alt=h.alt;i.width=h.w;i.height=h.h;i.style.setProperty('--ar',(h.w/h.h).toFixed(4));})();</script>")
    first, last = works[-1]["year"], works[0]["year"]
    latest = posts[0]["title"] if posts else "Notes from the studio"
    toc = [(n, l, h, "") for k, n, l, h in NAV]
    rows = "".join(f'<li><a href="{h}"><span class="no">{n}</span><span class="t">{t}</span><span class="s">{E(sub)}</span></a></li>'
                   for n, t, h, sub in toc)
    body = f"""
<div class="intro" aria-hidden="true">
  <div class="intro-imgs">{''.join(f'<img src="assets/img/{a}-s.jpg" alt="" decoding="async">' for a in INTRO)}</div>
  <p class="intro-name">Bea Roggero Fossati</p>
</div>
<section class="cover">
  <figure class="cover-img rise">{img(hs, hn, alt_of(hs, hn), sizes='100vw', lazy=False)}</figure>{hero_js}
  <div class="cover-in">
    <h1 class="title">Bea Roggero Fossati</h1>
    <div class="cover-foot">
      <section class="preface" aria-labelledby="pf"><h2 id="pf">Preface</h2><p>{E(about.get("preface", ""))}</p></section>
      <nav class="toc" aria-labelledby="tc">
        <h2 id="tc">Contents</h2>
        <ol>{rows}</ol>
      </nav>
    </div>
  </div>
</section>"""
    return page("", body, desc="Bea Roggero Fossati, artist. " + about.get("preface", ""), cls="home")


# ---------- works: the index, no pictures until you choose ----------
THEMES = ["Water", "Fungi", "Weeds and undergrowth", "Night", "Thresholds", "Cosmos", "Plastic and resin", "Time and memory"]


def tid(t):
    return t.lower().replace(" and ", "-").replace(" ", "-")


def works_index(key="works", ch="1", label="Works", lst=None):
    lst = works if lst is None else lst
    rows = []
    for i, w in enumerate(lst):
        th = " ".join(tid(t) for t in w.get("themes", []))
        rows.append(f"""<li data-themes="{th}"><a href="{w['slug']}.html" data-ghost="../assets/img/{w['slug']}-1-s.jpg">
  <span class="no">{catno(i, lst, ch)}</span><span class="t">{E(w['title'])}</span><span class="m">{E(short_medium(w['medium']))}</span><span class="y">{w['year']}</span></a></li>""")
    used = [t for t in THEMES if any(t in w.get("themes", []) for w in works)]
    themes = "".join(f'<li><a href="#{tid(t)}" data-theme="{tid(t)}">{E(t)}</a></li>' for t in used)
    body = f"""
<div class="ghost" aria-hidden="true"></div>
<article class="index">
  <header class="index-head">
    <h1><span class="no">{ch}</span> {label}</h1>
  </header>
  <ol class="works-list">{''.join(rows)}</ol>
</article>"""
    return page(label, body, r="../", active=key, desc=(f"Works by Bea Roggero Fossati, {min(w['year'] for w in lst)}–{max(w['year'] for w in lst)}: sculpture, video and installation." if key == "works" else ("Commissioned works" if key == "commissions" else "Projects") + " by Bea Roggero Fossati: " + " and ".join(w["title"] for w in lst) + "."), cls="inner works-index")


# ---------- curatorial: UVA and Takes, Untold ----------
CURATORIAL = [("uva.html", "UVA Programme", "Artist residency, Nizza Monferrato", "2022–2025", "uva-12"),
              ("takes-untold.html", "Takes, Untold", "Focus AgX 01, exhibition of Luca Baioni", "2025", "takes-untold-1"),
              ("planespotting.html", "Planespotting", "Critical text for the exhibition of Leonardo Ventura", "2025", "planespotting-1")]


def curatorial_page():
    rows = "".join(f"""<li><a href="{h}" data-ghost="assets/img/{g}-s.jpg">
  <span class="no">4.{i + 1:02d}</span><span class="t">{E(t)}</span><span class="m">{E(m)}</span><span class="y">{y}</span></a></li>"""
                   for i, (h, t, m, y, g) in enumerate(CURATORIAL))
    body = f"""
<div class="ghost" aria-hidden="true"></div>
<article class="index">
  <header class="index-head">
    <h1><span class="no">4</span> Curatorial</h1>
  </header>
  <ol class="works-list">{rows}</ol>
</article>"""
    return page("Curatorial", body, active="curatorial", desc="Curatorial projects by Bea Roggero Fossati: " + ", ".join(c[1] for c in CURATORIAL[:-1]) + " and " + CURATORIAL[-1][1] + ".", cls="inner works-index")


# ---------- work page ----------
def clip(t, n=158):
    t = " ".join(t.split())
    return t if len(t) <= n else t[:n].rsplit(" ", 1)[0].rstrip(",;:") + "…"


def work_page(i, w, lst=None, ch="1", key="works", back="index.html", back_label="All works"):
    r = "../"
    lst = works if lst is None else lst
    prev_w = lst[i - 1] if i > 0 else None
    next_w = lst[i + 1] if i + 1 < len(lst) else None
    n = len(w["images"])
    def leaf(k, lazy=True, cap=""):
        return f'<figure class="leaf">{img(w["slug"], k, alt_of(w["slug"], k), r=r, lazy=lazy, sizes="100vw")}{cap}</figure>'
    text = "".join(f"<p>{inline(p)}</p>" for p in w["text"])
    first_cap = (f'<figcaption class="first-cap" aria-hidden="true"><span class="no">{catno(i, lst, ch)}</span> {E(w["title"])}, {w["year"]}<span class="cap-medium">{E(w["medium"])}</span></figcaption>'
                 '<span class="scroll-cue" aria-hidden="true"><svg width="12" height="34" viewBox="0 0 12 34"><path d="M6 0v32M1 27l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1"/></svg></span>')
    video = ""
    if w.get("video_file"):
        pw, ph = jpeg_size(ROOT / "assets" / "img" / f'{w["slug"]}-{w.get("poster", 1)}.jpg')
        video = (f'<figure class="film"><div class="film-box">'
                 f'<video src="{r}{w["video_file"]}" poster="{r}assets/img/{w["slug"]}-{w.get("poster", 1)}.jpg" preload="none" playsinline controls '
                 f'title="{E(w["title"])}, video"></video>'
                 f'<button type="button" class="film-play" aria-label="Play the video of {E(w["title"])}"><span class="play" aria-hidden="true">'
                 f'<svg width="22" height="26" viewBox="0 0 22 26"><path d="M1 1l20 12L1 25z" fill="none" stroke="currentColor" stroke-width="1.2"/></svg><span>Play</span></span></button>'
                 f'</div></figure>')
    credit = f'<p class="credit">{photo_links(inline(w["credit"]))}</p>' if w.get("credit") else ""
    if w.get("press"):
        credit += '<p class="credit">Press: ' + ", ".join(f'<a href="{u}" rel="noopener">{E(n)}</a>' for n, u in w["press"].items()) + "</p>"
    skip = w.get("poster", 1) if w.get("video_file") else None
    rest = "".join(leaf(k) for k in range(2, n + 1) if k != skip)
    nav = '<nav class="pager" aria-label="More works">'
    if prev_w:
        nav += f'<a class="prev" href="{prev_w["slug"]}.html" aria-label="Previous work: {E(prev_w["title"])}"><svg width="44" height="12" viewBox="0 0 44 12" aria-hidden="true"><path d="M44 6H2M7 1L2 6l5 5" fill="none" stroke="currentColor" stroke-width="1"/></svg>{E(prev_w["title"])}</a>'
    else:
        nav += "<span></span>"
    if next_w:
        nav += f'<a class="next" href="{next_w["slug"]}.html" aria-label="Next work: {E(next_w["title"])}">{E(next_w["title"])}<svg width="44" height="12" viewBox="0 0 44 12" aria-hidden="true"><path d="M0 6h42M37 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1"/></svg></a>'
    else:
        nav += "<span></span>"
    nav += "</nav>"
    body = f"""
<article class="work">
  {leaf(1, lazy=False, cap=first_cap)}
  <div class="work-intro">
    <div class="work-head">
      <p class="catno">{catno(i, lst, ch)}</p>
      <h1>{E(w['title'])}</h1>
      <p class="year">{w['year']}</p>
    </div>
    <div class="work-text">
      <p class="medium">{E(w['medium'])}</p>
      {credit}
      <div class="prose">{text}</div>
    </div>
  </div>
  {video}
  <div class="leaves">{rest}</div>
  {nav}
  <p class="back"><a href="{back}">{back_label}</a></p>
</article>"""
    return page(w["title"], body, r=r, active=key, desc=clip(f"{w['title']} ({w['year']}), {w.get('tech_short') or w['medium']}. {re.sub(r'\[(.+?)\]\(.+?\)', r'\1', (w['text'] or [''])[0])}"), cls="inner work-page", og=next((f for f in (f"assets/img/{w['slug']}-{w.get('poster')}.jpg", f"assets/img/{w['slug']}-{w['images'][0]}.jpg") if (ROOT / f).exists()), OG_DEFAULT))


# ---------- about ----------
def about_page():
    st = "".join(f"<p>{E(p)}</p>" for p in about["statement"])
    edu = "".join(f"<li><span class='when'>{a}</span><span class='what'>{E(b)}<em>{E(c)}</em></span></li>" for a, b, c in about["education"])
    res = "".join(f"<li><span class='when'>{a}</span><span class='what'>{E(b)}<em>{E(c)}</em></span></li>" for a, b, c in about["residencies"])
    body = f"""
<article class="about">
  <figure class="portrait">{img('bea-portrait', 1, 'Bea Roggero Fossati, self-portrait in a mirror', sizes='(min-width: 900px) 30vw, 100vw', lazy=False)}</figure>
  <div class="about-main">
    <h1><span class="no">{CH["about"]}</span> About</h1>
    <p class="born">{E(about['born'])}</p>
    <section class="prose statement" aria-labelledby="st"><h2 id="st">Statement</h2>{st}</section>
    <section class="prose" aria-labelledby="bio"><h2 id="bio">Biography</h2><p>{E(about['bio'])}</p></section>
    <section class="cv shows" id="exhibitions" aria-labelledby="ex"><h2 id="ex">Exhibitions</h2><ol class="list">{shows_list()}</ol></section>
    <section class="cv shows" id="residencies" aria-labelledby="res"><h2 id="res">Residencies and curatorial work</h2><ol class="list">{residencies_list()}</ol></section>
    <section class="cv" aria-labelledby="edu"><h2 id="edu">Education</h2><ol>{edu}</ol></section>
  </div>
</article>"""
    return page("About", body, active="about", desc="About Bea Roggero Fossati: statement, biography, exhibitions, residencies and education.", cls="inner")


def residencies_list():
    def name(b):
        if b.startswith("UVA"):
            return '<a href="uva.html">' + E(b) + "</a>"
        if b.startswith("Focus AgX"):
            return '<a href="takes-untold.html">' + E(b) + "</a>"
        return E(b)
    return "".join(f"<li><span class='when'>{a}</span><span class='what'><b>{name(b)}</b><em>{E(c)}</em></span></li>" for a, b, c in about["residencies"])


def shows_list():
    rows, last = [], None
    for y, t, place, kind in shows:
        yr = f'<span class="when">{y}</span>' if y != last else '<span class="when" aria-hidden="true"></span>'
        last = y
        rows.append(f"<li>{yr}<span class='what'><b>{E(t)}</b><span>{E(place)}</span><em>{E(kind)}</em></span></li>")
    return "".join(rows)


def exhibitions_redirect():
    # old address: exhibitions now live inside About
    return '<!doctype html><meta charset="utf-8"><title>Exhibitions</title><link rel="canonical" href="about.html#exhibitions"><meta http-equiv="refresh" content="0; url=about.html#exhibitions"><a href="about.html#exhibitions">Exhibitions</a>'


def uva_page():
    u = uva
    def fig(n, alt, cap="", sizes="(min-width: 760px) 45vw, 100vw", lazy=True, sound=False):
        c = f"<figcaption>{E(cap)}</figcaption>" if cap else ""
        if (ROOT / "assets" / "video" / f"uva-{n}.mp4").exists():
            w, h = jpeg_size(ROOT / "assets" / "img" / f"uva-{n}.jpg")
            return (f'<figure><video width="{w}" height="{h}" style="--ar:{w / h:.4f}" src="assets/video/uva-{n}.mp4" '
                    f'poster="assets/img/uva-{n}-s.jpg" ' + 'controls playsinline preload="none"'
                    + f' aria-label="{E(alt)}"></video>{c}</figure>')
        return f'<figure>{img("uva", n, alt, sizes=sizes, lazy=lazy)}{c}</figure>'
    intro = "".join(f"<p>{E(p)}</p>" for p in u["intro"])
    place = "".join(fig(*x) for x in u["place"])
    eds = []
    for e in u["editions"]:
        meta = " · ".join(E(x) for x in (e.get("when"), e.get("curated")) if x)
        for name, url in u.get("links", {}).items():
            meta = meta.replace(E(name), f'<a href="{url}" rel="noopener">{E(name)}</a>')
        people = ""
        if e.get("artists"):
            people += f'<p class="people"><span>Artists</span> {E(e["artists"])}</p>'
        if e.get("guests"):
            people += f'<p class="people"><span>Guests</span> {E(e["guests"])}</p>'
        text = "".join(f"<p>{E(p)}</p>" for p in e.get("text", []))
        for name, url in u.get("links", {}).items():
            text = text.replace(E(name), f'<a href="{url}" rel="noopener">{E(name)}</a>')
        groups = [["", []]]
        for x in e.get("images", []):
            if isinstance(x, str):
                groups.append([x, []])
            else:
                groups[-1][1].append(x)
        figs = "".join(
            (f'<p class="uva-part">{E(lab)}</p>' if lab else '')
            + f'<div class="uva-figs">{"".join(fig(*x[:3], sound=x[3:] == ["sound"]) for x in xs)}</div>'
            for lab, xs in groups if xs)
        eds.append(f'''<section class="edition" aria-labelledby="e{e['year']}">
  <h2 id="e{e['year']}"><span class="when">{e['year']}</span> {E(e['title'])}</h2>
  {f'<p class="meta">{meta}</p>' if meta else ''}
  <div class="prose">{text}</div>{people}
  {figs}
  {f'<p class="photo-credit">Photos: {photo_links(E(e["photos"]))}</p>' if e.get("photos") else ''}
</section>''')
    hero_n, hero_alt = u["hero"]
    body = f'''
<article class="uva">
  <h1>{E(u['title'])}</h1>
  <nav class="uva-index" aria-label="Editions">{''.join(f'<a href="#e{e["year"]}">{E(e["year"])}</a>' for e in u["editions"])}</nav>
  <figure class="uva-hero">{img("uva", hero_n, hero_alt, sizes="100vw", lazy=False)}</figure>
  <div class="prose uva-intro">{intro}</div>
  {f'<div class="uva-figs">{place}</div>' if place else ''}
  {''.join(eds)}
  <p class="uva-links"><a href="{u['instagram']}" rel="noopener">UVA on Instagram</a></p>
</article>'''
    return page("UVA Programme", body, active="curatorial", desc="UVA Programme, a contemporary art residency in a farmhouse in Nizza Monferrato, Piedmont, founded by Bea Roggero Fossati in 2022.", cls="inner", og=f"assets/img/uva-{hero_n}.jpg")


def takes_page(t=takes):
    def link(h):
        for name, url in t.get("links", {}).items():
            h = h.replace(E(name), f'<a href="{url}" rel="noopener">{E(name)}</a>', 1)
        return h
    text = link("".join(f"<p>{E(p)}</p>" for p in t["text"]))
    figs = "".join(f'<figure>{img(t["slug"], n, alt, sizes="(min-width: 760px) 45vw, 100vw")}' + (f"<figcaption>{E(cap)}</figcaption>" if cap else "") + "</figure>"
                   for n, alt, cap in t["images"][1:])
    n0, alt0, cap0 = t["images"][0]
    es = t.get("essay")
    essay = (f'<section class="prose uva-essay">' + "".join(f"<p>{E(p)}</p>" for p in es["text"]) + f'<p class="meta">Text by {E(es["by"])}</p></section>') if es else ""
    press = ('<p class="meta">Press: ' + ", ".join(f'<a href="{u}" rel="noopener">{E(n)}</a>' for n, u in t["press"].items()) + "</p>") if t.get("press") else ""
    body = f'''
<article class="uva">
  <h1>{E(t['title'])}</h1>
  <p class="meta">{E(t['year'])} · {E(t['subtitle'])}</p>
  <figure class="uva-hero">{img(t["slug"], n0, alt0, sizes="100vw", lazy=False)}{f"<figcaption>{E(cap0)}</figcaption>" if cap0 else ""}</figure>
  <p class="meta">{link(E(t['meta']))}</p>
  <div class="prose uva-intro">{text}</div>
  {essay if t.get("essay_first") else ""}
  <div class="uva-figs">{figs}</div>
  {"" if t.get("essay_first") else essay}
  {f'<p class="meta uva-credit">{photo_links(E(t["credit"]))}</p>' if t.get("credit") else ""}
  {press}
</article>'''
    return page(t["title"], body, active="curatorial", desc=f"{t['title']}, {t['subtitle']}. " + t["text"][0][:110], cls="inner", og=f"assets/img/{t['slug']}-{n0}.jpg")


def journal_index():
    items = []
    for p in posts:
        items.append(f"""<li><a href="{p['slug']}.html">
  <figure>{img(p['cover'].rsplit('-', 1)[0], p['cover'].rsplit('-', 1)[1], post_alt(p, p['cover'].rsplit('-', 1)[1]), r='../', sizes='(min-width: 760px) 30vw, 100vw')}</figure>
  <span class="d">{nice_date(p['date'])}</span><span class="lt">{E(p['title'])}</span><span class="ex">{E(p['excerpt'])}</span></a></li>""")
    body = f"""
<article class="journal">
  <h1><span class="no">{CH.get("journal", "")}</span> Journal</h1>
  <ol class="posts">{''.join(items)}</ol>
</article>"""
    return page("Journal", body, r="../", active="journal", desc="Journal of Bea Roggero Fossati: notes, places and work in progress.", cls="inner")


def post_alt(p, n):
    a = [x.strip() for x in p.get("alts", "").split("|")]
    return a[int(n) - 1] if int(n) <= len(a) else ""


def post_page(p):
    slug, n = p["cover"].rsplit("-", 1)
    figs = "".join(f'<figure>{img(slug, k, post_alt(p, k), r="../", sizes="(min-width: 760px) 30vw, 100vw")}</figure>' for k in p.get("images", "").split())
    body = f"""
<article class="post">
  <p class="d"><a href="index.html">Journal</a> · {nice_date(p['date'])}</p>
  <h1>{E(p['title'])}</h1>
  <figure class="post-cover">{img(slug, n, post_alt(p, n) or alt_of(slug, n), r='../', sizes='(min-width: 900px) 60vw, 100vw', lazy=False)}</figure>
  <div class="prose">{md(p['body'])}</div>
  {f'<div class="uva-figs">{figs}</div>' if figs else ''}
</article>"""
    return page(p["title"], body, r="../", active="journal", desc=p["excerpt"], cls="inner", og=f"assets/img/{p['cover']}.jpg")


def contact_page():
    key = about.get("web3forms_key", "")
    body = f"""
<article class="contact-page">
  <h1><span class="no">{CH["contact"]}</span> Contact</h1>
  <form class="contact-form" action="https://api.web3forms.com/submit" method="POST" data-mail="{about['email']}">
    <input type="hidden" name="access_key" value="{key}">
    <input type="hidden" name="subject" value="New message from rofobea.com">
    <input type="hidden" name="from_name" value="rofobea.com">
    <input type="hidden" name="redirect" value="https://rofobea.com/contact.html#sent">
    <input type="checkbox" name="botcheck" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
    <label><span>Name</span><input type="text" name="name" autocomplete="name" required></label>
    <label><span>Email</span><input type="email" name="email" autocomplete="email" required></label>
    <label><span>Message</span><textarea name="message" rows="6" required></textarea></label>
    <button type="submit"><span class="lbl">Send</span><span class="arr" aria-hidden="true">→</span></button>
    <p class="form-status" role="status" aria-live="polite"></p>
  </form>
  <div class="contact-more">
    <p>Or write to me at<br><a class="mail" href="mailto:{about['email']}">{E(about['email'])}</a></p>
    <p>Follow my work<br><a href="{about['instagram']}" rel="noopener">on Instagram</a></p>
  </div>
</article>"""
    return page("Contact", body, active="contact", desc="Contact Bea Roggero Fossati: write a message, send an email or follow her work on Instagram.", cls="inner")


def notfound():
    return page("Not found", '<article class="nf"><h1>This page is folded away.</h1><p><a href="/works/index.html">Back to the works</a></p></article>', cls="inner")


def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    (OUT / "works").mkdir(parents=True)
    (OUT / "journal").mkdir()
    shutil.copytree(ROOT / "assets", OUT / "assets")
    (OUT / "index.html").write_text(home())
    for key, ch, label, lst, idx in GROUPS:
        for i, w in enumerate(lst):
            (OUT / "works" / f"{w['slug']}.html").write_text(
                work_page(i, w, lst, ch, key, idx, {"works": "All works", "commissions": "All commissions", "projects": "All projects"}[key]))
        (OUT / "works" / idx).write_text(works_index(key, ch, label, lst))
    (OUT / "about.html").write_text(about_page())
    (OUT / "exhibitions.html").write_text(exhibitions_redirect())
    (OUT / "curatorial.html").write_text(curatorial_page())
    (OUT / "uva.html").write_text(uva_page())
    (OUT / "takes-untold.html").write_text(takes_page())
    (OUT / "planespotting.html").write_text(takes_page(planespotting))
    (OUT / "contact.html").write_text(contact_page())
    if posts:
        (OUT / "journal" / "index.html").write_text(journal_index())
    for p in posts:
        (OUT / "journal" / f"{p['slug']}.html").write_text(post_page(p))
    (OUT / "404.html").write_text(notfound())
    # pages that changed address
    for old, new in {"works/the-freaks.html": "set-for-studionotte.html"}.items():
        (OUT / old).write_text(f'<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url={new}"><link rel="canonical" href="{new}"><a href="{new}">{new}</a>')
    (OUT / "CNAME").write_text("rofobea.com\n")
    print(f"built {len(works)} works, {len(posts)} posts -> {OUT}")


if __name__ == "__main__":
    main()
