#!/usr/bin/env python3
"""Generatore di siti statici per B&B e cantine (italiano + inglese).

Solo libreria standard di Python. Tutto il contenuto sta in un file JSON,
le foto nella cartella photos/.

    python3 build.py content/demo-bnb.json --out dist/bnb
    python3 build.py content/demo-cantina.json --out dist/cantina --serve

Il campo "variant" del JSON ("bnb" o "cantina") sceglie struttura e tema.
Ogni testo visibile è un dizionario {"it": "...", "en": "..."}.
Dove nel JSON trovi [[tra doppie parentesi]] o la parola "Esempio" c'è
qualcosa da sostituire: il build li elenca alla fine.
"""
import argparse, hashlib, html, json, re, shutil, struct, sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).parent
E = html.escape

# ---------------------------------------------------------------- struttura
# (chiave, slug per lingua, etichetta menu per lingua | None = non nel menu)
PAGESETS = {
    "bnb": [
        ("home", {"it": "", "en": ""}, None),
        ("rooms", {"it": "camere", "en": "rooms"}, {"it": "Camere", "en": "Rooms"}),
        ("services", {"it": "colazione-e-servizi", "en": "breakfast-and-services"},
         {"it": "Colazione e servizi", "en": "Breakfast & services"}),
        ("around", {"it": "dintorni", "en": "around"}, {"it": "Dintorni", "en": "Around here"}),
        ("contact", {"it": "contatti", "en": "contact"}, {"it": "Contatti", "en": "Contact"}),
        ("privacy", {"it": "privacy", "en": "privacy"}, None),
    ],
    "cantina": [
        ("home", {"it": "", "en": ""}, None),
        ("wines", {"it": "vini", "en": "wines"}, {"it": "Vini", "en": "Wines"}),
        ("winery", {"it": "la-cantina", "en": "the-winery"}, {"it": "La cantina", "en": "The winery"}),
        ("visits", {"it": "visite", "en": "visits"}, {"it": "Visite e degustazioni", "en": "Visits & tastings"}),
        ("contact", {"it": "contatti", "en": "contact"}, {"it": "Contatti", "en": "Contact"}),
        ("privacy", {"it": "privacy", "en": "privacy"}, None),
    ],
}

# ---------------------------------------------------------------- temi
# Ogni cliente parte da uno di questi e li ritocca con "theme.vars" nel JSON.
THEMES = {
    # Colori: superficie, testo primario e secondario, bordo, un solo accento (riservato a pulsante
    # principale, stato attivo e dati chiave). Un carattere, due pesi (400 e 700).
    "bnb": {
        "family": "'Alegreya Sans', system-ui, sans-serif",
        "fonts": [("Alegreya Sans", "alegreya-sans-latin-400-normal.woff2", 400, "normal"),
                  ("Alegreya Sans", "alegreya-sans-latin-700-normal.woff2", 700, "normal")],
        "vars": {"surface": "#F2F3EF", "surface-alt": "#E4E8E2", "text": "#1B2528", "text-muted": "#4A575B",
                 "border": "#C5CCC6", "accent": "#1F5A66", "on-accent": "#F2F3EF"},
    },
    "cantina": {
        "family": "'Alegreya', Georgia, serif",
        "fonts": [("Alegreya", "alegreya-latin-400-normal.woff2", 400, "normal"),
                  ("Alegreya", "alegreya-latin-700-normal.woff2", 700, "normal")],
        "vars": {"surface": "#131D18", "surface-alt": "#1B2822", "text": "#EDEFE8", "text-muted": "#B3BDB4",
                 "border": "#34443B", "accent": "#E0805A", "on-accent": "#131D18"},
    },
}

# ---------------------------------------------------------------- testi dell'interfaccia
UI = {
    "it": {
        "skip": "Vai al contenuto", "menu": "Menu", "call": "Chiama", "whatsapp": "WhatsApp", "map": "Mappa",
        "from": "da", "per_night": "a notte", "guests": "ospiti", "guest": "ospite", "sqm": "m²",
        "see_rooms": "Vedi le camere", "see_all_rooms": "Tutte le camere", "all_wines": "Tutti i vini",
        "availability": "Richiedi disponibilità", "book_visit": "Prenota una visita",
        "write_us": "Scrivici", "phone": "Telefono", "email": "Email", "address": "Indirizzo",
        "hours": "Orari", "directions": "Come arrivare", "open_maps": "Apri la mappa",
        "checkin": "Check-in", "checkout": "Check-out", "amenities": "Nella camera",
        "pairing": "In tavola", "formats": "Formati", "grape": "Vitigno", "year": "Annata", "abv": "Gradazione",
        "datasheet": "Scheda tecnica", "per_person": "a persona", "duration": "Durata",
        "language": "Lingua", "privacy": "Privacy", "updated": "Aggiornato il",
        "notfound": "Pagina non trovata", "back_home": "Torna alla home",
        "vat": "P.IVA", "cin": "CIN", "rea": "REA", "follow": "Seguici",
        "on_request": "su richiesta", "included": "incluso", "sheet_year_prefix": "Annata", "photo_here": "Foto",
    },
    "en": {
        "skip": "Skip to content", "menu": "Menu", "call": "Call", "whatsapp": "WhatsApp", "map": "Map",
        "from": "from", "per_night": "per night", "guests": "guests", "guest": "guest", "sqm": "m²",
        "see_rooms": "See the rooms", "see_all_rooms": "All rooms", "all_wines": "All wines",
        "availability": "Check availability", "book_visit": "Book a visit",
        "write_us": "Write to us", "phone": "Phone", "email": "Email", "address": "Address",
        "hours": "Opening hours", "directions": "Getting here", "open_maps": "Open the map",
        "checkin": "Check-in", "checkout": "Check-out", "amenities": "In the room",
        "pairing": "At the table", "formats": "Sizes", "grape": "Grape", "year": "Vintage", "abv": "Alcohol",
        "datasheet": "Technical sheet", "per_person": "per person", "duration": "Duration",
        "language": "Language", "privacy": "Privacy", "updated": "Updated",
        "notfound": "Page not found", "back_home": "Back to home",
        "vat": "VAT no.", "cin": "CIN", "rea": "REA", "follow": "Follow us",
        "on_request": "on request", "included": "included", "sheet_year_prefix": "Vintage", "photo_here": "Photo",
    },
}

