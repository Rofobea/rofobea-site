/* Un pezzo di tralcio a matita: la gemma, la foglia, l'uva. Solo linea.
   Ogni segno si traccia (o si cancella) seguendo la stagione t, da 0 a 5. */
window.Vite = function (tela) {
  var NS = 'http://www.w3.org/2000/svg', calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var segni = [], t = 0, meta = 0, apertura = calmo ? 1 : 0, giro = 0, prima = 0;
  // L'SVG serve solo a descrivere le curve: si leggono una volta e poi si butta. Si disegna su canvas,
  // con tremolio e grana già pronti: niente filtri da ricalcolare a ogni fotogramma.
  var svg = document.createElementNS(NS, 'svg'), penna = tela.getContext('2d'), scala = 1, grana;
  svg.setAttribute('style', 'position:absolute;width:0;height:0;visibility:hidden'); document.body.appendChild(svg);

  function el(nome, attr, padre) { var e = document.createElementNS(NS, nome); for (var k in attr) e.setAttribute(k, attr[k]); (padre || svg).appendChild(e); return e; }
  function tra(v) { return Math.max(0, Math.min(1, v)); }
  function dolce(v) { v = tra(v); return v * v * (3 - 2 * v); }
  function caso(n) { var x = Math.sin(n * 91.7 + 4.1) * 4375.5; return x - Math.floor(x); }

  var foglio = el('g', {});

  // un segno: d, da quando a quando si traccia, peso, e quando si cancella
  function segno(padre, d, da, a, peso, forza, via) {
    var e = el('path', { d: d }, padre);
    segni.push({ e: e, da: da, a: a, via: via || 99, peso: peso * .88, forza: forza }); return e;
  }
  // contorno ripassato due volte, come si fa davvero
  function contorno(padre, d, da, a, peso, via) {
    segno(padre, d, da, a, peso, .9, via);
    segno(padre, d, da + .04, a + .06, peso * .55, .28, via).setAttribute('transform', 'translate(.9 -.7)');
  }

  // --- tralcio vecchio, dal bordo dello schermo fino al taglio della potatura
  var legno = el('g', {}, foglio);
  contorno(legno, 'M402 11C372 15 352 21 334 23C328 21 321 21 316 26C296 31 280 33 262 38', -1, -.5, 1.5);
  contorno(legno, 'M402 27C376 30 354 36 336 39C329 43 322 43 317 41C298 45 282 49 264 54', -.95, -.45, 1.7);
  contorno(legno, 'M262 38C257 41 258 51 264 54C269 50 268 41 262 38', -.6, -.4, 1.2);
  [['M396 17C374 20 358 25 342 28', 1], ['M390 23C372 26 356 31 341 33', .8], ['M312 32C298 35 286 37 274 41', 1], ['M308 38C294 41 284 44 273 47', .8], ['M328 25C325 30 325 36 328 40', 1], ['M322 26C319 31 319 37 322 41', .8]]
    .forEach(function (s, i) { segno(legno, s[0], -.6 + i * .05, -.3 + i * .05, s[1], .5); });
  for (var i = 0; i < 17; i++) { var hx = 392 - i * 7.6; if (hx < 336 && hx > 314) continue; var hy = 27.5 + (392 - hx) * .19; segno(legno, 'M' + hx + ' ' + (hy - 1) + 'l-4.5 -5', -.4 + i * .015, -.25 + i * .015, .9, .42); }

  // --- gemma: chiusa d'inverno, poi si schiude
  var gemma = el('g', {}, foglio);
  contorno(gemma, 'M331 41C334 49 332 57 324 63C317 58 314 50 318 41', -.45, -.2, 1.4);
  segno(gemma, 'M325 42C328 48 327 56 324 62', -.3, -.12, 1, .7); segno(gemma, 'M320 45C319 50 320 55 322 58', -.25, -.08, .8, .5); segno(gemma, 'M329 46C330 51 328 56 326 59', -.22, -.05, .8, .5);

  // --- la goccia di aprile, sul taglio
  var goccia = el('g', {}, foglio);
  contorno(goccia, 'M261 57C265 64 267 67 267 71A6 6 0 0 1 255 71C255 67 258 63 261 57', 1.02, 1.2, 1.1, 1.62);
  segno(goccia, 'M258 70C258 73 260 74.500 262 74.500', 1.15, 1.25, .8, .5, 1.62);

  // --- germoglio dell'anno: esce dalla gemma e si allunga verso sinistra
  var germoglio = el('g', {}, foglio);
  contorno(germoglio, 'M320 46C318 66 298 78 268 76C240 73 214 60 186 58C160 56 136 62 116 56C98 50 88 38 77 33', 1.22, 1.62, 1.3);
  contorno(germoglio, 'M328 46C328 70 300 84 267 81.500C240 78 213 65 186 63C160 61 135 67 114 60C97 54 87 41 77 34', 1.24, 1.64, 1.2);
  segno(germoglio, 'M233 70C230 73 231 76 234 77M160 58C157 61 157 64 160 66', 1.6, 1.75, 1, .7);
  // fogliolina ancora chiusa in cima
  contorno(germoglio, 'M76 34C66 34 58 28 54 18C64 18 73 22 76 34M76 34C72 24 74 15 82 9C87 17 85 27 76 34', 1.56, 1.76, 1.1);
  segno(germoglio, 'M75 33C69 28 63 23 58 20M77 32C78 25 80 18 82 13', 1.7, 1.82, .8, .5);
  // viticcio
  var ricciolo = el('g', { transform: 'translate(-34 -8)' }, germoglio);
  contorno(ricciolo, 'M233 70C230 52 238 38 226 26C217 17 204 22 206 32C208 41 220 40 219 32C218 27 212 27 212 31', 2.1, 2.6, 1);

  // --- foglia adulta. Attaccata in 0,0 e alta circa 100
  var foglia = el('g', {}, foglio), lama = el('g', { transform: 'translate(104 92) rotate(24) skewX(-7) scale(1.12 1.08)' }, foglia);
  contorno(foglia, 'M160 62C146 66 122 72 104 92', 2.02, 2.2, 1.4);
  function lato(p, s) {
    var d = 'M0 0', x = 0, y = 0;
    p.forEach(function (a, i) {
      var bx = a[0] * s, by = a[1], dx = bx - x, dy = by - y, g = (i % 2 ? .22 : .1) * s;
      d += 'Q' + ((x + bx) / 2 + dy * g).toFixed(1) + ' ' + ((y + by) / 2 - dx * g).toFixed(1) + ' ' + bx.toFixed(1) + ' ' + by; x = bx; y = by;
    });
    return d;
  }
  var DX = [[7,-15],[18,-22],[23,-20],[31,-25],[35,-20],[44,-21],[45,-14],[53,-11],[51,-5],[58,0],[53,4],[55,10],[46,13],[36,19],[45,20],[50,26],[57,24],[60,31],[67,34],[64,40],[69,48],[61,49],[60,57],[52,55],[47,61],[39,56],[29,54],[33,62],[29,67],[32,74],[24,76],[22,84],[14,85],[10,93],[2,104]];
  var SX = [[6,-14],[15,-23],[22,-21],[29,-26],[34,-20],[42,-20],[44,-12],[50,-9],[49,-2],[54,3],[49,7],[50,12],[42,14],[33,20],[42,22],[46,28],[53,27],[56,34],[62,39],[57,44],[60,52],[52,52],[49,59],[42,55],[36,58],[27,54],[30,63],[25,68],[27,76],[19,77],[17,86],[10,87],[7,95],[-2,104]];
  contorno(lama, lato(DX, 1), 2.12, 2.6, 1.35); contorno(lama, lato(SX, -1), 2.12, 2.6, 1.25);
  ['M0 0C2 30 -2 64 1 98', 'M0 1C18 14 40 26 62 40', 'M0 1C-17 14 -37 27 -57 41', 'M0 0C16 -6 32 -9 50 -7', 'M0 0C-15 -6 -30 -9 -46 -6'].forEach(function (d, i) { segno(lama, d, 2.42 + i * .03, 2.7 + i * .03, 1.05, .8); });
  ['M1 34C9 40 16 47 21 57', 'M0 36C-8 42 -14 48 -19 58', 'M0 56C7 62 13 68 16 77', 'M0 58C-6 64 -11 70 -13 79', 'M24 16C33 15 42 17 49 25', 'M38 25C42 34 46 42 47 54', 'M-22 17C-31 16 -39 19 -46 26', 'M-35 26C-38 35 -42 42 -43 52', 'M22 -7C27 -13 30 -17 33 -21', 'M34 -8C41 -4 46 -1 50 2', 'M-20 -7C-25 -13 -28 -17 -31 -21', 'M-31 -8C-37 -4 -42 -1 -46 3', 'M12 9C16 20 24 32 28 48', 'M-12 10C-15 21 -21 32 -25 48']
    .forEach(function (d, i) { segno(lama, d, 2.55 + i * .012, 2.78 + i * .012, .75, .55); });
  // ombra a tratteggio, solo dal lato in ombra
  [[3,10,0],[3,18,3],[3,26,5],[3,42,6],[3,50,8],[3,64,7],[3,72,7],[3,80,5],[14,14,5],[20,19,6],[26,24,7],[32,28,8],[40,33,7],[46,37,6],[10,-2,4],[17,-3,5],[24,-4,6],[31,-4,6]].forEach(function (h, i) {
    segno(lama, 'M' + h[0] + ' ' + h[1] + 'l' + (7 + h[2]) + ' ' + (3.5 + h[2] * .55), 2.72 + i * .012, 2.84 + i * .012, .8, .4);
    if (h[2] > 4) segno(lama, 'M' + (h[0] + 2) + ' ' + (h[1] + 3.5) + 'l' + (4 + h[2] * .8) + ' ' + (3 + h[2] * .4), 2.75 + i * .012, 2.86 + i * .012, .7, .32);
  });

  // --- grappolo: prima gli acini dietro, poi quelli davanti che li coprono
  var grappolo = el('g', { transform: 'translate(232 78)' }, foglio);
  contorno(grappolo, 'M1 -2C4 8 -1 16 1 27', 2.6, 2.75, 1.5, 4.2);
  segno(grappolo, 'M1 15C-7 18 -13 21 -17 27M1 17C9 19 15 22 19 28', 2.68, 2.8, 1.1, .8, 4.2);
  var POSTI = [[-23,34],[-8,30],[8,31],[23,36],[-32,48],[31,50],[-14,46],[2,45],[17,48],[-25,62],[24,64],[-8,61],[9,62],[-17,77],[17,79],[1,76],[-9,92],[10,94],[-15,106],[0,107],[6,121],[-6,122],[0,136]];
  POSTI.forEach(function (p, n) {
    var r = 8.6 + caso(n) * 1.3 - (p[1] > 100 ? .9 : 0), x = p[0] + (caso(n + 50) - .5) * 2, y = p[1], q = n / POSTI.length;
    var g = el('g', { transform: 'translate(' + x.toFixed(1) + ' ' + y + ') rotate(' + (caso(n + 7) * 40 - 20).toFixed(0) + ')' }, grappolo);
    var da = 2.74 + q * .42, via = 4.02 + (1 - q) * .14, R = r.toFixed(1);
    segni.push({ e: g, r: r, da: da + .05, via: via + .05 });   // la carta: copre quello che sta dietro
    contorno(g, 'M' + (-r * .5).toFixed(1) + ' ' + (-r * .87).toFixed(1) + 'A' + R + ' ' + R + ' 0 1 1 ' + (-r * .56).toFixed(1) + ' ' + (-r * .83).toFixed(1), da, da + .1, 1.15, via);
    // maturando prendono ombra, un acino alla volta
    var m = 3.08 + caso(n + 3) * .34;
    for (var k = 0; k < 5; k++) {
      var a = -r * .55 + k * r * .3, b = Math.sqrt(Math.max(0, r * r * .8 - a * a));
      segno(g, 'M' + a.toFixed(1) + ' ' + b.toFixed(1) + 'Q' + (a + r * .42).toFixed(1) + ' ' + (b * .35).toFixed(1) + ' ' + (a + r * .3).toFixed(1) + ' ' + (-b * (k > 2 ? .75 : .1)).toFixed(1), m + k * .02, m + .1 + k * .02, 1, .62, via);
    }
    segno(g, 'M' + (r * .72).toFixed(1) + ' ' + (-r * .3).toFixed(1) + 'A' + (r * .78).toFixed(1) + ' ' + (r * .78).toFixed(1) + ' 0 0 1 ' + (-r * .2).toFixed(1) + ' ' + (r * .75).toFixed(1), m + .08, m + .2, 1.6, .55, via);
  });

  // --- dalle curve ai punti, con il tremolio della mano già dentro
  function onda(x, y, k) { return Math.sin(x * .11 + y * .07 + k) + .6 * Math.sin(x * .05 - y * .13 + k * 2.3) + .35 * Math.sin(x * .31 + y * .27 + k * 3.1); }
  segni.forEach(function (s) {
    var m = [1, 0, 0, 1, 0, 0], g = s.e, b;
    for (; g !== foglio; g = g.parentNode) {
      if (g === foglia || g === gemma || g === goccia) s.gruppo = g;
      if (!(b = g.transform.baseVal.consolidate())) continue;
      b = b.matrix; m = [b.a * m[0] + b.c * m[1], b.b * m[0] + b.d * m[1], b.a * m[2] + b.c * m[3], b.b * m[2] + b.d * m[3], b.a * m[4] + b.c * m[5] + b.e, b.b * m[4] + b.d * m[5] + b.f];
    }
    if (s.r) { s.x = m[4]; s.y = m[5]; return; }
    var l = s.e.getTotalLength(), n = Math.max(3, Math.ceil(l / 2.2)); s.p = new Float32Array(n * 2 + 2);
    for (var i = 0; i <= n; i++) {
      var q = s.e.getPointAtLength(l * i / n), x = m[0] * q.x + m[2] * q.y + m[4], y = m[1] * q.x + m[3] * q.y + m[5];
      s.p[i * 2] = x + onda(x, y, 1) * .3; s.p[i * 2 + 1] = y + onda(x, y, 5) * .3;
    }
  });
  svg.remove();

  function misura() {
    var r = tela.getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1);
    if (grana && tela.width === Math.round(r.width * d) && tela.height === Math.round(r.height * d)) return;
    tela.width = Math.round(r.width * d); tela.height = Math.round(r.height * d); scala = tela.width / 400;
    // grana della carta: un quadratino di rumore, fatto una volta
    var c = document.createElement('canvas'), z = c.width = c.height = 128, k = c.getContext('2d'), im = k.createImageData(z, z);
    for (var i = 3; i < im.data.length; i += 4) im.data[i] = Math.pow(Math.random(), 2.2) * 190;
    k.putImageData(im, 0, 0); grana = penna.createPattern(c, 'repeat');
    penna.lineCap = penna.lineJoin = 'round'; penna.strokeStyle = getComputedStyle(tela).color; mostra();
  }
  function posa(g, ora) {
    penna.setTransform(scala, 0, 0, scala, 0, 0);
    if (g === gemma) { var k = 1 - .55 * dolce((ora - 1.25) / .4); penna.translate(324, 41); penna.scale(k, k); penna.translate(-324, -41); }
    else if (g === goccia) penna.translate(0, 46 * Math.pow(tra((ora - 1.4) / .24), 2));
    else if (g === foglia) {                      // a novembre la foglia si stacca e scende
      var c = dolce((ora - 4.3) / .55);
      penna.translate(Math.sin(c * 5) * 16 + 104, c * 78 + 130); penna.rotate(-c * 34 * Math.PI / 180); penna.translate(-104, -130);
    }
  }
  function mostra() {
    var ora = t > .02 ? t : 0, ingresso = apertura - 1, gruppo = null;     // all'apertura si traccia il tralcio
    var fine = Math.max(1, .8 * (devicePixelRatio || 1) / scala / 1.3);    // da piccolo il segno non sparisce
    penna.setTransform(1, 0, 0, 1, 0, 0); penna.clearRect(0, 0, tela.width, tela.height); posa(null, ora);
    segni.forEach(function (s) {
      if (s.r) {
        if (ora <= s.da || ora >= s.via) return;
        penna.globalCompositeOperation = 'destination-out'; penna.globalAlpha = 1;
        penna.beginPath(); penna.arc(s.x, s.y, s.r, 0, 7); penna.fill(); penna.globalCompositeOperation = 'source-over'; return;
      }
      var p = tra(((s.a <= 0 ? ingresso : ora) - s.da) / (s.a - s.da)) * (1 - tra((ora - s.via) / .12));
      if (p < .003) return;
      var velo = s.gruppo === foglia ? 1 - tra((ora - 4.62) / .25) : 1; if (velo <= 0) return;
      if (s.gruppo !== gruppo) posa(gruppo = s.gruppo, ora);
      var n = s.p.length / 2 - 1, f = p * n, i = 1; penna.beginPath(); penna.moveTo(s.p[0], s.p[1]);
      for (; i <= f; i++) penna.lineTo(s.p[i * 2], s.p[i * 2 + 1]);
      if (i <= n) { var h = f - i + 1, a = i * 2 - 2; penna.lineTo(s.p[a] + (s.p[a + 2] - s.p[a]) * h, s.p[a + 1] + (s.p[a + 3] - s.p[a + 1]) * h); }
      penna.globalAlpha = s.forza * velo; penna.lineWidth = s.peso * fine; penna.stroke();
    });
    penna.setTransform(1, 0, 0, 1, 0, 0); penna.globalAlpha = 1; penna.globalCompositeOperation = 'destination-out';
    penna.fillStyle = grana; penna.fillRect(0, 0, tela.width, tela.height); penna.globalCompositeOperation = 'source-over'; penna.fillStyle = '#000';
  }
  // il disegno insegue lo scorrimento con un filo di ritardo, come una mano
  function anima(ora) {
    var dt = Math.min(50, ora - (prima || ora)); prima = ora;
    apertura = Math.min(1, apertura + dt / 1900);
    t = calmo ? meta : t + (meta - t) * (1 - Math.pow(.992, dt));
    if (Math.abs(meta - t) < .002) t = meta;
    mostra();
    if (t !== meta || apertura < 1) giro = requestAnimationFrame(anima); else { giro = 0; prima = 0; }
  }
  misura(); giro = requestAnimationFrame(anima);
  return { disegna: misura, stagione: function (n) { meta = n; if (!giro) giro = requestAnimationFrame(anima); } };
};
