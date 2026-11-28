import test from 'node:test';
import assert from 'node:assert/strict';
import { createRecommendationsPreview } from '../server/recommendationsPreview.js';

test('isolated preview and recommendation HTTP validation work without changing app routes', async t => {
  const server = createRecommendationsPreview({ apiKey: '' });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const post = (body, headers = {}) => fetch(`${origin}/api/challenge/recommendations`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body });
  assert.equal((await fetch(`${origin}/recommendations-preview`)).status, 200);
  assert.equal((await fetch(`${origin}/`)).status, 200);
  assert.equal((await fetch(`${origin}/src/challengeRecommendations/panel.js`)).status, 200);
  assert.equal((await fetch(`${origin}/server/challengeRecommendations.js`)).status, 404);
  assert.equal((await fetch(`${origin}/.env.local`)).status, 404);
  assert.equal((await fetch(`${origin}/api/challenge/recommendations`)).status, 405);
  assert.equal((await post('{}', { Origin: 'https://unrelated.example' })).status, 403);
  assert.equal((await post('{}', { 'Content-Type': 'text/plain' })).status, 415);
  assert.equal((await post('{')).status, 400);
  assert.equal((await post('x'.repeat(33000))).status, 413);
  assert.equal((await post('{}')).status, 400);
  const response = await post(JSON.stringify({ consent: { aiProcessing: true }, context: { isDemo: true, preferences: { intensity: 'gentle' } } }));
  assert.equal(response.status, 503);
  assert.equal((await response.json()).error.code, 'API_KEY_MISSING');
});
