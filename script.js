// MGCASA ADVISORY LLP — progressive-enhancement interactions
document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const setTheme = (theme, persist = false) => {
    const next = theme === 'light' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    const colour = document.querySelector('meta[name="theme-color"]');
    if (colour) colour.content = next === 'light' ? '#f8f9fb' : '#08090b';
    const toggle = document.getElementById('theme-toggle');
    if (toggle) toggle.setAttribute('aria-pressed', String(next === 'light'));
    if (persist) try { localStorage.setItem('mgcasa_theme', next); } catch (error) {}
  };
  const themeToggle = document.getElementById('theme-toggle');
  setTheme(root.getAttribute('data-theme'));
  themeToggle?.addEventListener('click', () => setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true));

  const header = document.querySelector('.header'); let ticking = false;
  const updateHeader = () => { header?.classList.toggle('scrolled', window.scrollY > 30); ticking = false; };
  updateHeader();
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(updateHeader); } }, { passive: true });

  const menuToggle = document.querySelector('.mobile-toggle'); const nav = document.querySelector('.nav-links'); const backdrop = document.querySelector('.nav-backdrop'); let lastFocused;
  const menuItems = () => nav ? [...nav.querySelectorAll('a, button:not([disabled])')] : [];
  const setMenu = open => {
    if (!nav || !menuToggle) return;
    nav.classList.toggle('active', open); nav.hidden = !open; nav.inert = !open;
    document.body.classList.toggle('menu-open', open); if (backdrop) backdrop.hidden = !open;
    menuToggle.classList.toggle('is-open', open); menuToggle.setAttribute('aria-expanded', String(open)); menuToggle.setAttribute('aria-label', open ? 'Close mobile navigation' : 'Open mobile navigation');
    if (open) { lastFocused = document.activeElement; requestAnimationFrame(() => menuItems()[0]?.focus()); }
    else if (lastFocused instanceof HTMLElement) lastFocused.focus();
  };
  if (menuToggle && nav) {
    const mobileMenu = matchMedia('(max-width: 1100px)');
    const syncMenuMode = () => {
      if (mobileMenu.matches) { if (!nav.classList.contains('active')) { nav.hidden = true; nav.inert = true; } }
      else { nav.hidden = false; nav.inert = false; nav.classList.remove('active'); document.body.classList.remove('menu-open'); if (backdrop) backdrop.hidden = true; }
    };
    syncMenuMode(); mobileMenu.addEventListener?.('change', syncMenuMode);
    menuToggle.addEventListener('click', () => { if (mobileMenu.matches) setMenu(!nav.classList.contains('active')); });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
    backdrop?.addEventListener('click', () => setMenu(false));
    document.addEventListener('keydown', event => {
      if (!nav.classList.contains('active')) return;
      if (event.key === 'Escape') { event.preventDefault(); setMenu(false); }
      if (event.key === 'Tab') { const items = menuItems(); const first = items[0]; const last = items.at(-1); if (!first || !last) return; if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); } }
    });
  }

  const selectors = ['.section-header', '.about-text-side', '.about-visual-side', '.why-photo-side', '.why-content-side', '.contact-info-card', '.consultation-form-card', '.pillars-grid > *', '.services-grid > *', '.industries-grid > *', '.platforms-grid > *', '.workflow-grid > *', '.differentiators-grid > *', '.faq-item'];
  const reveals = [...document.querySelectorAll(selectors.join(','))];
  const finishReveal = element => { element.classList.add('reveal-visible'); const done = event => { if (event.propertyName === 'opacity') { element.classList.remove('reveal-on-scroll', 'reveal-visible'); element.style.removeProperty('--delay'); element.removeEventListener('transitionend', done); } }; element.addEventListener('transitionend', done); };
  reveals.forEach((element, index) => { element.classList.add('reveal-on-scroll'); element.style.setProperty('--delay', `${(index % 4) * 70}ms`); });
  if ('IntersectionObserver' in window) { const observer = new IntersectionObserver((entries, obs) => entries.forEach(entry => { if (entry.isIntersecting) { finishReveal(entry.target); obs.unobserve(entry.target); } }), { rootMargin: '0px 0px 80px', threshold: 0.02 }); reveals.forEach(element => observer.observe(element)); } else reveals.forEach(finishReveal);

  if (matchMedia('(hover: hover) and (pointer: fine)').matches) document.querySelectorAll('.service-card, .platform-card, .diff-card, .pillar-card, .workflow-card, .stats-grid, .industry-card').forEach(card => {
    card.addEventListener('pointermove', event => { const rect = card.getBoundingClientRect(); card.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`); card.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`); }, { passive: true });
    card.addEventListener('pointerleave', () => { card.style.removeProperty('--mouse-x'); card.style.removeProperty('--mouse-y'); }, { passive: true });
  });
});
