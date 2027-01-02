/* Bestie e piante disegnate in SVG, usate dalle due pagine. Le bestie corrono davvero: ogni zampa ha coscia e stinco. */
(function () {
  'use strict';
  function lim(v) { return Math.max(0, Math.min(1, v)); }
  function mix(a, b, v) { return a + (b - a) * v; }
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
    this.molla = function () { if (!ferma) svg.style.transformOrigin = '50% 100%'; (ferma || svg).animate([{ transform: 'scale(1.1,.8)' }, { transform: 'scale(.96,1.06)', offset: .5 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); };
    this.gesto = function () {
      [].forEach.call(svg.querySelectorAll('.occhio'), function (o) { o.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.08)' }, { transform: 'scaleY(1)' }], { duration: 170 }); });
      var or = (ferma || svg).querySelector('.orecchie'), k = Math.random();
      or.animate([{ transform: 'none' }, { transform: 'rotate(' + (k < .5 ? -13 : 9) + 'deg)' }, { transform: 'none' }, { transform: 'rotate(5deg)' }, { transform: 'none' }], { duration: 520, easing: 'ease-in-out' });
      if (lepre && k > .4) ferma.querySelector('.capo-b').animate([{ transform: 'none' }, { transform: 'rotate(-9deg)', offset: .15 }, { transform: 'rotate(-9deg)', offset: .7 }, { transform: 'rotate(5deg)', offset: .85 }, { transform: 'none' }], { duration: 1500, easing: 'ease-in-out' });
    };
    if (!lepre) passo_(0, 0, 0);
  }
  function nuvola(cx, cy, rx, ry, n, col) { var d = '', k, a, p, o; for (k = 0; k <= n; k++) { a = k / n * 6.2832 - 1.5; p = [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; if (!k) d = 'M' + p; else { var g_ = Math.hypot(p[0] - o[0], p[1] - o[1]) * .56; d += 'A' + g_ + ' ' + g_ + ' 0 0 1 ' + p; } o = p; } return tr(d + 'Z', col); }
  function viso(cx, cy, g) { return occhio(cx - 9 * g, cy, 2.7 * g) + occhio(cx + 9 * g, cy, 2.7 * g) + tr('M' + (cx - 3.5 * g) + ' ' + (cy + 4 * g) + 'q' + 3.5 * g + ' ' + 4 * g + ' ' + 7 * g + ' 0') + [-1, 1].map(function (s) { return '<ellipse cx="' + (cx + s * 16 * g) + '" cy="' + (cy + 5 * g) + '" rx="' + 4 * g + '" ry="' + 2.6 * g + '" fill="#f08a7e" stroke="none" opacity=".8"/>'; }).join(''); }
  function fusto(cx, base, l, a, col) { return tr('M' + (cx - l * .5) + ' ' + (base - a) + 'C' + [cx - l * .4, base - a * .4, cx - l * .5, base - a * .15, cx - l, base].join(' ') + 'H' + (cx + l) + 'C' + [cx + l * .5, base - a * .15, cx + l * .4, base - a * .4, cx + l * .5, base - a].join(' ') + 'Z', col); }
  function felce(cx, base, a, giro) { var s = '', k; for (k = -2; k <= 2; k++) { var an = (k * 27 + giro) / 57.3, ex = cx + Math.sin(an) * a, ey = base - Math.cos(an) * a * .9; s += tr('M' + cx + ' ' + base + 'Q' + (cx + Math.sin(an) * a * .25) + ' ' + (base - a * .7) + ' ' + ex + ' ' + ey + 'Q' + (cx + Math.sin(an) * a * .75) + ' ' + (base - a * .35) + ' ' + cx + ' ' + base + 'Z', k % 2 ? '#6fa55d' : '#86bb70'); } return s; }
  // Di notte ogni colore scende verso il blu verde; il cambio sfuma, perché il CSS anima "fill"
  function scuro(c) { return 'rgb(' + [[1, .32, 6], [3, .44, 12], [5, .52, 22]].map(function (k) { return Math.round(parseInt(c.substr(k[0], 2), 16) * k[1] + k[2]); }).join() + ')'; }
  function tinge(svg, sera) {
    [].forEach.call(svg.querySelectorAll('[fill^="#"],[data-c]'), function (e) {
      if (e.closest('.notturno,.occhio')) return; var c = e.getAttribute('data-c') || e.getAttribute('fill'); e.setAttribute('data-c', c); e.setAttribute('fill', sera ? scuro(c) : c);
    });
  }
  // luna, stelle e lucciole lontane: si vedono solo di notte
  function notturno(W, H, luna, r) {
    var s = '', i, x, y, g, n = Math.round(W / 34);
    for (i = 0; i < n; i++) { x = W * (i + r()) / n; y = H * r() * .4; g = 1 + r() * 1.6; s += '<path class="stella" style="animation-delay:-' + (r() * 5).toFixed(1) + 's" stroke="none" fill="#eef5ee" d="M' + x + ' ' + (y - 3 * g) + 'Q' + [x, y, x + 3 * g, y].join(' ') + 'Q' + [x, y, x, y + 3 * g].join(' ') + 'Q' + [x, y, x - 3 * g, y].join(' ') + 'Q' + [x, y, x, y - 3 * g].join(' ') + 'Z"/>'; }
    return '<g class="notturno">' + s + '<g class="luna-qui" transform="translate(' + (luna[0] - luna[2]) + ' ' + (luna[1] - luna[2]) + ') scale(' + luna[2] / 50 + ')">' + tr('M56 21C38 18 22 32 22 51C22 69 37 81 54 80C67 79.500 77 71 80 60C70 66 57 63 52 53C47 43 49 29 56 21Z', '#eef5ee') + '<path d="M25.500 60a3.600 2.600 0 1 0 7.200 0a3.600 2.600 0 1 0-7.200 0M46 67a3.600 2.600 0 1 0 7.200 0a3.600 2.600 0 1 0-7.200 0" fill="#f4998f" stroke="none"/>' + tr('M28 54Q31 58 34.500 55.500M42 58.500Q44.500 62.500 48.500 61M36 64Q38 66.500 40.500 65') + '</g></g>';
  }
  function lumini(W, H, n, r) { var s = '', i, x, y; for (i = 0; i < n; i++) { x = W * (i + .2 + r() * .6) / n; y = H * (.42 + r() * .42); s += '<g class="lumino" style="animation-delay:-' + (r() * 7).toFixed(1) + 's">' + cerchio(x, y, 11, '#e2f3a8', 'stroke="none" opacity=".2"') + cerchio(x, y, 6, '#e2f3a8', 'stroke="none" opacity=".35"') + cerchio(x, y, 2.6, '#f4fbd2') + '</g>'; } return '<g class="notturno">' + s + '</g>'; }

  // Chi di notte va a spasso col naso a terra: la cinghialina coi piccoli in fila, o il tasso da solo
  function Fila(specie, piccoli, casa) {
    var capo = new Bestia(specie, casa), tutti = [capo], io = this, W = 0, meta = 0, attesa = 1.5, gesto = 1, i; for (i = 0; i < piccoli; i++) tutti.push(new Bestia('piccolo', casa));
    this.capo = capo; this.tutti = tutti;
    function coda() { var c = capo.largo * .5; tutti.forEach(function (b, k) { if (k) c += b.largo * 1.04; }); return c; }
    function limiti(verso) { return verso > 0 ? [Math.min(coda(), W - capo.largo * .5), W - capo.largo * .5] : [capo.largo * .5, Math.max(capo.largo * .5, W - coda())]; }
    function inFila(b, k) { var p = tutti[k - 1]; return p.x - capo.verso * (p.largo * .5 + b.largo * .52); }
    this.misura = function (larghezza, l, lp) { var prima = W; W = larghezza; tutti.forEach(function (b, k) { b.misura(k ? lp : l); }); if (prima) { tutti.forEach(function (b) { b.x *= W / prima; }); meta *= W / prima; } };
    this.metti = function (x, verso) { var z = limiti(verso); capo.verso = capo.gira = verso; capo.v = 0; capo.x = meta = Math.max(z[0], Math.min(z[1], x)); tutti.forEach(function (b, k) { if (k) { b.x = inFila(b, k); b.verso = b.gira = verso; } }); attesa = 1.2; };
    this.entra = function (verso, dove) { var z = limiti(verso); capo.verso = capo.gira = verso; capo.v = 0; capo.x = verso > 0 ? -capo.largo * .6 : W + capo.largo * .6; meta = Math.max(z[0], Math.min(z[1], W * dove)); attesa = 1.8; tutti.forEach(function (b, k) { if (k) { b.x = inFila(b, k); b.v = 0; b.verso = b.gira = verso; } }); };
    this.chiama = function (x) { var z = limiti(x > capo.x ? 1 : -1); meta = Math.max(z[0], Math.min(z[1], x)); attesa = 2.5; };
    this.vai = function (dt, terra) {
      var d = meta - capo.x, vn = 0;
      if (Math.abs(d) < 5) {
        attesa -= dt; gesto -= dt; capo.musoMeta = 13; if (gesto < 0) { tutti[Math.floor(Math.random() * tutti.length)].gesto(); gesto = 1 + Math.random() * 1.6; }
        if (attesa < 0) { var verso = capo.x < W / 2 ? 1 : -1, z = limiti(verso); meta = z[0] + (z[1] - z[0]) * (verso > 0 ? .55 + Math.random() * .45 : Math.random() * .45); attesa = 1.8 + Math.random() * 2.4; }
      } else { capo.musoMeta = 0; vn = Math.sign(d) * Math.min(capo.largo * (piccoli ? .95 : 1.25), Math.abs(d) * 2 + 12); }
      capo.v += (vn - capo.v) * Math.min(1, dt * (vn ? 4 : 14)); capo.x += capo.v * dt;
      tutti.forEach(function (b, k) { // i piccoli trottano dietro, ognuno al suo posto
        if (k) { var e = inFila(b, k) - b.x; b.guida = Math.abs(e) < b.largo * 1.1 ? capo.verso : 0; b.v += ((Math.abs(e) < b.largo * .1 ? 0 : Math.sign(e) * Math.min(capo.largo * 2.1, Math.abs(e) * 4.5)) - b.v) * Math.min(1, dt * 9); b.x += b.v * dt; b.musoMeta = Math.abs(b.v) < 6 && Math.abs(capo.v) < 6 ? (k % 2 ? 15 : -7) : 0; if (Math.abs(b.v) < 6) b.verso = capo.verso; }
        b.muovi(dt, terra(b.x), false);
      });
    };
  }

  // Da che parte va chi legge: 1 scende, -1 risale. Le bestie arrivano da sinistra a chi scende, da destra a chi risale
  var ultimaY = window.pageYOffset, senso = 1;
  addEventListener('scroll', function () { var y = window.pageYOffset; if (Math.abs(y - ultimaY) > 1) { senso = y > ultimaY ? 1 : -1; ultimaY = y; } }, { passive: true, capture: true });
  function scorre() { var y = window.pageYOffset; if (Math.abs(y - ultimaY) > 1) { senso = y > ultimaY ? 1 : -1; ultimaY = y; } return senso; }

  // Giorno o sera: la scelta segue chi passa da una pagina all'altra, e si dimentica chiudendo la scheda
  var sera = {
    leggi: function () { try { return sessionStorage.getItem('sera') === '1'; } catch (e) { return false; } },
    scrivi: function (si) { try { sessionStorage.setItem('sera', si ? '1' : '0'); } catch (e) { /* senza memoria si riparte dal giorno */ } },
    // senza dissolvenze, per quando la pagina si apre già di sera
    subito: function (fa) { var h = document.documentElement; h.classList.add('subito'); fa(); requestAnimationFrame(function () { requestAnimationFrame(function () { h.classList.remove('subito'); }); }); }
  };

  // Le ali dell'upupa e della civetta: una catena che si flette, la punta segue la spalla con un po' di ritardo
  function Ali(svg, notte) {
    function mix(a, b, t) { return a + (b - a) * t; }
    var N = 24, ali = [].slice.call(svg.querySelectorAll('.ala')), bande = notte ? [[.3, .42], [.56, .67]] : [[.2, .32], [.42, .54], [.64, .75], [.85, .92]];
    ali.forEach(function (g) { g.innerHTML = ''; for (var i = 0; i <= bande.length + 1; i++) { var p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('fill', !i ? (notte ? '#a98270' : '#2a1a1c') : i > bande.length ? 'none' : notte ? '#e6cfc4' : '#f7fbf9'); if (i && i <= bande.length) p.setAttribute('stroke', 'none'); g.appendChild(p); } });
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

  window.TerzoFilare = { Ali: Ali, cerchio: cerchio, tr: tr, occhio: occhio, Bestia: Bestia, nuvola: nuvola, viso: viso, fusto: fusto, felce: felce, tinge: tinge, notturno: notturno, lumini: lumini, Fila: Fila, sera: sera, scorre: scorre };
})();

// I pulsanti sono di gomma: si schiacciano sotto il dito e, lasciati, rimbalzano
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate || !window.CSS || !CSS.supports('scale', '1 1')) return;
  var QUALI = 'button,.posatoio,nav a,header .nome', giu = null, moto = new WeakMap();
  // la spinta è in pixel, così un pulsante lungo non esce dallo schermo
  function forma(e, q) {
    var x = Math.min(.09, 13 / e.offsetWidth), y = Math.min(.2, 13 / e.offsetHeight);
    return (1 + x * q).toFixed(4) + ' ' + (1 - y * q).toFixed(4);
  }
  function muovi(e, passi, come) { var v = moto.get(e), a = e.animate(passi, come); if (v) v.cancel(); moto.set(e, a); return a; }
  function ora(e) { var s = getComputedStyle(e).scale; return s === 'none' ? '1 1' : s; }
  function schiaccia(e) { muovi(e, [{ scale: ora(e) }, { scale: forma(e, 1) }], { duration: 90, easing: 'ease-out', fill: 'forwards' }); }
  function rimbalza(e) {
    muovi(e, [{ scale: ora(e), easing: 'ease-out' }, { scale: forma(e, 1), offset: .1 }, { scale: forma(e, -.85), offset: .34 }, { scale: forma(e, .45), offset: .56 }, { scale: forma(e, -.2), offset: .77 }, { scale: '1 1' }].map(function (p) { if (!p.easing) p.easing = 'ease-in-out'; return p; }), { duration: 680 });
  }
  function lascia() { if (giu) { var e = giu; giu = null; rimbalza(e); } }
  addEventListener('pointerdown', function (v) { if (v.button) return; lascia(); giu = v.target.closest && v.target.closest(QUALI); if (giu) schiaccia(giu); }, { passive: true });
  addEventListener('pointerup', lascia); addEventListener('pointercancel', lascia); addEventListener('blur', lascia);
  addEventListener('click', function (v) {
    var e = v.target.closest && v.target.closest(QUALI), a, t; if (!e) return;
    if (!v.detail) return rimbalza(e); // da tastiera
    // chi parte da qui (l'upupa) prende le misure sul pulsante fermo
    a = moto.get(e); if (!a || a.playState !== 'running') return;
    t = a.currentTime || 0; a.cancel(); requestAnimationFrame(function () { if (moto.get(e) === a && a.playState === 'idle') { a.play(); a.currentTime = t; } });
  }, true);
})();

// Dietro al menu una striscia prende il colore della sezione che ci passa sotto: le scritte restano leggibili senza un riquadro
(function () {
  var d = document.createElement('div'), sezioni = [].slice.call(document.querySelector('main').children), fino = 0, gira = false;
  d.className = 'sfondo-menu'; d.setAttribute('aria-hidden', 'true'); document.querySelector('header').after(d);
  // il filare cambia colore con le stagioni; la veduta d'apertura è libera finché è ferma, poi scorre sotto al menu
  function tinta(e, r) {
    var fila = e.querySelector('.fila'), c = getComputedStyle(fila || e).backgroundColor, buio, o;
    if (fila) { // finché si cammina niente passa sotto al menu; quando la sezione sale, il cielo con il suo buio sopra
      if (r.bottom >= innerHeight - 1) return 'transparent';
      buio = fila.querySelector('.buio'); if (!buio) return c; o = +getComputedStyle(buio).opacity; buio = getComputedStyle(buio).backgroundColor.match(/[\d.]+/g);
      return 'rgb(' + c.match(/[\d.]+/g).slice(0, 3).map(function (n, i) { return Math.round(n * (1 - o) + o * buio[i]); }).join() + ')';
    }
    return e.id !== 'inizio' ? c : r.bottom < innerHeight - 1 ? getComputedStyle(document.body).backgroundColor : 'transparent';
  }
  function dipingi() {
    var H = d.offsetHeight, fasce = [];
    sezioni.forEach(function (e) { var r = e.getBoundingClientRect(); if (r.bottom <= 0 || r.top >= H) return; var c = tinta(e, r); fasce.push(c + ' ' + Math.max(0, r.top) + 'px', c + ' ' + Math.min(H, r.bottom) + 'px'); });
    d.style.backgroundImage = fasce.length ? 'linear-gradient(' + fasce.join(',') + ')' : 'none';
  }
  function insieme(ms) { fino = Math.max(fino, performance.now() + ms); if (!gira) { gira = true; requestAnimationFrame(ancora); } }
  function ancora() { dipingi(); if (performance.now() < fino) requestAnimationFrame(ancora); else gira = false; }
  addEventListener('scroll', function () { dipingi(); insieme(700); }, { passive: true }); addEventListener('resize', dipingi); addEventListener('load', dipingi);
  addEventListener('click', function () { insieme(2200); }); // sera e stili sfumano da un colore all'altro
  dipingi();
})();

// Da una pagina all'altra senza strappi: un velo copre il cambio, e chi parte da "Parliamone" segue l'upupa.
// Dall'altra parte il velo si alza in filari.js
(function () {
  var html = document.documentElement, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, velo = null, chi = null, ferma = null;
  function pulisci() { [velo, chi].forEach(function (e) { if (e) e.remove(); }); velo = chi = null; if (ferma) ferma.style.visibility = ''; }
  addEventListener('pageshow', function (e) { if (e.persisted) pulisci(); });
  addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*=".html#"]'); if (!a || calmo || velo || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.pathname === location.pathname) return;
    e.preventDefault(); var sera = html.classList.contains('buia'), vola = a.classList.contains('posatoio'), DURA = vola ? 1250 : 420, t0 = 0, prima = 0, fase = 1.4, da, batti, base, W = innerWidth, H = innerHeight;
    velo = document.createElement('div'); velo.className = 'velo'; document.body.appendChild(velo);
    if (vola) {
      ferma = a.querySelector(sera ? '.civetta' : '.upupa:not(.civetta)'); da = ferma.getBoundingClientRect(); chi = document.createElement('div'); chi.className = 'viaggio in-volo';
      chi.innerHTML = ferma.outerHTML.replace(/(id="|url\(#)([alv]+)\d/g, '$1$29'); document.body.appendChild(chi); batti = window.TerzoFilare.Ali(chi.querySelector('svg'), sera); base = chi.getBoundingClientRect().width || da.width; ferma.style.visibility = 'hidden';
    }
    function passo(ora) {
      if (!velo) return; if (!t0) t0 = prima = ora; var dt = Math.min(.04, (ora - prima) / 1000), t = Math.min(1, (ora - t0) / DURA), z = t * t * (1.6 - .6 * t), v = vola ? Math.max(0, (t - .4) / .6) : t; prima = ora;
      velo.style.opacity = v * v * (3 - 2 * v);
      if (vola) {
        var n = 1 - z, x = da.left + (W + da.width * .3 - da.left) * z, y = n * n * da.top + 2 * n * z * (da.top - H * .02) + z * z * Math.min(da.top - H * .25, H * .3), s = da.width / base * (1 + .25 * z), m = base * s, k = Math.min(1, t / .1);
        fase += dt * 6.283 * (sera ? 3.4 : 6.4); batti(fase + .3 * Math.sin(fase), sera ? .85 : .95, .14, .62 + .38 * k);
        chi.style.transform = 'translate(' + x + 'px,' + y + 'px) translate(' + m * .5 + 'px,' + m * .45 + 'px) rotate(' + (sera ? 0 : -14 * k) + 'deg) translate(' + -m * .5 + 'px,' + -m * .45 + 'px) scale(' + s + ')';
      }
      if (t < 1) return requestAnimationFrame(passo); location.href = a.href; setTimeout(pulisci, 4000); // se la pagina nuova non arriva, questa torna com'era
    }
    requestAnimationFrame(passo);
  });
})();
