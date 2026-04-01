/**
 * CAVNAS — Hero Carousel
 * main.js
 *
 * Controls three synchronized image sliders (left, center, right).
 * Auto-advances every 4 s; supports arrow buttons, dot indicators,
 * and touch/swipe on mobile.
 */

(function () {
  'use strict';

  /* ── Config ── */
  const TOTAL_SLIDES  = 3;
  const AUTO_INTERVAL = 6000;          // ms between auto-slides
  const PAUSE_ON_HOVER = true;

  /* ── State ── */
  let current  = 0;
  let timer    = null;
  let isAnimating = false;

  /* ── DOM refs ── */
  const tracks = [
    document.getElementById('trackLeft'),
    document.getElementById('trackCenter'),
    document.getElementById('trackRight'),
  ];

  const dots    = document.querySelectorAll('.hero__dot');
  const btnPrev = document.getElementById('heroPrev');
  const btnNext = document.getElementById('heroNext');
  const stage   = document.querySelector('.hero__stage');

  /* ════════════════════════════════════
     CORE: go to slide N
  ════════════════════════════════════ */
  function goTo(index, direction) {
    if (isAnimating) return;
    isAnimating = true;

    /* Clamp & wrap */
    const next = ((index % TOTAL_SLIDES) + TOTAL_SLIDES) % TOTAL_SLIDES;

    /* Move all three tracks */
    tracks.forEach(function (track) {
      if (!track) return;
      track.style.transform = 'translateX(-' + (next * 100) + '%)';
    });

    /* Update dots */
    dots.forEach(function (dot, i) {
      dot.classList.toggle('hero__dot--active', i === next);
    });

    current = next;

    /* Allow next transition after CSS duration (720 ms) */
    setTimeout(function () {
      isAnimating = false;
    }, 750);
  }

  function next()  { goTo(current + 1); }
  function prev()  { goTo(current - 1); }

  /* ════════════════════════════════════
     AUTO-PLAY
  ════════════════════════════════════ */
  function startAuto() {
    stopAuto();
    timer = setInterval(next, AUTO_INTERVAL);
  }

  function stopAuto() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  /* ════════════════════════════════════
     ARROW BUTTONS
  ════════════════════════════════════ */
  if (btnNext) {
    btnNext.addEventListener('click', function () {
      next();
      startAuto();             /* restart timer on manual interaction */
    });
  }

  if (btnPrev) {
    btnPrev.addEventListener('click', function () {
      prev();
      startAuto();
    });
  }

  /* ════════════════════════════════════
     DOT BUTTONS
  ════════════════════════════════════ */
  dots.forEach(function (dot) {
    dot.addEventListener('click', function () {
      const idx = parseInt(dot.getAttribute('data-idx'), 10);
      goTo(idx);
      startAuto();
    });
  });

  /* ════════════════════════════════════
     PAUSE ON HOVER
  ════════════════════════════════════ */
  if (PAUSE_ON_HOVER && stage) {
    stage.addEventListener('mouseenter', stopAuto);
    stage.addEventListener('mouseleave', startAuto);
  }

  /* ════════════════════════════════════
     TOUCH / SWIPE (mobile)
  ════════════════════════════════════ */
  var touchStartX = 0;
  var touchEndX   = 0;
  var SWIPE_THRESHOLD = 50;

  if (stage) {
    stage.addEventListener('touchstart', function (e) {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    stage.addEventListener('touchend', function (e) {
      touchEndX = e.changedTouches[0].screenX;
      var delta = touchStartX - touchEndX;

      if (Math.abs(delta) > SWIPE_THRESHOLD) {
        if (delta > 0) {
          next();
        } else {
          prev();
        }
        startAuto();
      }
    }, { passive: true });
  }

  /* ════════════════════════════════════
     KEYBOARD NAVIGATION
  ════════════════════════════════════ */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { next(); startAuto(); }
    if (e.key === 'ArrowLeft')  { prev(); startAuto(); }
  });

  /* ════════════════════════════════════
     INIT
  ════════════════════════════════════ */
  function init() {
    /* Make sure tracks exist before starting */
    if (!tracks[0]) {
      console.warn('CAVNAS carousel: slider tracks not found.');
      return;
    }

    /* Set initial position explicitly */
    goTo(0);
    startAuto();

    console.info('CAVNAS carousel initialised — ' + TOTAL_SLIDES + ' slides.');
  }

  /* Run after DOM is ready */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();