# MGCASA "Alive" Motion - Testing Checklist

## ⏱️ QUICK 5-MINUTE VERIFICATION

Open `index.html` in your browser and verify:

### 1. ✅ Country Marquee (Below Hero Stats)
- [ ] Marquee scrolls continuously right-to-left
- [ ] Loop is seamless (no visible jump or seam)
- [ ] 7 countries visible: 🇮🇳 India, 🇺🇸 USA, 🇬🇧 UK, 🇨🇦 Canada, 🇦🇺 Australia, 🇦🇪 UAE, 🇸🇬 Singapore
- [ ] Hover over marquee: Animation pauses
- [ ] Fade masks at edges (not abrupt cut)

### 2. ✅ Animated Stats Count-Up (Hero Section)
- [ ] Scroll to hero stats-grid
- [ ] Numbers count up: 0→2, 0→10
- [ ] "CA-led" stays static (not animated)
- [ ] Animation is smooth, natural (not robotic)
- [ ] Lands on exact final value (2, 10)
- [ ] Only happens once (refresh page to test again)

### 3. ✅ Floating Gradient Orbs
- [ ] Hero section: Soft gold glow visible top-right (subtle, not obvious)
- [ ] Contact section: Soft dark glow visible bottom-left (subtle)
- [ ] Orbs create atmospheric depth (not distracting)
- [ ] Very slow subtle drift (20-30s to notice movement)

### 4. ✅ Card Hover Consistency
Test hover on these cards:
- [ ] Service cards (10 services grid)
- [ ] Pillar cards (2 practice desks)
- [ ] Industry cards (6 industries grid)
- [ ] Platform cards (tech stack)
- [ ] Workflow cards (process steps)
- [ ] Testimonial cards
- [ ] FAQ items
- [ ] Stats grid

**Expected:** All lift 3-4px, border color shifts, shadow deepens, icons scale 1.08x

### 5. ✅ Pulse Dot Breathing
- [ ] All kicker badges have pulse dot
- [ ] Dot glows softly (1.8s pulse)
- [ ] Not distracting, subtle glow

### 6. ✅ Hero Visual Float
- [ ] Finance dashboard illustration floats gently up and down
- [ ] Very subtle (±6px over 6 seconds)
- [ ] Creates "alive" feel on page load

### 7. ✅ Theme Toggle Icon Rotation
- [ ] Click theme toggle (sun/moon button)
- [ ] Icon rotates smoothly as it swaps
- [ ] No instant pop, smooth fade+rotation

---

## 🧪 COMPREHENSIVE TESTING (15 minutes)

### Responsive Testing
Test at these viewport widths:

#### Mobile (360px)
- [ ] Open Chrome DevTools → Toggle device toolbar
- [ ] Set width to 360px (iPhone SE)
- [ ] No horizontal scrollbar
- [ ] Marquee readable (one item at a time comfortable)
- [ ] Stats count up smoothly
- [ ] Cards tap-friendly (hover effects still work on tap)
- [ ] Orbs optimized (smaller, less blur)

#### Tablet (768px)
- [ ] Set width to 768px (iPad)
- [ ] Marquee loops smoothly
- [ ] All animations smooth
- [ ] No layout jank

#### Desktop (1440px)
- [ ] Set width to 1440px (Full HD laptop)
- [ ] All animations working
- [ ] Orbs visible and subtle
- [ ] Marquee at optimal speed

---

## ♿ Accessibility Testing

### Reduced Motion Test
**Chrome:** DevTools → Rendering → Emulate CSS media "prefers-reduced-motion: reduce"

Verify when reduced motion is enabled:
- [ ] Marquee: Animation stops, displays as static wrapped row
- [ ] Stats count-up: Instant final values (no animation)
- [ ] Orbs: Static (no drift)
- [ ] Hero visual: Static (no float)
- [ ] Pulse dots: Static (no glow)
- [ ] Card hovers: Still work (no translateY disabled, only new animations)

### Keyboard Navigation
- [ ] Tab through marquee: Pauses on focus-within
- [ ] Tab through all cards: Hover effects work on :focus
- [ ] Tab through navigation: Smooth, no jank
- [ ] Tab through form: All inputs accessible

---

## 🔍 Functionality Preservation

