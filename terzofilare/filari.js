/* I filari a matita. Ogni disegno è un elenco di segni ordinati per momento (da 0 a 1):
   scorrendo si aggiungono quelli nuovi, e ciò che è già disegnato resta sul foglio.
   In fondo al file ci sono gli effetti: il paesaggio che entra nel telefono, giorno e sera, il mirino,
   il sito da comporre con gli interruttori, la vite da piantare. */
(function () {
  var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // caso ripetibile: lo stesso filare esce uguale a ogni visita
  function dado(seme) { return function () { seme = (seme * 16807) % 2147483647; return seme / 2147483647; }; }

  // grana della grafite: un motivo irregolare usato come colore del tratto
  function grafite(ctx, colore) {
    var t = document.createElement('canvas'), n = 96, r = dado(77); t.width = t.height = n;
    var c = t.getContext('2d'); c.fillStyle = colore;
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) { c.globalAlpha = .5 + .5 * r(); if (r() > .1) c.fillRect(x, y, 1, 1); }
    return ctx.createPattern(t, 'repeat');
  }

  function Foglio(w, h, seme) {
    var r = dado(seme), segni = [];
    var f = { w: w, h: h, r: r, segni: segni, tra: function (a, b) { return a + (b - a) * r(); } };
    // linea a mano libera che passa vicino ai punti dati
    f.linea = function (punti, quando, o) {
      o = o || {}; var mano = o.mano === undefined ? .7 : o.mano;
      segni.push({ t: quando, p: punti.map(function (q) { return [q[0] + (r() - .5) * 2 * mano, q[1] + (r() - .5) * 2 * mano]; }),
        s: o.spessore || 1.1, a: o.forza || .8, piena: o.piena, uva: o.uva, chiusa: o.chiusa, tinta: o.tinta, morbida: o.morbida, viso: o.viso, punto: o.punto, guancia: o.guancia, luce: o.luce, l: f.liv || 0 });
    };
    // tratto lungo spezzato in pezzi, così cresce da sinistra a destra
    f.lungo = function (x0, x1, y, quando, o) {
      var passo = 26, prima = [x0, y(x0)];
      for (var x = x0; x < x1; x += passo) {
        var a = Math.min(x1, x + passo), dopo = [a, y(a) + (r() - .5) * .9];
        f.linea([prima, [(prima[0] + a) / 2, (prima[1] + dopo[1]) / 2 + (r() - .5) * .8], dopo], quando(x), { spessore: o.spessore, forza: o.forza, mano: 0 });
        prima = dopo;
      }
    };
    return f;
  }

  // foglia di vite paffuta: cinque lobi tondi e tre nervature
  function foglia(f, x, y, g, giro, t) {
    var bordo = [], i, c = Math.cos(giro), s = Math.sin(giro), stretta = f.tra(.88, 1.04);
    function pt(a, d) { var u = Math.sin(a) * d * g * stretta, v = -Math.cos(a) * d * g; return [x + u * c - v * s, y + u * s + v * c]; }
    bordo.push(pt(0, .2));
    for (i = 1; i < 26; i++) { var a = i / 26 * 6.283; bordo.push(pt(a, (.86 + .17 * Math.cos(5 * (a - 3.1416))) * (a < .4 || a > 5.88 ? .8 : 1))); }
    f.linea(bordo, t, { mano: g * .012, morbida: true, piena: true, chiusa: true, spessore: 1.35, forza: .9, tinta: (f.fogliame || ['foglia', 'foglia2', 'foglia3'])[Math.floor(f.r() * 3)] });
    if (g > 5) [-1.9, 0, 1.9].forEach(function (a) { f.linea([pt(0, .1), a ? pt(a, .5) : pt(3.14, .62)], t + .004, { mano: .2, spessore: 1, forza: .5 }); });
  }

  // le faccine: occhi chiusi, contenti o un occhiolino, e le guance
  function tondo(x, y, rx, ry) { var p = [], k; for (k = 0; k < 10; k++) p.push([x + Math.cos(k * .6283) * rx, y + Math.sin(k * .6283) * ry]); return p; }
  function faccina(f, x, y, g, t, umore) {
    [-1, 1].forEach(function (l) {
      f.linea(tondo(x + l * g * 1.75, y + g * .62, g * .5, g * .34), t, { mano: 0, morbida: true, chiusa: true, guancia: true });
      if (umore === 'dorme' || umore === 'ride' || (umore === 'occhiolino' && l > 0)) f.linea([[x + l * g - g * .42, y + g * (umore === 'ride' ? .24 : -.02)], [x + l * g, y + g * (umore === 'ride' ? -.3 : .34)], [x + l * g + g * .42, y + g * (umore === 'ride' ? .24 : -.02)]], t, { mano: 0, spessore: 1.6, forza: 1, viso: true });
      else f.linea(tondo(x + l * g + (umore === 'guarda' ? g * .16 : 0), y, g * .3, g * .4), t, { mano: 0, morbida: true, chiusa: true, viso: true, punto: true });
    });
    var b = umore === 'dorme' ? .2 : .42;
    if (umore === 'ride' || umore === 'stupito') f.linea(umore === 'ride' ? [[x - g * .42, y + g * .5], [x, y + g * .46], [x + g * .42, y + g * .5], [x + g * .24, y + g * .98], [x - g * .24, y + g * .98]] : tondo(x, y + g * .8, g * .2, g * .26), t, { mano: 0, morbida: true, chiusa: true, viso: true, punto: true });
    else f.linea([[x - g * b, y + g * .55], [x, y + g * (.55 + b * .9)], [x + g * b, y + g * .55]], t, { mano: 0, spessore: 1.6, forza: 1, viso: true });
  }

  // ogni grappolo è diverso: forma, grandezza, colore, inclinazione, faccia. Mai due uguali di fila
  var FORME = [[3, 4, 3, 2, 1], [2, 3, 2, 2, 2, 1, 1], [2, 3, 2], [3, 4, 4, 3, 2], [5, 4, 2, 1], [1, 2, 3, 4, 3, 1], [2, 2, 3, 3, 2]], UVE = ['rossa', 'nera', 'viva'], UMORI = ['contento', 'occhiolino', 'dorme', 'ride', 'stupito', 'guarda'];
  function altro(f, cosa, lista) { var v; do v = Math.floor(f.r() * lista.length); while (v === f[cosa]); f[cosa] = v; return lista[v]; }
  function grappolo(f, x, y, g, t, ramo) { // ramo: il punto del tralcio a cui è attaccato
    var forma = altro(f, 'forma', FORME), uva = altro(f, 'colore', UVE), piega = f.tra(-.16, .16), g0 = g;
    g *= forma.length < 4 ? f.tra(1.15, 1.3) : f.tra(.84, 1.06);
    function pt(u, v) { return [x + u * Math.cos(piega) - v * Math.sin(piega), y + u * Math.sin(piega) + v * Math.cos(piega)]; }
    var su = ramo || [x, y - g0 * 2.2];
    f.linea([su, [su[0] + (x - su[0]) * .2 + g0 * .25, (su[1] + y) / 2], [x, y]], t, { spessore: ramo ? 3 : 1.9, forza: .95 });
    if (f.r() < .4) { var l = f.r() < .5 ? -1 : 1, q = function (u, v) { return [x + l * u * g, y - g0 * 1.3 + v * g]; }; f.linea([q(0, 0), q(1.2, -.5), q(2.3, .1), q(2.6, 1), q(1.9, 1.3), q(1.6, .7), q(2.1, .5)], t + .002, { mano: .1, spessore: 1.4 }); }
    else if (f.r() < .5) foglia(f, x + (f.r() < .5 ? -1 : 1) * g * 1.5, y - g * .9, g * 1.7, f.tra(-1.2, 1.2), t);
    // certi grappoli hanno l'ala: un grappolino di lato
    var ala = forma[0] < 4 && f.r() < .4 ? (f.r() < .5 ? -1 : 1) : 0;
    if (ala) [[1.55, .1], [2.5, .5], [1.75, 1.35]].forEach(function (a) { var c = pt(ala * g * (forma[0] * .8 - .75 + a[0]), g * a[1]); f.linea(tondo(c[0], c[1], g * .9, g * .9), t + .001, { mano: g * .03, morbida: true, piena: true, chiusa: true, uva: true, spessore: 1.35, forza: .95, tinta: uva }); });
    forma.forEach(function (n, riga) {
      for (var i = 0; i < n; i++) {
        var c = pt((i - (n - 1) / 2) * g * 1.6 + f.tra(-.14, .14) * g, riga * g * 1.36 + f.tra(-.1, .1) * g), d = g * f.tra(.95, 1.14);
        f.linea(tondo(c[0], c[1], d, d), t + riga * .004, { mano: g * .03, morbida: true, piena: true, chiusa: true, uva: true, spessore: 1.35, forza: .95, tinta: uva + (f.r() < .5 ? '' : '2') });
        if (g > 4) f.linea([[c[0] - g * .55, c[1] - g * .2], [c[0] - g * .35, c[1] - g * .52]], t + riga * .004 + .001, { mano: .1, spessore: 1.5, forza: .75, luce: true });
      }
    });
    var viso = pt(0, g * 1.36 * (forma.length < 4 ? .75 : forma[0] < 2 ? 2.4 : forma[0] < 3 ? 1.5 : forma[0] > 4 ? .7 : 1.2));
    if (g > 2.4) faccina(f, viso[0], viso[1], g * f.tra(.92, 1.08), t + .03, altro(f, 'umore', UMORI));
  }

  // palo con la testa tonda
  function palo(f, x, base, alto, largo, t) {
    var p = f.tra(-.02, .02) * alto, cima = base - alto, l = largo * 1.25, bordo = [[x - l, base + 2], [x - l + p, cima + l]], k;
    for (k = 1; k < 6; k++) bordo.push([x + p - Math.cos(k * .5236) * l, cima + l - Math.sin(k * .5236) * l]);
    bordo.push([x + l + p, cima + l], [x + l, base + 2]);
    f.linea(bordo, t, { mano: .2, piena: true, spessore: 1.5, forza: .9, tinta: 'legno' });
    if (largo > 3) for (k = 0; k < 3; k++) { var y = base - alto * (.18 + k * .24); f.linea([[x - l * .3 + p * .5, y], [x - l * .2 + p * .5, y - alto * .07]], t + .004, { mano: .3, spessore: 1.1, forza: .4 }); }
  }

  // una vite intera: ceppo cicciotto, tralcio, getti, foglie, uva
  function ceppo(f, x, u, terra, tipo, quando) {
    var i, y0 = terra(x), y1 = y0 - u * .42, t = quando(x), lungo = u * .66, giro = f.r() < .5 ? -1 : 1, storto = f.tra(.028, .05) * u * giro;
    // il ceppo sale a esse, si assottiglia e si piega nel tralcio lungo il filo: una forma sola
    var asse = [[x, y0 + u * .015], [x + storto * .2, y0 - u * .05], [x + storto, y0 - u * .15], [x + storto * .1, y0 - u * .26], [x - storto * .7, y0 - u * .35], [x + u * .035, y1 - u * .012], [x + u * .15, y1 - u * .03], [x + u * .32, y1 + u * .004], [x + u * .5, y1 - u * .012], [x + lungo, y1]];
    var spess = [.088, .058, .046, .05, .04, .034, .023, .019, .015, .009], centro = [], n0 = asse.length;
    for (i = 0; i < (n0 - 1) * 4 + 1; i++) { // curva morbida che passa per i punti dell'asse
      var k0 = Math.min(n0 - 2, Math.floor(i / 4)), h = i / 4 - k0, A = asse[Math.max(0, k0 - 1)], B = asse[k0], C = asse[k0 + 1], D = asse[Math.min(n0 - 1, k0 + 2)];
      centro.push([0, 1].map(function (j) { return .5 * (2 * B[j] + (C[j] - A[j]) * h + (2 * A[j] - 5 * B[j] + 4 * C[j] - D[j]) * h * h + (3 * B[j] - A[j] - 3 * C[j] + D[j]) * h * h * h); }).concat((spess[k0] + (spess[k0 + 1] - spess[k0]) * h) * u));
    }
    function lato(i, d) { var p = centro[Math.max(0, i - 1)], q = centro[Math.min(centro.length - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [centro[i][0] - (q[1] - p[1]) / l * centro[i][2] * d, centro[i][1] + (q[0] - p[0]) / l * centro[i][2] * d]; }
    var bordo = [], cor;
    for (i = 0; i < centro.length; i++) bordo.push(lato(i, 1));
    for (i = centro.length - 1; i >= 0; i--) bordo.push(lato(i, -1));
    f.linea(bordo, t + .006, { mano: .25, morbida: true, chiusa: true, piena: true, spessore: 1.6, forza: .9, tinta: 'tronco' });
    // la corteccia segue la curva, con un nodo
    [[-.45, 2, 7], [.1, 1, 4], [.5, 3, 9], [-.2, 9, 14], [.4, 12, 18], [-.3, 17, 22]].forEach(function (c) { if (tipo === 'inverno' && c[1] < 11 && c[2] > 4) return; cor = []; for (i = c[1]; i <= c[2]; i++) cor.push(lato(i, c[0] + f.tra(-.06, .06))); f.linea(cor, t + .01, { mano: .2, spessore: 1.2, forza: .5 }); });
    if (tipo !== 'inverno') { var nodo = lato(f.r() < .5 ? 8 : 11, giro * .2); f.linea(tondo(nodo[0], nodo[1], u * .013, u * .019), t + .012, { mano: .2, morbida: true, chiusa: true, spessore: 1.3, forza: .7 }); }
    var getti = tipo === 'inverno' ? 4 : 5, folta = tipo === 'estate' || tipo === 'autunno';
    f.fogliame = tipo === 'autunno' ? ['autunno', 'autunno2', 'autunno3'] : tipo === 'primavera' ? ['foglia2', 'nuova', 'nuova'] : null;
    // d'inverno la vite dorme
    if (tipo === 'inverno') faccina(f, centro[9][0], centro[9][1], u * .021, t + .02, 'dorme');
    for (i = 0; i < getti; i++) {
      var gx = x + u * .07 + i * (lungo - u * .07) / (getti - 1), alto = u * (folta ? f.tra(.42, .56) : f.tra(.12, .26)), dx = f.tra(-.05, .05) * u, tg = quando(gx) + .02;
      f.linea([[gx, y1], [gx + dx * .3, y1 - alto * .4], [gx + dx, y1 - alto]], tg, { spessore: 1.5, forza: .8 });
      if (tipo === 'inverno') { f.linea(tondo(gx + dx, y1 - alto, u * .011, u * .014), tg + .01, { morbida: true, chiusa: true, piena: true, spessore: 1.2, tinta: 'tronco' }); continue; }
      var n = folta ? 3 : 2;
      for (var k = 0; k <= n; k++) {
        var q = (k + .6) / (n + .6), g = u * (folta ? f.tra(.082, .108) : f.tra(.042, .062)) * (k === n ? .75 : 1), lato = k % 2 ? 1 : -1;
        foglia(f, gx + dx * q + lato * g * .6, y1 - alto * q, g, -lato * f.tra(.3, 1.1), tg + .01 + k * .006);
      }
      if (folta && (i === 1 || i === 3)) grappolo(f, gx + f.tra(-.02, .02) * u, y1 + u * f.tra(.085, .12), u * f.tra(.031, .035), tg + .05, [gx, y1 + u * .012]);
    }
  }

  // la barbatella appena piantata, accanto alla sua canna
  function piantina(f, bx, by, u, tb) {
    f.linea([[bx + u * .1, by], [bx + u * .105, by - u * .5]], tb, { spessore: 1.6, forza: .7 });
    foglia(f, bx - u * .075, by - u * .3, u * .085, 1.35, tb + .05); foglia(f, bx + u * .085, by - u * .32, u * .078, -1.3, tb + .06);
    f.linea([[bx, by - u * .2], [bx + u * .004, by - u * .3]], tb + .04, { spessore: 2, forza: .95 });
    f.linea([[bx - u * .07, by + u * .012], [bx - u * .06, by - u * .08], [bx - u * .05, by - u * .19], [bx, by - u * .235], [bx + u * .05, by - u * .19], [bx + u * .06, by - u * .08], [bx + u * .07, by + u * .012]], tb + .07, { mano: .3, morbida: true, chiusa: true, piena: true, spessore: 1.6, forza: .95, tinta: 'tronco' });
    faccina(f, bx, by - u * .125, u * .023, tb + .09, 'contento');
  }

  // un filare visto di fianco: u è l'altezza dei pali
  function filare(tipo) {
    return function (f) {
      var w = f.w, base = f.h * .9, u = f.h * .74, quando = function (x) { return Math.max(0, x / w) * .86; };
      var terra = function (x) { return base + Math.sin(x / w * 5 + 1) * u * .025; };
      var fili = [.42, .64, .86], passo = u * 2.5, primo = u * .55, x, i;
      function stagione(x) { return ['inverno', 'primavera', 'estate', 'autunno'][Math.max(0, Math.min(3, Math.floor(x / w * 4)))]; }
      f.u = u; f.terra = terra;
      f.lungo(-5, w + 5, terra, quando, { spessore: 1.2, forza: .75 });
      for (x = 4; x < w; x += f.tra(5, 26)) f.linea([[x, terra(x)], [x + f.tra(-3, 4), terra(x) - f.tra(3, 9)]], quando(x), { mano: .5, spessore: .8, forza: .5 });
      for (x = 0; x < w; x += f.tra(18, 60)) f.linea([[x, terra(x) + f.tra(5, 14)], [x + f.tra(8, 26), terra(x) + f.tra(5, 14)]], quando(x), { spessore: .8, forza: .35 });
      fili.forEach(function (q) {
        f.lungo(-5, w + 5, function (x) { var k = (((x - primo) % passo) + passo) % passo / passo; return terra(x) - u * q + Math.sin(k * Math.PI) * u * .012; }, quando, { spessore: .9, forza: .7 });
      });

      if (tipo !== 'vuoto') for (x = primo - passo + u * .5; x < w + u; x += passo / 3) ceppo(f, x, u, terra, tipo === 'annata' ? stagione(x + u * .3) : tipo, quando);
      for (x = primo; x < w + 20; x += passo) palo(f, x, terra(x) + 2, u, Math.max(3, u * .028), quando(x) + .002);

      if (tipo === 'annata') { // d'autunno cadono le foglie
        f.fogliame = ['autunno', 'autunno2', 'autunno3'];
        for (i = 0; i < w / u * 2.2; i++) { x = w * f.tra(.75, 1); foglia(f, x, terra(x) + f.tra(2, u * .1), u * f.tra(.03, .055), f.tra(-2, 2), quando(x) + .06); }
      }
      if (tipo === 'vuoto') { // una sola barbatella, appena piantata accanto alla sua canna
        var bx = w * (w < 600 ? .66 : .6), by = terra(bx), tb = .9;
        piantina(f, bx, by, u, tb);
        for (i = 0; i < 9; i++) f.linea([[bx + u * f.tra(-.14, .16), by + f.tra(-2, 4)], [bx + u * f.tra(-.1, .14), by - f.tra(1, 6)]], tb + .01, { spessore: .9, forza: .6 });
      }
    };
  }

  // la veduta d'apertura: colline una dietro l'altra, coltivate a pezze, e davanti i tre filari
  function collina(f) {
    var w = f.w, h = f.h, stretto = w < 600, tra = f.tra, i, j, x;
    // profilo di ogni collina, dalla più lontana: altezza di partenza e gobbe [centro, altezza, larghezza]
    var profili = [
      [.37, [[.1, .06, .1], [.5, .09, .14], [.98, .27, .17]]],
      [.45, [[.77, .27, .115], [.24, .11, .13]]],
      [.54, [[.45, .15, .14], [1.03, .19, .14], [.04, .06, .09]]],
      [.68, [[.64, .16, .24], [.02, .05, .12]]]
    ].map(function (c) { return function (x) { return h * c[1].reduce(function (y, g) { return y - g[1] * Math.exp(-Math.pow((x / w - g[0]) / g[2], 2)); }, c[0]) + Math.sin(x * .021 + c[0] * 40) * h * .003; }; });
    var inizio = [0, .08, .2, .34], vista = profili[3], vx = w * .66;
    function ora(liv, x) { return inizio[liv] + .16 * Math.max(0, Math.min(1, x / w)); }
    // un segno resta solo se nessuna collina più vicina lo copre
    function segno(liv, p, o, t) {
      f.liv = liv;
      for (var a = 0; a < p.length; a++) for (var b = liv + 1; b < 4; b++) if (p[a][1] > profili[b](p[a][0]) + h * .1) return;
      if (p[0][0] > -30 && p[0][0] < w + 30) f.linea(p, t === undefined ? ora(liv, p[0][0]) + .03 : t, o);
    }
    profili.forEach(function (y, liv) {
      for (x = -5; x < w + 5; x += 16) segno(liv, [[x, y(x)], [x + 8, y(x + 8) + tra(-.4, .4)], [x + 16, y(x + 16)]], { mano: .2, spessore: [.8, .95, 1.1, 1.25][liv], forza: [.38, .6, .75, .85][liv] }, ora(liv, x));
    });

    function chioma(liv, x, y, r, t, o) { // cespuglio o albero tondo
      var bordo = [], k, n = Math.max(8, Math.min(26, Math.round(r * 1.3)));
      for (k = 0; k < n; k++) { var a = k / n * 6.283, d = r * tra(.84, 1.12); bordo.push([x + Math.cos(a) * d, y - r * .95 + Math.sin(a) * d * .92]); }
      segno(liv, bordo, { tinta: liv > 2 ? 'chioma' : null, morbida: true, mano: .2, piena: true, chiusa: true, spessore: o && o.s || .85, forza: .75 }, t);
      for (k = 0; k < Math.min(60, 3 + r * .9); k++) { var u = tra(-.1, .8) * r, v = tra(-.7, .75) * r; if (u * u + v * v < r * r * .8) segno(liv, [[x + u, y - r * .95 + v], [x + u - r * .06 - 1.5, y - r * .95 + v + r * .08 + 2]], { mano: .3, spessore: .7, forza: .55 }, t + .004); }
    }
    function cipresso(liv, x, y, a, t) {
      var l = a * .13; segno(liv, [[x - l * .5, y], [x - l, y - a * .3], [x - l * .7, y - a * .7], [x, y - a], [x + l * .7, y - a * .7], [x + l, y - a * .3], [x + l * .5, y]], { tinta: 'cipresso', mano: .3, piena: true, chiusa: true, spessore: .85, forza: .8 }, t);
      for (var k = 0; k < a / 2.5; k++) { var q = tra(.05, .85); segno(liv, [[x + tra(-.4, .9) * l * (1 - q * .6), y - a * q], [x + tra(-.2, .6) * l * (1 - q * .6), y - a * q - a * .1]], { mano: .2, spessore: .75, forza: .6 }, t + .003); }
    }
    function casa(liv, x, y, l, a, t) { // facciata, tetto a due falde, finestre
      f.liv = liv;
      var g = a * .42, k, o = { tinta: 'muro', mano: .25, piena: true, chiusa: true, spessore: .95, forza: .9 };
      f.linea([[x, y], [x, y - a], [x + l, y - a], [x + l, y]], t, o);
      f.linea([[x - a * .1, y - a], [x + a * .28, y - a - g], [x + l - a * .28, y - a - g], [x + l + a * .1, y - a]], t + .002, { mano: .25, piena: true, chiusa: true, spessore: .95, forza: .9, tinta: 'tetto' });
      for (k = 1; k < l / 4; k++) f.linea([[x + k * 4, y - a - g * .9], [x + k * 4 - 1.5, y - a - 1]], t + .004, { mano: .25, spessore: .6, forza: .5 });
      var n = Math.max(1, Math.round(l / a / .62)), q = a * .17;
      for (k = 0; k < n; k++) { var fx = x + l * (k + .5) / n; f.linea([[fx - q * .6, y - a * .72], [fx + q * .6, y - a * .72], [fx + q * .6, y - a * .38], [fx - q * .6, y - a * .38]], t + .005, { mano: .15, chiusa: true, spessore: .75, forza: .85, piena: true, tinta: 'scuro' }); }
      for (k = 0; k < a / 3; k++) f.linea([[x + l - 1, y - k * 3], [x + l - a * .16, y - k * 3 - 2]], t + .006, { mano: .2, spessore: .6, forza: .45 });
    }
    // pezza di vigna: filari che scendono (giu) o che seguono la collina
    function pezza(liv, da, a, alto, basso, fitto, giu, storta) {
      var y = profili[liv], x0 = da * w, x1 = a * w, k, d, n;
      if (giu) for (n = Math.round((x1 - x0) / fitto), k = 0; k <= n; k++) for (d = alto * h; d < basso * h; d += 4.2) {
        var ap = 1 + d / h * 1.1, xx = (x0 + x1) / 2 + (x0 + (x1 - x0) * k / n - (x0 + x1) / 2) * ap + storta * d, yy = y(xx) + d;
        segno(liv, [[xx - 1.3, yy], [xx, yy - 2.6], [xx + 1.5, yy - .2]], { mano: .5, spessore: .8, forza: .62 });
      } else for (d = alto * h; d < basso * h; d += fitto * (.7 + d / h * 2.2)) for (x = x0 + tra(0, 5); x < x1; x += 5) {
        var yc = y(x) + d + (x - x0) * storta; segno(liv, [[x, yc], [x + 1.6, yc - 2.8], [x + 4.4, yc - .4]], { mano: .5, spessore: .8, forza: .62 });
      }
    }
    function siepe(liv, da, a, d, r) { for (x = da * w; x < a * w; x += r * tra(1, 1.7)) chioma(liv, x, profili[liv](x) + d * h, r * tra(.7, 1.25), ora(liv, x) + .05); }
    var m = Math.max(3.2, h * .009), u = h * (stretto ? .046 : .05);

    // lontano: solo ombre e qualche bosco
    for (i = 0; i < w / 9; i++) { x = tra(0, w); var yl = profili[0](x) + tra(3, h * .05); segno(0, [[x, yl], [x - 5, yl + tra(5, 10)]], { spessore: .65, forza: .3 }); }
    siepe(0, .9, 1.02, .008, m * .8);
    // collina del paese
    pezza(1, .6, .7, .02, .3, 9, true, -.25); pezza(1, .715, .83, .06, .3, 7, false, .05); pezza(1, .85, .97, .02, .3, 9, true, .3);
    pezza(1, .1, .25, .02, .16, 7.5, false, -.03); pezza(1, .27, .4, .015, .2, 9, true, .3);
    siepe(1, .705, .712, .1, m); siepe(1, .835, .845, .1, m); siepe(1, .02, .09, .02, m);
    siepe(1, .655, .7, .004, m * .9); siepe(1, .85, .885, .004, m * .9);
    var px = w * .77, py = function (x) { return profili[1](x) + 2; }, tp = .27;
    // il paese: tetti ammucchiati e il campanile
    f.liv = 1;
    var cw = u * .42, by = py(px) - u * .3;
    f.linea([[px - cw / 2, by], [px - cw / 2, by - u * 2.1], [px + cw / 2, by - u * 2.1], [px + cw / 2, by]], tp, { tinta: 'muro', mano: .2, piena: true, chiusa: true, spessore: 1, forza: .9 });
    f.linea([[px - cw * .65, by - u * 2.1], [px, by - u * 2.8], [px + cw * .65, by - u * 2.1]], tp + .002, { tinta: 'tetto', mano: .2, piena: true, chiusa: true, spessore: 1, forza: .9 });
    f.linea([[px - cw * .18, by - u * 1.5], [px - cw * .18, by - u * 1.85], [px + cw * .18, by - u * 1.85], [px + cw * .18, by - u * 1.5]], tp + .003, { mano: .1, spessore: .9 });
    for (i = 0; i < 6; i++) f.linea([[px + cw * .45, by - u * (.4 + i * .27)], [px + cw * .1, by - u * (.3 + i * .27)]], tp + .003, { mano: .2, spessore: .65, forza: .5 });
    [[-1.5, .9, .62], [.35, 1.1, .7], [-2.6, 1, .5], [1.5, 1, .52], [-.75, 1.25, .55], [.75, .8, .4]].forEach(function (c, k) { var hx = px + c[0] * u; casa(1, hx, Math.max(py(hx), py(hx + c[1] * u)), c[1] * u, c[2] * u, tp + .01 + k * .006); });
    // colline di mezzo: pezze in versi diversi, noccioleti, una cascina coi cipressi
    pezza(2, .28, .4, .02, .3, 11, true, -.3); pezza(2, .415, .55, .055, .3, 8.5, false, .04); pezza(2, .56, .68, .02, .3, 11, true, .25);
    pezza(2, .86, 1.02, .025, .34, 9, false, -.05); pezza(2, .0, .13, .02, .2, 11, true, .1);
    for (i = 0; i < 5; i++) for (j = 0; j < 7; j++) { x = w * (.15 + j * .02) + i * 5; chioma(2, x, profili[2](x) + h * (.018 + i * .026), m * .85, ora(2, x) + .05); }
    siepe(2, .405, .412, .09, m * 1.2); siepe(2, .555, .562, .08, m * 1.2); siepe(2, .74, .85, .01, m * 1.25);
    var cx2 = w * .455, cy2 = profili[2](cx2) + 4;
    casa(2, cx2, cy2, u * 1.9, u * .8, .4); casa(2, cx2 + u * 1.9, cy2 + 2, u * 1.1, u * .55, .41);
    [-.35, -.75, -1.2, 3.4].forEach(function (q, k) { cipresso(2, cx2 + q * u, profili[2](cx2 + q * u) + 3, u * [1.7, 1.45, 1.6, 1.3][k], .42 + k * .004); });

    f.liv = 3;
    // la collina davanti: strada bianca, cascina in cima, un noce
    function strada(q) { return [vx + w * (.055 + .17 * q + .06 * Math.sin(q * 5.2)), vista(vx + w * .06) + 2 + (h * 1.02 - vista(vx + w * .06)) * Math.pow(q, 1.25), 1.5 + Math.pow(q, 1.4) * Math.min(w, 1100) * .045]; }
    for (i = 0; i < 40; i++) { var sa = strada(i / 40), sb = strada((i + 1.3) / 40); f.linea([[sa[0] - sa[2], sa[1]], [sa[0] + sa[2], sa[1]], [sb[0] + sb[2], sb[1]], [sb[0] - sb[2], sb[1]]], .455 + i * .003, { mano: 0, piena: true, chiusa: true, spessore: .1, forza: .01, tinta: 'muro' }); }
    [-1, 1].forEach(function (l) { for (i = 0; i < 40; i++) { var a = strada(i / 40), b = strada((i + 1) / 40); f.linea([[a[0] + a[2] * l, a[1]], [b[0] + b[2] * l, b[1]]], .46 + i * .003, { mano: .5, spessore: 1.1, forza: .75 }); if (i > 8) for (j = 0; j < 2; j++) f.linea([[a[0] + a[2] * l * 1.1, a[1]], [a[0] + a[2] * l * 1.1 + tra(-2, 4) * l, a[1] - tra(3, 4 + i * .22)]], .47 + i * .003, { mano: .5, spessore: .8, forza: .55 }); } });
    for (i = 0; i < 26; i++) { var qs = strada(tra(.2, 1)); f.linea([[qs[0] + tra(-.6, .6) * qs[2], qs[1]], [qs[0] + tra(-.6, .6) * qs[2] + 4, qs[1] + 1.5]], .57, { mano: .4, spessore: .7, forza: .35 }); }
    f.liv = 3;
    var s = u * (stretto ? .95 : 1.15), hx = vx + w * .06 + s * .7, hy = Math.max(vista(hx), vista(hx + s * 3)) + 2;
    casa(3, hx, hy, s * 2.1, s, .5); casa(3, hx + s * 2.1, hy + 1, s * 1.1, s * .66, .51);
    cipresso(3, hx - s * .3, hy, s * 1.9, .52); chioma(3, hx + s * 3.7, hy + 3, s * .5, .525);
    // il noce
    var nx = w * (stretto ? .95 : .935), ny = h * .9, nr = Math.min(h * .15, w * .13);
    f.linea([[nx - nr * .13, ny], [nx - nr * .07, ny - nr * .5], [nx - nr * .1, ny - nr * 1.1], [nx + nr * .1, ny - nr * 1.1], [nx + nr * .06, ny - nr * .5], [nx + nr * .15, ny]], .55, { tinta: 'legno', mano: .6, piena: true, spessore: 1.3, forza: .9 });
    for (i = 0; i < 8; i++) f.linea([[nx + tra(-.05, .07) * nr, ny - nr * i * .11], [nx + tra(-.05, .07) * nr, ny - nr * (i * .11 + .16)]], .555, { mano: .4, spessore: .75, forza: .5 });
    [[-.5, .95, .55], [.5, 1, .55], [-.2, 1.5, .6], [.35, 1.6, .5], [0, 1.05, .6]].forEach(function (c, k) {
      var ccx = nx + c[0] * nr, ccy = ny - c[1] * nr, r = c[2] * nr, bordo = [];
      for (var q = 0; q < 22; q++) { var a = q / 22 * 6.283, d = r * (q % 2 ? tra(1.02, 1.1) : tra(.9, .97)); bordo.push([ccx + Math.cos(a) * d, ccy + Math.sin(a) * d * .9]); }
      f.linea(bordo, .56 + k * .008, { tinta: 'chioma', morbida: true, mano: .5, piena: true, chiusa: true, spessore: 1, forza: .8 });
      for (q = 0; q < 46; q++) { var an = tra(0, 6.283), dd = Math.sqrt(f.r()) * r * .85, lx = ccx + Math.cos(an) * dd, ly = ccy + Math.sin(an) * dd * .9, g = nr * .045; f.linea([[lx - g, ly], [lx, ly - g], [lx + g, ly - g * .2], [lx, ly + g * .7]], .562 + k * .008, { mano: .6, spessore: .75, forza: lx > ccx ? .7 : .4 }); }
    });
    for (i = 0; i < 24; i++) { x = nx + tra(-1.1, 1) * nr; f.linea([[x, ny + tra(-1, 5)], [x + tra(-2, 3), ny - tra(4, 10)]], .6, { mano: .4, spessore: .8, forza: .55 }); }

    // i tre filari: prospettiva, s è la scala alla distanza data; il più vicino è ancora vuoto
    var fuga = vista(vx) - h * .03, alto = 1.85, occhio = 4, min = h * .0075;
    // sopra il primo filare: un noccioleto in ordine e l'erba
    function sopra(x) { return fuga + (vx - x) * (occhio - alto) / 9 - 14; }
    for (i = 0; i < 6; i++) for (j = 0; j < 30; j++) { x = vx - w * .12 - j * w * .027 - i * 9; var yn = vista(x) + h * (.022 + i * .034), rn = m * (1 + i * .2); if (x > -9 && yn < sopra(x)) chioma(3, x, yn, rn, ora(3, x) + .1); }
    f.liv = 3; f.profili = profili;
    [[9, 'foglie', .5], [4.2, 'foglie', .6], [1.8, 'vuoto', .76]].forEach(function (riga, n) {
      var X = riga[0], max = Math.min((vx + 90) / X, (h + 120) / (occhio - alto));
      function pt(sc, q) { return [vx - X * sc, fuga + (occhio - q) * sc]; }
      function tempo(sc) { return riga[2] + .22 * Math.log(sc / min) / Math.log(max / min); }
      // terra e fili
      [0, .75, 1.2, 1.65].forEach(function (q, k) {
        if (k && riga[1] === 'foglie' && k < 3) return;
        for (var sc = min; sc < max; sc *= 1.09) f.linea([pt(sc, q), pt(sc * 1.09, q)], tempo(sc), { mano: Math.min(.6, sc * .03), spessore: k ? .9 : 1.1, forza: k ? .65 : .7 });
      });
      var lista = [], z;
      for (z = 1 / max; z < 1 / min; z += .0052) lista.push(1 / z);
      // pali, dal più lontano
      function pali(da, a) { lista.forEach(function (sc, k) {
        if (sc < min * 1.4 || sc < da || sc >= a || k % (riga[1] === 'foglie' ? 4 : 2)) return;
        var c = pt(sc, 0), d = pt(sc, alto), t = tempo(sc) + .008;
        if (sc > 16) palo(f, c[0], c[1] + 1, (c[1] - d[1]) * (riga[1] === 'foglie' ? 1.08 : 1), Math.max(1.4, sc * .05), t); else f.linea([c, d], t, { mano: .3, spessore: 1.2, forza: .85 });
      }); }
      lista.reverse();
      if (riga[1] === 'vuoto') {
        pali(0, 1e4);
        var sp = (h * .88 - fuga) / occhio, pp = pt(sp, 0); piantina(f, pp[0] + sp * .75, pp[1], sp * 2.7, .95);
      }
      // le viti: chiome tonde una davanti all'altra, ceppo sotto, foglie e grappoli dove si è abbastanza vicini
      if (riga[1] === 'foglie') for (var sf = min * 1.4, k = 0, prima = 0; sf < max; k++, prima = sf, sf *= 1 + Math.max(.07, .5 / X)) {
        var tf = tempo(sf), giu = pt(sf, 0), cen = pt(sf, 1.32), rx = sf * f.tra(.44, .52), ry = sf * f.tra(.5, .6), bordo = [], nb = sf > 12 ? 18 : 10, q, tono = ['foglia', 'foglia3', 'foglia2'][k % 3];
        pali(prima, sf);
        if (cen[0] < -rx * 2 || cen[1] - ry > h + 20) continue;
        var tw = sf * .055, tx = giu[0], cima = pt(sf, .95);
        f.linea([[tx - tw * 1.5, giu[1]], [tx - tw * .7, giu[1] - sf * .3], [tx - tw * 1.1, giu[1] - sf * .6], [cima[0] - tw * .6, cima[1]], [cima[0] + tw * .6, cima[1]], [tx + tw * .7, giu[1] - sf * .6], [tx + tw, giu[1] - sf * .3], [tx + tw * 1.6, giu[1]]], tf, { mano: sf * .004, morbida: sf > 14, chiusa: true, piena: true, spessore: Math.min(1.6, .7 + sf * .012), forza: .85, tinta: 'tronco' });
        for (q = 0; q < nb; q++) { var an = q / nb * 6.283, dd = q % 2 ? f.tra(1.02, 1.12) : f.tra(.86, .93); bordo.push([cen[0] + Math.cos(an) * rx * dd, cen[1] + Math.sin(an) * ry * dd]); }
        f.linea(bordo, tf + .006, { mano: .2, morbida: true, chiusa: true, piena: true, spessore: Math.min(1.5, .7 + sf * .012), forza: .8, tinta: tono });
        if (sf > 20) { // foglie sparse sulla chioma
          [[-.45, -.4], [.4, -.5], [0, -.05], [-.5, .3], [.5, .25], [.05, .55], [-.05, -.75]].forEach(function (c, j) { if (sf < 40 && j % 2) return; foglia(f, cen[0] + c[0] * rx + f.tra(-.08, .08) * sf, cen[1] + c[1] * ry + f.tra(-.06, .06) * sf, sf * f.tra(.13, .18), f.tra(-1, 1), tf + .01 + j * .002); });
        } else for (q = 0; q < 4; q++) { var lx = cen[0] + f.tra(-.6, .5) * rx, ly = cen[1] + f.tra(-.6, .6) * ry, lg = sf * .1; f.linea([[lx - lg, ly], [lx, ly - lg * .7], [lx + lg, ly]], tf + .008, { mano: .2, spessore: .8, forza: .5 }); }
        if (sf > 13 && k % 2 === 0) grappolo(f, cen[0] + sf * .2, cen[1] + ry * .82, sf * .052, tf + .025);
      }
      // erba tra i filari
      for (i = 0; i < 70; i++) { var se = min * Math.pow(max / min, f.tra(.35, 1)), pe = pt(se, 0), ex = pe[0] + f.tra(-.9, .5) * se, ey = pe[1] + f.tra(.1, .5) * se; f.linea([[ex, ey], [ex + f.tra(-.05, .08) * se, ey - f.tra(.05, .16) * se]], tempo(se) + .01, { mano: .4, spessore: .8, forza: .42 }); }
    });
  }

  var scene = { collina: [collina, 11], annata: [filare('annata'), 23], estate: [filare('estate'), 5], vuoto: [filare('vuoto'), 41] };
  // i colori veri: servono alla veduta e a quello che si vede dentro il mirino
  var tinte = { foglia: '#5a9f56', foglia2: '#7ab863', foglia3: '#478a52', rossa: '#a93f5c', rossa2: '#bb5470', nera: '#8a2c44', nera2: '#9b3a52', viva: '#bf4a5c', viva2: '#cf6272', legno: '#c39a72', tronco: '#a47c60', muro: '#edf3ec', tetto: '#b04a3c', scuro: '#2c4a48', chioma: '#5c9f6c', cipresso: '#2f6f5b', nuova: '#a3d07c', autunno: '#a93b2e', autunno2: '#8f2536', autunno3: '#c9653f' };
  function id(n) { return document.getElementById(n); }
  function lim(v) { return Math.max(0, Math.min(1, v)); }
  function tratto(da, a, v) { v = lim((v - da) / (a - da)); return v * v * (3 - 2 * v); }
  function mix(a, b, v) { return a + (b - a) * v; }

  function Disegno(tela) {
    var nome = tela.dataset.disegno, io = this, larga = 0, alta = 0, fatto = 0, segni = [], colori, peso = 1, foglio;
    var tele = nome === 'collina' ? [].slice.call(tela.parentNode.querySelectorAll('canvas')) : [tela], penne = tele.map(function (t) { return t.getContext('2d'); });
    var vero = tela.dataset.colori !== undefined, apertura = nome === 'collina', annata = nome === 'annata', piantate = [];
    this.tela = tela; this.tele = tele; this.ora = 0; this.meta = 0; this.apertura = apertura; this.vero = vero; this.annata = annata; this.nuove = [];
    this.misura = function () {
      var w = tela.clientWidth, h = tela.clientHeight, cielo = 0; if (!w || (w === larga && h === alta)) return;
      larga = w; alta = h; peso = apertura ? 1 : Math.max(1, Math.min(1.45, h / 270));
      var d = Math.min(apertura && w > 1000 ? 1.5 : 2, devicePixelRatio || 1, 12000 / w), stile = getComputedStyle(tela), v = function (n) { return stile.getPropertyValue(n).trim(); };
      if (apertura) { // le colline cominciano sotto il titolo
        var sotto = document.querySelector(w < 720 ? '.inizio .testo p' : 'h1'); cielo = Math.min(h * .6, sotto.offsetTop + sotto.offsetHeight + (w < 720 ? 6 : 0));
      }
      penne.forEach(function (c, l) { tele[l].width = w * d; tele[l].height = h * d; c.setTransform(d, 0, 0, d, 0, cielo * d); c.lineCap = c.lineJoin = 'round'; });
      var matita = grafite(penne[0], vero ? '#2b2420' : v('--matita'));
      colori = { carte: apertura ? [v('--c0'), v('--c1'), v('--c2'), v('--c3')] : [v('--carta')], matita: matita, viso: vero || annata || apertura ? '#2a0d16' : v('--matita'), uva: vero ? matita : grafite(penne[0], v('--uva')) };
      foglio = Foglio(w, h - cielo, scena()[1]); scena()[0](foglio);
      segni = ordina(foglio.segni); fatto = 0;
      if (apertura) foglio.profili.forEach(function (y, l) { // ogni collina è un campo di colore pieno
        var c = penne[l]; c.fillStyle = colori.carte[l]; c.beginPath(); c.moveTo(0, h);
        for (var x = 0; x <= w + 8; x += 8) c.lineTo(x, y(x)); c.lineTo(w + 8, h); c.fill();
      });
      if (vero) { var c = penne[0], base = foglio.terra(0); c.fillStyle = '#bfe0e3'; c.fillRect(0, 0, w, h); c.fillStyle = '#93bf8c'; c.beginPath(); c.moveTo(0, base); for (var x = 0; x <= w + 8; x += 8) c.lineTo(x, base - foglio.u * (.42 + .13 * Math.sin(x / w * 7))); c.lineTo(w, base); c.fill(); c.fillStyle = '#b9835c'; c.fillRect(0, base - 2, w, h); }
      if (apertura) { io.cima = function (x) { return cielo + Math.min.apply(null, foglio.profili.map(function (y) { return y(x); })); }; luci(w, h, cielo); }
      io.nuove = []; piantate.forEach(function (q, i) { vite(q, i).segni.forEach(segna); }); // chi ha già piantato ritrova le sue viti
      io.traccia();
    };
    // di sera si accendono le finestre: un disegno per collina, così seguono il loro movimento
    function luci(w, h, cielo) {
      var as = cielo_(), righe = [[0, 0, w, 90], [as[0] - as[2] * 1.4, as[1] - as[2] * 1.4, as[0] + as[2] * 1.4, as[1] + as[2] * 1.4]].concat([].map.call(apre.querySelectorAll('h1 i,p,a'), function (e) { return [e.offsetLeft - 10, e.offsetTop - 6, e.offsetLeft + e.offsetWidth + 10, e.offsetTop + e.offsetHeight + 6]; }));
      function sullaScritta(x, y) { return righe.some(function (q) { return x > q[0] && x < q[2] && y > q[1] && y < q[3]; }); }
      var rnd = dado(9), svg = tela.parentNode.querySelectorAll(':scope > svg'), d = ['', '', '', ''], k;
      segni.forEach(function (s) { if (s.tinta === 'scuro') d[s.l] += 'M' + s.p.map(function (q) { return q[0].toFixed(1) + ' ' + (q[1] + cielo).toFixed(1); }).join('L') + 'Z'; });
      for (k = 0; k < w / 16; k++) { var x = rnd() * w, y = rnd() * h * .62, g = .6 + rnd() * 1.1; if (!sullaScritta(x, y) && y < cielo + foglio.profili[0](x) - 12) d[0] += 'M' + (x - g).toFixed(1) + ' ' + y.toFixed(1) + 'a' + g + ' ' + g + ' 0 1 0 ' + 2 * g + ' 0a' + g + ' ' + g + ' 0 1 0 ' + -2 * g + ' 0'; }
      for (k = 0; k < 4; k++) { svg[k].setAttribute('viewBox', '0 0 ' + w + ' ' + h); svg[k].innerHTML = '<path d="' + d[k] + '"/>'; }
      io.luci = svg;
    }
    function scena() { return scene[nome]; }
    function ordina(l) { return l.map(function (s, i) { s.i = i; return s; }).sort(function (a, b) { return a.t - b.t || a.i - b.i; }); }
    function segna(s) {
      var c = penne[s.l] || penne[0], p = s.p, i, n = p.length; c.beginPath();
      if (s.morbida) { for (i = 0; i <= n; i++) { var q = p[i % n], z = p[(i + 1) % n], m = [(q[0] + z[0]) / 2, (q[1] + z[1]) / 2]; if (i) c.quadraticCurveTo(q[0], q[1], m[0], m[1]); else c.moveTo(m[0], m[1]); } }
      else if (s.chiusa || s.piena || n < 3) { c.moveTo(p[0][0], p[0][1]); for (i = 1; i < n; i++) c.lineTo(p[i][0], p[i][1]); if (s.chiusa) c.closePath(); }
      else { c.moveTo(p[0][0], p[0][1]); for (i = 1; i < n - 1; i++) { var e = i === n - 2; c.quadraticCurveTo(p[i][0], p[i][1], e ? p[n - 1][0] : (p[i][0] + p[i + 1][0]) / 2, e ? p[n - 1][1] : (p[i][1] + p[i + 1][1]) / 2); } }
      if (s.piena) { c.globalAlpha = 1; c.fillStyle = (vero || annata || apertura) && tinte[s.tinta] || colori.carte[s.l] || colori.carte[0]; c.fill(); }
      if (s.guancia || s.luce) { // guance e riflessi: colore vero se c'è, altrimenti quello dell'uva
        var tinto = vero || annata || apertura; c.globalAlpha = s.guancia ? (tinto ? .9 : .45) : (tinto ? .5 : 0);
        if (s.guancia) { c.fillStyle = tinto ? '#f4998f' : colori.uva; c.fill(); } else { c.strokeStyle = '#fff'; c.lineWidth = s.s * peso; c.stroke(); }
        return;
      }
      if (s.punto) { c.globalAlpha = 1; c.fillStyle = colori.viso; c.fill(); return; }
      c.globalAlpha = s.a; c.lineWidth = s.s * peso; c.strokeStyle = s.viso ? colori.viso : s.uva ? colori.uva : colori.matita; c.stroke();
    }
    this.traccia = function () { for (; fatto < segni.length && (segni[fatto].t <= io.ora || io.ora >= 1); fatto++) segna(segni[fatto]); };
    // una vite nuova, dove tocca chi legge
    function vite(q, i) {
      var f = Foglio(larga, alta, 100 + i * 7), x = q * larga, u = foglio.u;
      ceppo(f, x - u * .33, u, foglio.terra, 'estate', function (z) { return .25 * Math.abs(z - x + u * .33) / u; });
      var l = ordina(f.segni), fine = l[l.length - 1].t; l.forEach(function (s) { s.t /= fine; }); return { segni: l, i: 0, ora: 0 };
    }
    this.pianta = function (q) { if (piantate.length > 30) return; piantate.push(q); io.nuove.push(vite(q, piantate.length - 1)); sveglia(); };
    this.cresci = function (dt) {
      io.nuove = io.nuove.filter(function (n) { n.ora = calmo ? 1 : n.ora + dt / 2.6; for (; n.i < n.segni.length && (n.segni[n.i].t <= n.ora || n.ora >= 1); n.i++) segna(n.segni[n.i]); return n.ora < 1; });
      return io.nuove.length;
    };
  }

  if (!calmo) document.documentElement.classList.add('mosso');
  var disegni = [].map.call(document.querySelectorAll('canvas[data-disegno]'), function (c) { return new Disegno(c); }), giro = 0, prima = 0;
  function trova(n, vero) { return disegni.filter(function (d) { return d.tela.dataset.disegno === n && d.vero === !!vero; })[0]; }
  var veduta = trova('collina'), estate = trova('estate'), aColori = trova('estate', true), vuoto = trova('vuoto');

  var pronto = false; // finché i disegni non sono misurati, nessun fotogramma
  function sveglia() { if (pronto && !giro) { prima = 0; giro = requestAnimationFrame(passo); } }
  function mete() {
    var vh = innerHeight, fine = scrollY + vh >= document.documentElement.scrollHeight - 4;
    disegni.forEach(function (d) {
      if (d.annata && !calmo && !fine) return; // la disegna chi cammina
      var r = d.tela.getBoundingClientRect();
      var m = calmo || d.apertura || fine ? 1 : d.vero ? (r.top < vh * 1.3 ? 1 : 0) : (vh * .92 - r.top) / (vh * .62);
      d.meta = Math.max(d.meta, lim(m));
    });
    sveglia();
  }
  function passo(ora) {
    var dt = prima ? Math.min(.05, (ora - prima) / 1000) : .016, ancora = false; prima = ora; giro = 0;
    function prova_(f) { try { if (f()) ancora = true; } catch (e) { console.error(e); } } // un effetto che si rompe non ferma gli altri
    disegni.forEach(function (d) {
      if (d.cresci(dt)) ancora = true;
      if (d.ora >= d.meta) return;
      if (calmo || d.vero) d.ora = d.meta;
      else if (d.apertura) d.ora = Math.min(1, d.ora + dt / 4);
      else d.ora = d.meta - d.ora < .004 ? d.meta : d.ora + (d.meta - d.ora) * Math.min(1, dt * 5);
      d.traccia(); if (d.ora < d.meta) ancora = true;
    });
    id('titolo-foto').style.setProperty('--g', Math.round(mix(300, 880, estate.ora)));
    prova_(function () { return !calmo && telefono(dt); });
    prova_(function () { return !calmo && cammina(dt); });
    prova_(function () { return scrivi(ora); });
    prova_(function () { return mirino(ora, dt); });
    if (ancora && !giro) giro = requestAnimationFrame(passo);
  }

  // 1. Il paesaggio entra in un telefono: scorrendo, la veduta si rimpicciolisce e diventa un sito
  var inizio = document.querySelector('.inizio'), fermo = inizio.querySelector('.fermo'), quadro = fermo.querySelector('.scena'), apre = fermo.querySelector('.testo'), tel = fermo.querySelector('.telefono'), dice = fermo.querySelector('.sito'), titolo = id('titolo-sito');
  // sole e luna: nel cielo libero accanto al titolo, poi tra il pulsante e le colline dentro il telefono
  var astri = [].slice.call(quadro.querySelectorAll('.astro')), h1 = apre.querySelector('h1');
  function cielo_() {
    var W = fermo.clientWidth, H = innerHeight, r = W < 720 ? W * .085 : Math.min(W * .042, 90);
    return [W < 720 ? W * .84 : W * .9, W < 720 ? h1.offsetTop + h1.offsetHeight * .2 : H * (W > H ? .235 : .16), r];
  }
  function splende(e, x1) {
    var a = cielo_(), r1 = a[2] * .8, x = e ? mix(a[0], x1, e) : a[0], y = e ? mix(a[1], veduta.cima(x1) - r1 * 1.7, e) : a[1], s = mix(a[2], r1, e) / 26;
    astri.forEach(function (d) { d.style.transform = 'translate(' + (x - 50) + 'px,' + (y - 50) + 'px) scale(' + s + ')'; });
  }
  var p = 0, su = 0, vento = 0, ventoMeta = 0, visto = -1;
  function telefono(dt) {
    var W = fermo.clientWidth, H = fermo.clientHeight, corsa = inizio.offsetHeight - H, meta = lim((scrollY - inizio.offsetTop) / corsa);
    p = Math.abs(meta - p) < .0008 ? meta : p + (meta - p) * Math.min(1, dt * 9);
    su = Math.min(1, su + dt / 2.6); vento += (ventoMeta - vento) * Math.min(1, dt * 3);
    var firma = p + su * 7 + vento * 100 + W * 1e3 + H; if (firma === visto) return false; visto = firma;
    var stretto = W < 720, ph = stretto ? H * .52 : Math.min(H * .8, 760), pw = ph * .49, cx = stretto ? W / 2 : W * .76, cy = stretto ? H * .085 + ph / 2 : H * .51;
    var e = tratto(.05, .5, p), sf = Math.max(ph / H, pw / W), s = mix(1, sf, e), mw = mix(W, pw / sf, e) / 2, mh = mix(H, ph / sf, e) / 2;
    var fx = Math.max(mw, Math.min(W - mw, mix(W / 2, W * .74, e))), fy = H - mh, tx = mix(W / 2, cx, e), ty = mix(H / 2, cy, e);
    quadro.style.transform = 'translate(' + (tx - fx * s) + 'px,' + (ty - fy * s) + 'px) scale(' + s + ')';
    quadro.style.clipPath = 'inset(' + (fy - mh) + 'px ' + (W - fx - mw) + 'px ' + (H - fy - mh) + 'px ' + (fx - mw) + 'px round ' + pw * .12 * e / s + 'px)';
    if (veduta.cima) splende(e, W * (stretto ? .5 : .74) - pw / sf * (W > H ? .24 : .32));
    var sale = Math.pow(1 - su, 3);
    veduta.tele.forEach(function (t, l) { veduta.luci[l].style.transform = t.style.transform = 'translate3d(' + vento * (l + 1) * -Math.min(5, W * .006) + 'px,' + (sale * (40 + l * 55) + (3 - l) * 26 * tratto(0, .5, p)) + 'px,0)'; });
    var via = tratto(.03, .18, p); apre.style.opacity = 1 - via; apre.style.transform = 'translateY(' + -70 * via + 'px)'; apre.style.visibility = via === 1 ? 'hidden' : '';
    tel.style.cssText = 'width:' + pw + 'px;height:' + ph + 'px;left:' + (cx - pw / 2) + 'px;top:' + (cy - ph / 2) + 'px;border-radius:' + pw * .12 + 'px;font-size:' + pw / 17 + 'px;opacity:' + tratto(.44, .53, p);
    [].forEach.call(tel.children, function (c, i) { var a = tratto(.49 + i * .035, .59 + i * .035, p); c.style.opacity = a; c.style.transform = 'translateY(' + 14 * (1 - a) + 'px)'; });
    var d = tratto(.26, .46, p); dice.style.opacity = d; dice.style.transform = 'translateY(' + 60 * (1 - d) + 'px)'; titolo.style.setProperty('--g', Math.round(mix(120, 640, tratto(.28, .8, p))));
    return p !== meta || su < 1 || Math.abs(ventoMeta - vento) > .002;
  }
  if (matchMedia('(hover:hover)').matches) fermo.addEventListener('pointermove', function (e) { ventoMeta = e.clientX / innerWidth * 2 - 1; sveglia(); });

  // L'annata: scorrendo si cammina lungo il filare, e il cielo cambia stagione
  var annata = document.querySelector('.annata'), fila = annata.querySelector('.fila'), nastro = annata.querySelector('.nastro'), anno = trova('annata'), q = 0, qVisto = -1;
  var cieli = [[183, 220, 212], [142, 202, 189], [103, 181, 154], [232, 164, 148]];
  function cammina(dt) {
    var W = fila.clientWidth, meta = lim((scrollY - annata.offsetTop) / (annata.offsetHeight - fila.clientHeight));
    q = Math.abs(meta - q) < .0004 ? meta : q + (meta - q) * Math.min(1, dt * 8);
    var arrivo = lim((innerHeight * .85 - annata.offsetTop + scrollY) / (innerHeight * .8)), firma = q + W + arrivo * 9;
    if (firma === qVisto) return false; qVisto = firma;
    nastro.style.transform = 'translate3d(' + -3 * W * q + 'px,0,0)';
    anno.meta = Math.max(anno.meta, q > .995 ? 1 : (3 * q + .96 * arrivo) / 4 * .86 + .04 * arrivo);
    var k = Math.min(2.999, q * 3), i = Math.floor(k), v = tratto(.25, .85, k - i);
    fila.style.background = 'rgb(' + cieli[i].map(function (c, n) { return Math.round(mix(c, cieli[i + 1][n], v)); }).join() + ')';
    return true;
  }

  // 2. Il mirino: dentro, il disegno prende colore. Un tocco e resta la foto
  var pieno = 0, pienoMeta = 0;
  var campo = document.querySelector('.campo'), vetro = campo.querySelector('.mirino'), provini = document.querySelectorAll('.provini canvas'), inVista = false, dove = [.5, .45], verso = [.5, .45], libero = 0, scatti = 0, fermata = '';
  new IntersectionObserver(function (v) { inVista = v[0].isIntersecting; sveglia(); }).observe(campo);
  function misure() { var W = campo.clientWidth, H = campo.clientHeight, a = Math.min(H * .74, W * .46), l = a * 1.5; if (l > W * .8) { l = W * .8; a = l / 1.5; } l = mix(l, W - 28, pieno); a = mix(a, H - 28, pieno); return { W: W, H: H, l: l, a: a, x: 14 + lim((dove[0] * W - l / 2 - 14) / Math.max(1, W - l - 28)) * (W - l - 28), y: 14 + lim((dove[1] * H - a / 2 - 14) / Math.max(1, H - a - 28)) * (H - a - 28) }; }
  function mirino(ora, dt) {
    if (!inVista) return false;
    if (!calmo && ora > libero) verso = [.5 + .33 * Math.sin(ora / 3100), .5 + .2 * Math.sin(ora / 1900)];
    var k = calmo ? 1 : Math.min(1, dt * 6); dove = [mix(dove[0], verso[0], k), mix(dove[1], verso[1], k)];
    pieno = Math.abs(pienoMeta - pieno) < .002 || calmo ? pienoMeta : pieno + (pienoMeta - pieno) * Math.min(1, dt * 5);
    var m = misure(), nuova = [m.x, m.y, m.l].map(Math.round).join();
    if (nuova !== fermata) {
      fermata = nuova; vetro.style.cssText = 'width:' + m.l + 'px;height:' + m.a + 'px;transform:translate(' + m.x + 'px,' + m.y + 'px)';
      aColori.tela.style.clipPath = 'inset(' + m.y + 'px ' + (m.W - m.x - m.l) + 'px ' + (m.H - m.y - m.a) + 'px ' + m.x + 'px)';
    }
    return !calmo;
  }
  function punta(e) { var r = campo.getBoundingClientRect(); verso = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; libero = performance.now() + 3500; sveglia(); }
  function scatta() {
    var m = misure(), t = aColori.tela, d = t.width / t.clientWidth, c = provini[scatti++ % provini.length]; c.width = 480; c.height = 320;
    c.getContext('2d').drawImage(t, m.x * d, m.y * d, m.l * d, m.a * d, 0, 0, 480, 320); c.classList.add('fatta'); parla(id('scatta').querySelector('span'), 'Fatta', 'Scattate');
    if (calmo) return;
    vetro.firstElementChild.animate([{ opacity: .95 }, { opacity: 0 }], { duration: 520, easing: 'ease-out' });
    c.animate([{ opacity: 0, transform: 'translateY(-40px) scale(1.12)' }, { opacity: 1, transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.16,1,.3,1)' });
  }
  campo.addEventListener('pointermove', punta);
  campo.addEventListener('click', function (e) { punta(e); setTimeout(scatta, calmo ? 0 : 380); });
  id('scatta').addEventListener('click', function () { libero = performance.now() + 1200; verso = dove.slice(); scatta(); });

  // L'upupa: dal pulsante ai contatti in un volo solo, mentre un velo copre il salto di pagina
  var posatoio = document.querySelector('.posatoio'), arrivo = document.querySelector('.arrivo'), contatti = id('contatti'), inViaggio = false;
  posatoio.addEventListener('click', function (e) {
    if (calmo) { arrivo.classList.add('qui'); return; }
    e.preventDefault(); if (inViaggio) return; inViaggio = true;
    var ferma = posatoio.querySelector('svg'), da = ferma.getBoundingClientRect(), chi = document.createElement('div'), velo = document.createElement('div'), t0 = 0, saltato = false;
    chi.innerHTML = ferma.outerHTML.replace(/(id="|url\(#)([alv]+)1/g, '$1$29'); chi.className = 'viaggio in-volo'; velo.className = 'velo';
    document.body.appendChild(velo); document.body.appendChild(chi); ferma.style.visibility = 'hidden'; arrivo.classList.remove('qui');
    var base = chi.getBoundingClientRect().width;
    function vola(ora) {
      if (!t0) t0 = ora; var t = lim((ora - t0) / 2500), W = innerWidth, H = innerHeight;
      if (t > .46 && !saltato) { saltato = true; contatti.scrollIntoView({ behavior: 'instant' }); chi.classList.add('buia'); mete(); }
      velo.style.opacity = tratto(.16, .42, t) - tratto(.52, .8, t);
      var a = saltato ? arrivo.getBoundingClientRect() : { left: W * .7, top: H * .5, width: da.width }, m = t * t * (3 - 2 * t);
      var cx = W * .5, x, y;
      if (!saltato) { x = mix(da.left, cx, m * 1.05) ; y = mix(da.top, H * .24, Math.sin(m * Math.PI / 2 * 1.9)); fermo_ = [x, y]; }
      else { var z = tratto(.46, 1, t); x = mix(fermo_[0], a.left, z); y = mix(fermo_[1], a.top, z * z) + Math.sin(z * Math.PI) * -H * .04; }
      var s = mix(da.width, a.width, m) / base * (1 + .35 * Math.sin(m * Math.PI));
      chi.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')';
      if (t < 1) return requestAnimationFrame(vola);
      arrivo.classList.add('qui'); chi.remove(); velo.remove(); ferma.style.visibility = ''; inViaggio = false; contatti.focus({ preventScroll: true });
    }
    var fermo_ = [da.left, da.top];
    requestAnimationFrame(vola);
  });

  // Le scritte cambiano una lettera alla volta e il pulsante si allarga da solo
  function muta(el, testo) {
    if (el.dataset.testo === testo) return; el.dataset.testo = testo;
    if (calmo || !el.offsetWidth) { el.textContent = testo; return; }
    var blocco = getComputedStyle(el).display === 'block', prima = el.getBoundingClientRect(), scala = prima.width / (el.offsetWidth || 1);
    el.innerHTML = ''; testo.split(' ').forEach(function (parola, i) {
      if (i) el.appendChild(document.createTextNode(blocco ? ' ' : '\u00a0')); var w = document.createElement('span'); w.style.cssText = 'display:inline-block;white-space:nowrap'; el.appendChild(w);
      parola.split('').forEach(function (l) { var s = document.createElement('span'); s.textContent = l; s.style.display = 'inline-block'; w.appendChild(s); });
    });
    [].forEach.call(el.querySelectorAll('span span'), function (s, i) { s.animate([{ opacity: 0, transform: 'translateY(.55em)', filter: 'blur(5px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 460, delay: i * 16, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }); });
    if (!blocco) el.animate([{ width: prima.width / scala + 'px' }, { width: el.offsetWidth + 'px' }], { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' });
  }
  function parla(b, detto, poi) { muta(b, detto); clearTimeout(b.attesa); b.attesa = setTimeout(function () { muta(b, poi); }, 1500); }
  function interruttore(b, fa) { b.addEventListener('click', function () { var si = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', si); fa(si); }); }
  interruttore(id('ora'), function (si) { fermo.classList.toggle('notte', si); document.querySelector('header').classList.toggle('notte', si); muta(id('ora').querySelector('em'), si ? 'Sera' : 'Giorno'); muta(id('frase'), si ? 'Cenare sotto le stelle' : 'Svegliarsi tra le vigne'); });
  interruttore(id('colori'), function (si) { pienoMeta = si ? 1 : 0; sveglia(); });

  // 3. Il sito da comporre: ogni interruttore accende un pezzo
  var finto = document.querySelector('.finto'), figure = finto.querySelectorAll('canvas'), prova = false;
  new IntersectionObserver(function (v) { prova = v[0].isIntersecting; if (prova) { [estate, aColori].forEach(function (d) { d.meta = 1; }); sveglia(); setTimeout(ritratti, 60); setTimeout(ritratti, 1600); } }, { rootMargin: '30%' }).observe(finto);
  function ritratti() {
    [estate, aColori].forEach(function (d, i) {
      var t = d.tela, c = figure[i], r = c.clientWidth / c.clientHeight, k = t.width / t.clientWidth, a = t.height * .86, l = Math.min(t.width, a * r); a = l / r;
      c.width = c.clientWidth * 2; c.height = c.clientHeight * 2; if (c.width && t.width) c.getContext('2d').drawImage(t, Math.min(t.width - l, 40 * k), t.height * .97 - a, l, a, 0, 0, c.width, c.height);
    });
  }
  [].forEach.call(document.querySelectorAll('[data-pezzo]'), function (b) {
    interruttore(b, function (si) {
      finto.toggleAttribute('data-' + b.dataset.pezzo, si); var en = finto.hasAttribute('data-lingua'), wa = finto.hasAttribute('data-whatsapp');
      muta(finto.querySelector('strong'), en ? 'Wake up in the vineyard' : 'Svegliarsi tra le vigne');
      muta(finto.querySelector('.chiama'), en ? (wa ? 'Book on WhatsApp' : 'Call us') : wa ? 'Prenotate su WhatsApp' : 'Chiamate');
    });
  });

  // 4. Il terzo filare lo pianta chi legge
  var posti = [.3, .82, .16, .46, .94, .05, .7];
  vuoto.tela.addEventListener('click', function (e) { var r = vuoto.tela.getBoundingClientRect(); vuoto.pianta((e.clientX - r.left) / r.width); });
  id('pianta').addEventListener('click', function () { var b = this; b.classList.add('versa'); setTimeout(function () { b.classList.remove('versa'); }, 1900); vuoto.pianta(posti.length ? posti.shift() : Math.random()); parla(this.querySelector('span'), 'Sta crescendo', 'Piantate una vite'); });

  // 5. L'insegna: il peso di ogni lettera segue il puntatore, altrimenti la attraversa un'onda lenta
  var insegna = document.querySelector('.insegna'), lettere = [].slice.call(insegna.querySelectorAll('span')), pesi = lettere.map(function () { return 300; }), punto = null, insegnaVista = false;
  new IntersectionObserver(function (v) { insegnaVista = v[0].isIntersecting; sveglia(); }).observe(insegna);
  insegna.addEventListener('pointermove', function (e) { punto = e.clientX; });
  insegna.addEventListener('pointerleave', function () { punto = null; });
  function scrivi(ora) {
    if (!insegnaVista || calmo) return false;
    var r = insegna.getBoundingClientRect(), x = punto === null ? r.left + r.width * (.5 + .62 * Math.sin(ora / 2600)) : punto;
    lettere.forEach(function (l, i) {
      var c = r.left + r.width * (i + .5) / lettere.length, d = (c - x) / (r.width * .17);
      pesi[i] += (180 + 720 * Math.exp(-d * d) - pesi[i]) * .09; l.style.fontWeight = Math.round(pesi[i]);
    });
    return true;
  }

  var attesa;
  function tutto() { if (!calmo) annata.style.height = fila.clientHeight + 3 * fila.clientWidth * (fila.clientWidth < 720 ? 1.7 : 1) + 'px';
    disegni.forEach(function (d) { d.misura(); }); pronto = true; visto = qVisto = -1; if (calmo) splende(0, 0); fermata = ''; mete(); if (prova) ritratti(); }
  addEventListener('scroll', mete, { passive: true });
  addEventListener('resize', function () { clearTimeout(attesa); attesa = setTimeout(tutto, 150); });
  // il titolo decide dove cominciano le colline: si aspetta il carattere giusto, ma non troppo
  var via = false; function parti() { if (!via) { via = true; tutto(); } }
  document.fonts.load('600 40px Ysabeau').then(parti, parti); setTimeout(parti, 1200);
})();
