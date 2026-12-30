/* Matita: prende curve pulite e le ripassa a mano, due volte, con un po' di tremolio. */
(function () {
  var NS = 'http://www.w3.org/2000/svg', prova = document.createElementNS(NS, 'path'), seme = 1;
  function trema(s, k) { return Math.sin(s * .11 + k) * .55 + Math.sin(s * .27 + k * 2.3) * .3 + Math.sin(s * .71 + k * 4.1) * .15; }

  // un segno: d è una curva, f quanto trema, w lo spessore, o l'opacità
  function segno(svg, d, w, o, f) {
    d.split(/(?=M)/).forEach(function (pezzo) {
      if (!pezzo.trim()) return;
      prova.setAttribute('d', pezzo);
      var L = prova.getTotalLength(); if (!L) return;
      for (var giro = 0; giro < 2; giro++) {
        var k = ++seme * 1.7, n = Math.max(2, Math.ceil(L / 3.5)), out = '';
        for (var i = 0; i <= n; i++) {
          var s = L * i / n, p = prova.getPointAtLength(s);
          out += (i ? 'L' : 'M') + (p.x + trema(s, k) * f).toFixed(1) + ' ' + (p.y + trema(s, k + 9) * f).toFixed(1);
        }
        var e = document.createElementNS(NS, 'path');
        e.setAttribute('d', out); e.setAttribute('stroke-width', giro ? w * .6 : w); e.setAttribute('opacity', giro ? o * .5 : o);
        svg.appendChild(e);
      }
    });
  }

  // foglia: base x,y, lunghezza, larghezza, angolo in gradi (0 = verso l'alto)
  function giraP(x, y, a) { var r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return function (u, v) { return (x + u * c + v * s).toFixed(1) + ' ' + (y + u * s - v * c).toFixed(1); }; }
  function foglia(x, y, l, w, a, nervo) {
    var g = giraP(x, y, a);
    return 'M' + g(0, 0) + 'C' + g(-w, l * .25) + ' ' + g(-w * .8, l * .75) + ' ' + g(0, l) + 'C' + g(w * .8, l * .75) + ' ' + g(w, l * .25) + ' ' + g(0, 0) + (nervo ? 'M' + g(0, 0) + 'L' + g(0, l * .8) : '');
  }
  function cerchio(x, y, r) { return 'M' + (x - r) + ' ' + y + 'a' + r + ' ' + r + ' 0 1 1 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 1 ' + -2 * r + ' 0'; }
  function raggi(x, y, r1, r2, n, da, a) { for (var d = '', i = 0; i < n; i++) { var g = giraP(x, y, da + (a - da) * i / (n - 1)); d += 'M' + g(0, r1) + 'L' + g(0, r2 * (i % 2 ? 1 : .86)); } return d; }

  var D = {
    acacia: function (t) {
      t('M22 12C44 22 66 42 84 74', 1.5);
      for (var i = 0; i < 6; i++) { var x = 32 + i * 9.4, y = 17.5 + i * 8.7 + i * i * .35, a = 128 + i * 4; t(foglia(x, y, 21, 7, a - 84, 0) + foglia(x, y, 21, 7, a + 84, 0), 1.1); }
      t(foglia(84, 74, 22, 7, 152, 1), 1.1);
      t('M33 19C28 40 28 66 33 100', 1);
      for (i = 0; i < 8; i++) t(cerchio(30 + (i % 2 ? 7 : -7) - i * .1, 48 + i * 6.6, 4.4 - i * .3), .9, .9);
    },
    tiglio: function (t) {
      t('M62 8C60 18 58 26 56 34', 1.5);
      t('M56 34C40 24 16 34 16 58C16 78 34 92 50 104C62 92 88 80 88 56C88 38 72 26 56 34', 1.4);
      t('M56 34C54 58 52 80 50 101M54 52C44 52 34 48 26 44M54 54C64 52 72 48 80 44M53 68C42 70 32 66 22 62M53 70C64 68 74 66 84 60M52 82C44 84 38 82 32 80M52 83C60 82 66 80 72 78', .9, .7);
      t('M62 14C76 14 92 24 100 44C88 40 74 30 62 14M78 26C90 40 98 56 98 70M98 66L90 82M98 68L99 88M98 66L108 80', 1.1);
      t(cerchio(89, 86, 4) + cerchio(99, 92, 4) + cerchio(110, 83, 4), 1.1);
    },
    tarassaco: function (t) {
      t('M60 112C64 88 60 66 62 44', 1.5);
      t(raggi(62, 36, 5, 25, 25, -112, 112), 1, .95); t(raggi(62, 36, 3, 14, 13, -90, 90), .9, .7);
      t('M50 40C54 48 70 48 74 40M54 45L51 52M62 47L62 54M70 45L74 52', 1.1);
      t('M60 112C48 106 44 100 34 98L38 92C28 92 24 86 16 86L22 80C14 78 12 72 8 64C20 66 30 72 34 78L40 76C44 84 50 92 60 112M60 112C46 92 30 78 12 67', 1.1);
    },
    millefiori: function (t) {
      t('M58 114C54 88 44 66 34 46M60 114C62 84 64 56 66 34M62 114C70 94 82 80 92 68', 1.3);
      for (var i = 0; i < 9; i++) t(foglia(66, 26, 17, 4.2, i * 40, 0), 1);
      t(cerchio(66, 26, 4), 1.1);
      for (i = 0; i < 5; i++) t(foglia(32, 38, 14, 7, i * 72 + 10, 0), 1);
      t(cerchio(32, 38, 2.5), 1);
      t('M92 68C82 64 80 52 86 44L91 52L96 43L101 52L108 47C110 58 104 68 92 68', 1.2);
      t(foglia(56, 96, 26, 5, -58, 1) + foglia(63, 92, 24, 5, 40, 1), 1);
    },
    castagno: function (t) {
      var b = 'M14 14', c = 'M14 14', v = 'M10 8L86 82', i, k, x, y, w;
      for (i = 1; i <= 9; i++) { k = i / 9; x = 14 + 74 * k; y = 14 + 70 * k; w = 17 * Math.sin(Math.PI * Math.pow(k, .85)) + 1; b += 'Q' + (x - 3 + w * .75).toFixed(1) + ' ' + (y - 6 - w * .75).toFixed(1) + ' ' + (x + w * .7).toFixed(1) + ' ' + (y - w * .7).toFixed(1) + (i < 9 ? 'l-3 1' : ''); c += 'Q' + (x - 6 - w * .75).toFixed(1) + ' ' + (y - 3 + w * .75).toFixed(1) + ' ' + (x - w * .7).toFixed(1) + ' ' + (y + w * .7).toFixed(1) + (i < 9 ? 'l1 -3' : ''); if (i < 9) v += 'M' + (x - 6) + ' ' + (y - 6) + 'l' + (w * .75).toFixed(1) + ' ' + (-w * .45).toFixed(1) + 'M' + (x - 6) + ' ' + (y - 6) + 'l' + (-w * .45).toFixed(1) + ' ' + (w * .75).toFixed(1); }
      t(b + c, 1.3); t(v, .9, .75);
      t(cerchio(36, 92, 13), 1.2); t(raggi(36, 92, 12, 23, 30, 0, 348), .9, .95); t('M27 88C32 94 40 94 46 88', 1);
    },
    tavola: function (t) {
      t('M6 128C70 124 170 124 234 128M22 128C22 144 20 156 18 168M218 128C218 144 220 156 222 168', 1.5);
      t('M62 120C62 112 138 112 138 120C138 126 62 126 62 120M78 118C82 114 118 114 122 118', 1.3);
      t('M50 104C49 112 50 118 50 124M46 104L46 111C48 113 52 113 54 111L54 104M148 104C152 108 152 114 149 116L149 124', 1.1);
      t('M168 74C166 92 172 100 180 100C188 100 194 92 192 74M168 74C174 71 186 71 192 74M180 100L180 122M171 123C176 120 184 120 189 123M168 85C176 88 184 82 192 85', 1.3);
      t('M206 122L206 66C206 56 212 54 212 44L212 26L221 26L221 44C221 54 228 56 228 66L228 122M211 32L222 32M206 78L228 78M206 104L228 104', 1.4);
    },
    camino: function (t) {
      t('M34 54L206 54L206 42L34 42L34 54M46 54L46 158M194 54L194 158M20 158L220 158', 1.6);
      t('M74 158L74 104C74 82 166 82 166 104L166 158', 1.5); t('M58 54L58 158M182 54L182 158', .9, .5);
      t('M92 152L150 140M94 140L152 153M100 154C110 150 118 150 126 154', 1.4);
      t('M122 140C104 132 108 116 118 106C118 116 126 116 126 104C138 114 142 132 122 140M121 136C114 130 118 124 122 120C128 126 128 132 121 136', 1.2);
      t('M60 42L60 26L76 26L76 42M150 42C146 34 150 28 156 28C162 28 166 34 162 42M156 28L154 14M156 28L162 16', 1.1);
    },
    finestra: function (t) {
      t('M58 8L182 8L182 138L58 138L58 8M66 16L174 16L174 130L66 130L66 16M120 16L120 130', 1.5);
      t('M50 138L190 138L190 146L50 146L50 138', 1.4);
      t('M66 86C84 70 100 70 120 82M120 78C140 58 160 62 174 74M66 104C90 90 104 94 120 100M120 98C140 90 160 92 174 100', 1.2);
      t('M72 128L84 101M84 128L92 99M97 128L101 98M110 128L111 99M128 128L128 99M141 128L138 97M154 128L148 95M167 128L158 95', .9, .7);
    },
    letti: function (t) {
      t('M52 16L52 160M188 16L188 160M52 56L188 56M52 66L188 66M52 126L188 126M52 136L188 136', 1.5);
      t('M56 56C56 44 62 42 74 42C86 42 90 46 90 56M90 50C124 44 156 46 188 50M56 126C56 114 62 112 74 112C86 112 90 116 90 126M90 120C124 114 156 116 188 120', 1.3);
      t('M150 66L144 160M170 66L170 160M149 84L170 84M148 102L170 102M146 146L170 146', 1.2);
    },
    arnie: function (t) {
      [[20, 0], [92, 5], [164, -2]].forEach(function (a) {
        var x = a[0], y = a[1]; t('M' + x + ' ' + (66 + y) + 'l58 0l0 -9l-58 0l0 9M' + (x + 4) + ' ' + (66 + y) + 'l0 64l50 0l0 -64M' + (x + 4) + ' ' + (96 + y) + 'l50 0M' + (x + 9) + ' ' + (130 + y) + 'l0 18M' + (x + 49) + ' ' + (130 + y) + 'l0 18', 1.4);
        t('M' + (x + 18) + ' ' + (122 + y) + 'l22 0M' + (x + 22) + ' ' + (80 + y) + 'l14 0', 1.6);
      });
      t('M4 150C80 144 170 152 236 146M12 150l3 -9M84 149l-2 -10M154 149l3 -11M232 147l-3 -10', 1.1, .8);
      [[70, 30, 20], [128, 18, -30], [178, 36, 60]].forEach(function (p) { t(foglia(p[0], p[1], 8, 3, p[2], 0) + foglia(p[0], p[1], 7, 3, p[2] - 100, 0) + foglia(p[0], p[1], 7, 3, p[2] - 60, 0), 1.1); });
    },
    colline: function (t) {
      t('M0 74C34 44 70 42 104 62C138 36 186 34 240 60M0 104C50 76 104 78 150 100C182 82 214 82 240 90', 1.4);
      t('M0 146C60 112 150 108 240 138', 1.5);
      for (var i = 0; i < 11; i++) { var x = 14 + i * 21.5, k = (x - 120) / 120; t('M' + x + ' ' + (122 + k * k * 14 - k * 3) + 'Q' + (x + k * 10) + ' 146 ' + (x + k * 34) + ' 170', 1.1, .85); }
      for (i = 0; i < 9; i++) { x = 14 + i * 14; t('M' + x + ' ' + (92 - Math.sin(i / 8 * 3) * 9) + 'l' + (i - 4) * 1.4 + ' 16', .8, .6); }
      t('M172 41L172 26L182 26L182 40M170 27L177 19L184 27M182 32L196 32L196 43', 1.2);
    },
    festa: function (t) {
      t('M14 112L226 112L236 122L4 122L14 112M18 122L18 158M222 122L222 158M70 122L70 156M170 122L170 156', 1.4);
      [40, 82, 124, 166, 206].forEach(function (x) { t('M' + (x - 9) + ' 109C' + (x - 7) + ' 105 ' + (x + 7) + ' 105 ' + (x + 9) + ' 109', 1.1); t('M' + (x + 13) + ' 94l0 8c0 3 6 3 6 0l0 -8M' + (x + 16) + ' 104l0 7', 1); });
      t('M4 22C50 54 78 54 116 26C156 56 194 54 236 20', 1.2);
      [[28, 37], [52, 46], [78, 46], [100, 36], [136, 38], [160, 47], [186, 46], [214, 34]].forEach(function (p) { t('M' + p[0] + ' ' + p[1] + 'l0 5' + cerchio(p[0], p[1] + 10, 4.6), 1.1); });
    }
  };

  window.Matita = { segno: segno };
  document.querySelectorAll('svg[data-disegno]').forEach(function (s) {
    var f = s.viewBox.baseVal.width > 200 ? 1.1 : .8;
    D[s.dataset.disegno](function (d, w, o) { segno(s, d, w, o || 1, f); });
  });
})();
