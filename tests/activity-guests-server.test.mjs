import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { servePublicFile } from '../server/publicFiles.js';

test('local preview serves the calendar and exact public catalogue files, keeping private paths closed', async () => {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const server = createServer((req, res) => servePublicFile(req, res, root).catch(() => { res.writeHead(404); res.end(); }));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    for (const [path, mime] of [['/calendar.html', 'text/html'], ['/data/activities.json', 'application/json'], ['/data/explore.mjs', 'text/javascript'], ['/src/components/activityGuests.js', 'text/javascript'], ['/src/activityGuests.css', 'text/css']]) {
      const response = await fetch(base + path);
      assert.equal(response.status, 200, path);
      assert.ok(response.headers.get('content-type').startsWith(mime), path);
      await response.arrayBuffer();
    }
    for (const path of ['/.env.local', '/server/publicFiles.js', '/data/private.json', '/data/%2e%2e%2f.env.local', '/src/%2e%2e%2fserver/publicFiles.js']) {
      const response = await fetch(base + path);
      assert.equal(response.status, 404, path);
      await response.arrayBuffer();
    }
  } finally { await new Promise((resolve) => server.close(resolve)); }
});