# icone disegnate a mano: stessa griglia 24, stesso tratto
# Icone: Phosphor Icons, peso "regular" (licenza MIT, https://phosphoricons.com). Una sola famiglia,
# griglia 24 px, tratto equivalente a 1,5 px, colore ereditato dal testo.
def _ic(d):
    return f'<svg class="ic" viewBox="0 0 256 256" width="24" height="24" fill="currentColor" aria-hidden="true">{d}</svg>'

ICON = {
    "phone": _ic('<path d="M222.37,158.46l-47.11-21.11-.13-.06a16,16,0,0,0-15.17,1.4,8.12,8.12,0,0,0-.75.56L134.87,160c-15.42-7.49-31.34-23.29-38.83-38.51l20.78-24.71c.2-.25.39-.5.57-.77a16,16,0,0,0,1.32-15.06l0-.12L97.54,33.64a16,16,0,0,0-16.62-9.52A56.26,56.26,0,0,0,32,80c0,79.4,64.6,144,144,144a56.26,56.26,0,0,0,55.88-48.92A16,16,0,0,0,222.37,158.46ZM176,208A128.14,128.14,0,0,1,48,80,40.2,40.2,0,0,1,82.87,40a.61.61,0,0,0,0,.12l21,47L83.2,111.86a6.13,6.13,0,0,0-.57.77,16,16,0,0,0-1,15.7c9.06,18.53,27.73,37.06,46.46,46.11a16,16,0,0,0,15.75-1.14,8.44,8.44,0,0,0,.74-.56L168.89,152l47,21.05h0s.08,0,.11,0A40.21,40.21,0,0,1,176,208Z"/>'),
    "chat": _ic('<path d="M128,24A104,104,0,0,0,36.18,176.88L24.83,210.93a16,16,0,0,0,20.24,20.24l34.05-11.35A104,104,0,1,0,128,24Zm0,192a87.87,87.87,0,0,1-44.06-11.81,8,8,0,0,0-6.54-.67L40,216,52.47,178.6a8,8,0,0,0-.66-6.54A88,88,0,1,1,128,216Z"/>'),
    "pin": _ic('<path d="M128,64a40,40,0,1,0,40,40A40,40,0,0,0,128,64Zm0,64a24,24,0,1,1,24-24A24,24,0,0,1,128,128Zm0-112a88.1,88.1,0,0,0-88,88c0,31.4,14.51,64.68,42,96.25a254.19,254.19,0,0,0,41.45,38.3,8,8,0,0,0,9.18,0A254.19,254.19,0,0,0,174,200.25c27.45-31.57,42-64.85,42-96.25A88.1,88.1,0,0,0,128,16Zm0,206c-16.53-13-72-60.75-72-118a72,72,0,0,1,144,0C200,161.23,144.53,209,128,222Z"/>'),
    "arrow": _ic('<path d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z"/>'),
    "menu": _ic('<path d="M224,128a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,128ZM40,72H216a8,8,0,0,0,0-16H40a8,8,0,0,0,0,16ZM216,184H40a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16Z"/>').replace('class="ic"', 'class="ic i-menu"'),
    "close": _ic('<path d="M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z"/>').replace('class="ic"', 'class="ic i-close"'),
    "mail": _ic('<path d="M224,48H32a8,8,0,0,0-8,8V192a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A8,8,0,0,0,224,48ZM203.43,64,128,133.15,52.57,64ZM216,192H40V74.19l82.59,75.71a8,8,0,0,0,10.82,0L216,74.19V192Z"/>'),
}


def t(v, lang, default_lang="it"):
    """Sceglie la lingua da un {"it":..., "en":...}; ripiega sull'italiano."""
    if isinstance(v, dict):
        return v.get(lang) or v.get(default_lang) or next(iter(v.values()), "")
    return "" if v is None else v


# ---------------------------------------------------------------- immagini
def image_size(p):
    try:
        with open(p, "rb") as f:
            head = f.read(24)
            if head[:8] == b"\x89PNG\r\n\x1a\n":
                return struct.unpack(">II", head[16:24])
            if head[:2] == b"\xff\xd8":
                f.seek(2)
                while True:
                    b = f.read(1)
                    while b and b != b"\xff":
                        b = f.read(1)
                    while b == b"\xff":
                        b = f.read(1)
                    if not b:
                        return None
                    if 0xC0 <= b[0] <= 0xCF and b[0] not in (0xC4, 0xC8, 0xCC):
                        f.read(3)
                        h, w = struct.unpack(">HH", f.read(4))
                        return w, h
                    n = struct.unpack(">H", f.read(2))[0]
                    f.seek(n - 2, 1)
    except Exception:
        return None
    return None


