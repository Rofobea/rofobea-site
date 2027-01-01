/* Apertura di "Cosa facciamo": il titolo cambia peso come il nome in fondo alla landing,
   e una lepre e un capriolo si rincorrono in un noccioleto.
   Di notte ci vanno a spasso la cinghialina coi piccoli e il tasso. */
(function () {
  'use strict';
  var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, B = window.TerzoFilare, tr = B.tr, cerchio = B.cerchio;
  function mix(a, b, v) { return a + (b - a) * v; }

  // Il titolo: il peso segue il puntatore, altrimenti lo attraversa un'onda lenta
  var titolo = document.querySelector('.apertura .onda'), lettere = [].slice.call(titolo.querySelectorAll('span')), pesi = lettere.map(function () { return 640; }), punto = null, titoloVisto = false;
  titolo.addEventListener('pointermove', function (e) { punto = e.clientX; });
  ['pointerleave', 'pointercancel', 'pointerup'].forEach(function (n) { titolo.addEventListener(n, function (e) { if (n === 'pointerleave' || e.pointerType !== 'mouse') punto = null; }); });
  function scrivi(ora) {
    var r = titolo.getBoundingClientRect(), x = punto === null ? r.left + r.width * (.5 + .62 * Math.sin(ora / 2600)) : punto;
    lettere.forEach(function (l, i) {
      var d = (r.left + r.width * (i + .5) / lettere.length - x) / (r.width * .17);
      pesi[i] += (250 + 650 * Math.exp(-d * d) - pesi[i]) * .09; l.style.fontWeight = Math.round(pesi[i]);
    });
  }

  // Il noccioleto
  var prato = document.querySelector('.terra'), NS = 'http://www.w3.org/2000/svg', W = 0, H = 0, vista = false, raf = 0, prima = 0, t = 0;
  function foglio(classe) { var s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'terreno ' + classe); s.setAttribute('aria-hidden', 'true'); prato.appendChild(s); return s; }
  var dietro = foglio('dietro'), C = new B.Bestia('capriolo', prato), L = new B.Bestia('lepre', prato), tasso = new B.Fila('tasso', 0, prato), fila = new B.Fila('cinghiale', 2, prato), buio = false, davanti = foglio('davanti'), noccioli = [];
  function dado(seme) { return function () { seme = seme * 16807 % 2147483647; return seme / 2147483647; }; }
  function nocciola(x, y, g) { // il guscio e la sua cuffia di foglie
    return tr('M' + (x - 6 * g) + ' ' + y + 'C' + [x - 11 * g, y + 9 * g, x - 4 * g, y + 12 * g, x, y + 13 * g].join(' ') + 'C' + [x + 4 * g, y + 12 * g, x + 11 * g, y + 9 * g, x + 6 * g, y].join(' ') + 'Z', '#c08a5e') +
      tr('M' + [x - 8 * g, y + 3 * g].join(' ') + 'Q' + [x - 9 * g, y - 8 * g, x, y - 8 * g].join(' ') + 'Q' + [x + 9 * g, y - 8 * g, x + 8 * g, y + 3 * g].join(' ') + 'L' + [x + 4 * g, y, x, y + 4 * g, x - 4 * g, y].join(' ') + 'Z', '#86bb70');
  }
  // un cespo di fusti che si aprono, la chioma larga, le nocciole a coppie
  function nocciolo(x, base, a, col, o) {
    var s = '', i; [-.3, .3, -.16, .15, 0].forEach(function (d, k) {
      var l = a * (.026 + (k === 4 ? .008 : 0)), x0 = x + d * a * .22, x1 = x + d * a, y1 = base - a * .56, qx = x + d * a * .42, qy = base - a * .3;
      s += tr('M' + [x0 - l, base].join(' ') + 'Q' + [qx - l, qy, x1 - l * .6, y1].join(' ') + 'H' + (x1 + l * .6) + 'Q' + [qx + l, qy, x0 + l, base].join(' ') + 'Z', k < 2 ? '#8f6a50' : '#a97a5b');
    });
    var cy = base - a * .67, c = B.nuvola(x, cy, a * .43, a * .27, 11, col);
    if (o.ricco) {
      c += [[-.2, -.1], [.13, -.15], [.25, .03], [-.28, .06]].map(function (p) { var u = x + p[0] * a, v = cy + p[1] * a, g = a * .045; return tr('M' + (u - g) + ' ' + v + 'q' + g + ' ' + g + ' ' + 2 * g + ' 0', '', 'opacity=".5"'); }).join('');
      if (o.viso) c += B.viso(x, cy - a * .01, a / 210);
      [[-.27, .13], [.24, .14], [-.02, .19]].forEach(function (p) { var g = a / 260; [-1, 1].forEach(function (v) { c += nocciola(x + p[0] * a + v * 6.5 * g, cy + p[1] * a + (v > 0 ? 3 * g : 0), g); }); });
    }
    return '<g class="nocciolo" data-x="' + x + '" data-y="' + (cy + a * .2) + '" data-a="' + a + '" data-terra="' + base + '">' + s + '<g class="chioma">' + c + '</g></g>';
  }
  function cesto(x, base, g) {
    var s = tr('M' + (x - 24 * g) + ' ' + (base - 26 * g) + 'C' + [x - 24 * g, base - 66 * g, x + 24 * g, base - 66 * g, x + 24 * g, base - 26 * g].join(' '), '', 'stroke="#2b1015" stroke-width="' + 7 * g + '"') + tr('M' + (x - 24 * g) + ' ' + (base - 26 * g) + 'C' + [x - 24 * g, base - 66 * g, x + 24 * g, base - 66 * g, x + 24 * g, base - 26 * g].join(' '), '', 'stroke="#d9ab7c" stroke-width="' + 3.4 * g + '"');
    [-17, 0, 17, -9, 9].forEach(function (d, k) { s += cerchio(x + d * g, base - (k > 2 ? 34 : 29) * g, 9 * g, k % 2 ? '#c08a5e' : '#cf9c6d', ''); });
    s += tr('M' + (x - 30 * g) + ' ' + (base - 27 * g) + 'H' + (x + 30 * g) + 'C' + [x + 30 * g, base - 8 * g, x + 24 * g, base, x + 18 * g, base].join(' ') + 'H' + (x - 18 * g) + 'C' + [x - 24 * g, base, x - 30 * g, base - 8 * g, x - 30 * g, base - 27 * g].join(' ') + 'Z', '#d9ab7c');
    return s + B.viso(x, base - 16 * g, .85 * g);
  }
  function disegna() {
    var r = dado(17), stretto = W < 720, s = '', i, n, x, y, a;
    function dorso(x) { return H * (.47 - .1 * Math.sin(x / W * 3.4 + .5) - .035 * Math.sin(x / W * 9)); }
    function campo(q) { return function (x) { return H * (q - .035 * Math.sin(x / W * 3.1416)); }; }
    function terreno_(f, col, altro) { var p = [], k; for (k = 0; k <= 24; k++) p.push((W + 20) * k / 24 - 10 + ' ' + f((W + 20) * k / 24 - 10)); return tr('M' + p.join('L') + 'V' + (H + 9) + 'H-10Z', col, altro); }
    // nuvole, la collina in fondo con la sua siepe, poi tre file di noccioli sempre più vicine
    (stretto ? [[.2, .15, .1], [.74, .19, .12]] : [[.24, .15, .055], [.5, .17, .07], [.8, .13, .06]]).forEach(function (c) { s += '<g class="nube">' + B.nuvola(W * c[0], H * c[1], W * c[2], W * c[2] * .36, 9, '#f7fbf9') + '</g>'; });
    s += terreno_(dorso, '#d3ead0'); n = stretto ? 9 : 22;
    for (i = 0; i < n; i++) { x = W * (i + .5 + (r() - .5) * .3) / n; a = H * (.05 + r() * .035); s += '<g opacity=".55">' + B.nuvola(x, dorso(x) - a * .35, a * 1.05, a * .8, 7, '#a9d3a2') + '</g>'; }
    [[.55, .25, '#a7d19c', '#c3e0b8', .75], [.67, .4, '#8fc487', '#b9dcac', 1], [.8, .62, '#7bb573', '#a9d59c', 1]].forEach(function (f, k) {
      var suolo = campo(f[0]); s += terreno_(suolo, f[3]); a = H * f[1]; var passo = a * (stretto && k === 2 ? 1.25 : 1.02), conto = Math.ceil(W / passo) + 1, da = (W - (conto - 1) * passo) / 2 + (k % 2 ? passo * .5 : 0);
      for (i = -1; i < conto; i++) { x = da + i * passo; y = suolo(Math.max(0, Math.min(W, x))) + a * .05; s += '<g opacity="' + f[4] + '">' + nocciolo(x, y, a * (.95 + r() * .1), f[2], { ricco: k === 2, viso: k === 2 && i % 2 === 0 }) + '</g>'; }
    });
    var erba = ''; n = Math.round(W / 24); for (i = 0; i < n; i++) { x = W * (i + r()) / n; y = H * (.83 + r() * .15); erba += 'M' + x + ' ' + y + 'l-3 -8M' + (x + 5) + ' ' + y + 'l1 -10M' + (x + 10) + ' ' + y + 'l4 -7'; }
    dietro.setAttribute('viewBox', '0 0 ' + W + ' ' + H); dietro.innerHTML = B.notturno(W, H, [W * (stretto ? .46 : .37), H * .13, Math.min(H * .13, 62)], r) + s + tr(erba, '', 'opacity=".45"') + '<g class="cadute"></g>';
    // davanti: due noccioli grandi, dietro cui si passa, il cesto e i fiori
    var g = L.largo / 130, d = '', grande = H * (stretto ? .8 : .93); 
    d += nocciolo(W * (stretto ? .01 : .06), H * .985, grande, '#5f9f63', { ricco: true, viso: !stretto }) + nocciolo(W * (stretto ? 1.02 : .955), H * .985, grande * .95, '#6bab6a', { ricco: true, viso: !stretto });
    d += cesto(W * (stretto ? .77 : .8), H * .975, .95 * g) + B.felce(W * (stretto ? .17 : .165), H + 3, 50 * g, 10);
    n = Math.max(3, Math.round(W / 260)); for (i = 0; i < n; i++) { x = W * (.24 + .5 * (i + r() * .6) / n); y = H * (.965 + r() * .02); d += tr('M' + x + ' ' + y + 'q3 -9 0 -19') + [0, 72, 144, 216, 288].map(function (v) { return cerchio(x + 5 * Math.cos(v / 57.3), y - 20 + 5 * Math.sin(v / 57.3), 4, '#f7fbf9', 'stroke-width="1.2"'); }).join('') + cerchio(x, y - 20, 3.2, '#f08a7e', 'stroke-width="1.2"'); }
    davanti.setAttribute('viewBox', '0 0 ' + W + ' ' + H); davanti.innerHTML = B.lumini(W, H, stretto ? 4 : 9, r) + d; B.tinge(dietro, buio); B.tinge(davanti, buio);
    noccioli = [].filter.call(prato.querySelectorAll('.nocciolo'), function (e) { return +e.dataset.a > H * .5; }).map(function (e) { return { x: +e.dataset.x, y: +e.dataset.y, a: +e.dataset.a, terra: +e.dataset.terra, chioma: e.querySelector('.chioma'), quando: -9 }; });
  }

  // passando, le bestie scuotono i rami: cade qualche nocciola
  function cade(x, y, terra, g) {
    var casa = dietro.querySelector('.cadute'), n = document.createElementNS(NS, 'g'), giu = terra - y, lato = Math.random() < .5 ? -1 : 1; if (casa.childNodes.length > 12) casa.removeChild(casa.firstChild);
    n.innerHTML = nocciola(0, -7 * g, g); B.tinge(n, buio); casa.appendChild(n); function p(dx, dy, a) { return 'translate(' + (x + dx * lato) + 'px,' + (y + dy) + 'px) rotate(' + a * lato + 'deg)'; }
    var v = n.animate([{ transform: p(0, 0, 0), easing: 'cubic-bezier(.5,0,1,.6)' }, { transform: p(6, giu, 60), offset: .11, easing: 'ease-out' }, { transform: p(16, giu - 20 * g, 130), offset: .15, easing: 'ease-in' }, { transform: p(25, giu, 210), offset: .19, easing: 'ease-out' }, { transform: p(34, giu, 280), offset: .24 }, { transform: p(34, giu, 280), opacity: 1, offset: .93 }, { transform: p(34, giu, 280), opacity: 0 }], { duration: 5200, fill: 'both' });
    v.onfinish = function () { n.remove(); };
  }
  function scuoti(n, forte) {
    if (t - n.quando < 1.6) return; n.quando = t;
    n.chioma.animate([{ transform: 'none' }, { transform: 'rotate(2.4deg) scale(1.02,.98)' }, { transform: 'rotate(-2deg)' }, { transform: 'rotate(1.1deg)' }, { transform: 'none' }], { duration: 720, easing: 'ease-in-out' });
    for (var i = 0; i < (forte ? 3 : Math.random() < .6 ? 1 : 0); i++) cade(n.x + (Math.random() - .5) * n.a * .55, n.y, Math.min(H * .985, n.terra + H * (.03 + Math.random() * .1)), n.a / 260 * 1.1);
  }

  // Ognuno corre alla sua meta, si ferma, ascolta e riparte. Il capriolo va a balzi, la lepre gli va dietro
  function giostra(b, terra, lontano) { b.terra = terra; b.lontano = lontano; b.meta = 0; b.attesa = 1; b.gesto_ = .8; b.corre = false; }
  giostra(C, .885, .42); giostra(L, .958, .3);
  function limite(b, x) { var m = W * (W < 720 ? .06 : .17) + b.largo * .55; return Math.max(m, Math.min(W - m, x)); } // si fermano dove si vedono
  function altrove(b) {
    if (!b.via && Math.random() < .3) { b.via = b.x < W / 2 ? -1 : 1; b.meta = b.via < 0 ? -b.largo * .6 : W + b.largo * .6; b.corre = true; return; } // ogni tanto un giro dietro i noccioli grandi, poi torna
    b.via = 0; var lato = b.x < W * .35 ? 1 : b.x > W * .65 ? -1 : Math.random() < .5 ? -1 : 1, x = b.x + lato * W * (b.lontano + Math.random() * .3); b.meta = limite(b, x); b.corre = true;
  }
  function vai(b, dt) {
    var d = b.meta - b.x, cervo = b === C, vmax = Math.min(W * (W < 720 ? .75 : .42), b.largo * 3.6), su = 0;
    if (b.corre) {
      b.v += (Math.sign(d) * Math.min(vmax, Math.abs(d) * 2.4 + b.largo * .45) - b.v) * Math.min(1, dt * 4.5);
      if (b.via && Math.abs(d) < b.largo * .2) altrove(b);
      else if (Math.abs(d) < b.largo * .08) { b.corre = false; b.v = 0; b.molla(); b.attesa = (cervo ? 2.2 : 1.5) + Math.random() * 2; b.gesto_ = .5; }
      if (cervo) su = Math.max(0, Math.sin(b.fase + .35)) * Math.min(1, Math.abs(b.v) / vmax) * b.largo * .16;
      noccioli.forEach(function (n) { if (Math.abs(n.x - b.x) < b.largo * .25) scuoti(n); });
    } else {
      b.attesa -= dt; b.gesto_ -= dt; if (b.gesto_ < 0) { b.gesto(); b.gesto_ = 1.1 + Math.random() * 1.4; }
      if (b.attesa < 0) { altrove(b); if (cervo && !L.corre && Math.random() < .75) { L.dopo = .35; } }
    }
    if (b.dopo > 0) { b.dopo -= dt; if (b.dopo <= 0 && !b.corre) { b.via = 0; b.meta = limite(b, C.meta - Math.sign(C.meta - b.x) * C.largo * .75); if (Math.abs(b.meta - b.x) > b.largo * .8) b.corre = true; } }
    b.x += b.v * dt; b.muovi(dt, H * b.terra - su, !b.corre);
  }
  function terraT() { return H * .872; }
  function terraF() { return H * .965; }
  function giro(ora) {
    raf = 0; var dt = prima ? Math.min(.04, (ora - prima) / 1000) : .016; prima = ora; t += dt;
    if (titoloVisto) scrivi(ora); if (vista && W && !buio) { vai(C, dt); vai(L, dt); }
    if (vista && W && buio) { tasso.vai(dt, terraT); fila.vai(dt, terraF); [tasso.capo, fila.capo].forEach(function (b) { if (Math.abs(b.v) > b.largo * .3) noccioli.forEach(function (n) { if (Math.abs(n.x - b.x) < b.largo * .15) scuoti(n); }); }); }
    sveglia();
  }
  function sveglia() { if (!calmo && !raf && (vista || titoloVisto)) raf = requestAnimationFrame(giro); }
  // toccando il noccioleto i rami si scuotono e la lepre corre a vedere
  prato.addEventListener('pointerup', function (e) {
    if (calmo || !W) return; var x = e.clientX - prato.getBoundingClientRect().left, n = noccioli.slice().sort(function (a, b) { return Math.abs(a.x - x) - Math.abs(b.x - x); })[0];
    if (n) scuoti(n, true); if (buio) { tasso.chiama(x); return; } L.via = 0; L.meta = limite(L, x); if (Math.abs(L.meta - L.x) > L.largo * .3) L.corre = true;
    if (!C.corre && Math.abs(C.x - x) < C.largo) altrove(C);
  });
  function misura() {
    var prima_ = W, w = prato.clientWidth; if (w === W && prato.clientHeight === H) return; W = w; H = prato.clientHeight;
    tasso.misura(w, Math.min(H * .5, Math.max(112, W * .135)), 0); fila.misura(w, Math.min(H * .52, Math.max(126, W * .155)), Math.min(H * .25, Math.max(60, W * .072))); C.misura(Math.min(H * .5, Math.max(128, W * .15))); L.misura(Math.min(H * .33, Math.max(88, W * .1))); disegna();
    if (!prima_) { tasso.metti(W * .3, 1); fila.metti(W * .74, 1); }
    tasso.vai(0, terraT); fila.vai(0, terraF);
    if (!prima_) { C.x = W * (W < 720 ? .36 : .42); L.x = W * (W < 720 ? .62 : .64); C.verso = C.gira = 1; L.verso = L.gira = -1; } else { C.x *= W / prima_; L.x *= W / prima_; C.meta *= W / prima_; L.meta *= W / prima_; }
    [C, L].forEach(function (b) { b.x = limite(b, b.x); b.meta = limite(b, b.meta); b.via = 0; b.muovi(0, H * b.terra, true); });
  }
  // giorno e sera, come nella landing
  var ora_ = document.getElementById('ora');
  function notte(si) { buio = si; ['notte', 'buia'].forEach(function (c) { document.documentElement.classList.toggle(c, si); }); ora_.setAttribute('aria-checked', si); ora_.querySelector('em').textContent = (window.testi || {})[si ? 'Sera' : 'Giorno'] || (si ? 'Sera' : 'Giorno'); B.sera.scrivi(si); B.tinge(dietro, si); B.tinge(davanti, si); }
  function comePrima() { if (B.sera.leggi() !== buio) B.sera.subito(function () { notte(!buio); }); }
  ora_.addEventListener('click', function () { notte(!buio); }); addEventListener('pageshow', function (e) { if (e.persisted) comePrima(); });
  misura(); comePrima(); document.documentElement.classList.remove('attesa'); var attesa; addEventListener('resize', function () { clearTimeout(attesa); attesa = setTimeout(misura, 150); });
  // chi risale la pagina se li vede arrivare da destra
  function rientra() {
    [[C, .6, .34], [L, 1.9, .6]].forEach(function (z) { var b = z[0]; b.x = W + b.largo * z[1]; b.v = 0; b.verso = b.gira = -1; b.via = b.dopo = 0; b.meta = limite(b, W * z[2]); b.corre = true; });
    tasso.entra(-1, .28); fila.entra(-1, .5);
  }
  new IntersectionObserver(function (v) { var ora = v[v.length - 1].isIntersecting; if (ora && !vista && W && !calmo && B.scorre() < 0) rientra(); vista = ora; prima = 0; sveglia(); }).observe(prato);
  new IntersectionObserver(function (v) { titoloVisto = v[0].isIntersecting; prima = 0; sveglia(); }).observe(titolo);
})();
