"""Check the staged static site without making requests or handling visitor data."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit, urljoin
import json
import re
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / 'dist'
CANONICAL_HOST = 'mgcasa.vercel.app'
PAGES = ('index.html', '404.html')
PUBLIC_ROOT = {
    'assets', 'static', 'index.html', '404.html', 'styles.css', 'script.js', 'globe.js',
    'favicon.ico', 'site.webmanifest', 'robots.txt', 'sitemap.xml',
}
errors = []


class Page(HTMLParser):
    def __init__(self, name):
        super().__init__(convert_charrefs=True)
        self.name = name
        self.ids = Counter()
        self.references = []
        self.feed((DIST / name).read_text(encoding='utf-8'))

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get('id'):
            self.ids[attrs['id']] += 1
        for attr in ('src', 'href', 'data-photo'):
            if attrs.get(attr):
                url = attrs[attr]
                if self.name == '404.html' and attr == 'src' and not urlsplit(url).scheme and not url.startswith('/'):
                    errors.append(f'{self.name}: root-relative URL needed on nested error pages: {url}')
                self.references.append(url)
        for attr in ('srcset', 'data-photo-set', 'data-phone-photo'):
            for choice in (attrs.get(attr) or '').split(','):
                bits = choice.strip().split()
                if bits:
                    self.references.append(bits[0])
        if attrs.get('property') in {'og:image', 'og:url'} or attrs.get('name') == 'twitter:image':
            if attrs.get('content'):
                self.references.append(attrs['content'])


def check(ref, source, pages):
    url = urlsplit(ref)
    if (url.scheme or url.netloc) and not (
        url.scheme in {'', 'http', 'https'} and url.hostname == CANONICAL_HOST
    ):
        return  # No external requests in CI.
    path = unquote(urlsplit(urljoin('/' + source, ref)).path).lstrip('/') if url.path else source
    target = path or 'index.html'
    actual = (DIST / target).resolve()
    if not actual.is_relative_to(DIST.resolve()) or not actual.is_file():
        errors.append(f'{source}: missing or invalid local target {ref}')
    elif url.fragment and target in pages and unquote(url.fragment) not in pages[target].ids:
        errors.append(f'{source}: missing fragment {ref}')


pages = {name: Page(name) for name in PAGES}
for name, page in pages.items():
    for duplicate, count in page.ids.items():
        if count > 1:
            errors.append(f'{name}: duplicate id {duplicate!r}')
    for ref in page.references:
        check(ref, name, pages)

for styles in [DIST / 'styles.css', *(DIST / 'static').glob('*.css')]:
    for url in re.findall(r"""url\(\s*["']?([^)"'\s]+)["']?\s*\)""", styles.read_text(encoding='utf-8')):
        check(url, styles.relative_to(DIST).as_posix(), pages)
manifest = json.loads((DIST / 'site.webmanifest').read_text(encoding='utf-8'))
check(manifest['start_url'], 'site.webmanifest', pages)
for icon in manifest['icons']:
    check(icon['src'], 'site.webmanifest', pages)
sitemap = ET.parse(DIST / 'sitemap.xml')
for loc in sitemap.findall('.//{*}loc'):
    check(loc.text or '', 'sitemap.xml', pages)

if {p.name for p in DIST.iterdir()} != PUBLIC_ROOT:
    errors.append('Build output contains unexpected or missing top-level entries.')
for p in DIST.rglob('*'):
    if p.is_symlink() or p.name.startswith('.'):
        errors.append(f'Build output contains a symlink or dotfile: {p.relative_to(DIST)}')

if errors:
    sys.exit('\n'.join(errors))
print(f'Static smoke passed: {sum(len(p.references) for p in pages.values())} HTML references; checked CSS, manifest, sitemap and static output boundary.')
