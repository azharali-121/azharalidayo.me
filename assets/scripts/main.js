/**
 * Azhar Ali Portfolio - Main JavaScript File
 * This file organizes the loading and initialization of all script components
 */

document.addEventListener('DOMContentLoaded', () => {
    // header-animations.js, accessibility.js, seo-enhancements.js,
    // performance.js, and (on the pages that need them) skill-tooltips.js /
    // testimonials.js are already loaded via each page's own <script> tags -
    // this used to load every one of them a second time here, which is what
    // caused the "already declared" SyntaxErrors and the two unrelated
    // scripts running on pages that never needed them. Nothing to load
    // dynamically any more; each page's static tags are the single source
    // of truth for what it needs.

    // Initialize Vanta.js background
    initializeVantaBackground();

    // Initialize other UI components
    initializeUI();
});

/**
 * Initialize Vanta.js background effect
 */
function initializeVantaBackground() {
    // This is now handled directly in the HTML for better performance
    // Production: Console logging disabled
}

/**
 * Initialize UI components
 */
function initializeUI() {
    // Initialize intersection observers for animations
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    document.querySelectorAll('.reveal, .fade-in, .slide-in').forEach(el => {
        observer.observe(el);
    });
}

