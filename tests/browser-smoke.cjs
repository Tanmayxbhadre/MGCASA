const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = 'http://127.0.0.1:8780/';
const widths = [[320,568],[390,844],[768,844],[769,844],[844,390],[899,844],[900,844],[1024,768],[1440,900]];

async function open(browser, options) {
  const page = await browser.newPage({ reducedMotion:'reduce', ...options });
  await page.route('**/*', route => route.request().url().startsWith(base) ? route.continue() : route.abort());
  await page.goto(base, { waitUntil:'domcontentloaded' });
  return page;
}

(async () => {
  const browser = await chromium.launch(process.env.PLAYWRIGHT_CHANNEL ? { channel: process.env.PLAYWRIGHT_CHANNEL } : {});
  try {
    const layout = [];
    for (const [width,height] of widths) {
      const phone = width < 900;
      const page = await open(browser, { viewport:{width,height}, isMobile:phone, hasTouch:phone });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth),width);
      assert.equal(await page.locator('.engagement-step:visible').count(),phone?1:5);
      assert.equal(await page.locator('.platform-directory-tile').count(),30);
      assert.equal(await page.locator('#testimonials').count(),0);
      layout.push([width,await page.evaluate(() => document.documentElement.scrollHeight)]);
      await page.goto(base+'#scope-advisory-cash-flow-management');
      await page.locator('#scope-advisory-cash-flow-management').waitFor({state:'visible'});
      await page.close();
    }
    const heightByWidth = Object.fromEntries(layout);
    assert(Math.abs(heightByWidth[768]-heightByWidth[769])<100);
    console.log('Nine layouts, platform catalogue, and service anchors checked.',JSON.stringify(layout));

    const noJS = await open(browser,{ javaScriptEnabled:false, viewport:{width:390,height:844}, isMobile:true, hasTouch:true });
    await noJS.getByText('Browse MGCASA',{exact:true}).click();
    await noJS.getByRole('navigation',{name:'Site sections'}).getByText('Services',{exact:true}).click();
    assert.equal(new URL(noJS.url()).hash,'#services');
    assert.equal(await noJS.locator('#consultation-form').getAttribute('method'),'post');
    assert.equal(await noJS.locator('#consultation-form').isVisible(),false);
    assert.equal(await noJS.locator('#enquiry-fallback').isVisible(),true);
    await noJS.close();

    const page = await open(browser,{ viewport:{width:390,height:844},isMobile:true,hasTouch:true });
    const traffic = [];
    await page.route('**/api/enquiry', async route => {
      const payload = route.request().postDataJSON();
      assert.equal(route.request().method(),'POST');
      traffic.push(payload);
      if(traffic.length===1) await route.fulfill({status:502,json:{ok:false,code:'unconfirmed'}});
      else if(traffic.length===2) await route.fulfill({status:200,json:{ok:true,receipt:'not-a-real-receipt'}});
      else if(traffic.length===3) await route.fulfill({status:200,json:{ok:true,receipt:payload.id}});
      else await route.fulfill({status:202,json:{ok:false,code:'dispatched_unconfirmed'}});
    });
    await page.goto(base+'#service-financial-planning');
    await page.locator('#service-financial-planning a').click();
    assert.equal(await page.locator('#client-desk').inputValue(),'Financial Advisory');
    assert.equal(await page.locator('#client-service').inputValue(),'Financial Planning & Advisory');
    const submit=page.locator('#form-submit-btn');
    const next=page.locator('#enquiry-next');
    await next.click();
    assert.equal(await page.locator('#client-name').evaluate(e=>e===document.activeElement),true);
    assert.equal(traffic.length,0);
    for (const [field,value] of Object.entries({name:'Preview Test',email:'visitor@example.invalid',phone:'+91 99999 99999'})) {
      await page.locator('#client-'+field).fill(value);
    }
    // Enter can advance the first step, but cannot post anything yet.
    await page.locator('#client-phone').press('Enter');
    await page.locator('#client-message').waitFor({state:'visible'});
    assert.equal(traffic.length,0);
    await page.locator('#client-message').fill('Mocked website preview enquiry.');
    const wa = await page.locator('#whatsapp-fallback-btn').getAttribute('href');
    assert(!wa.includes('visitor') && !wa.includes('Mocked'));
    const status=page.locator('#form-status');
    for (let i=0;i<2;i++) {
      await submit.click();
      await status.filter({hasText:'couldn’t confirm receipt'}).waitFor();
      assert.equal(await page.locator('#client-email').inputValue(),'visitor@example.invalid');
    }
    await submit.click();
    await status.filter({hasText:'Your enquiry was received'}).waitFor();
    assert.equal(new Set(traffic.map(item=>item.id)).size,1);
    assert.equal(await page.locator('#client-email').inputValue(),'');
    await page.locator('#client-email').fill('unsent@example.invalid');
    await page.reload();
    assert.equal(await page.locator('#client-email').inputValue(),'');
    assert.equal(await page.evaluate(()=>sessionStorage.getItem('mgcasa_form_draft')),null);
    assert.equal(traffic.length,3);
    for (const [field,value] of Object.entries({name:'Preview Test',email:'visitor@example.invalid',phone:'+91 99999 99999'})) {
      await page.locator('#client-'+field).fill(value);
    }
    await next.click();
    await page.locator('#client-message').fill('Mock legacy receiver response.');
    await submit.click();
    await status.filter({hasText:'couldn’t confirm receipt'}).waitFor();
    assert.equal(await page.locator('#client-message').inputValue(),'Mock legacy receiver response.');
    await submit.click();
    await status.filter({hasText:'already sent these details'}).waitFor();
    assert.equal(traffic.length,4);
    await page.close();
    console.log('No-script fallback, correct advisory selection, failure/retry/receipt, and no draft persistence passed.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
