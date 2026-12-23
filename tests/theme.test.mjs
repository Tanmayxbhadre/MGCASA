import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

for (const page of ['index.html', '404.html']) {
  const html = readFileSync(new URL('../' + page, import.meta.url), 'utf8');
  const inline = html.match(/<script>\s*([\s\S]*?)<\/script>/)[1];
  const theme = (stored, options = {}) => {
    const root = { dataset: { theme: 'dark' }, classList: { add() {} } };
    let color = '#0A0A0A';
    runInNewContext(inline, {
      URLSearchParams, location: { search: options.query || '' },
      document: { documentElement: root, querySelector: () => ({ setAttribute: (_name, value) => { color = value; } }) },
      localStorage: { getItem: () => { if (options.blocked) throw Error('Storage disabled'); return stored; } },
      window: { matchMedia: () => ({ matches: true }) },
    });
    return [root.dataset.theme, color];
  };
  test(page + ' starts dark without a saved preference', () => {
    assert.match(html, /<html[^>]*data-theme="dark"/);
    assert.match(html, /<meta name="theme-color" content="#0A0A0A"/);
    assert.deepEqual(theme(null), ['dark', '#0A0A0A']);
    assert.deepEqual(theme('invalid'), ['dark', '#0A0A0A']);
    assert.deepEqual(theme(null, { blocked: true }), ['dark', '#0A0A0A']);
  });
  test(page + ' preserves a visitor’s saved theme', () => {
    assert.deepEqual(theme('light'), ['light', '#FFFFFF']);
    assert.deepEqual(theme('dark'), ['dark', '#0A0A0A']);
  });
  if (page === 'index.html') test('Explicit theme preview overrides stored choice', () => {
    assert.deepEqual(theme('dark', { query: '?theme=light' }), ['light', '#FFFFFF']);
    assert.deepEqual(theme('light', { query: '?theme=dark' }), ['dark', '#0A0A0A']);
  });
}
