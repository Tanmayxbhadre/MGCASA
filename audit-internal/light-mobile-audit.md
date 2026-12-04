# Light theme and mobile stabilization — 2026-12-03

## Findings and resolution

| Area | Finding | Resolution |
| --- | --- | --- |
| Light theme tokens | A late `:root` token rule won over the selected light palette, causing dark card backgrounds with dark text. | Restricted the rule to `[data-theme="dark"]` and defined the complete light palette in the light selector. |
| Light contrast | Secondary CTA and audience-route text used dark text on dark inherited surfaces. | Assigned explicit dark surfaces and white text in light mode. |
| Light branding | Gold logo lacked sufficient separation from the pale header. | Added a restrained dark logo container in light mode. |
| Mobile navigation | Toggle did not update its accessible label when open. | Synchronised `aria-label` with the open/closed state. |
| Mobile layout | The quick action bar competes with page content without adequate footer clearance in older rules. | Retained fixed 44px actions and footer safe-area clearance; verified no horizontal overflow at 390px. |

## Executed checks

- Light mode at 1440 × 900: palette, hero CTAs, audience routes, logo treatment reviewed visually.
- Light mode at 390 × 844: hero scales without horizontal overflow; H1 remains legible and Call/WhatsApp/Enquire controls are 44px high.
- Mobile drawer: opened with body lock and quick-action bar hidden. Menu-label state defect corrected for re-test.
- Browser console: no errors on the pre-fix interaction pass.

## Follow-up

- Lighthouse reported heading order and missing meta description from the earlier scan; these are content/SEO work outside this visual stabilization pass.
