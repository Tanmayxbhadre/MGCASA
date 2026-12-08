# MGCASA Redesign Strategy — Big-4 Boutique Advisory Aesthetic

## Goal
Transform from "template-feeling agency site" → "serious, senior-partner-led advisory firm"
Reference: Stripe/Brex marketing restraint + Big-4 gravitas

---

## Key Changes Summary

### 1. PALETTE & TONE REFINEMENT
- **Gold usage**: Reduce to kicker badges, one accent line per section, icons, CTA hover only
- **Dark mode**: Premium fintech dashboard (near-black, cool greys, one warm accent) NOT "luxury jewelry"
- **Light mode**: Off-white/paper background, charcoal text, 1px borders instead of heavy shadows
- **Card styling**: Flatten drop-shadows to subtle 1px border + soft hover shadow only
- **Remove**: Bouncy easing (--ease-bounce) from static UI; reserve for 1-2 intentional micro-interactions

### 2. TYPOGRAPHY HIERARCHY
- **Playfair Display**: H1, section H2 only → NOT for card titles, stats, body
- **Plus Jakarta Sans**: Everything else (cards, stats, body) for "operations/enterprise software" feel
- **Hero H1**: Slightly smaller, tighter line-height (1.05–1.1) for confidence
- **Kicker badges & nav**: Increase letter-spacing to 11–12px, 0.08em for corporate tone

### 3. INFORMATION ARCHITECTURE (Keep Structure, Elevate Presentation)
- **Hero**: Lead with one clear value prop + supporting sentence; replace 4-stat strip with 3 sharper, more credible stats
- **About**: Smaller founder portrait (credential style, not testimonial); firm/partner layout
- **Pillars**: Both side-by-side on desktop with equal weight; replace large header images with compact icon+label
- **Services**: Persistent one-line description visible (not hover-only); accordion on mobile preserved
- **Industries**: Uniform icon stroke/size; subtle hover → icon fills from outline to solid
- **Platforms/Tech Tabs**: Keep tab behavior; add high-contrast active state + sliding underline (CSS transform)
- **Workflow**: Horizontal numbered process on desktop (01→04, thin line); vertical stepper on mobile
- **Why Us / Testimonials**: Tighten copy; testimonials as quote cards, NOT stacked card-grid style
- **FAQs**: Smooth accordion animation (max-height/grid-template-rows); preserve all aria wiring
- **Contact/Form**: Tighter form styling, smaller inputs, calmer submit button

### 4. MOBILE-FIRST CSS REBUILD
- Base styles target 360–420px
- Min-width breakpoints: 540px, 768px, 1100px, 1440px
- All grids degrade to 1–2 column under 768px
- Respect safe-area-inset (iOS/Android)
- Form inputs: full-width, font-size ≥16px, labels always visible
- Tap targets: min 44×44px
- Floating WhatsApp: auto-hide or reposition above mobile action bar

### 5. ANIMATION & MICRO-INTERACTION
- **Entrance**: translateY(16px)→0 + opacity 0→1, 450–550ms, var(--ease-fluid)
- **Stagger**: max 60–80ms between siblings
- **Nav scroll**: Smooth 250ms transition (not instant snap)
- **Buttons**: Hover → translateY(-1px) + shadow, 150–200ms ease-out
- **Tabs**: Sliding bar (CSS transform translateX), 300ms var(--ease-fluid)
- **Accordions**: Smooth max-height/grid-template-rows, 300–350ms
- **Industry icons**: Hover/focus → stroke→fill or color shift, 200ms
- **Theme toggle**: Rotate+fade sun/moon, 200–250ms
- **Avoid**: Parallax, auto-play, looping idle animations, --ease-bounce on static UI
- **Respect**: prefers-reduced-motion everywhere

### 6. TECHNICAL CONSTRAINTS
- No new frameworks or build step
- No new dependencies beyond existing Google Fonts
- Preserve: localStorage theme, ?theme= URL param, Google Apps Script form, all aria-*, IntersectionObserver reveal
- Keep all section IDs (#about, #pillars, #services, etc.) and form field IDs unchanged
- Keep all existing JS hooks (.service-card, .faq-item, .tech-tab-btn, etc.)
- Images: width/height attributes to prevent layout shift

---

## Implementation Order

### Phase 1: Palette & Base Styles (High Impact, Low Risk)
1. Update color tokens for restrained gold usage
2. Flatten card shadows (1px border + subtle hover shadow)
3. Refactor light/dark theme for fintech/institutional feel
4. Remove --ease-bounce from static UI

### Phase 2: Typography & Layout (Medium Impact, Medium Risk)
1. Refactor headline hierarchy (Playfair H1/H2 only; Plus Jakarta everywhere else)
2. Update kicker badge styling and letter-spacing
3. Refactor hero section: simpler copy, 3 sharper stats, two quieter CTAs
4. Flatten card/button styling (reduce visual noise)

### Phase 3: Section-by-Section Refinement (Medium Impact, High Risk — requires careful testing)
1. About/Leadership: founder credential card
2. Pillars: side-by-side desktop, compact headers
3. Services: persistent descriptions, smooth accordion
4. Industries: uniform icons, subtle fill hover
5. Platforms: tab underline animation
6. Workflow: horizontal process diagram
7. Testimonials: quote cards (not card-grid)
8. FAQs: smooth accordion
9. Contact/Form: tighter styling

### Phase 4: Mobile-First CSS Rebuild (Medium Impact, High Risk — comprehensive testing required)
1. Base styles for 360px mobile
2. Breakpoints: 540px, 768px, 1100px, 1440px
3. Grid degradation and stacking
4. Safe-area-inset padding
5. Form responsive tweaks

### Phase 5: Animation & Motion Polish (Low Impact, Medium Risk)
1. Entrance animations (IntersectionObserver reveal)
2. Hover/focus states (buttons, icons, tabs)
3. Scroll-triggered effects (nav header)
4. Theme toggle animation
5. prefers-reduced-motion validation

### Phase 6: Final QA & Testing (High Impact, High Risk)
1. Light/dark theme both work at 360px, 768px, 1100px, 1440px
2. Form submission to Google Apps Script works
3. All aria-* attributes intact
4. prefers-reduced-motion disables motion
5. Lighthouse performance pass

---

## Risk Mitigation

- **Keep all section IDs, form field IDs, and JS hooks unchanged** — refactor CSS/markup within sections only
- **Test frequently at mobile breakpoints** — build mobile-first to avoid responsive breakage
- **Validate theme toggle and form submission early** — these are critical paths
- **Preserve prefers-reduced-motion logic** — extend existing check to new animations
- **Use CSS custom properties for all new motion durations** — makes global adjustments easy

---

## Success Criteria

✅ Looks like Big-4 boutique (Stripe/Brex aesthetic): restrained, confident, premium  
✅ Mobile works flawlessly at 360px, 768px, 1100px, 1440px  
✅ Light and dark themes both feel intentional  
✅ All interactions smooth and responsive, NO layout jank  
✅ Form submission to Google Apps Script works  
✅ prefers-reduced-motion respected everywhere  
✅ Lighthouse Performance > 90, Accessibility > 95  
✅ No new dependencies or build step  

---

## Next Step

Start Phase 1: Palette & Base Styles (color tokens, shadow flattening, fintech feel).
