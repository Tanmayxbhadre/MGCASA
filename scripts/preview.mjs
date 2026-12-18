import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHandler } from '../api/enquiry.mjs';

const host = '127.0.0.1';
const port = Number(process.env.PORT || 8780);
const root = fileURLToPath(new URL('../dist/', import.meta.url));
const formats = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8',
  '.js':'application/javascript; charset=utf-8', '.svg':'image/svg+xml', '.png':'image/png',
  '.jpg':'image/jpeg', '.webp':'image/webp', '.woff2':'font/woff2', '.ico':'image/x-icon',
  '.xml':'application/xml', '.webmanifest':'application/manifest+json', '.txt':'text/plain; charset=utf-8' };
// Local previews never use an actual receiver, even if the shell has live keys.
const post = createHandler({ env: { MGCASA_LOCAL_ORIGIN: 'http://' + host + ':' + port } });
const server = createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, 'http://' + host);
    if (pathname === '/api/enquiry') return await post(req, res);
    if (!['GET','HEAD'].includes(req.method)) { res.writeHead(405).end(); return; }
    if (pathname === '/index.html') { res.writeHead(308, { Location:'/' }).end(); return; }
    const file = resolve(root, '.' + decodeURIComponent(pathname === '/' ? '/index.html' : pathname));
    if (!file.startsWith(resolve(root) + sep)) { res.writeHead(404).end(); return; }
    let data, type, status = 200;
    try {
      data = await readFile(file);
      type = formats[extname(file)] || 'application/octet-stream';
    } catch {
      status = 404;
      type = formats['.html'];
      data = await readFile(resolve(root, '404.html'));
    }
    res.writeHead(status, { 'Content-Type':type, 'X-Content-Type-Options':'nosniff',
      'Cache-Control':pathname.startsWith('/static/') && status===200 ? 'public, max-age=31536000, immutable' : 'no-cache' });
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch {
    res.writeHead(400).end();
  }
});
server.listen(port, host, () => console.log('Local preview: http://' + host + ':' + port + ' (intake disabled outside mocked tests)'));
