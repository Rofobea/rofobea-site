document.documentElement.classList.add('js');

// intro: the name in the centre, a few works drifting faintly behind, once per visit;
// on the cover it comes back like a screensaver after a minute of stillness
(function () {
  var intro = document.querySelector('.intro');
  if (!intro) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { intro.classList.add('skip'); return; }
  var seen = false;
  try { seen = sessionStorage.getItem('intro') === '1'; sessionStorage.setItem('intro', '1'); } catch (e) {}
  var imgs = intro.querySelectorAll('.intro-imgs img'), i = 0, timer, endTimer, idle, running = false, loop = false;
  var IDLE = 60000, STEP = 1300;
  function next() {
    if (i > 0) imgs[(i - 1) % imgs.length].classList.remove('on');
    if (!loop && i >= imgs.length) return;
    imgs[i % imgs.length].classList.add('on'); i++;
    timer = setTimeout(next, loop ? STEP * 2.4 : STEP);
  }
  function play(asSaver) {
    clearTimeout(timer); clearTimeout(endTimer);
    loop = asSaver; i = 0; running = true;
    Array.prototype.forEach.call(imgs, function (im) { im.classList.remove('on'); });
    if (intro.classList.contains('skip')) { intro.classList.remove('skip'); intro.classList.add('done'); }
    intro.classList.remove('show');
    void intro.offsetWidth;
    intro.classList.remove('done');
    requestAnimationFrame(function () { intro.classList.add('show'); next(); });
    if (!asSaver) endTimer = setTimeout(end, STEP * imgs.length + 600);
  }
  function end() {
    if (!running) return;
    running = false; clearTimeout(timer); clearTimeout(endTimer);
    intro.classList.add('done');
  }
  function wake(e) {
    if (running && loop) end();
    else if (running && e && (e.type === 'keydown' || e.type === 'wheel' || e.type === 'pointerdown')) end();
    clearTimeout(idle);
    idle = setTimeout(function () { if (running) wake(); else if (!document.hidden) play(true); else wake(); }, IDLE);
  }
  if (seen) { intro.classList.add('skip'); } else { play(false); }
  ['mousemove', 'pointerdown', 'keydown', 'wheel', 'scroll', 'touchstart'].forEach(function (ev) {
    window.addEventListener(ev, wake, { passive: true });
  });
  wake();
})();

// images surface slowly out of the dark
(function () {
  var els = document.querySelectorAll('.leaf, .post-cover, .portrait, .posts figure, .uva-hero, .uva-figs figure');
  var cover = document.querySelector('.cover-img');
  if (cover) {
    cover.classList.add('rise');
    var im = cover.querySelector('img');
    var go = function () { requestAnimationFrame(function () { cover.classList.add('lit'); document.body.classList.add('lit-page'); }); };
    if (im.complete) setTimeout(go, 200); else { im.addEventListener('load', go); setTimeout(go, 2500); }
  }
  if (!('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('lit'); io.unobserve(e.target); }
    });
  }, { threshold: 0.15 });
  Array.prototype.forEach.call(els, function (el) { el.classList.add('rise'); io.observe(el); });
})();

