// Form handling
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('registrationForm');
    const successMessage = document.getElementById('successMessage');

    // Smooth scroll to form
    window.scrollToForm = function(event) {
        event.preventDefault();
        const formCard = document.querySelector('.form-card');
        formCard.scrollIntoView({ behavior: 'smooth', block: 'center' });

        // Add a subtle highlight effect
        formCard.style.transition = 'box-shadow 0.3s ease';
        formCard.style.boxShadow = '0 0 0 4px rgba(99, 102, 241, 0.2)';
        setTimeout(() => {
            formCard.style.boxShadow = '';
        }, 2000);
    };

    // Form submission
    form.addEventListener('submit', function(event) {
        event.preventDefault();

        // Get form data
        const formData = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            company: document.getElementById('company').value,
            position: document.getElementById('position').value,
            gdpr: document.getElementById('gdpr').checked,
            timestamp: new Date().toISOString()
        };

        // Validate form
        if (!validateForm(formData)) {
            return;
        }

        // Show loading state
        const submitButton = form.querySelector('button[type="submit"]');
        const originalButtonText = submitButton.innerHTML;
        submitButton.disabled = true;
        submitButton.innerHTML = '<span class="btn-text">Odesílám...</span>';

        // Simulate API call (replace with actual backend integration)
        setTimeout(() => {
            // Log registration data (in production, send to backend)
            console.log('Registrace úspěšná:', formData);

            // Store in localStorage for demo purposes
            const registrations = JSON.parse(localStorage.getItem('webinarRegistrations') || '[]');
            registrations.push(formData);
            localStorage.setItem('webinarRegistrations', JSON.stringify(registrations));

            // Hide form and show success message
            form.style.display = 'none';
            successMessage.style.display = 'block';

            // Reset button state
            submitButton.disabled = false;
            submitButton.innerHTML = originalButtonText;

            // Send confirmation email (simulated)
            sendConfirmationEmail(formData.email);

            // Track conversion (integrate with analytics)
            trackConversion(formData);
        }, 1500);
    });

    // Form validation
    function validateForm(data) {
        // Name validation
        if (!data.name || data.name.trim().length < 2) {
            showError('Prosím, zadejte platné jméno a příjmení.');
            return false;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!data.email || !emailRegex.test(data.email)) {
            showError('Prosím, zadejte platnou emailovou adresu.');
            return false;
        }

        // GDPR validation
        if (!data.gdpr) {
            showError('Pro dokončení registrace musíte souhlasit se zpracováním osobních údajů.');
            return false;
        }

        return true;
    }

    // Show error message
    function showError(message) {
        // Create error element if it doesn't exist
        let errorDiv = document.querySelector('.error-message');
        if (!errorDiv) {
            errorDiv = document.createElement('div');
            errorDiv.className = 'error-message';
            errorDiv.style.cssText = `
                background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
                color: #991b1b;
                padding: 15px;
                border-radius: 8px;
                margin-bottom: 20px;
                border-left: 4px solid #dc2626;
                font-weight: 600;
            `;
            form.insertBefore(errorDiv, form.firstChild);
        }

        errorDiv.textContent = message;
        errorDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

        // Remove error after 5 seconds
        setTimeout(() => {
            errorDiv.remove();
        }, 5000);
    }

    // Simulate sending confirmation email
    function sendConfirmationEmail(email) {
        console.log(`Potvrzovací email odeslán na: ${email}`);
        // In production, this would make an API call to your backend
        // Example: fetch('/api/send-confirmation', { method: 'POST', body: JSON.stringify({ email }) })
    }

    // Track conversion for analytics
    function trackConversion(data) {
        // Google Analytics example
        if (typeof gtag !== 'undefined') {
            gtag('event', 'registration', {
                'event_category': 'webinar',
                'event_label': 'ai_automation_webinar',
                'value': 1
            });
        }

        // Facebook Pixel example
        if (typeof fbq !== 'undefined') {
            fbq('track', 'CompleteRegistration', {
                content_name: 'AI Automation Webinar',
                status: 'completed'
            });
        }

        console.log('Conversion tracked:', data);
    }

    // Add input animations
    const inputs = form.querySelectorAll('input, select');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.style.transform = 'translateX(2px)';
        });

        input.addEventListener('blur', function() {
            this.parentElement.style.transform = 'translateX(0)';
        });
    });

    // Add countdown timer (optional feature)
    addCountdownTimer();
});

// Countdown timer to webinar
function addCountdownTimer() {
    // Set webinar date (January 15, 2026, 18:00)
    const webinarDate = new Date('2026-01-15T18:00:00').getTime();

    function updateCountdown() {
        const now = new Date().getTime();
        const distance = webinarDate - now;

        if (distance < 0) {
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        // You can display this countdown somewhere on the page
        console.log(`Zbývá: ${days}d ${hours}h ${minutes}m ${seconds}s`);
    }

    // Update countdown every second (commented out to avoid console spam)
    // setInterval(updateCountdown, 1000);
    updateCountdown();
}

// Lazy loading optimization
if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    });

    document.querySelectorAll('.benefit-card, .faq-item').forEach(el => {
        observer.observe(el);
    });
}

// Print registered count (for social proof)
function displayRegistrationCount() {
    const registrations = JSON.parse(localStorage.getItem('webinarRegistrations') || '[]');
    const count = registrations.length + 127; // Base count for social proof

    // You can display this on the page
    console.log(`Počet registrací: ${count}`);
    return count;
}

// Initialize on page load
displayRegistrationCount();
