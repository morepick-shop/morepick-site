/* ONUL — sample interactions */
(function () {
  'use strict';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var header = document.getElementById('siteHeader');
  function onScroll() {
    if (header) header.classList.toggle('is-stuck', window.scrollY > 12);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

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

  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var i = Array.prototype.indexOf.call(el.parentNode.children, el);
        el.style.transitionDelay = Math.min(Math.max(i, 0) * 55, 200) + 'ms';
        el.classList.add('is-in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  }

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

  /* one FAQ open at a time */
  var qas = Array.prototype.slice.call(document.querySelectorAll('.qa'));
  qas.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (!d.open) return;
      qas.forEach(function (other) { if (other !== d) other.open = false; });
    });
  });

  /* form */
  var form = document.getElementById('diagnosisForm');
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
      var evt = (el.type === 'checkbox' || el.tagName === 'SELECT') ? 'change' : 'input';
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
      var type = form.type.value;
      var industry = form.industry.value;
      var revenue = form.revenue.value;
      var concern = form.concern.value;
      doneSummary.innerHTML = '<b>' + name + '</b> 님 · ' + type + ' · ' + industry + '<br>' +
        '연 매출 ' + revenue + '<br>고민 — ' + concern;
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
  }

  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
