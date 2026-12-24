/* Shira Svei Kitchens: phone menu, header line on scroll, and the inquiry form.
   The form posts to the same Google Apps Script as shirasvei.com (saved in the "Website inquiries" sheet and emailed
   to the studio). If sending fails, the next press opens the visitor's email app instead. */
(function () {
  var T0 = Date.now();

  // Phone menu
  var btn = document.querySelector('.menu-btn'), panel = document.getElementById('site-menu');
  if (btn && panel) {
    var close = function () { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
    btn.addEventListener('click', function () {
      var open = panel.hidden;
      panel.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    panel.addEventListener('click', function (e) { if (e.target.closest('a')) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { close(); btn.focus(); } });
    addEventListener('resize', function () { if (innerWidth > 860) close(); });
  }

  // A hairline under the header once the page has scrolled
  var top = document.querySelector('header.top');
  if (top) {
    var mark = function () { top.classList.toggle('is-scrolled', scrollY > 8); };
    addEventListener('scroll', mark, { passive: true }); mark();
  }

  // Before and after: drag anywhere on the picture, or use the arrow keys. kx.js uses this too.
  window.baSlider = function (stage) {
    var range = stage.querySelector('.ba-range');
    var set = function (v) {
      v = Math.max(0, Math.min(100, v)); range.value = v; stage.style.setProperty('--p', v + '%');
      range.setAttribute('aria-valuetext', Math.round(v) + '% before');
    };
    var at = function (e) { var r = stage.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); };
    range.addEventListener('input', function () { set(+range.value); });
    stage.addEventListener('pointerdown', function (e) { stage.setPointerCapture(e.pointerId); at(e); });
    stage.addEventListener('pointermove', function (e) { if (stage.hasPointerCapture(e.pointerId)) at(e); });
    set(50);
  };
  document.querySelectorAll('.ba-stage').forEach(window.baSlider);

  // Inquiry form
  var form = document.getElementById('kitchen-form');
  if (!form) return;
  var status = form.querySelector('.status'), send = form.querySelector('button[type=submit]');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = new FormData(form);
    var name = String(v.get('name') || '').trim(), email = String(v.get('email') || '').trim(), details = String(v.get('details') || '').trim();
    if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !details) {
      status.textContent = 'Please enter your name, your email and a brief note about your kitchen.';
      (!name ? form.name : !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? form.email : form.details).focus();
      return;
    }
    var phone = String(v.get('phone') || '').trim(), town = String(v.get('town') || '').trim();
    var text = details + (town ? '\n\nTown: ' + town : '');
    if (form.dataset.failed) {
      location.href = 'mailto:' + form.dataset.to + '?subject=' + encodeURIComponent('Kitchen inquiry: ' + name) +
        '&body=' + encodeURIComponent(text + '\n\n' + name + (phone ? '\n' + phone : ''));
      status.textContent = 'Your email app should open with your message ready. Press Send there.';
      return;
    }
    send.disabled = true;
    status.textContent = 'Sending…';
    var data = { form: 'kitchen', website: v.get('website') || '', name: name, email: email, phone: phone,
      package: 'Kitchen renovation (kitchen site)', details: text, t: String(Date.now() - T0), lang: 'en', page: 'kitchens' + location.pathname };
    fetch(form.dataset.endpoint, { method: 'POST', body: new URLSearchParams(data) })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j || !j.ok) throw new Error('not sent'); })
      .then(function () {
        form.reset();
        status.textContent = 'Thank you. Your message is on its way, and we’ll reply by email.';
      }, function () {
        form.dataset.failed = '1';
        status.textContent = 'We couldn’t send it just now. Press Send again to send it from your email app instead.';
      })
      .then(function () { send.disabled = false; });
  });
})();

/* Selected kitchens on the home page: one per screen, changing every 7 seconds while it is in view.
   It waits while the mouse or the keyboard is on it, and stops for good once the visitor takes over. */
