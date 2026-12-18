# MGCASA Advisory website

Static homepage, deployed to Vercel. No package dependencies.

```sh
npm run check                       # Node.js 24 and Python 3.10+ (no network required)
python3 -m http.server 8777 --bind 127.0.0.1 --directory dist
```

Open <http://127.0.0.1:8777/>. This local server previews static files only; it does not run Vercel Functions, redirects or the branded Vercel 404. Do not submit real visitor information during testing.

Use the [release runbook](docs/release.md) before merging changes. Public site files are staged into `dist/` by `scripts/build-site.mjs`; keep internal documents, credentials, and source-only files out of the staged tree.

For a local browser preview, run `npm run preview`. It only serves on loopback and never sends enquiries. See [enquiry setup](docs/enquiry-setup.md) before enabling production intake.
