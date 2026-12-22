// Existing public production receiver. Used only until the verified bridge is configured.
const LEGACY_RECEIVER = 'https://script.google.com/macros/s/AKfycby55ehAuYaG1DJSUF7VqLh9lxKI-eQoYFoYf4K7Vkd3EuBLst6o5dvfxqyYluUv2ovz/exec';
const LIMIT = 12 * 1024;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const lengths = { name: 120, email: 254, phone: 40, company: 160, desk: 100, service: 100, message: 1600, website: 160 };

function send(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

async function readBody(req) {
  if (req.body !== undefined) {
    const raw = typeof req.body === 'string' || Buffer.isBuffer(req.body) ? req.body : JSON.stringify(req.body);
    if (!raw || Buffer.byteLength(raw) > LIMIT) throw new RangeError('Body too large');
    return JSON.parse(raw);
  }
  let length = 0;
  const chunks = [];
  for await (const chunk of req) {
    const buffer = Buffer.from(chunk);
    length += buffer.length;
    if (length > LIMIT) throw new RangeError('Body too large');
    chunks.push(buffer);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

function validate(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data) || !UUID.test(data.id || '')) return null;
  const result = { id: data.id };
  for (const [name, limit] of Object.entries(lengths)) {
    const value = data[name] ?? '';
    if (typeof value !== 'string' || value.length > limit) return null;
    result[name] = value.trim();
  }
  if (result.website || result.name.length < 2 || result.message.length < 8 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result.email) ||
      !/^[+\d(\).\-\s]{7,40}$/.test(result.phone) ||
      !/^\d{7,15}$/.test(result.phone.replace(/\D/g, ''))) return null;
  return result;
}

export function createHandler({ env = process.env, fetcher = fetch } = {}) {
  return async function handler(req, res) {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return send(res, 405, { ok: false, code: 'method' });
    }
    const origin = req.headers.origin;
    if (req.headers['sec-fetch-site'] === 'cross-site' ||
        (origin && origin !== 'https://' + req.headers.host &&
          !(env.MGCASA_LOCAL_ORIGIN && origin === env.MGCASA_LOCAL_ORIGIN))) {
      return send(res, 403, { ok: false, code: 'origin' });
    }
    if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) {
      return send(res, 415, { ok: false, code: 'content_type' });
    }
    if (Number(req.headers['content-length']) > LIMIT) {
      return send(res, 413, { ok: false, code: 'size' });
    }
    let data;
    try { data = validate(await readBody(req)); }
    catch (error) { return send(res, error instanceof RangeError ? 413 : 400, { ok: false, code: 'invalid' }); }
    if (!data) return send(res, 400, { ok: false, code: 'invalid' });

    const endpoint = env.ENQUIRY_APPS_SCRIPT_URL || '';
    const token = env.ENQUIRY_BRIDGE_TOKEN || '';
    const bridgeConfigured = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint) && token.length >= 32;
    // Never send a preview or an emulated request to the live legacy destination.
    const onProduction = env.VERCEL_ENV === 'production' &&
      ['mgcasa.vercel.app', 'mgcasaadvisory.com', 'www.mgcasaadvisory.com'].includes(req.headers.host);
    // A partially configured bridge fails closed instead of silently routing leads elsewhere.
    const useLegacy = !bridgeConfigured && !endpoint && !token && onProduction;
    if (!bridgeConfigured && !useLegacy) return send(res, 503, { ok: false, code: 'unavailable' });
    try {
      const signal = AbortSignal.timeout(8500);
      const headers = { 'Content-Type': 'text/plain;charset=utf-8' };
      const target = useLegacy ? LEGACY_RECEIVER : endpoint;
      const payload = useLegacy ? {
        name: data.name, company: data.company || 'Not specified', email: data.email,
        phone: data.phone, desk: data.desk, service: data.service, message: data.message
      } : { token, ...data };
      let upstream = await fetcher(target, {
        method: 'POST', headers, body: JSON.stringify(payload), redirect: 'manual', signal
      });
      if (upstream.status === 302 || upstream.status === 303) {
        const location = new URL(upstream.headers.get('location') || '', target);
        if (location.origin !== 'https://script.googleusercontent.com' || location.pathname !== '/macros/echo') {
          return send(res, 502, { ok: false, code: 'unconfirmed' });
        }
        upstream = await fetcher(location.href, { redirect: 'error', signal });
      }
      if (useLegacy && upstream.ok) return send(res, 202, { ok: false, code: 'dispatched_unconfirmed' });
      if (!upstream.ok || !/application\/json/i.test(upstream.headers.get('content-type') || '')) {
        return send(res, 502, { ok: false, code: 'unconfirmed' });
      }
      const result = await upstream.json();
      if (result?.ok !== true || result.receipt !== data.id) {
        if (result?.code === 'rate_limited') {
          res.setHeader('Retry-After', '60');
          return send(res, 429, { ok: false, code: 'rate_limited' });
        }
        return send(res, 502, { ok: false, code: 'unconfirmed' });
      }
      return send(res, 200, { ok: true, receipt: data.id });
    } catch {
      return send(res, 502, { ok: false, code: 'unconfirmed' });
    }
  };
}

export default createHandler();
