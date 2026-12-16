# Template B&B e cantine

Sito statico in italiano e inglese per piccole strutture ricettive e aziende vinicole.
Solo Python (libreria standard), nessun database, nessun cookie, nessun servizio esterno.
Due varianti con la stessa struttura: **bnb** e **cantina**.

| | B&B | Cantina |
|---|---|---|
| Pagine | Home, Camere, Colazione e servizi, Dintorni, Contatti, Privacy | Home, Vini, La cantina, Visite e degustazioni, Contatti, Privacy |
| Tema | chiaro, verde-petrolio e albicocca | viola scuro e oro |
| Font | Young Serif + Figtree | Alegreya + Alegreya Sans |

## Provarlo

```bash
cd template-ospitalita
python3 build.py content/demo-bnb.json --out dist/bnb --serve       # http://localhost:8000
python3 build.py content/demo-cantina.json --out dist/cantina --serve
```

Alla fine del build compare l'elenco di quello che è ancora segnaposto: foto disegnate
(`ph:...`) e testi tra `[[doppie parentesi]]`. Quando l'elenco è vuoto, il sito è pronto.
Nei demo compare anche la parola "Esempio" nel nome: va sostituita.

## Nuovo cliente

1. Copia questa cartella in un repository nuovo (uno per cliente).
2. Copia `content/demo-bnb.json` (o `demo-cantina.json`) in `content/site.json`.
3. Sostituisci i testi. Ogni testo è `{"it": "...", "en": "..."}`. Per una lingua sola metti `"languages": ["it"]`.
4. Foto: `python3 tools/prepara-foto.py cartella-con-le-foto` le ridimensiona in `photos/`.
   Nel JSON scrivi il nome del file (`"image": "camera-1.jpg"`).
5. `python3 build.py` crea `dist/`.
6. Pubblicazione: GitHub Pages con il workflow di `rofobea-site/.github/workflows/pages.yml`
   (cambia solo il comando di build), oppure Cloudflare Pages / Netlify. Dominio e hosting
   intestati al cliente, accesso anche a te.

## Cosa si può cambiare

- **Colori**: `"theme": {"vars": {"bg": "#...", "accent": "#..."}}` nel JSON. Variabili in `build.py` → `THEMES`.
- **Font**: altri `.woff2` in `assets/fonts/` e voci in `THEMES[...]["fonts"]`.
  Sono ospitati sul sito stesso (niente Google Fonts, per la privacy). Licenza OFL, uso commerciale ammesso.
- **Struttura e impaginazione**: `assets/site.css` (comune) e le funzioni `page_*` in `build.py`.
- **Prenotazioni**: `"booking": {"mode": "whatsapp" | "email" | "external", "url": "..."}`.
  Nessun modulo di contatto: WhatsApp, telefono, email. Se il cliente ha già Booking, Scidoo o simili, `external`.
- **Statistiche**: `"analytics": {"goatcounter": "nome"}`. Senza cookie, nessun banner. Aggiorna la privacy.
- **Mappa**: link a OpenStreetMap; con `"map_embed": true` incorpora la mappa (aggiorna la privacy).

## Da controllare con un professionista prima di consegnare

Questo template non è consulenza legale.

- **Privacy**: il testo in `pages.privacy` è una base per un sito senza cookie. Va compilato e fatto
  rivedere. Se aggiungi strumenti (statistiche, mappa incorporata, moduli, Instagram incorporato) va cambiato.
- **Dati dell'attività in fondo alla pagina**: ragione sociale, P.IVA, REA. Per i B&B anche il CIN
  (Codice Identificativo Nazionale): verifica con il commercialista o il Comune cosa serve nel caso specifico.
- **Foto**: tienile tue e dai al cliente una licenza d'uso scritta; per persone riconoscibili serve la liberatoria.
- **Distanze e luoghi** nei demo sono indicativi: ricontrolla tutto.

## Struttura

```
build.py            generatore (pagine, i18n, sitemap, dati strutturati per Google, 404)
content/            un JSON per sito
assets/site.css     stile comune; assets/fonts/ font
photos/             foto del cliente (preparate da tools/prepara-foto.py)
tools/              utilità
```
Il build crea anche `sitemap.xml`, `robots.txt`, `404.html`, i tag `hreflang` per le due lingue e i dati
strutturati `BedAndBreakfast`/`Winery` per Google. Senza JavaScript, tranne l'apertura del menu su telefono.
