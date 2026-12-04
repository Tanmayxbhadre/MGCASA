# Client Inputs Needed Before Final Production Launch (`[TODO]` Checklist)

Please obtain confirmation or assets from **CA Ankush (MGCASA ADVISORY LLP)** for the following items before moving `index2.html` to production:

## 1. Brand & Visual Assets
- [ ] **Original Vector Logo Artwork:** High-res SVG/AI file of the MGCASA mark so horizontal wordmark (`logo.svg`) and square favicons (`16/32/48`, `180`, `192`, `512`) can be exported natively.
- [ ] **Founder Portrait (`CA Ankush`):** Professional headshot photo (`min 800×800px`) for the About / Principal section.
- [ ] **Founder Bio & ICAI Credentials:** Exact qualification suffix (e.g., FCA/ACA), year of admission, and concise 3–4 line founder story.

## 2. Statutory & Firm Registrations
- [ ] **LLPIN:** Official MCA LLP Identification Number for MGCASA ADVISORY LLP.
- [ ] **ICAI Firm Registration Number (FRN):** Confirm whether FRN should be displayed on the site.
- [ ] **Registered Office Address & Google Maps Link:** Exact office street address for the footer, contact card, and JSON-LD `Organization` schema.

## 3. Scope, Platform & Control Confirmations
- [ ] **Confirmed Platforms List:** Verify exact accounting, tax, and payroll tools actively supported by the team (e.g., QuickBooks, Xero, Zoho Books, TallyPrime, NetSuite, GST Portal, TRACES).
- [ ] **Information Security Controls:** Confirm which security controls (bilateral NDAs, encrypted portals, role-based access, MFA) are formally in place.
- [ ] **Onboarding & Response SLAs:** Confirm standard turnaround time for new client onboarding and form enquiry replies.
- [ ] **ICAI Advertising Compliance Sign-Off:** Final CA Ankush review of all wording per ICAI Website Guidelines.

## 4. Production Lead Capture, Analytics & Legal
- [ ] **Custom Production Domain:** Canonical domain (e.g., `https://mgcasaadvisory.com`).
- [ ] **Social Profiles & Calendar Booking Link:** LinkedIn company URL / Calendly link if applicable.
- [ ] **Legal Review:** Privacy Policy, Terms of Engagement, and Disclaimer pages drafted for CA review.
- [ ] **Environment Variables (for Vercel + Turnstile + Google Sheets `/api/lead`):** `APPS_SCRIPT_URL`, `TURNSTILE_SECRET`.
