(function () {
  var radice = document.documentElement, ore = [].slice.call(document.querySelectorAll('.ora'));
  var testi = ore.map(function (o) { return o.querySelector('.testo'); });
  var figure = ore.map(function (o) { return o.querySelector('figure'); });
  var stanze = document.querySelector('.stanze'), finestra = document.querySelector('.finestra');
  var tema = document.querySelector('meta[name=theme-color]');
  var largo = matchMedia('(min-width:60rem)'), inizio = [], attesa = false;

  // Il giorno. t è la sezione: 0 mattina, 1 chi siamo, 2 giro, 3 giardino, 4 tramonto, 5 camere, 6 prenota.
  // parete e luce sono colori; a = intensità; x,y = centro (in % della parete); k = inclinazione; l,h = quanto si allunga
  var giorno = [
    { t: 0,   parete: '#c9d5d2', luce: '#f6faf8', a: .85, x: 30, y: 56, k: -24, l: 1,    h: .95 },
    { t: 1,   parete: '#d6dfdd', luce: '#fafcfb', a: .95, x: 40, y: 57, k: -15, l: .96,  h: .82 },
    { t: 2,   parete: '#e3e9e8', luce: '#ffffff', a: 1,   x: 50, y: 58, k: -6,  l: .92,  h: .7 },
    { t: 3,   parete: '#cbd6b4', luce: '#edf3d9', a: .9,  x: 62, y: 57, k: 16,  l: 1.05, h: .85 },
    { t: 3.5, parete: '#dcb6a9', luce: '#fbdfd3', a: .92, x: 68, y: 55, k: 28,  l: 1.2,  h: .95 },
    { t: 4,   parete: '#dd9384', luce: '#ffc3ad', a: .95, x: 74, y: 52, k: 38,  l: 1.35, h: 1.1 },
    { t: 4.4, parete: '#5f6672', luce: '#e0998f', a: .35, x: 88, y: 46, k: 48,  l: 1.6,  h: 1.2 },
    { t: 4.7, parete: '#33435a', luce: '#33435a', a: 0,   x: 98, y: 42, k: 52,  l: 1.7,  h: 1.2 },
    { t: 5,   parete: '#141d2e', luce: '#8fa9d0', a: 0,   x: 30, y: 50, k: -30, l: 1.1,  h: 1 },
    { t: 6,   parete: '#0e1524', luce: '#8fa9d0', a: .16, x: 46, y: 48, k: -18, l: 1.1,  h: 1 }
  ];

  function tra(v) { return Math.max(0, Math.min(1, v)); }
  function dolce(v) { v = tra(v); return v * v * (3 - 2 * v); }
  function misura() {
    inizio = ore.map(function (o) { return o.getBoundingClientRect().top + scrollY; });
    aggiorna();
  }

  function aggiorna() {
    attesa = false;
    var h = innerHeight, y = scrollY, pc = largo.matches, t = 0;
    for (var i = 1; i < ore.length; i++) {
      var p = dolce((y - (inizio[i] - h * (pc ? 1 : .55))) / (h * (pc ? 1 : .6)));
      t += p;
      figure[i].style.setProperty('--f', dolce((p - .15) / .7));
    }
    var n = 1; while (n < giorno.length - 1 && giorno[n].t < t) n++;
    var A = giorno[n - 1], B = giorno[n], q = tra((t - A.t) / (B.t - A.t));
    function v(c) { return A[c] + (B[c] - A[c]) * q; }
    function col(c) { return 'color-mix(in oklab,' + A[c] + ',' + B[c] + ' ' + (q * 100).toFixed(1) + '%)'; }
    radice.style.setProperty('--bg', col('parete'));
    radice.style.setProperty('--ink', t > 4.22 ? '#eef0f6' : '#16211d');
    radice.style.colorScheme = t > 4.22 ? 'dark' : 'light';
    tema.content = giorno[q < .5 ? n - 1 : n].parete;
    var L = finestra.parentNode;
    finestra.style.setProperty('--sole', col('luce'));
    finestra.style.opacity = v('a');
    finestra.style.transform = 'translate(' + (L.clientWidth * v('x') / 100 - finestra.offsetWidth / 2) + 'px,' + (L.clientHeight * v('y') / 100 - finestra.offsetHeight / 2) + 'px) skewX(' + v('k') + 'deg) scale(' + v('l') + ',' + v('h') + ')';

    // si entra nelle camere al buio; la luce si accende quando si arriva
    var arrivo = inizio[5] - h * (pc ? .12 : .1);
    if (y < inizio[5] - h * .95) stanze.classList.add('spenta'); else if (y > arrivo) stanze.classList.remove('spenta');

    testi.forEach(function (x, i) {
      var o = 1;
      if (pc) {
        var entra = i ? 1 - (inizio[i] - y) / (h * .22) : 1;
        var esce = i < ore.length - 1 ? (inizio[i + 1] - h * .78 - y) / (h * .2) : 1;
        o = tra(Math.min(entra, esce));
      }
      x.style.setProperty('--o', o);
      x.classList.toggle('via', o === 0);
    });
  }
  stanze.classList.add('spenta');
  if (scrollY > 10 || location.hash || !largo.matches) radice.classList.remove('apre');
  figure[0].addEventListener('animationend', function (e) { if (e.target === figure[0]) radice.classList.remove('apre'); });
  addEventListener('scroll', function () { if (!attesa) { attesa = true; requestAnimationFrame(aggiorna); } }, { passive: true });
  addEventListener('resize', misura); addEventListener('load', misura); misura();

  // camere: scegliendo un nome la foto sfuma in quella nuova
  var foto = document.querySelectorAll('.stanze img'), tasti = document.querySelectorAll('.elenco button');
  function scegli(n) {
    stanze.classList.remove('spenta');
    if (foto[n].classList.contains('su')) return;
    foto.forEach(function (f) { f.classList.toggle('prima', f.classList.contains('su')); f.classList.remove('su'); });
    // la foto nuova parte da trasparente, sopra a quella di prima
    foto[n].classList.remove('prima'); foto[n].style.transition = 'none'; foto[n].style.opacity = 0;
    foto[n].getBoundingClientRect(); foto[n].style.transition = foto[n].style.opacity = ''; foto[n].classList.add('su');
    tasti.forEach(function (t, i) { t.setAttribute('aria-pressed', i === n); });
    document.querySelector('select[name=camera]').selectedIndex = n;
  }
  tasti.forEach(function (t, n) {
    t.addEventListener('click', function () { scegli(n); });
    t.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') scegli(n); });
  });

  document.querySelector('form').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, g = function (d) { return d.split('-').reverse().join('/'); };
    if (f.partenza.value <= f.arrivo.value) { f.partenza.setCustomValidity('La partenza deve essere dopo l\'arrivo'); f.partenza.reportValidity(); return; }
var testo = 'Buongiorno, è libera la camera ' + f.camera.value + ' dal ' + g(f.arrivo.value) + ' al ' + g(f.partenza.value) + '?';
    var esito = document.querySelector('.esito'), link = document.createElement('a');
    link.href = 'https://wa.me/390000000000?text=' + encodeURIComponent(testo);
    link.target = '_blank'; link.rel = 'noopener'; link.textContent = 'Apri WhatsApp';
    esito.textContent = '«' + testo + '» '; esito.appendChild(link);
  });
  document.querySelector('form').addEventListener('input', function (e) { e.currentTarget.partenza.setCustomValidity(''); });
})();
