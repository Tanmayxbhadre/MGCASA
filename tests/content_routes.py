"""Smoke-check published content and every pre-filled consultation route."""
from html.parser import HTMLParser
from pathlib import Path
import unittest
from xml.etree import ElementTree


VOID = set('area base br col embed hr img input link meta param source track wbr'.split())
ROOT = Path(__file__).resolve().parents[1]
COPY = ('CA Ankush brings experience across Indian and international financial systems, '
        'with expertise in accounting, financial reporting, taxation, and regulatory compliance.')
GLOBAL = 'International Outsourced Accounting'
INDIA = 'Indian Accounting & Tax Compliance'
ADVISORY = 'Financial Advisory'


class Site(HTMLParser):
    def __init__(self, page):
        super().__init__()
        self.stack = []
        self.ids = set()
        self.options = {}
        self.routes = {}
        self.platforms = 0
        self.meta = {}
        self.feed(page)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        parent_ids = [attributes.get('id') for _, attributes in self.stack]
        if 'id' in attrs:
            self.ids.add(attrs['id'])
        if tag == 'option' and 'client-desk' in parent_ids:
            self.options.setdefault('desk', set()).add(attrs.get('value', ''))
        if tag == 'option' and 'client-service' in parent_ids:
            self.options.setdefault('service', set()).add(attrs.get('value', ''))
        if tag == 'a' and 'audience-route' in attrs.get('class', '').split():
            nearest = next((name for name in reversed(parent_ids) if name), None)
            self.routes.setdefault(nearest, []).append(
                (attrs.get('href'), attrs.get('data-desk'), attrs.get('data-service')))
        if tag == 'li' and 'platform-directory-tile' in attrs.get('class', '').split():
            self.platforms += 1
        if tag == 'meta' and attrs.get('content'):
            self.meta[attrs.get('name', attrs.get('property'))] = attrs['content']
        if tag not in VOID:
            self.stack.append((tag, attrs))

    def handle_endtag(self, tag):
        for index in range(len(self.stack) - 1, -1, -1):
            if self.stack[index][0] == tag:
                del self.stack[index:]
                break


class ContentRoutesTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = (ROOT / 'index.html').read_text()
        cls.site = Site(cls.html)

    def test_all_consultation_routes_match_form_options(self):
        self.assertGreaterEqual(len(self.site.routes), 16)
        for routes in self.site.routes.values():
            for target, desk, service in routes:
                self.assertEqual(target, '#consultation')
                self.assertIn(desk, self.site.options['desk'])
                self.assertIn(service, self.site.options['service'])

    def test_cta_service_labels_match_their_desk(self):
        expected = {
            'global-pillar': (GLOBAL, 'International Accounting Outsourcing'),
            'domestic-pillar': (INDIA, 'Indian Taxation & Compliance'),
            'advisory-pillar': (ADVISORY, 'Financial & Business Advisory'),
            'service-management-reporting': (ADVISORY, 'Management Reporting & MIS'),
            'service-financial-planning': (ADVISORY, 'Financial Planning & Advisory'),
            'service-internal-audit': (ADVISORY, 'Internal Audit & Risk Advisory'),
            'service-startup-advisory': (ADVISORY, 'Startup & MSME Advisory'),
            'service-business-process': (ADVISORY, 'Business Process & Financial Consultancy'),
            'sample-deliverable': (GLOBAL, 'Management Reporting & MIS'),
        }
        for placement, (desk, service) in expected.items():
            with self.subTest(placement=placement):
                self.assertEqual(self.site.routes[placement], [('#consultation', desk, service)])

    def test_trust_copy_and_platform_inventory(self):
        self.assertEqual(self.html.count(COPY), 2)
        self.assertEqual(self.site.platforms, 30)
        self.assertNotIn('testimonials', self.site.ids)
        self.assertNotIn('selector-desk-label', self.html)
        self.assertIn('Illustrative imagery', self.html)

    def test_removed_photographs_are_not_published(self):
        removed_prefixes = (
            'ca-ankush-portrait', 'team-operations', 'team-workspace',
            'finance-work', 'global-business', 'office-background', 'team-meeting',
            'client-01', 'client-02', 'client-03',
        )
        for prefix in removed_prefixes:
            with self.subTest(prefix=prefix):
                self.assertNotIn(prefix, self.html)
                self.assertFalse(list((ROOT / 'assets').rglob(prefix + '*')))
                self.assertFalse(list((ROOT / 'dist/assets').rglob(prefix + '*')))
        for width in (480, 800, 1200):
            image = f'assets/photos/illustrative-workspace-{width}.webp'
            self.assertIn(image, self.html)
            self.assertTrue((ROOT / 'dist' / image).is_file())
        self.assertIn('Stock photography for illustration, not MGCASA premises.', self.html)

    def test_share_copy_and_sitemap(self):
        self.assertEqual(self.site.meta['description'], self.site.meta['og:description'])
        self.assertEqual(self.site.meta['og:description'], self.site.meta['twitter:description'])
        self.assertEqual(self.site.meta['og:image:alt'], self.site.meta['twitter:image:alt'])
        ns = {'s': 'http://www.sitemaps.org/schemas/sitemap/0.9'}
        sitemap = ElementTree.parse(ROOT / 'sitemap.xml')
        self.assertEqual([item.text for item in sitemap.findall('s:url/s:loc', ns)],
                         ['https://mgcasa.vercel.app/'])


if __name__ == '__main__':
    unittest.main()
