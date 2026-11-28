import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, extname, sep } from 'node:path';
import { loadEnvFile } from 'node:process';
import { analyzeHealth } from './analysis.js';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };
function json(res, status, value) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(JSON.stringify(value));
}

export function createApp({ analyze = analyzeHealth, apiKey = process.env.OPENAI_API_KEY, model = process.env.OPENAI_MODEL || 'gpt-4.1-mini' } = {}) {
  let inFlight = 0;
  return createServer(async (req, res) => {
    try {
      const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      if (path === '/api/health/status' && req.method === 'GET') return json(res, 200, { configured: Boolean(apiKey?.trim()), provider: 'openai', model });
      if (path === '/api/health/analyze') {
        if (req.method !== 'POST') return json(res, 405, { error: { code: 'METHOD_NOT_ALLOWED', message: 'Use POST.' } });
        const origin = req.headers.origin;
        if (origin && new URL(origin).host !== req.headers.host) return json(res, 403, { error: { code: 'ORIGIN_DENIED', message: 'Use this app’s own page to request analysis.' } });
        if (!(req.headers['content-type'] ?? '').startsWith('application/json')) return json(res, 415, { error: { code: 'CONTENT_TYPE', message: 'Send JSON.' } });
        if (inFlight >= 2) return json(res, 429, { error: { code: 'BUSY', message: 'Two analyses are running. Please try again shortly.' } });
        inFlight++;
        try {
          const chunks = []; let bytes = 0;
          for await (const chunk of req) {
            bytes += chunk.length;
            if (bytes > 40000) return json(res, 413, { error: { code: 'TOO_LARGE', message: 'The demo profile is too large.' } });
            chunks.push(chunk);
          }
          let body;
          try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { return json(res, 400, { error: { code: 'INVALID_JSON', message: 'Send a valid JSON profile.' } }); }
          return json(res, 200, await analyze(body, { apiKey, model }));
        }
        finally { inFlight--; }
      }
      if (!['GET', 'HEAD'].includes(req.method)) return json(res, 405, { error: { code: 'METHOD_NOT_ALLOWED', message: 'Method not allowed.' } });
      // Explicit public-file allowlist: never expose .env, server code, tests or repository metadata.
      if (path !== '/' && path !== '/index.html' && (!path.startsWith('/src/') || !['.js', '.css'].includes(extname(path)))) return json(res, 404, { error: { code: 'NOT_FOUND', message: 'Not found.' } });
      const filename = resolve(projectRoot, `.${path === '/' ? '/index.html' : path}`);
      if (filename !== resolve(projectRoot, 'index.html') && !filename.startsWith(resolve(projectRoot, 'src') + sep)) return json(res, 404, { error: { code: 'NOT_FOUND', message: 'Not found.' } });
      const content = await readFile(filename);
      res.writeHead(200, { 'Content-Type': mime[extname(filename)], 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-cache' });
      res.end(req.method === 'HEAD' ? undefined : content);
    } catch (error) {
      if (res.headersSent || res.destroyed) return;
      const status = error.code === 'ENOENT' ? 404 : error.status ?? (error instanceof URIError || error instanceof TypeError ? 400 : 500);
      json(res, status, { error: { code: typeof error.status === 'number' ? error.code : 'REQUEST_FAILED', message: error.status ? error.message : status === 404 ? 'Not found.' : 'The request could not be processed.' } });
    }
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { loadEnvFile(resolve(projectRoot, '.env.local')); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  const port = Number(process.env.PORT || 4173);
  const host = process.env.HOST || '127.0.0.1';
  const server = createApp();
  server.on('error', error => {
    console.error(error.code === 'EADDRINUSE' ? `Port ${port} is already in use. Keep the other demo running and set PORT to a different local port before restarting.` : `Could not start the demo (${error.code || 'unknown error'}).`);
    process.exitCode = 1;
  });
  server.listen(port, host, () => console.log(`Wellness demo: http://${host}:${server.address().port}/#/health\nOpenAI: ${process.env.OPENAI_API_KEY?.trim() ? 'configured' : 'add OPENAI_API_KEY to .env.local and restart'}`));
}

