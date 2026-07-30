/**
 * Contact form validation + submission.
 *
 * This is the ONLY script that handles #contactForm submission (a second,
 * independent handler in form-success-handler.js used to also attach to
 * the same form and show a fake "Sent" animation regardless of whether
 * this handler's real submission succeeded or failed - that file has
 * been removed). Real-time field validation below is genuinely enforced
 * client-side; final submission goes to formsubmit.co, which is also a
 * real, working <form action> so it still works with JavaScript disabled.
 */

(function() {
    'use strict';

    const form = document.getElementById('contactForm');
    const formMessage = document.getElementById('formMessage');
    const submitBtn = document.getElementById('submitBtn');

    if (!form) {
        // Form not found - validation disabled
        return;
    }

    // Validation rules
    const validationRules = {
        contactName: {
            minLength: 2,
            maxLength: 50,
            pattern: /^[a-zA-Z\s'-]+$/,
            errorMsg: 'Please enter a valid name (2-50 characters, letters only)'
        },
        contactEmail: {
            pattern: /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i,
            errorMsg: 'Please enter a valid email address'
        },
        contactSubject: {
            minLength: 3,
            maxLength: 100,
            errorMsg: 'Subject must be between 3-100 characters'
        },
        contactMessage: {
            minLength: 10,
            maxLength: 1000,
            errorMsg: 'Message must be between 10-1000 characters'
        }
    };

    /**
     * Validate individual field
     */
    function validateField(field) {
        const fieldId = field.id;
        const rules = validationRules[fieldId];

        // Only the four tracked contact fields have rules - other inputs in
        // the form (the honeypot, formsubmit.co's hidden config fields, the
        // message-encryption demo's checkbox) aren't part of this validator.
        if (!rules) {
            return true;
        }

        const value = field.value.trim();
        const errorSpan = document.getElementById(fieldId.replace('contact', '').toLowerCase() + 'Error');

        // Clear previous error
        field.classList.remove('error', 'success');
        if (errorSpan) errorSpan.textContent = '';

        // Empty check
        if (!value) {
            if (field.hasAttribute('required')) {
                showFieldError(field, errorSpan, 'This field is required');
                return false;
            }
            return true;
        }

        // Pattern validation
        if (rules.pattern && !rules.pattern.test(value)) {
            showFieldError(field, errorSpan, rules.errorMsg);
            return false;
        }

        // Length validation
        if (rules.minLength && value.length < rules.minLength) {
            showFieldError(field, errorSpan, rules.errorMsg);
            return false;
        }

        if (rules.maxLength && value.length > rules.maxLength) {
            showFieldError(field, errorSpan, rules.errorMsg);
            return false;
        }

        // Success state
        field.classList.add('success');
        field.setAttribute('aria-invalid', 'false');
        return true;
    }

    /**
     * Show field error
     */
    function showFieldError(field, errorSpan, message) {
        field.classList.add('error');
        field.setAttribute('aria-invalid', 'true');
        if (errorSpan) {
            errorSpan.textContent = message;
            errorSpan.setAttribute('role', 'alert');
        }
    }

    /**
     * Show form message (success/error)
     */
    function showFormMessage(message, type = 'success') {
        if (!formMessage) return;

        formMessage.innerHTML = message.replace(/\n/g, '<br>');
        formMessage.className = `form-message form-message-${type}`;
        formMessage.style.display = 'block';
        formMessage.setAttribute('role', 'alert');
        formMessage.setAttribute('aria-live', 'assertive');

        // Scroll to message with offset for fixed header
        setTimeout(() => {
            const messageRect = formMessage.getBoundingClientRect();
            const offset = 100; // Account for fixed header
            
            if (messageRect.top < 0 || messageRect.bottom > window.innerHeight) {
                window.scrollTo({
                    top: formMessage.offsetTop - offset,
                    behavior: 'smooth'
                });
            }
        }, 100);

        // Auto-hide success messages after 8 seconds
        if (type === 'success') {
            setTimeout(() => {
                formMessage.style.display = 'none';
            }, 8000);
        }
        // Error messages stay visible until dismissed
    }

    /**
     * Reset form to initial state
     */
    function resetForm() {
        form.reset();
        
        // Clear all validation states
        const fields = form.querySelectorAll('input, textarea');
        fields.forEach(field => {
            field.classList.remove('error', 'success');
            field.removeAttribute('aria-invalid');
        });

        // Clear error messages
        document.querySelectorAll('.form-error').forEach(error => {
            error.textContent = '';
        });

        // Hide form message
        if (formMessage) {
            formMessage.style.display = 'none';
        }
    }

    // Simple client-side cooldown so a double-click (or someone spam-clicking
    // the button) can't fire multiple submissions. This is a UX safeguard,
    // not spam/abuse protection - formsubmit.co applies its own server-side
    // throttling and honeypot check on top of this.
    const SUBMIT_COOLDOWN_MS = 15000;
    let lastSubmitAt = 0;

    /**
     * Submit the form to formsubmit.co (see the form's action= attribute,
     * which is also the fallback used if JavaScript is unavailable).
     */
    async function submitForm(form) {
        const now = Date.now();
        if (now - lastSubmitAt < SUBMIT_COOLDOWN_MS) {
            const waitSeconds = Math.ceil((SUBMIT_COOLDOWN_MS - (now - lastSubmitAt)) / 1000);
            throw new Error(`Please wait ${waitSeconds}s before sending another message.`);
        }

        const ajaxAction = form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/');
        const response = await fetch(ajaxAction, {
            method: 'POST',
            headers: { Accept: 'application/json' },
            body: new FormData(form),
        });

        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }

        lastSubmitAt = now;
        return { message: "Message sent - I'll get back to you soon." };
    }

    // Real-time validation on blur - scoped to the tracked contact fields
    // only, not every input in the form (honeypot, hidden formsubmit.co
    // config fields, the message-encryption demo's checkbox, etc.)
    const fields = Array.from(form.querySelectorAll('input, textarea'))
        .filter(field => field.id in validationRules);
    fields.forEach(field => {
        field.addEventListener('blur', () => validateField(field));
        
        // Also validate on input for immediate feedback after first blur
        field.addEventListener('input', () => {
            if (field.classList.contains('error') || field.classList.contains('success')) {
                validateField(field);
            }
        });
    });

    // Form submission
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Validate all fields
        let isValid = true;
        fields.forEach(field => {
            if (!validateField(field)) {
                isValid = false;
            }
        });

        if (!isValid) {
            showFormMessage('❌ Please fix the errors above before submitting.', 'error');
            // Focus first error field
            const firstError = form.querySelector('.error');
            if (firstError) firstError.focus();
            return;
        }

        // Disable submit button during submission
        const originalBtnContent = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span>Sending...</span><i class="fas fa-spinner fa-spin"></i>';

        try {
            // Submit form
            const result = await submitForm(form);

            // Show success message
            showFormMessage(result.message, 'success');

            // Reset form after short delay
            setTimeout(resetForm, 2000);

        } catch (error) {
            // Silently fail - show user-friendly message below
            
            // Show user-friendly error message
            const errorMessage = error.message || 'An unexpected error occurred';
            showFormMessage(
                `❌ Failed to send message\n\n${errorMessage}\n\nPlease try again or contact me directly via email.`,
                'error'
            );
            
            // Keep form data so user doesn't lose their message
        } finally {
            // Always re-enable submit button
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnContent;
        }
    });

    // Prevent double submission
    form.addEventListener('submit', (e) => {
        if (submitBtn.disabled) {
            e.preventDefault();
        }
    });

    // Production: Console logging disabled
})();
