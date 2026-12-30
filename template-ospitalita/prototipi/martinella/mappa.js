/* I filari visti dall'alto, a matita. Il disegno è un mondo di 1600 x 1000 (e un po' oltre):
   si costruisce una volta sola, poi cambia solo l'inquadratura.
   Per correggere la mappa con chi ci abita basta spostare i punti in CAMPI, case, orto e bosco. */
window.Mappa = function (tela) {
  var ctx = tela.getContext('2d'), seme = 7, W = 0, H = 0, dpr = 1;
  function caso() { seme = (seme * 16807) % 2147483647; return seme / 2147483647; }
  function tra(a, b) { return a + (b - a) * caso(); }
  var VITE = '#4f7340', GRAFITE = '#3a403c', COTTO = '#a8502f', CARTA = '#f5f7f4';
  var CASA = [850, 485], segni = [];

  // un gruppo di segni con la stessa matita; il riquadro serve a non disegnare ciò che è fuori vista
  function gruppo(colore, peso, forza) {
    var g = { p: new Path2D(), c: colore, w: peso, f: forza, x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }; segni.push(g); return g;
  }
  function vede(g, x, y) { if (x < g.x0) g.x0 = x; if (x > g.x1) g.x1 = x; if (y < g.y0) g.y0 = y; if (y > g.y1) g.y1 = y; }
  function linea(g, punti, tremo) {
    var t = tremo == null ? 1 : tremo, q = [];
    for (var i = 0; i < punti.length - 1; i++) {
      var a = punti[i], b = punti[i + 1], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 14));
      for (var k = 0; k < n; k++) q.push([a[0] + (b[0] - a[0]) * k / n + tra(-t, t), a[1] + (b[1] - a[1]) * k / n + tra(-t, t)]);
    }
    q.push(punti[punti.length - 1]);
    g.p.moveTo(q[0][0], q[0][1]);
    for (i = 1; i < q.length - 1; i++) g.p.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2);
    g.p.lineTo(q[q.length - 1][0], q[q.length - 1][1]);
    q.forEach(function (p) { vede(g, p[0], p[1]); });
  }

  // --- filari: campo = poligono, angolo dei filari, quanto si incurvano sulla collina
  var CAMPI = [
    { p: [[-300, -400], [690, -400], [655, 318], [-300, 440]], a: -.16, c: .00011 },
    { p: [[740, -400], [1900, -400], [1900, 40], [1200, 78], [1050, 318], [705, 322]], a: 1.28, c: -.00012 },
    { p: [[1105, 500], [1900, 440], [1900, 1400], [1290, 1400], [1025, 690]], a: .3, c: -.00013 },
    { p: [[668, 690], [975, 700], [1235, 1400], [440, 1400]], a: 1.52, c: .00008 },
    { p: [[-300, 490], [585, 372], [612, 655], [350, 1400], [-300, 1400]], a: .52, c: .00012 }
  ];
  function dentro(p, x, y) {
    for (var c = false, i = 0, j = p.length - 1; i < p.length; j = i++)
      if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
    return c;
  }
  function filare(q) {
    var g = gruppo(VITE, 1.15, .82), o = gruppo(GRAFITE, .7, .32), n = q.length;
    // le viti: ciuffi irregolari uno dopo l'altro
    for (var i = 0; i < n; i++) {
      if (caso() < .04) continue;
      // ogni ciuffo è uno scarabocchio breve che cambia verso, come la mano che va e viene
      var x = q[i][0], y = q[i][1], a = tra(0, 6.283), R = tra(3.4, 5.6), k = 5 + (caso() * 3 | 0);
      g.p.moveTo(x + Math.cos(a) * R, y + Math.sin(a) * R * .8);
      for (var j = 0; j < k; j++) {
        a += tra(1.7, 2.9); var ra = R * tra(.6, 1.25);
        g.p.quadraticCurveTo(x + tra(-2, 2) + Math.cos(a - .8) * R * 1.3, y + Math.sin(a - .8) * R, x + Math.cos(a) * ra, y + Math.sin(a) * ra * .8);
      }
    }
    vede(g, q[0][0], q[0][1]); vede(g, q[n - 1][0], q[n - 1][1]); vede(g, q[n >> 1][0], q[n >> 1][1]);
    // il filo e i pali alle due estremità
    linea(o, [[q[0][0], q[0][1] + 4], [q[n >> 1][0], q[n >> 1][1] + 4], [q[n - 1][0], q[n - 1][1] + 4]], .5);
    [q[0], q[n - 1]].forEach(function (e) { o.p.moveTo(e[0], e[1] + 6); o.p.lineTo(e[0] + .6, e[1] - 11); });
  }
  CAMPI.forEach(function (f) {
    var ca = Math.cos(f.a), sa = Math.sin(f.a), passo = 27;
    var cx = 0, cy = 0; f.p.forEach(function (p) { cx += p[0] / f.p.length; cy += p[1] / f.p.length; });
    for (var v = -1300; v < 1300; v += passo) {
      var q = [], sv = tra(-1.5, 1.5);
      for (var u = -1300; u < 1300; u += 10.5) {
        var w = v + sv + f.c * u * u, x = cx + u * ca - w * sa, y = cy + u * sa + w * ca;
        if (x > -320 && x < 1920 && y > -420 && y < 1420 && dentro(f.p, x, y)) q.push([x + tra(-1, 1), y + tra(-1.2, 1.2)]);
        else { if (q.length > 4) filare(q); q = []; }
      }
      if (q.length > 4) filare(q);
    }
  });

  // --- strada bianca: arriva dal basso e finisce in cortile
  var st = gruppo(GRAFITE, 1, .6);
  linea(st, [[385, 1400], [520, 1010], [628, 705], [668, 625], [735, 590]], 1.6);
  linea(st, [[425, 1400], [555, 1025], [655, 725], [690, 655], [752, 618]], 1.6);
  var er = gruppo(VITE, .9, .5);
  for (var i = 0; i < 70; i++) { var ex = tra(620, 1060), ey = tra(350, 670); er.p.moveTo(ex, ey); er.p.lineTo(ex + 1.5, ey - 5); er.p.moveTo(ex + 3, ey); er.p.lineTo(ex + 5, ey - 4); vede(er, ex, ey); }

  // --- bosco: chiome a ghirigoro, davanti le più basse
  var alberi = [], n = 0;
  while (alberi.length < 46 && n++ < 4000) {
    var ax = tra(1110, 1840), ay = tra(130, 420);
    if (ay < 130 + (1240 - ax) * 1.5 || !alberi.every(function (b) { return Math.hypot(b[0] - ax, (b[1] - ay) * 1.5) > 50; })) continue;
    alberi.push([ax, ay, tra(24, 36)]);
  }
  function chioma(x, y, r) {
    var g = gruppo(VITE, 1.1, .9), o = gruppo(GRAFITE, .8, .5), k = 30, a = tra(0, 6), i; g.riempi = CARTA;
    // contorno di foglie: tante gobbe piccole e diverse
    var px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * .9, a0 = a; g.p.moveTo(px, py);
    while (a < a0 + 6.15) { a += tra(.17, .4); var s = r * tra(.86, 1.1), m = a - .15, S = r * tra(1.12, 1.32);
      g.p.quadraticCurveTo(x + Math.cos(m) * S, y + Math.sin(m) * S * .9, x + Math.cos(a) * s, y + Math.sin(a) * s * .9); }
    g.p.closePath();
    // foglie dentro, più fitte in basso a destra dove c'è ombra
    var f = gruppo(VITE, .9, .7);
    for (i = 0; i < k; i++) { var q = tra(-.6, 2.1), d = r * Math.sqrt(caso()) * .85, fx = x + Math.cos(q) * d, fy = y + Math.sin(q) * d * .85, e = tra(2.5, 4.5); f.p.moveTo(fx - e, fy + 1); f.p.quadraticCurveTo(fx - e * .3, fy - e, fx + e * .5, fy); f.p.quadraticCurveTo(fx + e, fy - e, fx + e * 1.5, fy + 1); }
    [g, f, o].forEach(function (z) { vede(z, x - r * 1.35, y - r * 1.3); vede(z, x + r * 1.35, y + r * 1.6); });
    o.p.moveTo(x - 2, y + r * .95); o.p.lineTo(x - 2.5, y + r * 1.4); o.p.moveTo(x + 2.5, y + r * .95); o.p.lineTo(x + 2.5, y + r * 1.38);
  }
  alberi.concat([[690, 400, 24], [1045, 640, 21], [655, 575, 18]]).sort(function (a, b) { return a[1] - b[1]; }).forEach(function (a) { chioma(a[0], a[1], a[2]); });

  // --- orto: aiuole in fila, steccato
  (function () {
    var s = gruppo(GRAFITE, 1, .8), v = gruppo(VITE, 1.2, .95), O = [968, 372];
    function P(u, w) { return [O[0] + u - w * .34, O[1] + u * .1 + w]; }
    linea(s, [P(0, 0), P(112, 0), P(112, 78), P(0, 78), P(0, 0)], .7);
    for (var u = 0; u <= 112; u += 8) { var a = P(u, 78); s.p.moveTo(a[0], a[1] + 2); s.p.lineTo(a[0], a[1] - 8); }
    for (var r = 0; r < 5; r++) {
      var w = 12 + r * 14; linea(s, [P(8, w + 4), P(104, w + 4)], .5);
      for (u = 11; u < 104; u += r % 2 ? 9 : 13) {
        var c = P(u, w), q = r % 2 ? 3 : 4.5;
        if (r % 2) { v.p.moveTo(c[0] - q, c[1] - 5); v.p.lineTo(c[0], c[1] + 2); v.p.lineTo(c[0] + q, c[1] - 6); v.p.moveTo(c[0], c[1] + 2); v.p.lineTo(c[0], c[1] - 7); }
        else { v.p.moveTo(c[0] + q, c[1]); v.p.arc(c[0], c[1], q, 0, 5.4); v.p.moveTo(c[0] + 1.5, c[1]); v.p.arc(c[0], c[1], 1.6, 0, 4); }
        vede(v, c[0], c[1]);
      }
    }
  })();

  // --- le cascine: x,y = spigolo davanti; l = lato lungo a destra, p = lato corto a sinistra, h = altezza
  function casa(x, y, l, p, h, arco) {
    var lx = .9, ly = -.27, px = -.72, py = -.42, tetto = p * .42;
    function P(a, b, z) { return [x + a * lx + b * px, y + a * ly + b * py - z]; }
    function faccia(pt, riempi, colore, peso) {
      var g = gruppo(colore || GRAFITE, peso || 1.5, 1); g.riempi = riempi; g.chiudi = true;
      linea(g, pt.concat([pt[0]]), .5); var g2 = gruppo(colore || GRAFITE, .7, .4);
      linea(g2, pt.concat([pt[0]]).map(function (q) { return [q[0] + 1.3, q[1] - 1]; }), .9);
    }
    // ombra a tratteggio sul prato
    var om = gruppo(GRAFITE, .8, .4);
    for (var i = 0; i < 26; i++) { var a = P(l * i / 26 + 4, -3, 0); linea(om, [a, [a[0] + 15, a[1] + 11]], .6); }
    faccia([P(0, 0, 0), P(l, 0, 0), P(l, 0, h), P(0, 0, h)], '#fbfcfa');
    faccia([P(0, 0, 0), P(0, p, 0), P(0, p, h), P(0, p / 2, h + tetto), P(0, 0, h)], '#e6e9e5');
    // falda del tetto che guarda verso di noi, con le file di coppi
    var s = 6; faccia([P(-s, -s, h - 4), P(l + s, -s, h - 4), P(l + s, p / 2, h + tetto + 2), P(-s, p / 2, h + tetto + 2)], '#e9c9ba', COTTO, 1.5);
    var co = gruppo(COTTO, .9, .85);
    for (i = 1; i < l / 7; i++) { var t = -s + i * 7.3; if (t > l + s) break; linea(co, [P(t, -s, h - 4), P(t, p / 2, h + tetto + 2)], .35); }
    linea(gruppo(COTTO, 1.4, 1), [P(-s, p / 2, h + tetto + 2), P(-1, p / 2 + 2, h + tetto), P(-1, p + 3, h - 2)], .4);
    // pietra: qualche sasso sulla facciata corta
    var pi = gruppo(GRAFITE, .7, .6);
    for (i = 0; i < 30; i++) { var b = tra(5, p - 6), z = tra(4, h - 3), A = P(0, b, z), rr = tra(2, 3.6); pi.p.moveTo(A[0] + rr, A[1]); pi.p.ellipse(A[0], A[1], rr, rr * .6, .4, 0, 6.283); }
    vede(pi, x - p, y - h - tetto); vede(pi, x + l, y);
    // porte e finestre sul lato lungo
    var f = gruppo(GRAFITE, 1, .95); f.riempi = '#8f9a90';
    function apertura(a, z, la, al, tonda) {
      var A = P(a, 0, z), B = P(a + la, 0, z), C = P(a + la, 0, z + al), D = P(a, 0, z + al);
      f.p.moveTo(A[0], A[1]); f.p.lineTo(D[0], D[1]);
      if (tonda) { var M = P(a + la / 2, 0, z + al + la * .85); f.p.quadraticCurveTo(M[0], M[1], C[0], C[1]); } else f.p.lineTo(C[0], C[1]);
      f.p.lineTo(B[0], B[1]); f.p.closePath(); vede(f, A[0], A[1]); vede(f, C[0], C[1]);
    }
    if (arco) { apertura(12, 0, 25, 17, true); apertura(48, 0, 25, 17, true); for (i = 86; i < l - 10; i += 24) apertura(i, 9, 9, 13); }
    else { apertura(l * .46, 0, 11, 20); apertura(12, 8, 10, 13); apertura(l - 26, 8, 10, 13); }
    for (i = 14; i < l - 10; i += 25) apertura(i, h - 22, 9, 13);
    // comignolo
    var K = P(l * .7, p * .3, h + tetto * .62);
    var cg = gruppo(GRAFITE, 1.2, 1); cg.riempi = '#e6e9e5';
    cg.p.rect(K[0], K[1] - 15, 9, 15); cg.p.rect(K[0] - 2, K[1] - 18, 13, 3.5); vede(cg, K[0], K[1] - 18); vede(cg, K[0] + 9, K[1]);
  }
  casa(885, 462, 88, 62, 46, false);
  casa(795, 585, 146, 70, 52, true);
  // tavolo e sedie in cortile
  var ta = gruppo(GRAFITE, 1.1, .9); ta.p.ellipse(735, 575, 14, 7, 0, 0, 6.283); ta.p.moveTo(735, 582); ta.p.lineTo(735, 593); vede(ta, 712, 560); vede(ta, 758, 596);
  [[714, 577], [756, 577]].forEach(function (c, i) { var d = i ? 1 : -1; ta.p.moveTo(c[0] + 4 * d, c[1] - 9); ta.p.lineTo(c[0] + 3 * d, c[1] + 3); ta.p.lineTo(c[0] - 4 * d, c[1] + 4); ta.p.lineTo(c[0] - 4 * d, c[1] + 12); ta.p.moveTo(c[0] + 3 * d, c[1] + 3); ta.p.lineTo(c[0] + 4 * d, c[1] + 12); });

  segni.forEach(function (g) {
    var dx = Math.max(g.x0 - CASA[0], 0, CASA[0] - g.x1), dy = Math.max(g.y0 - CASA[1], 0, CASA[1] - g.y1);
    g.d = Math.hypot(dx, dy);
  });

  return {
    misura: function () {
      dpr = Math.min(window.devicePixelRatio || 1, 2); W = tela.clientWidth; H = tela.clientHeight;
      tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr);
    },
    // cam: centro x,y e larghezza inquadrata; fuoco: dove sta il centro sullo schermo; r: quanto disegno è comparso (0..1)
    disegna: function (cam, fuoco, r) {
      var s = W / cam.w, ox = W * fuoco[0] - cam.x * s, oy = H * fuoco[1] - cam.y * s;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, tela.width, tela.height);
      ctx.setTransform(s * dpr, 0, 0, s * dpr, ox * dpr, oy * dpr); ctx.lineCap = ctx.lineJoin = 'round';
      var sx0 = -ox / s - 20, sy0 = -oy / s - 20, sx1 = (W - ox) / s + 20, sy1 = (H - oy) / s + 20;
      var spesso = Math.max(.75, Math.min(1.5, .95 / Math.pow(s, .55)));
      for (var i = 0; i < segni.length; i++) {
        var g = segni[i];
        if (g.x1 < sx0 || g.x0 > sx1 || g.y1 < sy0 || g.y0 > sy1) continue;
        var a = r >= 1 ? 1 : Math.max(0, Math.min(1, (r * 1250 - g.d) / 260)); if (a <= 0) continue;
        if (g.riempi) { ctx.globalAlpha = a; ctx.fillStyle = g.riempi; ctx.fill(g.p); }
        ctx.globalAlpha = g.f * a; ctx.strokeStyle = g.c; ctx.lineWidth = g.w * spesso; ctx.stroke(g.p);
      }
      ctx.globalAlpha = 1;
    }
  };
};
