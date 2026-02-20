/* ========================================
   W-TAMASIL SHS - MAIN JAVASCRIPT FILE
   ======================================== */

// ========== DOCUMENT READY ==========
document.addEventListener('DOMContentLoaded', function() {
    initializeNavigation();
    initializeScrollAnimations();
    initializeModal();
    prefillFormData();
});

// ========== NAVIGATION FUNCTIONALITY ==========
function initializeNavigation() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    if (hamburger) {
        hamburger.addEventListener('click', toggleMenu);
    }

    // Close menu when a link is clicked
    const navLinks = document.querySelectorAll('.nav-menu a');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navMenu && navMenu.style.display === 'block') {
                navMenu.style.display = 'none';
            }
        });
    });

    // Close menu on window resize
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768 && navMenu) {
            navMenu.style.display = 'flex';
        }
    });
}

function toggleMenu() {
    const navMenu = document.querySelector('.nav-menu');
    if (navMenu) {
        navMenu.style.display = navMenu.style.display === 'block' ? 'none' : 'block';
    }
}

// ========== SCROLL ANIMATIONS ==========
function initializeScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'fadeInUp 0.6s ease forwards';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe all cards and sections
    const elements = document.querySelectorAll('.feature-card, .program-card, .testimonial-card, .facility-card, .leader-card');
    elements.forEach(el => {
        el.style.opacity = '0';
        observer.observe(el);
    });
}

// ========== MODAL FUNCTIONALITY ==========
function initializeModal() {
    const modal = document.getElementById('successModal');
    if (modal) {
        const closeBtn = document.querySelector('.close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                modal.style.display = 'none';
            });
        }

        window.addEventListener('click', (event) => {
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        });
    }
}

// ========== FORM DATA PERSISTENCE ==========
function prefillFormData() {
    const form = document.getElementById('applicationForm');
    if (form) {
        // Load saved data on page load
        loadFormData(form);

        // Save data on input change
        form.querySelectorAll('input, select, textarea').forEach(field => {
            field.addEventListener('change', () => {
                saveFormData(form);
            });
        });
    }
}

function saveFormData(form) {
    const formData = new FormData(form);
    const data = {};

    for (let [key, value] of formData.entries()) {
        data[key] = value;
    }

    localStorage.setItem('applicationFormData', JSON.stringify(data));
}

function loadFormData(form) {
    const savedData = localStorage.getItem('applicationFormData');
    if (savedData) {
        const data = JSON.parse(savedData);
        Object.keys(data).forEach(key => {
            const field = form.querySelector(`[name="${key}"]`);
            if (field) {
                if (field.type === 'checkbox' || field.type === 'radio') {
                    field.checked = data[key] === 'on';
                } else {
                    field.value = data[key];
                }
            }
        });
    }
}

// ========== COUNTER ANIMATION ==========
function animateCounters() {
    const counters = document.querySelectorAll('.stat-box h3');
    
    counters.forEach(counter => {
        const target = parseInt(counter.textContent);
        const increment = Math.ceil(target / 100);
        let current = 0;

        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            counter.textContent = current;
        }, 20);
    });
}

// ========== SMOOTH SCROLL FOR ANCHOR LINKS ==========
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// ========== FORM VALIDATION ==========
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePhone(phone) {
    const re = /^[0-9\-\+\s\(\)]{10,}$/;
    return re.test(phone.toString());
}

// ========== UTILITY FUNCTIONS ==========
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 2rem;
        background-color: ${type === 'success' ? '#27ae60' : '#e74c3c'};
        color: white;
        border-radius: 5px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ========== APPLY ACTIVE STATE TO NAV ==========