### Critical Paths (Must Still Work):
- [ ] Theme toggle: Light ↔ Dark switching works
- [ ] Navigation: All 10 anchor links work (#about, #pillars, #services, etc.)
- [ ] Mobile menu: Opens/closes correctly
- [ ] Form submission: Google Apps Script endpoint responding
- [ ] Service cards (mobile): Accordion expand/collapse
- [ ] FAQ items: Accordion expand/collapse
- [ ] Platform tabs: Tab switching works
- [ ] Pillar toggle (mobile): Switching between Global/Indian desks

### Form Validation:
- [ ] Required fields highlight on error
- [ ] Submit button works
- [ ] Success/error messages display
- [ ] No console errors

---

## 🌐 Browser Testing

Test in multiple browsers:
- [ ] Chrome/Edge (Chromium): All animations smooth
- [ ] Firefox: All animations smooth, marquee loops correctly
- [ ] Safari (macOS): All animations smooth, orbs display correctly
- [ ] Mobile Safari (iOS): Touch-friendly, no layout issues
- [ ] Chrome Android: Touch-friendly, all animations work

---

## 🐛 Bug Checks

### Common Issues to Watch:
- [ ] No horizontal scroll at any width (360px - 1440px+)
- [ ] Marquee loop: NO visible jump/seam (should be seamless)
- [ ] Stats count-up: Lands on EXACT number (not 1.98 or 10.1)
- [ ] Orbs: Don't overflow container (no extra whitespace)
- [ ] Cards: Hover lift doesn't cause layout shift
- [ ] Theme toggle: Icons swap smoothly (no flash)
- [ ] Form: Still submits to Google Apps Script
- [ ] Mobile menu: Doesn't stay open when resizing to desktop

### Console Errors:
- [ ] Open DevTools → Console
- [ ] No JavaScript errors
- [ ] No CSS warnings (optional - warnings OK, errors not)

---

## ✅ PASS CRITERIA

**Website is ready for production if:**
1. ✅ Marquee loops seamlessly (no visible jump)
2. ✅ Stats count up smoothly and land on exact values
3. ✅ Orbs visible but subtle (atmospheric depth)
4. ✅ All cards hover consistently (3-4px lift)
5. ✅ prefers-reduced-motion disables all new animations
6. ✅ No horizontal scroll at 360px, 768px, 1100px, 1440px
7. ✅ Form submission still works
8. ✅ Theme toggle still works
9. ✅ No console errors
10. ✅ Mobile responsive and touch-friendly

---

## 🚨 ROLLBACK PLAN (If Issues Found)

If any critical issue:
```bash
git diff index.html styles.css script.js  # Review changes
git revert HEAD                             # Undo commit
git push origin main                        # Deploy reverted version
```

Or specific file rollback:
```bash
git checkout HEAD~1 -- script.js           # Restore previous script.js
git commit -m "Hotfix: Revert count-up animation"
git push origin main
```

---

## 📊 PERFORMANCE CHECKS (Optional)

### Lighthouse Audit:
1. Open Chrome DevTools → Lighthouse tab
2. Run audit (Mobile, Performance + Accessibility)
3. Check scores:
   - Performance: Should be ≥85 (animations use GPU transforms)
   - Accessibility: Should be ≥95 (all aria-* preserved)
   - Best Practices: Should be ≥90
   - SEO: Should be ≥90

### Expected Impact:
- Performance: Minimal impact (GPU-accelerated, transform-only animations)
- CLS (Cumulative Layout Shift): Should be <0.1 (no layout shift from animations)
- LCP (Largest Contentful Paint): Should be <2.5s (orbs don't block)
- FID (First Input Delay): Should be <100ms (animations don't block input)

---

## ✨ QUICK WINS TO VERIFY

**30-second visual check:**
1. Load homepage
2. Watch hero visual float gently
3. See pulse dots glow
4. See stats count up
5. Hover over service card → lifts smoothly
6. Watch marquee scroll continuously
7. Toggle theme → icon rotates smoothly
8. Scroll to contact → see subtle orb glow

**If all 8 work: ✅ Implementation successful!**

---

## 📞 SUPPORT

If issues arise:
1. Check this checklist first
2. Review ALIVE-MOTION-IMPLEMENTATION.md for technical details
3. Check browser console for errors
4. Test in incognito/private mode (rules out extension interference)
5. Clear cache and hard refresh (Cmd+Shift+R / Ctrl+Shift+F5)

---

**Status: Ready for testing. Expected result: Smooth, professional, "alive" feel throughout the site.** ✨
