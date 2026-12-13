/* LUMIÈRE CLINIC — sample interactions */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- header ---------- */
  var header = document.getElementById('siteHeader');
  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-stuck', window.scrollY > 12);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- mobile nav ---------- */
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
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeNav();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 980) closeNav();
    });
  }

  /* ---------- reveal on scroll ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var siblings = Array.prototype.indexOf.call(
          el.parentNode ? el.parentNode.children : [], el
        );
        el.style.transitionDelay = Math.min(Math.max(siblings, 0) * 60, 240) + 'ms';
        el.classList.add('is-in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------- counters ---------- */
  function animateCounter(el) {
    var to = parseFloat(el.getAttribute('data-to')) || 0;
    if (reduceMotion) { el.textContent = to.toLocaleString('ko-KR'); return; }
    var start = null;
    var duration = 1400;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * eased).toLocaleString('ko-KR');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = Array.prototype.slice.call(document.querySelectorAll('.counter'));
  if (counters.length) {
    if (!('IntersectionObserver' in window)) {
      counters.forEach(animateCounter);
    } else {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          cio.unobserve(entry.target);
        });
      }, { threshold: 0.6 });
      counters.forEach(function (el) { cio.observe(el); });
    }
  }

  /* ---------- treatment hover preview ---------- */
  var preview = document.getElementById('txPreview');
  var previewImg = preview ? preview.querySelector('img') : null;
  var txRows = Array.prototype.slice.call(document.querySelectorAll('.tx__row'));
  if (preview && previewImg && !reduceMotion && window.matchMedia('(pointer:fine)').matches) {
    var px = 0, py = 0, cx = 0, cy = 0, raf = null;
    function follow() {
      cx += (px - cx) * 0.18;
      cy += (py - cy) * 0.18;
      preview.style.left = Math.max(12, Math.min(cx + 26, window.innerWidth - 240)) + 'px';
      preview.style.top = Math.max(12, Math.min(cy - 130, window.innerHeight - 300)) + 'px';
      raf = requestAnimationFrame(follow);
    }
    txRows.forEach(function (row) {
      row.addEventListener('mouseenter', function () {
        previewImg.src = row.getAttribute('data-img');
        preview.classList.add('is-on');
        if (raf === null) { raf = requestAnimationFrame(follow); }
      });
      row.addEventListener('mouseleave', function () {
        preview.classList.remove('is-on');
        if (raf !== null) { cancelAnimationFrame(raf); raf = null; }
      });
    });
    document.addEventListener('mousemove', function (e) {
      if (!preview.classList.contains('is-on')) return;
      if (px === 0 && py === 0) { cx = e.clientX; cy = e.clientY; }
      px = e.clientX; py = e.clientY;
    }, { passive: true });
  }

  /* ---------- form ---------- */
  var form = document.getElementById('reserveForm');
  var done = document.getElementById('formDone');
  var doneSummary = document.getElementById('doneSummary');
  var resetBtn = document.getElementById('resetForm');

  function fieldWrap(el) {
    return el.closest('.field') || el.closest('.check');
  }
  function setError(el, on) {
    var wrap = fieldWrap(el);
    if (!wrap) return;
    wrap.classList.toggle('has-error', on);
    el.setAttribute('aria-invalid', on ? 'true' : 'false');
  }
  function clearError(el) { setError(el, false); }

  if (form) {
    var required = Array.prototype.slice.call(form.querySelectorAll('[required]'));

    required.forEach(function (el) {
      var evt = (el.type === 'checkbox' || el.tagName === 'SELECT' || el.type === 'date') ? 'change' : 'input';
      el.addEventListener(evt, function () {
        if (el.type === 'checkbox' ? el.checked : String(el.value).trim()) clearError(el);
      });
      el.addEventListener('blur', function () {
        if (el.type !== 'checkbox' && !String(el.value).trim() && el.dataset.touched === '1') {
          setError(el, true);
        }
      });
      el.addEventListener('focus', function () { el.dataset.touched = '1'; });
    });

    function validPhone(v) {
      var digits = v.replace(/[^0-9]/g, '');
      return digits.length >= 9 && digits.length <= 11;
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

      var interest = form.interest.value;
      var visit = form.visit.value;
      var slot = form.slot.value;
      var first = form.first ? form.first.value : '';
      var name = form.name.value.trim();

      var dateLabel = '';
      if (visit) {
        var d = new Date(visit + 'T00:00:00');
        if (!isNaN(d.getTime())) {
          dateLabel = d.getFullYear() + '. ' + (d.getMonth() + 1) + '. ' + d.getDate() + '. (' +
            ['일', '월', '화', '수', '목', '금', '토'][d.getDay()] + ')';
        }
      }

      doneSummary.innerHTML =
        '<b>' + name + '</b> 님' + (first ? ' · ' + first : '') + '<br>' +
        (dateLabel ? dateLabel + ' · ' : '') + slot + '<br>' +
        '관심 시술 — ' + interest;

      form.setAttribute('hidden', '');
      done.removeAttribute('hidden');
      done.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      done.focus && done.focus();
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        form.reset();
        required.forEach(clearError);
        done.setAttribute('hidden', '');
        form.removeAttribute('hidden');
        form.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      });
    }

    var dateInput = document.getElementById('visit');
    if (dateInput) {
      var now = new Date();
      var iso = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
      dateInput.min = iso;
    }
  }

  /* ---------- year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
