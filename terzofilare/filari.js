/* I filari a matita. Ogni disegno è un elenco di segni ordinati per momento (da 0 a 1):
   scorrendo si aggiungono quelli nuovi, e ciò che è già disegnato resta sul foglio. */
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
        s: o.spessore || 1.1, a: o.forza || .8, piena: o.piena, uva: o.uva, chiusa: o.chiusa });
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

  // foglia di vite: cinque lobi, bordo dentellato, nervature
  var LOBI = [[0, .12], [.35, .62], [.7, .82], [1.02, .5], [1.45, .98], [1.95, .56], [2.45, .95], [2.85, .7], [3.14, 1.1]];
  function foglia(f, x, y, g, giro, t) {
    var bordo = [], i, c = Math.cos(giro), s = Math.sin(giro), stretta = f.tra(.72, 1);
    function pt(a, d) { var u = Math.sin(a) * d * g * stretta, v = -Math.cos(a) * d * g; return [x + u * c - v * s, y + u * s + v * c]; }
    LOBI.forEach(function (l, k) { bordo.push(pt(l[0], l[1])); var n = LOBI[k + 1]; if (n && g > 7) bordo.push(pt((l[0] + n[0]) / 2, (l[1] + n[1]) / 2 * f.tra(.9, 1.06))); });
    for (i = LOBI.length - 2; i > 0; i--) { bordo.push(pt(-LOBI[i][0], LOBI[i][1])); if (g > 7) bordo.push(pt(-(LOBI[i][0] + LOBI[i - 1][0]) / 2, (LOBI[i][1] + LOBI[i - 1][1]) / 2 * f.tra(.9, 1.06))); }
    f.linea(bordo, t, { mano: g * .035, piena: true, chiusa: true, spessore: 1.05, forza: .85 });
    [-2.45, -1.45, 0, 1.45, 2.45].forEach(function (a) { f.linea([pt(0, .1), a ? pt(a, .7) : pt(3.14, .85)], t + .004, { mano: .3, spessore: .7, forza: .5 }); });
    if (f.r() < .4) for (i = 0; i < 5; i++) f.linea([pt(.6 + i * .42, .28), pt(.7 + i * .42, .62)], t + .006, { mano: .4, spessore: .7, forza: .38 });
  }

  function grappolo(f, x, y, g, t) {
    f.linea([[x, y - g * 1.6], [x + g * .2, y]], t, { spessore: 1.1 });
    [3, 4, 4, 3, 2, 1].forEach(function (n, riga) {
      for (var i = 0; i < n; i++) {
        var cx = x + (i - (n - 1) / 2) * g * 1.55 + f.tra(-.2, .2) * g, cy = y + riga * g * 1.4 + f.tra(-.2, .2) * g, giro = [], k;
        for (k = 0; k < 9; k++) giro.push([cx + Math.cos(k * .698) * g, cy + Math.sin(k * .698) * g]);
        f.linea(giro, t + riga * .004, { mano: g * .06, piena: true, chiusa: true, uva: true, spessore: 1.1, forza: .95 });
        for (k = 0; k < 4; k++) f.linea([[cx - g * .5 + k * g * .3, cy + g * .7], [cx + g * .05 + k * g * .22, cy - g * .15]], t + riga * .004 + .002, { mano: .3, uva: true, spessore: 1, forza: .6 });
      }
    });
  }

  function palo(f, x, base, alto, largo, t) {
    var p = f.tra(-.02, .02) * alto, cima = base - alto;
    f.linea([[x - largo, base], [x - largo + p, cima], [x + p, cima - largo * .5], [x + largo + p, cima], [x + largo, base]], t, { piena: true, spessore: 1.3, forza: .9 });
    for (var i = 0; i < 5; i++) { var q = x - largo * .6 + i * largo * .32, y = base - f.tra(.05, .5) * alto; f.linea([[q, y], [q + p * .5, y - f.tra(.15, .4) * alto]], t + .004, { mano: .3, spessore: .7, forza: .45 }); }
    for (i = 0; i < 7; i++) { var yy = cima + alto * (.04 + i * .035); f.linea([[x + p, yy + 3], [x + largo + p - 1, yy]], t + .005, { mano: .3, spessore: .7, forza: .45 }); }
  }

  // un filare visto di fianco: u è l'altezza dei pali
  function filare(tipo) {
    return function (f) {
      var w = f.w, base = f.h * .9, u = f.h * .74, quando = function (x) { return Math.max(0, x / w) * .86; };
      var terra = function (x) { return base + Math.sin(x / w * 5 + 1) * u * .025; };
      var fili = [.42, .64, .86], passo = u * 2.5, primo = u * .55, x, i;
      f.lungo(-5, w + 5, terra, quando, { spessore: 1.2, forza: .75 });
      for (x = 4; x < w; x += f.tra(5, 26)) f.linea([[x, terra(x)], [x + f.tra(-3, 4), terra(x) - f.tra(3, 9)]], quando(x), { mano: .5, spessore: .8, forza: .5 });
      for (x = 0; x < w; x += f.tra(18, 60)) f.linea([[x, terra(x) + f.tra(5, 14)], [x + f.tra(8, 26), terra(x) + f.tra(5, 14)]], quando(x), { spessore: .8, forza: .35 });
      fili.forEach(function (q) {
        f.lungo(-5, w + 5, function (x) { var k = (((x - primo) % passo) + passo) % passo / passo; return terra(x) - u * q + Math.sin(k * Math.PI) * u * .012; }, quando, { spessore: .9, forza: .7 });
      });

      if (tipo !== 'vuoto') for (x = primo - passo + u * .5; x < w + u; x += passo / 3) {
        var y0 = terra(x), y1 = y0 - u * .42, t = quando(x), sto = f.tra(-.05, .05) * u;
        // ceppo contorto, poi il tralcio piegato sul primo filo
        f.linea([[x - u * .03, y0], [x - u * .012 + sto, y0 - u * .15], [x - u * .035, y0 - u * .28], [x - u * .02, y1]], t, { spessore: 1.4, forza: .9 });
        f.linea([[x + u * .032, y0], [x + u * .04 + sto, y0 - u * .16], [x + u * .012, y0 - u * .29], [x + u * .026, y1 + u * .02]], t, { spessore: 1.5, forza: .9 });
        for (i = 0; i < 6; i++) f.linea([[x + sto * .5 + f.tra(-.01, .02) * u, y0 - u * (.04 + i * .06)], [x + f.tra(-.01, .02) * u, y0 - u * (.1 + i * .06)]], t + .003, { spessore: .8, forza: .5 });
        var lungo = u * .66;
        f.linea([[x, y1 + u * .02], [x + u * .1, y1 - u * .05], [x + u * .22, y1 - u * .015], [x + lungo, y1]], t + .006, { spessore: 1.8, forza: .85 });
        var getti = 5;
        for (i = 0; i < getti; i++) {
          var gx = x + u * .07 + i * (lungo - u * .07) / (getti - 1), alto = u * (tipo === 'estate' ? f.tra(.44, .6) : f.tra(.12, .3)), dx = f.tra(-.07, .07) * u, tg = quando(gx) + .02;
          f.linea([[gx, y1], [gx + dx * .3, y1 - alto * .4], [gx + dx, y1 - alto]], tg, { spessore: 1.1, forza: .8 });
          var n = tipo === 'estate' ? 4 : 2;
          for (var k = 0; k <= n; k++) {
            var q = (k + .6) / (n + .6), g = u * (tipo === 'estate' ? f.tra(.06, .092) : f.tra(.03, .05)) * (k === n ? .7 : 1), lato = k % 2 ? 1 : -1;
            foglia(f, gx + dx * q + lato * g * .7, y1 - alto * q, g, -lato * f.tra(.5, 1.5) , tg + .01 + k * .006);
          }
          if (tipo === 'estate' && i % 2) grappolo(f, gx + f.tra(-.02, .02) * u, y1 + u * f.tra(.05, .1), u * f.tra(.018, .022), tg + .05);
        }
      }
      for (x = primo; x < w + 20; x += passo) palo(f, x, terra(x) + 2, u, Math.max(3, u * .028), quando(x) + .002);

      if (tipo === 'vuoto') { // una sola barbatella, appena piantata accanto alla sua canna
        var bx = w < 600 ? primo + passo * .5 : Math.min(w * .62, primo + passo * 2.5), by = terra(bx), tb = .9;
        f.linea([[bx + u * .05, by], [bx + u * .055, by - u * .5]], tb, { spessore: 1.2, forza: .7 });
        f.linea([[bx, by], [bx + u * .015, by - u * .1], [bx + u * .035, by - u * .2], [bx + u * .03, by - u * .32]], tb + .02, { spessore: 1.9, forza: .95 });
        foglia(f, bx - u * .02, by - u * .23, u * .062, 1.2, tb + .05); foglia(f, bx + u * .09, by - u * .3, u * .055, -1.1, tb + .07); foglia(f, bx + u * .02, by - u * .38, u * .045, 2.9, tb + .09);
        for (i = 0; i < 9; i++) f.linea([[bx + u * f.tra(-.14, .16), by + f.tra(-2, 4)], [bx + u * f.tra(-.1, .14), by - f.tra(1, 6)]], tb + .01, { spessore: .9, forza: .6 });
      }
    };
  }

  // la veduta d'apertura: tre filari che salgono verso la cascina; il più vicino è ancora vuoto
  function collina(f) {
    var w = f.w, h = f.h, vx = w * (w < 600 ? .84 : .8), hy = h * .24, i, x;
    var cresta = function (x) { return hy - Math.exp(-Math.pow((x - vx) / (w * .22 + 60), 2)) * h * .06 + Math.sin(x / w * 6) * h * .012; };
    var lontana = function (x) { return hy - h * .07 - Math.sin(x / w * 3.4 + .5) * h * .06; };
    var quando = function (x) { return Math.max(0, x / w) * .22; };
    f.lungo(-5, w + 5, lontana, quando, { spessore: .8, forza: .4 });
    f.lungo(-5, w + 5, cresta, function (x) { return .06 + quando(x); }, { spessore: 1.1, forza: .75 });
    for (i = 0; i < 34; i++) { x = f.tra(0, w * .7); var yl = lontana(x) + 4; f.linea([[x, yl], [x + 5, yl + f.tra(3, h * .035)]], .1 + quando(x), { spessore: .7, forza: .3 }); }

    // cascina e alberi
    var s = Math.max(15, Math.min(30, h * .062)), cx = vx + s * .8, cy = cresta(cx) + 2;
    f.linea([[cx, cy], [cx, cy - s], [cx + s * 2.5, cy - s], [cx + s * 2.5, cy], [cx, cy]], .3, { piena: true, spessore: 1.2, forza: .9 });
    f.linea([[cx - s * .15, cy - s], [cx + s * .3, cy - s * 1.55], [cx + s * 2.2, cy - s * 1.55], [cx + s * 2.65, cy - s], [cx - s * .15, cy - s]], .32, { piena: true, spessore: 1.2, forza: .9 });
    for (i = 0; i < 9; i++) f.linea([[cx + s * (.35 + i * .21), cy - s * 1.5], [cx + s * (.2 + i * .25), cy - s * 1.04]], .34, { mano: .3, spessore: .7, forza: .45 });
    [.45, 1.15, 1.85].forEach(function (q) { f.linea([[cx + s * q, cy - s * .7], [cx + s * (q + .2), cy - s * .7], [cx + s * (q + .2), cy - s * .38], [cx + s * q, cy - s * .38], [cx + s * q, cy - s * .7]], .35, { mano: .3, spessore: .9, chiusa: true }); });
    [[-.75, 2.1], [3.3, 1.7], [4.1, 1.35]].forEach(function (a) {
      var ax = cx + s * a[0], ay = cresta(ax) + 1, q = s * a[1];
      f.linea([[ax, ay], [ax, ay - q * .5]], .36, { spessore: 1.2 });
      for (var k = 0; k < 26; k++) { var an = f.tra(0, 6.28), d = Math.sqrt(f.r()) * q * .3; f.linea([[ax + Math.cos(an) * d, ay - q * .68 + Math.sin(an) * d * 1.15], [ax + Math.cos(an) * d + s * .13, ay - q * .68 + Math.sin(an) * d * 1.15 - s * .16]], .37, { mano: .8, spessore: .9, forza: .65 }); }
    });

    var fuga = cresta(vx) - h * .036; // i filari spuntano proprio dalla cresta
    // prospettiva: s è la scala alla distanza data; ogni filare corre verso (vx, fuga)
    [[9, 'foglie', .36], [4.2, 'foglie', .5], [1.8, 'vuoto', .72]].forEach(function (riga, n) {
      var X = riga[0], occhio = 4, alto = 1.85, max = Math.min((vx + 90) / X, (h + 120) / (occhio - alto)), min = h * .009;
      function pt(sc, q) { return [vx - X * sc, fuga + (occhio - q) * sc]; }
      function tempo(sc) { return riga[2] + .24 * Math.log(sc / min) / Math.log(max / min); }
      // terra e fili
      [0, .75, 1.2, 1.65].forEach(function (q, k) {
        if (k && riga[1] === 'foglie' && k < 3) return;
        for (var sc = min; sc < max; sc *= 1.09) f.linea([pt(sc, q), pt(sc * 1.09, q)], tempo(sc), { mano: Math.min(.6, sc * .03), spessore: k ? .9 : 1.1, forza: k ? .65 : .7 });
      });
      var lista = [], z;
      for (z = 1 / max; z < 1 / min; z += .0052) lista.push(1 / z);
      lista.reverse().forEach(function (sc, k) {
        var t = tempo(sc), a = pt(sc, 0), b = pt(sc, alto);
        if (sc < min * 1.4) return;
        if (riga[1] === 'foglie') {
          f.linea([a, [a[0] + sc * .06, (a[1] * 2 + pt(sc, .7)[1]) / 3], pt(sc, .75)], t, { mano: sc * .03, spessore: Math.min(2, .7 + sc * .015), forza: .8 });
          if (n === 1 && sc > 30) grappolo(f, pt(sc * 1.03, 0)[0], pt(sc * 1.03, .74)[1], sc * .038, t + .04);
        }
        if (k % (riga[1] === 'foglie' ? 4 : 2) === 0) {
          if (sc > 16) palo(f, a[0], a[1] + 1, a[1] - b[1], Math.max(1.4, sc * .05), t + .012);
          else f.linea([a, b], t + .012, { mano: .3, spessore: 1.2, forza: .85 });
        }
      });
      // chioma: vicino foglie vere, lontano scarabocchi; il passo segue la grandezza della foglia
      if (riga[1] === 'foglie') for (var sf = min * 1.4, g; sf < max; sf += Math.max(.12, g * .62 / X)) {
        g = sf * .17;
        for (var j = 0; j < 3; j++) {
          var p = pt(sf, .72 + j * .36 + f.tra(-.1, .36)), gg = g * f.tra(.75, 1.15), tf = tempo(sf) + .01;
          if (p[0] < -40 || p[1] > h + 40) continue;
          if (sf > 26) foglia(f, p[0], p[1], gg, f.tra(-1.6, 1.6), tf);
          else f.linea([[p[0] - gg, p[1]], [p[0] - gg * .2, p[1] - gg], [p[0] + gg, p[1] - gg * .2], [p[0] + gg * .1, p[1] + gg * .8], [p[0] - gg * .7, p[1] + gg * .3]], tf, { mano: gg * .25, piena: sf > 9, spessore: .8, forza: sf > 9 ? .7 : .4 });
        }
      }
      // erba tra i filari
      for (i = 0; i < 70; i++) { var se = min * Math.pow(max / min, f.tra(.35, 1)), pe = pt(se, 0), ex = pe[0] + f.tra(-.9, 1.1) * se, ey = pe[1] + f.tra(.1, .5) * se; f.linea([[ex, ey], [ex + f.tra(-.05, .08) * se, ey - f.tra(.05, .16) * se]], tempo(se) + .01, { mano: .4, spessore: .8, forza: .42 }); }
    });
  }

  var scene = { collina: [collina, 11], primavera: [filare('primavera'), 23], estate: [filare('estate'), 5], vuoto: [filare('vuoto'), 41] };

  function Disegno(tela) {
    var ctx = tela.getContext('2d'), scena = scene[tela.dataset.disegno], io = this, larga = 0, alta = 0, fatto = 0, segni = [], colori;
    this.tela = tela; this.ora = 0; this.meta = 0; this.apertura = tela.dataset.disegno === 'collina';
    this.misura = function () {
      var w = tela.clientWidth, h = tela.clientHeight; if (!w || (w === larga && h === alta)) return;
      larga = w; alta = h; var d = Math.min(2, devicePixelRatio || 1), stile = getComputedStyle(tela);
      tela.width = w * d; tela.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); ctx.lineCap = ctx.lineJoin = 'round';
      colori = { carta: stile.getPropertyValue('--carta').trim(), matita: grafite(ctx, stile.getPropertyValue('--matita').trim()), uva: grafite(ctx, stile.getPropertyValue('--uva').trim()) };
      var f = Foglio(w, h, scena[1]); scena[0](f);
      segni = f.segni.map(function (s, i) { s.i = i; return s; }).sort(function (a, b) { return a.t - b.t || a.i - b.i; });
      fatto = 0; io.traccia();
    };
    this.traccia = function () {
      for (; fatto < segni.length && (segni[fatto].t <= io.ora || io.ora >= 1); fatto++) {
        var s = segni[fatto], p = s.p, i, n = p.length; ctx.beginPath();
        if (s.chiusa || n < 3) { ctx.moveTo(p[0][0], p[0][1]); for (i = 1; i < n; i++) ctx.lineTo(p[i][0], p[i][1]); if (s.chiusa) ctx.closePath(); }
        else if (s.piena) { ctx.moveTo(p[0][0], p[0][1]); for (i = 1; i < n; i++) ctx.lineTo(p[i][0], p[i][1]); }
        else { ctx.moveTo(p[0][0], p[0][1]); for (i = 1; i < n - 1; i++) { var e = i === n - 2; ctx.quadraticCurveTo(p[i][0], p[i][1], e ? p[n - 1][0] : (p[i][0] + p[i + 1][0]) / 2, e ? p[n - 1][1] : (p[i][1] + p[i + 1][1]) / 2); } }
        if (s.piena) { ctx.globalAlpha = 1; ctx.fillStyle = colori.carta; ctx.fill(); }
        ctx.globalAlpha = s.a; ctx.lineWidth = s.s; ctx.strokeStyle = s.uva ? colori.uva : colori.matita; ctx.stroke();
      }
    };
  }

  var disegni = [].map.call(document.querySelectorAll('canvas[data-disegno]'), function (c) { return new Disegno(c); }), giro = 0, prima = 0;

  function mete() {
    var vh = innerHeight, fine = scrollY + vh >= document.documentElement.scrollHeight - 4;
    disegni.forEach(function (d) {
      var r = d.tela.getBoundingClientRect();
      var m = calmo || d.apertura || fine ? 1 : (vh * .92 - r.top) / (vh * .62);
      d.meta = Math.max(d.meta, Math.min(1, Math.max(0, m)));
    });
    if (!giro) { prima = 0; giro = requestAnimationFrame(passo); }
  }
  function passo(ora) {
    var dt = prima ? Math.min(.05, (ora - prima) / 1000) : .016, ancora = false; prima = ora;
    disegni.forEach(function (d) {
      if (d.ora >= d.meta) return;
      if (calmo) d.ora = d.meta;
      else if (d.apertura) d.ora = Math.min(1, d.ora + dt / 3.2);
      else d.ora = d.meta - d.ora < .004 ? d.meta : d.ora + (d.meta - d.ora) * Math.min(1, dt * 5);
      d.traccia(); if (d.ora < d.meta) ancora = true;
    });
    giro = ancora ? requestAnimationFrame(passo) : 0;
  }

  var attesa;
  addEventListener('scroll', mete, { passive: true });
  addEventListener('resize', function () { clearTimeout(attesa); attesa = setTimeout(function () { disegni.forEach(function (d) { d.misura(); }); mete(); }, 150); });
  disegni.forEach(function (d) { d.misura(); }); mete();
})();
