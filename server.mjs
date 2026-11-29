import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');
const THREE_DIR = path.join(__dirname, 'node_modules', 'three');
const DATA_DIR = path.join(__dirname, 'data');
const LAYOUTS_FILE = path.join(DATA_DIR, 'layouts.json');

const HOST = process.env.HOST || '127.0.0.1';
const PORT = parseInt(process.env.PORT || '18770', 10);
const STARTED_AT = Date.now();

fs.mkdirSync(DATA_DIR, { recursive: true });

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

const COMPRESSIBLE = new Set(['.html', '.css', '.js', '.mjs', '.json', '.svg']);

async function readLayouts() {
  try {
    const raw = await fsp.readFile(LAYOUTS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeLayouts(layouts) {
  await fsp.writeFile(LAYOUTS_FILE, JSON.stringify(layouts, null, 2), 'utf8');
}

function sendJson(req, res, statusCode, payload) {
  const body = Buffer.from(JSON.stringify(payload));
  const acceptEncoding = req.headers['accept-encoding'] || '';
  if (acceptEncoding.includes('gzip') && body.length > 512) {
    const zipped = zlib.gzipSync(body);
    res.writeHead(statusCode, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Encoding': 'gzip',
      'Cache-Control': 'no-store',
    });
    res.end(zipped);
    return;
  }
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 2 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const str = Buffer.concat(chunks).toString('utf8');
        resolve(str ? JSON.parse(str) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

async function serveFile(req, res, baseDir, relPath, cacheControl) {
  const safeRel = path.normalize(relPath).replace(/^(\.\.(\/|\\|$))+/, '');
  let fullPath = path.join(baseDir, safeRel);
  if (!fullPath.startsWith(baseDir)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  let stat;
  try {
    stat = await fsp.stat(fullPath);
    if (stat.isDirectory()) {
      fullPath = path.join(fullPath, 'index.html');
      stat = await fsp.stat(fullPath);
    }
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }

  const ext = path.extname(fullPath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const headers = {
    'Content-Type': contentType,
    'Cache-Control': cacheControl,
  };
  if (cacheControl.includes('no-store')) {
    headers['Pragma'] = 'no-cache';
    headers['Expires'] = '0';
    headers['CDN-Cache-Control'] = 'no-store';
    headers['Cloudflare-CDN-Cache-Control'] = 'no-store';
  }

  if (req.method === 'HEAD') {
    res.writeHead(200, headers);
    res.end();
    return;
  }

  const acceptEncoding = req.headers['accept-encoding'] || '';
  if (COMPRESSIBLE.has(ext) && acceptEncoding.includes('gzip') && stat.size > 512) {
    const raw = await fsp.readFile(fullPath);
    const gz = zlib.gzipSync(raw);
    headers['Content-Encoding'] = 'gzip';
    headers['Content-Length'] = gz.length;
    res.writeHead(200, headers);
    res.end(gz);
    return;
  }

  headers['Content-Length'] = stat.size;
  res.writeHead(200, headers);
  fs.createReadStream(fullPath).pipe(res);
}

/**
 * Redirect plain HTTP tunnel traffic to HTTPS and emit HSTS on HTTPS tunnel responses.
 * Direct loopback requests without proxy protocol headers pass through untouched.
 */
function enforceHttpsOverTunnel(req, res) {
  let proto = String(req.headers['x-forwarded-proto'] || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  if (!proto && req.headers['cf-visitor']) {
    try {
      const visitor = JSON.parse(String(req.headers['cf-visitor']));
      if (visitor && typeof visitor.scheme === 'string') {
        proto = visitor.scheme.toLowerCase();
      }
    } catch {
      // ignore malformed cf-visitor
    }
  }

  if (proto === 'http') {
    const host = String(req.headers['x-forwarded-host'] || req.headers.host || '')
      .split(',')[0]
      .trim();
    if (/^[a-zA-Z0-9.-]+(?::\d+)?$/.test(host)) {
      res.writeHead(308, {
        Location: `https://${host}${req.url || '/'}`,
        'Content-Length': '0',
      });
      res.end();
      return true;
    }
  }

  if (proto === 'https') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  }

  return false;
}

const server = http.createServer(async (req, res) => {
  try {
    if (enforceHttpsOverTunnel(req, res)) return;
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = decodeURIComponent(url.pathname);

    if (pathname === '/healthz') {
      sendJson(req, res, 200, {
        ok: true,
        service: 'susa-home-3d',
        apartment: 'SuSa Residence (99.30 m²)',
        uptimeSeconds: Math.round((Date.now() - STARTED_AT) / 1000),
      });
      return;
    }

    if (pathname === '/api/layouts') {
      if (req.method === 'GET') {
        const layouts = await readLayouts();
        sendJson(req, res, 200, { layouts });
        return;
      }
      if (req.method === 'POST') {
        const body = await readJsonBody(req);
        if (!body || typeof body.name !== 'string' || !body.state) {
          sendJson(req, res, 400, { error: 'Missing name or state' });
          return;
        }
        const layouts = await readLayouts();
        const id = body.id || `layout-${Date.now().toString(36)}`;
        const entry = {
          id,
          name: body.name.trim().slice(0, 60) || 'Untitled Design',
          author: (body.author || 'Sunaina & Sahil').slice(0, 40),
          updatedAt: new Date().toISOString(),
          state: body.state,
        };
        const idx = layouts.findIndex((l) => l.id === id || l.name === entry.name);
        if (idx >= 0) layouts[idx] = entry;
        else layouts.unshift(entry);
        await writeLayouts(layouts.slice(0, 30));
        sendJson(req, res, 200, { ok: true, entry, layouts: layouts.slice(0, 30) });
        return;
      }
    }

    if (pathname.startsWith('/api/layouts/') && req.method === 'DELETE') {
      const id = pathname.slice('/api/layouts/'.length);
      const layouts = await readLayouts();
      const filtered = layouts.filter((l) => l.id !== id);
      await writeLayouts(filtered);
      sendJson(req, res, 200, { ok: true, layouts: filtered });
      return;
    }

    if (pathname.startsWith('/vendor/three/')) {
      const rel = pathname.slice('/vendor/three/'.length);
      await serveFile(req, res, THREE_DIR, rel, 'public, max-age=86400');
      return;
    }

    const rel = pathname === '/' ? 'index.html' : pathname.slice(1);
    await serveFile(req, res, PUBLIC_DIR, rel, 'no-store, no-cache, must-revalidate, max-age=0');
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: err.message || 'Internal Server Error' }));
  }
});

server.listen(PORT, HOST, () => {
  console.log(`[susa-home-3d] Listening on http://${HOST}:${PORT}`);
});
