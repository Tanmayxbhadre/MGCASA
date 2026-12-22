import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { createHandler } from '../api/enquiry.mjs';

const endpoint = 'https://script.google.com/macros/s/mock/exec';
const token = 'test-value-not-a-real-secret-for-mock-2026';
const makeData = () => ({ id: randomUUID(), name: 'Preview Visitor', email: 'visitor@example.invalid',
  phone: '+91 99999 99999', company: '', desk: 'Financial Advisory', service: 'Financial & Business Advisory',
  message: 'Test enquiry, never sent to the firm.', website: '' });
const json = (body, status = 200) => Response.json(body, { status });
const run = async (handler, body, overrides = {}) => {
  const result = { headers: {} };
  await handler({ method: 'POST',
    headers: { host: 'preview.example.test', origin: 'https://preview.example.test', 'content-type': 'application/json' },
    body, ...overrides }, {
    set statusCode(value) { result.status = value; },
    setHeader(name, value) { result.headers[name] = value; },
    end(value) { result.body = JSON.parse(value); }
  });
  return result;
};

test('safe method and unsupported intake rejected without upstream calls', async () => {
  const handler = createHandler({ env: {}, fetcher: () => assert.fail('unexpected upstream call') });
  assert.equal((await run(handler, {}, { method:'GET' })).status, 405);
  assert.equal((await run(handler, makeData())).status, 503);
  assert.equal((await run(handler, { ...makeData(), email:'invalid' })).status, 400);
  const bad = await run(handler, makeData(), { headers: { 'content-type':'text/plain' } });
  assert.equal(bad.status,415);
  assert.equal(bad.headers['Cache-Control'],'no-store');
});

test('verified receipt is returned only for a matching durable acknowledgement', async () => {
  const payload = makeData();
  let outcome = { ok: true, receipt: payload.id };
  const handler = createHandler({ env:{ ENQUIRY_APPS_SCRIPT_URL:endpoint, ENQUIRY_BRIDGE_TOKEN:token },
    fetcher: async (url, options) => {
      assert.equal(url, endpoint);
      const body = JSON.parse(options.body);
      assert.equal(body.token, token);
      assert.equal(body.id, payload.id);
      return json(outcome);
    } });
  assert.deepEqual((await run(handler,payload)).body,outcome);
  outcome = { ok: true, receipt: randomUUID() };
  assert.equal((await run(handler,payload)).status,502);
  outcome = { ok: false, code: 'rate_limited' };
  assert.equal((await run(handler,payload)).status,429);
});

test('Apps Script receipt redirect forwards neither the token nor the payload', async()=>{
  const payload = makeData();
  const safe = 'https://script.googleusercontent.com/macros/echo?stub=1';
  let calls = 0;
  const handler = createHandler({ env:{ ENQUIRY_APPS_SCRIPT_URL:endpoint, ENQUIRY_BRIDGE_TOKEN:token },
    fetcher: async (url, options) => {
      calls++;
      if (url===endpoint) return Response.redirect(safe,302);
      assert.equal(url,safe);
      assert.equal(options.body,undefined);
      assert.equal(options.method,undefined);
      return json({ok:true,receipt:payload.id});
    } });
  assert.equal((await run(handler,payload)).status,200);
  assert.equal(calls,2);
});

test('receiver stores once, returns same receipt on retry, never emails on submit', async () => {
  const rows = [['Receipt']];
  const store = new Map();
  const sheet = {
    getLastRow: () => rows.length,
    appendRow: r => rows.push(r),
    getRange: label => label==='A1' ? { getValue: () => 'Receipt' } : {
      createTextFinder: id => ({ matchEntireCell: () => ({ findNext: () => rows.some(r=>r[0]===id) || null }) })
    }
  };
  const context = vm.createContext({
    ContentService: { MimeType: { JSON:'json' }, createTextOutput: body => ({setMimeType:()=>JSON.parse(body)}) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: name => name==='BRIDGE_TOKEN'?token:'mock' }) },
    LockService: { getScriptLock: () => ({tryLock:()=>true,releaseLock:()=>{}}) },
    SpreadsheetApp: { openById:()=>({getSheetByName:()=>sheet}), flush:()=>{} },
    CacheService: { getScriptCache:()=>({get:key=>store.get(key),put:(key,value)=>store.set(key,value)}) },
    MailApp: { sendEmail: () => assert.fail('no email can be sent during intake') }
  });
  const receiver = await readFile(new URL('../integrations/enquiry-receiver.gs',import.meta.url),'utf8');
  vm.runInContext(receiver,context);
  const data = { ...makeData(), token };
  const post = () => context.doPost({postData:{contents:JSON.stringify(data)}});
  assert.equal(post().receipt,data.id);
  assert.equal(post().receipt,data.id);
  assert.equal(rows.length,2);
});

test('legacy forwarding is canonical-production only, preserves fields and never asserts receipt', async () => {
  const data = makeData();
  const production = { headers: { host:'mgcasa.vercel.app', origin:'https://mgcasa.vercel.app', 'content-type':'application/json' } };
  let calls = 0;
  const fetcher = async (url, options) => {
    calls++;
    assert(/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url));
    const payload = JSON.parse(options.body);
    assert.equal(payload.name, data.name);
    assert.equal(payload.email, data.email);
    assert.equal(payload.company, 'Not specified');
    assert.equal(payload.id, undefined);
    assert.equal(payload.token, undefined);
    return new Response('legacy accepted request', { status:200 });
  };
  const onProd = createHandler({env:{VERCEL_ENV:'production'},fetcher});
  const onPreview = createHandler({env:{VERCEL_ENV:'preview'},fetcher});
  const incomplete = createHandler({env:{VERCEL_ENV:'production', ENQUIRY_APPS_SCRIPT_URL:endpoint},fetcher});
  assert.equal((await run(onProd, data)).status,503);
  assert.equal((await run(onPreview, data, production)).status,503);
  assert.equal((await run(incomplete, data, production)).status,503);
  const result = await run(onProd,data,production);
  assert.equal(result.status,202);
  assert.deepEqual(result.body,{ok:false,code:'dispatched_unconfirmed'});
  for (const host of ['mgcasaadvisory.com', 'www.mgcasaadvisory.com']) {
    const request = { headers: { host, origin:'https://' + host, 'content-type':'application/json' } };
    assert.equal((await run(onPreview, data, request)).status,503);
    assert.equal((await run(incomplete, data, request)).status,503);
    assert.equal((await run(onProd,data,request)).status,202);
  }
  for (const host of ['mgcasaadvisory.com.example.org', 'unexpected.example.org']) {
    const request = { headers: { host, origin:'https://' + host, 'content-type':'application/json' } };
    assert.equal((await run(onProd,data,request)).status,503);
  }
  assert.equal(calls,3);
});
