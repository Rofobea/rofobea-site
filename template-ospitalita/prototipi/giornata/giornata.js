(function () {
  var ore = [].slice.call(document.querySelectorAll('.ora'));
  var cifre = document.querySelectorAll('.orologio span');
  var largo = matchMedia('(min-width:60rem)');
  var minuti = ore.map(function (o) { return +o.dataset.min; });
  var inizio = [], attesa = false, ultimo = '';

  function misura() {
    inizio = ore.map(function (o) { return o.getBoundingClientRect().top + scrollY; });
    aggiorna();
  }
  function dolce(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }

  function aggiorna() {
    attesa = false;
    var h = innerHeight, y = scrollY, m = minuti[0], ora = 0;
    // il tempo corre mentre la foto nuova sale, e si ferma quando è arrivata
    for (var i = 1; i < ore.length; i++) {
      var p = (y - (inizio[i] - h * .95)) / (h * (largo.matches ? .95 : .7));
      if (p > 0) m = minuti[i - 1] + (minuti[i] - minuti[i - 1]) * dolce(p);
      if (p > .5) ora = i;
    }
    m = Math.round(m / 5) * 5 % 1440;
    var t = ('0' + Math.floor(m / 60)).slice(-2) + ('0' + m % 60).slice(-2);
    if (t !== ultimo) { for (var k = 0; k < 4; k++) cifre[k].textContent = t[k]; ultimo = t; }
    if (document.body.dataset.ora !== String(ora)) document.body.dataset.ora = ora;
    // sul computer i testi si danno il cambio nello stesso punto
    ore.forEach(function (o, i) {
      var testo = o.querySelector('.testo'), v = 1;
      if (largo.matches) {
        var entra = i ? 1 - (inizio[i] - y) / (h * .3) : 1;
        var esce = i < ore.length - 1 ? (inizio[i + 1] - h * .7 - y) / (h * .25) : 1;
        v = Math.max(0, Math.min(1, entra, esce));
      }
      testo.style.setProperty('--o', v);
      testo.classList.toggle('via', v === 0);
    });
  }
  addEventListener('scroll', function () { if (!attesa) { attesa = true; requestAnimationFrame(aggiorna); } }, { passive: true });
  addEventListener('resize', misura); addEventListener('load', misura); misura();

  // camere: la foto scelta entra di lato sopra quella di prima
  var foto = document.querySelectorAll('.stanze img'), tasti = document.querySelectorAll('.elenco button');
  function scegli(n) {
    if (foto[n].classList.contains('su')) return;
    foto.forEach(function (f) { f.classList.toggle('prima', f.classList.contains('su')); f.classList.remove('su'); });
    foto[n].classList.remove('prima'); foto[n].getBoundingClientRect(); foto[n].classList.add('su');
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
