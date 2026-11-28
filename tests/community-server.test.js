import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { servePublicFile } from '../server/publicFiles.js';

async function withServer(action) {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const server = createServer((req, res) => servePublicFile(req, res, root).catch(() => { res.writeHead(404); res.end(); }));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  try { await action(`http://127.0.0.1:${server.address().port}`); }
  finally { await new Promise((resolve) => server.close(resolve)); }
}

test('video ranges support seeking with correct MIME and byte counts', async () => {
  await withServer(async (base) => {
    const response = await fetch(`${base}/assets/community/forest-pause.mp4`, { headers: { Range: 'bytes=100-299' } });
    assert.equal(response.status, 206);
    assert.equal(response.headers.get('content-type'), 'video/mp4');
    assert.equal(response.headers.get('content-length'), '200');
    assert.match(response.headers.get('content-range'), /^bytes 100-299\/\d+$/);
    assert.equal((await response.arrayBuffer()).byteLength, 200);
    const suffix = await fetch(`${base}/assets/community/forest-pause.mp4`, { headers: { Range: 'bytes=-50' } });
    assert.equal((await suffix.arrayBuffer()).byteLength, 50);
  });
});

test('invalid ranges fail explicitly and HEAD does not stream the video', async () => {
  await withServer(async (base) => {
    const path = `${base}/assets/community/forest-pause.mp4`;
    assert.equal((await fetch(path, { headers: { Range: 'bytes=999999999-' } })).status, 416);
    assert.equal((await fetch(path, { headers: { Range: 'bytes=0-1,5-6' } })).status, 416);
    const head = await fetch(path, { method: 'HEAD' });
    assert.equal(head.status, 200);
    assert.equal((await head.arrayBuffer()).byteLength, 0);
  });
});

test('only public frontend and media paths are exposed', async () => {
  await withServer(async (base) => {
    assert.equal((await fetch(`${base}/assets/community/matcha.webp`)).headers.get('content-type'), 'image/webp');
    for (const path of ['/.env.local', '/server/publicFiles.js', '/assets/community/credits.json', '/assets/community/%2e%2e%2f.env.local', '/src/%2e%2e%2fserver/index.js']) {
      assert.equal((await fetch(base + path)).status, 404, path);
    }
  });
});