// works index: a faint ghost of the work rises behind the list while you hover
(function () {
  var ghost = document.querySelector('.ghost');
  if (!ghost || !window.matchMedia('(hover: hover)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var cache = {}, current = null;
  function show(src) {
    if (current && current.dataset.src === src) return;
    if (current) current.classList.remove('on');
    var im = cache[src];
    if (!im) {
      im = cache[src] = new Image();
      im.alt = ''; im.decoding = 'async'; im.dataset.src = src; im.src = src;
      ghost.appendChild(im);
    }
    current = im;
    var on = function () { if (current === im) im.classList.add('on'); };
    if (im.complete) requestAnimationFrame(on); else im.addEventListener('load', on, { once: true });
  }
  function hide() { if (current) current.classList.remove('on'); current = null; }
  document.querySelectorAll('.works-list a').forEach(function (a) {
    a.addEventListener('mouseenter', function () { show(a.dataset.ghost); });
    a.addEventListener('focus', function () { show(a.dataset.ghost); });
  });
  document.querySelector('.works-list').addEventListener('mouseleave', hide);
})();

// themes: filter the catalogue, the hash keeps the choice linkable
(function () {
  var nav = document.querySelector('.themes');
  if (!nav) return;
  var links = nav.querySelectorAll('a');
  var rows = document.querySelectorAll('.works-list li');
  function apply() {
    var t = decodeURIComponent(location.hash.slice(1));
    var known = false;
    links.forEach(function (a) { if (a.dataset.theme === t) known = true; });
    if (!known) t = '';
    links.forEach(function (a) {
      if (a.dataset.theme === t) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    rows.forEach(function (li) {
      li.hidden = t !== '' && (' ' + li.dataset.themes + ' ').indexOf(' ' + t + ' ') < 0;
    });
  }
  nav.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!a) return;
    e.preventDefault();
    history.replaceState(null, '', a.dataset.theme ? '#' + a.dataset.theme : location.pathname);
    apply();
  });
  window.addEventListener('hashchange', apply);
  apply();
})();

// video: her own photograph as the cover; the film plays here, on her site
document.querySelectorAll('.film-box').forEach(function (box) {
  var v = box.querySelector('video'), b = box.querySelector('.film-play');
  v.controls = false;
  b.addEventListener('click', function () {
    box.classList.add('playing');
    v.controls = true;
    v.play();
    v.focus();
  });
  v.addEventListener('ended', function () { box.classList.remove('playing'); v.controls = false; v.load(); });
});

// running head: stays pinned at the top, slips away while scrolling down, returns on the way up
(function () {
  var top = document.querySelector('.top');
  if (!top) return;
  var last = window.scrollY, ticking = false;
  function update() {
    var y = window.scrollY, h = top.offsetHeight;
    if (y > last + 6 && y > h && !top.contains(document.activeElement)) top.classList.add('away');
    else if (y < last - 6 || y <= h) top.classList.remove('away');
    if (Math.abs(y - last) > 6) last = y;
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  top.addEventListener('focusin', function () { top.classList.remove('away'); });
})();

// work pages: hide the scroll cue once the reader has started scrolling
(function () {
  if (!document.querySelector('.scroll-cue')) return;
  function f() { document.documentElement.classList.toggle('scrolled', window.scrollY > 40); }
  window.addEventListener('scroll', f, { passive: true }); f();
})();

// lines of text settle into place as they come into view (exhibition lists, UVA editions)
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var els = document.querySelectorAll('.cv li, .uva .edition > h2, .uva-part, .posts li');
  if (!els.length) return;
  var io = new IntersectionObserver(function (entries) {
    var n = 0;
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.style.transitionDelay = Math.min(n++ * 70, 420) + 'ms';
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -6% 0px' });
  Array.prototype.forEach.call(els, function (el) { el.classList.add('settle'); io.observe(el); });
})();

// back to top: a quiet arrow in the corner of long pages, once the reader is well down
(function () {
  var main = document.getElementById('main');
  if (!main || document.body.classList.contains('home')) return;
  var b = document.createElement('button');
  b.type = 'button'; b.className = 'to-top'; b.setAttribute('aria-label', 'Back to top');
  b.innerHTML = '<svg width="12" height="22" viewBox="0 0 12 22" aria-hidden="true"><path d="M6 22V2M1 7l5-5 5 5" fill="none" stroke="currentColor" stroke-width="1"/></svg>';
  document.body.appendChild(b);
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var ticking = false;
  function update() {
    var h = window.innerHeight, long = document.documentElement.scrollHeight > h * 2.5;
    b.classList.toggle('on', long && window.scrollY > h * 1.2);
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('resize', update);
  b.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: still.matches ? 'auto' : 'smooth' });
    main.setAttribute('tabindex', '-1');
    main.focus({ preventScroll: true });
  });
  update();
})();

// UVA: once the list of years has scrolled away, a thin strip of years stays at the top,
// so any edition is one tap away; the year being read is lit
(function () {
  var idx = document.querySelector('.uva-index');
  if (!idx || !('IntersectionObserver' in window)) return;
  var top = document.querySelector('.top');
  var bar = document.createElement('nav');
  bar.className = 'uva-years'; bar.setAttribute('aria-label', 'Editions');
  bar.innerHTML = idx.innerHTML;
  document.body.appendChild(bar);
  var links = bar.querySelectorAll('a');
  function place() {
    var off = top && !top.classList.contains('away') ? top.offsetHeight : 0;
    bar.style.transform = 'translateY(' + off + 'px)';
  }
  if (top) new MutationObserver(place).observe(top, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('resize', place); place();
  new IntersectionObserver(function (es) {
    es.forEach(function (e) { bar.classList.toggle('on', !e.isIntersecting && e.boundingClientRect.top < 0); });
  }).observe(idx);
  var eds = Array.prototype.map.call(links, function (a) { return document.querySelector(a.getAttribute('href')); });
  var ticking = false;
  function current() {
    var line = window.innerHeight * 0.35, cur = -1;
    eds.forEach(function (el, i) { if (el && el.getBoundingClientRect().top < line) cur = i; });
    links.forEach(function (a, i) { if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(current); } }, { passive: true });
  current();
})();

// contact form: send without leaving the page; with no access key, fall back to the mail app
(function () {
  var f = document.querySelector('.contact-form');
  if (!f) return;
  var st = f.querySelector('.form-status'), btn = f.querySelector('button');
  if (location.hash === '#sent') st.textContent = 'Thank you, your message has been sent.';
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(f);
    if (!d.get('access_key')) {
      location.href = 'mailto:' + f.dataset.mail + '?subject=' + encodeURIComponent('Message from ' + d.get('name')) +
        '&body=' + encodeURIComponent(d.get('message') + '\n\n' + d.get('name') + ' <' + d.get('email') + '>');
      return;
    }
    btn.disabled = true; st.textContent = 'Sending…';
    fetch(f.action, { method: 'POST', body: d, headers: { Accept: 'application/json' } })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (j.success) { f.reset(); st.textContent = 'Thank you, your message has been sent.'; }
        else { st.textContent = 'Something went wrong. Please write to ' + f.dataset.mail + '.'; }
      })
      .catch(function () { st.textContent = 'Something went wrong. Please write to ' + f.dataset.mail + '.'; })
      .then(function () { btn.disabled = false; });
  });
})();
