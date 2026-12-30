# Terzo Filare Studio

Landing page statica: `index.html`, `stile.css`, `filari.js` (i disegni a matita) e il font Ysabeau, ospitato qui (licenza OFL).
Nessuna foto, nessun cookie, nessun servizio esterno.

## Prima di metterla online

- Email, telefono e P. IVA: cercare `class="manca"` in `index.html` e sostituire.
- Serve un sito separato sul dominio dello studio, con questa cartella come radice.

## Non esce su rofobea.com

`build.py` pubblica solo le pagine dell'arte e la cartella `assets/`: questa cartella resta nel repository
ma non finisce in `dist/`. Non spostarla dentro `assets/`.

## Vederla

`python3 -m http.server` in questa cartella, poi http://localhost:8000
