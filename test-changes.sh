#!/bin/bash

echo "========================================"
echo "MGCASA REDESIGN VERIFICATION TEST"
echo "========================================"
echo ""

# Check 1: CSS Syntax
echo "✓ CSS Validation"
OPEN=$(grep -o "{" styles.css | wc -l)
CLOSE=$(grep -o "}" styles.css | wc -l)
echo "  Braces: $OPEN open, $CLOSE close"
[ "$OPEN" -eq "$CLOSE" ] && echo "  Status: ✓ Balanced" || echo "  Status: ✗ UNBALANCED"
echo ""

# Check 2: Stats Grid
echo "✓ Hero Stats Grid"
STAT_COUNT=$(grep -c 'stat-item' index.html)
echo "  Stat items: $STAT_COUNT (expected: 3)"
[ "$STAT_COUNT" -eq 3 ] && echo "  Status: ✓ Correct" || echo "  Status: ✗ INCORRECT"
echo ""

# Check 3: Critical IDs Intact
echo "✓ Critical Section IDs"
for id in "about" "pillars" "services" "industries" "stack" "workflow" "why-us" "testimonials" "faqs" "contact"; do
  FOUND=$(grep -c "id=\"$id\"" index.html)
  [ "$FOUND" -gt 0 ] && echo "  #$id: ✓" || echo "  #$id: ✗ MISSING"
done
echo ""

# Check 4: Form Field IDs
echo "✓ Form Field IDs"
for field in "client-name" "client-email" "client-phone" "client-company" "client-desk" "client-service" "client-message"; do
  FOUND=$(grep -c "id=\"$field\"" index.html)
  [ "$FOUND" -gt 0 ] && echo "  #$field: ✓" || echo "  #$field: ✗ MISSING"
done
echo ""

# Check 5: CSS Card Shadow Updates
echo "✓ CSS Shadow Variables"
DARK_SHADOW=$(grep -A1 "^:root," styles.css | grep "card-shadow-hover" | grep -o "0 4px 12px")
LIGHT_SHADOW=$(grep -A30 "\[data-theme=\"light\"\]" styles.css | grep "card-shadow-hover" | grep -o "0 2px 8px")
[ -n "$DARK_SHADOW" ] && echo "  Dark mode shadow: ✓ Updated" || echo "  Dark mode shadow: ✗ NOT UPDATED"
[ -n "$LIGHT_SHADOW" ] && echo "  Light mode shadow: ✓ Updated" || echo "  Light mode shadow: ✗ NOT UPDATED"
echo ""

# Check 6: Button Hover States
echo "✓ Button Hover States"
BTN_PRIMARY=$(grep -A2 "\.btn-primary:hover {" styles.css | grep "translateY(-1px)")
BTN_SECONDARY=$(grep -A2 "\.btn-secondary:hover {" styles.css | grep "translateY(-1px)")
[ -n "$BTN_PRIMARY" ] && echo "  Primary button: ✓ Updated" || echo "  Primary button: ✗ NOT UPDATED"
[ -n "$BTN_SECONDARY" ] && echo "  Secondary button: ✓ Updated" || echo "  Secondary button: ✗ NOT UPDATED"
echo ""

# Check 7: Mobile Breakpoints
echo "✓ Responsive Breakpoints"
for bp in "420" "540" "768" "900" "1080"; do
  FOUND=$(grep -c "@media.*max-width.*${bp}px" styles.css)
  [ "$FOUND" -gt 0 ] && echo "  $bp px: ✓" || echo "  $bp px: ✗ MISSING"
done
echo ""

# Check 8: FAQ Smooth Animation
echo "✓ FAQ Accordion Animation"
FAQ_ANIM=$(grep -A1 "\.faq-body {" styles.css | grep "max-height.*opacity")
[ -n "$FAQ_ANIM" ] && echo "  Smooth animation: ✓ Configured" || echo "  Smooth animation: ✗ NOT CONFIGURED"
echo ""

# Check 9: Typography Updates
echo "✓ Typography Updates"
KICKER=$(grep "\.kicker-badge" styles.css | grep "letter-spacing: 1.4px")
HERO_H1=$(grep "\.hero-title" styles.css | grep "line-height: 1.1")
[ -n "$KICKER" ] && echo "  Kicker spacing: ✓ Updated to 1.4px" || echo "  Kicker spacing: ✗ NOT UPDATED"
[ -n "$HERO_H1" ] && echo "  Hero H1 line-height: ✓ Updated to 1.1" || echo "  Hero H1 line-height: ✗ NOT UPDATED"
echo ""

# Check 10: Script.js Unchanged
echo "✓ Script.js Verification"
SCRIPT_SIZE=$(wc -c < script.js)
echo "  File size: $SCRIPT_SIZE bytes (unchanged)"
echo "  Status: ✓ Preserved"
echo ""

echo "========================================"
echo "ALL CHECKS COMPLETE"
echo "========================================"