# ---------------------------------------------------------------- il sito
class Site:
    def __init__(self, data, out, photos):
        self.d = data
        self.out = out
        self.photos = photos
        self.variant = data["variant"]
        self.pages = PAGESETS[self.variant]
        site = data["site"]
        self.langs = site.get("languages", ["it", "en"])
        self.default = self.langs[0]
        self.theme = THEMES[self.variant]
        self.vars = {**self.theme["vars"], **data.get("theme", {}).get("vars", {})}
        self.base = site["url"].rstrip("/") + "/"
        self.used_photos = set()
        self.todo = []         # segnaposto non sostituiti

    # -- percorsi
    def slug(self, key, lang):
        for k, s, _ in self.pages:
            if k == key:
                return s.get(lang, s["it"])
        raise KeyError(key)

    def route(self, key, lang):
        """Percorso dalla radice del sito, es. 'en/rooms/'."""
        pre = "" if lang == self.default else lang + "/"
        s = self.slug(key, lang)
        return pre + (s + "/" if s else "")

    def depth(self, key, lang):
        return (0 if lang == self.default else 1) + (1 if self.slug(key, lang) else 0)

    # -- testi
    def collect(self, s):
        if isinstance(s, str) and ("[[" in s or "Esempio" in s):
            for m in re.findall(r"\[\[[^\]]+\]\]", s):
                self.todo.append(m)
            if "Esempio" in s:
                self.todo.append("Esempio")


class Ctx:
    """Tutto ciò che serve per scrivere una pagina in una lingua."""

    def __init__(self, site, key, lang):
        self.s, self.key, self.lang = site, key, lang
        self.d = site.d
        self.depth = site.depth(key, lang)
        self.ui = UI[lang]

    def T(self, v):
        s = t(v, self.lang, self.s.default)
        self.s.collect(s)
        return s

    def Te(self, v):
        return E(self.T(v))

    def p(self, v):
        """Testo con **grassetto** e *corsivo* minimi, già escapato."""
        s = E(self.T(v), quote=False)
        s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
        s = re.sub(r"\*(.+?)\*", r"<em>\1</em>", s)
        return s

    def asset(self, path):
        return "../" * self.depth + path

    def href(self, key, lang=None, frag=""):
        lang = lang or self.lang
        r = self.s.route(key, lang)
        return "../" * self.depth + r + frag if (r or self.depth) else "./" + frag

    # -- immagini
    def img(self, ref, alt=None, cls="", sizes="(min-width: 60rem) 50vw, 100vw", eager=False, ratio=None):
        s = self.s
        alt_t = E(self.T(alt)) if alt else ""
        ref = ref or "ph:foto"
        if ref.startswith("ph:"):
            s.todo.append("foto: " + ref)
            return f'<span class="ph" aria-hidden="true"><span>{self.ui["photo_here"]}</span></span>'
        src = s.photos / ref
        if not src.exists():
            s.todo.append(f"foto mancante: {ref}")
            return self.img("ph:foto", alt, cls, sizes, eager)
        s.used_photos.add(ref)
        size = image_size(src)
        wh = f' width="{size[0]}" height="{size[1]}"' if size else ""
        stem, ext = ref.rsplit(".", 1)
        small = f"{stem}-800.{ext}"
        srcset = ""
        if (s.photos / small).exists():
            s.used_photos.add(small)
            sw = image_size(s.photos / small)
            srcset = f' srcset="{self.asset("img/" + small)} {sw[0] if sw else 800}w, {self.asset("img/" + ref)} {size[0] if size else 1600}w" sizes="{sizes}"'
        return (f'<img class="{cls}" src="{self.asset("img/" + ref)}"{srcset} alt="{alt_t}"{wh}'
                f'{" fetchpriority=high" if eager else " loading=lazy"} decoding=async>')

    # -- contatti e prenotazioni
    @property
    def contact(self):
        return self.d["contact"]

    def wa_url(self, message=""):
        num = re.sub(r"\D", "", self.contact.get("whatsapp", ""))
        return f"https://wa.me/{num}?text={self.quote(message)}" if message else f"https://wa.me/{num}"

    @staticmethod
    def quote(s):
        from urllib.parse import quote
        return quote(s)

    def book_url(self, subject=""):
        b = self.d.get("booking", {})
        mode = b.get("mode", "whatsapp")
        msg = self.T(b.get("message", "")).replace("{subject}", subject).strip()
        if mode == "external" and b.get("url"):
            return b["url"]
        if mode == "email":
            return f"mailto:{self.contact['email']}?subject={self.quote(msg or subject)}"
        return self.wa_url(msg)

    def book_label(self):
        return self.ui["availability"] if self.s.variant == "bnb" else self.ui["book_visit"]

    def btn(self, label, href, cls="", arrow=True, ext=False):
        rel = ' rel="noopener" target="_blank"' if ext or href.startswith("http") else ""
        return f'<a class="btn {cls}" href="{E(href)}"{rel}><span>{E(label)}</span>{ICON["arrow"] if arrow else ""}</a>'

    def book_btn(self, subject="", cls=""):
        return self.btn(self.book_label(), self.book_url(subject), cls)


# ---------------------------------------------------------------- pezzi di pagina
def sec(content, cls="", ident=""):
    i = f' id="{ident}"' if ident else ""
    return f'<section class="sec {cls}"{i}><div class="wrap">{content}</div></section>'


def paragraphs(c, items):
    return "".join(f"<p>{c.p(x)}</p>" for x in items)


def room_meta(c, r):
    parts = []
    if r.get("guests"):
        parts.append(f'{r["guests"]} {c.ui["guests"] if r["guests"] != 1 else c.ui["guest"]}')
    if r.get("size"):
        parts.append(f'{r["size"]} {c.ui["sqm"]}')
    if r.get("beds"):
        parts.append(c.T(r["beds"]))
    return " · ".join(E(x) for x in parts)


def facts_list(c, items):
    return '<ul class="facts" data-stagger>' + "".join(f"<li>{c.Te(x)}</li>" for x in items) + "</ul>"


def bleed(c, ref, alt, eager=False):
    """Foto a tutta larghezza, da bordo a bordo."""
    return f'<div class="bleed{" hero-bleed" if eager else ""}">{c.img(ref, alt, eager=eager, sizes="100vw")}</div>'


