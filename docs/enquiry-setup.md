# Consultation form release checklist

The public browser posts to `/api/enquiry`. The function returns a receipt only after the firm’s Google Apps Script writes the enquiry to Google Sheets (or matches a retry already stored). Never install a public browser token or commit an environment file. If the integration is unconfigured or its receipt does not match, the form says it cannot confirm delivery and keeps direct contact available.

## Transitional production behavior

Only the canonical production host, with both bridge settings absent, forwards to the same legacy receiver used before this release. The browser receives an unconfirmed outcome and avoids resending identical details within that opened form. A preview never uses the firm’s legacy endpoint. A partially configured bridge fails closed. Once both protected bridge settings are provided, only the new receipt-based receiver is used.

## Firm account setup (not done by the code change)

1. In the firm’s approved Google account, create a private sheet tab named `Enquiries`. Set row one to: `Receipt, Received at, Full name, Email, Phone, Company, Desk, Service, Message, Notification queued at`. Confirm which firm users need access and agree the retention period before launch.
2. Deploy the code in `integrations/enquiry-receiver.gs` as a new Apps Script web app, executing as the firm account. Restricted token verification is required because the Vercel function connects without Google sign-in. In Script Properties set `SHEET_ID` and `BRIDGE_TOKEN` (use a unique, randomly generated value of at least 32 characters). Keep credentials in the service’s protected settings, never in Git or chat.
3. In Vercel set `ENQUIRY_APPS_SCRIPT_URL` to the new `https://script.google.com/macros/s/.../exec` deployment, and `ENQUIRY_BRIDGE_TOKEN` to the same bridge token. An old opaque Apps Script URL is not automatically compatible. This endpoint is not publicly written in front-end code.
4. If the firm wants notifications, set `ENQUIRY_NOTIFY_TO` in Script Properties and install a time-driven trigger for `notifyPendingEnquiries`. Failed or unconfigured notifications do not undo received enquiries; the private spreadsheet is authoritative. The trigger sends a count only, not visitor details. Check delivery separately. Review spreadsheet access, record deletion and notification quota before turning it on.
5. With the firm’s approval, test a single synthetic enquiry in an isolated receiver or labelled preview: verify the receipt and exactly one row after a retry, then check the notification if enabled. Test that closing/reloading the page does not restore private form contents. Do not enable the live form against a receiver you have not verified.
6. On the production service, review rate-limit options if the site sees spam. The receiver’s per-minute guard is best-effort, not a substitute for an enforced edge rate limit.

The Node tests mock all external services. They do not submit an enquiry or send email.
