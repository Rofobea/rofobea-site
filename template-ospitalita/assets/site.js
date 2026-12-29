/* Tre piccoli movimenti, nessuna libreria. Senza JavaScript il sito funziona uguale. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Menu su telefono: apre/chiude, Esc chiude. L'icona cambia da sola (CSS, via aria-expanded). */
  var btn = document.querySelector('.nav-toggle'), nav = document.getElementById('nav');
  if (btn && nav) {
    var setOpen = function (open) {
      if (open) nav.style.setProperty('--h', nav.scrollHeight + 'px');
      nav.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open);
    };
    btn.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); btn.focus(); }
    });
  }

  /* 2. Cambio lingua: le lettere "EN" scorrono e sfumano in "IT", poi si cambia pagina. */
  var langLinks = document.querySelectorAll('.lang a');
  langLinks.forEach(function (a) {
    var from = a.textContent.trim();
    a.dataset.label = from;
    a.addEventListener('click', function (e) {
      if (reduce || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      e.preventDefault();
      var to = document.documentElement.lang.toUpperCase();
      a.textContent = '';
      Array.prototype.forEach.call(from, function (ch, i) {
        var wrap = document.createElement('span'), o = document.createElement('span'), n = document.createElement('span');
        wrap.className = 'ch'; wrap.style.setProperty('--i', i);
        o.className = 'o'; o.textContent = ch;
        n.className = 'n'; n.setAttribute('aria-hidden', 'true'); n.textContent = to.charAt(i);
        wrap.appendChild(o); wrap.appendChild(n); a.appendChild(wrap);
      });
      a.getBoundingClientRect();           // fa partire la transizione dallo stato iniziale
      a.classList.add('go');
      setTimeout(function () { location.href = a.href; }, 420);
    });
  });
  window.addEventListener('pageshow', function (e) {   // tornando indietro la scritta torna normale
    if (e.persisted) langLinks.forEach(function (a) { a.classList.remove('go'); a.textContent = a.dataset.label; });
  });

  /* 3. Stagger: gli elementi di un elenco compaiono uno dopo l'altro quando entrano nello schermo. */
  var groups = document.querySelectorAll('[data-stagger]');
  if (!reduce && 'IntersectionObserver' in window && groups.length) {
    groups.forEach(function (g) {
      Array.prototype.forEach.call(g.children, function (el, i) { el.style.setProperty('--i', Math.min(i, 8)); });
    });
    document.documentElement.classList.add('stagger');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });
    groups.forEach(function (g) { io.observe(g); });
  }
})();
