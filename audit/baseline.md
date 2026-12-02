# Baseline audit — 2026-12-02

## Environment

- Local static server: `http://localhost:4173`
- Source inspected in full: `index.html` (1,605 lines), `styles.css` (2,679 lines), `script.js` (334 lines before the Phase 1 repair).
- Favicon assets present: `assets/favicon.svg` (vector/scalable), `assets/favicon.png` (350 × 208 px), and `favicon.ico` (PNG payload, 350 × 208 px).

## Initial findings

- The page hid `.reveal-on-scroll` content without JavaScript and retained transform/delay styles after revealing, suppressing card hover lifts.
- Theme setup read storage without protection, accepted arbitrary query-string themes, and ran after rendering.
- Desktop navigation contains eight links plus a toggle and CTA, with an unhandled collision range below desktop widths.
- The contact form used `fetch(..., { mode: "no-cors" })`, which cannot confirm delivery but displayed a success message.
- The mobile services and workflow sections are horizontal carousels without end-state feedback.

## Lighthouse and screenshots

The local execution image does not include a Lighthouse CLI or Playwright package, and the available in-app browser cannot export its captures as files. Numeric Lighthouse baseline and the requested screenshot artifact set therefore remain pending a Chrome/Lighthouse-capable CI or local run. Responsive checks were opened at 320 px before implementation; the remaining exact widths are tracked in the final QA backlog.
