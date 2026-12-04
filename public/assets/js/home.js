/**
 * Cropodile — Home Page Hero Parallax (Desktop fine pointer & motion allowed only)
 */
(function () {
  'use strict';

  function initHeroParallax() {
    const hero = document.querySelector('.hero');
    const scene = document.querySelector('.hero-scene');
    if (!hero || !scene) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (prefersReduced || !finePointer) return;

    let rafId = null;
    let targetX = 0;
    let targetY = 0;

    function applyTransform() {
      scene.style.transform = `translate3d(${targetX.toFixed(1)}px, ${targetY.toFixed(1)}px, 0)`;
      rafId = null;
    }

    hero.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const rect = hero.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      targetX = nx * 14;
      targetY = ny * 10;
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyTransform);
      }
    });

    hero.addEventListener('pointerleave', () => {
      targetX = 0;
      targetY = 0;
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyTransform);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHeroParallax);
  } else {
    initHeroParallax();
  }
})();
