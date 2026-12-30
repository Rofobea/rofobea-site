(function () {
  var calmo = matchMedia('(prefers-reduced-motion:reduce)').matches, $ = function (s) { return document.querySelector(s); };

  /* --- mappa: ogni tappa ha la sua inquadratura, in mezzo si passa dall'una all'altra --- */
  var tela = $('.mappa'), mappa = Mappa(tela), giro = $('.giro'), tappe = [].slice.call(document.querySelectorAll('.tappa'));
  var LARGO = [{ x: 850, y: 485, w: 1250 }, { x: 1010, y: 640, w: 800 }, { x: 1120, y: 385, w: 720 }, { x: 860, y: 480, w: 520 }];
  var STRETTO = [{ x: 850, y: 485, w: 560 }, { x: 1010, y: 680, w: 480 }, { x: 1085, y: 375, w: 400 }, { x: 862, y: 490, w: 330 }];
  var stretto, cam, r = calmo ? 1 : 0, inizio = 0, chiesto = false;

  function voluta() {
    var c = stretto ? STRETTO : LARGO, h = innerHeight, y = -giro.getBoundingClientRect().top, i = 0, p = 0, base = 0;
    for (; i < tappe.length - 1; i++) { var a = tappe[i].offsetHeight; if (y < base + a) { p = Math.max(0, (y - base) / a); break; } base += a; }
    if (i >= tappe.length - 1) return c[tappe.length - 1];
    p = Math.max(0, Math.min(1, (p - .12) / .8)); p = p * p * (3 - 2 * p); if (calmo) p = p < .5 ? 0 : 1;
    var A = c[i], B = c[i + 1]; return { x: A.x + (B.x - A.x) * p, y: A.y + (B.y - A.y) * p, w: A.w * Math.pow(B.w / A.w, p) };
  }
  function chiedi() { if (!chiesto) { chiesto = true; requestAnimationFrame(passo); } }
  function passo(t) {
    chiesto = false; var v = voluta(), ancora = false;
    if (!cam || calmo) cam = { x: v.x, y: v.y, w: v.w };
    ['x', 'y', 'w'].forEach(function (k) { var d = v[k] - cam[k]; cam[k] += d * .14; if (Math.abs(d) > .15) ancora = true; else cam[k] = v[k]; });
    if (r < 1) { inizio = inizio || t; var q = Math.min(1, (t - inizio) / 2600); r = 1 - Math.pow(1 - q, 2.4); r = q >= 1 ? 1 : Math.max(.16, r); ancora = true; }
    if (giro.getBoundingClientRect().bottom > 0) mappa.disegna(cam, stretto ? [.5, .37] : [.66, .5], r); else if (r >= 1) ancora = false;
    if (ancora) chiedi();
  }
  function misura() { stretto = innerWidth <= 760; mappa.misura(); cam = null; chiedi(); muro(); }

  /* --- segnaposto: un muro a secco disegnato, al posto della foto della camera --- */
  function muro() {
    var c = $('.pietra canvas'), k = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight, x = c.getContext('2d'), s = 11;
    c.width = w * k; c.height = h * k; x.setTransform(k, 0, 0, k, 0, 0); x.lineJoin = 'round';
    function caso() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    var TINTE = ['#c5c9c4', '#cdd1cc', '#bcc2bd', '#d6d9d5', '#c9c8c4'], u = w < 760 ? .72 : 1;
    for (var y = -8; y < h;) {
      var a = (34 + caso() * 34) * u;
      for (var X = -caso() * 60; X < w;) {
        var l = (46 + caso() * 104) * u, g = 3.5, P = [], n = 9;
        for (var i = 0; i < n; i++) {
          var an = i / n * 6.283 + .35, co = Math.cos(an), se = Math.sin(an), e = .5;
          P.push([X + l / 2 + Math.sign(co) * Math.pow(Math.abs(co), e) * (l / 2 - g) * (.93 + caso() * .1), y + a / 2 + Math.sign(se) * Math.pow(Math.abs(se), e) * (a / 2 - g) * (.9 + caso() * .16)]);
        }
        x.beginPath(); x.moveTo((P[n - 1][0] + P[0][0]) / 2, (P[n - 1][1] + P[0][1]) / 2);
        for (i = 0; i < n; i++) { var N = P[(i + 1) % n]; x.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + N[0]) / 2, (P[i][1] + N[1]) / 2); }
        x.globalAlpha = 1; x.fillStyle = TINTE[caso() * 5 | 0]; x.fill(); x.strokeStyle = '#3a403c'; x.globalAlpha = .62; x.lineWidth = 1.15; x.stroke();
        x.globalAlpha = .3; x.lineWidth = .8; x.beginPath();
        for (i = 0; i < 2 + l / 22; i++) { var bx = X + l * (.5 + caso() * .32), by = y + a * (.58 + caso() * .2); x.moveTo(bx, by); x.lineTo(bx + 8, by - 7); }
        x.stroke(); X += l;
      }
      y += a;
    }
    x.globalAlpha = 1;
  }

  misura(); addEventListener('scroll', chiedi, { passive: true });
  var lw = innerWidth; addEventListener('resize', function () { if (innerWidth !== lw || innerWidth > 760) { lw = innerWidth; misura(); } });

  /* --- richiesta: prepara il testo e lo mostra. Nella bozza non si invia nulla --- */
  var arrivo = $('#arrivo'), partenza = $('#partenza'), esito = $('.esito');
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function giorno(v) { var p = v.split('-'); return new Date(+p[0], p[1] - 1, +p[2]); }
  function bello(v) { return giorno(v).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' }); }
  arrivo.min = iso(new Date());
  function minimo() { if (!arrivo.value) return; var d = giorno(arrivo.value); d.setDate(d.getDate() + 1); partenza.min = iso(d); }
  arrivo.addEventListener('change', function () { minimo(); if (partenza.value && partenza.value < partenza.min) partenza.value = partenza.min; });
  $('#modulo').addEventListener('submit', function (e) {
    e.preventDefault(); var n = +$('#ospiti').value;
    esito.className = 'esito pronto';
    esito.textContent = 'Buongiorno, vorrei sapere se avete posto per ' + (n === 1 ? 'una persona' : n + ' persone') + ', da ' + bello(arrivo.value) + ' a ' + bello(partenza.value) + '. Grazie! (Ecco il messaggio: nella bozza non parte niente.)';
  });
})();
