# Terzo Filare Studio

Landing page statica: `index.html`, `stile.css`, `filari.js` (i disegni a matita) e il font Winky Sans, ospitato qui (licenza OFL).
Nessuna foto, nessun cookie, nessun servizio esterno, nessuna libreria.

## Che cosa si muove

- Apertura: colline a matita che scorrendo entrano in un telefono; interruttore Giorno/Sera, con il sole che tramonta e la luna che arriva.
- Annata: scorrendo si cammina lungo un filare, dall'inverno alla vendemmia, e ogni stagione è un passo del lavoro.
- Fotografie: un mirino che colora il disegno, scatta e lascia le stampe.
- Componete il vostro: interruttori che cambiano un sito in prova.
- Pulsanti: su "Parliamone" sta posata un'upupa che vola fino ai contatti, "Scattate" è una macchina fotografica, "Piantate una vite" un annaffiatoio.
- Contatti: si pianta una vite dove si tocca; in fondo il nome, con le lettere che si ingrossano sotto il puntatore.

Con "riduci movimento" attivo i disegni sono già completi e la pagina scorre in modo normale.

## Prima di metterla online

- Email, telefono e P. IVA: cercare `class="manca"` in `index.html` e sostituire.
- Serve un sito separato sul dominio dello studio, con questa cartella come radice.

## Non esce su rofobea.com

`build.py` pubblica solo le pagine dell'arte e la cartella `assets/`: questa cartella resta nel repository
ma non finisce in `dist/`. Non spostarla dentro `assets/`.

## Vederla

`python3 -m http.server` in questa cartella, poi http://localhost:8000
