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

        document.querySelectorAll('.theme-toggle').forEach((btn) => {
            btn.setAttribute('aria-pressed', String(currentTheme() === 'dark'));
        });
    }

    // Apply the correct theme-color meta value on load (the inline script
    // already set data-theme; this just syncs the derived meta tag).
    applyThemeColorMeta(currentTheme());

    // If the user hasn't made an explicit choice, follow system changes live.
    media.addEventListener('change', () => {
        if (root.getAttribute('data-theme') === 'auto') {
            applyThemeColorMeta(systemPrefersDark() ? 'dark' : 'light');
        }
    });

    function toggleTheme() {
        setTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
    }

    function wireToggleButtons() {
        document.querySelectorAll('.theme-toggle').forEach((btn) => {
            btn.setAttribute('aria-pressed', String(currentTheme() === 'dark'));
            btn.addEventListener('click', toggleTheme);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', wireToggleButtons);
    } else {
        wireToggleButtons();
    }
})();