function setActiveNavLink() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-menu a');

    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage || (currentPage === '' && href === 'index.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

setActiveNavLink();

// ========== SCROLL TO TOP BUTTON ==========
function initializeScrollToTop() {
    const scrollBtn = document.scrollBtn;
    
    if (!scrollBtn) {
        const btn = document.createElement('button');
        btn.innerHTML = '<i class="fas fa-arrow-up"></i>';
        btn.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background-color: var(--primary-color);
            color: white;
            border: none;
            padding: 12px;
            border-radius: 50%;
            cursor: pointer;
            display: none;
            z-index: 999;
            font-size: 1rem;
            width: 40px;
            height: 40px;
            transition: all 0.3s ease;
        `;
        
        document.body.appendChild(btn);
        document.scrollBtn = btn;
    }

    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 300) {
            document.scrollBtn.style.display = 'block';
        } else {
            document.scrollBtn.style.display = 'none';
        }
    });

    document.scrollBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

initializeScrollToTop();

// ========== LAZY LOADING IMAGES ==========
function initializeLazyLoading() {
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.add('loaded');
                    observer.unobserve(img);
                }
            });
        });

        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }
}

initializeLazyLoading();

// ========== NUMBER INPUT FORMATTING ==========
function formatNumberInput(input) {
    input.addEventListener('input', function() {
        if (this.value < 0) this.value = 0;
        if (this.max && this.value > this.max) this.value = this.max;
    });
}

document.querySelectorAll('input[type="number"]').forEach(input => {
    formatNumberInput(input);
});

// ========== PASSWORD VISIBILITY TOGGLE ==========
function addPasswordToggle() {
    document.querySelectorAll('input[type="password"]').forEach(input => {
        const container = input.parentElement;
        const toggle = document.createElement('span');
        toggle.innerHTML = '<i class="fas fa-eye"></i>';
        toggle.style.cssText = `
            position: absolute;
            right: 10px;
            top: 50%;
            transform: translateY(-50%);
            cursor: pointer;
            color: var(--primary-color);
        `;
        
        container.style.position = 'relative';
        container.appendChild(toggle);

        toggle.addEventListener('click', () => {
            const type = input.type === 'password' ? 'text' : 'password';
            input.type = type;
            toggle.innerHTML = type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
        });
    });
}

addPasswordToggle();

// ========== KEYBOARD NAVIGATION ENHANCEMENT ==========
document.addEventListener('keydown', function(e) {
    // Close modal with Escape key
    const modal = document.getElementById('successModal');
    if (e.key === 'Escape' && modal && modal.style.display === 'block') {
        modal.style.display = 'none';
    }

    // Focus trap for modal
    if (modal && modal.style.display === 'block') {
        const focusableElements = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.key === 'Tab') {
            if (e.shiftKey) {
                if (document.activeElement === firstElement) {
                    lastElement.focus();
                    e.preventDefault();
                }
            } else {
                if (document.activeElement === lastElement) {
                    firstElement.focus();
                    e.preventDefault();
                }
            }
        }
    }
});

// ========== FORM FIELD FOCUS ANIMATIONS ==========
document.querySelectorAll('input, select, textarea').forEach(field => {
    field.addEventListener('focus', function() {
        this.parentElement.style.boxShadow = '0 0 8px rgba(30, 91, 168, 0.2)';
    });

    field.addEventListener('blur', function() {
        this.parentElement.style.boxShadow = 'none';
    });
});

// ========== COPY TO CLIPBOARD FUNCTIONALITY ==========
function addCopyToClipboard() {
    document.querySelectorAll('[data-copy]').forEach(element => {
        element.style.cursor = 'pointer';
        element.title = 'Click to copy';

        element.addEventListener('click', function() {
            const text = this.textContent;
            navigator.clipboard.writeText(text).then(() => {
                showNotification('Copied to clipboard!', 'success');
            }).catch(() => {
                showNotification('Failed to copy', 'error');
            });
        });
    });
}

addCopyToClipboard();

// ========== SMOOTH PAGE TRANSITIONS ==========
window.addEventListener('pageshow', function(event) {
    if (event.persisted) {
        document.body.style.opacity = '1';
    }
});

window.addEventListener('pagehide', function() {
    document.body.style.opacity = '0.5';
});

// ========== ANALYTICS TRACKING ==========
function trackPageView() {
    if (window.gtag) {
        gtag('config', 'GA_MEASUREMENT_ID', {
            'page_path': window.location.pathname,
            'page_title': document.title
        });
    }
}

trackPageView();

// ========== DYNAMIC YEAR IN FOOTER ==========
document.querySelectorAll('footer .footer-bottom').forEach(element => {
    const currentYear = new Date().getFullYear();
    element.textContent = element.textContent.replace(/\d{4}/, currentYear.toString());
});

// ========== PRINT FUNCTIONALITY ==========
window.printPage = function() {
    window.print();
};

// Log script loaded
console.log('W-TAMASIL SHS - Main Script Loaded Successfully');
