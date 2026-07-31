'use strict';

/**
 * Rotates the "I build ___" phrase in the hero through a short list of
 * real, already-established focus areas. Respects prefers-reduced-motion
 * by just showing the first phrase and stopping there.
 */
(function () {
    const el = document.getElementById('hero-role-rotator');
    if (!el) return;

    const phrases = [
        'secure web applications',
        'cross-platform mobile apps',
        'real-time systems',
        'cybersecurity tools',
    ];

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let index = 0;
    const ROTATE_MS = 3200;

    setInterval(() => {
        index = (index + 1) % phrases.length;
        el.classList.remove('is-swapping');
        // Force reflow so the animation restarts even if the class was
        // still present from the previous swap.
        void el.offsetWidth;
        el.textContent = phrases[index];
        el.classList.add('is-swapping');
    }, ROTATE_MS);
})();
