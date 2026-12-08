/* MGCASA Advisory LLP — Progressive Enhancement & Interactive Motion Engine */

document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ------------------------------------------------------------------------
     1. Footer Year & Once-Per-Session Skippable Intro Overlay
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const introOverlay = document.getElementById('intro-overlay');
  const introSkipBtn = document.getElementById('intro-skip');
  const dismissIntro = () => {
    if (!introOverlay || introOverlay.classList.contains('is-leaving')) return;
    introOverlay.classList.add('is-leaving');
    root.classList.remove('has-intro');
    try { sessionStorage.setItem('mgcasa_intro_seen', '1'); } catch (_) {}
    setTimeout(() => { introOverlay.style.display = 'none'; }, 420);
  };
  if (root.classList.contains('has-intro') && introOverlay && !reducedMotion) {
    const introTimer = setTimeout(dismissIntro, 950);
    introSkipBtn?.addEventListener('click', () => { clearTimeout(introTimer); dismissIntro(); });
    introOverlay.addEventListener('click', e => { if (e.target === introOverlay) { clearTimeout(introTimer); dismissIntro(); } });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('has-intro')) { clearTimeout(introTimer); dismissIntro(); } });
  } else if (introOverlay) {
    root.classList.remove('has-intro');
  }

  /* ------------------------------------------------------------------------
     2. Theme Toggle with View Transitions API Circular Reveal
     ------------------------------------------------------------------------ */
  const themeToggleBtn = document.getElementById('theme-toggle');
  const setTheme = (value, save = false) => {
    const theme = value === 'light' ? 'light' : 'dark';
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#FFFFFF' : '#0A0A0A');
    themeToggleBtn?.setAttribute('aria-pressed', String(theme === 'light'));
    if (save) {
      try { localStorage.setItem('mgcasa_theme', theme); } catch (_) {}
    }
  };
  setTheme(root.dataset.theme || 'dark');

  themeToggleBtn?.addEventListener('click', event => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    const rect = themeToggleBtn.getBoundingClientRect();
    const x = event.clientX || (rect.left + rect.width / 2);
    const y = event.clientY || (rect.top + rect.height / 2);
    root.style.setProperty('--tx', `${Math.round(x)}px`);
    root.style.setProperty('--ty', `${Math.round(y)}px`);

    if (!reducedMotion && typeof document.startViewTransition === 'function') {
      document.startViewTransition(() => setTheme(next, true));
    } else {
      setTheme(next, true);
    }
  });

  /* ------------------------------------------------------------------------
     3. Desktop "More" Dropdown + Mobile Full-Height Slide-In Sheet
     ------------------------------------------------------------------------ */
  const dropdownBtn = document.querySelector('.nav-dropdown-btn');
  const dropdownMenu = document.getElementById('nav-more-menu');
  const closeDropdown = () => {
    if (!dropdownBtn || !dropdownMenu) return;
    dropdownBtn.setAttribute('aria-expanded', 'false');
    dropdownMenu.hidden = true;
  };
  dropdownBtn?.addEventListener('click', e => {
    e.stopPropagation();
    const open = dropdownBtn.getAttribute('aria-expanded') === 'true';
    dropdownBtn.setAttribute('aria-expanded', String(!open));
    dropdownMenu.hidden = open;
    if (!open) dropdownMenu.querySelector('a')?.focus();
  });
  dropdownMenu?.querySelectorAll('a').forEach(a => a.addEventListener('click', closeDropdown));
  document.addEventListener('click', e => {
    if (dropdownMenu && !dropdownMenu.hidden && !e.target.closest('.nav-dropdown')) closeDropdown();
  });

  const nav = document.getElementById('nav-menu');
  const menuBtn = document.querySelector('.mobile-toggle');
  const closeNavBtn = document.getElementById('nav-close');
  const backdrop = document.getElementById('nav-backdrop');
  const mobileNavMQ = matchMedia('(max-width: 1024px)');
  let returnFocus = null;

  const isMobileNav = () => mobileNavMQ.matches;

  const closeMenu = () => {
    if (!nav || !menuBtn) return;
    nav.classList.remove('active');
    if (isMobileNav()) {
      nav.hidden = true;
      nav.inert = true;
    }
    if (backdrop) backdrop.hidden = true;
    document.body.classList.remove('menu-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open mobile navigation');
    if (returnFocus && typeof returnFocus.focus === 'function') returnFocus.focus();
    returnFocus = null;
  };

  const openMenu = () => {
    if (!nav || !menuBtn) return;
    returnFocus = document.activeElement;
    nav.hidden = false;
    nav.inert = false;
    requestAnimationFrame(() => nav.classList.add('active'));
    if (backdrop) backdrop.hidden = false;
    document.body.classList.add('menu-open');
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.setAttribute('aria-label', 'Close mobile navigation');
    closeNavBtn?.focus();
  };

  const syncMenuViewport = () => {
    if (!nav) return;
    closeDropdown();
    if (isMobileNav()) {
      if (!nav.classList.contains('active')) {
        nav.hidden = true;
        nav.inert = true;
      }
    } else {
      nav.classList.remove('active');
      nav.hidden = false;
      nav.inert = false;
      if (backdrop) backdrop.hidden = true;
      document.body.classList.remove('menu-open');
      menuBtn?.setAttribute('aria-expanded', 'false');
    }
  };
  syncMenuViewport();
  mobileNavMQ.addEventListener('change', syncMenuViewport);

  menuBtn?.addEventListener('click', () => (nav.classList.contains('active') ? closeMenu() : openMenu()));
  closeNavBtn?.addEventListener('click', closeMenu);
  backdrop?.addEventListener('click', closeMenu);
  nav?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { if (isMobileNav()) closeMenu(); }));

  // Swipe-right gesture to dismiss mobile drawer
  let touchStartX = 0;
  let touchStartY = 0;
  nav?.addEventListener('touchstart', e => {
    if (!isMobileNav() || !nav.classList.contains('active')) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });
  nav?.addEventListener('touchend', e => {
    if (!isMobileNav() || !nav.classList.contains('active')) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = Math.abs(e.changedTouches[0].clientY - touchStartY);
    if (dx > 56 && dx > dy * 1.35) closeMenu();
  }, { passive: true });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeDropdown();
      if (nav?.classList.contains('active')) closeMenu();
    }
    if (e.key === 'Tab' && nav?.classList.contains('active') && isMobileNav()) {
      const focusables = [...nav.querySelectorAll('a:not([hidden]), button:not([hidden])')].filter(el => el.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* ------------------------------------------------------------------------
     4. Unified Scroll Engine: Progress, Header, Back-to-Top, Bottom Bar
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const backToTopBtn = document.getElementById('back-to-top');
  const mobileBar = document.getElementById('mobile-action-bar');
  const contactSection = document.getElementById('contact');
  const faqSection = document.getElementById('faqs');
  let contactInView = false;
  let faqActiveInView = false;
  let lastScrollY = window.scrollY;
  let scrolledDownHide = false;
  let scrollRaf = null;

  const updateMobileBarVisibility = () => {
    if (!mobileBar) return;
    const shouldHide = scrolledDownHide || contactInView || faqActiveInView;
    mobileBar.classList.toggle('is-hidden', shouldHide);
  };

  if ('IntersectionObserver' in window && contactSection) {
    const contactObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.target === contactSection) contactInView = entry.isIntersecting;
        if (entry.target === faqSection) {
          faqActiveInView = entry.isIntersecting && Boolean(faqSection.querySelector('.faq-item.active'));
        }
      });
      updateMobileBarVisibility();
    }, { threshold: 0.15 });
    contactObserver.observe(contactSection);
    if (faqSection) contactObserver.observe(faqSection);
  }

  const handleScrollFrame = () => {
    scrollRaf = null;
    const y = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    root.style.setProperty('--scroll-progress', String(Math.min(1, Math.max(0, y / maxScroll))));
    header?.classList.toggle('scrolled', y > 24);

    if (backToTopBtn) backToTopBtn.hidden = y < 480;

    const delta = y - lastScrollY;
    if (y <= 80) {
      scrolledDownHide = false;
    } else if (delta > 14) {
      scrolledDownHide = true;
    } else if (delta < -10) {
      scrolledDownHide = false;
    }
    lastScrollY = y;
    updateMobileBarVisibility();
  };

  handleScrollFrame();
  window.addEventListener('scroll', () => {
    if (!scrollRaf) scrollRaf = requestAnimationFrame(handleScrollFrame);
  }, { passive: true });

  backToTopBtn?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  });

  /* ------------------------------------------------------------------------
     5. Active Section Scroll-Spy, Hero Particles Pause & Workflow Connector
     ------------------------------------------------------------------------ */
  const spyLinks = [...document.querySelectorAll('[data-spy]')];
  if ('IntersectionObserver' in window && spyLinks.length) {
    const spyObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        spyLinks.forEach(link => link.classList.toggle('is-current', link.dataset.spy === id));
      });
    }, { rootMargin: '-30% 0px -55% 0px', threshold: 0.01 });
    document.querySelectorAll('main section[id]').forEach(sec => spyObserver.observe(sec));
  }

  const heroSec = document.getElementById('home');
  const heroParticles = document.querySelector('.hero-particles');
  if (heroSec && heroParticles && 'IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      heroParticles.classList.toggle('is-paused', !entries[0].isIntersecting);
    }, { threshold: 0.05 }).observe(heroSec);
  }

  const workflowSec = document.getElementById('workflow');
  const connectorFill = document.getElementById('workflow-connector-fill');
  if (workflowSec && connectorFill && 'IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) root.style.setProperty('--connector-progress', '1');
    }, { threshold: 0.28 }).observe(workflowSec);
  }

  /* ------------------------------------------------------------------------
     6. Staggered Scroll Reveals (IntersectionObserver Fallback)
     ------------------------------------------------------------------------ */
  const revealNodes = [...document.querySelectorAll(
    '.pillars-grid > *, .services-grid > *, .industries-grid > *, .platforms-grid > *, .workflow-grid > *, .differentiators-grid > *, .testimonials-grid > *, .faq-item'
  )];

  const revealNode = node => {
    node.classList.add('reveal-visible');
    const cleanup = e => {
      if (e.propertyName === 'opacity' || reducedMotion) {
        node.classList.remove('reveal-on-scroll', 'reveal-visible');
        node.style.removeProperty('--delay');
        node.removeEventListener('transitionend', cleanup);
      }
    };
    node.addEventListener('transitionend', cleanup);
  };

  if (reducedMotion) {
    revealNodes.forEach(n => n.classList.add('reveal-visible'));
  } else {
    revealNodes.forEach((node, idx) => {
      node.classList.add('reveal-on-scroll');
      node.style.setProperty('--delay', `${(idx % 4) * 55}ms`);
    });
    if ('IntersectionObserver' in window) {
      const revealObs = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            revealNode(entry.target);
            revealObs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.05, rootMargin: '0px 0px 80px 0px' });
      revealNodes.forEach(n => revealObs.observe(n));
    } else {
      revealNodes.forEach(revealNode);
    }
  }

  /* ------------------------------------------------------------------------
     7. Hero Cadence Switcher & 2-Question Quick Desk Finder (.audience-route)
     ------------------------------------------------------------------------ */
  const cadenceCopy = {
    global: 'Month-end close, AP/AR & multi-currency reconciliations for US, UK, CA & AU books.',
    india: 'Structured monthly GSTR-1/3B, quarterly TDS returns, direct tax & MCA/ROC compliance calendars.'
  };
  const cadenceReadout = document.getElementById('cadence-readout');
  document.querySelectorAll('.cadence-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.cadence-tab').forEach(t => {
        const active = t === btn;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      if (cadenceReadout) cadenceReadout.textContent = cadenceCopy[btn.dataset.cadence] || cadenceCopy.global;
    });
  });

  const deskSelect = document.getElementById('client-desk');
  const serviceSelect = document.getElementById('client-service');
  const routeDesk = (deskVal, serviceVal) => {
    if (deskSelect && deskVal) deskSelect.value = deskVal;
    if (serviceSelect && serviceVal) serviceSelect.value = serviceVal;
    saveDraft();
    if (deskVal && deskVal.includes('Indian')) {
      document.querySelector('.pillar-toggle-btn[data-target="domestic-pillar"]')?.click();
    } else if (deskVal && deskVal.includes('International')) {
      document.querySelector('.pillar-toggle-btn[data-target="global-pillar"]')?.click();
    }
  };

  document.querySelectorAll('.audience-route').forEach(link => {
    link.addEventListener('click', () => routeDesk(link.dataset.desk, link.dataset.service));
  });

  // 2-question interactive selector
  const selectorState = { region: 'intl', need: 'books' };
  const selectorLabel = document.getElementById('selector-desk-label');
  const selectorRouteBtn = document.getElementById('selector-route-btn');
  const resolveRecommendation = () => {
    const isIndia = selectorState.region === 'india' || (selectorState.region === 'both' && (selectorState.need === 'tax' || selectorState.need === 'audit'));
    const desk = isIndia ? 'Indian Accounting & Tax Compliance' : 'International Outsourced Accounting';
    const serviceMap = {
      books: 'Bookkeeping & Reconciliation',
      tax: isIndia ? 'GST Advisory & Compliance' : 'Direct Tax & Income Tax',
      audit: selectorState.need === 'audit' && isIndia ? 'Audit & Assurance Support' : 'Corporate / LLP Secretarial',
      cfo: 'Virtual CFO / MIS Reporting'
    };
    const service = serviceMap[selectorState.need] || 'Bookkeeping & Reconciliation';
    if (selectorLabel) selectorLabel.textContent = `${desk} — ${service}`;
    if (selectorRouteBtn) {
      selectorRouteBtn.dataset.desk = desk;
      selectorRouteBtn.dataset.service = service;
    }
  };
  document.querySelectorAll('.selector-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      const q = pill.dataset.q;
      selectorState[q] = pill.dataset.val;
      document.querySelectorAll(`.selector-pill[data-q="${q}"]`).forEach(b => b.classList.toggle('active', b === pill));
      resolveRecommendation();
    });
  });

  /* ------------------------------------------------------------------------
     8. Mobile Pillar Segmented Switcher
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.pillar-toggle-btn').forEach(button => {
    button.addEventListener('click', () => {
      document.querySelectorAll('.pillar-toggle-btn').forEach(b => {
        const active = b === button;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      document.querySelectorAll('.pillar-card').forEach(card => {
        card.classList.toggle('active-mobile-pillar', card.id === button.dataset.target);
      });
    });
  });

  /* ------------------------------------------------------------------------
     9. Services Accordion ONLY on Mobile (<= 768px) — Zero Carousel Conflict
     ------------------------------------------------------------------------ */
  const mobileServicesMQ = matchMedia('(max-width: 768px)');
  const serviceCards = [...document.querySelectorAll('.service-card')];
  serviceCards.forEach((card, index) => {
    const title = card.querySelector('.service-name');
    const body = card.querySelector('.service-body');
    const footer = card.querySelector('.service-footer');
    if (!title || !body || !footer) return;

    const panelId = `service-panel-${index + 1}`;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'service-toggle';
    btn.id = `service-toggle-${index + 1}`;
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', panelId);
    btn.textContent = title.textContent.trim();
    title.before(btn);

    const summary = document.createElement('p');
    summary.className = 'service-summary';
    summary.textContent = `${body.textContent.trim().split(',')[0]}.`;
    btn.after(summary);

    body.id = panelId;

    btn.addEventListener('click', () => {
      const opening = btn.getAttribute('aria-expanded') !== 'true';
      serviceCards.forEach(other => {
        const b = other.querySelector('.service-toggle');
        const bd = other.querySelector('.service-body');
        const ft = other.querySelector('.service-footer');
        if (!b || !bd || !ft) return;
        const expanded = other === card && opening;
        b.setAttribute('aria-expanded', String(expanded));
        bd.hidden = !expanded;
        ft.hidden = !expanded;
      });
    });
  });

  const syncServiceAccordion = () => {
    const mobile = mobileServicesMQ.matches;
    serviceCards.forEach((card, index) => {
      const btn = card.querySelector('.service-toggle');
      const bd = card.querySelector('.service-body');
      const ft = card.querySelector('.service-footer');
      if (!btn || !bd || !ft) return;
      if (mobile) {
        const expanded = index === 0;
        btn.setAttribute('aria-expanded', String(expanded));
        bd.hidden = !expanded;
        ft.hidden = !expanded;
      } else {
        btn.setAttribute('aria-expanded', 'true');
        bd.hidden = false;
        ft.hidden = false;
      }
    });
  };
  syncServiceAccordion();
  mobileServicesMQ.addEventListener('change', syncServiceAccordion);

  /* ------------------------------------------------------------------------
     10. Workflow Mobile Snap-Scroll Carousel + Dots Sync
     ------------------------------------------------------------------------ */
  const workflowTrack = document.getElementById('workflow-carousel');
  const workflowCards = [...document.querySelectorAll('#workflow-carousel .workflow-card')];
  const workflowDots = [...document.querySelectorAll('.workflow-pagination .carousel-dot')];
  const wfPrev = document.querySelector('.workflow-pagination .carousel-prev');
  const wfNext = document.querySelector('.workflow-pagination .carousel-next');

  let wfManualLockUntil = 0;
  const setActiveDot = idx => {
    workflowDots.forEach((d, i) => {
      const active = i === idx;
      d.classList.toggle('active', active);
      d.setAttribute('aria-pressed', String(active));
    });
  };

  const scrollWorkflowTo = idx => {
    const clamped = Math.max(0, Math.min(workflowCards.length - 1, idx));
    const card = workflowCards[clamped];
    if (card && workflowTrack) {
      wfManualLockUntil = Date.now() + 550;
      setActiveDot(clamped);
      workflowTrack.scrollTo({ left: card.offsetLeft - workflowTrack.offsetLeft, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  workflowDots.forEach((dot, idx) => dot.addEventListener('click', () => scrollWorkflowTo(idx)));
  wfPrev?.addEventListener('click', () => {
    const cur = workflowDots.findIndex(d => d.classList.contains('active'));
    scrollWorkflowTo(Math.max(0, cur - 1));
  });
  wfNext?.addEventListener('click', () => {
    const cur = workflowDots.findIndex(d => d.classList.contains('active'));
    scrollWorkflowTo(Math.min(workflowCards.length - 1, cur + 1));
  });

  if (workflowTrack && workflowCards.length) {
    let wfScrollTimer = null;
    workflowTrack.addEventListener('scroll', () => {
      if (Date.now() < wfManualLockUntil) return;
      clearTimeout(wfScrollTimer);
      wfScrollTimer = setTimeout(() => {
        const curLeft = workflowTrack.scrollLeft + workflowTrack.offsetLeft;
        let closest = 0;
        let bestDist = Infinity;
        workflowCards.forEach((c, i) => {
          const d = Math.abs(c.offsetLeft - curLeft);
          if (d < bestDist) { bestDist = d; closest = i; }
        });
        setActiveDot(closest);
      }, 60);
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     11. Tech Stack Accessible Tabs (Keyboard Arrows / Home / End + inert)
     ------------------------------------------------------------------------ */
  const tabs = [...document.querySelectorAll('.tech-tab-btn')];
  const panels = [...document.querySelectorAll('.tech-panel')];
  const activateTab = btn => {
    const targetId = `tab-${btn.dataset.tab}`;
    tabs.forEach(t => {
      const active = t === btn;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', String(active));
      t.tabIndex = active ? 0 : -1;
    });
    panels.forEach(p => {
      const show = p.id === targetId;
      p.classList.toggle('active', show);
      p.hidden = !show;
      p.inert = !show;
    });
  };
  tabs.forEach((t, i) => {
    t.tabIndex = t.classList.contains('active') ? 0 : -1;
    t.addEventListener('click', () => activateTab(t));
    t.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); const n = tabs[(i + 1) % tabs.length]; n.focus(); activateTab(n); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); const n = tabs[(i - 1 + tabs.length) % tabs.length]; n.focus(); activateTab(n); }
      if (e.key === 'Home') { e.preventDefault(); tabs[0].focus(); activateTab(tabs[0]); }
      if (e.key === 'End') { e.preventDefault(); const last = tabs[tabs.length - 1]; last.focus(); activateTab(last); }
    });
  });

  /* ------------------------------------------------------------------------
     12. FAQs One-at-a-Time Accordion
     ------------------------------------------------------------------------ */
  const faqItems = [...document.querySelectorAll('.faq-item')];
  faqItems.forEach(item => {
    const headerBtn = item.querySelector('.faq-header');
    headerBtn?.addEventListener('click', () => {
      const opening = !item.classList.contains('active');
      faqItems.forEach(other => {
        const active = other === item && opening;
        other.classList.toggle('active', active);
        other.querySelector('.faq-header')?.setAttribute('aria-expanded', String(active));
      });
      faqActiveInView = Boolean(document.querySelector('.faq-item.active'));
      updateMobileBarVisibility();
    });
  });

  /* ------------------------------------------------------------------------
     13. Desktop Subtle Pointer Glow, Magnetic CTA & 3D Card Tilt (rAF)
     ------------------------------------------------------------------------ */
  if (finePointer && !reducedMotion) {
    let hoverRaf = null;
    document.addEventListener('pointermove', e => {
      if (hoverRaf) return;
      hoverRaf = requestAnimationFrame(() => {
        hoverRaf = null;
        const surf = e.target.closest('.spotlight-surface');
        if (surf) {
          const r = surf.getBoundingClientRect();
          surf.style.setProperty('--mx', `${Math.round(e.clientX - r.left)}px`);
          surf.style.setProperty('--my', `${Math.round(e.clientY - r.top)}px`);
        }
      });
    }, { passive: true });

    document.querySelectorAll('.magnetic-target').forEach(btn => {
      btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width - 0.5) * 8;
        const y = ((e.clientY - r.top) / r.height - 0.5) * 8;
        btn.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });

    document.querySelectorAll('.tilt-card').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const rx = (((e.clientY - r.top) / r.height) - 0.5) * -3;
        const ry = (((e.clientX - r.left) / r.width) - 0.5) * 3;
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  /* ------------------------------------------------------------------------
     14. Resilient Consultation Form (Draft Persistence, Honeypot, 10s Timeout, WhatsApp Fallback)
     ------------------------------------------------------------------------ */
  const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycby55ehAuYaG1DJSUF7VqLh9lxKI-eQoYFoYf4K7Vkd3EuBLst6o5dvfxqyYluUv2ovz/exec';
  const DRAFT_KEY = 'mgcasa_form_draft';
  const form = document.getElementById('consultation-form');
  const formStatus = document.getElementById('form-status');
  const submitBtn = document.getElementById('form-submit-btn');
  const submitLabel = submitBtn?.querySelector('.btn-label');
  const whatsappFallbackBtn = document.getElementById('whatsapp-fallback-btn');
  const fields = {
    name: document.getElementById('client-name'),
    company: document.getElementById('client-company'),
    email: document.getElementById('client-email'),
    phone: document.getElementById('client-phone'),
    desk: document.getElementById('client-desk'),
    service: document.getElementById('client-service'),
    message: document.getElementById('client-message'),
    honeypot: document.getElementById('client-website')
  };

  function saveDraft() {
    if (!form) return;
    try {
      const draft = {
        name: fields.name?.value || '',
        company: fields.company?.value || '',
        email: fields.email?.value || '',
        phone: fields.phone?.value || '',
        desk: fields.desk?.value || '',
        service: fields.service?.value || '',
        message: fields.message?.value || ''
      };
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch (_) {}
  }

  // Restore saved draft if available
  try {
    const saved = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || 'null');
    if (saved) {
      if (saved.name && fields.name) fields.name.value = saved.name;
      if (saved.company && fields.company) fields.company.value = saved.company;
      if (saved.email && fields.email) fields.email.value = saved.email;
      if (saved.phone && fields.phone) fields.phone.value = saved.phone;
      if (saved.desk && fields.desk) fields.desk.value = saved.desk;
      if (saved.service && fields.service) fields.service.value = saved.service;
      if (saved.message && fields.message) fields.message.value = saved.message;
    }
  } catch (_) {}

  ['name', 'company', 'email', 'phone', 'desk', 'service', 'message'].forEach(key => {
    const el = fields[key];
    if (!el) return;
    el.addEventListener('input', saveDraft);
    el.addEventListener('change', saveDraft);
  });

  const buildWhatsAppUrl = () => {
    const lines = [
      'Hello CA Ankush, I would like to request a consultation:',
      fields.name?.value.trim() ? `Name: ${fields.name.value.trim()}` : null,
      fields.company?.value.trim() ? `Entity: ${fields.company.value.trim()}` : null,
      fields.email?.value.trim() ? `Email: ${fields.email.value.trim()}` : null,
      fields.phone?.value.trim() ? `Phone: ${fields.phone.value.trim()}` : null,
      fields.desk?.value ? `Desk: ${fields.desk.value}` : null,
      fields.service?.value ? `Requirement: ${fields.service.value}` : null,
      fields.message?.value.trim() ? `Notes: ${fields.message.value.trim()}` : null
    ].filter(Boolean);
    return `https://wa.me/918657564492?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  whatsappFallbackBtn?.addEventListener('click', () => {
    window.open(buildWhatsAppUrl(), '_blank', 'noopener,noreferrer');
  });

  const setFieldError = (input, errorText) => {
    const errEl = document.getElementById(`${input.id}-error`);
    if (errEl) errEl.textContent = errorText;
    input.setAttribute('aria-invalid', String(Boolean(errorText)));
    return Boolean(errorText);
  };

  form?.addEventListener('submit', async event => {
    event.preventDefault();
    if (!submitBtn || !formStatus) return;

    // Silent drop if honeypot bot trap is filled
    if (fields.honeypot && fields.honeypot.value.trim() !== '') {
      formStatus.dataset.state = 'success';
      formStatus.textContent = 'Thank you. Your consultation request has been received.';
      form.reset();
      return;
    }

    const checks = [
      [fields.name, v => (v.length >= 2 ? '' : 'Enter your full name.')],
      [fields.email, v => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Enter a valid email address.')],
      [fields.phone, v => (v.replace(/\D/g, '').length >= 7 ? '' : 'Enter a valid phone or WhatsApp number.')],
      [fields.message, v => (v.length >= 8 ? '' : 'Add a brief description of your requirement.')]
    ];

    let firstInvalid = null;
    checks.forEach(([input, validate]) => {
      if (!input) return;
      const err = validate(input.value.trim());
      if (setFieldError(input, err) && !firstInvalid) firstInvalid = input;
    });

    if (firstInvalid) {
      formStatus.dataset.state = 'error';
      formStatus.textContent = 'Please check the highlighted fields before sending.';
      firstInvalid.focus();
      return;
    }

    submitBtn.disabled = true;
    submitBtn.classList.remove('is-sent');
    submitBtn.classList.add('is-sending');
    if (submitLabel) submitLabel.textContent = 'Sending consultation request...';
    formStatus.dataset.state = '';
    formStatus.textContent = '';

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      const payload = {
        name: fields.name.value.trim(),
        company: fields.company?.value.trim() || 'Not specified',
        email: fields.email.value.trim(),
        phone: fields.phone.value.trim(),
        desk: fields.desk?.value || '',
        service: fields.service?.value || '',
        message: fields.message.value.trim()
      };

      await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      submitBtn.classList.remove('is-sending');
      submitBtn.classList.add('is-sent');
      if (submitLabel) submitLabel.textContent = 'Request Dispatched';
      formStatus.dataset.state = 'success';
      formStatus.textContent = 'Thank you. Your enquiry has been dispatched to CA Ankush’s team. For urgent turnaround or instant confirmation, you can also tap "Send on WhatsApp instead" below.';
      try { sessionStorage.removeItem(DRAFT_KEY); } catch (_) {}
      setTimeout(() => {
        submitBtn.classList.remove('is-sent');
        if (submitLabel) submitLabel.textContent = 'Submit Consultation Request';
      }, 4500);
    } catch (err) {
      clearTimeout(timeoutId);
      submitBtn.classList.remove('is-sending', 'is-sent');
      if (submitLabel) submitLabel.textContent = 'Submit Consultation Request';
      formStatus.dataset.state = 'error';
      formStatus.textContent = err.name === 'AbortError'
        ? 'The request timed out after 10 seconds. Your details are still saved—please tap "Send on WhatsApp instead" below for direct delivery.'
        : 'Could not reach the submission service. Your entered details are preserved—please tap "Send on WhatsApp instead" or email CA.ankush@mgcasaadvisory.com.';
    } finally {
      submitBtn.disabled = false;
      formStatus.focus();
    }
  });
});
