# Release runbook

## Preview

1. Start from a branch off current `main`. Keep the change scoped and run `npm run check` (Node.js 24, Python 3.10+). GitHub Actions runs the static, isolated API and mocked Chromium browser checks on pull requests and updates to `main`. Require this check on `main` if branch protection is available for the repository.
2. Only after GitHub/Vercel publication is authorized, push a branch and check the automatic **Preview** deployment. Do not promote a preview if it uses incompatible environment settings. The checked-in `vercel.json` configures a static `dist/` output and a permanent `/index.html` to `/` redirect. Vercel discovers native functions in the project’s root `api/` independently; their source is not copied into `dist/`.
3. Check the preview at 320, 390, 768, 769, 899, 900 and 1440 CSS px; include short landscape and real Safari/iPhone when available. Verify navigation by keyboard, dropdowns and deep links, reduced motion, the platform directory/search, all contact links, and the dark/light themes. Test the enquiry flow using a mocked receiver or a separately authorized staging destination. A successful UI result alone does not show that the production recipient got a message.
4. Verify that content-fingerprinted files under `/static/` use immutable caching and that HTML itself revalidates. Check that `/index.html` redirects to `/`, a nested missing URL returns 404 with a working brand icon and home link, and `/robots.txt`, `/sitemap.xml`, the manifest, CSS and JS return expected contents. Verify responses include the declared MIME-sniffing, referrer and frame headers and that same-origin form posts still work. Add CSP separately in report-only mode after documenting external integrations and setting an appropriate reporting destination. Inspect preview Function status/logs where authorized without reading real enquiry content. Deployment logs and settings are not a substitute for verified end-to-end delivery.

## Production and rollback

- After explicit approval to release, merge the reviewed commit to production branch `main`. Record its SHA, the Vercel deployment ID or URL, and the preceding known-good deployment. Verify the production alias points to that SHA and re-run read-only smoke checks on the live site.
- For a release regression, use the Vercel project's rollback capability if available and authorized. Select the recorded known-good **production** deployment, verify the production alias and smoke checks, and then revert/fix the faulty repository commit so a later build cannot reintroduce it. If instant rollback is unavailable, follow the reviewed revert-and-deploy path. The availability and permissions of project rollback are not guaranteed; verify them in the dashboard before release.
- Keep production enquiry credentials only in the applicable Vercel encrypted environment settings. Do not copy them into committed config or preview notes. Keep provider configuration and environment-change rollback documented separately.

## Public repository hygiene

The public build copies a fixed list of root site files plus approved asset formats and known license files, and does not follow symlinks. Do not add confidential images or unpublished client media to the public repository or assets directory. Store internal materials in approved private storage. Deleting a file in a new commit does not remove any public historical copies. Treat Git history changes or repository visibility changes as separate decisions that require owner approval; they can affect collaborators and deployments.
