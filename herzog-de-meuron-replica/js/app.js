/* Behaviors per DESIGN_NOTES.md: menu overlay, chip expander, search field,
   word-reveal, lazy fade-in, infinite feed, custom cursor. No dependencies. */
(function () {
  'use strict';

  /* ---------------- media lazy fade-in only (feed removed) ------------- */

  var mediaObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('is-loaded');
        mediaObserver.unobserve(e.target);
      }
    });
  }, { rootMargin: '0px 0px 200px 0px' });

  function observeMedia() {
    document.querySelectorAll('.media-box:not(.is-loaded)').forEach(function (el) {
      mediaObserver.observe(el);
    });
  }
  observeMedia();
  window.__replicaFeed = { append: function () {} };  /* no-op for legacy sync payloads */

  /* -------------------------- word reveal ------------------------------- */
  /* Split into .word spans, fade in with random-order stagger:
     total stagger amount = wordCount * 0.04s (as in the original bundle). */

  function revealWords(el) {
    var words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    var spans = words.map(function (w, i) {
      var s = document.createElement('span');
      s.className = 'word';
      s.textContent = w;
      el.appendChild(s);
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
      return s;
    });
    var order = spans.map(function (_, i) { return i; })
      .sort(function () { return Math.random() - 0.5; });
    var amount = spans.length * 0.04 * 1000;
    order.forEach(function (idx, pos) {
      var s = spans[idx];
      setTimeout(function () {
        s.classList.add('is-visible');
        s.animate(
          [{ opacity: 0 }, { opacity: 1 }],
          { duration: 400, easing: 'ease-out' }
        );
      }, (pos / Math.max(order.length - 1, 1)) * amount);
    });
  }

  document.querySelectorAll('.js-words').forEach(revealWords);
  window.__replicaWords = revealWords;

  /* --------------------------- menu overlay ----------------------------- */

  var toggle = document.querySelector('.navigation_toggle');
  var modal = document.querySelector('.navigation_modal');

  function openMenu() {
    modal.hidden = false;
    modal.classList.add('is-opening');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { modal.classList.remove('is-opening'); });
    });
    document.body.classList.add('navigation-open');
    toggle.setAttribute('aria-expanded', 'true');
  }

  function closeMenu() {
    modal.classList.add('is-closing');
    setTimeout(function () {
      modal.classList.remove('is-closing');
      modal.hidden = true;
    }, 300);
    document.body.classList.remove('navigation-open');
    toggle.setAttribute('aria-expanded', 'false');
  }

  toggle.addEventListener('click', function () {
    document.body.classList.contains('navigation-open') ? closeMenu() : openMenu();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.body.classList.contains('navigation-open')) closeMenu();
  });
  modal.querySelector('.navigation_modal_backdrop').addEventListener('click', closeMenu);

  /* chip nav and search were removed — nothing to wire */

  /* --------------------------- custom cursor ---------------------------- */

  var cursor = document.querySelector('.custom-cursor');
  if (!cursor) return;  /* custom cursor removed */
  var cursorX = 0, cursorY = 0, raf = null;

  function moveCursor(e) {
    cursorX = e.clientX;
    cursorY = e.clientY;
    if (!raf) {
      raf = requestAnimationFrame(function () {
        cursor.style.transform = 'translate(' + cursorX + 'px,' + cursorY + 'px)';
        raf = null;
      });
    }
  }

  document.addEventListener('pointermove', moveCursor, { passive: true });
  document.addEventListener('pointerover', function (e) {
    cursor.classList.toggle('is-active', !!e.target.closest('[data-cursor]'));
  });
})();
