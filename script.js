/* MGCASA interactions: no framework, progressive enhancement first. */
(() => {
  const paramTheme = new URLSearchParams(location.search).get('theme');
  let storedTheme = null;
  try { storedTheme = localStorage.getItem('mgcasa_theme'); } catch (_) {}
  const initialTheme = paramTheme === 'light' || paramTheme === 'dark' ? paramTheme : (storedTheme || 'light');
  document.documentElement.dataset.theme = initialTheme;
  document.documentElement.classList.add('js');
})();

document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const setTheme = (value, save = false) => {
    const theme = value === 'light' ? 'light' : 'dark';
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#f7f5f0' : '#0d1210');
    document.querySelector('#theme-toggle')?.setAttribute('aria-pressed', String(theme === 'light'));
    if (save) try { localStorage.setItem('mgcasa_theme', theme); } catch (_) {}
  };
  setTheme(root.dataset.theme);
  document.querySelector('#theme-toggle')?.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true));

  const header = document.querySelector('.header'); let raf;
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(() => { header?.classList.toggle('scrolled', scrollY > 24); raf = null; }); };
  onScroll(); addEventListener('scroll', onScroll, { passive: true });

  const nav = document.querySelector('.nav-links'); const menu = document.querySelector('.mobile-toggle'); const backdrop = document.querySelector('.nav-backdrop'); let returnFocus;
  const isMobile = () => matchMedia('(max-width: 1100px)').matches;
  const closeMenu = () => {
    if (!nav || !menu) return;
    nav.classList.remove('active'); nav.hidden = true; nav.inert = true;
    if (backdrop) backdrop.hidden = true;
    document.body.classList.remove('menu-open');
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-label', 'Open mobile navigation');
    menu.classList.remove('is-open');
    returnFocus?.focus();
  };
  const openMenu = () => {
    if (!nav || !menu) return;
    returnFocus = document.activeElement;
    nav.hidden = false; nav.inert = false; nav.classList.add('active');
    if (backdrop) backdrop.hidden = false;
    document.body.classList.add('menu-open');
    menu.setAttribute('aria-expanded', 'true');
    menu.setAttribute('aria-label', 'Close mobile navigation');
    menu.classList.add('is-open');
    nav.querySelector('a')?.focus();
  };
  const syncMenu = () => {
    if (!nav) return;
    if (isMobile()) { nav.hidden = true; nav.inert = true; }
    else { nav.hidden = false; nav.inert = false; if (backdrop) backdrop.hidden = true; document.body.classList.remove('menu-open'); }
  };
  syncMenu(); matchMedia('(max-width: 1100px)').addEventListener('change', syncMenu);
  menu?.addEventListener('click', () => isMobile() && (nav.hidden ? openMenu() : closeMenu())); backdrop?.addEventListener('click', closeMenu); nav?.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav?.classList.contains('active')) closeMenu();
    if (event.key === 'Tab' && nav?.classList.contains('active')) { const items = [...nav.querySelectorAll('a')]; const first = items[0], last = items.at(-1); if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); } }
  });

  // Reveal only when JS is available. Include any hardcoded .reveal-on-scroll elements too so none stay hidden.
  const reveal = [...new Set(document.querySelectorAll('.reveal-on-scroll,.section-header,.about-text-side,.about-visual-side,.why-photo-side,.why-content-side,.pillars-grid>* ,.services-grid>* ,.industries-grid>* ,.platforms-grid>* ,.workflow-grid>* ,.differentiators-grid>* ,.faq-item,.contact-info-card,.consultation-form-card'))];
  const show = node => { node.classList.add('reveal-visible'); const cleanup = e => { if (e.propertyName === 'opacity' || reducedMotion) { node.classList.remove('reveal-on-scroll', 'reveal-visible'); node.style.removeProperty('--delay'); node.removeEventListener('transitionend', cleanup); } }; node.addEventListener('transitionend', cleanup); };
  if (reducedMotion) reveal.forEach(show); else {
    reveal.forEach((node, i) => { node.classList.add('reveal-on-scroll'); node.style.setProperty('--delay', `${(i % 4) * 65}ms`); });
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { show(entry.target); observer.unobserve(entry.target); } }), { threshold: .01, rootMargin: '0px 0px 100px' });
      reveal.forEach(node => observer.observe(node));
    } else reveal.forEach(show);
    const checkRevealFallback = () => {
      const vh = window.innerHeight;
      reveal.forEach(node => {
        if (node.classList.contains('reveal-on-scroll') && !node.classList.contains('reveal-visible')) {
          if (node.getBoundingClientRect().top <= vh + 120) show(node);
        }
      });
    };
    addEventListener('scroll', checkRevealFallback, { passive: true });
    addEventListener('resize', checkRevealFallback, { passive: true });
    addEventListener('load', checkRevealFallback);
    setTimeout(checkRevealFallback, 200);
  }

  const desk = document.querySelector('#client-desk');
  const selectDesk = target => { if (desk) desk.value = target; if (target.includes('Indian')) document.querySelector('[data-target="domestic-pillar"]')?.click(); };
  document.querySelectorAll('.audience-route').forEach(link => link.addEventListener('click', () => selectDesk(link.dataset.desk)));
  document.querySelectorAll('.pillar-toggle-btn').forEach(button => button.addEventListener('click', () => { document.querySelectorAll('.pillar-toggle-btn').forEach(b => b.classList.toggle('active', b === button)); document.querySelectorAll('.pillar-card').forEach(card => card.classList.toggle('active-mobile-pillar', card.id === button.dataset.target)); }));

  // Animated count-up for stats
  const statNums = document.querySelectorAll('.stat-num[data-target]');
  if (statNums.length && 'IntersectionObserver' in window) {
    const countUpObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.dataset.target);
          
          if (reducedMotion) {
            el.textContent = target;
            countUpObserver.unobserve(el);
            return;
          }
          
          const duration = 1400;
          const startTime = performance.now();
          
          const easeOutQuad = t => t * (2 - t);
          
          const updateCount = currentTime => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easedProgress = easeOutQuad(progress);
            const current = Math.floor(easedProgress * target);
            
            el.textContent = current;
            
            if (progress < 1) {
              requestAnimationFrame(updateCount);
            } else {
              el.textContent = target;
              countUpObserver.unobserve(el);
            }
          };
          
          requestAnimationFrame(updateCount);
        }
      });
    }, { threshold: 0.5 });
    
    statNums.forEach(num => countUpObserver.observe(num));
  }

  // Make existing service cards a one-at-a-time accessible mobile accordion, retaining desktop cards.
  document.querySelectorAll('.service-card').forEach((card, index) => {
    const title = card.querySelector('.service-name'); const body = card.querySelector('.service-body'); const link = card.querySelector('.service-link'); if (!title || !body || !link) return;
    const service = title.textContent.trim(); const id = `service-panel-${index + 1}`;
    const toggle = document.createElement('button'); toggle.type = 'button'; toggle.className = 'service-toggle'; toggle.id = `service-toggle-${index + 1}`; toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-controls', id); toggle.textContent = service; title.before(toggle); title.hidden = true;
    const summary = document.createElement('p'); summary.className = 'service-summary'; summary.textContent = body.textContent.trim().split(',')[0] + '.'; toggle.after(summary);
    body.parentElement.id = id; body.parentElement.setAttribute('role', 'region'); body.parentElement.setAttribute('aria-labelledby', toggle.id);
    link.dataset.service = service; link.setAttribute('aria-label', `Request consultation for ${service}`);
    toggle.addEventListener('click', () => { const open = !card.classList.contains('is-open'); document.querySelectorAll('.service-card.is-open').forEach(other => { other.classList.remove('is-open'); other.querySelector('.service-toggle')?.setAttribute('aria-expanded', 'false'); }); card.classList.toggle('is-open', open); toggle.setAttribute('aria-expanded', String(open)); });
    link.addEventListener('click', () => { const serviceSelect = document.querySelector('#client-service'); if (serviceSelect) serviceSelect.value = service; });
  });

  // Proper tabs for platforms and mobile practice desk controls.
  const tabs = [...document.querySelectorAll('.tech-tab-btn')]; const panels = [...document.querySelectorAll('.tech-panel')];
  if (tabs.length) { const list = tabs[0].parentElement; list.setAttribute('role', 'tablist'); tabs.forEach((tab, index) => { const panel = document.querySelector(`#tab-${tab.dataset.tab}`); tab.setAttribute('role', 'tab'); tab.id = `platform-tab-${tab.dataset.tab}`; tab.setAttribute('aria-controls', panel.id); tab.setAttribute('aria-selected', String(index === 0)); tab.tabIndex = index ? -1 : 0; panel.setAttribute('role', 'tabpanel'); panel.setAttribute('aria-labelledby', tab.id); panel.hidden = index !== 0; const activate = () => { tabs.forEach(t => { const selected = t === tab; t.classList.toggle('active', selected); t.setAttribute('aria-selected', String(selected)); t.tabIndex = selected ? 0 : -1; }); panels.forEach(p => { p.classList.toggle('active', p === panel); p.hidden = p !== panel; }); tab.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: reducedMotion ? 'auto' : 'smooth' }); }; tab.addEventListener('click', activate); tab.addEventListener('keydown', e => { const key = e.key; if (!['ArrowRight','ArrowLeft','Home','End'].includes(key)) return; e.preventDefault(); const next = key === 'Home' ? 0 : key === 'End' ? tabs.length - 1 : (index + (key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length; tabs[next].focus(); tabs[next].click(); }); }); }

  document.querySelectorAll('.faq-item').forEach((item, index) => { const button = item.querySelector('.faq-header'); const panel = item.querySelector('.faq-body'); if (!button || !panel) return; button.id = `faq-question-${index + 1}`; panel.id = `faq-answer-${index + 1}`; button.setAttribute('aria-controls', panel.id); panel.setAttribute('role', 'region'); panel.setAttribute('aria-labelledby', button.id); panel.inert = !item.classList.contains('active'); button.addEventListener('click', () => { const opening = !item.classList.contains('active'); document.querySelectorAll('.faq-item').forEach(other => { other.classList.remove('active'); other.querySelector('.faq-header').setAttribute('aria-expanded', 'false'); other.querySelector('.faq-body').inert = true; }); if (opening) { item.classList.add('active'); button.setAttribute('aria-expanded', 'true'); panel.inert = false; } }); });

  document.querySelector('.optional-toggle')?.addEventListener('click', e => { const panel = document.querySelector('#optional-details'); const open = panel.hidden; panel.hidden = !open; e.currentTarget.setAttribute('aria-expanded', String(open)); e.currentTarget.textContent = open ? 'Hide additional details' : 'Add more details'; });
  document.querySelectorAll('.form-control').forEach(input => input.addEventListener('focus', () => setTimeout(() => input.scrollIntoView({ block: 'center', behavior: reducedMotion ? 'auto' : 'smooth' }), 200)));

  const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycby55ehAuYaG1DJSUF7VqLh9lxKI-eQoYFoYf4K7Vkd3EuBLst6o5dvfxqyYluUv2ovz/exec';
  const form = document.querySelector('#consultation-form'); const status = document.querySelector('#form-status'); let toastTimer;
  const report = (message, type = 'error') => {
    if (!status) return;
    status.textContent = message; status.dataset.state = type;
    status.focus({ preventScroll: true });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { status.textContent = ''; status.dataset.state = ''; }, 6000);
  };

  // Clear inline validation errors as soon as the user fixes a field
  ['client-name', 'client-email', 'client-phone'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', () => {
      const input = document.getElementById(id);
      const error = document.getElementById(`${id}-error`);
      if (input?.getAttribute('aria-invalid') === 'true') {
        input.removeAttribute('aria-invalid');
        if (error) error.textContent = '';
      }
    });
  });

  form?.addEventListener('submit', async event => {
    event.preventDefault();
    const fields = [
      { id: 'client-name', test: value => value.trim().length > 1, message: 'Enter your full name.' },
      { id: 'client-email', test: value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), message: 'Enter a valid email address.' },
      { id: 'client-phone', test: value => /^\+?[0-9 ()-]{7,}$/.test(value), message: 'Enter a phone number including country code.' }
    ];
    let first;
    fields.forEach(field => {
      const input = document.getElementById(field.id);
      const error = document.getElementById(`${field.id}-error`);
      const valid = field.test(input.value);
      input.setAttribute('aria-invalid', String(!valid));
      if (error) error.textContent = valid ? '' : field.message;
      if (!valid && !first) first = input;
    });
    if (first) { report('Please correct the highlighted fields below.'); first.focus(); return; }

    const submitBtn = form.querySelector('button[type="submit"]');
    const submitLabel = submitBtn?.querySelector('span');
    const originalLabel = submitLabel ? submitLabel.textContent : '';
    if (submitBtn) { submitBtn.disabled = true; submitBtn.style.opacity = '0.75'; }
    if (submitLabel) submitLabel.textContent = 'Submitting Request...';

    const payload = {
      name: document.getElementById('client-name').value.trim(),
      company: document.getElementById('client-company')?.value.trim() || '',
      email: document.getElementById('client-email').value.trim(),
      phone: document.getElementById('client-phone').value.trim(),
      desk: document.getElementById('client-desk')?.value || '',
      service: document.getElementById('client-service')?.value || '',
      message: document.getElementById('client-message')?.value.trim() || ''
    };

    try {
      await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      report(`Thank you, ${payload.name}. Your confidential request has been received; our partner team will respond shortly.`, 'success');
      form.reset();
    } catch (_) {
      report('Network issue submitting request. Please try again or reach us directly on WhatsApp.', 'error');
    } finally {
      if (submitBtn) { submitBtn.disabled = false; submitBtn.style.opacity = ''; }
      if (submitLabel) submitLabel.textContent = originalLabel;
    }
  });
});
