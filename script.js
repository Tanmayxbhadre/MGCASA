/* MGCASA Advisory LLP — Progressive Enhancement & Interactive Motion Engine */

document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const reducedMotion = motionPreference.matches;
  const motionToggle = document.getElementById('motion-toggle');
  let userPausedMotion = false;
  try { userPausedMotion = localStorage.getItem('mgcasa_pause_motion') === 'true'; } catch (_) {}
  const motionPaused = () => userPausedMotion || motionPreference.matches;
  const syncMotionSetting = () => {
    root.toggleAttribute('data-motion-paused', motionPaused());
    if (motionToggle) {
      motionToggle.hidden = motionPreference.matches;
      motionToggle.setAttribute('aria-pressed', String(userPausedMotion));
    }
    document.dispatchEvent(new Event('mgcasa:motionchange'));
  };
  motionPreference.addEventListener('change', syncMotionSetting);
  motionToggle?.addEventListener('click', () => {
    userPausedMotion = !userPausedMotion;
    try { localStorage.setItem('mgcasa_pause_motion', String(userPausedMotion)); } catch (_) {}
    syncMotionSetting();
  });
  syncMotionSetting();
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const mobileNavMQ = matchMedia('(max-width: 1024px)');
  const mobileDockMQ = matchMedia('(width < 900px)');

  /* ------------------------------------------------------------------------
     1. Footer Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // The decorative globe is several sections down; don't fetch or initialize it on entry.
  const globeCanvas = document.getElementById('market-globe');
  const globeSrc = globeCanvas?.dataset.script;
  if (globeSrc) {
    const loadGlobe = () => {
      const globeScript = document.createElement('script');
      globeScript.src = globeSrc;
      document.head.append(globeScript);
    };
    if ('IntersectionObserver' in window) {
      const globeLoader = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        globeLoader.disconnect();
        loadGlobe();
      }, { rootMargin: '240px 0px' });
      globeLoader.observe(globeCanvas);
    } else {
      loadGlobe();
    }
  }

  const marquee = document.querySelector('.country-marquee');
  if (marquee) {
    const syncMarqueeMotion = () => marquee.toggleAttribute('data-marquee-ready', !motionPaused());
    document.addEventListener('mgcasa:motionchange', syncMarqueeMotion);
    syncMarqueeMotion();
    const marketGroup = marquee.querySelector('.marquee-group');
    if (marketGroup && 'ResizeObserver' in window) {
      new ResizeObserver(([entry]) => {
        const rate = mobileDockMQ.matches ? 28 : 42;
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
  const navServiceGroups = [...document.querySelectorAll('.nav-service-category')];
  const syncNavServiceGroups = () => {
    navServiceGroups.forEach(group => { group.open = !mobileNavMQ.matches; });
  };
  navServiceGroups.forEach(group => {
    const summary = group.querySelector('summary');
    summary?.addEventListener('click', event => {
      if (!mobileNavMQ.matches) return;
      event.preventDefault();
      if (group.open) {
        group.open = false;
        return;
      }
      navServiceGroups.forEach(other => { other.open = other === group; });
      const drawer = group.closest('.nav-links');
      const drawerHead = drawer?.querySelector('.nav-drawer-head');
      if (drawer && drawerHead) {
        const clipped = drawerHead.getBoundingClientRect().bottom + 4 - summary.getBoundingClientRect().top;
        if (clipped > 0) drawer.scrollTop -= clipped;
      }
    });
  });
  syncNavServiceGroups();
  mobileNavMQ.addEventListener('change', syncNavServiceGroups);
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
    menuBtn.setAttribute('aria-label', 'Menu: open navigation');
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
    menuBtn.setAttribute('aria-label', 'Menu: close navigation');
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
      menuBtn?.setAttribute('aria-label', 'Menu: open navigation');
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
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href^="#"]');
    if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = getHashTarget(link.hash);
    if (!target) return;
    const fromMenu = nav?.contains(link);
    if (fromMenu) {
      closeDropdown();
      if (isMobileNav()) closeMenu(false);
    }
    // Reveal the destination before the browser scrolls, even for a repeated click to the same hash.
    revealNavTarget(target);
    if (!event.detail || link.classList.contains('skip-link')) {
      if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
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
      const focusables = [...nav.querySelectorAll('a:not([hidden]), button:not([hidden]), summary')].filter(el => el.getClientRects().length && !el.closest('details:not([open]) ul'));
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

  root.dataset.navReady = '';

  /* ------------------------------------------------------------------------
     4. Unified Scroll Engine: Progress, Header, Back-to-Top, Bottom Bar
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  if (header) {
    const measureAnchorOffset = () => {
      const offset = Math.ceil(header.getBoundingClientRect().height) + 5;
      root.style.setProperty('--anchor-offset', `${offset}px`);
    };
    measureAnchorOffset();
    if ('ResizeObserver' in window) new ResizeObserver(measureAnchorOffset).observe(header);
    else window.addEventListener('resize', measureAnchorOffset, { passive: true });
  }

  const backToTopBtn = document.getElementById('back-to-top');
  const mobileBar = document.getElementById('mobile-action-bar');
  const contactSection = document.getElementById('contact');
  const siteFooter = document.querySelector('footer.footer');
  const heroPrimary = document.querySelector('.hero-primary-cta');
  // A short handoff leaves normal document scrolling in charge.
  const introBackdrop = document.getElementById('hero-backdrop');
  const introHero = document.getElementById('home');
  const introTitle = introHero?.querySelector('.hero-title');
  const introViewport = matchMedia('(width < 900px) and (min-height: 490px)');
  let introHoldDistance = 72;
  let introEnabled = false;
  let previousIntroOffset = 0;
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
    const introOffset = introEnabled ? Math.min(introHoldDistance, Math.max(0, y)) : 0;
    if (introOffset !== previousIntroOffset) {
      introBackdrop?.style.setProperty('--hero-intro-offset', introOffset + 'px');
      previousIntroOffset = introOffset;
    }
    updateDockScrollState(y);
    if (!mobileDockMQ.matches) {
      progress?.style.setProperty('--scroll-progress', String(Math.min(1, Math.max(0, y / maxScroll))));
    }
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
  const measureHeroIntro = () => {
    if (!introEnabled) return;
    // Measure on layout/viewport changes, never on scroll.
    const titleTop = introTitle.getBoundingClientRect().top + window.scrollY;
    const navbarBottom = header.getBoundingClientRect().bottom;
    const measuredDistance = Math.round(Math.max(40, Math.min(titleTop - navbarBottom, 520)));
    introHoldDistance = measuredDistance;
    queueScrollFrame();
  };
  const syncHeroIntro = () => {
    introEnabled = introViewport.matches && !motionPaused() && Boolean(introBackdrop && introTitle && header);
    introHero?.toggleAttribute('data-scroll-intro', introEnabled);
    measureHeroIntro();
    queueScrollFrame();
  };
  introViewport.addEventListener('change', syncHeroIntro);
  document.addEventListener('mgcasa:motionchange', syncHeroIntro);
  window.addEventListener('resize', measureHeroIntro, { passive: true });
  if ('ResizeObserver' in window && introTitle && header) {
    const introLayout = new ResizeObserver(measureHeroIntro);
    introLayout.observe(introTitle);
    introLayout.observe(header);
  }
  document.fonts?.ready.then(measureHeroIntro);
  syncHeroIntro();
  if ('ResizeObserver' in window) new ResizeObserver(measureScroll).observe(document.body);

  backToTopBtn?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: motionPaused() ? 'auto' : 'smooth' });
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
    const phonePhotos = matchMedia('(width < 900px)');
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
        if (slide.dataset.phonePhoto) {
          const picture = document.createElement('picture');
          const source = document.createElement('source');
          source.media = phonePhotos.media;
          source.srcset = slide.dataset.phonePhoto;
          source.sizes = '100vw';
          picture.append(source, img);
          slide.replaceChildren(picture);
        } else {
          slide.replaceChildren(img);
        }
        img.srcset = slide.dataset.photoSet;
        img.src = slide.dataset.photo;
        const ready = img.decode().then(() => true, () => {
          readyImages.delete(slide);
          return false;
        });
        readyImages.set(slide, ready);
      }
      return readyImages.get(slide);
    };
    const desktopPhotoControls = matchMedia('(min-width: 900px) and (min-aspect-ratio: 6/5) and (hover: hover) and (pointer: fine)');
    const canRotate = () => inView && !document.hidden && !motionPaused();
    const syncPhotoControls = () => {
      photoControls.hidden = !desktopPhotoControls.matches;
    };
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
    document.addEventListener('mgcasa:motionchange', schedulePhoto);
    desktopPhotoControls.addEventListener('change', syncPhotoControls);
    document.addEventListener('visibilitychange', schedulePhoto);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        schedulePhoto();
      }).observe(heroBackdrop);
    }
    schedulePhoto();
    heroSec.classList.add('hero-photos-ready');
    syncPhotoControls();
  }

  /* First-screen entrance, scroll-linked backdrop, and one-time reveals. */
  if (heroSec && !reducedMotion) {
    if (window.scrollY < 32 && (!location.hash || location.hash === '#home')) {
      heroSec.classList.add('is-opening');
    }

    if (finePointer && !mobileNavMQ.matches && 'IntersectionObserver' in window) {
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
  let revealEngagementStep = () => {};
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
    const compactEngagement = matchMedia('(width < 900px)');
    const pager = engagement.querySelector('.engagement-mobile-pager');
    const mobileStatus = pager.querySelector('.engagement-mobile-status');
    const mobileActions = [...pager.querySelectorAll('[data-engagement-move]')];
    let mobileStep = 0;
    const showMobileStep = index => {
      if (!engagementSteps[index]) return;
      mobileStep = index;
      engagementSteps.forEach((step, i) => {
        step.hidden = i !== index;
        step.classList.toggle('is-current', i === index);
        step.classList.remove('is-past');
        if (i === index) engagementLinks[i]?.setAttribute('aria-current', 'step');
        else engagementLinks[i]?.removeAttribute('aria-current');
      });
      mobileStatus.textContent = `Step ${index + 1} of ${engagementSteps.length}`;
      mobileActions.forEach(button => {
        const target = index + Number(button.dataset.engagementMove);
        button.setAttribute('aria-disabled', String(!engagementSteps[target]));
      });
    };
    const stepFromHash = () => engagementSteps.findIndex(step => `#${step.id}` === location.hash);
    const syncEngagementLayout = () => {
      const mobile = compactEngagement.matches;
      engagement.classList.toggle('engagement-compact', mobile);
      pager.hidden = !mobile;
      if (mobile) {
        const linked = stepFromHash();
        showMobileStep(linked < 0 ? mobileStep : linked);
      } else {
        engagementSteps.forEach(step => { step.hidden = false; });
        active = -1;
        queueEngagement();
      }
    };
    mobileActions.forEach(button => button.addEventListener('click', () => {
      if (button.getAttribute('aria-disabled') !== 'true') showMobileStep(mobileStep + Number(button.dataset.engagementMove));
    }));
    revealEngagementStep = target => {
      if (!compactEngagement.matches) return;
      const index = engagementSteps.indexOf(target);
      if (index >= 0) showMobileStep(index);
    };

    const updateEngagement = () => {
      frame = 0;
      if (compactEngagement.matches) return;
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
    let workflowNearViewport = !('IntersectionObserver' in window);
    const queueEngagement = () => {
      if (workflowNearViewport && !compactEngagement.matches && !frame) frame = requestAnimationFrame(updateEngagement);
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        workflowNearViewport = entry.isIntersecting;
        if (workflowNearViewport) queueEngagement();
      }, { rootMargin: '120px 0px' }).observe(engagementSteps[0].parentElement);
    }
    window.addEventListener('scroll', queueEngagement, { passive: true });
    window.addEventListener('resize', queueEngagement, { passive: true });
    window.addEventListener('hashchange', queueEngagement);
    desktopPhoto.addEventListener('change', () => syncEngagementPhoto(active));
    compactEngagement.addEventListener('change', syncEngagementLayout);
    syncEngagementLayout();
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
    if (deskSelect && deskVal !== undefined) deskSelect.value = deskVal;
    if (serviceSelect && (serviceVal || deskVal)) serviceSelect.value = serviceVal || '';
    syncEnquiryTopic();
    const target = {
      'Indian Accounting & Tax Compliance': 'domestic-pillar',
      'International Outsourced Accounting': 'global-pillar',
      'Financial Advisory': 'advisory-pillar'
    }[deskVal];
    if (target) selectPracticeDesk(target);
  };

  document.querySelectorAll('.audience-route').forEach(link => {
    link.addEventListener('click', () => routeDesk(link.dataset.desk, link.dataset.service));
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

  const practiceDesks = document.querySelector('.pillars-section');
  practiceDesks?.setAttribute('data-desk-ready', '');
  const deskSwitcher = practiceDesks?.querySelector('.pillar-toggle-wrap');
  if (deskSwitcher) {
    const measureDeskSwitcher = () => {
      const height = deskSwitcher.offsetHeight;
      const gap = parseFloat(getComputedStyle(deskSwitcher).marginBlockEnd) || 0;
      practiceDesks.style.setProperty('--desk-switcher-clearance', `${height ? height + gap : 0}px`);
    };
    measureDeskSwitcher();
    if ('ResizeObserver' in window) new ResizeObserver(measureDeskSwitcher).observe(deskSwitcher, { box: 'border-box' });
  }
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
    const syncGalleryFocus = () => {
      gallery.tabIndex = mobileDockMQ.matches ? 0 : -1;
    };
    mobileDockMQ.addEventListener('change', syncGalleryFocus);
    syncGalleryFocus();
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

  // Desktop switches between focused practice panels. Phones keep native disclosures.
  const mobileServicesMQ = matchMedia('(width < 900px)');
  const serviceGroups = [...document.querySelectorAll('.service-group')];
  const serviceSwitcher = document.querySelector('.service-switcher');
  const serviceTabs = [...(serviceSwitcher?.querySelectorAll('[role="tab"]') || [])];
  const servicePanels = serviceTabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const serviceAreaGrid = document.querySelector('.service-groups');
  let selectedServiceGroup = 0;

  const showServiceGroup = index => {
    if (!serviceGroups[index]) return;
    selectedServiceGroup = index;
    serviceTabs.forEach((tab, i) => {
      tab.tabIndex = i === index ? 0 : -1;
      tab.setAttribute('aria-selected', String(i === index));
    });
    if (!mobileServicesMQ.matches) {
      serviceGroups.forEach((group, i) => {
        group.hidden = i !== index;
        group.open = i === index;
      });
    }
  };

  function revealNavService(hash) {
    const target = document.getElementById(hash.slice(1));
    const group = target?.closest('.service-group');
    if (!group) return;
    showServiceGroup(serviceGroups.indexOf(group));
    if (mobileServicesMQ.matches) serviceGroups.forEach(other => { if (other !== group) other.open = false; });
    for (let node = target; node; node = node.parentElement) {
      if (node instanceof HTMLDetailsElement) node.open = true;
      if (node === group) break;
    }
  }

  const syncServiceGroups = () => {
    const mobile = mobileServicesMQ.matches;
    if (serviceSwitcher) serviceSwitcher.hidden = mobile;
    serviceAreaGrid?.classList.toggle('service-groups-tabbed', !mobile);
    serviceGroups.forEach((group, i) => {
      if (mobile) {
        group.hidden = false;
        group.open = false;
        servicePanels[i]?.removeAttribute('role');
        servicePanels[i]?.removeAttribute('aria-labelledby');
        servicePanels[i]?.removeAttribute('tabindex');
      } else if (servicePanels[i]) {
        servicePanels[i].setAttribute('role', 'tabpanel');
        servicePanels[i].setAttribute('aria-labelledby', serviceTabs[i].id);
        servicePanels[i].tabIndex = 0;
      }
    });
    showServiceGroup(selectedServiceGroup);
    revealNavService(location.hash);
  };

  serviceTabs.forEach((tab, i) => {
    tab.addEventListener('click', () => showServiceGroup(i));
    tab.addEventListener('keydown', event => {
      const last = serviceTabs.length - 1;
      const next = { ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, Home: 0, End: last }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      showServiceGroup(next);
      serviceTabs[next].focus();
    });
  });
  serviceGroups.forEach((group, index) => {
    const summary = group.querySelector('.service-group-heading');
    summary?.addEventListener('click', event => {
      if (!mobileServicesMQ.matches) return;
      event.preventDefault();
      if (group.open) {
        group.open = false;
        return;
      }
      showServiceGroup(index);
      serviceGroups.forEach(other => { other.open = other === group; });
      // Closing a long preceding panel must not leave the tapped heading above the sticky nav.
      const readingTop = header?.getBoundingClientRect().bottom ?? 0;
      if (summary.getBoundingClientRect().top < readingTop + 6) {
        summary.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    });
  });
  syncServiceGroups();
  mobileServicesMQ.addEventListener('change', syncServiceGroups);

  function getHashTarget(hash) {
    if (!hash || !hash.startsWith('#')) return null;
    try {
      return document.getElementById(decodeURIComponent(hash.slice(1)));
    } catch (_) {
      return null;
    }
  }

  function selectPracticeDesk(id) {
    const button = [...document.querySelectorAll('.pillar-toggle-btn')].find(item => item.dataset.target === id);
    if (button?.getAttribute('aria-pressed') !== 'true') button?.click();
  }

  function revealNavTarget(target) {
    if (!target) return;
    revealNavService(`#${target.id}`);
    revealEngagementStep(target);
    if (target.matches('.pillar-card[id]')) selectPracticeDesk(target.id);
  }

  function syncNavHash() {
    const target = getHashTarget(location.hash);
    if (!target) return;
    const wasHidden = target.getClientRects().length === 0;
    revealNavTarget(target);
    // Back/Forward can land on a panel that wasn't visible when the browser restored its position.
    if (wasHidden && target.getClientRects().length) {
      target.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }
  window.addEventListener('hashchange', syncNavHash);

  if (finePointer && !mobileNavMQ.matches && !reducedMotion && 'IntersectionObserver' in window) {
    const scanObserver = new IntersectionObserver(entries => {
      entries.forEach(({ target, intersectionRatio }) => {
        if (intersectionRatio < .3) return;
        target.classList.add('scan-enter');
        scanObserver.unobserve(target);
      });
    }, { threshold: .3 });
    document.querySelectorAll('.industry-card, .diff-card').forEach(card => scanObserver.observe(card));
  }


  const industryChoices = document.querySelector('.industry-choices');
  const industryTabs = [...(industryChoices?.querySelectorAll('[data-industry-panel]') || [])];
  const industryPanels = industryTabs.map(tab => document.getElementById(tab.dataset.industryPanel));
  if (industryTabs.length && industryPanels.every(Boolean)) {
    const compactIndustries = matchMedia('(width < 900px)');
    const syncIndustryOrientation = () => {
      industryChoices.setAttribute('aria-orientation', compactIndustries.matches ? 'horizontal' : 'vertical');
    };
    const selectIndustry = index => {
      industryTabs.forEach((tab, i) => {
        const selected = i === index;
        tab.tabIndex = selected ? 0 : -1;
        tab.setAttribute('aria-selected', String(selected));
        industryPanels[i].hidden = !selected;
      });
    };
    industryChoices.setAttribute('role', 'tablist');
    syncIndustryOrientation();
    compactIndustries.addEventListener('change', syncIndustryOrientation);
    industryTabs.forEach((tab, index) => {
      const panel = industryPanels[index];
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', panel.id);
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      tab.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        selectIndustry(index);
      });
      tab.addEventListener('keydown', event => {
        if (event.key === ' ') { event.preventDefault(); selectIndustry(index); return; }
        const last = industryTabs.length - 1;
        const next = { Home: 0, End: last,
          ArrowLeft: index === 0 ? last : index - 1, ArrowUp: index === 0 ? last : index - 1,
          ArrowRight: index === last ? 0 : index + 1, ArrowDown: index === last ? 0 : index + 1 }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        selectIndustry(next);
        industryTabs[next].focus();
      });
    });
    selectIndustry(0);
  }

  // Keep the full platform list available without JavaScript; add search on top.
  const platformSearch = document.getElementById('platform-search');
  const platformResults = document.getElementById('platform-directory-results');
  if (platformSearch && platformResults) {
    const names = [...platformResults.querySelectorAll('li')];
    const controls = platformSearch.closest('.platform-directory-search');
    const status = controls.querySelector('.platform-directory-status');
    const normalise = value => value.toLowerCase().replace(/[^a-z0-9]+/g, '');
    const entries = names.map(item => ({
      item,
      name: normalise(item.textContent),
      alias: normalise(item.dataset.platformAlias || '')
    }));
    const filterPlatforms = () => {
      const query = normalise(platformSearch.value);
      let matches = 0;
      entries.forEach(({ item, name, alias }) => {
        const visible = !query || name.includes(query) || alias.includes(query);
        item.hidden = !visible;
        if (visible) matches++;
      });
      status.textContent = matches ? `${matches} ${matches === 1 ? 'platform' : 'platforms'}` : 'No matches. You can still ask us about your platform.';
    };
    platformSearch.addEventListener('input', filterPlatforms);
    controls.hidden = false;
    filterPlatforms();
  }

  // The callout has its own services ticker; keep the market ticker independent.
  const advisoryTicker = document.querySelector('.advisory-ticker');
  const advisoryTrack = advisoryTicker?.querySelector('.advisory-ticker-track');
  const advisoryItems = advisoryTrack?.querySelector('.advisory-ticker-items');
  if (advisoryTicker && advisoryTrack && advisoryItems) {
    const duplicate = advisoryItems.cloneNode(true);
    duplicate.classList.add('advisory-ticker-copy');
    duplicate.setAttribute('aria-hidden', 'true');
    advisoryTrack.append(duplicate);
    const syncTickerMotion = () => {
      advisoryTicker.classList.toggle('is-animated', !motionPaused());
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => advisoryTicker.classList.toggle('is-visible', entry.isIntersecting))
        .observe(advisoryTicker);
    } else {
      advisoryTicker.classList.add('is-visible');
    }
    document.addEventListener('mgcasa:motionchange', syncTickerMotion);
    syncTickerMotion();
  }

  /* ------------------------------------------------------------------------
     12. FAQs One-at-a-Time Accordion
     ------------------------------------------------------------------------ */
  const faqItems = [...document.querySelectorAll('.faq-item')];
  const setFaqExpanded = (item, expanded) => {
    item.classList.toggle('active', expanded);
    item.querySelector('.faq-header')?.setAttribute('aria-expanded', String(expanded));
    const panel = item.querySelector('.faq-body');
    if (panel) panel.inert = !expanded;
  };

  faqItems.forEach(item => {
    setFaqExpanded(item, false);
    item.querySelector('.faq-header')?.addEventListener('click', () => {
      const opening = !item.classList.contains('active');
      faqItems.forEach(other => setFaqExpanded(other, other === item && opening));
    });
  });

  const faqPager = document.querySelector('.faq-pagination');
  const faqList = document.getElementById('faq-questions');
  if (faqPager && faqList && faqItems.length > 5) {
    const pageSize = 5;
    const pageCount = Math.ceil(faqItems.length / pageSize);
    const pageButtons = [...faqPager.querySelectorAll('[data-faq-page]')];
    const status = faqPager.querySelector('.faq-page-status');
    const pageStep = faqPager.querySelector('.faq-page-step');
    let activePage = 0;
    const showFaqPage = (page, moveFocus = false) => {
      if (page === activePage || page < 1 || page > pageCount) return;
      activePage = page;
      const start = (page - 1) * pageSize;
      const end = Math.min(start + pageSize, faqItems.length);
      faqItems.forEach((item, index) => {
        setFaqExpanded(item, false);
        item.hidden = index < start || index >= end;
      });
      pageButtons.forEach(button => {
        if (Number(button.dataset.faqPage) === page) button.setAttribute('aria-current', 'page');
        else button.removeAttribute('aria-current');
      });
      status.textContent = `Questions ${start + 1}–${end} of ${faqItems.length}`;
      pageStep.textContent = page < pageCount ? 'Next' : 'Previous';
      if (moveFocus) {
        faqItems[start].querySelector('.faq-header')?.focus({ preventScroll: true });
        faqList.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    };
    pageButtons.forEach(button => button.addEventListener('click', () => showFaqPage(Number(button.dataset.faqPage), true)));
    pageStep.addEventListener('click', () => showFaqPage(activePage < pageCount ? activePage + 1 : activePage - 1, true));
    showFaqPage(1);
    faqPager.hidden = false;
  }

  /* ------------------------------------------------------------------------
     13. Desktop Subtle Pointer Glow, Magnetic CTA & 3D Card Tilt (rAF)
     ------------------------------------------------------------------------ */
  if (finePointer && !mobileNavMQ.matches && !reducedMotion) {
    let hoverRaf = null;
    document.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || mobileDockMQ.matches || motionPaused()) return;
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
        if (e.pointerType !== 'mouse' || mobileDockMQ.matches || motionPaused()) return;
        const r = btn.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width - 0.5) * 8;
        const y = ((e.clientY - r.top) / r.height - 0.5) * 8;
        btn.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });

    document.querySelectorAll('.tilt-card').forEach(card => {
      card.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse' || mobileDockMQ.matches || motionPaused()) return;
        const r = card.getBoundingClientRect();
        const rx = (((e.clientY - r.top) / r.height) - 0.5) * -3;
        const ry = (((e.clientX - r.left) / r.width) - 0.5) * 3;
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  /* ------------------------------------------------------------------------
     14. Consultation Form (Safe POST, Verified Receipt, Direct Contact Fallback)
     ------------------------------------------------------------------------ */
  const form = document.getElementById('consultation-form');
  const formStatus = document.getElementById('form-status');
  const submitBtn = document.getElementById('form-submit-btn');
  const submitLabel = submitBtn?.querySelector('.btn-label');
  const submitIdleLabel = submitLabel?.textContent.trim() || 'Send enquiry';
  const fallback = document.getElementById('enquiry-fallback');
  const clearEnquiry = document.getElementById('clear-enquiry');
  let lastAttempt = null;
  let submitting = false;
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

  function syncEnquiryTopic() {
    const topic = document.getElementById('enquiry-topic');
    if (!topic) return;
    const select = fields.service?.value ? fields.service : fields.desk;
    const label = select?.value ? select.selectedOptions[0]?.textContent.trim() : '';
    topic.textContent = label ? `Selected: ${label}` : '';
    topic.hidden = !label;
  }

  // Remove contact values retained by older releases. No new browser storage.
  try { sessionStorage.removeItem('mgcasa_form_draft'); } catch (_) {}
  syncEnquiryTopic();

  const setFieldError = (input, errorText) => {
    const errEl = document.getElementById(`${input.id}-error`);
    if (errEl) errEl.textContent = errorText;
    input.setAttribute('aria-invalid', String(Boolean(errorText)));
    return Boolean(errorText);
  };

  const enquiryValidators = {
    name: v => (v.length >= 2 ? '' : 'Enter your full name.'),
    email: v => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Enter a valid email address.'),
    phone: v => (/^[+\d(\).\-\s]{7,40}$/.test(v) && /^\d{7,15}$/.test(v.replace(/\D/g, '')) ? '' : 'Enter a valid phone or WhatsApp number.'),
    message: v => (v.length >= 8 ? '' : 'Add a brief description of your needs.')
  };

  const contactStep = document.getElementById('enquiry-step-contact');
  const detailsStep = document.getElementById('enquiry-step-details');
  const stepProgress = document.getElementById('enquiry-progress');
  const stepLabel = document.getElementById('enquiry-step-label');
  const nextStep = document.getElementById('enquiry-next');
  const backStep = document.getElementById('enquiry-back');
  const contactKeys = ['name', 'email', 'phone'];
  let enquiryStep = 1;

  function syncEnquirySteps() {
    if (!form || !contactStep || !detailsStep || !stepProgress || !stepLabel || !nextStep || !backStep) return;
    const compact = mobileDockMQ.matches;
    contactStep.hidden = compact && enquiryStep === 2;
    detailsStep.hidden = compact && enquiryStep === 1;
    stepProgress.hidden = !compact;
    stepProgress.dataset.step = String(enquiryStep);
    stepLabel.textContent = enquiryStep === 1 ? 'Step 1 of 2 · Contact' : 'Step 2 of 2 · Your enquiry';
    nextStep.hidden = !compact || enquiryStep !== 1;
    backStep.hidden = !compact || enquiryStep !== 2;
  }

  function showEnquiryStep(step, moveFocus = true) {
    enquiryStep = step;
    syncEnquirySteps();
    if (!moveFocus || !mobileDockMQ.matches) return;
    const heading = (step === 1 ? contactStep : detailsStep)?.querySelector('legend');
    heading?.focus({ preventScroll: true });
    stepProgress?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  const firstInvalidField = keys => {
    let first = null;
    keys.forEach(key => {
      const input = fields[key];
      if (setFieldError(input, enquiryValidators[key](input.value.trim())) && !first) first = input;
    });
    return first;
  };

  function advanceEnquiry() {
    if (submitting) return;
    const invalid = firstInvalidField(contactKeys);
    if (invalid) {
      formStatus.dataset.state = 'error';
      formStatus.textContent = 'Check the highlighted contact details before continuing.';
      invalid.focus();
      return;
    }
    formStatus.dataset.state = '';
    formStatus.textContent = '';
    showEnquiryStep(2);
  }

  nextStep?.addEventListener('click', advanceEnquiry);
  contactStep?.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.isComposing || !mobileDockMQ.matches || !event.target.matches('input')) return;
    event.preventDefault();
    advanceEnquiry();
  });
  backStep?.addEventListener('click', () => {
    if (submitting) return;
    formStatus.dataset.state = '';
    formStatus.textContent = '';
    showEnquiryStep(1);
  });
  mobileDockMQ.addEventListener('change', syncEnquirySteps);
  syncEnquirySteps();

  const clearFields = () => {
    form.reset();
    lastAttempt = null;
    syncEnquiryTopic();
    Object.keys(enquiryValidators).forEach(key => setFieldError(fields[key], ''));
  };
  clearEnquiry?.addEventListener('click', () => {
    clearFields();
    formStatus.dataset.state = '';
    formStatus.textContent = '';
    submitBtn.classList.remove('is-sent');
    if (submitLabel) submitLabel.textContent = submitIdleLabel;
    showEnquiryStep(1, false);
    fields.name.focus();
  });
  Object.entries(fields).forEach(([key, input]) => {
    input?.addEventListener('input', () => {
      syncEnquiryTopic();
      if (enquiryValidators[key] && input.getAttribute('aria-invalid') === 'true') {
        setFieldError(input, enquiryValidators[key](input.value.trim()));
      }
    });
  });

  form?.addEventListener('submit', async event => {
    event.preventDefault();
    if (!submitBtn || !formStatus || submitting) return;
    if (mobileDockMQ.matches && enquiryStep === 1) {
      advanceEnquiry();
      return;
    }
    const firstInvalid = firstInvalidField(Object.keys(enquiryValidators));
    if (firstInvalid) {
      if (mobileDockMQ.matches && contactStep.contains(firstInvalid)) showEnquiryStep(1, false);
      formStatus.dataset.state = 'error';
      formStatus.textContent = 'Please check the highlighted fields before sending.';
      firstInvalid.focus();
      return;
    }

    submitting = true;
    submitBtn.disabled = true;
    if (clearEnquiry) clearEnquiry.disabled = true;
    if (backStep) backStep.disabled = true;
    submitBtn.classList.remove('is-sent');
    submitBtn.classList.add('is-sending');
    if (submitLabel) submitLabel.textContent = 'Sending enquiry…';
    formStatus.dataset.state = '';
    formStatus.textContent = '';
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    try {
      const payload = Object.fromEntries(Object.entries(fields).map(([key, field]) => [key, field?.value.trim() || '']));
      payload.website = payload.honeypot;
      delete payload.honeypot;
      const signature = JSON.stringify(payload);
      if (lastAttempt?.signature !== signature) lastAttempt = { signature, id: crypto.randomUUID() };
      if (lastAttempt.dispatched) {
        formStatus.dataset.state = 'pending';
        formStatus.textContent = 'We already sent these details to the enquiry service but couldn’t confirm receipt. Please call or use WhatsApp to follow up.';
        return;
      }
      const response = await fetch(form.action, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, id: lastAttempt.id }), signal: controller.signal,
        credentials: 'same-origin'
      });
      const result = await response.json();
      if (response.status === 202 && result?.code === 'dispatched_unconfirmed') {
        lastAttempt.dispatched = true;
        formStatus.dataset.state = 'pending';
        formStatus.textContent = 'We sent your details to the enquiry service but couldn’t confirm receipt. Please call or use WhatsApp if you need to follow up.';
        return;
      }
      if (!response.ok || result?.ok !== true || result.receipt !== lastAttempt.id) {
        const error = new Error('No receipt');
        error.status = response.status;
        throw error;
      }
      clearFields();
      showEnquiryStep(1, false);
      submitBtn.classList.add('is-sent');
      formStatus.dataset.state = 'success';
      formStatus.textContent = 'Your enquiry was received. Thank you.';
    } catch (error) {
      formStatus.dataset.state = 'error';
      formStatus.textContent = error.status === 503
        ? 'The online enquiry form is unavailable. Please use WhatsApp, email, or call CA Ankush directly.'
        : error.status === 429
          ? 'Too many enquiries right now. Try again in a minute, or use a direct contact option.'
          : 'We couldn’t confirm receipt. Your details are still on this page. You can retry or contact CA Ankush directly.';
    } finally {
      clearTimeout(timeoutId);
      submitting = false;
      submitBtn.disabled = false;
      if (clearEnquiry) clearEnquiry.disabled = false;
      if (backStep) backStep.disabled = false;
      submitBtn.classList.remove('is-sending');
      if (submitLabel) submitLabel.textContent = submitIdleLabel;
      formStatus.focus();
    }
  });
  if (form && submitBtn && formStatus && typeof globalThis.crypto?.randomUUID === 'function') {
    form.hidden = false;
    submitBtn.disabled = false;
    if (fallback) fallback.hidden = true;
  }
  syncNavHash();
});
