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
      f.pali = [];
      for (x = primo; x < w + 20; x += passo) { f.pali.push([x, terra(x) + 2 - u - Math.max(3, u * .028) * .1]); palo(f, x, terra(x) + 2, u, Math.max(3, u * .028), quando(x) + .002); }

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
    function nocciolo(liv, x, y, r, t) { // cespo di fusti che si aprono, chioma larga, nocciole a coppie
      var bordo = [], k, n = Math.max(9, Math.min(20, Math.round(r * 1.2)));
      [-.42, -.15, .15, .42].forEach(function (d) { segno(liv, [[x + d * r * .3, y], [x + d * r * .7, y - r * .5], [x + d * r * 1.3, y - r * 1.05]], { mano: .1, spessore: Math.max(.9, r * .085), forza: .85 }, t); });
      for (k = 0; k < n; k++) { var a = k / n * 6.283, d = r * (k % 2 ? 1.08 : .92); bordo.push([x + Math.cos(a) * d * 1.08, y - r * 1.42 + Math.sin(a) * d * .82]); }
      segno(liv, bordo, { tinta: ['nocciolo', 'nocciolo2'][Math.floor(tra(0, 2))], morbida: true, mano: .15, piena: true, chiusa: true, spessore: .9, forza: .8 }, t + .001);
      if (r > 6) [[-.45, .1], [.4, -.2], [.05, .4], [-.1, -.35]].forEach(function (c, i) { var nx = x + c[0] * r, ny = y - r * 1.42 + c[1] * r; [-1, 1].forEach(function (l) { segno(liv, tondo(nx + l * r * .1, ny, r * .115, r * .13), { tinta: 'nocciola', morbida: true, mano: 0, piena: true, chiusa: true, spessore: .7, forza: .8 }, t + .002); }); });
      else for (k = 0; k < 2; k++) segno(liv, [[x - r * .4 + k * r * .5, y - r * 1.5], [x - r * .2 + k * r * .5, y - r * 1.3]], { mano: .1, spessore: .7, forza: .5 }, t + .002);
    }
    function cipresso(liv, x, y, a, t) {
      var l = a * .13; segno(liv, [[x - l * .5, y], [x - l, y - a * .3], [x - l * .7, y - a * .7], [x, y - a], [x + l * .7, y - a * .7], [x + l, y - a * .3], [x + l * .5, y]], { tinta: 'cipresso', mano: .3, piena: true, chiusa: true, spessore: .85, forza: .8 }, t);
      for (var k = 0; k < a / 2.5; k++) { var q = tra(.05, .85); segno(liv, [[x + tra(-.4, .9) * l * (1 - q * .6), y - a * q], [x + tra(-.2, .6) * l * (1 - q * .6), y - a * q - a * .1]], { mano: .2, spessore: .75, forza: .6 }, t + .003); }
    }
    var case_ = 0;
    function casa(liv, x, y, l, a, t) { // muri pastello, tetto di coppi, persiane, porta ad arco, camino che fuma
      f.liv = liv;
      var y0 = profili[liv](x), y1 = profili[liv](x + l), k, n = case_++; y = Math.max(y0, y1) + 2 - Math.min(Math.abs(y0 - y1), a * .3);
      var g = a * .5, grande = a > 26, media = a > 13, r = a * .07, pers = ['persiana', 'corallo', 'persiana2'][n % 3];
      function forma(p, tinta, dt, o) { o = o || {}; f.linea(p, t + dt, { mano: o.mano || 0, piena: true, chiusa: true, spessore: o.s || .95, forza: .9, tinta: tinta, morbida: o.morbida }); }
      // i muri scendono fino alla collina, anche dove pende, e l'erba copre l'attacco
      var suolo = [], sotto = []; for (k = 0; k <= 8; k++) { var gx = x - a * .12 + (l + a * .24) * k / 8, gy = Math.max(y, profili[liv](gx) + 2); suolo.push([gx, gy]); sotto.unshift([gx, gy + a * .45]); }
      if (media) { // il camino, e un filo di fumo che finisce in un cuore
        var cx = x + l * .74, cy = y - a - g; forma([[cx - a * .08, cy + g * .5], [cx - a * .08, cy - a * .2], [cx + a * .08, cy - a * .2], [cx + a * .08, cy + g * .5]], ['muro', 'muro2', 'muro3', 'muro4'][n % 4], 0); forma([[cx - a * .12, cy - a * .18], [cx - a * .12, cy - a * .26], [cx + a * .12, cy - a * .26], [cx + a * .12, cy - a * .18]], 'tetto', .0002);
        if (grande) { f.linea([[cx, cy - a * .32], [cx + a * .12, cy - a * .46], [cx - a * .04, cy - a * .6], [cx + a * .1, cy - a * .74]], t + .012, { mano: 0, spessore: 1.2, forza: .7 });
          var cu = [], kx = cx + a * .12, ky = cy - a * .93; for (k = 0; k < 18; k++) { var an = k / 18 * 6.283; cu.push([kx + Math.pow(Math.sin(an), 3) * a * .13, ky - (13 * Math.cos(an) - 5 * Math.cos(2 * an) - 2 * Math.cos(3 * an) - Math.cos(4 * an)) / 16 * a * .13]); } forma(cu, 'corallo', .013); }
      }
      var fondo = Math.max(suolo[1][1], suolo[7][1]) + a * .1;
      forma([[x, fondo], [x, y - a], [x + l, y - a], [x + l, fondo]], ['muro', 'muro2', 'muro3', 'muro4'][n % 4], .0004);
      forma([[x - a * .14, y - a + r], [x - a * .1, y - a - r * .6], [x + a * .2, y - a - g + r * .4], [x + a * .34, y - a - g], [x + l - a * .34, y - a - g], [x + l - a * .2, y - a - g + r * .4], [x + l + a * .1, y - a - r * .6], [x + l + a * .14, y - a + r]], n % 3 === 1 ? 'tetto2' : 'tetto', .002);
      // file di coppi
      for (var fila = 1; fila < (grande ? 4 : media ? 3 : 2); fila++) { var qf = fila / (grande ? 4 : media ? 3 : 2), fy = y - a - g * (1 - qf), rientro = a * .34 * (1 - qf), passo = a * (grande ? .13 : .2); for (var tx = x + rientro + passo * (fila % 2) * .5; tx < x + l - rientro - passo; tx += passo) f.linea([[tx, fy], [tx + passo * .5, fy + passo * .5], [tx + passo, fy]], t + .003, { mano: 0, spessore: .75, forza: .55 }); }
      // porta al centro, finestre ai lati
      var posti = Math.max(1, Math.round(l / a / .62)), porta = posti > 2 ? Math.floor(posti / 2) : -1, q = a * .17;
      if (posti === 2 && media) porta = 1;
      for (k = 0; k < posti; k++) {
        var fx = x + l * (k + .5) / posti;
        if (k === porta) { var pw = a * .15, ph = a * .56, arco = [[fx - pw, y + 1], [fx - pw, y - ph * .68]]; for (var z = 1; z < 8; z++) arco.push([fx - Math.cos(z / 8 * 3.1416) * pw, y - ph * .68 - Math.sin(z / 8 * 3.1416) * pw]); arco.push([fx + pw, y - ph * .68], [fx + pw, y + 1]); forma(arco, pers === 'corallo' ? 'persiana' : 'corallo', .004); if (media) { f.linea([[fx, y - ph * .9], [fx, y]], t + .005, { mano: 0, spessore: .7, forza: .5 }); f.linea(tondo(fx + pw * .45, y - ph * .4, a * .022, a * .022), t + .005, { mano: 0, morbida: true, chiusa: true, piena: true, tinta: 'muro', spessore: .6 }); } continue; }
        var su = y - a * .76, giu = y - a * .4, fw = q * .56;
        if (media) [-1, 1].forEach(function (d) { forma([[fx + d * fw, su], [fx + d * (fw + a * .1), su], [fx + d * (fw + a * .1), giu], [fx + d * fw, giu]], pers, .0045, { s: .8 }); });
        f.linea([[fx - fw, su], [fx + fw, su], [fx + fw, giu], [fx - fw, giu]], t + .005, { mano: 0, chiusa: true, spessore: .8, forza: .9, piena: true, tinta: 'scuro' });
        if (grande) { f.linea([[fx, su], [fx, giu]], t + .006, { mano: 0, spessore: .9, forza: .5 });
          forma([[fx - fw * 1.5, giu + a * .02], [fx + fw * 1.5, giu + a * .02], [fx + fw * 1.3, giu + a * .1], [fx - fw * 1.3, giu + a * .1]], 'tronco', .0065, { s: .8 });
          [-1, -.35, .35, 1].forEach(function (d, i) { forma(tondo(fx + d * fw * 1.05, giu - a * .005, a * .042, a * .042), i % 2 ? 'corallo' : 'fiore2', .007, { morbida: true, s: .6 }); }); }
      }
      // l'erba ai piedi
      f.linea(suolo.concat(sotto), t + .008, { mano: 0, piena: true, chiusa: true, spessore: .1, forza: .01 });
      f.linea(suolo, t + .0085, { mano: .3, spessore: .95, forza: .7 });
      for (k = 0; k < l / 3.5; k++) { var ex = x + tra(-.08, 1.08) * l, ey = Math.max(y, profili[liv](ex) + 2); f.linea([[ex, ey + 1], [ex + tra(-1, 1.5), ey - a * tra(.05, .13)]], t + .009, { mano: .2, spessore: .8, forza: .7 }); }
      if (grande) [[-.02, .11], [.07, .085], [l / a - .08, .1]].forEach(function (c) { forma(tondo(x + c[0] * a, y - c[1] * a * .7, a * c[1], a * c[1] * .85), 'chioma', .0095, { morbida: true }); });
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
    for (i = 0; i < 5; i++) for (j = 0; j < 7; j++) { x = w * (.15 + j * .02) + i * 5; nocciolo(2, x, profili[2](x) + h * (.026 + i * .027), m * .95, ora(2, x) + .05 + i * .003); }
    siepe(2, .405, .412, .09, m * 1.2); siepe(2, .555, .562, .08, m * 1.2); siepe(2, .74, .85, .01, m * 1.25);
    var cx2 = w * .455, cy2 = profili[2](cx2) + 4;
    casa(2, cx2, cy2, u * 1.9, u * .8, .4); casa(2, cx2 + u * 1.9, cy2 + 2, u * 1.1, u * .55, .41);
    [-.35, -.75, -1.2, 3.4].forEach(function (q, k) { cipresso(2, cx2 + q * u, profili[2](cx2 + q * u) + 3, u * [1.7, 1.45, 1.6, 1.3][k], .42 + k * .004); });

    f.liv = 3;
    // la collina davanti: strada bianca, cascina in cima, un noce
    // la cascina sta sull'erba, la strada parte dalla sua aia e scende di lato
    var s = u * (stretto ? .78 : 1.15), hx = Math.min(vx + w * .06 + s * .7, w * .88 - s * 3.5), hy = Math.max(vista(hx), vista(hx + s * 3)) + 2, sx = hx + s * 3.62, sy = Math.max(hy, vista(sx) + 3);
    function strada(q) { return [sx + w * (.05 * Math.sin(q * 5.2) - .05 * q), sy + (h * 1.02 - sy) * Math.pow(q, 1.25), s * .1 + Math.pow(q, 1.4) * Math.min(w, 1100) * .045]; }
    // il ruscello scende da destra, passa sotto la strada e gira verso il basso
    var ponte = strada(.56), largo = Math.min(w, 1100) * .017, corso = [[w * 1.1, ponte[1] - h * .115], [w * 1.03, ponte[1] - h * .07], [mix(ponte[0], w, .5), ponte[1] - h * .012], [ponte[0], ponte[1]], [ponte[0] - w * .085, ponte[1] + h * .035], [ponte[0] - w * .135, mix(ponte[1], h, .62)], [ponte[0] - w * .15, h * 1.03], [ponte[0] - w * .155, h * 1.1]];
    function fiume(q) { // curva che passa per tutti i punti
      var z = Math.min(4.999, q * 5), n = Math.floor(z), v = z - n, c = [0, 1].map(function (d) { var a = corso[n][d], b = corso[n + 1][d], e = corso[n + 2][d], g = corso[n + 3][d]; return .5 * (2 * b + (e - a) * v + (2 * a - 5 * b + 4 * e - g) * v * v + (3 * b - a - 3 * e + g) * v * v * v); });
      return [c[0], c[1], largo * mix(.45, 1.15, q)];
    }
    function riva(q, l) { var a = fiume(q), b = fiume(Math.min(1, q + .01)), c = fiume(Math.max(0, q - .01)), dx = b[0] - c[0], dy = b[1] - c[1], n = Math.hypot(dx, dy) || 1; return [a[0] - dy / n * a[2] * l, a[1] + dx / n * a[2] * l * .8]; }
    var sinistra = [], destra = []; for (i = 0; i <= 40; i++) { sinistra.push(riva(i / 40, -1)); destra.unshift(riva(i / 40, 1)); }
    f.linea(sinistra.concat(destra), .44, { mano: 0, piena: true, chiusa: true, spessore: .1, forza: .01, tinta: 'acqua' });
    [-1, 1].forEach(function (l) { for (i = 0; i < 40; i++) f.linea([riva(i / 40, l), riva((i + .5) / 40, l * 1.06), riva((i + 1) / 40, l)], .441 + i * .001, { mano: .2, spessore: 1.1, forza: .75 }); });
    for (i = 0; i < 22; i++) { var qo = (i + .5) / 22, lo = tra(-.5, .5); f.linea([riva(qo, lo), riva(qo + .008, lo + .16), riva(qo + .016, lo - .05), riva(qo + .024, lo + .1)], .448, { mano: 0, spessore: 1.3, luce: true }); }
    for (i = 0; i < 26; i++) { var qr = tra(.05, 1), lr = i % 2 ? 1.25 : -1.25, pr = riva(qr, lr); if (i % 3) f.linea([pr, [pr[0] + tra(-2, 2), pr[1] - largo * tra(.4, .9)]], .449, { mano: .2, spessore: 1, forza: .7 }); else f.linea(tondo(pr[0], pr[1], largo * .22, largo * .16), .449, { mano: .1, morbida: true, chiusa: true, piena: true, tinta: 'muro', spessore: .8, forza: .8 }); }
    for (i = 0; i < 40; i++) { var sa = strada(i / 40), sb = strada((i + 1.3) / 40); f.linea([[sa[0] - sa[2], sa[1]], [sa[0] + sa[2], sa[1]], [sb[0] + sb[2], sb[1]], [sb[0] - sb[2], sb[1]]], .455 + i * .003, { mano: 0, piena: true, chiusa: true, spessore: .1, forza: .01, tinta: 'sterrato' }); }
    [-1, 1].forEach(function (l) { for (i = 0; i < 40; i++) { var a = strada(i / 40), b = strada((i + 1) / 40); f.linea([[a[0] + a[2] * l, a[1]], [b[0] + b[2] * l, b[1]]], .46 + i * .003, { mano: .5, spessore: 1.1, forza: .75 }); if (i > 8) for (j = 0; j < 2; j++) f.linea([[a[0] + a[2] * l * 1.1, a[1]], [a[0] + a[2] * l * 1.1 + tra(-2, 4) * l, a[1] - tra(3, 4 + i * .22)]], .47 + i * .003, { mano: .5, spessore: .8, forza: .55 }); } });
    [-.42, .42].forEach(function (d) { for (i = 1; i < 39; i++) if (i % 4) { var ra = strada(i / 40), rb = strada((i + .9) / 40); f.linea([[ra[0] + ra[2] * d, ra[1]], [rb[0] + rb[2] * d, rb[1]]], .575 + i * .001, { mano: .3, spessore: .8 + i * .03, forza: .32 }); } });
    for (i = 0; i < 30; i++) { var qs = strada(tra(.2, 1)), qz = tra(.8, 2.2) * (qs[2] / 30 + .5); f.linea(tondo(qs[0] + tra(-.75, .75) * qs[2], qs[1], qz, qz * .6), .62, { mano: .1, morbida: true, chiusa: true, spessore: .7, forza: .45 }); }
    f.liv = 3;
    // il ponticello di pietra
    [-1, 1].forEach(function (l) {
      var a0 = strada(.47), a1 = strada(.65), pm = strada(.56), spalla = [], sotto = [];
      for (i = 0; i <= 8; i++) { var pb = strada(.47 + .18 * i / 8), rialzo = Math.sin(i / 8 * 3.1416) * largo * .5; spalla.push([pb[0] + pb[2] * l * 1.12, pb[1] - largo * .42 - rialzo]); sotto.unshift([pb[0] + pb[2] * l * 1.12, pb[1] + largo * .12 - rialzo * .4]); }
      f.linea(spalla.concat(sotto), .605 + l * .001, { mano: 0, piena: true, chiusa: true, spessore: 1.2, forza: .9, tinta: 'muro4' });
      for (i = 1; i < 8; i++) f.linea([spalla[i], sotto[8 - i]], .607, { mano: .2, spessore: .8, forza: .5 });
    });
    // i lampioni lungo la strada, che di sera si accendono
    [[.2, -1], [.36, 1], [.74, 1], [.95, 1]].forEach(function (o) { // sotto il ponte solo a destra: a sinistra c'è l'acqua
      var q = o[0], d = o[1], b = strada(q), x = b[0] + b[2] * (q > .5 && q < .9 ? 1.9 : 1.35) * d, y = b[1], z = s * mix(.42, 1.05, q);
      f.linea([[x, y], [x, y - z]], .608, { mano: .1, spessore: 1.5, forza: .9 });
      f.linea([[x - z * .09, y - z], [x - z * .11, y - z * 1.24], [x + z * .11, y - z * 1.24], [x + z * .09, y - z]], .609, { mano: 0, piena: true, chiusa: true, spessore: .9, forza: .9, tinta: 'scuro' });
      f.linea([[x - z * .16, y - z * 1.23], [x, y - z * 1.38], [x + z * .16, y - z * 1.23]], .61, { mano: 0, piena: true, chiusa: true, spessore: .9, forza: .9, tinta: 'tetto' });
    });
    // un'anatra nel ruscello
    var an = fiume(.72), ar = largo * .62; f.linea([[an[0] - ar * 1.3, an[1] - ar * .9], [an[0] - ar * .6, an[1] - ar * .55], [an[0] + ar * .3, an[1] - ar * .6], [an[0] + ar * 1.1, an[1] - ar * .3], [an[0] + ar * .9, an[1] + ar * .45], [an[0] - ar * .7, an[1] + ar * .45]], .612, { mano: 0, piena: true, chiusa: true, morbida: true, spessore: 1.1, forza: .95, tinta: 'muro' });
    f.linea([[an[0] + ar * 1.35, an[1] - ar * 1.25], [an[0] + ar * 1.95, an[1] - ar * 1.05], [an[0] + ar * 1.35, an[1] - ar * .85]], .613, { mano: 0, piena: true, chiusa: true, spessore: .9, forza: .9, tinta: 'corallo' });
    f.linea(tondo(an[0] + ar * .85, an[1] - ar * 1.1, ar * .62, ar * .6), .614, { mano: 0, piena: true, chiusa: true, morbida: true, spessore: 1.1, forza: .95, tinta: 'muro' }); f.linea(tondo(an[0] + ar * 1.05, an[1] - ar * 1.2, ar * .1, ar * .13), .615, { mano: 0, morbida: true, chiusa: true, viso: true, punto: true });
    casa(3, hx, hy, s * 2.1, s, .5); casa(3, hx + s * 2.1, hy + 1, s * 1.1, s * .66, .51);
    cipresso(3, hx - s * .3, hy, s * 1.9, .52); chioma(3, hx - s * .95, hy + 3, s * .45, .525);
    // il noce
    var nx = w * .935, ny = h * .9, nr = Math.min(h * .15, w * .13), libero = true;
    for (i = 0; i <= 40; i++) { var sn = strada(i / 40); if (sn[1] > ny - nr * 2.3 && sn[1] < ny + 6 && sn[0] + sn[2] * 1.6 > nx - nr * 1.12) libero = false; }
    if (!libero) { // a destra della strada non c'è posto: sta nel prato, tra i filari e il ponte
      nr = Math.min(h * .07, w * .085); ny = strada(.47)[1] - h * .012; nx = strada(.47)[0] - strada(.47)[2] - nr * 1.75;
    }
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
    for (i = 0; i < 6; i++) for (j = 0; j < 30; j++) { x = vx - w * .12 - j * w * .027 - i * 9; var yn = vista(x) + h * (.022 + i * .034), rn = m * (1 + i * .2); if (x > -9 && yn < sopra(x)) nocciolo(3, x, yn + rn * .6, rn * 1.15, ora(3, x) + .1 + i * .004); }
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

  // Il giro della casa: la vigna, la tavola, il letto, la cantina, una accanto all'altra come in una casa aperta.
  // Le misure sono in altezze di foglio; ogni stanza sta al centro del suo pezzo di muro.
  function casa(f) {
    var H = f.h, k = f.w / (4.58 * H), da = 0, tutte = [];
    [[1.1, vigna], [1.24, tavola], [1.2, letto], [1.04, cantina]].forEach(function (v, i) {
      var L = v[0] * H * k, g = Foglio(L, H, 31 + i * 6), X0 = da; v[1](g, L);
      if (v[1] === vigna) g.segni = g.segni.filter(function (s) { return s.p.some(function (p) { return p[0] < L; }); });
      var n = g.segni.length; g.segni.forEach(function (s, j) { s.t = (i + (v[1] === vigna ? Math.min(.99, s.t) : j / n)) / 4 * .98; s.p = s.p.map(function (p) { return [p[0] + X0, p[1]]; }); tutte.push(s); });
      da += L;
    });
    f.segni = f.segni.concat(tutte); f.segni.forEach(function (s, i) { s.i = i; });
    function vigna(g, L) { g.linea([[0, 0], [L, 0], [L, H], [0, H]], 0, { piena: true, chiusa: true, tinta: 'cielo', mano: 0, forza: .01 }); g.linea([[0, H], [0, H * .66], [L * .3, H * .57], [L * .7, H * .63], [L, H * .55], [L, H]], 0, { piena: true, chiusa: true, tinta: 'prato', mano: 0, forza: .5 }); filare('estate')(g); }
    function matite(g, L) {
      var cx = L / 2, m = {}; function P(l) { return l.map(function (p) { return [cx + p[0] * H, p[1] * H]; }); }
      m.X = L / 2 / H;
      function morbido(l, r) { // smussa ogni angolo
        var o = []; l.forEach(function (p, i) {
          var a = l[(i + l.length - 1) % l.length], b = l[(i + 1) % l.length], da = Math.hypot(a[0] - p[0], a[1] - p[1]) || 1, db = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, ka = Math.min(r, da * .45) / da, kb = Math.min(r, db * .45) / db;
          var u = [mix(p[0], a[0], ka), mix(p[1], a[1], ka)], v = [mix(p[0], b[0], kb), mix(p[1], b[1], kb)];
          for (var t = 0; t <= 1; t += .25) o.push([(1 - t) * (1 - t) * u[0] + 2 * t * (1 - t) * p[0] + t * t * v[0], (1 - t) * (1 - t) * u[1] + 2 * t * (1 - t) * p[1] + t * t * v[1]]);
        }); return o;
      }
      m.viso = function (x, y, d, umore) { faccina(g, cx + x * H, y * H, d * H, 0, umore); };
      m.q = function (l, tinta, o) { o = o || {}; g.linea(P(o.morbida || o.vivo ? l : morbido(l, o.r || .016)), 0, { piena: true, chiusa: true, tinta: tinta, mano: 0, morbida: o.morbida, spessore: o.s || 1.6, forza: o.forza || .9 }); };
      m.r = function (x, y, w, h, tinta, o) { m.q([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tinta, o); };
      m.l = function (l, s, a) { g.linea(P(l), 0, { spessore: s || 1, forza: a || .6, mano: .4 }); };
      m.o = function (x, y, a, b, tinta, s) { m.q(tondo(x, y, a, b), tinta, { morbida: true, mano: 0, s: s }); };
      m.c = function (x, y, a, b, s) { var l = tondo(x, y, a, b); l.push(l[0], l[1]); m.l(l, s, .7); };
      m.fondo = function (tinta) { g.linea([[0, 0], [L, 0], [L, H], [0, H]], 0, { piena: true, chiusa: true, tinta: tinta, mano: 0, forza: .01 }); };
      m.muro = function () { m.r(-m.X - .002, -.02, .034, 1.04, 'muro', { vivo: true }); };
      m.calice = function (x, y, h, vino) { // piede, stelo, coppa
        m.l([[x - h * .2, y], [x, y - h * .03], [x + h * .2, y]], 1.3, .9); m.l([[x, y - h * .03], [x, y - h * .46]], 1.4, .9);
        m.q([[x - h * .2, y - h], [x - h * .25, y - h * .72], [x - h * .13, y - h * .5], [x, y - h * .45], [x + h * .13, y - h * .5], [x + h * .25, y - h * .72], [x + h * .2, y - h]], 'vetro', { mano: 0 });
        if (vino) m.q([[x - h * .235, y - h * .74], [x - h * .12, y - h * .52], [x, y - h * .47], [x + h * .12, y - h * .52], [x + h * .235, y - h * .74]], 'vino', { mano: 0, s: 1 });
      };
      m.bottiglia = function (x, y, h, tinta) {
        var w = h * .145; m.q([[x - w, y], [x - w, y - h * .56], [x - w * .8, y - h * .66], [x - w * .36, y - h * .74], [x - w * .36, y - h], [x + w * .36, y - h], [x + w * .36, y - h * .74], [x + w * .8, y - h * .66], [x + w, y - h * .56], [x + w, y]], tinta || 'bottiglia', { mano: 0 });
        m.r(x - w, y - h * .45, w * 2, h * .25, 'tela', { mano: 0, s: 1 }); m.l([[x - w * .5, y - h * .36], [x + w * .5, y - h * .36]]); m.l([[x - w * .5, y - h * .29], [x + w * .3, y - h * .29]]);
      };
      return m;
    }
    function tavola(g, L) {
      var m = matite(g, L), i, X = m.X; m.fondo('cielo');
      m.q([[-X, .6], [-X, .46], [-X * .4, .36], [X * .1, .43], [X * .6, .34], [X, .42], [X, .6]], 'monte');
      for (i = 0; i < 9; i++) m.l([[X * (.12 + i * .1), .425 - Math.sin((i + 1) / 10 * 3) * .06], [X * (.05 + i * .115), .56]], .8, .4);
      m.q([[-X, 1.01], [-X, .56], [0, .535], [X, .565], [X, 1.01]], 'prato');
      for (i = 0; i < 34; i++) { var ex = g.tra(-X, X), ey = g.tra(.62, .98); m.l([[ex, ey], [ex + .006, ey - g.tra(.012, .026)]], .8, .5); }
      // la pergola
      [-.5, .5].forEach(function (x) { m.r(x - .017, .1, .034, .78, 'legno'); m.l([[x - .004, .2], [x - .006, .8]], .8, .5); });
      m.r(-X, .075, X * 2, .034, 'legno'); m.l([[-X, .092], [X, .095]], .8, .5);
      // le sedie dietro
      [-.25, 0, .25].forEach(function (x) { m.q([[x - .06, .62], [x - .066, .42], [x - .04, .395], [x + .04, .395], [x + .066, .42], [x + .06, .62]], 'sedia'); m.q([[x - .042, .6], [x - .044, .435], [x + .044, .435], [x + .042, .6]], 'monte'); [-.02, .003, .025].forEach(function (d) { m.l([[x + d, .435], [x + d, .6]], 1.4, .8); }); });
      // la tovaglia
      [-.4, .4].forEach(function (x) { m.r(x - .012, .8, .024, .13, 'legno'); });
      m.q([[-.44, .7], [-.455, .845], [-.36, .862], [-.27, .846], [-.17, .864], [-.06, .848], [.05, .864], [.16, .847], [.27, .863], [.37, .847], [.455, .86], [.44, .7]], 'tela');
      m.q([[-.38, .575], [.38, .575], [.45, .705], [-.45, .705]], 'tela');
      [-.36, -.27, -.17, -.06, .05, .16, .27, .37].forEach(function (x, j) { m.l([[x * .98, .712], [x, j % 2 ? .84 : .855]], .9, .4); });
      m.q([[-.07, .575], [.07, .575], [.085, .705], [-.085, .705]], 'corsia'); m.q([[-.085, .705], [.085, .705], [.088, .84], [0, .855], [-.088, .84]], 'corsia');
      [-.035, 0, .035].forEach(function (x) { m.l([[x, .578], [x * 1.25, .7], [x * 1.28, .842]], .9, .6); }); [.61, .65, .69, .74, .79].forEach(function (y) { m.l([[-.077, y], [.077, y]], .9, .6); });
      // i coperti
      [[-.27, .66], [.27, .66], [-.215, .6], [.215, .6]].forEach(function (p) { m.o(p[0], p[1], .062, .0195, 'piatto'); m.c(p[0], p[1], .041, .0115, .9); });
      [-1, 1].forEach(function (s) { m.l([[s * .345, .645], [s * .355, .682]], 1.4, .8); m.l([[s * .195, .643], [s * .192, .682]], 1.4, .8); });
      m.calice(-.345, .632, .125, true); m.calice(.345, .632, .125, true); m.calice(-.13, .612, .11, false); m.calice(.135, .612, .11, true);
      m.bottiglia(.068, .642, .235);
      // fiori nella brocca
      [[-.045, .39, 'fiore'], [-.005, .365, 'fiore2'], [.03, .4, 'fiore'], [-.075, .425, 'fiore2'], [-.02, .42, 'fiore']].forEach(function (p) { m.l([[-.028, .55], [p[0] * .9 - .005, .47], [p[0], p[1]]], 1.2, .8); });
      foglia(g, L / 2 - .075 * H, .485 * H, .026 * H, -1.2, 0); foglia(g, L / 2 + .02 * H, .48 * H, .026 * H, 1.1, 0);
      [[-.045, .39, 'fiore'], [-.005, .365, 'fiore2'], [.03, .4, 'fiore'], [-.075, .425, 'fiore2'], [-.02, .42, 'fiore']].forEach(function (p) { for (var a = 0; a < 6; a++) m.o(p[0] + Math.cos(a * 1.047) * .0135, p[1] + Math.sin(a * 1.047) * .0135, .0095, .0095, p[2], 1); m.o(p[0], p[1], .008, .008, 'tela', 1); });
      m.q([[-.058, .632], [-.07, .57], [-.05, .53], [-.054, .5], [-.004, .5], [-.008, .53], [.012, .57], [0, .632]], 'brocca', { morbida: false }); m.l([[-.066, .575], [-.03, .583], [.008, .575]], 1, .7);
      // il pane e il formaggio
      m.q([[-.12, .672], [-.105, .7], [.03, .7], [.045, .672]], 'cesto'); [-.09, -.04, .01].forEach(function (x, j) { m.q([[x - .034, .674], [x - .028, .648], [x, .64], [x + .028, .648], [x + .034, .674]], 'pane', { morbida: false }); m.l([[x - .012, .648], [x - .004, .662]], 1, .7); m.l([[x + .008, .646], [x + .016, .66]], 1, .7); }); m.l([[-.115, .686], [.037, .686]], .9, .6);
      m.viso(-.028, .578, .012, 'contenta'); m.viso(-.04, .676, .0075, 'ride'); m.viso(-.27, .655, .0095, 'dorme'); m.viso(.27, .655, .0095, 'contenta');
      // la vite sulla pergola, i grappoli e le lampadine
      m.l([[-X, .2], [-.3, .255], [0, .165], [.3, .26], [X, .19]], 1.2, .8);
      [-.44, -.3, -.15, .15, .3, .44].forEach(function (x) { var y = x < 0 ? .165 + Math.sin((x + .6) / .6 * 3.1) * .075 : .165 + Math.sin(x / .6 * 3.1) * .08; m.o(x, y + .026, .017, .021, 'lume', 1.3); });
      [[-.36, .15], [.12, .15], [.35, .15]].forEach(function (p, j) { m.l([[p[0], .1], [p[0] + .004, p[1]]], 1.4, .9); grappolo(g, L / 2 + p[0] * H, p[1] * H, .021 * H, 0); });
      for (i = 0; i < 30; i++) foglia(g, (i + g.tra(.1, .9)) / 30 * L, g.tra(.045, .115) * H, g.tra(.034, .048) * H, g.tra(-1, 1), 0);
      m.muro();
    }
    function letto(g, L) {
      var m = matite(g, L), X = m.X, i; m.fondo('parete');
      for (i = 0; i < 26; i++) { var a = (i % 7 + .5 + (Math.floor(i / 7) % 2) * .5) / 7 * 2 * X - X, b = .09 + Math.floor(i / 7) * .15; m.l([[a, b + .012], [a, b - .012]], .9, .28); m.l([[a - .009, b - .003], [a, b + .004], [a + .009, b - .003]], .9, .28); }
      m.r(-X, .7, 2 * X, .32, 'assito', { vivo: true }); m.r(-X, .675, 2 * X, .028, 'tela', { vivo: true });
      [.755, .83, .92].forEach(function (y) { m.l([[-X, y], [X, y]], .9, .5); }); [[-.4, .703, .755], [.42, .703, .755], [-.47, .755, .83], [.47, .83, .92], [-.36, .92, 1], [.3, .92, 1]].forEach(function (p) { m.l([[p[0], p[1]], [p[0] * 1.05, p[2]]], .9, .5); });
      // la finestra sulla vigna
      m.r(-.505, .12, .25, .36, 'tela'); m.r(-.485, .14, .21, .32, 'cielo');
      m.q([[-.485, .46], [-.485, .32], [-.42, .285], [-.35, .315], [-.275, .27], [-.275, .46]], 'monte'); m.q([[-.485, .46], [-.485, .385], [-.38, .365], [-.275, .39], [-.275, .46]], 'prato');
      for (i = 0; i < 6; i++) { var vx = -.465 + i * .035; m.l([[vx, .45], [vx + .004, .405]], 1.2, .8); m.o(vx + .003, .4, .015, .013, 'foglia', 1); }
      m.r(-.386, .14, .012, .32, 'tela', { mano: 0 }); m.r(-.485, .29, .21, .011, 'tela', { mano: 0 });
      m.r(-.52, .475, .28, .022, 'tela');
      // le tende
      m.l([[-.56, .095], [-.2, .095]], 2.4, .9);
      [[-.53, -1], [-.23, 1]].forEach(function (p) { var x = p[0], s = p[1]; m.q([[x - .035, .098], [x - .03 + s * .012, .3], [x - .042 + s * .01, .56], [x + .038 + s * .01, .56], [x + .026 + s * .012, .3], [x + .035, .098]], 'tenda'); [-.012, .012].forEach(function (d) { m.l([[x + d, .11], [x + d + s * .01, .3], [x + d * 1.3 + s * .008, .55]], .9, .5); }); });
      // il quadro con la torre
      m.r(.315, .15, .17, .2, 'legno'); m.r(.333, .168, .134, .164, 'tela'); m.q([[.333, .332], [.333, .29], [.4, .255], [.467, .285], [.467, .332]], 'monte'); m.r(.391, .213, .018, .05, 'muro'); m.q([[.386, .214], [.4, .188], [.414, .214]], 'tetto');
      // la testiera e il letto visto dai piedi
      m.q([[-.235, .72], [-.235, .47], [-.2, .425], [-.1, .395], [.03, .385], [.16, .395], [.26, .425], [.295, .47], [.295, .72]], 'legno'); m.q([[-.205, .7], [-.205, .485], [-.175, .452], [-.09, .427], [.03, .418], [.15, .427], [.235, .452], [.265, .485], [.265, .7]], 'legno2');
      [-.1, .03, .16].forEach(function (x) { m.l([[x, .43], [x, .6]], .9, .5); });
      [[-.095, -1], [.155, 1]].forEach(function (p) { var x = p[0]; m.q([[x - .115, .53], [x - .1, .497], [x, .49], [x + .1, .497], [x + .115, .53], [x + .118, .6], [x + .1, .627], [x, .632], [x - .1, .627], [x - .118, .6]], 'tela', { morbida: true }); m.l([[x - .07, .52], [x - .03, .535]], .9, .5); m.l([[x + .06, .6], [x + .085, .585]], .9, .5); });
      m.q([[.03, .54], [.075, .535], [.1, .57], [.085, .622], [.03, .632], [-.025, .622], [-.04, .57], [-.015, .535]], 'corsia', { morbida: true }); m.viso(.03, .572, .015, 'contenta');
      m.viso(-.115, .555, .021, 'dorme'); m.viso(.178, .555, .021, 'dorme');
      m.q([[-.225, .625], [.285, .625], [.36, .9], [.35, .925], [-.29, .925], [-.3, .9]], 'tela'); // il piumone
      m.q([[-.232, .628], [-.12, .612], [.03, .622], [.18, .612], [.292, .628], [.312, .69], [.03, .7], [-.252, .69]], 'risvolto');
      m.l([[-.12, .72], [-.13, .78]], .9, .4); m.l([[.1, .715], [.11, .785]], .9, .4); m.l([[.22, .72], [.24, .77]], .9, .4);
      m.q([[-.275, .79], [.03, .802], [.332, .79], [.365, .905], [.355, .945], [.03, .957], [-.295, .945], [-.305, .905]], 'coperta');
      [.83, .87, .91].forEach(function (y, j) { m.l([[-.283 - j * .01, y], [.03, y + .012], [.342 + j * .01, y]], 1.6, .75); });
      for (i = 0; i < 12; i++) { var fx = -.275 + i * .0555; m.l([[fx, .95], [fx - .003, .97]], 1.1, .7); }
      // comodini, lampada, libro e una rosa
      [[-.33, 1], [.4, -1]].forEach(function (p) { var x = p[0]; m.r(x - .068, .66, .136, .16, 'legno2'); m.r(x - .078, .645, .156, .02, 'legno'); m.l([[x - .068, .735], [x + .068, .735]], 1, .7); m.o(x, .7, .008, .008, 'tela', 1); m.o(x, .775, .008, .008, 'tela', 1); });
      m.q([[.385, .645], [.38, .6], [.395, .575], [.42, .575], [.435, .6], [.43, .645]], 'brocca'); m.q([[.345, .578], [.373, .47], [.442, .47], [.47, .578]], 'lume'); m.viso(.4075, .522, .0125, 'contenta');
      m.r(-.385, .628, .09, .018, 'corsia'); m.r(-.378, .611, .078, .017, 'monte'); m.l([[-.308, .61], [-.306, .56], [-.312, .52]], 1.2, .8); m.o(-.312, .512, .017, .015, 'fiore'); m.o(-.312, .512, .008, .007, 'fiore2', 1);
      m.muro();
    }
    function cantina(g, L) {
      var m = matite(g, L), X = m.X, i, j; m.fondo('mattone');
      for (j = 0; j < 16; j++) for (i = 0; i < 12; i++) if (g.r() > .42) { var bx = -X + (i + (j % 2) * .5) * .1, by = .03 + j * .05; m.l([[bx, by], [bx + .055, by]], .9, .35); if (g.r() > .5) m.l([[bx + .06, by], [bx + .06, by + .045]], .9, .35); }
      // la volta
      var volta = []; for (i = 0; i <= 16; i++) { var an = Math.PI - i / 16 * Math.PI; volta.push([Math.cos(an) * .42, .44 - Math.sin(an) * .34]); }
      m.q([[-.42, .86]].concat(volta, [[.42, .86]]), 'ombra');
      for (i = 0; i <= 18; i++) { var av = Math.PI - i / 18 * Math.PI, c = Math.cos(av), s = Math.sin(av); m.l([[c * .42, .44 - s * .34], [c * .47, .44 - s * .39]], 1.1, .7); }
      var fuori = volta.map(function (p) { return [p[0] * 1.12, .44 - (.44 - p[1]) * 1.147]; }); m.l([[-.47, .86], [-.47, .44]], 1.2, .7); m.l(fuori, 1.2, .7); m.l([[.47, .44], [.47, .86]], 1.2, .7);
      m.q([[-X, 1.01], [-X, .86], [X, .86], [X, 1.01]], 'pietra'); [[-.4, .9], [-.1, .93], [.22, .9], [.42, .95], [-.3, .97], [.1, .975]].forEach(function (p) { m.l([[p[0] - .07, p[1]], [p[0], p[1] + .008], [p[0] + .07, p[1]]], .9, .5); });
      // lo scaffale delle bottiglie, coricate
      m.r(-.3, .225, .6, .016, 'legno'); m.r(-.345, .375, .69, .016, 'legno');
      for (i = 0; i < 9; i++) { var sx = -.262 + i * .0655; if (i === 4) continue; m.o(sx, .198, .0265, .0265, 'bottiglia'); m.o(sx, .198, .01, .01, i % 3 ? 'corsia' : 'tela', 1); }
      for (i = 0; i < 10; i++) { var tx = -.3 + i * .0667; if (i === 7) continue; m.o(tx, .348, .0265, .0265, 'bottiglia'); m.o(tx, .348, .01, .01, i % 2 ? 'corsia' : 'tela', 1); }
      // le botti
      function botte(x, y, r, umore) {
        m.o(x, y, r, r, 'botte', 1.6); m.o(x, y, r * .86, r * .86, 'cerchio', 1.2); m.o(x, y, r * .8, r * .8, 'botte2', 1.2);
        [-.5, -.25, 0, .25, .5].forEach(function (d) { var a = Math.sqrt(.64 - d * d) * r * .97; m.l([[x + d * r, y - a], [x + d * r, y + a]], 1, .55); });
        m.o(x, y + r * .58, r * .075, r * .075, 'cerchio', 1); m.viso(x, y - r * .02, r * .2, umore);
      }
      m.r(-.4, .835, .8, .03, 'legno');
      botte(-.262, .69, .143, 'dorme'); botte(.04, .69, .143, 'ride');
      [[-.41, .8], [-.112, .84], [.185, .8]].forEach(function (p) { m.q([[p[0] - .035, .84], [p[0], .785], [p[0] + .035, .84]], 'legno2'); });
      // la botte in piedi, con la candela, il calice e la bottiglia
      m.q([[.235, .955], [.212, .87], [.212, .77], [.235, .675], [.435, .675], [.458, .77], [.458, .87], [.435, .955]], 'botte', { mano: 0 });
      [[.7, .008], [.745, .002], [.89, .002], [.925, .008]].forEach(function (p) { m.l([[.214 + p[1] * 2, p[0]], [.335, p[0] + .012], [.456 - p[1] * 2, p[0]]], 3, .85); }); [.275, .315, .355, .395].forEach(function (x) { m.l([[x, .69], [x + (x - .335) * .14, .82], [x, .945]], .9, .5); });
      m.viso(.335, .8, .021, 'contenta'); m.o(.335, .675, .1, .022, 'botte2');
      m.bottiglia(.392, .682, .23); m.calice(.318, .688, .135, true);
      m.r(.262, .605, .022, .07, 'tela', { mano: 0 }); m.q([[.273, .598], [.263, .578], [.273, .552], [.283, .578]], 'lume', { mano: 0 });
      // la lampada
      m.l([[0, 0], [0, .09]], 1.4, .9); m.q([[-.052, .135], [-.03, .09], [.03, .09], [.052, .135]], 'cerchio'); m.o(0, .143, .017, .014, 'lume');
      m.muro(); m.r(X - .03, -.02, .034, 1.04, 'muro', { vivo: true });
    }
  }

  var scene = { casa: [casa, 5], collina: [collina, 11], annata: [filare('annata'), 23], estate: [filare('estate'), 5], vuoto: [filare('vuoto'), 41] };
  // i colori veri: servono alla veduta e a quello che si vede dentro il mirino
  var tinte = { foglia: '#5a9f56', foglia2: '#7ab863', foglia3: '#478a52', rossa: '#a93f5c', rossa2: '#bb5470', nera: '#8a2c44', nera2: '#9b3a52', viva: '#bf4a5c', viva2: '#cf6272', legno: '#c39a72', tronco: '#a47c60', muro: '#edf3ec', tetto: '#b04a3c', scuro: '#2c4a48', chioma: '#5c9f6c', nocciolo: '#8cc47c', nocciolo2: '#78b670', nocciola: '#c08a5e', sterrato: '#f6d3bb', acqua: '#8fd3df', muro2: '#f7d6cb', muro3: '#d9ecdf', muro4: '#fbe7de', tetto2: '#c9614c', persiana: '#4f9c92', persiana2: '#6f9fb8', corallo: '#ee8468', cipresso: '#2f6f5b', nuova: '#a3d07c', autunno: '#a93b2e', autunno2: '#8f2536', autunno3: '#c9653f',
    cielo: '#bfe0e3', prato: '#93bf8c', monte: '#6fae97', sedia: '#2f6f5b', tela: '#f7fbf9', corsia: '#c4505a', piatto: '#e4f0ee', vetro: '#dcecee', vino: '#86202f', bottiglia: '#2f5a4b', brocca: '#8ecabd', cesto: '#b0744f', pane: '#d09a6c', fiore: '#ee8468', fiore2: '#f3b7ad', lume: '#ffe3d3',
    parete: '#d5eae4', assito: '#b98264', tenda: '#f0a593', legno2: '#b07b5c', risvolto: '#e4f0ee', coperta: '#a93f4c', mattone: '#d99a85', ombra: '#8d5450', pietra: '#b7a5a1', botte: '#a8714e', botte2: '#c08a63', cerchio: '#39484a' };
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
      var d = Math.min(apertura && w > 1000 ? 1.5 : w < 600 ? 2.5 : 2, devicePixelRatio || 1, 12000 / w), stile = getComputedStyle(tela), v = function (n) { return stile.getPropertyValue(n).trim(); };
      if (apertura) { // le colline cominciano sotto il titolo
        var sotto = document.querySelector(w < 720 ? '.inizio .testo p' : 'h1'); cielo = Math.min(h * .6, sotto.offsetTop + sotto.offsetHeight + (w < 720 ? 6 : 0));
      }
      penne.forEach(function (c, l) { tele[l].width = w * d; tele[l].height = h * d; c.setTransform(d, 0, 0, d, 0, cielo * d); c.lineCap = c.lineJoin = 'round'; });
      var matita = grafite(penne[0], vero ? '#2b2420' : v('--matita'));
      colori = { carte: apertura ? [v('--c0'), v('--c1'), v('--c2'), v('--c3')] : [v('--carta')], matita: matita, viso: vero || annata || apertura ? '#2a0d16' : v('--matita'), uva: vero ? matita : grafite(penne[0], v('--uva')) };
      foglio = Foglio(w, h - cielo, scena()[1]); scena()[0](foglio); io.terra = foglio.terra; io.u = foglio.u; io.pali = foglio.pali || [];
      segni = ordina(foglio.segni); fatto = 0;
      if (apertura) foglio.profili.forEach(function (y, l) { // ogni collina è un campo di colore pieno
        var c = penne[l]; c.fillStyle = colori.carte[l]; c.beginPath(); c.moveTo(0, h);
        for (var x = 0; x <= w + 8; x += 8) c.lineTo(x, y(x)); c.lineTo(w + 8, h); c.fill();
      });
      if (vero && nome !== 'casa') { var c = penne[0], base = foglio.terra(0); c.fillStyle = '#bfe0e3'; c.fillRect(0, 0, w, h); c.fillStyle = '#93bf8c'; c.beginPath(); c.moveTo(0, base); for (var x = 0; x <= w + 8; x += 8) c.lineTo(x, base - foglio.u * (.42 + .13 * Math.sin(x / w * 7))); c.lineTo(w, base); c.fill(); c.fillStyle = '#b9835c'; c.fillRect(0, base - 2, w, h); }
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
  var veduta = trova('collina'), estate = trova('casa'), aColori = trova('casa', true), vuoto = trova('vuoto');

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
    id('ora').classList.toggle('via', scrollY > annata.offsetTop + annata.offsetHeight - vh * .7);
    sveglia();
  }
  function passo(ora) {
    var dt = prima ? Math.min(.05, (ora - prima) / 1000) : .016, ancora = false; prima = ora; giro = 0;
    function prova_(f) { try { if (f()) ancora = true; } catch (e) { console.error(e); } } // un effetto che si rompe non ferma gli altri
    if (estate.ora < 1 || !bozze.fatte) { if (!bozze.quando || ora - bozze.quando > 400 || estate.ora >= 1) { bozze.quando = ora; bozze(); } bozze.fatte = estate.ora >= 1; }
    disegni.forEach(function (d) {
      if (d.cresci(dt)) ancora = true;
      if (d.ora >= d.meta) return;
      if (calmo || d.vero) d.ora = d.meta;
      else if (d.apertura) d.ora = Math.min(1, d.ora + dt / 4);
      else d.ora = d.meta - d.ora < .004 ? d.meta : d.ora + (d.meta - d.ora) * Math.min(1, dt * 5);
      d.traccia(); if (d.ora < d.meta) ancora = true;
    });
    id('titolo-foto').style.setProperty('--g', Math.round(mix(420, 640, estate.ora)));
    prova_(function () { return !calmo && telefono(dt); });
    prova_(function () { return !calmo && cammina(dt); });
    prova_(function () { return !calmo && tane.map(function (z) { return z.vai(dt, diSera()); }).some(Boolean); });
    prova_(function () { return compagno && !inViaggio && compagno.vai(dt); });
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
    var d = tratto(.26, .46, p); dice.style.opacity = d; dice.style.transform = 'translateY(' + 60 * (1 - d) + 'px)'; titolo.style.setProperty('--g', Math.round(mix(420, 640, tratto(.28, .8, p))));
    return p !== meta || su < 1 || Math.abs(ventoMeta - vento) > .002;
  }
  if (matchMedia('(hover:hover)').matches) fermo.addEventListener('pointermove', function (e) { ventoMeta = e.clientX / innerWidth * 2 - 1; sveglia(); });

  // L'annata: scorrendo si cammina lungo il filare, e il cielo cambia stagione
  var annata = document.querySelector('.annata'), fila = annata.querySelector('.fila'), nastro = annata.querySelector('.nastro'), anno = trova('annata'), q = 0, qVisto = -1;
  var cieli = [[196, 228, 220], [171, 218, 207], [178, 216, 170], [245, 192, 176]];
  // Sul telefono si va a passi: poco da trascinare, il testo si ferma sempre intero, e si può anche sfogliare col dito di lato
  var tira = 0, scelta = -1, fermo_ = 0, mossoA = 0, tocco = null;
  function corsa() { return annata.offsetHeight - fila.clientHeight; }
  function aPassi(m) {
    if (scelta >= 0) return scelta / 3;
    var k = Math.min(2.999, m * 3), i = Math.floor(k), f = k - i;
    return lim((m >= 1 ? 3 : i + (tocco || performance.now() - mossoA < 140 ? tratto(.18, .82, f) : Math.round(f))) / 3 - tira);
  }
  addEventListener('scroll', function () { mossoA = performance.now(); clearTimeout(fermo_); fermo_ = setTimeout(function () { scelta = -1; sveglia(); }, 160); }, { passive: true });
  if (!calmo) {
    fila.addEventListener('touchstart', function (e) { scelta = -1; tocco = e.touches.length === 1 && fila.clientWidth < 720 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, da: Math.round(q * 3), lato: null } : null; }, { passive: true });
    fila.addEventListener('touchmove', function (e) {
      if (!tocco) return; var dx = e.touches[0].clientX - tocco.x, dy = e.touches[0].clientY - tocco.y;
      if (tocco.lato === null && Math.abs(dx) + Math.abs(dy) > 8) tocco.lato = Math.abs(dx) > Math.abs(dy);
      if (tocco.lato) { tocco.dx = dx; tira = dx / fila.clientWidth / 3; sveglia(); }
    }, { passive: true });
    ['touchend', 'touchcancel'].forEach(function (n) { fila.addEventListener(n, function () {
      var t = tocco; tocco = null; tira = 0; if (!t) return;
      if (t.lato && n === 'touchend' && Math.abs(t.dx) > 36) {
        var p = Math.max(0, Math.min(3, t.da - Math.sign(t.dx)));
        scelta = p; mossoA = performance.now(); scrollTo({ top: annata.offsetTop + corsa() * (p === 3 ? .985 : p / 3), behavior: 'instant' });
      }
      sveglia(); setTimeout(sveglia, 180);
    }, { passive: true }); });
  }
  function cammina(dt) {
    var W = fila.clientWidth, meta = lim((scrollY - annata.offsetTop) / corsa()); if (W < 720) meta = aPassi(meta);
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
  var campo = document.querySelector('.campo'), vetro = campo.querySelector('.mirino'), provini = document.querySelectorAll('.provini canvas'), scattate = [], stanze = [[0, 1.1], [1.1, 2.34], [2.34, 3.54], [3.54, 4.58]].map(function (z) { return [z[0] / 4.58, z[1] / 4.58]; }), inVista = false, dove = [.5, .45], verso = [.5, .45], libero = 0, scatti = 0, fermata = '';
  new IntersectionObserver(function (v) { inVista = v[0].isIntersecting; sveglia(); }).observe(campo);
  function sposta(W) { return (aColori.tela.clientWidth - W) * lim((dove[0] - .06) / .88); } // quanto è scorsa la casa
  function misure() { var W = campo.clientWidth, H = campo.clientHeight, a = Math.min(H * .74, W * .46), l = a * 1.5; if (l > W * .8) { l = W * .8; a = l / 1.5; } l = mix(l, W - 28, pieno); a = mix(a, H - 28, pieno); return { W: W, H: H, l: l, a: a, x: 14 + lim((dove[0] * W - l / 2 - 14) / Math.max(1, W - l - 28)) * (W - l - 28), y: 14 + lim((dove[1] * H - a / 2 - 14) / Math.max(1, H - a - 28)) * (H - a - 28) }; }
  function mirino(ora, dt) {
    if (!inVista) return false;
    if (!calmo && ora > libero) verso = [.5 + .5 * Math.sin(ora / 5200), .5 + .2 * Math.sin(ora / 2600)];
    var k = calmo ? 1 : Math.min(1, dt * 6); dove = [mix(dove[0], verso[0], k), mix(dove[1], verso[1], k)];
    pieno = Math.abs(pienoMeta - pieno) < .002 || calmo ? pienoMeta : pieno + (pienoMeta - pieno) * Math.min(1, dt * 5);
    var m = misure(), via = sposta(m.W), nuova = [m.x, m.y, m.l, via * 2].map(Math.round).join();
    if (nuova !== fermata) {
      fermata = nuova; vetro.style.cssText = 'width:' + m.l + 'px;height:' + m.a + 'px;transform:translate(' + m.x + 'px,' + m.y + 'px)';
var largo = aColori.tela.clientWidth, x = m.x + via;
      aColori.tela.style.clipPath = 'inset(' + m.y + 'px ' + (largo - x - m.l) + 'px ' + (m.H - m.y - m.a) + 'px ' + x + 'px)';
      estate.tela.style.transform = aColori.tela.style.transform = 'translate3d(' + -via + 'px,0,0)';
    }
    return !calmo;
  }
  function punta(e) { var r = campo.getBoundingClientRect(); verso = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; libero = performance.now() + 3500; sveglia(); }
  function ritaglio(i) { // la stanza intera, in formato 3:2
    var t = aColori.tela, x0 = stanze[i][0] * t.width + (i ? t.height * .034 : 0), l = stanze[i][1] * t.width - x0 - (i === 3 ? t.height * .034 : 0), a = Math.min(t.height, l / 1.5), y = (t.height - a) * [.85, .8, .8, .75][i]; l = a * 1.5 < l ? a * 1.5 : l;
    return [(x0 + stanze[i][1] * t.width - (i === 3 ? t.height * .034 : 0) - l) / 2, y, l, l / 1.5];
  }
  function bozze() { [].forEach.call(provini, function (c, i) { if (scattate[i] || !estate.tela.width) return; var z = ritaglio(i), x = c.getContext('2d'); x.clearRect(0, 0, 480, 320); x.drawImage(estate.tela, z[0], z[1], z[2], z[3], 0, 0, 480, 320); }); }
  function stampa(i, z) { // z: il pezzo inquadrato; senza, tutta la stanza
    var c = provini[i], b = c.parentNode; z = z || ritaglio(i); scattate[i] = true; if (aColori.ora < 1) { aColori.ora = aColori.meta = 1; aColori.traccia(); }
    c.getContext('2d').clearRect(0, 0, 480, 320); c.getContext('2d').drawImage(aColori.tela, z[0], z[1], z[2], z[3], 0, 0, 480, 320); b.classList.add('fatta');
    if (!calmo) { c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, easing: 'ease-out' }); b.animate([{ transform: 'scale(.94)' }, { transform: 'scale(1.03) rotate(-1deg)' }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.34,1.3,.5,1)' }); }
  }
  function scatta() {
    var m = misure(), via = sposta(m.W), t = aColori.tela, d = t.width / t.clientWidth, l = Math.min(m.l, m.a * 1.5), a = l / 1.5, x = (m.x + via + (m.l - l) / 2) * d, centro = (x + l * d / 2) / t.width, i = 0;
    while (i < 3 && centro > stanze[i][1]) i++;
    stampa(i, [x, (m.y + (m.a - a) / 2) * d, l * d, a * d]); if (!macchina || !macchina.presa()) parla(id('scatta').querySelector('span'), 'Fatta', 'Scattate');
    if (!calmo) vetro.firstElementChild.animate([{ opacity: .95 }, { opacity: 0 }], { duration: 520, easing: 'ease-out' });
  }
  [].forEach.call(provini, function (c, i) { c.parentNode.addEventListener('click', function () { // la macchina va alla stanza toccata
    var W = campo.clientWidth, largo = aColori.tela.clientWidth, cx = (stanze[i][0] + stanze[i][1]) / 2 * largo, prima = dove, meglio = 1e9, k; for (k = 0; k <= 50; k++) { dove = [k / 50, .6]; var m = misure(), e = Math.abs(m.x + m.l / 2 + sposta(W) - cx); if (e < meglio) { meglio = e; verso = dove; } } dove = prima; libero = performance.now() + 3500; sveglia();
    var r = c.getBoundingClientRect(); if (macchina) macchina.manda(r.left + r.width * .5, r.top + r.height * .5, function () { stampa(i); }); else stampa(i);
  }); });
  campo.addEventListener('pointermove', punta);
  campo.addEventListener('click', function (e) { punta(e); if (macchina) macchina.usa(e, scatta); else scatta(); });
  id('scatta').addEventListener('click', function (e) {
    if (!macchina) return scatta(); if (macchina.prendi(e)) return;
    libero = performance.now() + 1800; verso = dove.slice(); var m = misure(), r = campo.getBoundingClientRect();
    macchina.manda(r.left + m.x + m.l / 2, r.top + m.y + m.a * .55, scatta);
  });

  // Macchina fotografica e annaffiatoio lasciano il pulsante e diventano il cursore.
  // Col mouse si prendono in mano; con il dito partono da soli, fanno il loro lavoro e tornano a posto.
  function Attrezzo(b, zona, sezione, punta_, grande, invito) {
    var io = this, fermo = b.querySelector('svg'), scritta = b.querySelector('span'), detto = scritta.textContent, mano = document.createElement('div'), presa = false, scelto = false, torna = null, mira = null, x = 0, y = 0, s = 1, gira = 0, raf = 0, prima = 0;
    mano.className = 'in-mano'; mano.setAttribute('aria-hidden', 'true'); mano.appendChild(fermo.cloneNode(true)); mano.id = 'mano-' + b.id; document.body.appendChild(mano);
    function casa() { var r = fermo.getBoundingClientRect(); return [r.left + punta_[0] * r.width, r.top + punta_[1] * r.height, 1]; }
    function su() { if (presa) return; var c = casa(), r = fermo.getBoundingClientRect(); mano.style.width = r.width + 'px'; mano.style.height = r.height + 'px'; if (!raf) { x = c[0]; y = c[1]; s = 1; } presa = true; torna = null; mano.style.visibility = 'visible'; fermo.classList.add('fuori'); prima = 0; if (!raf) raf = requestAnimationFrame(segui); }
    function giu() { if (!presa) return; presa = scelto = false; mira = null; sezione.classList.remove('con-attrezzo'); muta(scritta, detto); }
    function segui(ora) {
      var dt = prima ? Math.min(.04, (ora - prima) / 1000) : .016, m = presa && mira ? [mira[0], mira[1], grande()] : casa(), k = 1 - Math.exp(-dt * (presa ? (torna === 'lancio' ? 7 : 22) : 9)), dx = (m[0] - x) * k; prima = ora;
      x += dx; y += (m[1] - y) * k; s += (m[2] - s) * (1 - Math.exp(-dt * 9)); gira += (Math.max(-14, Math.min(14, dx * .9)) - gira) * Math.min(1, dt * 8);
      mano.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + gira + 'deg) scale(' + s + ') translate(' + -punta_[0] * 100 + '%,' + -punta_[1] * 100 + '%)';
      if (!presa && Math.abs(m[0] - x) + Math.abs(m[1] - y) < 1.2 && Math.abs(s - 1) < .02) { mano.style.visibility = 'hidden'; fermo.classList.remove('fuori'); raf = 0; return; }
      raf = requestAnimationFrame(segui);
    }
    function lavora() { mano.classList.remove('usa'); void mano.offsetWidth; mano.classList.add('usa'); clearTimeout(io.fine); io.fine = setTimeout(function () { mano.classList.remove('usa'); }, b.id === 'pianta' ? 1500 : 260); }
    function dentro(e) { var r = zona.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; }
    this.presa = function () { return scelto; };
    // vero se l'ha presa (o posata) il mouse; con dito e tastiera va da sola
    this.prendi = function (e) {
      if (!e.detail || (e.pointerType && e.pointerType !== 'mouse') || !matchMedia('(hover:hover)').matches) return false;
      if (scelto) { giu(); return true; }
      su(); scelto = true; mira = [e.clientX, e.clientY]; sezione.classList.add('con-attrezzo'); muta(scritta, invito); return true;
    };
    this.usa = function (e, fa) { if (presa && mira && torna !== 'lancio') { mira = [e.clientX, e.clientY]; lavora(); setTimeout(fa, 140); } else io.manda(e.clientX, e.clientY, fa); };
    this.manda = function (a, c, fa) { // andata, lavoro, ritorno
      su(); torna = 'lancio'; mira = [Math.max(40, Math.min(innerWidth - 40, a)), Math.max(70, Math.min(innerHeight - 40, c))]; clearTimeout(io.arrivo); clearTimeout(io.ritorno);
      io.arrivo = setTimeout(function () { lavora(); fa(); }, 620); io.ritorno = setTimeout(giu, b.id === 'pianta' ? 2300 : 1150);
    };
    sezione.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || torna === 'lancio' && presa) return;
      if (dentro(e)) su(); else if (!scelto) return giu();
      mira = [e.clientX, e.clientY];
    });
    sezione.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && torna !== 'lancio') giu(); });
    addEventListener('scroll', function () { if (presa && torna !== 'lancio' && mira) { var r = sezione.getBoundingClientRect(); if (mira[1] < r.top || mira[1] > r.bottom) giu(); } }, { passive: true });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') giu(); });
  }
  var macchina = calmo ? null : new Attrezzo(id('scatta'), campo, document.querySelector('.foto'), [.02, .02], function () { return Math.min(.8, 84 / id('scatta').querySelector('svg').getBoundingClientRect().width); }, 'Inquadrate');

  // Upupa e civetta. Le ali sono una catena che si flette: la punta segue la spalla con un po' di ritardo.
  var NS = 'http://www.w3.org/2000/svg';
  function Ali(svg, notte) {
    var N = 24, ali = [].slice.call(svg.querySelectorAll('.ala')), bande = notte ? [[.3, .42], [.56, .67]] : [[.2, .32], [.42, .54], [.64, .75], [.85, .92]];
    ali.forEach(function (g) { g.innerHTML = ''; for (var i = 0; i <= bande.length + 1; i++) { var p = document.createElementNS(NS, 'path'); p.setAttribute('fill', !i ? (notte ? '#a98270' : '#2a1a1c') : i > bande.length ? 'none' : notte ? '#e6cfc4' : '#f7fbf9'); if (i && i <= bande.length) p.setAttribute('stroke', 'none'); g.appendChild(p); } });
    // fase del battito, ampiezza, angolo medio, apertura (da chiusa 0 a distesa 1)
    return function (fase, amp, medio, aperta) {
      ali.forEach(function (g, n) {
        var lato = n ? 1 : -1, R = (notte ? 98 : 86) * aperta, su = 0, fuori = 0, davanti = [], dietro = [], i;
        for (i = 0; i <= N; i++) {
          var s = i / N, an = medio + amp * Math.sin(fase - 1.25 * s) * (.55 + .6 * s), punta = Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (s - .5) / .5), 2.6)));
          if (i) { su += Math.sin(an) / N; fuori += Math.cos(an) / N; }
          if (notte) { var w = 46 * (.8 + .35 * s) * (.62 + .25 * Math.cos(an)), x = lato * R * fuori, y = -R * su - 7 * (1 - s), smusso = w * (1 - punta) * .5; davanti.push([x, y + smusso]); dietro.push([x - lato * 7 * s * punta, y + w - smusso]); }
          else { var c = 47 * (.82 + .45 * s), sm = c * (1 - punta) * .5, xa = 17 - 24 * s * s, ya = -R * su + (n ? .3 : -.24) * R * fuori; davanti.push([xa - sm, ya]); dietro.push([xa - c + sm, ya + (5 * Math.cos(fase - 1.6) * s + 4) * punta]); }
        }
        function fetta(a, b) { var l = [], m = [], k; for (k = 0; k <= 4; k++) { var z = mix(a, b, k / 4) * N, i0 = Math.min(N - 1, Math.floor(z)), v = z - i0; l.push([mix(davanti[i0][0], davanti[i0 + 1][0], v), mix(davanti[i0][1], davanti[i0 + 1][1], v)]); m.unshift([mix(dietro[i0][0], dietro[i0 + 1][0], v), mix(dietro[i0][1], dietro[i0 + 1][1], v)]); } return l.concat(m); }
        function d(l) { return 'M' + l.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L') + 'Z'; }
        var tutta = d(davanti.concat(dietro.slice().reverse())); g.firstChild.setAttribute('d', tutta); g.lastChild.setAttribute('d', tutta);
        bande.forEach(function (b, k) { g.childNodes[k + 1].setAttribute('d', d(fetta(b[0], b[1]))); });
      });
    };
  }

  // Posate: scatti brevi della testa e lunghe pause, come fanno gli uccelli, mai un movimento continuo
  function posata(svg, notte, inScena) {
    if (calmo) return; var testa = svg.querySelector('.ferma .testa'), volto = svg.querySelector('.ferma .volto'), coda = svg.querySelector('.ferma .coda'), corpo = svg.querySelector('.ferma'), occhi = svg.querySelectorAll('.ferma .occhio');
    function gira(el, t, ms, curva) { if (!el) return; el.style.transition = 'transform ' + ms + 'ms ' + (curva || 'cubic-bezier(.3,0,.2,1)'); el.style.transform = t; }
    function batti() { [].forEach.call(occhi, function (o) { o.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.08)' }, { transform: 'scaleY(1)' }], { duration: notte ? 300 : 150 }); }); }
    function cresta(si) { svg.classList.toggle('cresta-su', si); }
    var gesti = notte ? [
      function () { gira(volto, 'translateX(-9px) scaleX(.92)', 420); return 1900; }, function () { gira(volto, 'translateX(9px) scaleX(.92)', 480); return 2200; },
      function () { gira(volto, '', 420); gira(testa, 'rotate(-16deg)', 380); return 1500; }, function () { gira(testa, 'rotate(12deg) translateY(-2px)', 380); return 1300; },
      function () { gira(volto, '', 380); gira(testa, '', 420); batti(); return 2400; }, function () { batti(); setTimeout(batti, 380); return 1700; },
      function () { corpo.animate([{ transform: 'none' }, { transform: 'scale(1.06,.97)' }, { transform: 'rotate(1.5deg) scale(1.06,.98)' }, { transform: 'rotate(-1.5deg) scale(1.05,.98)' }, { transform: 'none' }], { duration: 750, easing: 'ease-in-out' }); return 2600; }
    ] : [
      function () { gira(testa, 'rotate(-9deg)', 110); return 800; }, function () { gira(testa, 'rotate(6deg) translateX(2px)', 100); return 650; }, function () { gira(testa, '', 130); batti(); return 1500; },
      function () { gira(testa, 'rotate(24deg) translate(5px,5px)', 190); setTimeout(function () { gira(testa, 'rotate(17deg) translate(3px,3px)', 90); }, 260); setTimeout(function () { gira(testa, 'rotate(25deg) translate(5px,6px)', 80); }, 400); setTimeout(function () { gira(testa, '', 210); }, 620); return 1900; },
      function () { cresta(true); setTimeout(function () { cresta(false); }, 1500); return 2700; },
      function () { gira(coda, 'rotate(-7deg)', 100); setTimeout(function () { gira(coda, '', 260); }, 130); return 1100; },
      function () { corpo.animate([{ transform: 'none' }, { transform: 'scale(1.03,.93)', offset: .25 }, { transform: 'translateY(-9px) scale(.98,1.04)', offset: .55 }, { transform: 'scale(1.03,.95)', offset: .82 }, { transform: 'none' }], { duration: 380 }); return 1800; }
    ], ultimo = -1;
    (function prossimo() { var k; do k = Math.floor(Math.random() * gesti.length); while (k === ultimo); ultimo = k; var r = svg.getBoundingClientRect(), attesa = !document.hidden && inScena() && r.bottom > 0 && r.top < innerHeight ? gesti[k]() : 900; setTimeout(prossimo, attesa * (.75 + Math.random() * .6)); })();
  }

  // Dal pulsante ai contatti in un volo solo, mentre un velo copre il salto di pagina
  var posatoio = document.querySelector('.posatoio'), arrivo = document.querySelector('.arrivo'), contatti = id('contatti'), inViaggio = false;
  function diSera() { return fermo.classList.contains('notte'); }
  posata(posatoio.querySelector('.upupa'), false, function () { return !diSera() && !inViaggio; }); posata(posatoio.querySelector('.civetta'), true, function () { return diSera() && !inViaggio; });
  posata(arrivo.querySelector('.upupa'), false, function () { return arrivo.classList.contains('qui') && !arrivo.classList.contains('di-sera'); }); posata(arrivo.querySelector('.civetta'), true, function () { return arrivo.classList.contains('qui') && arrivo.classList.contains('di-sera'); });
  function curva(a, b, c, d, t) { var n = 1 - t; return n * n * n * a + 3 * n * n * t * b + 3 * n * t * t * c + t * t * t * d; }
  posatoio.addEventListener('click', function (e) {
    var sera = diSera(); if (calmo) { arrivo.classList.toggle('di-sera', sera); arrivo.classList.add('qui'); return; }
    e.preventDefault(); if (inViaggio) return; compagno.torna(); inViaggio = true;
    var ferma = posatoio.querySelector(sera ? '.civetta' : '.upupa'), chi = document.createElement('div'), velo = document.createElement('div'), saltato = false, DURA = sera ? 3700 : 3300, meta = .5;
    // si abbassa sulle zampe, poi si stacca
    ferma.querySelector('.ferma').animate([{ transform: 'none' }, { transform: 'scale(1.05,.86)' }], { duration: 230, easing: 'cubic-bezier(.3,0,.3,1)', fill: 'forwards' });
    setTimeout(function () {
      var da = ferma.getBoundingClientRect(), t0 = 0, prima = 0, fase = 1.4, plana = 0, px = da.left, py = da.top, piega = 0;
      chi.innerHTML = ferma.outerHTML.replace(/(id="|url\(#)([alv]+)\d/g, '$1$29'); chi.className = 'viaggio in-volo'; velo.className = 'velo';
      document.body.appendChild(velo); document.body.appendChild(chi); ferma.style.visibility = 'hidden'; arrivo.classList.remove('qui'); arrivo.classList.toggle('di-sera', sera);
      var batti = Ali(chi.querySelector('svg'), sera), base = chi.getBoundingClientRect().width, W = innerWidth, H = innerHeight, mx = Math.min(W * .6, W - da.width * .9), my = H * .2;
      function vola(ora) {
        if (!t0) { t0 = prima = ora; } var dt = Math.min(.04, (ora - prima) / 1000), t = lim((ora - t0) / DURA); prima = ora;
        if (t > meta && !saltato) { saltato = true; contatti.scrollIntoView({ behavior: 'instant' }); mete(); }
        velo.style.opacity = tratto(.2, .46, t) - tratto(.54, .8, t);
        var a = saltato ? arrivo.getBoundingClientRect() : null, x, y, z, arriva = lim((t - .8) / .2), stacca = 1 - lim(t / .14);
        if (!saltato) { z = t / meta; z = (z < .4 ? z * z / .8 : z - .2) / .8; x = curva(da.left, da.left + W * .05, mix(da.left, mx, .55), mx, z); y = curva(da.top, da.top - H * .16, my - H * .06, my, z); }
        else { z = (t - meta) / (1 - meta); z = 1 - Math.pow(1 - z, 1.9); x = curva(mx, mix(mx, a.left, .5) + W * .06, a.left - W * .05, a.left, z); y = curva(my, my + H * .08, a.top - H * (sera ? .02 : .1), a.top, z); }
        // l'upupa va a ondate, qualche colpo d'ala e poi si lascia cadere; la civetta plana a lungo
        var ritmo = sera ? .5 + .5 * Math.sin(t * DURA / 1000 * 3.1 - 1.2) : .5 + .5 * Math.sin(t * DURA / 1000 * 6.2 - .6), vuole = stacca > 0 || arriva > .1 ? 0 : tratto(.45, .8, ritmo) * (sera ? 1 : .85); plana += (vuole - plana) * Math.min(1, dt * 9);
        y += (sera ? -5 : -15) * Math.sin(t * DURA / 1000 * (sera ? 3.1 : 6.2) - 1.9) * (1 - stacca) * (1 - arriva);
        fase += dt * 6.283 * (sera ? 3 : 6.2) * (1 - plana * .92) * (1 + .3 * stacca + .25 * arriva);
        var amp = mix(sera ? .85 : .95, .1, plana) * (1 + .15 * stacca), medio = mix(.12, sera ? .16 : .3, plana) + .25 * arriva, vx = (x - px) / Math.max(dt, .008), vy = (y - py) / Math.max(dt, .008); px = x; py = y;
        y -= Math.sin(fase + 1.2) * (sera ? 3.4 : 2.6) * (1 - plana); // il corpo sale quando l'ala scende
        batti(fase + .3 * Math.sin(fase), amp, medio, mix(1, .72, Math.max(0, Math.cos(fase)) * (1 - plana)) * mix(.62, 1, lim(t / .07)) * mix(1, .5, tratto(.93, 1, t)));
        var punta = sera ? Math.max(-9, Math.min(9, vx * .012)) : Math.max(-26, Math.min(20, Math.atan2(vy, Math.max(60, vx)) * 28)); punta = mix(punta, sera ? 0 : -20, arriva * (1 - tratto(.95, 1, t))); if (t > .95) punta *= 1 - tratto(.95, 1, t);
        piega += (punta - piega) * Math.min(1, dt * 8); var s = mix(da.width, a ? a.width : da.width, saltato ? z : 0) / base * (1 + .3 * Math.sin(Math.pow(t, .9) * Math.PI)), m = base * s;
        chi.style.transform = 'translate(' + x + 'px,' + y + 'px) translate(' + m * .5 + 'px,' + m * .45 + 'px) rotate(' + piega + 'deg) translate(' + -m * .5 + 'px,' + -m * .45 + 'px) scale(' + s + ')';
        if (t < 1) return requestAnimationFrame(vola);
        var giu = compagno.arriva(); chi.remove(); velo.remove(); ferma.style.visibility = ''; ferma.querySelector('.ferma').getAnimations().forEach(function (n) { n.cancel(); }); inViaggio = false; contatti.focus({ preventScroll: true });
        // tocca terra, molleggia; l'upupa apre la cresta come fa sempre quando si posa
        giu.querySelector('.ferma').animate([{ transform: 'translateY(-3px) scale(.98,1.03)' }, { transform: 'scale(1.06,.88)', offset: .3 }, { transform: 'scale(.99,1.03)', offset: .65 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
        if (!sera) { giu.classList.add('cresta-su'); setTimeout(function () { giu.classList.remove('cresta-su'); }, 1700); }
      }
      requestAnimationFrame(vola);
    }, 230);
  });

  // Le creature del filare. Di giorno una lepre e un capriolo, di sera una cinghialina coi piccoli e un tasso.
  // Corrono davvero: ogni zampa ha coscia e stinco, e il passo segue la strada fatta.
  function cerchio(x, y, r, col, altro) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + col + '" ' + (altro === undefined ? 'stroke="none"' : altro) + '/>'; }
  function tr(d, col, altro) { return '<path d="' + d + '" fill="' + (col || 'none') + '" ' + (altro || '') + '/>'; }
  function occhio(x, y, r) { return '<g class="occhio">' + cerchio(x, y, r, '#2a1a1c') + cerchio(x + r * .35, y - r * .35, r * .34, '#fff') + '</g>'; }
  function svgBestia(classe, quadro_, dentro) { return '<svg class="bestia ' + classe + '" viewBox="' + quadro_ + '">' + dentro + '</svg>'; }
  function disegnaLepre() {
    var P = '#cfa07c', S = '#b5835f', C = '#f7e8db', testa_ = function (or) {
      return '<g class="capo-b"><g class="orecchie">' + or + '</g>' + tr('M94 58C93 44 104 35 118 36C130 37 140 47 141 57C141 68 131 76 117 76C103 76 95 69 94 58Z', P) + tr('M124 63C131 58 140 58 140.500 60C139 69 130 75 121 75.500C118 71 119 66 124 63Z', C, 'stroke="none"') +
        tr('M137 55Q142 55 141 59Q138 61 136 58Z', '#a5384a', 'stroke-width="1.2"') + tr('M136 61Q133 66 129 64') + occhio(121, 53, 4.2) + '<ellipse cx="113" cy="64" rx="5.500" ry="3.500" fill="#f4998f" stroke="none"/>' + tr('M131 67L143 71M130 69L140 76', '', 'stroke-width="1" opacity=".6"') + '</g>';
    }, dritte = tr('M100 44C88 28 82 6 88 -8C99 -2 109 22 110 40Z', S) + tr('M112 40C106 20 108 -4 118 -14C127 -2 127 22 121 39Z', P) + tr('M115 32C112 16 113 2 118 -5C122 6 121 20 119 32Z', '#f4b9a8', 'stroke="none"') + tr('M88 -8C84 0 85 4 86 8L96 4C94 -1 92 -5 88 -8ZM118 -14C113 -8 111 -4 110.500 0L123 1C122.500 -5 121 -10 118 -14Z', '#4a3432', 'stroke="none"');
    return svgBestia('lepre', '0 0 160 140', '<g class="ferma"><g class="coda-b">' + cerchio(33, 113, 10, C, '') + '</g>' + tr('M36 120C28 94 48 72 76 68C96 62 112 72 112 92C112 108 106 122 102 131L52 131C42 131 37 128 36 120Z', P) + tr('M104 73C110 78 113 90 111 104C104 100 100 84 104 73Z', C, 'stroke="none"') +
      tr('M95 96C98 110 97 122 95 131C98 134 110 134 111 130C110 120 113 106 112 92', P) + tr('M46 131C34 108 52 90 70 96C88 102 88 122 78 131', P) + tr('M54 131C56 122 84 121 90 127C92 131 89 132 86 132H56Z', C) + testa_(dritte) + '</g>' +
      '<g class="corre"><g class="busto">' + zampa('zd l', S, 1) + zampa('za l', S) + zampa('za v', P) + '<g class="coda-b">' + cerchio(0, 0, 9, C, '') + '</g><path class="schiena" fill="' + P + '"/>' + zampa('zd v', P, 1) + '<g class="collo"><g transform="translate(-100 -66)">' + testa_('<g transform="rotate(-62 106 42)">' + dritte + '</g>') + '</g></g></g></g>');
  }
  function zampa(cl, col, dietro) { return '<g class="' + cl + '">' + (dietro ? tr('M-12 -8C-14 8 -8 24 2 28C10 26 13 8 11 -6C6 -16 -8 -16 -12 -8Z', col) + '<g class="stinco">' + tr('M-3 -4C-6 6 -5 16 -3 20C2 24 16 25 19 21C19 16 10 14 5 12C5 6 5 0 4 -4Z', col) + '</g>' : tr('M-7 -6C-8 6 -6 16 -4 22L5 22C7 14 8 4 7 -6Z', col) + '<g class="stinco">' + tr('M-4 -3C-5 6 -4 14 -3 18C0 21 9 21 10 18C9 15 5 14 5 12L5 -3Z', col) + '</g>') + '</g>'; }
  // il capriolo: zampe lunghe, specchio bianco dietro, due cornetti. Ascolta fermo, poi va via a balzi
  function disegnaCapriolo() {
    var P = '#cf8f63', S = '#b07449', C = '#fbeee2', K = '#4a3432', corna = 'M18 -64C16 -76 17 -84 13 -93M17 -79L24 -87M27 -65C27 -76 30 -84 29 -94M29 -79L36 -87';
    var collo_ = tr('M-20 8C-10 -8 -4 -20 3 -38L30 -32C27 -12 22 6 13 18C4 24 -12 20 -20 8Z', P, 'stroke="none"') + tr('M-15 -1C-8 -12 -3 -22 3 -38M30 -32C27 -12 22 6 13 18') + tr('M28 -28C26 -12 21 5 13 16C10 6 14 -14 20 -28Z', C, 'stroke="none"') + '<g class="orecchie">' + tr('M27 -64C27 -76 35 -86 45 -88C49 -78 43 -66 35 -61Z', S) + tr(corna, '', 'stroke-width="6.500"') + tr(corna, '', 'stroke="#c9a583" stroke-width="3"') + tr('M9 -57C-6 -58 -19 -66 -22 -77C-9 -80 8 -74 16 -64Z', P) + tr('M6 -61C-4 -63 -12 -69 -15 -74C-6 -75 4 -71 10 -65Z', '#f4b9a8', 'stroke="none"') + '</g>' +
      tr('M1 -46C1 -60 13 -68 27 -66C39 -64 47 -57 56 -49C62 -43 60 -33 52 -31C42 -28 30 -26 20 -28C8 -30 1 -37 1 -46Z', P) + tr('M39 -39C46 -47 58 -47 58.500 -41C58 -33 50 -30.500 40 -30C35 -32 36 -36 39 -39Z', C, 'stroke="none"') + tr('M51 -50Q60.500 -51 60 -45Q55 -41 50 -46Z', K) + tr('M54 -36Q49 -32 44 -35') + occhio(32, -51, 5) + '<ellipse cx="23" cy="-40" rx="6" ry="3.800" fill="#f4998f" stroke="none"/>';
    function lunga(cl, col, dietro) { return '<g class="' + cl + '">' + tr(dietro ? 'M-13 -8C-13 10 -5 24 -4 36C0 39 4 38 5 35C8 24 14 8 12 -6C6 -16 -8 -16 -13 -8Z' : 'M-8 -8C-8 10 -5 24 -4 34C0 37 4 36 5 33C7 22 9 6 8 -8Z', col) + '<g class="stinco">' + tr('M-4 -3L-3 26H4L5 -3Z', col) + tr('M-4 25H5L8 33H-4Z', K) + '</g></g>'; }
    function dritta(x, col, dietro) { return '<g transform="translate(' + x + ' 102)">' + tr(dietro ? 'M-13 -14C-12 8 -3 18 -6 34L-3 62H5L5 34C9 20 14 6 13 -12Z' : 'M-8 -12L-4 62H4L8 -12Z', col) + tr('M-4 60H5L8 69H-4Z', K) + '</g>'; }
    return svgBestia('capriolo', '0 0 180 180', '<g class="ferma">' + dritta(54, S, 1) + dritta(100, S) + dritta(42, P, 1) + dritta(112, P) + '<g class="coda-b"></g>' + tr('M28 92C28 73 50 67 76 69C100 68 120 72 124 88C126 105 108 114 84 113C58 117 30 115 28 92Z', P) + tr('M28 92C27 81 33 74 41 72C49 80 47 99 38 107C31 103 28 98 28 92Z', C) + tr('M56 111C74 107 96 107 112 107C104 113 94 113 84 113C74 114 64 114 56 111Z', C, 'stroke="none"') + '<g transform="translate(112 86)"><g class="capo-b">' + collo_ + '</g></g></g>' +
      '<g class="corre"><g class="busto">' + lunga('zd l', S, 1) + lunga('za l', S) + lunga('za v', P) + '<path class="schiena" fill="' + P + '"/>' + '<g class="coda-b">' + tr('M10 -4C2 -6 -2 6 2 20C8 24 16 18 16 8C16 2 14 -2 10 -4Z', C) + '</g>' + lunga('zd v', P, 1) + '<g class="collo">' + collo_ + '</g></g></g>');
  }
  function gambe(col, zoccolo, lista, su, giu) { return lista.map(function (x, i) { return '<g class="gamba" data-x="' + x + '" data-y="' + su + '"><path fill="' + col + '" d="M-8 -8L-6 ' + (giu - 5) + 'C-5 ' + (giu - 2) + ' 6 ' + (giu - 2) + ' 7 ' + (giu - 5) + 'L10 -8Z"/><path fill="' + zoccolo + '" d="M-6.500 ' + (giu - 6) + 'H7.500C10 ' + (giu - 3) + ' 10 ' + giu + ' 7 ' + giu + 'H-5C-8 ' + giu + ' -8 ' + (giu - 3) + ' -6.500 ' + (giu - 6) + 'Z"/></g>'; }); }
  function disegnaCinghiale(piccolo) {
    var P = piccolo ? '#c99570' : '#94756a', S = piccolo ? '#a87654' : '#735851', K = '#4b3835', z = gambe(P, K, [62, 126], 96, 26), l = gambe(S, K, [76, 138], 96, 26), setole = 'M50 56', i;
    for (i = 0; i < 9; i++) { var a = i / 9, b = (i + 1) / 9, y = function (v) { return 56 - 26 * Math.sin(Math.min(1, v * 1.15) * 1.75); }; setole += 'L' + (50 + a * 86 - 5) + ' ' + (y(a) - 11) + 'L' + (50 + b * 86) + ' ' + y(b); }
    return svgBestia(piccolo ? 'cinghialino' : 'cinghiale', '0 0 210 130', l.join('') + z.join('') + '<g class="tronco"><g class="coda-b">' + tr('M42 70C30 66 26 74 30 82') + tr('M30 82L25 91L33 88Z', K) + '</g>' + (piccolo ? '' : tr(setole + 'Z', K)) +
      tr('M38 78C36 46 68 29 104 30C138 30 160 50 160 76C160 98 138 105 100 105C60 105 40 99 38 78Z', P) + (piccolo ? tr('M50 58Q92 40 140 52M44 74Q90 58 142 70M50 90Q92 76 138 86', '', 'stroke="#f3dcc4" stroke-width="6"') : tr('M66 62l-5 9M84 52l-4 9M78 76l-5 9M100 66l-4 9M112 50l-4 8M96 86l-4 8M118 80l-4 8', '', 'opacity=".45"')) + '</g>' +
      '<g class="capo-b">' + (piccolo ? '<g transform="translate(-24 -14) scale(1.17)">' : '<g>') + '<g class="orecchie">' + tr('M136 50C128 36 130 26 136 22C146 26 152 36 152 46Z', S) + '</g>' + tr('M126 66C124 48 140 38 156 43C168 47 176 60 194 68C201 72 201 88 194 91C182 95 172 100 156 99C138 98 128 86 126 66Z', P) + tr('M150 47C142 36 145 25 152 22C161 27 165 38 163 48Z', P) +
      '<ellipse cx="196" cy="79.500" rx="6.500" ry="11.500" fill="#f0a99b"/>' + tr('M195 75v3M198 82v3', '', 'stroke-width="2.4"') + (piccolo ? '' : tr('M178 93C180 86 184 82 188 81C188 88 185 93 182 95Z', '#fdf6ee')) + tr('M172 90Q166 94 160 90') + occhio(164, 64, piccolo ? 6 : 4.8) + '<ellipse cx="154" cy="78" rx="7" ry="4.500" fill="#f4998f" stroke="none"/></g></g>');
  }
  function disegnaTasso() {
    var G = '#a9b4b3', K = '#3d3437', B = '#f7fbf9', z = gambe(K, K, [54, 122], 92, 24), l = gambe('#2c2528', K, [68, 134], 92, 24);
    return svgBestia('tasso', '0 0 210 124', l.join('') + z.join('') + '<g class="tronco"><g class="coda-b">' + tr('M34 76C22 72 12 78 10 86C18 92 30 92 38 88Z', '#dfe7e4') + '</g>' + tr('M30 80C28 52 62 40 98 42C134 42 152 58 152 80C152 98 132 103 92 103C52 103 32 98 30 80Z', G) + tr('M34 90C60 98 120 98 149 90C143 100 124 103 92 103C58 103 39 100 34 90Z', K, 'stroke="none"') +
      tr('M56 58l-6 7M74 52l-5 8M94 54l-5 8M66 72l-6 7M88 72l-5 8M110 62l-5 8M108 80l-5 7', '', 'opacity=".45"') + '</g>' + '<g class="capo-b"><g class="orecchie">' + cerchio(136, 48, 8.5, K, '') + cerchio(135, 48, 3.6, '#f4b9a8') + '</g>' +
      tr('M124 70C122 52 136 43 152 47C168 51 180 66 194 75C200 80 198 90 190 92C176 96 164 98 150 97C134 95 125 86 124 70Z', B) + tr('M128 56C140 52 160 58 186 74C190 78 188 84 182 84C164 80 144 76 126 78C123 70 124 62 128 56Z', K, 'stroke="none"') + tr('M124 70C122 52 136 43 152 47C168 51 180 66 194 75C200 80 198 90 190 92C176 96 164 98 150 97C134 95 125 86 124 70Z') + cerchio(195, 79, 6, K, '') + cerchio(193.5, 77, 1.6, '#fff') +
      '<g class="occhio">' + cerchio(159, 69, 5.4, B) + cerchio(160, 69, 3.9, '#2a1a1c') + cerchio(161.4, 67.6, 1.3, '#fff') + '</g><ellipse cx="150" cy="87" rx="6.500" ry="4" fill="#f4998f" stroke="none"/>' + tr('M182 89Q176 93 171 89') + '</g>');
  }
  function Bestia(specie, casa_) {
    var veloce = specie === 'lepre' || specie === 'capriolo';
    var d = document.createElement('div'); d.className = 'creatura ' + (veloce ? 'di-giorno' : 'di-notte'); d.setAttribute('aria-hidden', 'true');
    d.innerHTML = specie === 'lepre' ? disegnaLepre() : specie === 'capriolo' ? disegnaCapriolo() : specie === 'tasso' ? disegnaTasso() : disegnaCinghiale(specie === 'piccolo'); casa_.appendChild(d);
    var svg = d.firstChild, vb = svg.viewBox.baseVal, corre = svg.querySelector('.corre'), ferma = svg.querySelector('.ferma'), capo = svg.querySelector('.capo-b'), tronco = svg.querySelector('.tronco'), gg = [].slice.call(svg.querySelectorAll('.gamba')), io = this, vecchia = '';
    var lepre = veloce, cervo = specie === 'capriolo', zz = lepre && ['.zd.l', '.za.l', '.zd.v', '.za.v'].map(function (c) { var g = corre.querySelector(c); return [g, g.querySelector('.stinco')]; }), busto = lepre && corre.querySelector('.busto'), collo = lepre && corre.querySelector('.collo'), schiena = lepre && corre.querySelector('.schiena'), codino = lepre && corre.querySelector('.coda-b');
    this.el = d; this.svg = svg; this.x = 0; this.v = 0; this.verso = 1; this.gira = 1; this.fase = Math.random() * 6; this.largo = 100;
    this.misura = function (l) { io.largo = l; svg.style.width = l + 'px'; };
    function posa_(n) { if (n === vecchia) return; vecchia = n; if (lepre) { corre.style.display = n === 'corre' ? '' : 'none'; ferma.style.display = n === 'corre' ? 'none' : ''; } }
    // galoppo: raccolta con la schiena ad arco, poi lunga distesa in aria
    var R = [22, 78, 30, 40, 70, 30, 96, 52, 108, 66, 104, 88, 70, 98, 26, 98], D = [6, 74, 26, 52, 70, 50, 104, 58, 122, 66, 118, 88, 74, 92, 12, 94];
    function galoppo(f) {
      var e = .5 + .5 * Math.sin(f), p = R.map(function (r, i) { return mix(r, D[i], e); }), aria = Math.max(0, Math.sin(f + .35)) * 15 + Math.max(0, -Math.sin(f + .2)) * 5, x0 = 12;
      schiena.setAttribute('d', 'M' + p[0] + ' ' + p[1] + 'C' + [p[2], p[3], p[4], p[5], p[6], p[7]].join(' ') + 'C' + [p[8], p[9], p[10], p[11], p[12], p[13]].join(' ') + 'C' + [p[14], p[15], p[0] - 6, p[1] + 12, p[0], p[1]].join(' ') + 'Z');
      busto.setAttribute('transform', 'translate(' + x0 + ' ' + ((cervo ? 21 : 13) - aria) + ') rotate(' + (-7 * Math.cos(f)) + ' 62 74)'); codino.setAttribute('transform', 'translate(' + (p[0] - 3) + ' ' + (p[1] - 6) + ')');
      collo.setAttribute('transform', 'translate(' + (p[8] - (cervo ? 14 : 11)) + ' ' + (p[9] + (cervo ? 12 : -3)) + ') rotate(' + (7 * Math.cos(f) + 3) + ')'); collo.querySelector('.orecchie').setAttribute('transform', 'rotate(' + (9 * Math.sin(f - 1)) + (cervo ? ' 16 -60)' : ' 108 44)'));
      zz.forEach(function (z, i) { var die = i % 2 === 0, ff = f - (i < 2 ? .45 : 0), q = Math.sin(ff), a = die ? mix(-52, 66, .5 + .5 * q) : mix(48, -64, .5 + .5 * q), b = die ? mix(34, 6, .5 + .5 * Math.sin(ff - .5)) : mix(52, -4, .5 + .5 * Math.sin(ff - .4));
        z[0].setAttribute('transform', 'translate(' + (die ? p[0] + 14 : p[8] - 12) + ' ' + (die ? p[1] + 4 : p[9] + 18) + ') rotate(' + a + ')'); z[1].setAttribute('transform', 'translate(0 ' + (cervo ? 34 : die ? 24 : 20) + ') rotate(' + b + ')'); });
    }
    function passo_(f, forza, muso) {
      gg.forEach(function (g, i) { var ff = f + [0, 3.1416, 3.1416, 0][i], a = 26 * Math.sin(ff) * forza, su = Math.max(0, Math.cos(ff)) * 6 * forza; g.setAttribute('transform', 'translate(' + g.dataset.x + ' ' + (+g.dataset.y - su) + ') rotate(' + -a + ')'); });
      var b = Math.abs(Math.sin(f)) * 2.6 * forza; tronco.setAttribute('transform', 'translate(0 ' + -b + ') rotate(' + Math.sin(f * 2 + .6) * .9 * forza + ' 100 80)');
      capo.setAttribute('transform', 'translate(0 ' + (-b * 1.3) + ') rotate(' + (Math.sin(f * 2 - .5) * 2.2 * forza + muso) + ' 134 70)');
    }
    this.muso = 0; this.musoMeta = 0;
    // y: terra sotto le zampe; corsa: quanta strada fa in un ciclo di passo
    this.muovi = function (dt, y, ferma_) {
      var va = Math.abs(io.v); if (io.guida) io.verso = io.guida; else if (va > (lepre ? 4 : io.largo * .12)) io.verso = io.v > 0 ? 1 : -1; io.gira += (io.verso - io.gira) * Math.min(1, dt * 13);
      io.fase += dt * va / (io.largo * (lepre ? 1.25 : .5)) * 6.283; io.muso += (io.musoMeta - io.muso) * Math.min(1, dt * 6);
      if (lepre) { posa_(ferma_ ? 'ferma' : 'corre'); if (!ferma_) galoppo(io.fase); } else passo_(io.fase, lim(va / (io.largo * .25)), io.muso + (io.muso > 8 ? 2.5 * Math.sin(performance.now() / 85) : 0));
      var m = io.largo, alto = m * vb.height / vb.width, g = Math.abs(io.gira) < .12 ? .12 : io.gira;
      d.style.transform = 'translate(' + (io.x - m / 2) + 'px,' + (y - alto * .955) + 'px) scaleX(' + g + ')'; d.style.transformOrigin = '50% 100%';
    };
    this.molla = function () { ferma.animate([{ transform: 'scale(1.1,.8)' }, { transform: 'scale(.96,1.06)', offset: .5 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); };
    this.gesto = function () {
      [].forEach.call(svg.querySelectorAll('.occhio'), function (o) { o.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.08)' }, { transform: 'scaleY(1)' }], { duration: 170 }); });
      var or = (ferma || svg).querySelector('.orecchie'), k = Math.random();
      or.animate([{ transform: 'none' }, { transform: 'rotate(' + (k < .5 ? -13 : 9) + 'deg)' }, { transform: 'none' }, { transform: 'rotate(5deg)' }, { transform: 'none' }], { duration: 520, easing: 'ease-in-out' });
      if (lepre && k > .4) ferma.querySelector('.capo-b').animate([{ transform: 'none' }, { transform: 'rotate(-9deg)', offset: .15 }, { transform: 'rotate(-9deg)', offset: .7 }, { transform: 'rotate(5deg)', offset: .85 }, { transform: 'none' }], { duration: 1500, easing: 'ease-in-out' });
    };
    if (!lepre) passo_(0, 0, 0);
  }

  // Un posto con le sue bestie: decide dove vanno, guardando la parte di filare che si vede
  function Tana(sezione, casa_, dis, finestra, diurna, notturne) {
    var lepre = new Bestia(diurna, casa_), notte_ = notturne.map(function (n) { return new Bestia(n, casa_); }), capo = notte_[0], vista = false, u = 0, su = 0, W = 0, pronta = false, io = this;
    var L = { meta: 0, attesa: 2, gesto: 1.2, ferma: true }, N = { meta: 0, attesa: 1, gesto: 1 };
    new IntersectionObserver(function (v) { vista = v[0].isIntersecting; sveglia(); }).observe(sezione);
    function terra(x) { return su + dis.terra(Math.max(0, Math.min(casa_.clientWidth, x))); }
    this.misura = function () {
      if (!dis.u) return; u = dis.u; W = finestra().l; su = dis.tela.offsetTop; if (!calmo) su = casa_.clientHeight - dis.tela.clientHeight;
      lepre.misura(diurna === 'capriolo' ? Math.min(u * .66, 290) : Math.min(u * .44, 190)); notte_.forEach(function (b, i) { b.misura(Math.min(u * (notturne[i] === 'piccolo' ? .28 : notturne[i] === 'tasso' ? .5 : .62), notturne[i] === 'piccolo' ? 115 : 250, W * (notturne[i] === 'piccolo' ? .23 : .5))); });
      if (!pronta) { pronta = true; var f = finestra(); lepre.x = L.meta = varco(f.x + W * .62); capo.x = N.meta = inFila(f, 1); notte_.forEach(function (b, i) { b.x = capo.x - i * b.largo; }); }
      [lepre].concat(notte_).forEach(function (b) { b.muovi(0, terra(b.x), true); });
    };
    // lo spazio libero tra un ceppo e l'altro
    function varco(x) { var p = u * 2.5 / 3, primo = u * .55 - u * 2.5 + u * .5 + p * .62; if (dis === vuoto) { var L_ = casa_.clientWidth, giovane = L_ * (L_ < 600 ? .66 : .6), v = Math.max(lepre.largo * .55, Math.min(L_ * .8, x)); return Math.abs(v - giovane) < lepre.largo * .75 ? giovane - lepre.largo * .8 : v; } return Math.max(u * .25, Math.min(casa_.clientWidth - u * .25, primo + Math.round((x - primo) / p) * p)); }
    this.spavento = function (x) { if (diurna === 'lepre' && L.ferma && Math.abs(lepre.x - x) < lepre.largo * .75) { L.meta = varco(lepre.x + (lepre.x > x ? 1 : -1) * u * 1.4); L.ferma = false; } };
    // il capriolo ascolta finché qualcuno pianta: alza la testa, scappa lontano da lì e torna quando c'è di nuovo quiete
    this.fuga = function (x) {
      if (calmo || !pronta) return; L.quiete = 6; if (L.fugge || diSera()) return; L.fugge = L.ferma ? 'allerta' : 'via'; L.conto = .16; L.lato = lepre.x >= x ? 1 : -1;
      if (L.ferma) lepre.molla();
    };
    function ascolta(dt) {
      var L_ = casa_.clientWidth, fuori = lepre.largo * .8;
      if (L.fugge === 'allerta') { L.conto -= dt; if (L.conto < 0) L.fugge = 'via'; }
      if (L.fugge === 'via') { L.ferma = false; lepre.v += (L.lato * Math.max(u * 2.5, L_ * .5) - lepre.v) * Math.min(1, dt * 9); lepre.x += lepre.v * dt; if (lepre.x < -fuori || lepre.x > L_ + fuori) { L.fugge = 'lontano'; lepre.v = 0; } }
      else if (L.fugge === 'lontano') { L.quiete -= dt; if (L.quiete < 0) { L.fugge = 'torna'; L.meta = varco(L_ * (lepre.x < 0 ? .3 : .4)); } }
      else if (L.fugge === 'torna') {
        var d = L.meta - lepre.x; lepre.v += (Math.sign(d) * Math.max(u * .7, Math.min(u * 1.7, Math.abs(d) * 2.2)) - lepre.v) * Math.min(1, dt * 7);
        if (Math.abs(d) < Math.abs(lepre.v) * dt + 2) { lepre.x = L.meta; lepre.v = 0; L.ferma = true; L.fugge = ''; lepre.molla(); } else lepre.x += lepre.v * dt;
      } else { L.gesto -= dt; if (L.gesto < 0) { lepre.gesto(); L.gesto = 1.1 + Math.random() * 1.8; } }
      lepre.muovi(dt, terra(lepre.x), L.ferma);
    }
    // la fila intera dentro lo schermo: chi guida sta avanti, i piccoli dietro
    function inFila(f, verso) { var coda = 0; notte_.forEach(function (b, i) { if (i) coda += b.largo * (i > 1 ? 1.02 : .52) + (i > 1 ? 0 : notte_[0].largo * .5); }); coda += notte_[notte_.length - 1].largo * .5; var testa_ = capo.largo * .5, libero_ = Math.max(0, W - coda - testa_); return f.x + (verso > 0 ? coda + libero_ * .55 : W - coda - libero_ * .55); }
    this.vai = function (dt, sera) {
      if (!vista || !pronta) return false; var f = finestra(), sx = (lepre.x - f.x) / W, p = u * 2.5 / 3;
      if (sera && !N.sera) { // appena scende la sera sono già lì
        capo.verso = capo.gira = 1; capo.x = inFila(f, 1) - Math.min(W * .1, u * .3); N.meta = inFila(f, 1); N.attesa = 1.5; notte_.forEach(function (b, i) { if (i) { b.x = notte_[i - 1].x - (notte_[i - 1].largo * .5 + b.largo * .52); b.verso = b.gira = 1; } });
      }
      N.sera = sera;
      if (!sera && diurna === 'capriolo') ascolta(dt);
      else if (!sera) {
        if (sx < -1 || sx > 2) { lepre.x = f.x + (sx < 0 ? -.2 : 1.2) * W; L.meta = varco(f.x + W * .6); L.ferma = false; }
        if (L.ferma) {
          L.attesa -= dt; L.gesto -= dt; if (L.gesto < 0) { lepre.gesto(); L.gesto = 1.3 + Math.random() * 2.2; }
          var va = sx < .14 ? f.x + W * .78 : sx > 1.02 ? f.x + W * .5 : L.attesa < 0 ? f.x + W * (.2 + .65 * Math.random()) : null;
          if (va !== null) { va = varco(va); L.attesa = 3.5 + Math.random() * 3; if (Math.abs(va - lepre.x) > p * .4) { L.meta = va; L.ferma = false; } }
          lepre.v = 0;
        } else {
          if ((L.meta - f.x) / W < .1 && f.muove) L.meta = varco(f.x + W * .8);
          var d = L.meta - lepre.x, vel = Math.max(u * 1.5, Math.min(u * 3.4, Math.abs(d) * 2.6)); lepre.v += (Math.sign(d) * vel - lepre.v) * Math.min(1, dt * 7);
          if (Math.abs(d) < Math.abs(lepre.v) * dt + 2) { lepre.x = L.meta; lepre.v = 0; L.ferma = true; L.gesto = .7; L.attesa = 3.5 + Math.random() * 3; lepre.molla(); } else lepre.x += lepre.v * dt;
        }
        lepre.muovi(dt, terra(lepre.x), L.ferma);
      } else {
        var cx = (capo.x - f.x) / W; if (cx < -.9 || cx > 1.9) { var s = cx < 0 ? -1 : 1; capo.x = f.x + W * (s < 0 ? -.1 : 1.1); notte_.forEach(function (b, i) { b.x = capo.x + s * i * b.largo * 1.1; }); N.meta = inFila(f, -s); N.attesa = 1.5; }
        var dn = N.meta - capo.x, lontana = cx < .05 || cx > .95, segue = f.muove && notte_.length > 1; if (f.muove) N.senso = f.x > N.camera ? 1 : -1; var scorso = segue ? f.x - N.camera : 0; if (Math.abs(scorso) > W * .5) scorso = 0; N.camera = f.x;
        if (segue) { N.meta = inFila(f, N.senso); N.attesa = 1.5; dn = N.meta - capo.x; } // chi scorre se li porta dietro
        if (!segue && notte_.length > 1 && dn * capo.verso < 0 && Math.abs(dn) < W * .22) { N.meta = capo.x; dn = 0; } // arrivata un po' lunga: si ferma lì, senza girare la fila
        if (Math.abs(dn) < 5) { // si ferma ad annusare
          N.attesa -= dt; capo.musoMeta = 13; N.gesto -= dt; if (N.gesto < 0) { notte_[Math.floor(Math.random() * notte_.length)].gesto(); N.gesto = 1 + Math.random() * 1.6; }
          if (N.attesa < 0 || lontana) { N.meta = notte_.length > 1 ? inFila(f, cx > .5 ? -1 : 1) : f.x + W * (cx > .5 ? .18 + .2 * Math.random() : .62 + .22 * Math.random()); if (lontana && notte_.length < 2) N.meta = f.x + W * .6; N.attesa = 2.4 + Math.random() * 2.4; }
        } else { capo.musoMeta = 0; if (lontana && f.muove && !segue) N.meta = f.x + W * .6; }
        var vn = Math.abs(dn) < 5 ? 0 : Math.sign(dn) * Math.min(notte_.length > 1 && (segue || Math.abs(dn) > W * .6 || lontana) ? Math.max(u * 3, W * 1.6) : u * (lontana ? 1.5 : .42), Math.abs(dn) * 2 + 12); if (segue) { // al passo con la pagina: la strada è quella dello schermo, più quel che manca per stare in fila
          var strada_ = scorso + dn * Math.min(1, dt * 2.5); capo.x += strada_; capo.v += (strada_ / Math.max(dt, .008) - capo.v) * Math.min(1, dt * 9); vn = capo.v;
        } else { capo.v += (vn - capo.v) * Math.min(1, dt * (Math.abs(vn) < Math.abs(capo.v) ? 14 : 5)); capo.x += capo.v * dt; } if (!vn) capo.v *= .8;
        notte_.forEach(function (b, i) { // i piccoli trottano dietro, ognuno alla sua distanza
          if (i) { var prima_ = notte_[i - 1], posto = prima_.x - capo.verso * (prima_.largo * .5 + b.largo * .52), e = posto - b.x, fermo_ = Math.abs(e) < b.largo * .12; b.guida = Math.abs(e) < b.largo * 1.1 ? capo.verso : 0; b.v += ((fermo_ ? 0 : Math.sign(e) * Math.min(Math.max(u * 3.4, W * 1.8), Math.abs(e) * 5) + (segue ? scorso / Math.max(dt, .008) : 0)) - b.v) * Math.min(1, dt * 9); b.x += segue ? scorso + e * Math.min(1, dt * 4) : b.v * dt; b.musoMeta = Math.abs(b.v) < 6 && Math.abs(capo.v) < 6 ? (i % 2 ? 15 : -7) : 0; if (Math.abs(b.v) < 6) b.verso = capo.verso; }
          b.muovi(dt, terra(b.x) + u * .035, false);
        });
      }
      return true;
    };
  }
  annata.querySelector('canvas').classList.add('davanti'); [nastro, document.querySelector('.prato')].forEach(function (z) { var b = document.createElement('div'); b.className = 'buio'; z.appendChild(b); });
  var prato = document.querySelector('.prato'), camera = 0;
  var tane = [new Tana(annata, nastro, anno, function () { var W = fila.clientWidth, x = calmo ? 0 : 3 * W * q, m = Math.abs(x - camera) > .5; camera = x; return { x: x, l: W, muove: m }; }, 'lepre', ['cinghiale', 'piccolo', 'piccolo']),
    new Tana(prato, prato, vuoto, function () { var W = prato.clientWidth; return { x: 0, l: W * .8, muove: false }; }, 'capriolo', ['tasso'])];
  if (matchMedia('(hover:hover)').matches && !calmo) [fila, prato].forEach(function (z, i) { z.addEventListener('pointermove', function (e) { tane[i].spavento(e.clientX - (i ? prato : nastro).getBoundingClientRect().left); }); });
  function stelle() {
    var s = nastro.querySelector('.stelle') || document.createElementNS('http://www.w3.org/2000/svg', 'svg'), w = nastro.clientWidth, h = nastro.clientHeight, r = dado(17), d = '', i, righe = [].map.call(nastro.querySelectorAll('h2,.passi p'), function (e) { return [e.offsetLeft - 12, e.offsetTop - 4, e.offsetLeft + e.offsetWidth + 12, e.offsetTop + e.offsetHeight + 4]; });
    if (calmo) return; s.setAttribute('class', 'stelle'); s.setAttribute('viewBox', '0 0 ' + w + ' ' + h); nastro.appendChild(s);
    for (i = 0; i < w / 13; i++) { var x = r() * w, y = r() * h * .5, g = .7 + r() * 1.2; if (!righe.some(function (q) { return x > q[0] && x < q[2] && y > q[1] && y < q[3]; })) d += 'M' + (x - g).toFixed(1) + ' ' + y.toFixed(1) + 'a' + g + ' ' + g + ' 0 1 0 ' + 2 * g + ' 0a' + g + ' ' + g + ' 0 1 0 ' + -2 * g + ' 0'; }
    s.innerHTML = '<path d="' + d + '"/>';
  }

  // Upupa e civetta accompagnano chi legge: quando il posatoio esce dallo schermo si staccano e vanno al prossimo,
  // una lettera, la testa di un palo, il bordo del telefono. Se non ce n'è uno in vista restano in volo accanto alla pagina.
  function Compagno() {
    var d = document.createElement('div'), casa_ = posatoio, stato = 'casa', qui = 0, meta = 0, io = this, x = 0, y = 0, vx = 0, vy = 0, s = 1, s0 = 1, t = 0, T = 1, P0, V0, fase = 1, plana = 0, piega = 0, gira = 1, verso = 1, ultimoY = scrollY, scende = 1, tempo = 0, grande = 100, ctx = document.createElement('canvas').getContext('2d');
    d.className = 'viaggio compagno'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = [].map.call(posatoio.querySelectorAll('svg'), function (v) { return v.outerHTML.replace(/(id="|url\(#)([alv]+)\d/g, '$1$28'); }).join('');
    var figure_ = d.querySelectorAll('svg'), giorno_ = d.querySelector('.upupa:not(.civetta)'), gufo = d.querySelector('.civetta'), ali = [Ali(giorno_, false), Ali(gufo, true)]; d.style.display = 'none'; document.body.appendChild(d);
    posata(giorno_, false, function () { return stato === 'posa' && !diSera(); }); posata(gufo, true, function () { return stato === 'posa' && diSera(); });
    function lettera(h, i) { // la cima di una lettera, come posatoio
      return { casa: h, dove: function () {
        var n = h.firstChild, r = document.createRange(), c = getComputedStyle(h); r.setStart(n, i); r.setEnd(n, i + 1); r = r.getBoundingClientRect(); ctx.font = c.fontWeight + ' ' + c.fontSize + ' "Winky Sans"'; var m = ctx.measureText(n.data.charAt(i));
        return [r.left + r.width * .5, r.top + (r.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent - m.actualBoundingBoxAscent + 1];
      } };
    }
    function bordo(el, q_, host, si) { return { casa: host, si: si, dove: function () { var r = el.getBoundingClientRect(); return [r.left + r.width * q_, r.top]; } }; }
    function palo_(k) { return { casa: nastro, dove: function () { var p_ = anno.pali[k], r = nastro.getBoundingClientRect(); return p_ ? [r.left + p_[0], r.bottom - anno.tela.clientHeight + p_[1]] : [-999, -999]; } }; }
    var leve = document.querySelectorAll('.voci .leva'), hh = annata.querySelectorAll('h2'), arr = arrivo.querySelector('.upupa'), posti_ = [], ultimoPosto;
    this.misura = function () {
      grande = innerWidth < 720 ? 88 : Math.max(104, Math.min(150, innerWidth * .092)); d.style.setProperty('--uc', grande + 'px');
      posti_ = [{ casa: null, si: function () { return p < .035 && scrollY < innerHeight * .5; }, dove: function () { var r = posatoio.getBoundingClientRect(); return [r.left + r.width / 2, r.top]; }, m: function () { return giorno_ && posatoio.querySelector('.upupa').clientWidth || grande; } },
        bordo(tel, .3, fermo, function () { return p > .5; })];
      var lista = anno.pali.map(function (z, k) { return { o: z[0], p: palo_(k) }; }).concat([].map.call(hh, function (h, i) { return { o: h.parentNode.offsetLeft + h.offsetLeft + 60, p: lettera(h, [8, 7, 6, 1][i]) }; })).sort(function (a, b) { return a.o - b.o; });
      lista.forEach(function (z) { posti_.push(z.p); });
      posti_.push(lettera(id('titolo-foto'), 3), bordo(provini[1], .55, provini[1].parentNode), bordo(id('scatta').querySelector('span'), .85, id('scatta').parentNode), lettera(document.querySelector('.componi h2'), 11), bordo(leve[1], .4, leve[1].parentNode), bordo(finto, .62, finto.parentNode), lettera(document.querySelector('.progetti h2'), 6), lettera(document.querySelector('.contatti h2'), 9));
      posti_.push({ casa: prato, dove: function () { var r = arr.getBoundingClientRect(), a = arrivo.getBoundingClientRect(); return [a.left + a.width / 2, a.bottom - a.width * .165]; }, m: function () { return arrivo.getBoundingClientRect().width; } }); ultimoPosto = posti_.length - 1;
      var carta = id('cartolina'); posti_.push(bordo(carta, .3, carta), bordo(carta.querySelector('.spedite'), .8, carta));
      posti_.push(lettera(document.querySelectorAll('.insegna span')[7], 0));
      if (stato === 'posa') attacca(Math.min(qui, ultimoPosto));
    };
    function misuraDi(k) { return (posti_[k].m ? posti_[k].m() : grande) / grande; }
    function buono(k, largo_) { var z = posti_[k]; if (!z || z.si && !z.si()) return false; if (!k) return true; var a = z.dove(), W = innerWidth, H = innerHeight; return largo_ ? a[0] > W * .03 && a[0] < W * .99 && a[1] > grande * .3 && a[1] < H * .99 : a[0] > W * .1 && a[0] < W * .92 && a[1] > grande * .62 && a[1] < H * .84; }
    function cerca() { var k, m = -1, b = 1e9; for (k = 0; k < posti_.length; k++) if (k !== qui && buono(k)) { var e = (k - qui) * scende; e = e > 0 ? e : 40 - e; if (e < b) { b = e; m = k; } } return m; }
    function interni(v) { posatoio.querySelectorAll('svg').forEach(function (e) { e.style.visibility = v ? '' : 'hidden'; }); }
    function scrivi_(px_, py_, giro_) { var m = grande * s; d.style.transform = 'translate(' + (px_ - m * .5) + 'px,' + (py_ - m * .705) + 'px) translate(' + m * .5 + 'px,' + m * .45 + 'px) rotate(' + giro_ + 'deg) scaleX(' + gira + ') translate(' + -m * .5 + 'px,' + -m * .45 + 'px) scale(' + s + ')'; }
    function libera() { if (d.parentNode !== document.body) document.body.appendChild(d); d.style.position = 'fixed'; d.style.display = ''; d.classList.add('in-volo'); }
    function attacca(k) { // posata: sta dentro il suo posatoio, così scorre insieme alla pagina senza tremare
      qui = k; stato = 'posa'; s = misuraDi(k); piega = 0; gira = verso; d.classList.remove('in-volo'); var z = posti_[k], c = z.casa; if (d.parentNode !== c) c.appendChild(d); d.style.position = 'absolute'; d.style.display = ''; segna_();
    }
    function segna_() { var z = posti_[qui], a = z.dove(), r = z.casa.getBoundingClientRect(); x = a[0]; y = a[1]; scrivi_(a[0] - r.left, a[1] - r.top, 0); }
    function parte(k) { P0 = [x, y]; V0 = [vx, vy]; s0 = s; t = 0; meta = k; stato = 'volo'; var a = posti_[k].dove(); T = Math.max(.95, Math.min(2, .75 + Math.hypot(a[0] - x, a[1] - y) / (innerWidth < 720 ? 420 : 760))); }
    this.torna = function () { stato = 'casa'; qui = 0; d.style.display = 'none'; interni(true); };
    this.arriva = function () { interni(true); verso = gira = 1; attacca(ultimoPosto); return figure_[diSera() ? 1 : 0]; };
    this.sparisce = function () { stato = 'via'; d.style.display = 'none'; };
    this.sera = function (si) { d.classList.toggle('di-sera', si); if (stato === 'posa') molleggia(); };
    function molleggia() { d.querySelector(diSera() ? '.civetta .ferma' : '.upupa:not(.civetta) .ferma').animate([{ transform: 'translateY(-3px) scale(.98,1.03)' }, { transform: 'scale(1.06,.88)', offset: .3 }, { transform: 'scale(.99,1.03)', offset: .65 }, { transform: 'none' }], { duration: 480, easing: 'ease-out' }); }
    this.vai = function (dt) {
      if (scrollY !== ultimoY) scende = scrollY > ultimoY ? 1 : -1; ultimoY = scrollY; if (stato === 'via' || !posti_.length) return false;
      if (stato === 'casa') { if (buono(0)) return false; interni(false); var a0 = posti_[0].dove(); x = a0[0]; y = a0[1]; vx = innerWidth * .15; vy = -innerHeight * .55; s = misuraDi(0); verso = gira = 1; libera(); stato = 'aria'; }
      if (stato === 'posa') { if (buono(qui, true)) { segna_(); return false; } segna_(); vx = 0; vy = -innerHeight * .45; libera(); stato = 'aria'; }
      if (stato === 'aria') { x = Math.max(-grande * .4, Math.min(innerWidth + grande * .4, x)); y = Math.max(-grande * .4, Math.min(innerHeight * 1.05, y)); } // dopo un salto di pagina rientra dal bordo
      var sera = diSera(), H = innerHeight, W = innerWidth, k, stacca = 0, arriva_ = 0, ox = x, oy = y; tempo += dt;
      if (stato === 'volo' && !buono(meta, true)) { stato = 'aria'; y = Math.max(-grande * .4, Math.min(H * 1.05, y)); x = Math.max(-grande * .4, Math.min(W + grande * .4, x)); }
      if (stato === 'aria') { k = cerca(); if (k < 0 && buono(qui)) k = qui; if (k >= 0) parte(k); }
      if (stato === 'volo') {
        t = Math.min(1, t + dt / T); var a = posti_[meta].dove(), b = t * t, c = b * t, lato = Math.sign(a[0] - P0[0]) || 1, V1 = [lato * W * .12, H * .1]; stacca = 1 - lim(t / .2); arriva_ = lim((t - .74) / .26);
        x = (2 * c - 3 * b + 1) * P0[0] + (c - 2 * b + t) * T * V0[0] + (3 * b - 2 * c) * a[0] + (c - b) * V1[0]; y = (2 * c - 3 * b + 1) * P0[1] + (c - 2 * b + t) * T * V0[1] + (3 * b - 2 * c) * a[1] + (c - b) * V1[1] * 2.2; s = mix(s0, misuraDi(meta), t);
        if (t >= 1) {
          qui = meta; vx = vy = 0; if (!qui) { io.torna(); return false; } attacca(qui); molleggia();
          if (!sera) { giorno_.classList.add('cresta-su'); setTimeout(function () { giorno_.classList.remove('cresta-su'); }, 1300); } return false;
        }
      } else { // niente dove posarsi: vola di fianco a chi legge
        var tx = W * (.62 + .09 * Math.sin(tempo * .9)), ty = H * (.36 + .035 * Math.sin(tempo * 1.7)); vx += ((tx - x) * 7 - vx * 4.6) * dt; vy += ((ty - y) * 7 - vy * 4.6) * dt; x += vx * dt; y += vy * dt; if (y < H * .08) y += (H * .08 - y) * Math.min(1, dt * 8); s += (1 - s) * Math.min(1, dt * 3);
      }
      var ux = (x - ox) / Math.max(dt, .008), uy = (y - oy) / Math.max(dt, .008); if (stato === 'volo') { vx = Math.max(-W * .8, Math.min(W * .8, ux)); vy = Math.max(-H * .5, Math.min(H * .5, uy)); }
      if (Math.abs(ux) > W * .11 && arriva_ < .5) verso = sera || ux > 0 ? 1 : -1; if (sera) verso = 1; gira += (verso - gira) * Math.min(1, dt * 10);
      var ritmo = .5 + .5 * Math.sin(tempo * (sera ? 3.1 : 6.2)), vuole = stacca > 0 || arriva_ > .1 || uy < -H * .12 ? 0 : tratto(.45, .8, ritmo) * .85; plana += (vuole - plana) * Math.min(1, dt * 9);
      fase += dt * 6.283 * (sera ? 3 : 6.2) * (1 - plana * .9) * (1 + .3 * stacca + .25 * arriva_);
      ali[sera ? 1 : 0](fase + .3 * Math.sin(fase), mix(sera ? .85 : .95, .1, plana) * (1 + .15 * stacca), mix(.12, sera ? .16 : .3, plana) + .25 * arriva_, mix(1, .72, Math.max(0, Math.cos(fase)) * (1 - plana)) * mix(1, .55, tratto(.9, 1, stato === 'volo' ? t : 0)));
      var punta = sera ? Math.max(-9, Math.min(9, ux * .012)) : Math.max(-24, Math.min(18, Math.atan2(uy, Math.max(90, Math.abs(ux))) * 26)) * verso; punta = mix(punta, sera ? 0 : -18 * verso, arriva_) * (1 - tratto(.93, 1, stato === 'volo' ? t : 0)); piega += (punta - piega) * Math.min(1, dt * 8);
      scrivi_(x, y - Math.sin(fase + 1.2) * (sera ? 3.2 : 2.4) * (1 - plana) * (1 - arriva_), piega); return true;
    };
  }
  var compagno = calmo ? null : new Compagno();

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
  interruttore(id('ora'), function (si) { [fermo, document.querySelector('header'), annata, contatti].forEach(function (z) { z.classList.toggle('notte', si); }); arrivo.classList.toggle('di-sera', si); if (compagno) compagno.sera(si); sveglia(); muta(id('ora').querySelector('em'), si ? 'Sera' : 'Giorno'); muta(id('frase'), si ? 'Cenare sotto le stelle' : 'Svegliarsi tra le vigne'); });
  interruttore(id('colori'), function (si) { pienoMeta = si ? 1 : 0; sveglia(); });

  // 3. Il sito da comporre: ogni interruttore accende un pezzo
  var finto = document.querySelector('.finto'), figure = finto.querySelectorAll('canvas'), prova = false;
  new IntersectionObserver(function (v) { prova = v[0].isIntersecting; if (prova) { [estate, aColori].forEach(function (d) { d.meta = 1; }); sveglia(); setTimeout(ritratti, 60); setTimeout(ritratti, 1600); } }, { rootMargin: '30%' }).observe(finto);
  function ritratti() {
    [estate, aColori].forEach(function (d, i) {
      var t = d.tela, c = figure[i], r = c.clientWidth / c.clientHeight, k = t.width / t.clientWidth, a = t.height * .86, l = Math.min(t.height * 1.04, a * r); a = l / r;
      c.width = c.clientWidth * 2; c.height = c.clientHeight * 2; if (c.width && t.width) c.getContext('2d').drawImage(t, 4 * k, t.height * .97 - a, l, a, 0, 0, c.width, c.height);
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
  var latta = calmo ? null : new Attrezzo(id('pianta'), document.querySelector('.prato'), contatti, [.9, .62], function () { return .92; }, 'Scegliete dove');
  vuoto.tela.addEventListener('click', function (e) { tane[1].fuga(e.clientX - prato.getBoundingClientRect().left); var r = vuoto.tela.getBoundingClientRect(), q = (e.clientX - r.left) / r.width, fa = function () { vuoto.pianta(q); }; if (latta) latta.usa(e, fa); else fa(); });
  id('pianta').addEventListener('click', function (e) {
    if (latta && latta.prendi(e)) return;
    var q = posti.length ? posti.shift() : Math.random(), r = vuoto.tela.getBoundingClientRect(); tane[1].fuga(q * r.width); var fa = function () { vuoto.pianta(q); parla(id('pianta').querySelector('span'), 'Sta crescendo', 'Piantate una vite'); };
    if (latta) latta.manda(r.left + q * r.width, r.top + r.height * .8, fa); else fa();
  });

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

  // 5. I progetti, per ora: la lepre insegue una farfalla. Non la prende mai
  var inseguimento = (function () {
    var prato_ = document.querySelector('.pascolo'), lettere = [].slice.call(prato_.querySelectorAll('.lettere span')), NS = 'http://www.w3.org/2000/svg';
    var terreno = document.createElementNS(NS, 'svg'); terreno.setAttribute('class', 'terreno'); terreno.setAttribute('aria-hidden', 'true'); prato_.insertBefore(terreno, prato_.firstChild); var primo = terreno.cloneNode(); primo.setAttribute('class', 'terreno primo'); prato_.appendChild(primo);
    var L = new Bestia('lepre', prato_), F = document.createElementNS(NS, 'svg'); F.setAttribute('class', 'farfalla'); F.setAttribute('viewBox', '-40 -36 80 72'); F.setAttribute('aria-hidden', 'true');
    var ala = tr('M2 -2C6 -26 24 -36 34 -26C42 -16 32 0 4 2Z', '#f08a7e') + tr('M3 2C22 0 32 10 27 20C21 30 7 22 2 6Z', '#fbeae4') + cerchio(25, -18, 5, '#fbeae4', 'stroke="none"') + cerchio(19, 13, 3.4, '#f08a7e', 'stroke="none"');
    F.innerHTML = '<g class="ala">' + ala + '</g><g class="ala">' + ala + '</g>' + tr('M-3 -13Q-6 -25 -13 -26M3 -13Q6 -25 13 -26') + '<ellipse cx="0" cy="5" rx="5" ry="13" fill="#7b4a38"/>' + cerchio(0, -9, 8, '#cfa07c') + occhio(-3, -9.5, 1.7) + occhio(3, -9.5, 1.7) + tr('M-2 -5.500Q0 -3.500 2 -5.500', '', 'stroke-width="1.4"');
    prato_.appendChild(F);
    var ali = F.querySelectorAll('.ala'), W = 0, H = 0, terra = 0, f = 0, vista = false, raf = 0, prima = 0, t = 0;
    var x = 0, y = 0, vx = 0, vy = 0, meta = [0, 0], lato = 1, sosta = 0, salto = -1, riposo = 0, balzo = [];
    // il boschetto: betulle dietro la scritta, querce e abeti ai lati, felci e funghi davanti
    function nuvola(cx, cy, rx, ry, n, col) { var d = '', k, a, p, o; for (k = 0; k <= n; k++) { a = k / n * 6.2832 - 1.5; p = [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; if (!k) d = 'M' + p; else { var g_ = Math.hypot(p[0] - o[0], p[1] - o[1]) * .56; d += 'A' + g_ + ' ' + g_ + ' 0 0 1 ' + p; } o = p; } return tr(d + 'Z', col); }
    function viso(cx, cy, g) { return occhio(cx - 9 * g, cy, 2.7 * g) + occhio(cx + 9 * g, cy, 2.7 * g) + tr('M' + (cx - 3.5 * g) + ' ' + (cy + 4 * g) + 'q' + 3.5 * g + ' ' + 4 * g + ' ' + 7 * g + ' 0') + [-1, 1].map(function (s) { return '<ellipse cx="' + (cx + s * 16 * g) + '" cy="' + (cy + 5 * g) + '" rx="' + 4 * g + '" ry="' + 2.6 * g + '" fill="#f08a7e" stroke="none" opacity=".8"/>'; }).join(''); }
    function fusto(cx, base, l, a, col) { return tr('M' + (cx - l * .5) + ' ' + (base - a) + 'C' + [cx - l * .4, base - a * .4, cx - l * .5, base - a * .15, cx - l, base].join(' ') + 'H' + (cx + l) + 'C' + [cx + l * .5, base - a * .15, cx + l * .4, base - a * .4, cx + l * .5, base - a].join(' ') + 'Z', col); }
    function betulla(cx, base, a, col, faccia_) { var l = a * .055, s = fusto(cx, base, l, a * .7, '#f7fbf9'), k; for (k = 0; k < 6; k++) s += tr('M' + (cx + (k % 2 ? l * .42 : -l * .42)) + ' ' + (base - a * (.08 + k * .075)) + 'h' + (k % 2 ? -l * .5 : l * .5)); return s + nuvola(cx, base - a * .74, a * .17, a * .24, 9, col) + (faccia_ ? viso(cx, base - a * .72, a / 230) : ''); }
    function quercia(cx, base, a, col, faccia_) { return fusto(cx, base, a * .085, a * .55, '#a97a5b') + nuvola(cx, base - a * .68, a * .3, a * .25, 9, col) + (faccia_ ? viso(cx, base - a * .66, a / 190) : ''); }
    function abete(cx, base, a, col) { var s = fusto(cx, base, a * .045, a * .3, '#a97a5b'); [[.16, .27, .4], [.38, .22, .36], [.6, .16, .38]].forEach(function (z) { var y0 = base - a * z[0], l = a * z[1]; s += tr('M' + cx + ' ' + (y0 - a * z[2]) + 'C' + [cx + l * .3, y0 - a * z[2] * .5, cx + l * .7, y0 - a * .1, cx + l, y0].join(' ') + 'Q' + cx + ' ' + (y0 + a * .07) + ' ' + (cx - l) + ' ' + y0 + 'C' + [cx - l * .7, y0 - a * .1, cx - l * .3, y0 - a * z[2] * .5, cx, y0 - a * z[2]].join(' ') + 'Z', col); }); return s; }
    function fungo(cx, base, g) { return tr('M' + (cx - 5 * g) + ' ' + base + 'Q' + (cx - 3 * g) + ' ' + (base - 12 * g) + ' ' + (cx - 5 * g) + ' ' + (base - 16 * g) + 'H' + (cx + 5 * g) + 'Q' + (cx + 3 * g) + ' ' + (base - 12 * g) + ' ' + (cx + 5 * g) + ' ' + base + 'Z', '#f7fbf9') + tr('M' + (cx - 15 * g) + ' ' + (base - 15 * g) + 'C' + [cx - 14 * g, base - 38 * g, cx + 14 * g, base - 38 * g, cx + 15 * g, base - 15 * g].join(' ') + 'Q' + cx + ' ' + (base - 10 * g) + ' ' + (cx - 15 * g) + ' ' + (base - 15 * g) + 'Z', '#d9694f') + [[-6, -22, 2.6], [5, -26, 3], [8, -18, 2]].map(function (z) { return cerchio(cx + z[0] * g, base + z[1] * g, z[2] * g, '#f7fbf9', 'stroke="none"'); }).join(''); }
    function felce(cx, base, a, giro) { var s = '', k; for (k = -2; k <= 2; k++) { var an = (k * 27 + giro) / 57.3, ex = cx + Math.sin(an) * a, ey = base - Math.cos(an) * a * .9; s += tr('M' + cx + ' ' + base + 'Q' + (cx + Math.sin(an) * a * .25) + ' ' + (base - a * .7) + ' ' + ex + ' ' + ey + 'Q' + (cx + Math.sin(an) * a * .75) + ' ' + (base - a * .35) + ' ' + cx + ' ' + base + 'Z', k % 2 ? '#6fa55d' : '#86bb70'); } return s; }
    function altrove() { lato = -lato; meta = [W * (.5 + lato * (.2 + Math.random() * .22)), H * (.16 + Math.random() * .3)]; sosta = 0; }
    function suolo(px) { return terra - Math.sin(Math.max(0, Math.min(1, px / W)) * 3.1416) * H * .035; }
    function mostra(batte) {
      var a = calmo ? .85 : .28 + .72 * Math.abs(Math.sin(t * 13)); ali[0].setAttribute('transform', 'scale(' + a + ' 1)'); ali[1].setAttribute('transform', 'scale(' + -a + ' 1)');
      F.style.transform = 'translate(' + (x - f / 2) + 'px,' + (y - f * .45 + (batte ? Math.sin(t * 6) * f * .1 : 0)) + 'px) rotate(' + Math.max(-28, Math.min(28, vx / W * 45)) + 'deg)';
    }
    function giro_(ora) {
      raf = 0; var dt = prima ? Math.min(.04, (ora - prima) / 1000) : .016; prima = ora; t += dt;
      // la farfalla: va verso la meta ondeggiando, poi aspetta lì
      var dx = meta[0] - x, dy = meta[1] - y, d = Math.hypot(dx, dy) || 1, vmax = W * (W < 720 ? .62 : .42), k = Math.min(1, d / (W * .16));
      vx += (dx / d * vmax * k + Math.sin(t * 2.3) * W * .05 - vx) * Math.min(1, dt * 2.6); vy += (dy / d * vmax * k + Math.cos(t * 3.1) * H * .12 - vy) * Math.min(1, dt * 2.6); x += vx * dt; y += vy * dt;
      if (d < W * .07) sosta += dt; if (sosta > 5) altrove();
      // la lepre: corre finché le è sotto, poi si siede, poi salta
      var m = L.largo, lx = x - L.x, corri = salto < 0 && Math.abs(lx) > (L.v ? m * .16 : m * .5), su = 0;
      if (salto >= 0) { salto += dt / .62; su = Math.max(0, 4 * salto * (1 - salto)) * H * .3; if (salto >= 1) { salto = -1; riposo = .5; L.v = 0; L.molla(); } }
      else if (corri) { L.v += (Math.sign(lx) * Math.min(W * (W < 720 ? .85 : .5), Math.abs(lx) * 2.6 + m * .5) - L.v) * Math.min(1, dt * 5); riposo = .55; }
      else { if (L.v) { L.v = 0; L.molla(); } riposo -= dt; if (riposo < 0 && Math.abs(vx) < W * .12) { salto = 0; L.v = (Math.sign(lx) || L.verso) * m * .35; setTimeout(altrove, 230); } }
      L.x = Math.max(m * .45, Math.min(W - m * .45, L.x + L.v * dt)); L.muovi(dt, suolo(L.x) - su, salto < 0 && !corri);
      if (su < 4 && Math.abs(L.v) > 20) lettere.forEach(function (s, i) { var c = s.offsetLeft + s.offsetWidth / 2 + s.offsetParent.offsetLeft; if (Math.abs(c - L.x) < m * .2 && t - (balzo[i] || -9) > 1.1) { balzo[i] = t; s.animate([{ transform: 'none' }, { transform: 'translateY(-.17em) rotate(' + (L.v > 0 ? 7 : -7) + 'deg)', offset: .35 }, { transform: 'scale(1.05,.93)', offset: .75 }, { transform: 'none' }], { duration: 560, easing: 'ease-out' }); } });
      mostra(true); if (vista) raf = requestAnimationFrame(giro_);
    }
    prato_.addEventListener('pointerdown', function (e) { if (calmo) return; var r = prato_.getBoundingClientRect(); meta = [Math.max(f, Math.min(W - f, e.clientX - r.left)), Math.max(f * .6, Math.min(H * .62, e.clientY - r.top))]; lato = meta[0] < W / 2 ? -1 : 1; sosta = 0; });
    if (!calmo) new IntersectionObserver(function (v) { vista = v[0].isIntersecting; prima = 0; if (vista && !raf && W) raf = requestAnimationFrame(giro_); }).observe(prato_);
    return { misura: function () {
      var nuova = !W; W = prato_.clientWidth; H = prato_.clientHeight; terra = H * .9; f = Math.max(54, Math.min(104, W * .075)); F.style.setProperty('--f', f + 'px'); L.misura(Math.max(118, Math.min(250, W * .17)));
      var r = dado(29), g = '', q, px, py, orlo = 'M-9 ' + H * .8 + 'C' + [W * .28, H * .68, W * .7, H * .66, W + 9, H * .8].join(' '), n = Math.round(W / 26);
      for (q = 0; q < n; q++) { px = W * (q + r()) / n; py = H * (.84 + r() * .14); g += 'M' + px + ' ' + py + 'l-3 -9M' + (px + 5) + ' ' + py + 'l1 -11M' + (px + 10) + ' ' + py + 'l4 -8'; }
      g = tr(orlo + 'V' + (H + 9) + 'H-9Z', '#c3e0b8') + tr(g, '', 'opacity=".5"');
      for (q = 0; q < Math.max(4, W / 170); q++) { px = W * (q + .15 + r() * .7) / Math.max(4, W / 170); py = H * (.95 + r() * .02); g += tr('M' + px + ' ' + py + 'q3 -12 0 -24', '') + [0, 72, 144, 216, 288].map(function (a) { a += q * 20; return cerchio(px + 6 * Math.cos(a / 57.3), py - 25 + 6 * Math.sin(a / 57.3), 4.6, '#f7fbf9', 'stroke-width="1.3"'); }).join('') + cerchio(px, py - 25, 3.8, '#f08a7e', 'stroke-width="1.3"'); }
      var stretto = W < 720, dietro = '', u = Math.min(H * .6, W * (stretto ? .92 : .5)), dorso = function (px) { return H * (.8 - .1 * Math.sin(px / W * 3.1416)) + 6; }, lontani = stretto ? 6 : 13, v = ['#b7d9a6', '#a3cd95', '#c6e0ae'];
      for (q = 0; q < lontani; q++) { px = W * (q + .5 + (r() - .5) * .4) / lontani; dietro += '<g opacity=".38">' + (q % 3 === 1 ? abete : quercia)(px, dorso(px), u * (.74 + r() * .2), '#9cc79b') + '</g>'; }
      (stretto ? [.3, .52, .73] : [.2, .33, .46, .585, .7, .81]).forEach(function (z, i) { px = W * z; dietro += betulla(px, dorso(px) + 4, u * [1.02, .9, 1.06, .94][i % 4], v[i % 3], i % 3 === 1); });
      dietro += abete(W * (stretto ? .1 : .115), H * .82, u * .92, '#5f9c6d') + quercia(W * (stretto ? .93 : .91), H * .82, u * .98, '#7fb36a', true) + (stretto ? '' : quercia(W * .025, H * .84, u * .96, '#8fc07a', true) + abete(W * .985, H * .84, u * .8, '#5f9c6d'));
      terreno.setAttribute('viewBox', '0 0 ' + W + ' ' + H); terreno.innerHTML = dietro + g; primo.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      var gg_ = L.largo / 150; primo.innerHTML = felce(W * .04, H + 4, 74 * gg_, 12) + fungo(W * .15, H * .975, 1.15 * gg_) + fungo(W * .15 + 26 * gg_, H * .985, .75 * gg_) + felce(W * .97, H + 4, 82 * gg_, -14) + (stretto ? '' : felce(W * .62, H + 6, 60 * gg_, 0) + fungo(W * .8, H * .98, .95 * gg_));
      if (nuova) { L.x = W * .22; x = W * .55; y = H * .3; altrove(); } L.x = Math.min(L.x, W - L.largo * .5); L.muovi(0, suolo(L.x), true); if (calmo) { x = W * .42; y = H * .3; } mostra(false); if (vista && !raf && !calmo) raf = requestAnimationFrame(giro_);
    } };
  })();

  var attesa;
  function tutto() { if (!calmo) annata.style.height = fila.clientHeight + 3 * fila.clientWidth * (fila.clientWidth < 720 ? .85 : 1) + 'px';
    disegni.forEach(function (d) { d.misura(); }); pronto = true; stelle(); tane.forEach(function (z) { z.misura(); }); if (compagno) compagno.misura(); bozze.fatte = false; visto = qVisto = -1; if (calmo) splende(0, 0); fermata = ''; mete(); if (prova) ritratti(); inseguimento.misura(); }
  addEventListener('scroll', mete, { passive: true });
  addEventListener('resize', function () { clearTimeout(attesa); attesa = setTimeout(tutto, 150); });
  // il titolo decide dove cominciano le colline: si aspetta il carattere giusto, ma non troppo
  var via = false; function parti() { if (!via) { via = true; tutto(); } }
  document.fonts.load('600 40px "Winky Sans"').then(parti, parti); setTimeout(parti, 1200);
})();
