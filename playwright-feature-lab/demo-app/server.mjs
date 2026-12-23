import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');
const PORT = Number(process.env.DEMO_PORT ?? 4173);
const HOST = process.env.DEMO_HOST ?? '127.0.0.1';

const DEMO_USERS = new Map([
  ['sdet@playwright.lab', { password: 'Playwright123!', name: 'Alex Rivera', role: 'Senior SDET' }],
  ['qa@playwright.lab', { password: 'QaPass123!', name: 'Samira Patel', role: 'QA Engineer' }],
]);

const PRODUCTS = [
  { id: 'p-101', name: 'Trace Analyzer Pro', category: 'Observability', price: 149, stock: 12, badge: 'Popular' },
  { id: 'p-102', name: 'Aria Guard Kit', category: 'Accessibility', price: 89, stock: 24, badge: 'New' },
  { id: 'p-103', name: 'LockSmith Runner', category: 'CI/CD', price: 199, stock: 7, badge: 'Enterprise' },
  { id: 'p-104', name: 'WebP Visual Diff', category: 'Visual', price: 59, stock: 40, badge: 'New' },
  { id: 'p-105', name: 'Screencast Studio', category: 'Observability', price: 129, stock: 18, badge: 'Popular' },
  { id: 'p-106', name: 'Cookie Jar Inspector', category: 'API', price: 45, stock: 31, badge: 'Stable' },
];

const sessions = new Map();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

const PAGE_ROUTES = new Map([
  ['/', 'index.html'],
  ['/login', 'login.html'],
  ['/dashboard', 'dashboard.html'],
  ['/products', 'products.html'],
  ['/lab-controls', 'lab-controls.html'],
  ['/webmcp', 'webmcp.html'],
  ['/iframe-content', 'iframe-content.html'],
  ['/hidden-iframe', 'hidden-iframe.html'],
]);

function parseCookies(header) {
  const result = {};
  if (!header) return result;
  for (const part of header.split(';')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) {
      result[trimmed] = '';
    } else {
      result[trimmed.slice(0, eqIndex)] = decodeURIComponent(trimmed.slice(eqIndex + 1));
    }
  }
  return result;
}

function sendJson(res, status, data, headers = {}) {
  const payload = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...headers,
  });
  res.end(payload);
}

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function serveFile(res, filePath) {
  if (!fs.existsSync(filePath)) {
    sendJson(res, 404, { error: 'Not found' });
    return;
  }
  const ext = path.extname(filePath);
  res.writeHead(200, {
    'Content-Type': MIME_TYPES[ext] ?? 'application/octet-stream',
    'Cache-Control': 'no-store',
  });
  fs.createReadStream(filePath).pipe(res);
}

function getSessionUser(req) {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies.pw_lab_session;
  if (!token) return null;
  return sessions.get(token) ?? null;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', `http://${HOST}:${PORT}`);
  const { pathname, searchParams } = url;

  if (pathname === '/api/health' && req.method === 'GET') {
    sendJson(res, 200, { ok: true, service: 'playwright-feature-lab-demo', timestamp: new Date().toISOString() });
    return;
  }

  if (pathname === '/api/login' && req.method === 'POST') {
    const raw = await readRawBody(req);
    let body = {};
    try {
      body = raw ? JSON.parse(raw) : {};
    } catch {
      sendJson(res, 400, { error: 'Invalid JSON body' });
      return;
    }
    const email = String(body.email ?? '').trim().toLowerCase();
    const password = String(body.password ?? '');
    const record = DEMO_USERS.get(email);
    if (!record || record.password !== password) {
      sendJson(res, 401, { error: 'Invalid email or password' });
      return;
    }
    const token = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    const user = { email, name: record.name, role: record.role };
    sessions.set(token, user);
    sendJson(
      res,
      200,
      { user, token },
      { 'Set-Cookie': `pw_lab_session=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax` },
    );
    return;
  }

  if (pathname === '/api/logout' && req.method === 'POST') {
    const cookies = parseCookies(req.headers.cookie);
    if (cookies.pw_lab_session) sessions.delete(cookies.pw_lab_session);
    sendJson(
      res,
      200,
      { ok: true },
      { 'Set-Cookie': 'pw_lab_session=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax' },
    );
    return;
  }

  if (pathname === '/api/me' && req.method === 'GET') {
    const user = getSessionUser(req);
    if (!user) {
      sendJson(res, 401, { authenticated: false, user: null });
      return;
    }
    sendJson(res, 200, { authenticated: true, user });
    return;
  }

  if (pathname === '/api/products' && req.method === 'GET') {
    const q = (searchParams.get('q') ?? '').trim().toLowerCase();
    const category = (searchParams.get('category') ?? 'all').trim();
    const sort = (searchParams.get('sort') ?? 'name').trim();

    let items = PRODUCTS.filter((item) => {
      const matchesQuery = !q || item.name.toLowerCase().includes(q) || item.category.toLowerCase().includes(q);
      const matchesCat = category === 'all' || !category || item.category === category;
      return matchesQuery && matchesCat;
    });

    items = [...items].sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price;
      if (sort === 'price-desc') return b.price - a.price;
      return a.name.localeCompare(b.name);
    });

    sendJson(res, 200, { count: items.length, items });
    return;
  }

  if (pathname === '/api/cookies/set' && req.method === 'GET') {
    const name = searchParams.get('name') ?? 'lab_cookie';
    const value = searchParams.get('value') ?? 'default';
    const cookiePath = searchParams.get('path');
    const directive = cookiePath ? `; Path=${cookiePath}` : '';
    sendJson(
      res,
      200,
      { set: { name, value, path: cookiePath ?? '(default)' } },
      { 'Set-Cookie': `${name}=${encodeURIComponent(value)}${directive}` },
    );
    return;
  }

  if (pathname === '/api/cookies/inspect' && req.method === 'GET') {
    sendJson(res, 200, {
      rawCookieHeader: req.headers.cookie ?? '',
      cookies: parseCookies(req.headers.cookie),
      path: pathname,
    });
    return;
  }

  if (pathname === '/api/echo' && req.method === 'POST') {
    const raw = await readRawBody(req);
    sendJson(res, 200, {
      contentType: req.headers['content-type'] ?? '',
      query: Object.fromEntries(searchParams.entries()),
      rawBody: raw,
      cookieHeader: req.headers.cookie ?? '',
    });
    return;
  }

  const mappedPage = PAGE_ROUTES.get(pathname);
  if (mappedPage) {
    serveFile(res, path.join(PUBLIC_DIR, mappedPage));
    return;
  }

  const safePath = path.normalize(pathname).replace(/^(\.\.(\/|\\|$))+/, '');
  const assetPath = path.join(PUBLIC_DIR, safePath);
  if (assetPath.startsWith(PUBLIC_DIR) && fs.existsSync(assetPath) && fs.statSync(assetPath).isFile()) {
    serveFile(res, assetPath);
    return;
  }

  sendJson(res, 404, { error: `Route not found: ${pathname}` });
});

server.listen(PORT, HOST, () => {
  console.log(`Playwright Feature Lab demo server listening on http://${HOST}:${PORT}`);
});

function shutdown() {
  server.close(() => process.exit(0));
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
