// MGCASA ADVISORY LLP — Production Script

// Theme Initialization (Immediate to avoid flash)
const urlParams = new URLSearchParams(window.location.search);
const paramTheme = urlParams.get('theme');
const savedTheme = paramTheme || localStorage.getItem('mgcasa_theme') || 'dark';
document.documentElement.setAttribute('data-theme', savedTheme);

document.addEventListener('DOMContentLoaded', () => {
  // 0. Theme Toggle
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      const nextTheme = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', nextTheme);
      localStorage.setItem('mgcasa_theme', nextTheme);
    });
  }

  // 1. Sticky Header
  const header = document.querySelector('.header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 30) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // 2. Mobile Menu Toggle, Accessibility & Auto-Close
  const mobileToggle = document.querySelector('.mobile-toggle');
  const navLinks = document.querySelector('.nav-links');
  const setMobileNavState = (isOpen) => {
    if (!navLinks || !mobileToggle) return;
    navLinks.classList.toggle('active', isOpen);
    mobileToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    mobileToggle.setAttribute('aria-label', isOpen ? 'Close mobile navigation' : 'Open mobile navigation');
  };

  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !navLinks.classList.contains('active');
      setMobileNavState(willOpen);
    });

    // Close mobile menu when clicking any nav link
    document.querySelectorAll('.nav-links a').forEach(link => {
      link.addEventListener('click', () => {
        setMobileNavState(false);
      });
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
      if (!navLinks.contains(e.target) && !mobileToggle.contains(e.target)) {
        setMobileNavState(false);
      }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('active')) {
        setMobileNavState(false);
        mobileToggle.focus();
      }
    });
  }

  // 2.0 Accessible Tap Controls for Mobile Horizontal Carousels
  document.querySelectorAll('.swipe-hint[data-carousel-target]').forEach(hint => {
    const targetSelector = hint.getAttribute('data-carousel-target');
    const track = document.querySelector(targetSelector);
    if (!track) return;

    const prevBtn = hint.querySelector('.carousel-prev');
    const nextBtn = hint.querySelector('.carousel-next');
    const scrollStep = () => {
      const firstCard = track.firstElementChild;
      return firstCard ? firstCard.getBoundingClientRect().width + 14 : 280;
    };

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        track.scrollBy({ left: -scrollStep(), behavior: 'smooth' });
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        track.scrollBy({ left: scrollStep(), behavior: 'smooth' });
      });
    }
  });

  // 2.1 Mobile Segmented Pillar Toggle
  const pillarToggleBtns = document.querySelectorAll('.pillar-toggle-btn');
  pillarToggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      pillarToggleBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const targetId = btn.getAttribute('data-target');
      document.querySelectorAll('.pillar-card').forEach(card => {
        if (card.id === targetId) {
          card.classList.add('active-mobile-pillar');
        } else {
          card.classList.remove('active-mobile-pillar');
        }
      });
    });
  });

  // 2.2 Tech Stack Platform Filter Tabs
  const techTabs = document.querySelectorAll('.tech-tab-btn');
  const techPanels = document.querySelectorAll('.tech-panel');
  if (techTabs.length > 0) {
    techTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-tab');
        techTabs.forEach(t => t.classList.remove('active'));
        techPanels.forEach(p => p.classList.remove('active'));

        tab.classList.add('active');
        const activePanel = document.getElementById('tab-' + target);
        if (activePanel) {
          activePanel.classList.add('active');
        }
      });
    });
  }

  // 2.3 Interactive FAQ Accordion
  const faqItems = document.querySelectorAll('.faq-item');
  if (faqItems.length > 0) {
    faqItems.forEach(item => {
      const headerBtn = item.querySelector('.faq-header');
      if (headerBtn) {
        headerBtn.addEventListener('click', () => {
          const isCurrentlyActive = item.classList.contains('active');
          // Close other accordion panels for clean UX
          faqItems.forEach(other => {
            other.classList.remove('active');
            const btn = other.querySelector('.faq-header');
            if (btn) btn.setAttribute('aria-expanded', 'false');
          });

          if (!isCurrentlyActive) {
            item.classList.add('active');
            headerBtn.setAttribute('aria-expanded', 'true');
          }
        });
      }
    });
  }

  // 2.4 Auto Staggered Scroll Reveal System
  const gridSelectors = [
    '.pillars-grid',
    '.services-grid',
    '.industries-grid',
    '.platforms-grid',
    '.workflow-grid',
    '.differentiators-grid',
    '.faq-accordion-wrap'
  ];

  gridSelectors.forEach(selector => {
    document.querySelectorAll(selector).forEach(grid => {
      const children = Array.from(grid.children);
      children.forEach((child, idx) => {
        if (!child.classList.contains('reveal-on-scroll')) {
          child.classList.add('reveal-on-scroll');
        }
        child.style.setProperty('--delay', `${(idx % 4) * 80}ms`);
      });
    });
  });

  // Also section headers and split content
  document.querySelectorAll('.section-header, .about-content, .about-media-wrapper, .why-photo-side, .why-content-side, .contact-info-card, .consultation-form-card').forEach(el => {
    if (!el.classList.contains('reveal-on-scroll')) {
      el.classList.add('reveal-on-scroll');
    }
  });

  const revealElements = document.querySelectorAll('.reveal-on-scroll');
  if (revealElements.length > 0) {
    if ('IntersectionObserver' in window) {
      const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-visible');
            observer.unobserve(entry.target);
          }
        });
      }, {
        rootMargin: '0px 0px 80px 0px',
        threshold: 0.02
      });

      revealElements.forEach(el => revealObserver.observe(el));
    } else {
      // Fallback
      revealElements.forEach(el => el.classList.add('reveal-visible'));
    }

    // Safety fallback: reveal any element in viewport on scroll or load
    const checkVisibilityFallback = () => {
      const vh = window.innerHeight;
      revealElements.forEach(el => {
        if (!el.classList.contains('reveal-visible')) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= vh + 100) {
            el.classList.add('reveal-visible');
          }
        }
      });
    };
    window.addEventListener('scroll', checkVisibilityFallback, { passive: true });
    window.addEventListener('load', checkVisibilityFallback);
    setTimeout(checkVisibilityFallback, 250);
  }

  // 2.5 Smooth Interactive Mouse Hover Spotlight on Cards
  const interactiveCards = document.querySelectorAll(
    '.service-card, .platform-card, .diff-card, .pillar-card, .workflow-card, .stats-grid, .industry-card'
  );
  interactiveCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    }, { passive: true });

    card.addEventListener('mouseleave', () => {
      card.style.removeProperty('--mouse-x');
      card.style.removeProperty('--mouse-y');
    }, { passive: true });
  });

  // 3. Form Submission Handling (Connected to Google Sheets via Apps Script)
  const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbw34_WDvCstlonsd-i4mr8b0PQFSMTlSjMKZL0ysbDr7senjK1TAczVTVUgqvQxBE01/exec';
  const consultationForm = document.getElementById('consultation-form');
  if (consultationForm) {
    consultationForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = document.getElementById('client-name').value.trim();
      const company = document.getElementById('client-company').value.trim();
      const email = document.getElementById('client-email').value.trim();
      const phone = document.getElementById('client-phone').value.trim();
      const desk = document.getElementById('client-desk').value;
      const service = document.getElementById('client-service').value;
      const message = document.getElementById('client-message').value.trim();

      if (!name || !email || !phone) {
        showToast('Please fill in your name, email, and contact number.');
        return;
      }

      const submitBtn = consultationForm.querySelector('button[type="submit"]');
      const submitLabel = submitBtn ? submitBtn.querySelector('span') : null;
      const originalLabel = submitLabel ? submitLabel.textContent : '';

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.style.opacity = '0.75';
        submitBtn.style.cursor = 'wait';
      }
      if (submitLabel) {
        submitLabel.textContent = 'Submitting Request...';
      }

      try {
        await fetch(GOOGLE_SCRIPT_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ name, company, email, phone, desk, service, message })
        });

        showToast(`Thank you, ${name}! Your consultation request has been received. Our team will contact you shortly.`);
        consultationForm.reset();
      } catch (err) {
        showToast('Network error submitting request. Please try again or reach us on WhatsApp.');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.style.opacity = '';
          submitBtn.style.cursor = '';
        }
        if (submitLabel) {
          submitLabel.textContent = originalLabel;
        }
      }
    });
  }

  // Toast Notification Component
  function showToast(message) {
    let toast = document.getElementById('site-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'site-toast';
      toast.style.position = 'fixed';
      toast.style.bottom = '95px';
      toast.style.right = '28px';
      toast.style.zIndex = '9999';
      toast.style.background = '#13161c';
      toast.style.border = '1.5px solid #c59b49';
      toast.style.boxShadow = '0 12px 35px rgba(0,0,0,0.85), 0 0 25px rgba(197,155,73,0.3)';
      toast.style.borderRadius = '10px';
      toast.style.padding = '16px 22px';
      toast.style.color = '#ffffff';
      toast.style.fontSize = '0.92rem';
      toast.style.fontWeight = '600';
      toast.style.maxWidth = '380px';
      toast.style.lineHeight = '1.5';
      toast.style.transition = 'all 0.35s cubic-bezier(0.16, 1, 0.3, 1)';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(15px)';
    }, 4500);
  }
});
