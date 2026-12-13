/* KINETIC LAB — sample interactions */
(function () {
  'use strict';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* header */
  var header = document.getElementById('siteHeader');
  function onScroll() {
    if (header) header.classList.toggle('is-stuck', window.scrollY > 10);
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(window.scrollY / max, 1) : 0) + ')';
  }

  /* scroll progress */
  var bar = document.createElement('div');
  bar.className = 'scroll-bar';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* mobile nav */
  var toggle = document.getElementById('menuToggle');
  var nav = document.getElementById('primaryNav');
  function closeNav() {
    if (!nav) return;
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', '메뉴 열기');
    document.body.classList.remove('is-locked');
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
      document.body.classList.toggle('is-locked', open);
    });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) closeNav(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeNav(); });
    window.addEventListener('resize', function () { if (window.innerWidth > 980) closeNav(); });
  }

  /* reveal */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var i = Array.prototype.indexOf.call(el.parentNode.children, el);
        el.style.transitionDelay = Math.min(Math.max(i, 0) * 55, 220) + 'ms';
        el.classList.add('is-in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* hero parallax */
  var heroBg = document.querySelector('.hero__bg img');
  if (heroBg && !reduceMotion) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = Math.min(window.scrollY, window.innerHeight);
        heroBg.style.transform = 'translate3d(0,' + (y * 0.14) + 'px,0) scale(1.06)';
        ticking = false;
      });
    }, { passive: true });
  }

  /* counters */
  function animateCounter(el) {
    var to = parseFloat(el.getAttribute('data-to')) || 0;
    if (reduceMotion) { el.textContent = to.toLocaleString('ko-KR'); return; }
    var start = null, duration = 1300;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))).toLocaleString('ko-KR');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = Array.prototype.slice.call(document.querySelectorAll('.counter'));
  if (counters.length) {
    if (!('IntersectionObserver' in window)) counters.forEach(animateCounter);
    else {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          cio.unobserve(entry.target);
        });
      }, { threshold: 0.5 });
      counters.forEach(function (el) { cio.observe(el); });
    }
  }

  /* bars fill when visible */
  var bars = document.querySelectorAll('.bars i');
  if (bars.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      bars.forEach(function (b) { b.style.setProperty('--v', b.style.getPropertyValue('--v') || '60%'); });
    } else {
      bars.forEach(function (b) { b.dataset.w = b.style.getPropertyValue('--v'); b.style.setProperty('--v', '0%'); });
      var bio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.style.setProperty('--v', entry.target.dataset.w || '60%');
          bio.unobserve(entry.target);
        });
      }, { threshold: 0.4 });
      bars.forEach(function (b) { bio.observe(b); });
    }
  }

  /* form */
  var form = document.getElementById('trialForm');
  var done = document.getElementById('formDone');
  var doneSummary = document.getElementById('doneSummary');
  var resetBtn = document.getElementById('resetForm');
  function wrapOf(el) { return el.closest('.field') || el.closest('.check'); }
  function setError(el, on) {
    var w = wrapOf(el); if (!w) return;
    w.classList.toggle('has-error', on);
    el.setAttribute('aria-invalid', on ? 'true' : 'false');
  }
  if (form) {
    var required = Array.prototype.slice.call(form.querySelectorAll('[required]'));
    required.forEach(function (el) {
      var evt = (el.type === 'checkbox' || el.tagName === 'SELECT' || el.type === 'date') ? 'change' : 'input';
      el.addEventListener(evt, function () {
        if (el.type === 'checkbox' ? el.checked : String(el.value).trim()) setError(el, false);
      });
    });
    function validPhone(v) {
      var d = v.replace(/[^0-9]/g, '');
      return d.length >= 9 && d.length <= 11;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      required.forEach(function (el) {
        var ok;
        if (el.type === 'checkbox') ok = el.checked;
        else if (el.name === 'phone') ok = validPhone(String(el.value));
        else ok = String(el.value).trim().length > 0;
        setError(el, !ok);
        if (!ok && !firstBad) firstBad = el;
      });
      if (firstBad) {
        firstBad.focus({ preventScroll: true });
        firstBad.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
        return;
      }
      var name = form.name.value.trim();
      var goal = form.goal.value;
      var exp = form.experience.value;
      var day = form.day.value;
      var slot = form.slot.value;
      var label = '';
      if (day) {
        var d = new Date(day + 'T00:00:00');
        if (!isNaN(d.getTime())) {
          label = d.getFullYear() + '. ' + (d.getMonth() + 1) + '. ' + d.getDate() + '. (' +
            ['일', '월', '화', '수', '목', '금', '토'][d.getDay()] + ')';
        }
      }
      doneSummary.innerHTML = '<b style="color:#edeae3">' + name + '</b> 님 · ' + exp + '<br>' +
        (label ? label + ' · ' : '') + slot + '<br>목표 — ' + goal;
      form.setAttribute('hidden', '');
      done.removeAttribute('hidden');
      done.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    });
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        form.reset();
        required.forEach(function (el) { setError(el, false); });
        done.setAttribute('hidden', '');
        form.removeAttribute('hidden');
        form.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      });
    }
    var dateInput = document.getElementById('day');
    if (dateInput) {
      var n = new Date();
      dateInput.min = n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0');
    }
  }

  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
