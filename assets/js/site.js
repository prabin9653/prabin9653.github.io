// Theme toggle (saved in localStorage; the inline script in <head> applies it before paint)
(function () {
  var root = document.documentElement;
  var btn = document.querySelector('[data-theme-toggle]');
  if (btn) btn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  // Mobile menu
  var header = document.querySelector('.site-header');
  var menuBtn = document.querySelector('[data-menu-toggle]');
  if (menuBtn) menuBtn.addEventListener('click', function () {
    var open = header.classList.toggle('nav-open');
    menuBtn.setAttribute('aria-expanded', open);
  });

  // Services dropdown (click for touch / keyboard)
  document.querySelectorAll('.has-dd > .dd-toggle').forEach(function (t) {
    t.addEventListener('click', function () {
      var li = t.parentElement;
      var open = li.classList.toggle('open');
      t.setAttribute('aria-expanded', open);
    });
  });
  document.addEventListener('click', function (e) {
    document.querySelectorAll('.has-dd.open').forEach(function (li) {
      if (!li.contains(e.target)) { li.classList.remove('open'); li.querySelector('.dd-toggle').setAttribute('aria-expanded', false); }
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') document.querySelectorAll('.has-dd.open').forEach(function (li) { li.classList.remove('open'); });
  });

  // Close mobile menu after following an in-page link
  document.querySelectorAll('.nav-links a').forEach(function (a) {
    a.addEventListener('click', function () { header.classList.remove('nav-open'); });
  });

  // Reveal on scroll
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -60px 0px' });
    els.forEach(function (el) { io.observe(el); });
  } else { els.forEach(function (el) { el.classList.add('in'); }); }

  // Pre-select the service on the contact form from ?service=
  var sel = document.querySelector('select[name="service"]');
  if (sel) {
    var s = new URLSearchParams(location.search).get('service');
    if (s) Array.prototype.forEach.call(sel.options, function (o) { if (o.value === s) sel.value = s; });
  }

  // Footer year
  var y = document.querySelector('[data-year]');
  if (y) y.textContent = new Date().getFullYear();
})();

// Contact form: send via Web3Forms; on any failure, offer email/WhatsApp so the enquiry isn't lost
(function () {
  var form = document.getElementById('contact-form');
  if (!form || !window.fetch) return;
  var btn = form.querySelector('button[type="submit"]');
  var err = form.querySelector('.form-error');
  var f = function (n) { return form.elements[n]; };
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (f('botcheck') && f('botcheck').checked) return;
    var data = new FormData(form);
    var svc = f('service').options[f('service').selectedIndex].text;
    data.set('subject', 'New enquiry: ' + svc + ' — ' + (f('name').value || 'website visitor'));
    data.set('replyto', f('email').value);
    btn.disabled = true; var label = btn.textContent; btn.textContent = 'Sending…'; err.hidden = true;
    fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then(function (r) { return r.json().catch(function () { return {}; }); })
      .then(function (res) {
        if (res && res.success) {
          // Tell Google Tag Manager about the lead, then go to the thank-you page
          var done = false, go = function () { if (!done) { done = true; location.href = '/thank-you/'; } };
          window.dataLayer = window.dataLayer || [];
          window.dataLayer.push({ event: 'generate_lead', form_id: 'contact', lead_service: f('service').value, eventCallback: go, eventTimeout: 1500 });
          setTimeout(go, 1600);
          return;
        }
        throw new Error('send failed');
      })
      .catch(function () {
        var body = 'Name: ' + f('name').value + '\nPhone: ' + f('phone').value + '\nWebsite: ' + f('website').value +
                   '\nService: ' + svc + '\n\n' + f('message').value;
        err.querySelector('[data-mailto]').href = 'mailto:' + 'mr.binpra@gmail.com' +
          '?subject=' + encodeURIComponent(f('enquiry').value || 'Website enquiry') + '&body=' + encodeURIComponent(body);
        err.hidden = false; btn.disabled = false; btn.textContent = label;
      });
  });
})();
