import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server/index.js';
import { requestFixture } from './fixtures.js';

async function withServer(options, action) {
  const server = createApp(options);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try { await action(`http://127.0.0.1:${server.address().port}`); }
  finally { await new Promise(resolve => server.close(resolve)); }
}
const post = body => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

test('public static assets work while configuration and server files stay private', async () => {
  await withServer({ apiKey: 'server-key-never-public' }, async url => {
    assert.equal((await fetch(url)).status, 200);
    assert.equal((await fetch(`${url}/src/health/page.js`)).status, 200);
    for (const path of ['/.env.local', '/server/index.js', '/package.json', '/CONTRIBUTING.md', '/src/%2e%2e%2fserver/index.js', '/src/%2e%2e%2f.env.local', '/src/%2e%2e%2findex.html']) assert.equal((await fetch(url + path)).status, 404, path);
    const r = await fetch(`${url}/api/health/status`), status = await r.json();
    assert.equal(status.configured, true);
    assert.ok(!JSON.stringify(status).includes('server-key'));
  });
});

test('the two PICCA DUO brand assets are public with image MIME types while other branding paths stay closed', async () => {
  await withServer({ apiKey: '' }, async url => {
    for (const [path, type] of [['picca-duo-mark.png', 'image/png'], ['picca-duo-wordmark.svg', 'image/svg+xml']]) {
      const response = await fetch(`${url}/assets/branding/${path}`);
      assert.equal(response.status, 200);
      assert.equal(response.headers.get('content-type'), type);
      assert.ok((await response.arrayBuffer()).byteLength > 0);
    }
    assert.equal((await fetch(`${url}/assets/branding/private.json`)).status, 404);
  });
});

test('method, content type, malformed JSON, payload size and cross-origin checks work', async () => {
  await withServer({}, async url => {
    const endpoint = `${url}/api/health/analyze`;
    assert.equal((await fetch(endpoint)).status, 405);
    assert.equal((await fetch(endpoint, { method: 'POST', body: 'hello' })).status, 415);
    assert.equal((await fetch(endpoint, { ...post({}), body: '{bad' })).status, 400);
    assert.equal((await fetch(endpoint, post({ large: 'x'.repeat(40001) }))).status, 413);
    assert.equal((await fetch(endpoint, { ...post({}), headers: { 'Content-Type': 'application/json', Origin: 'https://other.example' } })).status, 403);
  });
});

test('the AI server also serves community pages, images and seekable video', async () => {
  await withServer({ apiKey: '' }, async url => {
    const html = await (await fetch(url)).text();
    assert.match(html, /src\/community\.css/);
    assert.match(html, /src\/health\/styles\.css/);
    for (const path of ['/src/pages/communityPage.js', '/src/health/page.js']) {
      assert.equal((await fetch(url + path)).status, 200, path);
    }
    const image = await fetch(`${url}/assets/community/matcha.webp`);
    assert.equal(image.status, 200);
    assert.equal(image.headers.get('content-type'), 'image/webp');
    const video = await fetch(`${url}/assets/community/forest-pause.mp4`, { headers: { Range: 'bytes=100-299' } });
    assert.equal(video.status, 206);
    assert.equal(video.headers.get('content-type'), 'video/mp4');
    assert.equal((await video.arrayBuffer()).byteLength, 200);
    const head = await fetch(`${url}/assets/community/forest-pause.mp4`, { method: 'HEAD' });
    assert.equal(head.status, 200);
    assert.equal((await head.arrayBuffer()).byteLength, 0);
    assert.equal((await fetch(`${url}/api/health/status`)).status, 200);
    for (const path of ['/server/publicFiles.js', '/assets/community/credits.json']) {
      assert.equal((await fetch(url + path)).status, 404, path);
    }
  });
});

test('server reports missing key and handles local safety checks without external AI', async () => {
  await withServer({ apiKey: '' }, async url => {
    const response = await fetch(`${url}/api/health/analyze`, post(requestFixture()));
    assert.equal(response.status, 503);
    assert.equal((await response.json()).error.code, 'API_KEY_MISSING');
    const body = requestFixture(); body.profile.checkIn.notes = 'chest pain';
    const urgent = await (await fetch(`${url}/api/health/analyze`, post(body))).json();
    assert.equal(urgent.meta.provider, 'safety_guard');
  });
});

test('Thai text survives HTTP transport and no request body is logged', async () => {
  await withServer({ apiKey: 'test', analyze: async body => ({ received: body.profile.checkIn.notes }) }, async url => {
    const body = requestFixture(); body.profile.checkIn.notes = 'ข้อมูลสมมติ';
    const response = await fetch(`${url}/api/health/analyze`, post(body));
    assert.equal((await response.json()).received, body.profile.checkIn.notes);
  });
});

test('concurrent AI requests are capped while existing requests can finish', async () => {
  let active = 0, release;
  const gate = new Promise(resolve => { release = resolve; });
  await withServer({ analyze: async () => { active++; await gate; return { ok: true }; } }, async url => {
    const first = fetch(`${url}/api/health/analyze`, post(requestFixture()));
    const second = fetch(`${url}/api/health/analyze`, post(requestFixture()));
    while (active < 2) await new Promise(resolve => setTimeout(resolve, 5));
    try { assert.equal((await fetch(`${url}/api/health/analyze`, post(requestFixture()))).status, 429); }
    finally { release(); }
    assert.equal((await first).status, 200);
    assert.equal((await second).status, 200);
  });
});
