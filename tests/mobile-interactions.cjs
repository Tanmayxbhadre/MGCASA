/*
 * Run against a local preview only:
 *   npm run preview
 *   PLAYWRIGHT_MODULE=playwright node tests/mobile-interactions.cjs
 * Block every external or mutation request; this suite never sends an enquiry.
 */
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = new URL(process.env.MGCASA_PREVIEW || 'http://127.0.0.1:8780/');
assert(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname), 'A local preview is required');
const viewports = [[320, 568], [390, 844], [844, 390]];

const here = (id = '') => new URL(id ? '#' + id : '', base).href;

async function verifyAnchor(page, id) {
  await page.waitForURL(url => url.hash === '#' + id);
  await page.locator('#' + id).waitFor({ state: 'visible' });
  await page.waitForFunction(id => {
    const { top, bottom } = document.getElementById(id).getBoundingClientRect();
    const header = document.querySelector('#site-header').getBoundingClientRect();
    return bottom > header.bottom && top < window.innerHeight;
  }, id);
}

async function linksWithNames(parent) {
  for (const prefix of ['tel:', 'https://wa.me/', 'mailto:']) {
    const link = parent.locator(`a[href^="${prefix}"]:visible`).first();
    await link.waitFor({ state: 'visible' });
    assert.match(await link.ariaSnapshot(), /link ".+"/, `No accessible name for ${prefix}`);
    const box = await link.boundingBox();
    assert(box && box.width >= 24 && box.height >= 24, `Tap target smaller than 24 CSS px for ${prefix}`);
  }
}

