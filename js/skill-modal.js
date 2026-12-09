'use strict';

// Skill detail modal: clicking a skill chip shows its level/context in a modal.
document.addEventListener('DOMContentLoaded', function () {
    const skillChips = document.querySelectorAll('.skill-chip');
    const modal = document.getElementById('skill-modal');
    const modalTitle = document.getElementById('skill-modal-title');
    const modalLevel = document.getElementById('skill-modal-level-value');
    const modalContext = document.getElementById('skill-modal-context-value');
    const modalClose = document.getElementById('skill-modal-close');
    const modalBackdrop = document.getElementById('skill-modal-backdrop');

    if (!modal) return;
    const modalLevelRow = modalLevel.closest('.skill-modal-level');

    // Open modal on skill chip click
    skillChips.forEach((chip) => {
        chip.addEventListener('click', function (e) {
            e.stopPropagation();
            const skillName = this.textContent.trim();
            const skillLevel = this.dataset.skillLevel || '';
            const skillContext = this.dataset.skillContext || 'Learn by exploring the projects.';

            modalTitle.textContent = skillName;
            modalLevel.textContent = skillLevel;
            modalLevelRow.hidden = !skillLevel;
            modalContext.textContent = skillContext;

            modal.setAttribute('aria-hidden', 'false');
            modal.classList.add('skill-modal-open');
        });

        // Keyboard accessibility: Enter and Space to open
        chip.addEventListener('keypress', function (e) {
            if (chip.tagName !== 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                this.click();
            }
        });
    });

    // Close modal functions
    function closeModal() {
        modal.setAttribute('aria-hidden', 'true');
        modal.classList.remove('skill-modal-open');
    }

    modalClose.addEventListener('click', closeModal);
    modalBackdrop.addEventListener('click', closeModal);

    // Close on Escape key
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && modal.classList.contains('skill-modal-open')) {
            closeModal();
        }
    });
});
