/* MGCASA Advisory LLP — Progressive Enhancement & Interactive Motion Engine */

document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const mobileNavMQ = matchMedia('(max-width: 1024px)');
  const mobileDockMQ = matchMedia('(max-width: 768px)');

  /* ------------------------------------------------------------------------
     1. Footer Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const marquee = document.querySelector('.country-marquee');
  if (marquee) {
    marquee.setAttribute('data-marquee-ready', '');
    const marketGroup = marquee.querySelector('.marquee-group');
    if (marketGroup && 'ResizeObserver' in window && !reducedMotion) {
      new ResizeObserver(([entry]) => {
        const rate = mobileDockMQ.matches ? 36 : 48;
        const width = entry.borderBoxSize?.[0]?.inlineSize ?? marketGroup.offsetWidth;
        if (width > 0) marquee.style.setProperty('--marquee-speed', `${width / rate}s`);
      }).observe(marketGroup, { box: 'border-box' });
    }
    if ('IntersectionObserver' in window) {
      marquee.classList.add('offscreen');
      new IntersectionObserver(([entry]) => {
        marquee.classList.toggle('offscreen', !entry.isIntersecting);
      }).observe(marquee);
    }
  }

  /* ------------------------------------------------------------------------
     2. Immediate Theme Toggle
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
  setTheme(root.dataset.theme || 'light');

  themeToggleBtn?.addEventListener('click', () => {
    setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
  });

  /* ------------------------------------------------------------------------
     3. Navigation Dropdowns + Mobile Full-Height Slide-In Sheet
     ------------------------------------------------------------------------ */
  const dropdowns = [...document.querySelectorAll('.nav-dropdown')].map(wrapper => ({
    wrapper,
    button: wrapper.querySelector('.nav-dropdown-btn'),
    menu: wrapper.querySelector('.nav-dropdown-menu')
  })).filter(({ button, menu }) => button && menu);
  let openDropdown = null;
  let dropdownMode = null;
  let hoverCloseTimer;
  const canHoverNav = event => event.pointerType === 'mouse' && !mobileNavMQ.matches;
  const cancelHoverClose = () => clearTimeout(hoverCloseTimer);
  const closeDropdown = (restoreFocus = false) => {
    cancelHoverClose();
    if (!openDropdown) return;
    const { button, menu } = openDropdown;
    openDropdown = null;
    dropdownMode = null;
    button.setAttribute('aria-expanded', 'false');
    menu.hidden = true;
    if (restoreFocus) button.focus({ preventScroll: true });
  };
  const showDropdown = (dropdown, mode) => {
    closeDropdown();
    openDropdown = dropdown;
    dropdownMode = mode;
    dropdown.button.setAttribute('aria-expanded', 'true');
    dropdown.menu.hidden = false;
  };
  const keyboardInPanel = () => openDropdown?.menu.contains(document.activeElement)
    && document.activeElement.matches(':focus-visible');
  dropdowns.forEach(dropdown => {
    const { wrapper, button } = dropdown;
    button.addEventListener('pointerenter', event => {
      if (!canHoverNav(event) || keyboardInPanel()) return;
      cancelHoverClose();
      if (openDropdown !== dropdown) showDropdown(dropdown, 'hover');
    });
    wrapper.addEventListener('pointerenter', event => {
      if (canHoverNav(event) && openDropdown === dropdown) cancelHoverClose();
    });
    wrapper.addEventListener('pointerleave', event => {
      if (!canHoverNav(event) || openDropdown !== dropdown || dropdownMode !== 'hover') return;
      cancelHoverClose();
      hoverCloseTimer = setTimeout(() => {
        if (openDropdown === dropdown && dropdownMode === 'hover' && !keyboardInPanel()) closeDropdown();
      }, 180);
    });
    button.addEventListener('click', event => {
      if (openDropdown === dropdown) {
        if (dropdownMode === 'hover' && event.detail > 0) {
          cancelHoverClose();
          dropdownMode = 'click';
          return;
        }
        closeDropdown();
        return;
      }
      showDropdown(dropdown, 'click');
    });
  });
  const closeDropdownOutside = event => {
    if (openDropdown && !openDropdown.wrapper.contains(event.target)) closeDropdown();
  };
  document.addEventListener('click', closeDropdownOutside);
  document.addEventListener('focusin', event => {
    // A pointer may be moving to another drawer control below this panel.
    // Let its click land before collapsing the panel and moving that control.
    if (event.target.matches?.(':focus-visible')) closeDropdownOutside(event);
  });

  const nav = document.getElementById('nav-menu');
  const menuBtn = document.querySelector('.mobile-toggle');
  const closeNavBtn = document.getElementById('nav-close');
  const backdrop = document.getElementById('nav-backdrop');
  let returnFocus = null;

  const isMobileNav = () => mobileNavMQ.matches;
  const drawerBackground = [...document.querySelectorAll(
    '.skip-link, .brand-logo, .nav-actions, #main-content, .footer, #back-to-top'
  )];
  const setDrawerBackground = open => {
    drawerBackground.forEach(el => { el.inert = open; });
  };
  const menuIsOpen = () => menuBtn?.getAttribute('aria-expanded') === 'true';

  const closeMenu = (restoreFocus = true) => {
    if (!nav || !menuBtn) return;
    closeDropdown();
    nav.classList.remove('active');
    if (isMobileNav()) {
      nav.hidden = true;
      nav.inert = true;
    }
    if (backdrop) backdrop.hidden = true;
    document.body.classList.remove('menu-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open mobile navigation');
    setDrawerBackground(false);
    updateMobileBarVisibility();
    if (restoreFocus && returnFocus) returnFocus.focus({ preventScroll: true });
    returnFocus = null;
  };

  const openMenu = () => {
    if (!nav || !menuBtn) return;
    returnFocus = menuBtn;
    nav.hidden = false;
    nav.inert = false;
    nav.classList.add('active');
    if (backdrop) backdrop.hidden = false;
    document.body.classList.add('menu-open');
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.setAttribute('aria-label', 'Close mobile navigation');
    closeNavBtn?.focus({ preventScroll: true });
    nav.scrollTop = 0;
    setDrawerBackground(true);
    updateMobileBarVisibility();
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
      menuBtn?.setAttribute('aria-label', 'Open mobile navigation');
      setDrawerBackground(false);
      returnFocus = null;
      if (typeof window.requestAnimationFrame === 'function') requestAnimationFrame(updateMobileBarVisibility);
    }
  };
  syncMenuViewport();
  mobileNavMQ.addEventListener('change', syncMenuViewport);

  menuBtn?.addEventListener('click', () => (menuIsOpen() ? closeMenu() : openMenu()));
  closeNavBtn?.addEventListener('click', closeMenu);
  backdrop?.addEventListener('click', closeMenu);
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.hasAttribute('data-nav-service')) revealNavService(link.hash);
    const desk = link.dataset.navDesk;
    if (desk) document.querySelector(`.pillar-toggle-btn[data-target="${desk}"]`)?.click();
    closeDropdown();
    if (isMobileNav()) closeMenu(false);
  }));
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href^="#"]');
    if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    // Pointer navigation should scroll, not flash a focus ring around a whole section.
    if (event.detail && !link.classList.contains('skip-link')) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
    target.focus({ preventScroll: true });
  });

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
      if (openDropdown) {
        e.preventDefault();
        closeDropdown(true);
        return;
      }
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
  const siteFooter = document.querySelector('footer.footer');
  const heroPrimary = document.querySelector('.hero-primary-cta');
  let heroPrimaryInView = Boolean(heroPrimary);
  let contactInView = false;
  let footerInView = false;
  let scrollRaf = null;
  const progress = document.getElementById('scroll-progress');
  let maxScroll = 1;
  let previousDockVisibility = null;
  let dockHiddenForReading = false;
  let dockScrollAnchor = Math.max(0, window.scrollY);

  function updateDockScrollState(position) {
    const y = Math.max(0, position);
    if (!mobileDockMQ.matches || y < 96) {
      dockHiddenForReading = false;
      dockScrollAnchor = y;
    } else if (dockHiddenForReading) {
      dockScrollAnchor = Math.max(dockScrollAnchor, y);
      if (dockScrollAnchor - y >= 24) {
        dockHiddenForReading = false;
        dockScrollAnchor = y;
      }
    } else {
      dockScrollAnchor = Math.min(dockScrollAnchor, y);
      if (y - dockScrollAnchor >= 52) {
        dockHiddenForReading = true;
        dockScrollAnchor = y;
      }
    }
  }
  mobileDockMQ.addEventListener('change', () => {
    dockHiddenForReading = false;
    dockScrollAnchor = Math.max(0, window.scrollY);
    updateMobileBarVisibility();
  });


  function updateMobileBarVisibility() {
    if (!mobileBar) return;
    const editing = document.activeElement?.matches('#consultation-form input, #consultation-form select, #consultation-form textarea');
    const reading = dockHiddenForReading && !mobileBar.contains(document.activeElement);
    const hide = contactInView || footerInView || heroPrimaryInView || menuIsOpen() || editing || reading;
    if (hide === previousDockVisibility) return;
    previousDockVisibility = hide;
    mobileBar.classList.toggle('is-hidden', hide);
    mobileBar.inert = hide;
  }

  if (heroPrimary && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      heroPrimaryInView = entry.intersectionRatio >= .7;
      updateMobileBarVisibility();
    }, { threshold: .7 }).observe(heroPrimary);
  } else {
    heroPrimaryInView = false;
  }

  if ('IntersectionObserver' in window) {
    const contactObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.target === contactSection) contactInView = entry.isIntersecting;
        if (entry.target === siteFooter) footerInView = entry.isIntersecting;
      }
      updateMobileBarVisibility();
    }, { threshold: 0 });
    if (contactSection) contactObserver.observe(contactSection);
    if (siteFooter) {
      siteFooter.setAttribute('data-dock-managed', '');
      contactObserver.observe(siteFooter);
    }
  }
  mobileBar?.addEventListener('focusout', () => requestAnimationFrame(updateMobileBarVisibility));
  contactSection?.addEventListener('focusin', updateMobileBarVisibility);
  contactSection?.addEventListener('focusout', () => requestAnimationFrame(updateMobileBarVisibility));

  const handleScrollFrame = () => {
    scrollRaf = null;
    const y = window.scrollY;
    updateDockScrollState(y);
    progress?.style.setProperty('--scroll-progress', String(Math.min(1, Math.max(0, y / maxScroll))));
    header?.classList.toggle('scrolled', y > 24);

    if (backToTopBtn && !mobileDockMQ.matches && backToTopBtn.hidden !== (y < 480)) {
      backToTopBtn.hidden = y < 480;
    }

    updateMobileBarVisibility();
  };

  const queueScrollFrame = () => {
    if (!scrollRaf) scrollRaf = requestAnimationFrame(handleScrollFrame);
  };
  const measureScroll = () => {
    maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    queueScrollFrame();
  };
  measureScroll();
  window.addEventListener('resize', measureScroll, { passive: true });
  window.addEventListener('scroll', queueScrollFrame, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(measureScroll).observe(document.body);

  backToTopBtn?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  });

  /* ------------------------------------------------------------------------
     5. Active Section Scroll-Spy, Hero Photography & Workflow Connector
     ------------------------------------------------------------------------ */
  const spyLinks = [...document.querySelectorAll('[data-spy]')];
  if ('IntersectionObserver' in window && spyLinks.length) {
    const spyObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        spyLinks.forEach(link => {
          const current = link.dataset.spy === id;
          link.classList.toggle('is-current', current);
          if (current) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-30% 0px -55% 0px', threshold: 0.01 });
    document.querySelectorAll('main section[id]').forEach(sec => spyObserver.observe(sec));
  }

  const heroSec = document.getElementById('home');
  const heroBackdrop = document.getElementById('hero-backdrop');
  const photoControls = heroSec?.querySelector('.hero-background-controls');
  if (heroBackdrop && photoControls) {
    const slides = [...heroBackdrop.querySelectorAll('.hero-slide')];
    const dots = [...photoControls.querySelectorAll('.hero-photo-dot')];
    const readyImages = new Map();
    const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
    const photoInterval = 6000;
    let inView = true;
    let photoTimer;
    let index = 0;
    let selection = 0;

    const loadPhoto = slide => {
      if (!slide.dataset.photo) return Promise.resolve(true);
      if (!readyImages.has(slide)) {
        const img = new Image();
        img.alt = '';
        img.decoding = 'async';
        img.sizes = '100vw';
        img.srcset = slide.dataset.photoSet;
        img.src = slide.dataset.photo;
        slide.replaceChildren(img);
        const ready = img.decode().then(() => true, () => {
          readyImages.delete(slide);
          return false;
        });
        readyImages.set(slide, ready);
      }
      return readyImages.get(slide);
    };
    const heroCarouselMQ = matchMedia('(min-width: 769px) and (min-aspect-ratio: 6/5) and (hover: hover) and (pointer: fine)');
    const canRotate = () => heroCarouselMQ.matches && inView && !document.hidden && !motionPreference.matches;
    const schedulePhoto = () => {
      clearTimeout(photoTimer);
      if (canRotate()) {
        photoTimer = setTimeout(() => showPhoto((index + 1) % slides.length, true), photoInterval);
      }
    };
    const showPhoto = async (next, automatic = false) => {
      clearTimeout(photoTimer);
      const pending = ++selection;
      // Keep the current image visible while decoding, skipping failed photos on autoplay.
      while (next !== index) {
        const ready = await loadPhoto(slides[next]);
        if (selection !== pending || (automatic && !canRotate())) return;
        if (ready) {
          heroBackdrop.querySelector('.is-previous')?.classList.remove('is-previous');
          slides[index].classList.replace('is-active', 'is-previous');
          slides[next].classList.add('is-active');
          dots[index].setAttribute('aria-pressed', 'false');
          dots[next].setAttribute('aria-pressed', 'true');
          index = next;
          break;
        }
        if (!automatic) break;
        next = (next + 1) % slides.length;
      }
      schedulePhoto();
    };
    dots.forEach((dot, next) => dot.addEventListener('click', () => showPhoto(next)));
    motionPreference.addEventListener('change', schedulePhoto);
    heroCarouselMQ.addEventListener('change', () => {
      if (!heroCarouselMQ.matches) showPhoto(0);
      else schedulePhoto();
    });
    document.addEventListener('visibilitychange', schedulePhoto);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        schedulePhoto();
      }).observe(heroBackdrop);
    }
    schedulePhoto();
    photoControls.hidden = false;
  }

  /* First-screen entrance, scroll-linked backdrop, and one-time reveals. */
  if (heroSec && !reducedMotion) {
    if (window.scrollY < 32 && (!location.hash || location.hash === '#home')) {
      heroSec.classList.add('is-opening');
    }

    if ('IntersectionObserver' in window) {
      const openingObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          const block = entry.target;
          if (entry.intersectionRatio < .12) return;
          block.classList.add('is-entering');
          openingObserver.unobserve(block);
        });
      }, { threshold: .12 });
      document.querySelectorAll('.opening-rise, .text-reveal:not(.hero-title)')
        .forEach(block => openingObserver.observe(block));
      const supportsWordTimeline = CSS.supports('view-timeline-name: --word-heading')
        && CSS.supports('animation-range: cover 1% cover 2%');
      if (!supportsWordTimeline) {
        document.querySelectorAll('.word-reveal').forEach(block => openingObserver.observe(block));
      }
    }
  }

  // The document scrolls normally; highlight the row crossing the reading line.
  const engagement = document.getElementById('workflow');
  const engagementSteps = [...(engagement?.querySelectorAll('.engagement-step') ?? [])];
  const engagementLinks = [...(engagement?.querySelectorAll('.engagement-jump a') ?? [])];
  if (engagementSteps.length) {
    let active = -1;
    let frame = 0;
    const engagementPhoto = engagement.querySelector('.engagement-photo');
    const photoStage = engagementPhoto?.querySelector('.engagement-photo-stage');
    const desktopPhoto = matchMedia('(min-width: 900px)');
    let photoRequest = 0;
    const syncEngagementPhoto = async index => {
      const request = ++photoRequest;
      if (!engagementPhoto || !desktopPhoto.matches || index < 0) return;
      const step = engagementSteps[index];
      const original = step?.querySelector('.engagement-step-photo');
      const currentPhoto = engagementPhoto.querySelector('img');
      if (!original || !currentPhoto || original.getAttribute('src') === currentPhoto.getAttribute('src')) return;
      const next = new Image(880, 495);
      next.alt = original.alt;
      next.decoding = 'async';
      next.sizes = currentPhoto.sizes;
      next.srcset = original.srcset;
      next.src = original.getAttribute('src');
      try {
        await next.decode();
      } catch (_) {
        return; // Keep the last good image if this file cannot be decoded.
      }
      if (request !== photoRequest || !desktopPhoto.matches) return;
      next.className = 'engagement-photo-arrive';
      currentPhoto.replaceWith(next);
      if (photoStage) photoStage.textContent = step.querySelector('h3').textContent;
    };
    const updateEngagement = () => {
      frame = 0;
      const line = Math.max(144, innerHeight * .38);
      const list = engagementSteps[0].parentElement.getBoundingClientRect();
      if (list.top > innerHeight || list.bottom < 0) return;
      let index = 0;
      for (let i = 1; i < engagementSteps.length; i++) {
        if (engagementSteps[i].getBoundingClientRect().top > line) break;
        index = i;
      }
      if (index === active) return;
      active = index;
      engagementSteps.forEach((step, i) => {
        step.classList.toggle('is-current', i === index);
        step.classList.toggle('is-past', i < index);
        if (i === index) engagementLinks[i]?.setAttribute('aria-current', 'step');
        else engagementLinks[i]?.removeAttribute('aria-current');
      });
      syncEngagementPhoto(index);
    };
    const queueEngagement = () => {
      if (!frame) frame = requestAnimationFrame(updateEngagement);
    };
    window.addEventListener('scroll', queueEngagement, { passive: true });
    window.addEventListener('resize', queueEngagement, { passive: true });
    window.addEventListener('hashchange', queueEngagement);
    desktopPhoto.addEventListener('change', () => syncEngagementPhoto(active));
    queueEngagement();
  }

  /* ------------------------------------------------------------------------
     6. Staggered Scroll Reveals (IntersectionObserver Fallback)
     ------------------------------------------------------------------------ */
  if (finePointer && !mobileNavMQ.matches && !reducedMotion && 'IntersectionObserver' in window && !window.CSS?.supports('animation-timeline: view()')) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('reveal-enter');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.05, rootMargin: '0px 0px 40px 0px' });

    document.querySelectorAll(
      '.practice-gallery > *, .pillars-grid > *, .services-grid > *, .industries-grid > *, .platforms-grid > *, .differentiators-grid > *, .faq-item'
    ).forEach(node => revealObserver.observe(node));
  }

  /* ------------------------------------------------------------------------
     7. Practice Desk & Service Enquiry Routing (.audience-route)
     ------------------------------------------------------------------------ */
  const deskSelect = document.getElementById('client-desk');
  const serviceSelect = document.getElementById('client-service');
  const routeDesk = (deskVal, serviceVal) => {
    if (deskSelect && deskVal) deskSelect.value = deskVal;
    if (serviceSelect && (serviceVal || deskVal)) serviceSelect.value = serviceVal || '';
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
  // Show concise previews on phones; keep full detail open on wider screens.
  const adaptiveDetails = document.querySelectorAll('.adaptive-details');
  const syncDetailLayout = () => {
    adaptiveDetails.forEach(details => { details.open = !mobileDockMQ.matches; });
  };
  syncDetailLayout();
  mobileDockMQ.addEventListener('change', syncDetailLayout);

  document.querySelector('.pillars-section')?.setAttribute('data-desk-ready', '');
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

  const gallery = document.getElementById('practice-gallery');
  const galleryActions = document.querySelector('.practice-gallery-actions');
  if (gallery && galleryActions) {
    const [prev, next] = galleryActions.querySelectorAll('button');
    const syncGallery = () => {
      prev.setAttribute('aria-disabled', String(gallery.scrollLeft <= 2));
      next.setAttribute('aria-disabled', String(gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 2));
    };
    for (const button of [prev, next]) {
      button.addEventListener('click', () => {
        if (button.getAttribute('aria-disabled') === 'true') return;
        const [first, second] = gallery.children;
        const increment = second.offsetLeft - first.offsetLeft;
        gallery.scrollBy({ left: Number(button.dataset.galleryMove) * increment, behavior: 'auto' });
      });
    }
    gallery.addEventListener('scroll', syncGallery, { passive: true });
    if ('ResizeObserver' in window) new ResizeObserver(syncGallery).observe(gallery);
    galleryActions.hidden = false;
    syncGallery();
  }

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
    const label = document.createElement('span');
    label.className = 'service-toggle-label';
    const illustration = card.querySelector('.service-icon')?.cloneNode(true);
    if (illustration) label.append(illustration);
    label.append(title.textContent.trim());
    btn.append(label);
    const icon = document.createElement('span');
    icon.className = 'service-toggle-icon';
    icon.setAttribute('aria-hidden', 'true');
    btn.append(icon);
    title.before(btn);
    card.classList.add('service-enhanced');
    body.id = panelId;
    footer.id = `${panelId}-actions`;
    btn.setAttribute('aria-controls', `${panelId} ${footer.id}`);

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
    serviceCards.forEach(card => {
      const btn = card.querySelector('.service-toggle');
      const bd = card.querySelector('.service-body');
      const ft = card.querySelector('.service-footer');
      if (!btn || !bd || !ft) return;
      if (mobile) {
        const expanded = false;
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

  const serviceBrowse = document.querySelector('.service-browse');
  if (serviceBrowse && serviceCards.length) {
    const filterButtons = [...serviceBrowse.querySelectorAll('[data-service-filter]')];
    const resultCount = serviceBrowse.querySelector('.service-result-count');
    const serviceGrid = document.getElementById('services-grid');
    const categorySelect = document.createElement('select');
    categorySelect.className = 'service-category-select form-control';
    categorySelect.setAttribute('aria-label', 'Filter services by category');
    categorySelect.setAttribute('aria-controls', 'services-grid');
    filterButtons.forEach(button => {
      categorySelect.add(new Option(button.dataset.serviceFilter === 'all' ? 'All services' : button.textContent.trim(), button.dataset.serviceFilter));
    });
    serviceBrowse.prepend(categorySelect);

    const applyServiceFilter = (category) => {
      let visible = 0;
      categorySelect.value = category;
      filterButtons.forEach(option => option.setAttribute('aria-pressed', String(option.dataset.serviceFilter === category)));
      serviceCards.forEach(card => {
        card.hidden = category !== 'all' && card.dataset.serviceCategory !== category;
        if (!card.hidden) visible++;
      });
      syncServiceAccordion();
      serviceGrid?.setAttribute('data-filtered', '');
      resultCount.textContent = `${visible} ${visible === 1 ? 'service' : 'services'}`;
    };
    categorySelect.addEventListener('change', () => applyServiceFilter(categorySelect.value));
    filterButtons.forEach(button => button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') !== 'true') applyServiceFilter(button.dataset.serviceFilter);
    }));
    serviceBrowse.hidden = false;
  }

  function revealNavService(hash) {
    const card = serviceCards.find(item => `#${item.id}` === hash);
    if (!card) return;
    if (card.hidden) serviceBrowse?.querySelector('[data-service-filter="all"]')?.click();
    const toggle = card.querySelector('.service-toggle');
    if (mobileServicesMQ.matches && toggle?.getAttribute('aria-expanded') !== 'true') toggle?.click();
  }

  document.querySelectorAll('.audience-link').forEach(link => {
    link.addEventListener('click', event => {
      if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) revealNavTarget(link.hash);
    });
  });

  // Deep links should also reveal the relevant accordion item on phones.
  function revealNavTarget(hash) {
    revealNavService(hash);
    const desk = hash.slice(1);
    if (desk === 'domestic-pillar' || desk === 'global-pillar') {
      document.querySelector(`.pillar-toggle-btn[data-target="${desk}"]`)?.click();
    }
  }
  const syncNavHash = () => revealNavTarget(location.hash);
  window.addEventListener('hashchange', syncNavHash);

  if (!reducedMotion && 'IntersectionObserver' in window) {
    const scanObserver = new IntersectionObserver(entries => {
      entries.forEach(({ target, intersectionRatio }) => {
        if (intersectionRatio < .3) return;
        target.classList.add('scan-enter');
        scanObserver.unobserve(target);
      });
    }, { threshold: .3 });
    document.querySelectorAll('.industry-card, .diff-card').forEach(card => scanObserver.observe(card));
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
    const answer = item.querySelector('.faq-body');
    if (answer) answer.inert = !item.classList.contains('active');
    headerBtn?.addEventListener('click', () => {
      const opening = !item.classList.contains('active');
      faqItems.forEach(other => {
        const active = other === item && opening;
        other.classList.toggle('active', active);
        other.querySelector('.faq-header')?.setAttribute('aria-expanded', String(active));
        const panel = other.querySelector('.faq-body');
        if (panel) panel.inert = !active;
      });
    });
  });

  /* ------------------------------------------------------------------------
     13. Desktop Subtle Pointer Glow, Magnetic CTA & 3D Card Tilt (rAF)
     ------------------------------------------------------------------------ */
  if (finePointer && !mobileNavMQ.matches && !reducedMotion) {
    let hoverRaf = null;
    document.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || mobileDockMQ.matches) return;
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
        if (e.pointerType !== 'mouse' || mobileDockMQ.matches) return;
        const r = btn.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width - 0.5) * 8;
        const y = ((e.clientY - r.top) / r.height - 0.5) * 8;
        btn.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });

    document.querySelectorAll('.tilt-card').forEach(card => {
      card.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse' || mobileDockMQ.matches) return;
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
  const submitIdleLabel = submitLabel?.textContent.trim() || 'Send enquiry';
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
    el.addEventListener('input', () => {
      saveDraft();
      const validate = enquiryValidators[key];
      if (validate && el.getAttribute('aria-invalid') === 'true') setFieldError(el, validate(el.value.trim()));
    });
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

  const enquiryValidators = {
    name: v => (v.length >= 2 ? '' : 'Enter your full name.'),
    email: v => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Enter a valid email address.'),
    phone: v => (v.replace(/\D/g, '').length >= 7 ? '' : 'Enter a valid phone or WhatsApp number.'),
    message: v => (v.length >= 8 ? '' : 'Add a brief description of your needs.')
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

    let firstInvalid = null;
    Object.entries(enquiryValidators).forEach(([key, validate]) => {
      const input = fields[key];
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

    saveDraft();
    submitBtn.disabled = true;
    submitBtn.classList.remove('is-sent');
    submitBtn.classList.add('is-sending');
    if (submitLabel) submitLabel.textContent = 'Sending enquiry…';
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

      const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        signal: controller.signal
      });

      // The current Apps Script response is opaque: dispatch is not proof of receipt.
      if (response.type === 'opaque') {
        submitBtn.classList.remove('is-sending');
        if (submitLabel) submitLabel.textContent = submitIdleLabel;
        formStatus.dataset.state = 'pending';
        formStatus.textContent = 'We couldn’t confirm receipt. Your details are still here. Use WhatsApp or email if you need to contact us directly.';
        return;
      }

      if (!response.ok) throw new Error('Enquiry endpoint rejected the request.');
      const result = await response.json();
      if (result?.ok !== true && result?.success !== true) {
        throw new Error('Enquiry endpoint did not confirm receipt.');
      }

      submitBtn.classList.remove('is-sending');
      submitBtn.classList.add('is-sent');
      if (submitLabel) submitLabel.textContent = 'Request Dispatched';
      formStatus.dataset.state = 'success';
      formStatus.textContent = 'Your enquiry was received. Thank you.';
      try { sessionStorage.removeItem(DRAFT_KEY); } catch (_) {}
      setTimeout(() => {
        submitBtn.classList.remove('is-sent');
        if (submitLabel) submitLabel.textContent = submitIdleLabel;
      }, 4500);
    } catch (err) {
      submitBtn.classList.remove('is-sending', 'is-sent');
      if (submitLabel) submitLabel.textContent = submitIdleLabel;
      formStatus.dataset.state = 'error';
      formStatus.textContent = err.name === 'AbortError'
        ? 'The request timed out. Your draft is still here. You can use WhatsApp instead.'
        : 'We couldn’t confirm receipt. Your draft is still here. You can use WhatsApp or email instead.';
    } finally {
      clearTimeout(timeoutId);
      submitBtn.disabled = false;
      formStatus.focus();
    }
  });
  syncNavHash();
});