(function () {
  var box = document.querySelector('.show');
  if (!box) return;
  var slides = [].slice.call(box.querySelectorAll('.slide')), tabs = [].slice.call(box.querySelectorAll('.show-tabs button'));
  var play = box.querySelector('.show-play'), now = 0, timer = 0, seen = false, held = false;
  var stopped = matchMedia('(prefers-reduced-motion: reduce)').matches;
  box.querySelector('.show-bar').hidden = false;

  function show(n) {
    now = (n + slides.length) % slides.length;
    slides.forEach(function (s, i) { s.classList.toggle('on', i === now); });
    tabs.forEach(function (t, i) { if (i === now) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
    load();
    wait();
  }
  function wait() {
    clearTimeout(timer);
    if (!stopped && seen && !held) timer = setTimeout(advance, 7000);
  }
  // on a slow connection, stay on this kitchen until the next picture has arrived
  function advance() {
    if (pic(now + 1).complete) show(now + 1); else timer = setTimeout(advance, 400);
  }
  function pic(n) { return slides[(n + slides.length) % slides.length].querySelector('img'); }
  // fetch the picture on screen first, then the next one, so they don't compete
  function load() {
    var a = pic(now), b = pic(now + 1);
    a.loading = 'eager';
    if (a.complete) b.loading = 'eager'; else a.addEventListener('load', function () { b.loading = 'eager'; }, { once: true });
  }
  function stop(v) {
    stopped = v;
    box.classList.toggle('stopped', v);
    play.setAttribute('aria-label', v ? 'Play the slideshow' : 'Pause the slideshow');
    wait();
  }
  function go(n) { stop(true); show(n); }

  tabs.forEach(function (t, i) { t.addEventListener('click', function () { go(i); }); });
  box.querySelector('.show-prev').addEventListener('click', function () { go(now - 1); });
  box.querySelector('.show-next').addEventListener('click', function () { go(now + 1); });
  play.addEventListener('click', function () { stop(!stopped); });
  box.addEventListener('focusin', function (e) { held = e.target.matches(':focus-visible'); wait(); });
  box.addEventListener('focusout', function () { held = false; wait(); });
  box.querySelectorAll('.slide-copy, .show-bar').forEach(function (el) {
    el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { held = true; wait(); } });
    el.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { held = false; wait(); } });
  });

  // swipe on phones
  var x0 = null, y0 = 0;
  box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) go(now + (dx < 0 ? 1 : -1));
  }, { passive: true });

  new IntersectionObserver(function (es) {
    seen = es[es.length - 1].isIntersecting;
    if (seen) load();
    wait();
  }, { threshold: .35 }).observe(box);
  stop(stopped);
})();

/* Home page: the first paragraph fills in word by word, and the plan follows the list of problems. */
(function () {
  var live = document.querySelector('.live'), lede = document.querySelector('.home .intro .lede');
  if (!live || !lede) return;
  var steps = [].slice.call(live.querySelectorAll('.live-step')), pic = live.querySelector('.live-pic'), mat = live.querySelector('.kx-mat'), words = [];
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    words = lede.textContent.trim().split(/[^\S\u00a0]+/).map(function (w) { var s = document.createElement('span'); s.textContent = w; return s; });
    lede.textContent = '';
    words.forEach(function (s, i) { if (i) lede.append(' '); lede.append(s); });
  }
  function draw() {
    var h = innerHeight, r = lede.getBoundingClientRect();
    // starts when the paragraph is a little way up the screen, done when its middle reaches the middle
    var lit = words.length * (h * .88 - r.top) / (h * .38 + r.height / 2);
    words.forEach(function (s, i) { s.classList.toggle('dim', i >= lit); });
    // the step nearest the reading line: mid-screen, or below the plan on phones
    var p = pic.getBoundingClientRect(), top = innerWidth <= 860 ? Math.max(p.bottom, 0) : 0, line = top + (h - top) * .5, best = 0, near = 1e9;
    steps.forEach(function (s, i) {
      var b = s.getBoundingClientRect(), d = line < b.top ? b.top - line : line > b.bottom ? line - b.bottom : 0;
      if (d < near) { near = d; best = i; }
    });
    live.dataset.step = best + 1;
    if (mat) mat.classList.toggle('on', best === 9);
    steps.forEach(function (s, i) { s.classList.toggle('now', i === best); });
  }
  // Straight from the scroll event, with no waiting for an animation frame: a frame that never came left the marks stuck on the first problem.
  addEventListener('scroll', draw, { passive: true });
  addEventListener('resize', draw);
  live.addEventListener('k3d:move', draw); // and whenever the 3D follows the page (kitchen3d.js)
  addEventListener('pageshow', draw);
  document.addEventListener('visibilitychange', draw);
  draw();
})();
