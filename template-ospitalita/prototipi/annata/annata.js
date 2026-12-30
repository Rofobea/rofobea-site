(function () {
  var radice = document.documentElement, tema = document.querySelector('meta[name=theme-color]');
  var stagioni = [].slice.call(document.querySelectorAll('.stagione')).map(function (s) {
    var n = function (k) { return s.dataset[k].split(',').map(Number); };
    return { el: s, h2: s.querySelector('.parola'), span: s.querySelector('.parola span'), da: n('da'), a: n('a') };
  });
  var vendemmia = document.querySelector('.vendemmia'), vino = document.querySelector('.vino'), cantina = document.querySelector('.cantina');
  // colore di ogni stagione fino alla vendemmia; dopo comanda il vino
  var colori = ['#d3d7d7', '#c3d5b0', '#86a968', '#d06a55'];
  var calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var attesa = false, larghezza = 0, y0 = scrollY, onda = 0, spinta = 0, giro = 0;

  function tra(v) { return Math.max(0, Math.min(1, v)); }
  function dolce(v) { v = tra(v); return v * v * (3 - 2 * v); }

  function assi(s, p) {
    s.h2.style.setProperty('--w', (s.da[0] + (s.a[0] - s.da[0]) * p).toFixed(1) + '%');
    s.h2.style.setProperty('--g', Math.round(s.da[1] + (s.a[1] - s.da[1]) * p));
  }
  // ogni parola è grande quanto basta per riempire la riga quando è matura
  function misura() {
    if (innerWidth !== larghezza) {
      larghezza = innerWidth;
      stagioni.forEach(function (s) {
        assi(s, 1);
        s.h2.style.setProperty('--fs', '100px');
        var testo = s.el.querySelector('.testo'), figli = testo.children, sotto = 0;
        for (var i = 0; i < figli.length; i++) sotto = Math.max(sotto, figli[i].offsetTop + figli[i].offsetHeight);
        var posto = s.el.querySelector('figure').offsetTop - sotto - 28;
        s.h2.style.setProperty('--fs', Math.floor(Math.min(s.h2.clientWidth / s.span.offsetWidth * 101, posto / .74)) + 'px');
      });
    }
    aggiorna();
  }

  function aggiorna() {
    attesa = false;
    var h = innerHeight, t = 0;
    stagioni.forEach(function (s, i) {
      var su = s.el.getBoundingClientRect().top;
      if (i && i < colori.length) t += dolce((h * .85 - su) / (h * .7));
      assi(s, i ? dolce((h * .75 - su) / (h * 1.1)) : dolce(-su / (h * .5)));
    });
    var n = Math.min(colori.length - 2, Math.floor(t)), q = ((t - n) * 100).toFixed(1);
    radice.style.setProperty('--bg', 'color-mix(in oklab,' + colori[n] + ',' + colori[n + 1] + ' ' + q + '%)');

    // vendemmia: il vino sale e copre tutto, poi si è in cantina
    var p = (-vendemmia.getBoundingClientRect().top - h * .35) / (h * 1.1);
    var pieno = cantina.getBoundingClientRect().top;
    vino.style.visibility = p > 0 && pieno > 0 ? 'visible' : 'hidden';
    vino.dataset.p = p;
    livello(p);
    tema.content = pieno < 10 || p > 1 ? getComputedStyle(radice).getPropertyValue('--vino') : colori[Math.round(t)];
  }
  // la superficie resta dritta da ferma e si inclina un poco quando si scorre
  function livello(p) {
    p = tra(p);
    var y = innerHeight * (1.06 - 1.14 * p);
    vino.style.transform = 'translateY(' + y.toFixed(1) + 'px) rotate(' + onda.toFixed(3) + 'deg)';
  }
  function ondeggia() {
    spinta += -onda * .035; spinta *= .94; onda += spinta;
    livello(+vino.dataset.p);
    if (Math.abs(onda) + Math.abs(spinta) > .01 && vino.style.visibility === 'visible') giro = requestAnimationFrame(ondeggia);
    else { giro = 0; onda = spinta = 0; livello(+vino.dataset.p); }
  }
  addEventListener('scroll', function () {
    var d = scrollY - y0; y0 = scrollY;
    if (!calmo && vino.style.visibility === 'visible') {
      spinta = Math.max(-.22, Math.min(.22, spinta + d * .0012));
      if (!giro) giro = requestAnimationFrame(ondeggia);
    }
    if (!attesa) { attesa = true; requestAnimationFrame(aggiorna); }
  }, { passive: true });
  addEventListener('resize', misura);
  misura();
  if (document.fonts) document.fonts.load('600 100px Archivo').then(function () { larghezza = 0; misura(); });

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
