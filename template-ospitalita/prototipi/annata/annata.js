(function () {
  var radice = document.documentElement, tema = document.querySelector('meta[name=theme-color]');
  var anno = document.querySelector('.anno'), tempi = [].slice.call(document.querySelectorAll('.tempo'));
  var cantina = document.querySelector('.cantina');
  var pianta = window.Vite(document.querySelector('.vite'));
  // inverno, aprile, giugno, settembre, novembre
  var colori = ['#dce1e2', '#dbe5d3', '#c3d3b4', '#e3c4bc', '#c9cccd'];
  var attesa = false, scena = document.querySelector('.scena'), sfondo, barra;
  // foto già decodificate prima che servano, così non inceppano lo scorrimento
  document.querySelectorAll('.tempo img').forEach(function (i) { if (i.decode) i.decode().catch(function () {}); });
  function tra(v) { return Math.max(0, Math.min(1, v)); }

  var calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  tempi.forEach(function (s) { s.foto = s.querySelector('img'); s.testo = s.querySelector('div'); });
  // da 0 a 1 a cavallo del cambio di stagione: circa uno schermo di foto per uno di scorrimento
  function passo(t, i) { var v = tra((t - i + .3) / .6); return calmo ? Math.round(v) : v * .7 + v * v * (3 - 2 * v) * .3; }
  // i testi hanno lunghezze diverse: la finestra delle foto deve restare uguale per tutte
  function misura() {
    scena.style.removeProperty('--testo');
    scena.style.setProperty('--testo', Math.ceil(Math.max.apply(0, tempi.map(function (s) { return s.testo.offsetHeight; }))) + 'px');
  }

  function aggiorna() {
    attesa = false;
    var r = anno.getBoundingClientRect(), corsa = r.height - innerHeight;
    var t = tra(-r.top / corsa) * 5;               // 0-5: ogni stagione dura 1
    var c = Math.max(0, Math.min(3.999, t - .5)), n = Math.floor(c), q = tra((c - n - .2) / .6);
    var bg = 'color-mix(in oklab,' + colori[n] + ',' + colori[n + 1] + ' ' + (q * 100).toFixed(0) + '%)';
    if (bg !== sfondo) scena.style.background = sfondo = bg;
    tempi.forEach(function (s, i) {
      // la foto sale dal basso insieme al dito; quella di prima le scivola sotto, più lenta
      var entra = i ? passo(t, i) : 1, esce = i < 4 ? passo(t, i + 1) : 0, via = entra === 0 || esce === 1;
      s.classList.toggle('via', via); if (via) return;
      var y = (1 - entra) * 100 - esce * 26 - (calmo ? 0 : 12 * tra((t - i + .3) / 1.6));
      s.foto.style.transform = 'translate3d(0,' + (y / 1.12).toFixed(3) + '%,0)';
      var su = i ? tra((t - i - .04) / .2) : 1, giu = i < 4 ? tra((t - i - .78) / .18) : 0;
      s.testo.style.opacity = su * (1 - giu);
      s.testo.style.transform = calmo ? 'none' : 'translate3d(0,' + ((1 - su) * (1 - su) * 28 - giu * giu * 12).toFixed(1) + 'px,0)';
    });
    pianta.stagione(t);
    var tinta = cantina.getBoundingClientRect().top < 10 ? getComputedStyle(radice).getPropertyValue('--vino') : colori[Math.round(c)];
    if (tinta !== barra) tema.content = barra = tinta;
  }
  addEventListener('scroll', function () { if (!attesa) { attesa = true; requestAnimationFrame(aggiorna); } }, { passive: true });
  addEventListener('resize', function () { misura(); pianta.disegna(); aggiorna(); });
  misura(); aggiorna();
  if (document.fonts) document.fonts.ready.then(function () { misura(); aggiorna(); });

  // scegliendo un vino la pagina ne prende il colore
  var tasti = document.querySelectorAll('.vini button');
  tasti.forEach(function (t) {
    t.addEventListener('click', function () {
      tasti.forEach(function (x) { x.setAttribute('aria-expanded', x === t); });
      radice.dataset.vino = t.dataset.vino;
      radice.style.colorScheme = t.dataset.vino === 'moscato' ? 'light' : 'dark';
      setTimeout(aggiorna, 1300);
    });
  });
  radice.style.colorScheme = 'dark';

  document.querySelector('form').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, n = +f.quanti.value;
    var testo = 'Buongiorno, vorrei prenotare una visita con assaggio il ' + f.giorno.value.split('-').reverse().join('/') + ', ' + (n === 1 ? 'per una persona.' : 'siamo in ' + n + '.');
    var esito = document.querySelector('.esito'), link = document.createElement('a');
    link.href = 'https://wa.me/390000000000?text=' + encodeURIComponent(testo);
    link.target = '_blank'; link.rel = 'noopener'; link.textContent = 'Apri WhatsApp';
    esito.textContent = '«' + testo + '» '; esito.appendChild(link);
  });
})();
