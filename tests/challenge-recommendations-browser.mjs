// Optional browser QA using the existing bundled Playwright and Chrome. No live AI calls.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { createRecommendationsPreview } from '../server/recommendationsPreview.js';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const server = createRecommendationsPreview({ apiKey: '' });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const url = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true, ...(process.env.CHROME_EXECUTABLE ? { executablePath: process.env.CHROME_EXECUTABLE } : {}) });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = []; page.on('pageerror', error => errors.push(error.message));
let passed = 0;
let release;
const pass = title => { passed++; console.log(`PASS: ${title}`); };
await mkdir('tmp', { recursive: true });
try {
  let requests = 0;
  page.on('request', req => { if (req.url().includes('/api/challenge/recommendations')) requests++; });
  await page.goto(`${url}/recommendations-preview`);
  await page.locator('.cr-card').first().waitFor();
  assert.equal(await page.locator('.cr-card').count(), 3);
  assert.equal(requests, 0);
  assert.equal(await page.getByRole('button', { name: 'Get AI recommendations' }).isDisabled(), true);
  assert.match(await page.locator('.cr-panel').innerText(), /2 participation records/);
  assert.match(await page.locator('.cr-panel').innerText(), /Fictional example/);
  assert.match(await page.locator('.cr-panel').innerText(), /completed mindfulness tasks/);
  assert.equal(await page.locator('nav[aria-label="Development preview"]').count(), 1);
  await page.setViewportSize({ width: 375, height: 1000 });
  await page.setViewportSize({ width: 375, height: await page.evaluate(() => document.documentElement.scrollHeight) });
  await page.screenshot({ path: 'tmp/challenge-recommendations-preview-375.png' });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.setViewportSize({ width: 1440, height: await page.evaluate(() => document.documentElement.scrollHeight) });
  await page.screenshot({ path: 'tmp/challenge-recommendations-preview-1440.png' });
  await page.setViewportSize({ width: 1440, height: 1000 });
  const beforeStorage = await page.evaluate(() => JSON.stringify(localStorage));
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Get AI recommendations' }).click();
  await page.locator('.cr-status').filter({ hasText: 'AI is not connected' }).waitFor();
  assert.equal(await page.locator('.cr-mode').innerText(), 'Local matches');
  assert.equal(await page.evaluate(() => JSON.stringify(localStorage)), beforeStorage);
  pass('local fallback needs no API, requires consent for AI, and writes no profile or progress data');

  await page.evaluate(async () => {
    (await import('/src/challengeRecommendations/preview.js')).disposePreview();
    const { mountChallengeRecommendations } = await import('/src/challengeRecommendations/panel.js');
    const { getExploreActivities } = await import('/src/data/activityCatalogue.js');
    window.qaContext = { isDemo: true, preferences: { interests: ['Movement'], intensity: 'gentle' } };
    window.qaDispose = mountChallengeRecommendations(document.querySelector('[data-recommendation-preview]'), { getContext: () => window.qaContext, getActivities: getExploreActivities });
  });
  let delay = false;
  await page.route('**/api/challenge/recommendations', async route => {
    if (delay) await new Promise(resolve => { release = resolve; });
    try { await route.fulfill({ json: { mode: 'ai', recommendations: [{ activityId: 'sample-movement-01', reasons: ['Matches your interest in movement.'] }], meta: { provider: 'openai', model: 'TEST FIXTURE', responseId: 'resp_test_only' } } }); } catch { /* Aborted after disposal. */ }
  });
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Get AI recommendations' }).click();
  await page.locator('.cr-mode').filter({ hasText: 'AI selected' }).waitFor();
  assert.equal(await page.locator('.cr-card').count(), 1);
  assert.match(await page.locator('.cr-why').innerText(), /interest in movement/);
  await page.getByText('Recommendation details', { exact: true }).click();
  assert.match(await page.locator('.cr-details').innerText(), /TEST FIXTURE/);
  assert.match(await page.locator('.cr-view').getAttribute('href'), /^#\/activity\/sample-movement-01$/);
  pass('fixture AI selection displays existing event details, supported reasons and a response ID');
  await page.getByRole('checkbox').uncheck();
  assert.equal(await page.locator('.cr-mode').innerText(), 'Local matches');
  assert.equal(await page.locator('.cr-details').count(), 0);
  pass('revoking consent removes AI results');

  delay = true;
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Get AI recommendations' }).click();
  await page.locator('.cr-panel[aria-busy="true"]').waitFor();
  await page.evaluate(() => { window.qaContext = { isDemo: true, preferences: { interests: ['Mindfulness'], intensity: 'gentle' } }; });
  while (!release) await new Promise(resolve => setTimeout(resolve, 10));
  release();
  await page.locator('.cr-panel[aria-busy="false"]').waitFor();
  assert.equal(await page.locator('.cr-mode').innerText(), 'Local matches');
  assert.equal(await page.getByRole('checkbox').isChecked(), false);
  pass('a delayed response cannot show recommendations from a different activity summary');

  for (const width of [1440, 375, 812]) {
    await page.setViewportSize({ width, height: width === 812 ? 375 : 1000 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
    const button = await page.getByRole('button', { name: 'Get AI recommendations' }).boundingBox();
    assert.ok(button.height >= 44);
    await page.screenshot({ path: `tmp/challenge-recommendations-${width}.png`, fullPage: true });
  }
  pass('desktop, 375px phone and landscape layouts have no horizontal overflow');
  assert.deepEqual(errors, []);
  console.log(`BROWSER CHECKS: ${passed} passed. AI successes used explicit test fixtures, with no live provider calls.`);
} finally { release?.(); await browser.close(); await new Promise(resolve => server.close(resolve)); }