def hero(c, h, extra=""):
    second = ""
    if h.get("secondary_label"):
        second = c.btn(c.T(h["secondary_label"]), c.href(h.get("secondary_page", "rooms")), "ghost")
    return (bleed(c, h.get("image"), h.get("alt"), eager=True) +
            f'<header class="hero wrap"><h1>{c.Te(h["title"])}</h1>'
            f'<div class="hero-copy"><p class="lead">{c.p(h["lead"])}</p>'
            f'<div class="actions">{c.book_btn()}{second}</div></div></header>{extra}')


def host_block(c, hb):
    """Chi accoglie: foto delle persone, testo in prima persona, firma."""
    if not hb:
        return ""
    sign = f'<p class="sign">{c.Te(hb["signature"])}</p>' if hb.get("signature") else ""
    return ('<section class="sec"><div class="wrap host">'
            f'<div class="pic">{c.img(hb.get("image"), hb.get("alt"), sizes="(min-width: 56rem) 40vw, 100vw")}</div>'
            f'<div class="txt"><h2>{c.Te(hb["title"])}</h2>{paragraphs(c, hb["text"])}{sign}</div></div></section>')


def cta_band(c, title, text=""):
    t_ = f'<p>{c.p(text)}</p>' if text else ""
    return ('<section class="sec panel"><div class="wrap cta">'
            f'<h2>{c.Te(title)}</h2><div>{t_}<div class="actions">{c.book_btn()}'
            f'{c.btn(c.ui["call"] + " " + c.contact["phone"], "tel:" + re.sub(r"[^+0-9]", "", c.contact["phone"]), "ghost", arrow=False)}'
            '</div></div></div></section>')


# ---------------------------------------------------------------- pagine B&B
def page_home_bnb(c):
    h = c.d["home"]
    out = [hero(c, h["hero"], '<div class="wrap">' + facts_list(c, h["facts"]) + "</div>")]
    i = h["intro"]
    out.append(bleed(c, i.get("image"), i.get("alt")))
    out.append(sec(f'<div class="intro2"><h2>{c.Te(i["title"])}</h2><div>{paragraphs(c, i["text"])}</div></div>'))
    out.append(host_block(c, h.get("host")))
    rooms = c.d["rooms"]
    rows = []
    for n, r in enumerate(rooms):
        rows.append(
            f'<article class="row{" rev" if n % 2 else ""}"><div class="pic">{c.img(r["images"][0], r.get("alt"))}</div>'
            f'<div class="txt"><h3><a class="stretch" href="{c.href("rooms", frag="#" + r["id"])}">{c.Te(r["name"])}</a></h3>'
            f'<p class="meta">{room_meta(c, r)}</p><p>{c.p(r["summary"])}</p>'
            f'<p class="price">{c.ui["from"]} <strong>€ {r["price_from"]}</strong> {c.ui["per_night"]}</p></div></article>')
    out.append(sec(f'<h2>{c.Te(h["rooms_title"])}</h2><div class="rows" data-stagger>{"".join(rows)}</div>'
                   f'<p class="more">{c.btn(c.ui["see_all_rooms"], c.href("rooms"), "ghost")}</p>', "rooms-sec"))
    f = h["feature"]
    out.append(f'<section class="sec panel"><div class="wrap"><div class="split rev"><div class="pic">{c.img(f.get("image"), f.get("alt"))}</div>'
               f'<div class="txt"><h2>{c.Te(f["title"])}</h2>{paragraphs(c, f["text"])}'
               f'<p>{c.btn(f.get("link_label") and c.T(f["link_label"]) or "", c.href("services"), "")}</p></div></div></div></section>')
    around = c.d["around"][:4]
    items = "".join(f'<li><span>{c.Te(a["name"])}</span><span class="dist">{c.Te(a["distance"])}</span></li>' for a in around)
    out.append(sec(f'<div class="split"><div class="txt"><h2>{c.Te(h["around_title"])}</h2><p>{c.p(h["around_text"])}</p>'
                   f'<p>{c.btn(c.T(h["around_link"]), c.href("around"), "ghost")}</p></div>'
                   f'<ul class="dist-list" data-stagger>{items}</ul></div>'))
    out.append(cta_band(c, h["cta_title"], h.get("cta_text", "")))
    return "".join(out)


def page_rooms(c):
    pg = c.d["pages"]["rooms"]
    out = [f'<header class="phead wrap"><h1>{c.Te(pg["title"])}</h1><p class="lead">{c.p(pg["lead"])}</p></header>']
    for r in c.d["rooms"]:
        imgs = r["images"]
        gal = f'<div class="gal n{min(len(imgs), 3)}">' + "".join(
            f'<div class="g">{c.img(x, r.get("alt"), sizes="(min-width: 60rem) 45vw, 100vw")}</div>' for x in imgs[:3]) + "</div>"
        amen = "".join(f"<li>{c.Te(a)}</li>" for a in r.get("amenities", []))
        out.append(sec(
            f'<article class="room"><div class="room-pics">{gal}</div><div class="txt"><h2>{c.Te(r["name"])}</h2>'
            f'<p class="meta">{room_meta(c, r)}</p>{paragraphs(c, r["text"])}'
            f'<h3 class="sm">{c.ui["amenities"]}</h3><ul class="plain">{amen}</ul>'
            f'<p class="price">{c.ui["from"]} <strong>€ {r["price_from"]}</strong> {c.ui["per_night"]}</p>'
            f'<p>{c.book_btn(c.T(r["name"]))}</p></div></article>', "room-sec", r["id"]))
    out.append(cta_band(c, pg["cta_title"]))
    return "".join(out)


