import { createHash } from 'node:crypto';
import { copyFile, lstat, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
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
    if (entry.name.startsWith('.') || entry.name === 'testimonials') continue;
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
// Immutable names change whenever bytes change. Keep the root references in
// source for file previews, but generated HTML only uses fingerprinted resources.
const hash = bytes => createHash('sha256').update(bytes).digest('hex').slice(0, 12);
await mkdir(join(out, 'static'));
let html = await readFile(join(out, 'index.html'), 'utf8');
const fontNames = await readdir(join(out, 'assets/fonts'));
const fontRewrites = new Map();
for (const name of fontNames.filter(name => name.endsWith('.woff2'))) {
  const bytes = await readFile(join(out, 'assets/fonts', name));
  const dest = 'static/' + name.replace('.woff2', '.' + hash(bytes) + '.woff2');
  await writeFile(join(out, dest), bytes);
  fontRewrites.set('assets/fonts/' + name, dest);
}
for (const [original, dest] of fontRewrites) html = html.replaceAll(original, dest);
for (const unit of ['styles.css', 'script.js', 'globe.js']) {
  let content = await readFile(join(out, unit), 'utf8');
  if (unit === 'styles.css') {
    // Generated CSS is under static/; other relative asset references go up one level.
    for (const [original, dest] of fontRewrites) content = content.replaceAll(original, dest.slice(7));
    content = content.replace(/url\(\s*(["']?)assets\//g, 'url($1../assets/');
  }
  const dest = 'static/' + unit.replace(/\.(css|js)$/, '.' + hash(content) + '.$1');
  await writeFile(join(out, dest), content);
  html = html.replace(new RegExp('="' + unit.replace('.', '\\.') + '(?:\\?[^"]*)?"', 'g'), '="' + dest + '"');
}
await writeFile(join(out, 'index.html'), html);
console.log('Staged public site in dist/. Vercel Functions are discovered separately under api/.');
