/**
 * Mobile Navigation Handler
 * Handles hamburger menu toggle and URL-based active state
 */

(function() {
    'use strict';

    function initMobileNav() {
        const navToggle = document.getElementById('nav-toggle');
        const navMenu = document.getElementById('nav-menu');
        if (!navToggle || !navMenu) return;

        const navLinks = navMenu.querySelectorAll('.nav-link');
        const mobileQuery = window.matchMedia('(max-width: 860px)');
        navToggle.type = 'button';

        function setMenuOpen(open) {
            const isOpen = mobileQuery.matches && open;
            const isHidden = mobileQuery.matches && !isOpen;

            navToggle.classList.toggle('active', isOpen);
            navMenu.classList.toggle('active', isOpen);
            navToggle.setAttribute('aria-expanded', String(isOpen));

            if (isHidden && navMenu.contains(document.activeElement)) {
                navToggle.focus({ preventScroll: true });
            }
            navMenu.setAttribute('aria-hidden', String(isHidden));
            navLinks.forEach(link => {
                link.tabIndex = isHidden ? -1 : 0;
            });
            document.body.classList.toggle('mobile-nav-open', isOpen);
        }

        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        navLinks.forEach(link => {
            const isCurrent = !link.hasAttribute('download') && link.getAttribute('href') === currentPage;
            link.classList.toggle('active', isCurrent);
            if (isCurrent) {
                link.setAttribute('aria-current', 'page');
            } else {
                link.removeAttribute('aria-current');
            }

            link.addEventListener('click', () => {
                if (mobileQuery.matches) setMenuOpen(false);
            });
        });

        navToggle.addEventListener('click', event => {
            const open = !navMenu.classList.contains('active');
            setMenuOpen(open);
            if (open && mobileQuery.matches && event.detail === 0) {
                navLinks[0]?.focus({ preventScroll: true });
            }
        });

        document.addEventListener('click', event => {
            if (navMenu.classList.contains('active') &&
                !navMenu.contains(event.target) && !navToggle.contains(event.target)) {
                setMenuOpen(false);
            }
        });

        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && navMenu.classList.contains('active')) {
                navToggle.focus({ preventScroll: true });
                setMenuOpen(false);
            }
        });

        setMenuOpen(false);
        mobileQuery.addEventListener('change', () => setMenuOpen(false));

        // Navbar scroll state + scroll progress indicator
        const navbar = document.querySelector('.navbar');
        const progressBar = document.getElementById('scroll-progress');
        let scrollTicking = false;

        function updateOnScroll() {
            if (navbar) {
                navbar.classList.toggle('scrolled', window.scrollY > 50);
            }
            if (progressBar) {
                const doc = document.documentElement;
                const scrollable = doc.scrollHeight - doc.clientHeight;
                const pct = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
                progressBar.style.width = Math.min(100, Math.max(0, pct)) + '%';
            }
            scrollTicking = false;
        }

        if (navbar || progressBar) {
            updateOnScroll();
            window.addEventListener('scroll', () => {
                if (!scrollTicking) {
                    window.requestAnimationFrame(updateOnScroll);
                    scrollTicking = true;
                }
            });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initMobileNav);
    } else {
        initMobileNav();
    }

    // Production: Console logging disabled
})();