def page_services(c):
    pg = c.d["pages"]["services"]
    b = pg["breakfast"]
    out = [f'<header class="phead wrap"><h1>{c.Te(pg["title"])}</h1><p class="lead">{c.p(pg["lead"])}</p></header>']
    out.append(sec(f'<div class="split"><div class="pic">{c.img(b.get("image"), b.get("alt"))}</div>'
                   f'<div class="txt"><h2>{c.Te(b["title"])}</h2>{paragraphs(c, b["text"])}</div></div>'))
    sv = "".join(f'<li><h3>{c.Te(x["title"])}</h3><p>{c.p(x["text"])}</p></li>' for x in pg["services"])
    out.append(sec(f'<h2>{c.Te(pg["services_title"])}</h2><ul class="svc" data-stagger>{sv}</ul>'))
    hr = pg["house"]
    kv = "".join(f'<div><dt>{c.Te(x["label"])}</dt><dd>{c.Te(x["value"])}</dd></div>' for x in hr["items"])
    out.append(f'<section class="sec panel"><div class="wrap"><h2>{c.Te(hr["title"])}</h2><dl class="kv">{kv}</dl></div></section>')
    out.append(cta_band(c, pg["cta_title"]))
    return "".join(out)


def page_around(c):
    pg = c.d["pages"]["around"]
    out = [f'<header class="phead wrap"><h1>{c.Te(pg["title"])}</h1><p class="lead">{c.p(pg["lead"])}</p></header>']
    pl = "".join(
        f'<li class="place"><div><h2>{c.Te(a["name"])}</h2><p>{c.p(a["text"])}</p></div><p class="dist">{c.Te(a["distance"])}</p></li>'
        for a in c.d["around"])
    out.append(sec(f'<ul class="places" data-stagger>{pl}</ul>'))
    out.append(cta_band(c, pg["cta_title"]))
    return "".join(out)


# ---------------------------------------------------------------- pagine cantina
def page_home_cantina(c):
    h = c.d["home"]
    out = [hero(c, h["hero"], '<div class="wrap">' + facts_list(c, h["facts"]) + "</div>")]
    wines = c.d["wines"]
    picks = [w for w in wines if w.get("featured")][:4] or wines[:4]
    cards = "".join(
        f'<li><a href="{c.href("wines", frag="#" + w["id"])}"><span class="bt">{c.img(w.get("image") or "ph:bottle:" + w.get("type", "red"), None, sizes="8rem")}</span>'
        f'<span class="nm">{c.Te(w["name"])}</span><span class="ap">{c.Te(w["appellation"])}</span></a></li>'
        for w in picks)
    out.append(sec(f'<h2>{c.Te(h["wines_title"])}</h2><ul class="shelf" data-stagger>{cards}</ul>'
                   f'<p class="more">{c.btn(c.ui["all_wines"], c.href("wines"), "ghost")}</p>'))
    i = h["story"]
    out.append(f'<section class="sec panel"><div class="wrap"><div class="split"><div class="pic">{c.img(i.get("image"), i.get("alt"))}</div>'
               f'<div class="txt"><h2>{c.Te(i["title"])}</h2>{paragraphs(c, i["text"])}'
               f'<p>{c.btn(c.T(i["link_label"]), c.href("winery"))}</p></div></div></div></section>')
    out.append(host_block(c, h.get("host")))
    v = h["visit"]
    out.append(bleed(c, v.get("image"), v.get("alt")))
    out.append(sec(f'<div class="intro2"><h2>{c.Te(v["title"])}</h2><div><p>{c.p(v["text"])}</p>'
                   f'<div class="actions">{c.book_btn()}{c.btn(c.T(v["link_label"]), c.href("visits"), "ghost")}</div></div></div>'))
    return "".join(out)


def page_wines(c):
    pg = c.d["pages"]["wines"]
    out = [f'<header class="phead wrap"><h1>{c.Te(pg["title"])}</h1><p class="lead">{c.p(pg["lead"])}</p></header>']
    for g in pg["groups"]:
        ws = [w for w in c.d["wines"] if w.get("group") == g["id"]]
        if not ws:
            continue
        rows = []
        for w in ws:
            kv = []
            for lab, key in (("grape", "grape"), ("year", "year"), ("abv", "abv")):
                if w.get(key):
                    kv.append(f'<div><dt>{c.ui[lab]}</dt><dd>{c.Te(w[key])}</dd></div>')
            if w.get("formats"):
                kv.append(f'<div><dt>{c.ui["formats"]}</dt><dd>{c.Te(w["formats"])}</dd></div>')
            if w.get("pairing"):
                kv.append(f'<div><dt>{c.ui["pairing"]}</dt><dd>{c.Te(w["pairing"])}</dd></div>')
            price = f'<p class="price"><strong>€ {w["price"]}</strong></p>' if w.get("price") else ""
            sheet = (f'<p><a href="{E(w["datasheet"])}">{c.ui["datasheet"]} (PDF)</a></p>' if w.get("datasheet") else "")
            pic = (c.img(w["image"], w.get("alt"), sizes="9rem") if w.get("image") else c.img("ph:bottle:" + w.get("type", "red"), None, sizes="9rem"))
            rows.append(f'<article class="wine" id="{w["id"]}"><div class="bt">{pic}</div>'
                        f'<div class="wine-main"><h3>{c.Te(w["name"])}</h3><p class="ap">{c.Te(w["appellation"])}</p>'
                        f'<p>{c.p(w["notes"])}</p></div>'
                        f'<div class="wine-spec"><dl class="kv">{"".join(kv)}</dl>{price}{sheet}</div></article>')
        out.append(sec(f'<h2>{c.Te(g["title"])}</h2><div class="wines" data-stagger>{"".join(rows)}</div>'))
    out.append(cta_band(c, pg["cta_title"], pg.get("cta_text", "")))
    return "".join(out)


