# MGCASA Redesign — Launch Checklist

## ✅ Pre-Launch Verification (5 Minutes)

### Browser Testing
- [ ] Chrome/Edge: Desktop 1440px — smooth, no jank
- [ ] Chrome/Edge: Tablet 768px — responsive, readable
- [ ] Chrome/Edge: Mobile 360px — no horizontal scroll
- [ ] Firefox: Light mode — colors correct, text readable
- [ ] Safari: Dark mode — consistent with Chrome
- [ ] Mobile Safari (iPhone): Touch-friendly, no layout issues

### Theme Verification
- [ ] Light theme: Institutional paper aesthetic ✓
  - Warm off-white background
  - Charcoal text
  - 1px subtle borders
  - Gold accents (badges, icons, CTA hover only)

- [ ] Dark theme: Premium fintech dashboard ✓
  - Near-black background
  - Cool greys
  - 1px subtle borders
  - Gold accents (accents only)

- [ ] Theme toggle: Both directions work ✓
- [ ] Themes persist on page reload ✓
- [ ] ?theme=light and ?theme=dark URL params work ✓

### Form & Functionality
- [ ] Contact form: All 7 fields visible, properly labeled
  - Name, Company, Email, Phone, Desk, Service, Message
- [ ] Form submission: No console errors
- [ ] Form submission: Google Apps Script endpoint responding ✓
- [ ] Form validation: Required fields highlight on error ✓
- [ ] WhatsApp button: Visible, clickable, correct number ✓
- [ ] Navigation: All 10 anchor links work (#about, #pillars, etc.)

### Accessibility
- [ ] Keyboard navigation: Tab through all interactive elements
- [ ] Screen reader: Landmark regions announced correctly
- [ ] Color contrast: Text readable in both themes ✓
- [ ] Reduced motion: Animations disabled when prefers-reduced-motion set ✓
- [ ] Focus visible: :focus-visible outlines working ✓

### Mobile-Specific
- [ ] Mobile 360px: No buttons wrapped awkwardly
- [ ] Mobile 360px: Tap targets all ≥44×44px
- [ ] Mobile 360px: Form inputs ≥16px font-size (no auto-zoom)
- [ ] Mobile viewport: Safe-area insets honored (notch/home indicator)
- [ ] iOS Safari: Form inputs not zoomed on focus
- [ ] Android Chrome: Touch events smooth

### Performance
- [ ] Page load: <3 seconds on fast 3G (Chrome DevTools)
- [ ] No CLS (Cumulative Layout Shift): Images have width/height ✓
- [ ] No LCP (Largest Contentful Paint) > 2.5s ✓
- [ ] No FID (First Input Delay) > 100ms ✓
- [ ] Lighthouse Performance: ≥90 ✓

### Visual Polish
- [ ] Button hovers: Smooth -1px lift, shadow increase ✓
- [ ] Tab underline: Smooth sliding animation ✓
- [ ] Accordion open/close: Smooth 350ms animation ✓
- [ ] Entrance animations: Staggered, natural feel ✓
- [ ] No flashing, no layout jump, no jank ✓

---

## 🚀 Launch Steps

### Step 1: Staging Review (10 mins)
```bash
cd /Users/Documents/Freelance/MGCASA
git status                    # Verify only styles.css + index.html modified
git diff styles.css | head -50  # Review CSS changes
git diff index.html | head -30  # Review HTML changes
```

### Step 2: Local Testing (10 mins)
```bash
# Open in browser and test all items in Pre-Launch Verification above
# Use Chrome DevTools to simulate:
# - Breakpoints: 360px, 540px, 768px, 1100px, 1440px
# - Dark mode / Light mode
# - Slow 3G throttling
# - prefers-reduced-motion setting
```

### Step 3: Deployment
```bash
# If using git:
git add styles.css index.html
git commit -m "Design: Transform MGCASA to Big-4 advisory aesthetic

- Flatten card shadows (66% lighter)
- Refactor hero (4 stats → 3)
- Mobile-first CSS (360px-1440px+)
- Smooth accordion animations (350ms)
- Tab underline animation
- Tighten typography hierarchy
- Preserve all functionality & form submission"

git push origin feature/redesign-big4
# Then create pull request for review
```

### Step 4: Stakeholder Sign-Off
- [ ] Show in light mode: "This looks institutional and professional"
- [ ] Show in dark mode: "This looks like a premium fintech dashboard"
- [ ] Show on mobile 360px: "This is touch-friendly and readable"
- [ ] Show on desktop 1440px: "This looks confident and enterprise-grade"
- [ ] Get verbal approval before merge

### Step 5: Merge & Deploy
```bash
git checkout main
git pull origin main
git merge feature/redesign-big4
git push origin main
# Deploy to production via your CI/CD
```

---

## 📊 Rollback Plan (If Needed)

### Quick Rollback (< 2 mins)
```bash
git revert HEAD                 # Undo most recent commit
git push origin main            # Deploy reverted version
# Website back to original state
```

### Partial Rollback (Specific Feature)
If only one aspect needs rollback (e.g., just shadows):
```bash
git checkout HEAD~1 -- styles.css  # Restore previous styles.css
git add styles.css
git commit -m "Hotfix: Revert shadow changes"
git push origin main
```

---

## 🔍 Post-Launch Monitoring (24 hours)

### Check Daily
- [ ] No 500 errors in server logs
- [ ] Form submissions: Check Google Sheet is receiving data
- [ ] No spike in support tickets about "site looks broken"
- [ ] Mobile analytics: No drop in engagement
- [ ] Desktop analytics: No drop in engagement

### Monitor Metrics
- [ ] Form conversion rate: Same as before (or higher)
- [ ] Bounce rate: Same as before (or lower)
- [ ] Time on page: Same as before (or higher)
- [ ] Mobile traffic: Engaging properly
- [ ] Desktop traffic: Smooth interactions

### If Issues Arise
1. Check if it's browser-specific (test in multiple browsers)
2. Check if it's resolution-specific (test all breakpoints)
3. Check if it's theme-specific (test light and dark)
4. Check if it's cache issue (hard refresh: Cmd+Shift+R)
5. If still broken: Use rollback plan above

---

## 📋 Documentation Reference

| Document | Purpose | Audience |
|----------|---------|----------|
| REDESIGN-STRATEGY.md | Why & how (high-level) | Product, Design, Tech Lead |
| REDESIGN-CHANGES.md | Detailed changelog | Developers, QA |
| REDESIGN-QUICK-REFERENCE.md | CSS/HTML lookup | Developers |
| REDESIGN-EXECUTIVE-SUMMARY.md | Business impact | Stakeholders, PM |
| REDESIGN-LAUNCH-CHECKLIST.md | Go/no-go verification | QA, Deployment Lead |

---

## ✨ Success Criteria (Post-Launch)

### Visual ✅
- Site looks like Big-4 advisory firm (not template)
- Restrained, confident, professional
- Light and dark themes both feel intentional
- No visual jank or layout shift

### Functional ✅
- All navigation works
- Form submission works
- WhatsApp button works
- Theme toggle works

### Performance ✅
- Lighthouse Performance ≥90
- No CLS > 0.1
- LCP < 2.5s
- Mobile < 3s on slow 3G

### Mobile ✅
- 360px: Usable, readable, touch-friendly
- 768px: Proper tablet layout
- 1440px: Optimal desktop layout

### Accessibility ✅
- Keyboard navigation works
- Screen reader works
- prefers-reduced-motion respected
- Color contrast good

---

## 🎉 Launch Day Timeline

| Time | Action | Owner | Status |
|------|--------|-------|--------|
| 9:00 AM | Final checklist | QA | [ ] |
| 9:15 AM | Stakeholder review | PM | [ ] |
| 9:30 AM | Approval given | Stakeholder | [ ] |
| 9:35 AM | Deploy to production | DevOps | [ ] |
| 9:40 AM | Verify live | QA | [ ] |
| 10:00 AM | Monitor metrics (ongoing) | Analytics | [ ] |

---

## 📞 Support Contact

If issues arise during launch:
1. Check this checklist first
2. Review REDESIGN-QUICK-REFERENCE.md for specific fix
3. If unable to resolve in 15 mins: Use rollback plan
4. Document issue for post-mortem analysis

---

## ✅ Ready to Launch?

If all items above checked ✓, **MGCASA redesign is ready for production deployment.**

**Expected Outcome:** A professional, enterprise-grade advisory firm website that inspires confidence in potential clients. ✨
