# Reference Architecture & Interaction Pattern Analysis

*Subject: Structural & UX patterns observed on https://www.sourceinsol.com/ (desktop `1440px` and mobile `500px` inspection).*
*Constraint Compliance: Patterns only — zero copied text, assets, logos, imagery, icons, colors, or unsupported claims.*

## 1. Layout & Information Architecture Patterns
- **Asymmetric Split Hero:** Left-aligned proposition + single primary CTA pill paired with a right-side ambient visual (`1440px`), collapsing into stacked single-column flow above the visual on mobile (`< 768px`).
- **Jurisdiction / Country Marquee Strip:** Horizontal row of country/flag markers below the hero fold on desktop; adapts cleanly on mobile without overflowing the viewport.
- **Sticky Top Navigation:** Concise single-row navigation bar (`<= 5` top-level items + primary action pill) that collapses into a mobile drawer menu at small viewports.
- **Section Cadence:** Clear alternating rhythm pairing split narrative + structured grid blocks:
  - Asymmetric feature/service split (heading left, structured cards right).
  - Step-by-step engagement sequence (horizontal multi-column flow on desktop -> stacked timeline on mobile).
  - Split "Differentiators" section (visual card on left, 2-column feature matrix on right).
  - Tabbed technology/platform matrix (segmented pill tabs switching filtered panels).
  - Clean single-column FAQ accordion (`grid-template-rows: 0fr -> 1fr`) near page end.
  - Direct consultation form paired with contact details, and compact multi-column footer.

## 2. Spacing & Responsive Rhythm
- Desktop generous vertical section spacing (`80px–112px`) scaling down on mobile (`44px–56px`) for comfortable scrolling.
- Card containers use clear hairline borders and generous internal whitespace without heavy drop shadows competing for visual attention.
- Multi-column grids gracefully step down: `4/3 columns (desktop)` -> `2 columns (tablet)` -> `1 column or compact 2-column chips (mobile)`.

## 3. Interaction & Motion Patterns
- Smooth CSS transitions with hover-only card lift inside `@media (hover: hover) and (pointer: fine)`.
- Accessible ARIA tabs for segmented sections and accordion panels for FAQ & dense mobile content.
- Reduced-motion support disables continuous marquee movement and scroll transforms cleanly.