def page_winery(c):
    pg = c.d["pages"]["winery"]
    out = [f'<header class="phead wrap"><h1>{c.Te(pg["title"])}</h1><p class="lead">{c.p(pg["lead"])}</p></header>']
    for n, s_ in enumerate(pg["sections"]):
        out.append(sec(f'<div class="split{" rev" if n % 2 else ""}"><div class="pic">{c.img(s_.get("image"), s_.get("alt"))}</div>'
                       f'<div class="txt"><h2>{c.Te(s_["title"])}</h2>{paragraphs(c, s_["text"])}</div></div>'))
    kv = "".join(f'<div><dt>{c.Te(x["label"])}</dt><dd>{c.Te(x["value"])}</dd></div>' for x in pg["numbers"]["items"])
    out.append(f'<section class="sec panel"><div class="wrap"><h2>{c.Te(pg["numbers"]["title"])}</h2><dl class="kv">{kv}</dl></div></section>')
    out.append(cta_band(c, pg["cta_title"]))
    return "".join(out)


def page_visits(c):
    pg = c.d["pages"]["visits"]
    out = [f'<header class="phead wrap"><h1>{c.Te(pg["title"])}</h1><p class="lead">{c.p(pg["lead"])}</p></header>']
    opts = []
    for o in pg["options"]:
        meta = " · ".join(E(c.T(x)) for x in (o.get("duration"), o.get("includes")) if x)
        opts.append(f'<li class="opt"><div><h2>{c.Te(o["title"])}</h2><p class="meta">{meta}</p><p>{c.p(o["text"])}</p>'
                    f'<p>{c.book_btn(c.T(o["title"]), "ghost")}</p></div>'
                    f'<p class="price"><strong>{c.Te(o["price"])}</strong><br><span>{c.ui["per_person"]}</span></p></li>')
    out.append(sec(f'<ul class="opts" data-stagger>{"".join(opts)}</ul>'))
    kv = "".join(f'<div><dt>{c.Te(x["label"])}</dt><dd>{c.Te(x["value"])}</dd></div>' for x in pg["info"]["items"])
    out.append(f'<section class="sec panel"><div class="wrap"><h2>{c.Te(pg["info"]["title"])}</h2><dl class="kv">{kv}</dl></div></section>')
    out.append(cta_band(c, pg["cta_title"]))
    return "".join(out)


# ---------------------------------------------------------------- pagine comuni
def page_contact(c):
    pg = c.d["pages"]["contact"]
    ct = c.contact
    a = ct["address"]
    addr = f'{E(a["street"])}<br>{E(a["zip"])} {E(a["city"])} ({E(a["province"])})'
    rows = [(c.ui["address"], addr),
            (c.ui["phone"], f'<a href="tel:{re.sub(r"[^+0-9]", "", ct["phone"])}">{E(ct["phone"])}</a>'),
            ("WhatsApp", f'<a href="{c.wa_url()}" rel="noopener">{E(ct["phone"])}</a>' if ct.get("whatsapp") else ""),
            (c.ui["email"], f'<a href="mailto:{E(ct["email"])}">{E(ct["email"])}</a>')]
    if ct.get("hours"):
        rows.append((c.ui["hours"], "<br>".join(f'{c.Te(x["days"])}: {E(x["time"])}' for x in ct["hours"])))
    for k in ("instagram", "facebook"):
        if ct.get(k):
            rows.append((k.capitalize(), f'<a href="{E(ct[k])}" rel="noopener">{E(ct[k].split("//")[-1].rstrip("/"))}</a>'))
    kv = "".join(f'<div><dt>{lab}</dt><dd>{val}</dd></div>' for lab, val in rows if val)
    maps = ct.get("maps_url") or f'https://www.openstreetmap.org/?mlat={ct["geo"]["lat"]}&mlon={ct["geo"]["lng"]}#map=15/{ct["geo"]["lat"]}/{ct["geo"]["lng"]}'
    embed = ""
    if ct.get("map_embed"):
        la, ln = ct["geo"]["lat"], ct["geo"]["lng"]
        bbox = f"{ln - .01},{la - .006},{ln + .01},{la + .006}"
        embed = (f'<iframe class="map" title="{E(c.ui["map"])}" loading="lazy" referrerpolicy="no-referrer" '
                 f'src="https://www.openstreetmap.org/export/embed.html?bbox={bbox}&amp;layer=mapnik&amp;marker={la},{ln}"></iframe>')
    how = "".join(f"<p>{c.p(x)}</p>" for x in pg["directions"]["text"])
    out = [f'<header class="phead wrap"><h1>{c.Te(pg["title"])}</h1><p class="lead">{c.p(pg["lead"])}</p></header>',
           sec(f'<div class="split top"><dl class="kv big">{kv}</dl><div class="txt"><p>{c.book_btn()}</p>'
               f'<p>{c.btn(c.ui["open_maps"], maps, "ghost")}</p>{embed}</div></div>'),
           sec(f'<h2>{c.Te(pg["directions"]["title"])}</h2><div class="cols">{how}</div>')]
    return "".join(out)


def page_privacy(c):
    p = c.d["pages"]["privacy"]
    body = "".join(f'<h2>{c.Te(s_["title"])}</h2>{paragraphs(c, s_["text"])}' for s_ in p["sections"])
    return (f'<header class="phead wrap"><h1>{c.Te(p["title"])}</h1></header>'
            f'<div class="sec"><div class="wrap prose">{body}<p class="meta">{c.ui["updated"]}: {c.Te(p["updated"])}</p></div></div>')


RENDER = {
    "bnb": {"home": page_home_bnb, "rooms": page_rooms, "services": page_services, "around": page_around,
            "contact": page_contact, "privacy": page_privacy},
    "cantina": {"home": page_home_cantina, "wines": page_wines, "winery": page_winery, "visits": page_visits,
                "contact": page_contact, "privacy": page_privacy},
}


