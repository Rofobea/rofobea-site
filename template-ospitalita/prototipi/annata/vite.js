/* La piantina di vite. Allevata come qui: un ceppo, un tralcio piegato sul filo, i germogli che salgono.
   Unità: l'altezza del disegno è sempre 300; la larghezza dipende dallo schermo. */
window.Vite = function (svg) {
  var NS = 'http://www.w3.org/2000/svg', TERRA = 284, FILO = 186;
  var calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var t = 0, vista = true, giro = 0, W = 0, tralci = [], foglie = [], grappoli = [], gemme = [], goccia, viticci = [];

  // foglia di vite: cinque lobi, attaccata in 0,0, punta verso il basso, alta 100
  var META = [[5,-13],[17,-21],[30,-20],[41,-25],[45,-12],[57,-9],[53,2],[63,10],[50,16],[37,19],[49,25],[59,24],[62,36],[72,44],[59,50],[54,61],[42,59],[29,55],[33,66],[27,74],[24,86],[12,90],[0,106]];
  function sagoma() {
    var p = META.concat(META.slice(0, -1).reverse().map(function (a) { return [-a[0] * .96, a[1] + 1]; }));
    var d = 'M0 0', x = 0, y = 0;
    p.concat([[0, 0]]).forEach(function (a) {
      // dentini: ogni lato è una curva appena bombata
      var mx = (x + a[0]) / 2, my = (y + a[1]) / 2, dx = a[0] - x, dy = a[1] - y;
      d += 'Q' + (mx + dy * .14).toFixed(1) + ' ' + (my - dx * .14).toFixed(1) + ' ' + a[0].toFixed(1) + ' ' + a[1]; x = a[0]; y = a[1];
    });
    return d + 'Z';
  }
  var FOGLIA = sagoma();
  var NERVI = 'M0 2Q2 45 0 92M0 4Q24 22 60 40M0 4Q-24 22 -57 41M0 2Q22 -4 48 -4M0 2Q-22 -4 -46 -3M1 38Q12 50 22 70M1 38Q-11 50 -20 70M30 20Q42 22 50 34M-29 20Q-40 22 -48 34';

  function el(nome, attr, padre) { var e = document.createElementNS(NS, nome); for (var k in attr) e.setAttribute(k, attr[k]); (padre || svg).appendChild(e); return e; }
  function tra(v) { return Math.max(0, Math.min(1, v)); }
  function dolce(v) { v = tra(v); return v * v * (3 - 2 * v); }
  function molla(v) { v = tra(v); return 1 - Math.pow(1 - v, 3); }
  function mix(a, b, q) {
    q = tra(q); var r = [1, 3, 5].map(function (i) { var x = parseInt(a.substr(i, 2), 16), y = parseInt(b.substr(i, 2), 16); return Math.round(x + (y - x) * q); });
    return 'rgb(' + r + ')';
  }
  function scala(l, v) { v = Math.max(0, Math.min(l.length - 1.001, v)); var i = Math.floor(v); return mix(l[i], l[i + 1], v - i); }
  // numeri "a caso" ma sempre gli stessi, così la pianta è sempre lei
  function caso(n) { var x = Math.sin(n * 91.7 + 4.1) * 4375.5; return x - Math.floor(x); }

  function disegna() {
    var b = svg.getBoundingClientRect(), nuova = Math.round(b.width / b.height * 300);
    if (nuova === W) return; W = nuova;
    svg.setAttribute('viewBox', '0 0 ' + W + ' 300'); svg.textContent = '';
    tralci = []; foglie = []; grappoli = []; gemme = []; viticci = [];
    var lungo = Math.min(470, W - 95), x0 = W > 620 ? W - lungo - 80 : (W - lungo) / 2 - 6, n = Math.max(3, Math.round(lungo / 72));

    // terra, pali, fili
    el('path', { d: 'M0 ' + TERRA + 'H' + W, class: 'tratto', 'stroke-width': 1.4 });
    [FILO, 122, 62].forEach(function (y, i) { el('path', { d: 'M' + (W > 620 ? x0 - 34 : 0) + ' ' + y + 'H' + W, class: 'tratto', 'stroke-width': .8, opacity: i ? .3 : .5 }); });
    [x0 - 34, x0 + lungo + 26].forEach(function (x) { el('path', { d: 'M' + x + ' ' + TERRA + 'L' + (x + 1) + ' 44', class: 'tratto', 'stroke-width': 2.6, opacity: .55 }); });

    var dietro = el('g', {}), legno = el('g', {}), davanti = el('g', {});
    // ceppo, con le sue storture
    el('path', { d: 'M' + (x0 - 7) + ' ' + TERRA + 'C' + (x0 - 2) + ' 262 ' + (x0 - 12) + ' 246 ' + (x0 - 7) + ' 228C' + (x0 - 3) + ' 214 ' + (x0 - 10) + ' 204 ' + (x0 - 7) + ' 190C' + (x0 - 4) + ' 182 ' + (x0 + 5) + ' 181 ' + (x0 + 8) + ' 188C' + (x0 + 10) + ' 202 ' + (x0 + 4) + ' 212 ' + (x0 + 5) + ' 226C' + (x0 + 7) + ' 246 ' + (x0 + 1) + ' 262 ' + (x0 + 8) + ' ' + TERRA + 'Z', fill: '#6d4c3d', stroke: 'var(--ink)', 'stroke-width': 1.4, 'stroke-linejoin': 'round' }, legno);
    el('path', { d: 'M' + (x0 - 2) + ' 276C' + (x0 + 2) + ' 258 ' + (x0 - 5) + ' 244 ' + (x0 - 1) + ' 224M' + (x0 + 2) + ' 252C' + x0 + ' 236 ' + (x0 + 1) + ' 216 ' + (x0 + 1) + ' 198', class: 'tratto', 'stroke-width': .9, opacity: .6 }, legno);
    // il tralcio piegato sul filo
    var capo = 'M' + x0 + ' 190C' + (x0 + 6) + ' 158 ' + (x0 + 32) + ' 158 ' + (x0 + 56) + ' 180S' + (x0 + 120) + ' ' + (FILO - 1) + ' ' + (x0 + lungo) + ' ' + (FILO - 3);
    el('path', { d: capo, class: 'tratto', 'stroke-width': 6.4 }, legno);
    var tr = el('path', { d: capo, fill: 'none', stroke: '#8a614c', 'stroke-width': 3.8, 'stroke-linecap': 'round' }, legno);
    // il laccio
    el('path', { d: 'M' + (x0 + 92) + ' 178l-3 14M' + (x0 + 96) + ' 178l-3 14', class: 'tratto', 'stroke-width': 1.3 }, legno);

    var L = tr.getTotalLength();
    for (var i = 0; i < n; i++) {
      var P = tr.getPointAtLength(L * (.13 + .85 * i / (n - 1))), c = caso(i + 1), alto = 128 + c * 34 - (i === n - 1 ? 26 : 0), s = i % 2 ? 1 : -1;
      gemme.push(el('path', { d: 'M-3.6 1C-4.6 -5 -1 -8 1 -10C3.6 -7 5 -4 3.6 1Z', fill: '#a8634f', stroke: 'var(--ink)', 'stroke-width': 1.1, transform: 'translate(' + P.x + ' ' + (P.y - 2) + ')' }, legno));
      var d = 'M' + P.x + ' ' + P.y + 'c' + s * 9 + ' ' + -alto * .3 + ' ' + -s * 11 + ' ' + -alto * .62 + ' ' + (s * 5 + c * 6) + ' ' + -alto;
      var g = el('path', { d: d, class: 'tratto', 'stroke-width': 2.1, pathLength: 1, 'stroke-dasharray': '1 1.2' }, dietro);
      var T = { el: g, l: g.getTotalLength(), r: .7 + c * .25 }; tralci.push(T);
      for (var k = 0; k < 5; k++) {
        var q = [.16, .36, .56, .76, .97][k], p = g.getPointAtLength(T.l * q), lato = (k + i) % 2 ? 1 : -1, z = caso(i * 7 + k + 3);
        var gr = el('g', {}, k % 2 ? davanti : dietro);
        var gambo = el('path', { d: 'M0 0Q' + lato * 7 + ' -5 ' + lato * 13 + ' 0', class: 'tratto', 'stroke-width': 1.2 }, gr);
        var lama = el('g', {}, gr);
        // la tinta è stampata appena fuori registro rispetto al tratto
        var tinta = el('path', { d: FOGLIA, transform: 'translate(5 4)' }, lama);
        el('path', { d: FOGLIA, class: 'tratto', 'stroke-width': 1.25 }, lama);
        el('path', { d: NERVI, class: 'tratto', 'stroke-width': .7, opacity: .55 }, lama);
        foglie.push({ g: gr, gambo: gambo, lama: lama, tinta: tinta, x: p.x, y: p.y, lato: lato, q: q, r: T.r, i: i, z: z,
          misura: (k === 4 ? .17 : [.36, .38, .33, .27][k]) * (.9 + z * .22), giro: lato * (-38 - z * 34) + (k === 4 ? lato * 80 : 0) });
      }
      if (i < n - 1 || n < 5) {
        var pv = g.getPointAtLength(T.l * .68);
        viticci.push({ r: T.r, el: el('path', { d: 'M' + pv.x + ' ' + pv.y + 'c' + -s * 6 + ' -10 ' + -s * 19 + ' -13 ' + -s * 21 + ' -4c' + -s + ' 7 ' + s * 8 + ' 8 ' + s * 8 + ' 2c0 -4 ' + -s * 5 + ' -4 ' + -s * 5 + ' -1', class: 'tratto', 'stroke-width': 1, pathLength: 1, 'stroke-dasharray': '1 1.2' }, dietro) });
        if (i !== 1 || n < 5) grappolo(P.x + s * 4, P.y + 3, i, davanti);
      }
    }
    goccia = el('path', { d: 'M0 0C3 5 4.4 7 4.4 9.6A4.4 4.4 0 0 1 -4.4 9.6C-4.4 7 -3 5 0 0Z', fill: '#f4fbff', stroke: 'var(--ink)', 'stroke-width': 1.1 });
    goccia.dataset.x = x0 + lungo; mostra(performance.now());
  }

  function grappolo(x, y, i, padre) {
    var g = el('g', {}, padre), d = el('g', {}, g), acini = [], righe = [3, 4, 4, 3, 2, 1], y1 = 15;
    el('path', { d: 'M0 0Q3 7 0 15', class: 'tratto', 'stroke-width': 1.6 }, d);
    righe.forEach(function (m, r) {
      for (var k = 0; k < m; k++) {
        var s = i * 31 + r * 5 + k;
        acini.push({ el: el('circle', { cx: ((k - (m - 1) / 2) * 9.2 + (caso(s) - .5) * 2.4).toFixed(1), cy: (y1 + r * 8 + caso(s + 9) * 2).toFixed(1), r: (5 + caso(s + 5) * .7).toFixed(1), stroke: 'var(--ink)', 'stroke-width': 1 }, d), z: caso(s + 2) });
      }
    });
    grappoli.push({ g: g, dentro: d, acini: acini, x: x, y: y, z: caso(i + 40), i: i });
  }

  var VERDI = ['#cfe07f', '#a9cc55', '#5f9a43', '#4c8840'], ROSSI = ['#d9a23f', '#d4572f', '#a32a35', '#e07a34'];
  function mostra(ora) {
    var aria = calmo ? 0 : 1, a = ora / 1000;
    tralci.forEach(function (T) {
      var v = dolce((t - .95 * T.r - .3) / 1.35);
      T.v = v; T.el.style.strokeDashoffset = 1 - v; T.el.style.opacity = v > .01 ? 1 - .75 * dolce((t - 4.55) / .4) : 0;
      T.el.style.stroke = mix('#5b7d33', '#7a5240', (t - 3.3) / 1);
    });
    gemme.forEach(function (g, i) { g.style.opacity = 1 - tra((tralci[i].v - .05) / .1); });
    viticci.forEach(function (v) { v.el.style.strokeDashoffset = 1 - dolce((t - 1.95 - v.r * .3) / .6); v.el.style.opacity = t > 1.96 ? 1 - tra((t - 4.4) / .3) : 0; });
    foglie.forEach(function (f, n) {
      var v = tralci[f.i].v, nata = molla((v - f.q * .86) / .3);
      if (nata <= 0) { f.g.style.display = 'none'; return; }
      f.g.style.display = '';
      var cade = tra((t - 4.02 - f.z * .5) / .42), giu = cade * cade * (3 - 2 * cade);
      var brezza = aria * Math.sin(a * 1.1 + f.x * .02 + f.z * 5) * 2.6 * (1 - giu);
      var m = f.misura * nata, ground = TERRA - 3 - f.z * 3;
      var gx = f.lato * 13 * nata, dy = (ground - f.y) * giu, dx = Math.sin(cade * 7 + f.z * 6) * 20 * (1 - Math.abs(2 * cade - 1)) + (f.z - .4) * 46 * giu;
      f.gambo.style.opacity = cade > 0 ? 0 : 1; f.gambo.setAttribute('transform', 'scale(' + nata + ')');
      f.g.setAttribute('transform', 'translate(' + f.x.toFixed(1) + ' ' + f.y.toFixed(1) + ')');
      // a terra la foglia si adagia: resta quasi piatta
      f.lama.setAttribute('transform', 'translate(' + (gx + dx).toFixed(1) + ' ' + dy.toFixed(1) + ') scale(1 ' + (1 - .68 * giu).toFixed(3) + ') rotate(' + (f.giro + brezza + giu * (f.z - .5) * 260).toFixed(1) + ') scale(' + m.toFixed(3) + ')');
      var estate = scala(VERDI, (t - .9 - f.q * .5) * 1.7), autunno = ROSSI[n % 4];
      var q = (t - 3.35 - f.z * .35) / .5;
      f.tinta.style.fill = q > 0 ? mix(VERDI[3], autunno, q) : estate;
    });
    grappoli.forEach(function (g) {
      var v = molla((t - 2.25 - g.z * .3) / .6), via = tra((t - 3.72 - g.z * .22) / .14);
      g.g.style.display = v > 0 && via < 1 ? '' : 'none';
      g.g.setAttribute('transform', 'translate(' + g.x + ' ' + (g.y + via * 14) + ') rotate(' + (aria * Math.sin(a * .9 + g.x) * 1.6).toFixed(2) + ') scale(' + (v * 1.08).toFixed(3) + ')');
      g.g.style.opacity = 1 - via;
      // gli acini non cambiano colore tutti insieme: uno qua, uno là
      g.acini.forEach(function (c) { var q = (t - 2.85 - c.z * .5) / .16; c.el.style.fill = q < .5 ? mix('#b9d56b', '#c0566a', q * 2) : mix('#c0566a', '#3d2348', q * 2 - 1); });
    });
    // il pianto della vite: una goccia dal taglio, a fine inverno
    var f = tra((t - .62) / .12) * (1 - tra((t - 1.45) / .15)), ciclo = calmo ? .3 : (a % 3.4) / 3.4;
    var s = tra(ciclo / .5), cadi = tra((ciclo - .55) / .22);
    goccia.style.opacity = f * (cadi >= 1 ? 0 : 1);
    goccia.setAttribute('transform', 'translate(' + goccia.dataset.x + ' ' + (FILO - 1 + cadi * cadi * (TERRA - FILO - 14)).toFixed(1) + ') scale(' + s.toFixed(2) + ')');
  }
  function anima(ora) { giro = 0; mostra(ora); if (vista && !calmo && !document.hidden) giro = requestAnimationFrame(anima); }
  function parti() { if (!giro) giro = requestAnimationFrame(anima); }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) parti(); });
  disegna(); parti();
  return { disegna: disegna, stagione: function (n, v) { t = n; vista = v; if (v) parti(); } };
};
