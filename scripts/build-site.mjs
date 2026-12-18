import { copyFile, lstat, mkdir, readdir, rm } from 'node:fs/promises';
import { dirname, extname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const out = join(root, 'dist');
const files = [
  'index.html', '404.html', 'styles.css', 'script.js', 'globe.js',
  'favicon.ico', 'site.webmanifest', 'robots.txt', 'sitemap.xml',
];
const assetNotices = new Set(['assets/flags/LICENSE.txt', 'assets/fonts/playfair-display-OFL.txt', 'assets/fonts/plus-jakarta-sans-OFL.txt']);
const assetTypes = new Set(['.avif', '.gif', '.ico', '.jpeg', '.jpg', '.png', '.svg', '.webp', '.woff', '.woff2']);

async function copy(from) {
  // Never follow symlinks from the source tree into a deployment.
  if (!(await lstat(from)).isFile()) throw new Error(`Not a regular file: ${relative(root, from)}`);
  const to = join(out, relative(root, from));
  await mkdir(dirname(to), { recursive: true });
  await copyFile(from, to);
}

async function copyAssets(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const path = join(dir, entry.name);
    if (entry.isSymbolicLink()) throw new Error(`Symlink in assets: ${relative(root, path)}`);
    if (entry.isDirectory()) {
      await copyAssets(path);
    } else if (assetTypes.has(extname(entry.name).toLowerCase()) || assetNotices.has(relative(root, path))) {
      await copy(path);
    }
  }
}

await rm(out, { force: true, recursive: true });
await mkdir(out);
for (const file of files) await copy(join(root, file));
const assets = join(root, 'assets');
if (!(await lstat(assets)).isDirectory()) throw new Error('assets must be a real directory');
await copyAssets(assets);
console.log('Staged public site in dist/. Vercel Functions are discovered separately under api/.');