# ---------------------------------------------------------------- cornice HTML
def json_ld(c, title, desc):
    ct, d = c.contact, c.d
    a = ct["address"]
    node = {"@context": "https://schema.org",
            "@type": "BedAndBreakfast" if c.s.variant == "bnb" else "Winery",
            "name": d["site"]["name"], "description": c.T(d["site"]["description"]),
            "url": c.s.base, "telephone": ct["phone"], "email": ct["email"],
            "address": {"@type": "PostalAddress", "streetAddress": a["street"], "postalCode": a["zip"],
                        "addressLocality": a["city"], "addressRegion": a["province"], "addressCountry": "IT"}}
    if ct.get("geo"):
        node["geo"] = {"@type": "GeoCoordinates", "latitude": ct["geo"]["lat"], "longitude": ct["geo"]["lng"]}
    same = [ct[k] for k in ("instagram", "facebook") if ct.get(k)]
    if same:
        node["sameAs"] = same
    if c.s.variant == "bnb":
        node["checkinTime"] = d.get("stay", {}).get("checkin", "")
        node["checkoutTime"] = d.get("stay", {}).get("checkout", "")
        node = {k: v for k, v in node.items() if v}
    return '<script type="application/ld+json">' + json.dumps(node, ensure_ascii=False) + "</script>"


def shell(c, title, desc, body, v):
    s, d, lang = c.s, c.d, c.lang
    site = d["site"]
    ct = d["contact"]
    # lingue alternative
    alts = "".join(f'<link rel="alternate" hreflang="{l}" href="{s.base}{s.route(c.key, l)}">' for l in s.langs)
    alts += f'<link rel="alternate" hreflang="x-default" href="{s.base}{s.route(c.key, s.default)}">'
    canonical = f'<link rel="canonical" href="{s.base}{s.route(c.key, lang)}">'
    og_img = d["site"].get("og_image") or ""
    og = (f'<meta property="og:type" content="website"><meta property="og:site_name" content="{E(site["name"])}">'
          f'<meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}">'
          f'<meta property="og:locale" content="{"it_IT" if lang == "it" else "en_GB"}">')
    if og_img and (s.photos / og_img).exists():
        og += f'<meta property="og:image" content="{s.base}img/{E(og_img)}"><meta name="twitter:card" content="summary_large_image">'
    # menu
    nav = "".join(
        f'<a href="{c.href(k)}"{" aria-current=page" if k == c.key else ""}>{E(t(lab, lang))}</a>'
        for k, sl, lab in s.pages if lab)
    others = [l for l in s.langs if l != lang]
    langsw = "".join(f'<a href="{c.href(c.key, l)}" hreflang="{l}" lang="{l}" aria-label="{E(UI[l]["language"])}: {l.upper()}">{l.upper()}</a>' for l in others)
    # footer
    a = ct["address"]
    lg = d.get("legal", {})
    legal_bits = []
    for lab, key in (("vat", "vat"), ("cin", "cin"), ("rea", "rea")):
        if lg.get(key):
            legal_bits.append(f'{c.ui[lab]} {E(lg[key])}')
            s.collect(lg[key])
    company = E(lg.get("company", site["name"]))
    s.collect(lg.get("company", ""))
    social = "".join(f'<a href="{E(ct[k])}" rel="noopener">{k.capitalize()}</a>' for k in ("instagram", "facebook") if ct.get(k))
    credit = ""
    if d.get("credit"):
        credit = f'<p class="credit"><a href="{E(d["credit"]["url"])}" rel="noopener">{E(c.T(d["credit"]["text"]))}</a></p>'
    analytics = ""
    gc = d.get("analytics", {}).get("goatcounter")
    if gc:
        analytics = f'<script data-goatcounter="https://{E(gc)}.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>'
    quick = (f'<nav class="quick" aria-label="{E(c.ui["call"])}">'
             f'<a href="tel:{re.sub(r"[^+0-9]", "", ct["phone"])}">{ICON["phone"]}<span>{c.ui["call"]}</span></a>'
             + (f'<a href="{c.book_url()}" rel="noopener">{ICON["chat"]}<span>{c.ui["whatsapp"] if d.get("booking", {}).get("mode", "whatsapp") == "whatsapp" else c.book_label()}</span></a>')
             + f'<a href="{E(ct.get("maps_url") or "https://www.openstreetmap.org/?mlat=%s&mlon=%s#map=15/%s/%s" % (ct["geo"]["lat"], ct["geo"]["lng"], ct["geo"]["lat"], ct["geo"]["lng"]))}" rel="noopener">{ICON["pin"]}<span>{c.ui["map"]}</span></a></nav>')
    main_font = s.theme["fonts"][0][1]
    ver = v
    return f'''<!doctype html>
<html lang="{lang}" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<meta name="theme-color" content="{s.vars["surface"]}">
{canonical}{alts}{og}
<link rel="preload" href="{c.asset("assets/fonts/" + main_font)}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{c.asset("assets/theme.css")}?v={ver}">
<link rel="stylesheet" href="{c.asset("assets/site.css")}?v={ver}">
{json_ld(c, title, desc)}
<script>document.documentElement.className='js'</script>
</head>
<body class="v-{s.variant}">
<a class="skip" href="#main">{E(c.ui["skip"])}</a>
<div class="top wrap">
  <a class="brand" href="{c.href("home")}">{E(site["name"])}</a>
  <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav"><span class="swap">{ICON["menu"]}{ICON["close"]}</span><span>{E(c.ui["menu"])}</span></button>
  <nav id="nav" class="nav" aria-label="Menu">{nav}<span class="lang">{langsw}</span></nav>
</div>
<main id="main">{body}</main>
<footer class="foot panel"><div class="wrap">
  <div class="foot-grid">
    <div><p class="brand">{E(site["name"])}</p><p>{E(a["street"])}<br>{E(a["zip"])} {E(a["city"])} ({E(a["province"])})</p></div>
    <div><p><a href="tel:{re.sub(r"[^+0-9]", "", ct["phone"])}">{E(ct["phone"])}</a><br><a href="mailto:{E(ct["email"])}">{E(ct["email"])}</a></p><p class="soc">{social}</p></div>
    <div><p>{company}<br>{" · ".join(legal_bits)}</p><p><a href="{c.href("privacy")}">{E(c.ui["privacy"])}</a></p></div>
  </div>
  <p class="fine">© {date.today().year} {company}</p>{credit}
</div></footer>
{quick}
<script src="{c.asset("assets/site.js")}?v={ver}" defer></script>
{analytics}
</body>
</html>
'''


