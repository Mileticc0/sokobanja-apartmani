/* Apartmani Sokobanja: meni, galerija sa lightboxom, mapa na klik, forma za upit */
(function () {
  var EN = document.documentElement.lang === 'en';
  var T = EN ? {
    open: 'Open menu', close: 'Close menu', req: 'Please fill in this field.', email: 'Please enter a valid email address.',
    phone: 'Please enter a phone number we can call.', dates: 'Departure must be after arrival.', place: 'Please choose an apartment.',
    sending: 'Sending…', ok: 'Thank you. Your enquiry has been sent and the host will reply as soon as possible.',
    bad: 'The enquiry could not be sent. Please try again or call us.', of: 'of', more: 'Show all photos', less: 'Show fewer photos'
  } : {
    open: 'Otvori meni', close: 'Zatvori meni', req: 'Popunite ovo polje.', email: 'Upišite ispravnu email adresu.',
    phone: 'Upišite broj telefona na koji možemo da vas pozovemo.', dates: 'Datum odlaska mora biti posle datuma dolaska.', place: 'Izaberite smeštaj.',
    sending: 'Šaljem…', ok: 'Hvala. Upit je poslat i domaćin će vam odgovoriti što pre.',
    bad: 'Upit nije poslat. Pokušajte ponovo ili nas pozovite.', of: 'od', more: 'Prikaži sve fotografije', less: 'Prikaži manje fotografija'
  };

  /* meni */
  var b = document.querySelector('.burger'), m = document.getElementById('menu');
  if (b && m) {
    var set = function (o) { b.setAttribute('aria-expanded', String(o)); b.setAttribute('aria-label', o ? T.close : T.open); document.body.classList.toggle('menu-open', o); };
    b.addEventListener('click', function () { set(b.getAttribute('aria-expanded') !== 'true'); });
    m.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { set(false); b.focus(); } });
    window.matchMedia('(min-width:1000px)').addEventListener('change', function (q) { if (q.matches) set(false); });
  }

  /* galerija */
  var gal = document.querySelector('.gal');
  if (gal) {
    var items = [].slice.call(gal.querySelectorAll('button[data-full]'));
    var moreBtn = document.querySelector('.gal-more');
    if (moreBtn) moreBtn.addEventListener('click', function () {
      var all = gal.classList.toggle('all');
      moreBtn.setAttribute('aria-expanded', String(all));
      moreBtn.firstChild.textContent = (all ? T.less : T.more) + ' ';
    });
    var lb = document.getElementById('lb'), img = lb.querySelector('img'), cnt = lb.querySelector('.lb-count');
    var i = 0, last = null, x0 = null;
    var show = function (n) {
      i = (n + items.length) % items.length;
      var it = items[i];
      img.src = it.dataset.full; img.alt = it.querySelector('img').alt;
      cnt.textContent = (i + 1) + ' ' + T.of + ' ' + items.length;
      var nx = new Image(); nx.src = items[(i + 1) % items.length].dataset.full;
    };
    var open = function (n) { last = document.activeElement; show(n); lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; lb.querySelector('.lb-close').focus(); };
    var close = function () { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; img.style.transform = ''; if (last) last.focus(); };
    items.forEach(function (it, n) { it.addEventListener('click', function () { open(n); }); });
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', function () { show(i - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { show(i + 1); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(i - 1);
      else if (e.key === 'ArrowRight') show(i + 1);
      else if (e.key === 'Tab') { /* fokus ostaje u lightboxu */
        var f = [].slice.call(lb.querySelectorAll('button')), a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    });
    var stage = lb.querySelector('.lb-stage');
    stage.addEventListener('pointerdown', function (e) { x0 = e.clientX; stage.classList.add('drag'); stage.setPointerCapture(e.pointerId); });
    stage.addEventListener('pointermove', function (e) { if (x0 !== null) img.style.transform = 'translateX(' + (e.clientX - x0) + 'px)'; });
    var end = function (e) {
      if (x0 === null) return; var dx = e.clientX - x0; x0 = null; stage.classList.remove('drag');
      img.style.transform = '';
      if (Math.abs(dx) > 50) show(dx < 0 ? i + 1 : i - 1);
    };
    stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
    stage.addEventListener('click', function (e) { if (e.target === stage) close(); });
  }

  /* mapa se učitava tek na klik (brzina i privatnost) */
  [].forEach.call(document.querySelectorAll('[data-map]'), function (btn) {
    btn.addEventListener('click', function () {
      var box = btn.closest('.map-box'), f = document.createElement('iframe');
      f.src = btn.dataset.map; f.title = btn.dataset.title; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
      box.innerHTML = ''; box.appendChild(f);
    });
  });

  /* forma za upit */
  var form = document.getElementById('upit');
  if (form) {
    var q = new URLSearchParams(location.search).get('objekat');
    if (q) { var r = form.querySelector('input[name="Smeštaj"][data-key="' + q + '"]'); if (r) r.checked = true; }
    var today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
    var d0 = today.toISOString().slice(0, 10);
    var dIn = form.querySelector('#dolazak'), dOut = form.querySelector('#odlazak');
    dIn.min = d0; dOut.min = d0;
    dIn.addEventListener('change', function () { if (dIn.value) dOut.min = dIn.value; });
    var status = form.querySelector('.form-status'), btn = form.querySelector('button[type="submit"]');
    var err = function (el, msg) {
      var box = document.getElementById(el.getAttribute('aria-describedby'));
      if (box) box.textContent = msg || '';
      if (el.type !== 'radio') el.setAttribute('aria-invalid', msg ? 'true' : 'false');
      return !msg;
    };
    var check = function (el) {
      if (el.type === 'radio') {
        var any = form.querySelector('input[name="' + el.name + '"]:checked');
        return err(form.querySelector('input[name="' + el.name + '"]'), any ? '' : T.place);
      }
      var v = el.value.trim();
      if (el.required && !v) return err(el, T.req);
      if (el.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return err(el, T.email);
      if (el.type === 'tel' && v && v.replace(/\D/g, '').length < 6) return err(el, T.phone);
      if (el === dOut && v && dIn.value && v <= dIn.value) return err(el, T.dates);
      return err(el, '');
    };
    [].forEach.call(form.querySelectorAll('input:not(.hp):not([type=hidden]),select,textarea'), function (el) {
      el.addEventListener('blur', function () { if (el.value) check(el); });
      el.addEventListener('input', function () { if (el.getAttribute('aria-invalid') === 'true') check(el); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var els = [].slice.call(form.querySelectorAll('[required]')), ok = true, first = null;
      els.forEach(function (el) { if (!check(el)) { ok = false; first = first || el; } });
      if (dOut.value && !check(dOut)) { ok = false; first = first || dOut; }
      if (!ok) { first.focus(); return; }
      btn.setAttribute('aria-busy', 'true'); var label = btn.textContent; btn.textContent = T.sending;
      status.className = 'form-status'; status.textContent = '';
      fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok && j.success, j: j }; }); })
        .then(function (res) {
          if (!res.ok) throw new Error('send');
          status.className = 'form-status ok'; status.textContent = T.ok; form.reset();
        })
        .catch(function () { status.className = 'form-status bad'; status.textContent = T.bad; })
        .then(function () { btn.removeAttribute('aria-busy'); btn.textContent = label; status.focus(); });
    });
  }
})();
