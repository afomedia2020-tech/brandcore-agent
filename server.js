/**
 * BrandCore Agent — Backend Proxy Server
 * Proxies Claude, OpenAI, and Gemini APIs to avoid CORS issues.
 * Run: node server.js
 * Then open: http://localhost:3000
 */

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = process.env.PORT || 3000;

// ── MIME TYPES ──
const MIME = {
  '.html': 'text/html',
  '.css':  'text/css',
  '.js':   'application/javascript',
  '.json': 'application/json',
  '.png':  'image/png',
  '.ico':  'image/x-icon',
};

// ── HTTPS REQUEST HELPER ──
function httpsRequest(options, body) {
  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, headers: res.headers, body: JSON.parse(data) });
        } catch(e) {
          resolve({ status: res.statusCode, headers: res.headers, body: { error: { message: data } } });
        }
      });
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

// ── READ REQUEST BODY ──
function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk; if (body.length > 50 * 1024 * 1024) req.destroy(); });
    req.on('end', () => {
      try { resolve(JSON.parse(body)); }
      catch(e) { reject(new Error('Invalid JSON body')); }
    });
    req.on('error', reject);
  });
}

// ── CORS HEADERS ──
function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

// ── SEND JSON ──
function sendJSON(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
  res.end(body);
}

// ── PROXY: CLAUDE ──
async function proxyClaude(req, res) {
  const payload = await readBody(req);
  const apiKey = payload._apiKey;
  if (!apiKey) return sendJSON(res, 400, { error: { message: 'Missing _apiKey in request body' } });
  delete payload._apiKey;

  const body = JSON.stringify(payload);
  const result = await httpsRequest({
    hostname: 'api.anthropic.com',
    path: '/v1/messages',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(body),
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    }
  }, body);

  sendJSON(res, result.status, result.body);
}

// ── PROXY: OPENAI ──
async function proxyOpenAI(req, res) {
  const payload = await readBody(req);
  const apiKey = payload._apiKey;
  if (!apiKey) return sendJSON(res, 400, { error: { message: 'Missing _apiKey in request body' } });
  delete payload._apiKey;

  const body = JSON.stringify(payload);
  const result = await httpsRequest({
    hostname: 'api.openai.com',
    path: '/v1/chat/completions',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(body),
      'Authorization': 'Bearer ' + apiKey,
    }
  }, body);

  sendJSON(res, result.status, result.body);
}

// ── PROXY: GEMINI ──
async function proxyGemini(req, res) {
  const payload = await readBody(req);
  const apiKey = payload._apiKey;
  const model  = payload._model || 'gemini-2.0-flash';
  if (!apiKey) return sendJSON(res, 400, { error: { message: 'Missing _apiKey in request body' } });
  delete payload._apiKey;
  delete payload._model;

  const body = JSON.stringify(payload);
  const result = await httpsRequest({
    hostname: 'generativelanguage.googleapis.com',
    path: `/v1beta/models/${model}:generateContent?key=${apiKey}`,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(body),
    }
  }, body);

  sendJSON(res, result.status, result.body);
}

// ── STATIC FILE SERVER ──
function serveStatic(req, res) {
  let filePath = path.join(__dirname, 'public', req.url === '/' ? 'index.html' : req.url);
  const ext = path.extname(filePath);
  const mime = MIME[ext] || 'text/plain';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404); res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': mime });
    res.end(data);
  });
}

// ── MAIN SERVER ──
const server = http.createServer(async (req, res) => {
  setCors(res);

  // Preflight
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  try {
    if (req.method === 'POST' && req.url === '/api/claude')  return await proxyClaude(req, res);
    if (req.method === 'POST' && req.url === '/api/openai')  return await proxyOpenAI(req, res);
    if (req.method === 'POST' && req.url === '/api/gemini')  return await proxyGemini(req, res);
    if (req.method === 'GET')  return serveStatic(req, res);
    res.writeHead(404); res.end('Not found');
  } catch(err) {
    console.error('Server error:', err.message);
    sendJSON(res, 500, { error: { message: err.message } });
  }
});

server.listen(PORT, () => {
  console.log(`\n✅ BrandCore Agent running at http://localhost:${PORT}\n`);
});