# ---------------------------------------------------------------- build
def theme_css(s):
    v = s.vars
    fonts = "".join(
        f"@font-face{{font-family:'{fam}';src:url('fonts/{f}') format('woff2');font-weight:{w};font-style:{st};font-display:swap}}\n"
        for fam, f, w, st in s.theme["fonts"])
    vars_ = "".join(f"--{k}:{val};" for k, val in v.items())
    return fonts + f":root{{{vars_}--font:{s.theme['family']}}}\n"


def build(content_path, out, serve=False):
    data = json.loads(Path(content_path).read_text(encoding="utf-8"))
    out = Path(out)
    photos = ROOT / "photos"
    s = Site(data, out, photos)
    if out.exists():
        shutil.rmtree(out)
    (out / "assets" / "img").mkdir(parents=True)
    (out / "assets" / "fonts").mkdir(parents=True)
    for _fam, _f, _w, _st in s.theme["fonts"]:      # solo i caratteri usati dal sito
        shutil.copy(ROOT / "assets" / "fonts" / _f, out / "assets" / "fonts" / _f)
    shutil.copy(ROOT / "assets" / "site.css", out / "assets" / "site.css")
    shutil.copy(ROOT / "assets" / "site.js", out / "assets" / "site.js")
    (out / "assets" / "theme.css").write_text(theme_css(s), encoding="utf-8")
    ver = hashlib.md5((ROOT / "assets" / "site.css").read_bytes() + (ROOT / "assets" / "site.js").read_bytes() + theme_css(s).encode()).hexdigest()[:8]

    urls = []
    for key, slugs, _ in s.pages:
        for lang in s.langs:
            c = Ctx(s, key, lang)
            body = RENDER[s.variant][key](c)
            site = data["site"]
            if key == "home":
                title = f'{site["name"]} | {c.T(site["tagline"])}'
                desc = c.T(site["description"])
            else:
                pg = data["pages"][key]
                title = f'{c.T(pg["title"])} | {site["name"]}'
                desc = c.T(pg.get("description") or pg["lead"]) if pg.get("lead") or pg.get("description") else c.T(site["description"])
            doc = shell(c, title, re.sub(r"\*", "", desc), body, ver)
            dest = out / s.route(key, lang) / "index.html"
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(doc, encoding="utf-8")
            urls.append(key)
    # file dei segnaposto e delle foto
    if s.used_photos:
        (out / "img").mkdir()
        for f in sorted(s.used_photos):
            shutil.copy(photos / f, out / "img" / f)
    # sitemap, robots, 404, CNAME
    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for key, _, _ in s.pages:
        for lang in s.langs:
            alt = "".join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{s.base}{s.route(key, l)}"/>' for l in s.langs)
            sm.append(f"<url><loc>{s.base}{s.route(key, lang)}</loc>{alt}</url>")
    sm.append("</urlset>")
    (out / "sitemap.xml").write_text("\n".join(sm), encoding="utf-8")
    (out / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {s.base}sitemap.xml\n", encoding="utf-8")
    c404 = Ctx(s, "home", s.default)
    c404.depth = 0
    nf = (f'<header class="phead wrap"><h1>{E(UI["it"]["notfound"])}</h1><p class="lead"><a href="/">{E(UI["it"]["back_home"])}</a></p></header>')
    html404 = shell(c404, UI["it"]["notfound"] + " | " + data["site"]["name"], "", nf, ver)
    # in 404 i percorsi devono essere assoluti (la pagina può essere servita da qualsiasi URL)
    html404 = html404.replace('href="assets/', 'href="/assets/').replace('href="./', 'href="/').replace('src="assets/', 'src="/assets/')
    (out / "404.html").write_text(html404, encoding="utf-8")
    if data["site"].get("cname"):
        (out / "CNAME").write_text(data["site"]["cname"] + "\n", encoding="utf-8")

    n_pages = len(s.pages) * len(s.langs)
    print(f"ok: {n_pages} pagine in {out}/")
    todo = sorted(set(s.todo))
    photos_todo = [x for x in todo if x.startswith("foto")]
    text_todo = [x for x in todo if not x.startswith("foto")]
    if todo:
        print(f"\nDa sostituire prima di pubblicare: {len(photos_todo)} foto segnaposto, {len(text_todo)} testi tra [[ ]].")
        for x in photos_todo + text_todo:
            print("  -", x)
    if serve:
        import http.server, socketserver, functools
        h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(out))
        with socketserver.TCPServer(("", 8000), h) as httpd:
            print("\nhttp://localhost:8000  (Ctrl+C per fermare)")
            httpd.serve_forever()


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("content", nargs="?", default="content/site.json")
    ap.add_argument("--out", default="dist")
    ap.add_argument("--serve", action="store_true")
    a = ap.parse_args()
    build(a.content, a.out, a.serve)
