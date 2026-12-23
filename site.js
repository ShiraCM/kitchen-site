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
