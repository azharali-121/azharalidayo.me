'use strict';

/**
 * Theme toggle: light / dark / system.
 *
 * The initial theme is already set before this file loads (see the
 * inline script in <head>, which reads localStorage synchronously to
 * avoid a flash of the wrong theme). This file owns everything after
 * first paint: the toggle button, system-preference change events, and
 * persisting an explicit user choice.
 *
 * data-theme values on <html>:
 *   "auto"  - no explicit choice yet; CSS follows prefers-color-scheme
 *   "light" - explicit user choice, overrides system preference
 *   "dark"  - explicit user choice, overrides system preference
 */
(function () {
    const STORAGE_KEY = 'theme';
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    function systemPrefersDark() {
        return media.matches;
    }

    function currentTheme() {
        const explicit = root.getAttribute('data-theme');
        if (explicit === 'light' || explicit === 'dark') return explicit;
        return systemPrefersDark() ? 'dark' : 'light';
    }

    function applyThemeColorMeta(theme) {
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) {
            meta.setAttribute('content', theme === 'dark' ? '#0b0f19' : '#ffffff');
        }
    }

    // Icon visibility is driven directly here rather than through a
    // [data-theme] CSS selector cascade - kept simple and easy to verify.
    function syncToggleIcons() {
        const isDark = currentTheme() === 'dark';
        document.querySelectorAll('.theme-toggle').forEach((btn) => {
            const sun = btn.querySelector('.icon-sun');
            const moon = btn.querySelector('.icon-moon');
            if (sun) sun.style.opacity = isDark ? '1' : '0';
            if (moon) moon.style.opacity = isDark ? '0' : '1';
            btn.setAttribute('aria-pressed', String(isDark));
        });
    }

    function setTheme(theme, persist) {
        root.setAttribute('data-theme', theme);
        applyThemeColorMeta(theme === 'auto' ? (systemPrefersDark() ? 'dark' : 'light') : theme);

        if (persist) {
            try {
                localStorage.setItem(STORAGE_KEY, theme);
            } catch (e) {
                // Storage unavailable (private mode, quota, etc.) - theme still
                // applies for this page view, it just won't persist.
            }
        }

        syncToggleIcons();
    }

    // Apply the correct theme-color meta value on load (the inline script
    // already set data-theme; this just syncs the derived meta tag).
    applyThemeColorMeta(currentTheme());

    // If the user hasn't made an explicit choice, follow system changes live.
    media.addEventListener('change', () => {
        if (root.getAttribute('data-theme') === 'auto') {
            applyThemeColorMeta(systemPrefersDark() ? 'dark' : 'light');
            syncToggleIcons();
        }
    });

    function toggleTheme() {
        setTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
    }

    function wireToggleButtons() {
        syncToggleIcons();
        document.querySelectorAll('.theme-toggle').forEach((btn) => {
            btn.addEventListener('click', toggleTheme);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', wireToggleButtons);
    } else {
        wireToggleButtons();
    }
})();
