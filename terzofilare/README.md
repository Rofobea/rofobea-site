# Terzo Filare Studio

Tre pagine statiche: l'informativa (`privacy.html`, da completare prima della messa online), la landing (`index.html`, `stile.css`, `filari.js` per i disegni a matita) e "Cosa facciamo" (`cosa-facciamo.html`, con `stile.css` più `cosa-facciamo.css` e `noccioleto.js` per titolo e noccioleto), `bestie.js` con gli animali, le piante e la notte che servono a tutte e due (la scelta Giorno/Sera passa da una pagina all'altra con `sessionStorage`) e il font Winky Sans, ospitato qui (licenza OFL).
Nessuna foto, nessun cookie, nessun servizio esterno, nessuna libreria.

## Che cosa si muove

- Apertura: colline a matita che scorrendo entrano in un telefono; interruttore Giorno/Sera, con il sole che tramonta e la luna che arriva.
- Annata: scorrendo si cammina lungo un filare, dall'inverno alla vendemmia, e ogni stagione è un passo del lavoro.
- Fotografie: un mirino che colora il disegno, scatta e lascia le stampe.
- Componete il vostro: interruttori che cambiano un sito in prova.
- Pulsanti: su "Parliamone" sta posata un'upupa che vola fino ai contatti, "Scattate" è una macchina fotografica, "Piantate una vite" un annaffiatoio.
- Progetti: per ora "Coming soon", con una lepre che insegue una farfalla; in un boschetto; toccandolo, la farfalla arriva lì.
- Contatti: si pianta una vite dove si tocca; in fondo il nome, con le lettere che si ingrossano sotto il puntatore.

Con "riduci movimento" attivo i disegni sono già completi e la pagina scorre in modo normale.

## Prima di metterla online

- P. IVA: cercare `class="manca"` e sostituire. Il telefono non si mette: si scrive con la cartolina o per email.
- Cartolina dei contatti: ora apre un'email già scritta. Collegarla a un servizio che la recapita, e citarlo nell'informativa privacy.
- Verificare che la casella ciao@terzofilare.it sia attiva.
- Cookie: la pagina non ne usa. Ricontrollare la riga in fondo se si aggiungono statistiche, mappe o video, o se li mette chi ospita il sito.
- Serve un sito separato sul dominio dello studio, con questa cartella come radice.

## Non esce su rofobea.com

`build.py` pubblica solo le pagine dell'arte e la cartella `assets/`: questa cartella resta nel repository
ma non finisce in `dist/`. Non spostarla dentro `assets/`.

## Vederla

`python3 -m http.server` in questa cartella, poi http://localhost:8000

- Sezione "Ogni posto ha il suo stile": quattro parole (elegante, sobrio, radicale, giocoso) che cambiano caratteri, colori e disegno. Caratteri in `stile-*.woff2`, licenze in `stile-LICENZE.txt`.

Inglese: en.html, what-we-do.html e privacy-en.html le scrive `python3 traduci.py` a partire dalle pagine italiane. Non modificarle a mano.