async function verifyMobile(browser, width, height) {
  const page = await browser.newPage({
    viewport: { width, height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true,
    colorScheme: 'light', reducedMotion: 'reduce',
  });
  page.setDefaultTimeout(6500);

  const errors = [];
  const mutations = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    const request = route.request();
    if (!['GET', 'HEAD'].includes(request.method())) {
      mutations.push(request.method());
      return route.abort();
    }
    return new URL(request.url()).origin === base.origin ? route.continue() : route.abort();
  });
  try {
    const result = await page.goto(here(), { waitUntil: 'domcontentloaded' });
    assert.equal(result.status(), 200);
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark', 'Fresh visits should start dark even on light-mode devices');
    const baselineContact = page.locator('#consultation');
    assert.equal(await baselineContact.locator('#client-name').isVisible(), true, 'First step should be immediately visible');
    assert.equal(await baselineContact.locator('#client-message').isVisible(), false, 'Second step stays hidden until Next');
    assert.equal(await baselineContact.getByText('Use the enquiry form',{exact:true}).count(), 0);
    assert.equal(await page.locator('.contact-background').evaluate(node => node.open), false, 'Founder detail should not crowd direct contact');
    for (const id of ['services-international','services-india','services-advisory']) {
      await page.locator('.mobile-task-start a[href="#' + id + '"]').tap();
      await verifyAnchor(page, id);
      assert.equal(await page.locator('#' + id).evaluate(node => node.open), true, 'Chosen service did not open');
    }

    const menu = page.locator('.mobile-toggle');
    const nav = page.locator('#nav-menu');
    await menu.tap();
    assert.equal(await menu.getAttribute('aria-expanded'), 'true');
    await nav.waitFor({ state: 'visible' });
    assert(await nav.evaluate(el => el.contains(document.activeElement)), 'Opening the drawer should move focus inside it');
    assert(await page.locator('#main-content').evaluate(el => el.inert), 'Drawer background is not inert');
    await page.keyboard.press('Escape');
    await nav.waitFor({ state: 'hidden' });
    assert(await menu.evaluate(el => el === document.activeElement), 'Closing the drawer should restore focus');

    await menu.tap();
    await nav.getByRole('button', { name: 'Services', exact: true }).tap();
    const services = nav.locator('#nav-services-menu');
    await services.waitFor({ state: 'visible' });
    const deepLink = services.locator('a[href="#scope-advisory-cash-flow-management"]');
    if (!await deepLink.isVisible()) {
      await services.locator('details').filter({ has: page.locator('a[href="#scope-advisory-cash-flow-management"]') }).locator('summary').tap();
    }
    await deepLink.tap();
    await verifyAnchor(page, 'scope-advisory-cash-flow-management');
    await nav.waitFor({ state: 'hidden' });

    await menu.tap();
    await nav.locator('a[href="#consultation"]:visible').first().tap();
    await verifyAnchor(page, 'consultation');
    const form = page.locator('#consultation-form');
    await form.waitFor({ state: 'visible' });
    assert.equal(await form.getAttribute('method'), 'post');
    assert.equal(await form.getAttribute('action'), '/api/enquiry');
    const enquiryNext = form.getByRole('button', { name:'Next', exact:true });
    const message = form.locator('#client-message');
    assert.equal(await message.isVisible(), false);
    await enquiryNext.tap();
    assert.equal(await page.locator('#client-name').evaluate(e => e === document.activeElement), true);
    const sample = { name:'Preview Visitor', email:'visitor@example.invalid', phone:'+91 99999 99999' };
    for (const [key,value] of Object.entries(sample)) {
      const field = form.locator('#client-' + key);
      assert(await field.evaluate(el => Array.from(el.labels).some(label => label.textContent.trim())));
      await field.fill(value);
    }
    await enquiryNext.tap();
    await message.waitFor({state:'visible'});
    assert(await message.evaluate(el => Array.from(el.labels).some(label => label.textContent.trim())));
    assert.equal(await page.locator('#client-email').isVisible(), false);
    await message.fill('Only a preview test; do not send.');
    await page.getByRole('button', {name:'Back',exact:true}).tap();
    assert.equal(await page.locator('#client-email').inputValue(),sample.email);
    await enquiryNext.tap();
    assert.equal(await message.inputValue(),'Only a preview test; do not send.');
    await linksWithNames(page.locator('#contact'));

    await page.goto(here('faqs'), { waitUntil: 'domcontentloaded' });
    const questions = page.locator('#faq-questions button[aria-controls]:visible');
    assert(await questions.count() >= 2, 'FAQ needs two visible questions to verify accordion behavior');
    const first = questions.nth(0);
    const second = questions.nth(1);
    if (await first.getAttribute('aria-expanded') !== 'true') await first.tap();
    assert.equal(await first.getAttribute('aria-expanded'), 'true');
    await second.tap();
    assert.equal(await first.getAttribute('aria-expanded'), 'false');
    assert.equal(await second.getAttribute('aria-expanded'), 'true');
    await second.tap();
    assert.equal(await second.getAttribute('aria-expanded'), 'false');

    const footer = page.getByRole('contentinfo');
    await linksWithNames(footer);
    const explore = footer.getByRole('navigation', { name: 'Explore' });
    const anchor = explore.locator('a[href="#stack"]');
    if (!await anchor.isVisible()) await explore.locator('summary').tap();
    await anchor.tap();
    await verifyAnchor(page, 'stack');
    await footer.locator('a[href="#home"]').last().tap();
    await verifyAnchor(page, 'home');

    const root = page.locator('html');
    const initial = await root.getAttribute('data-theme');
    await page.getByRole('button', { name: 'Toggle color theme' }).tap();
    const next = await root.getAttribute('data-theme');
    assert.equal(next, initial === 'dark' ? 'light' : 'dark');
    await page.reload({ waitUntil: 'domcontentloaded' });
    assert.equal(await root.getAttribute('data-theme'), next, 'Theme should survive reload');

    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, 'Horizontal document overflow');
    assert.deepEqual(errors, [], 'JavaScript runtime errors');
    assert.deepEqual(mutations, [], 'Unexpected browser mutation requests');
    console.log(`${width}×${height}: drawer, deep links, consultation, FAQ, footer and theme passed`);
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch(process.env.PLAYWRIGHT_CHANNEL ? { channel: process.env.PLAYWRIGHT_CHANNEL } : {});
  try {
    for (const [width, height] of viewports) await verifyMobile(browser, width, height);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
