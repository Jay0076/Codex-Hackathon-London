import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';

const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.webm': 'video/webm' };
const cataloguePaths = new Set(['/calendar.html', '/data/activities.json', '/data/explore.mjs']);
const brandingPaths = new Set(['/assets/branding/picca-duo-mark.png', '/assets/branding/picca-duo-wordmark.svg']);
function error(res, status, message, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers });
  res.end(JSON.stringify({ error: { code: status === 404 ? 'NOT_FOUND' : 'REQUEST_FAILED', message } }));
}

/** Serve the public UI and bounded media ranges; configuration and server files stay private. */
export async function servePublicFile(req, res, projectRoot) {
  if (!['GET', 'HEAD'].includes(req.method)) return error(res, 405, 'Method not allowed.');
  const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const asset = /^\/assets\/community\/[a-z0-9-]+\.(webp|jpg|jpeg|png|mp4|webm)$/.test(path)
    || /^\/assets\/guide\/[a-z0-9-]+\.(webp|jpg)$/.test(path) || brandingPaths.has(path);
  const catalogue = cataloguePaths.has(path);
  if (path !== '/' && path !== '/index.html' && !catalogue && !asset && (!path.startsWith('/src/') || !['.js', '.css'].includes(extname(path)))) return error(res, 404, 'Not found.');
  const filename = resolve(projectRoot, `.${path === '/' ? '/index.html' : path}`);
  if (!catalogue && filename !== resolve(projectRoot, 'index.html') && !filename.startsWith(resolve(projectRoot, 'src') + sep) && !(asset && filename.startsWith(resolve(projectRoot, 'assets') + sep))) return error(res, 404, 'Not found.');
  const content = await readFile(filename);
  const headers = { 'Content-Type': mime[extname(filename)], 'Content-Length': content.length, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-cache', 'Accept-Ranges': 'bytes' };
  let start = 0, end = content.length - 1, status = 200;
  if (req.headers.range) {
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
    if (!range || (!range[1] && !range[2])) return error(res, 416, 'Range unavailable.', { 'Content-Range': `bytes */${content.length}` });
    start = range[1] ? Number(range[1]) : Math.max(content.length - Number(range[2]), 0);
    end = range[1] && range[2] ? Math.min(Number(range[2]), content.length - 1) : content.length - 1;
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || start > end || start >= content.length) return error(res, 416, 'Range unavailable.', { 'Content-Range': `bytes */${content.length}` });
    headers['Content-Range'] = `bytes ${start}-${end}/${content.length}`;
    headers['Content-Length'] = end - start + 1;
    status = 206;
  }
  res.writeHead(status, headers);
  res.end(req.method === 'HEAD' ? undefined : content.subarray(start, end + 1));
}
