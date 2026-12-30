/* La casa e i suoi cinque camini. Ogni capitolo ne accende uno; alla fine fumano tutti. */
(function () {
  var casa = document.querySelector('.casa'), muri = casa.querySelector('.muri'), tela = casa.querySelector('.fumo'), penna = tela.getContext('2d');
  var voci = [].slice.call(casa.querySelectorAll('a')), capitoli = voci.map(function (a) { return document.querySelector(a.hash); });
  var chiusura = document.getElementById('contatti'), calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var W = 0, H = 0, fuoco = [0, 0, 0, 0, 0], acceso = [0, 0, 0, 0, 0], giro = 0, prima = 0, CANNA = 44;

  function riempi(classe, d) { var e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); e.setAttribute('class', classe); muri.appendChild(e); }

  // si disegna in pixel veri, così i camini restano sopra le voci del menu a ogni larghezza
  function disegna() {
    var falda = voci[0].parentNode.offsetHeight, tot = casa.offsetHeight + CANNA, y0 = CANNA, yg = CANNA + falda, m = function (d, w, o) { Matita.segno(muri, d, w, o || 1, 1); }, i, x;
    W = casa.offsetWidth; muri.setAttribute('viewBox', '0 0 ' + W + ' ' + tot); muri.textContent = '';
    var c = W / 5, cw = Math.min(30, 16 + W / 90);
    riempi('muro', 'M0 ' + yg + 'H' + W + 'V' + (tot + 2) + 'H0Z');
    for (i = 0; i < 5; i++) {
      x = c * (i + .5); var h = [30, 25, 32, 26, 29][i];
      riempi('canna', 'M' + (x - cw / 2) + ' ' + (y0 + 4) + 'V' + (y0 - h) + 'H' + (x + cw / 2) + 'V' + (y0 + 4) + 'Z');
    }
    riempi('falda', 'M' + c * .16 + ' ' + y0 + 'H' + (W - c * .16) + 'L' + (W + 10) + ' ' + yg + 'H-10Z');
    for (i = 0; i < 5; i++) {
      x = c * (i + .5); h = [30, 25, 32, 26, 29][i]; var s = x - cw / 2, d = x + cw / 2, a = y0 - h;
      m('M' + s + ' ' + y0 + 'V' + a + 'M' + d + ' ' + y0 + 'V' + a + 'M' + (s - 3) + ' ' + a + 'H' + (d + 3) + 'M' + (s - 3) + ' ' + (a - 4) + 'H' + (d + 3), 1.4);
      m('M' + (s + 3) + ' ' + (a - 4) + 'V' + (a - 9) + 'M' + (d - 3) + ' ' + (a - 4) + 'V' + (a - 9) + 'M' + (s - 1) + ' ' + (a - 9) + 'L' + x + ' ' + (a - 13) + 'L' + (d + 1) + ' ' + (a - 9), 1.2);
      m('M' + (s + 2) + ' ' + (a + 9) + 'H' + (x + 1) + 'M' + x + ' ' + (a + 17) + 'H' + (d - 2), .9, .55);
    }
    m('M' + c * .16 + ' ' + y0 + 'H' + (W - c * .16), 1.6); m('M' + c * .16 + ' ' + y0 + 'L-10 ' + yg + 'M' + (W - c * .16) + ' ' + y0 + 'L' + (W + 10) + ' ' + yg, 1.4);
    m('M0 ' + yg + 'H' + W + 'M0 ' + (yg + 5) + 'H' + W, 1.4);
    // qualche coppo, solo vicino al colmo e alla gronda: in mezzo ci sono le parole
    for (x = 12; x < W - 8; x += 13) { m('M' + x + ' ' + (yg - 7) + 'q5 -5 10 0', .9, .45); if (x > c * .3 && x < W - c * .3) m('M' + (x + 4) + ' ' + (y0 + 8) + 'q5 -4 10 0', .8, .3); }

    // muri: finestre sopra, archi sotto, la scala esterna a sinistra
    var mh = tot - yg, y1 = yg + mh * .16, wh = mh * .24, ya = yg + mh * .58, yt = tot - mh * .06, n = W > 900 ? 9 : 4, p = W / n;
    for (i = 0; i < n; i++) {
      x = p * (i + .5); var w = Math.min(34, p * .32), aw = Math.min(46, p * .46);
      if (i > 0) { m('M' + (x - w / 2) + ' ' + y1 + 'h' + w + 'v' + wh + 'h' + -w + 'Z', 1.3); m('M' + x + ' ' + y1 + 'v' + wh + 'M' + (x - w / 2) + ' ' + (y1 + wh * .45) + 'h' + w, .9, .7);
        m('M' + (x - w / 2 - 2) + ' ' + y1 + 'h' + -w * .42 + 'v' + wh + 'h' + w * .42 + 'M' + (x + w / 2 + 2) + ' ' + y1 + 'h' + w * .42 + 'v' + wh + 'h' + -w * .42, 1, .8);
        m('M' + (x - aw / 2) + ' ' + yt + 'V' + (ya + 6) + 'C' + (x - aw / 2) + ' ' + (ya - 10) + ' ' + (x + aw / 2) + ' ' + (ya - 10) + ' ' + (x + aw / 2) + ' ' + (ya + 6) + 'V' + yt, 1.4); m('M' + x + ' ' + (ya - 5) + 'V' + yt, .9, .7); }
      else { var dw = Math.min(30, p * .3), sy = y1 + wh + 6; m('M' + (x + 2) + ' ' + sy + 'V' + (y1 - 2) + 'h' + dw + 'V' + sy, 1.3); m('M' + (x - 4) + ' ' + sy + 'H' + (x + dw + 8) + 'V' + yt, 1.3);
        for (var q = '', g = 8, k = 0; k < g; k++) q += (k ? '' : 'M' + (x - 4) + ' ' + sy) + 'v' + ((yt - sy) / g).toFixed(1) + 'h' + (-(x - 4) * .95 / g).toFixed(1); m(q, 1.3); m('M' + (x - 4) + ' ' + (sy - 22) + 'L2 ' + (yt - 24) + 'M' + (x - 4) + ' ' + sy + 'v-22', 1, .8); }
    }
    m('M0 ' + yt + 'H' + W, 1.3);

    var r = Math.min(2, devicePixelRatio || 1); H = tela.offsetHeight; tela.width = W * r; tela.height = H * r; penna.setTransform(r, 0, 0, r, 0, 0);
    fuma(prima);
  }

  // il fumo: tre fili di matita per camino, che salgono e si perdono
  function fuma(t) {
    penna.clearRect(0, 0, W, H); penna.strokeStyle = '#fff'; penna.lineCap = 'round';
    for (var i = 0; i < 5; i++) {
      var f = fuoco[i]; if (f < .01) continue;
      var x0 = W / 5 * (i + .5), alto = H * (.55 + .35 * ((i * 37 % 10) / 10)) * f;
      for (var k = 0; k < 3; k++) {
        var px = null, py = null, su = alto * (1 - k * .16);
        for (var s = 0; s <= 1.0001; s += .04) {
          var v = s * 5 - t * .0011 + i * 1.9 + k * .55, largo = 3 + s * 17;
          var x = x0 + (k - 1) * (2.5 + s * 5) + Math.sin(v) * largo * .62 + Math.sin(v * 1.9 + k) * largo * .28 + s * 12, y = H - s * su;
          if (px !== null) { penna.globalAlpha = f * Math.sin(Math.PI * Math.min(1, s * 1.02 + .12)) * (k == 1 ? .85 : .5); penna.lineWidth = 1.5 - s * .5; penna.beginPath(); penna.moveTo(px, py); penna.lineTo(x, y); penna.stroke(); }
          px = x; py = y;
        }
      }
    }
    penna.globalAlpha = 1;
  }

  function passo(ora) {
    giro = 0; var dt = Math.min(60, ora - prima || 16), vivo = false; prima = ora;
    for (var i = 0; i < 5; i++) { var d = acceso[i] - fuoco[i]; fuoco[i] = calmo || Math.abs(d) < .004 ? acceso[i] : fuoco[i] + d * (1 - Math.exp(-dt / 650)); if (fuoco[i]) vivo = true; else if (acceso[i]) vivo = true; }
    fuma(calmo ? 0 : ora);
    if (vivo && !calmo && !document.hidden) chiedi();
  }
  function chiedi() { if (!giro) giro = requestAnimationFrame(passo); }

  function dolce(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function guarda() {
    var vh = innerHeight, y = scrollY, qui = -1, cima = chiusura.getBoundingClientRect(), fondo = cima.bottom - vh;
    capitoli.forEach(function (c, i) { var a = c.getBoundingClientRect().top < vh * .6 ? 1 : 0; acceso[i] = a; if (a) qui = i; });
    if (cima.top < vh * .5) qui = -1;
    voci.forEach(function (a, i) { if (i === qui) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    casa.style.setProperty('--giu', Math.min(dolce(y / (vh * .55)), dolce(fondo / (vh * .4))).toFixed(4));
    chiedi();
  }

  var foto = document.querySelectorAll('.foto');
  if ('IntersectionObserver' in window && !calmo) {
    var occhio = new IntersectionObserver(function (v) { v.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove('nebbia'); occhio.unobserve(e.target); } }); }, { threshold: .18 });
    foto.forEach(function (f) { if (f.getBoundingClientRect().top > innerHeight) { f.classList.add('nebbia'); occhio.observe(f); } });
  }
  var ultima = 0;
  addEventListener('resize', function () { if (innerWidth !== ultima) { ultima = innerWidth; disegna(); } guarda(); });
  addEventListener('scroll', guarda, { passive: true });
  document.addEventListener('visibilitychange', chiedi);
  ultima = innerWidth; disegna(); guarda();
})();
