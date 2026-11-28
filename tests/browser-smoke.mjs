// Optional UI QA. Uses test-only API fixtures; never calls OpenAI.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { createApp } from '../server/index.js';
import { summarizeProfile } from '../src/health/model.js';
import { analysisFixture } from './fixtures.js';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const server = createApp({ apiKey: '' });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const browser = await chromium.launch({ headless: true, ...(process.env.CHROME_EXECUTABLE ? { executablePath: process.env.CHROME_EXECUTABLE } : {}) });
await mkdir('tmp', { recursive: true });
const url = `http://127.0.0.1:${server.address().port}`;
let passed = 0;
const pass = title => { passed++; console.log(`PASS: ${title}`); };
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  const go = async view => {
    await page.locator(`a[href="#/health/${view}"]`).first().click();
    await page.waitForURL(`**/#/health/${view}`);
    if (view === 'chat') {
      await page.locator('.wh-ai-entry').first().waitFor();
      assert.equal(await page.locator('.wh-ai-entry').count(), 3);
      await page.locator('a[href="#/health/chat/conversation"]').click();
      await page.waitForURL('**/#/health/chat/conversation');
    }
    await page.locator(`[data-health-page] .${({ collect: 'wh-collect-layout', data: stateHasData ? 'wh-metric-row' : 'wh-empty', chat: stateHasData ? 'wh-chat-layout' : 'wh-empty' })[view]}`).waitFor();
  };
  let stateHasData = false;
  await page.goto(`${url}/#/health`);
  assert.equal(await page.locator('.wh-entrance').count(), 3);
  assert.equal(await page.locator('.wh-source').count(), 0);
  assert.match(await page.locator('.brand').innerText(), /WellDay/);
  await page.screenshot({ path: 'tmp/health-home-desktop.png', fullPage: true });
  pass('three separate entry points use the latest WellDay shell');
  await go('data'); assert.match(await page.locator('.wh-empty').innerText(), /No data to view/);
  await go('chat'); assert.equal(await page.locator('[data-chat-form]').count(), 0);
  pass('data and conversation have clear empty states before collection');
  await go('collect');
  assert.equal(await page.locator('.wh-source').count(), 3);
  assert.equal(await page.locator('.wh-metric-row').count(), 0);
  assert.equal(await page.locator('[data-chat-form]').count(), 0);
  await page.locator('[data-source="apple_demo"]').click();
  await page.getByRole('button', { name: 'Load demo data', exact: true }).click();
  stateHasData = true;
  await page.locator('.wh-metric-row').waitFor();
  assert.equal(await page.locator('.wh-stat').count(), 9);
  assert.match(await page.locator('.wh-metric-row').innerText(), /Daily steps/);
  assert.equal(await page.locator('[data-chat-form]').count(), 0);
  await page.getByRole('combobox', { name: 'Choose a metric', exact: true }).selectOption('steps');
  assert.match(await page.locator('.wh-chart-top h2').innerText(), /steps/);
  await page.screenshot({ path: 'tmp/health-data-desktop.png', fullPage: true });
  pass('collection loads data into a dedicated read-only snapshot with switchable trends');
  await go('chat');
  await page.locator('#wh-message').fill('Help me understand this fictional sleep pattern.');
  await page.getByRole('button', { name: 'Send message', exact: true }).click();
  assert.match(await page.locator('[data-chat-error]').innerText(), /consent/);
  await page.locator('[data-consent]').check();
  await page.getByRole('button', { name: 'Send message', exact: true }).click();
  await page.locator('[data-chat-error]').filter({ hasText: 'AI is not connected yet. Your demo data and message are still here.' }).waitFor();
  assert.equal(await page.locator('.wh-message.assistant').count(), 0);
  pass('chat requires consent and never fabricates a success when the key is missing');
  await page.locator('[data-clear-chat]').click();
  const requests = []; let delay = 0;
  await page.route('**/api/health/analyze', async route => {
    const body = route.request().postDataJSON(); requests.push(body);
    const analysis = analysisFixture();
    analysis.summary = 'TEST FIXTURE, not live AI. ' + (body.history.length ? 'This reply uses your earlier conversation.' : 'These fictional data can help frame a wellness conversation.');
    analysis.followUpQuestions = [{ id: 'goal', question: 'What would you enjoy?', options: ['A restful afternoon', 'A social activity'] }];
    if (delay) await new Promise(resolve => setTimeout(resolve, delay));
    try { await route.fulfill({ json: { analysis, evidence: summarizeProfile(body.profile), recommendationContext: { schemaVersion: '1.0', isDemo: true, country: 'Thailand', ...body.profile.preferences, ...analysis.activityPreferences, careLevel: 'wellness' }, meta: { provider: 'openai', model: 'TEST FIXTURE', responseId: 'resp_test_only', generatedAt: '2026-11-28T12:00:00Z', isDemoData: true } } }); } catch {}
  });
  await page.locator('#wh-message').fill('I would like a gentle activity in Thailand.');
  await page.getByRole('button', { name: 'Send message', exact: true }).click();
  await page.locator('.wh-message.assistant').first().waitFor();
  assert.equal(requests[0].history.length, 0);
  assert.equal(requests[0].message, 'I would like a gentle activity in Thailand.');
  await page.getByRole('button', { name: 'A restful afternoon', exact: true }).click();
  await page.getByText('TEST FIXTURE, not live AI. This reply uses your earlier conversation.', { exact: true }).waitFor();
  assert.equal(requests[1].history.length, 2);
  assert.match(requests[1].message, /A restful afternoon/);
  await page.screenshot({ path: 'tmp/health-chat-fixture-desktop.png', fullPage: true });
  pass('AI conversation supports free text, quick replies and bounded multi-turn context');
  await page.evaluate(() => { window.qaContexts = []; window.addEventListener('health-profile:updated', event => window.qaContexts.push(event.detail)); });
  await page.locator('[data-apply]').click();
  assert.equal(await page.evaluate(() => window.qaContexts.at(-1).country), 'Thailand');
  await page.locator('.wh-activity-prefs').locator('summary').click();
  await page.locator('[data-preference="city"]').selectOption('Phuket');
  assert.equal(await page.evaluate(() => window.qaContexts.at(-1)), null);
  await page.getByRole('button', { name: 'A social activity', exact: true }).click();
  await page.waitForFunction(() => document.querySelectorAll('.wh-message.assistant').length === 3);
  assert.equal(requests.at(-1).profile.preferences.city, 'Phuket');
  pass('applying preferences is explicit; preference edits invalidate the old brief without breaking quick replies');
  await go('data');
  assert.equal(await page.locator('.wh-stat').count(), 9);
  await go('chat');
  assert.equal(await page.locator('.wh-message.assistant').count(), 3);
  pass('saved data and conversation survive navigation between the separate pages');

  const community = async () => {
    await page.locator('.main-nav a[href="#/community"]').click();
    await page.locator('.community-post').first().waitFor();
  };
  const healthChat = async () => {
    await page.getByRole('link', { name: 'Health data and AI', exact: true }).click();
    await page.locator('.wh-entrance').first().waitFor();
    await go('chat');
  };
  for (let i = 0; i < 3; i++) {
    await community();
    assert.equal(await page.locator('.main-nav .nav-link').count(), 5);
    assert.equal(await page.locator('.community-post').count(), 16);
    assert.ok(await page.locator('.community-post img').first().evaluate(async img => {
      if (!img.complete) await new Promise(resolve => img.addEventListener('load', resolve, { once: true }));
      return img.naturalWidth > 0;
    }));
    await healthChat();
    assert.equal(await page.locator('.wh-message.assistant').count(), 3);
  }
  await community();
  const like = page.locator('[data-like]').first();
  const likesBefore = Number(await like.locator('span').innerText());
  await like.click();
  assert.equal(await like.getAttribute('aria-pressed'), 'true');
  assert.equal(Number(await like.locator('span').innerText()), likesBefore + 1);
  await healthChat();
  await community();
  assert.equal(await page.locator('[data-like]').first().getAttribute('aria-pressed'), 'true');
  await page.locator('.community-post h2 a').first().click();
  await page.locator('[data-comment-form]').waitFor();
  await page.locator('.header-messages').click();
  await page.locator('.messages-page').waitFor();
  await page.locator('.main-nav a[href="#/explore"]').click();
  const guestButton = page.locator('.event-card [data-view-guests]').first();
  await guestButton.click();
  await page.locator('.activity-guests-dialog[open]').waitFor();
  assert.equal(await page.locator('.event-card .activity-guest-entry').count(), await page.locator('.event-card').count());
  await page.getByRole('button', { name: 'Close guest list', exact: true }).press('Escape');
  assert.ok(await guestButton.evaluate(button => document.activeElement === button));
  await page.locator('.event-card h3 a').first().click();
  await page.locator('[data-register]').waitFor();
  pass('community, posts, inbox and activity guests coexist with health without duplicate listeners');

  await page.locator('.main-nav a[href="#/profile"]').click();
  await page.locator('[data-demo-sign-in]').click();
  assert.match(await page.locator('.profile-link').innerText(), /Alex/);
  await healthChat();
  assert.equal(await page.locator('.wh-message.assistant').count(), 3);
  await page.locator('.main-nav a[href="#/profile"]').click();
  await page.locator('[data-sign-out]').click();
  await page.locator('.event-card').first().waitFor();
  await healthChat();
  pass('main demo sign-in and sign-out continue to work alongside health');

  for (const width of [320, 375, 759, 760, 812, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `shell at ${width}px`);
    const healthLink = await page.locator('.header-health').boundingBox();
    const messagesLink = await page.locator('.header-messages').boundingBox();
    assert.ok(healthLink && messagesLink && healthLink.x + healthLink.width <= messagesLink.x);
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  pass('health shortcut and the unchanged primary navigation fit mobile and desktop breakpoints');

  delay = 300;
  const requestStarted = page.waitForRequest('**/api/health/analyze');
  await page.locator('#wh-message').fill('Cancel this test message when I leave Health.');
  await page.getByRole('button', { name: 'Send message', exact: true }).click();
  await requestStarted;
  await community();
  await page.waitForTimeout(450);
  assert.equal(await page.locator('.wh-message').count(), 0);
  await healthChat();
  assert.equal(await page.locator('.wh-message.assistant').count(), 3);
  assert.match(await page.locator('[data-chat-error]').innerText(), /cancelled/);
  await page.locator('[data-clear-chat]').click();
  pass('leaving health cancels its request and a late reply cannot alter the next page');
  delay = 300;
  await page.locator('#wh-message').fill('A delayed test message.');
  await page.getByRole('button', { name: 'Send message', exact: true }).click();
  await page.locator('[data-clear-chat]').click();
  await page.waitForTimeout(450);
  assert.equal(await page.locator('.wh-message').count(), 0);
  assert.equal(await page.locator('[data-chat-error]').isVisible(), false);
  pass('new conversation cancels an in-flight request without restoring old replies');
  await page.unroute('**/api/health/analyze');
  await page.locator('#wh-message').fill('Fictional chest pain.');
  await page.getByRole('button', { name: 'Send message', exact: true }).click();
  await page.getByText('Local safety notice', { exact: true }).waitFor();
  assert.equal(await page.locator('[data-apply]').count(), 0);
  pass('urgent chat input uses the local guard and pauses activity preferences');
  await page.locator('[data-clear-chat]').click();
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.screenshot({ path: 'tmp/health-chat-mobile.png', fullPage: true });
  for (const view of ['chat', 'data', 'collect']) {
    await go(view);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), view);
    if (view === 'collect') await page.screenshot({ path: 'tmp/health-collect-mobile.png', fullPage: true });
  }
  await page.setViewportSize({ width: 812, height: 375 });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  pass('all three pages fit 375px mobile and landscape with reduced motion');
  await page.locator('[data-source="manual"]').click();
  for (const group of await page.locator('.wh-metric-group').all()) if (await group.getAttribute('open') === null) await group.locator('summary').click();
  for (const name of ['sleepMinutes', 'restingHeartRateBpm', 'steps']) await page.locator(`[data-metric="${name}"]`).fill('');
  await page.getByRole('button', { name: 'Save manual entry', exact: true }).click();
  assert.match(await page.locator('.wh-error').innerText(), /at least one/);
  await page.locator('[data-metric="sleepMinutes"]').fill('6.5');
  await page.getByRole('button', { name: 'Save manual entry', exact: true }).click();
  await page.locator('.wh-single-record').waitFor();
  assert.equal(await page.locator('.wh-stat').count(), 1);
  pass('manual blanks remain unknown and a one-day entry does not invent a trend');
  await page.reload();
  await page.locator('.wh-empty').waitFor();
  assert.deepEqual(errors, []);
  pass('health data clears on reload and the complete flow has no JavaScript errors');
  console.log(`BROWSER CHECKS: ${passed} passed. OpenAI success replies above were explicitly labelled test fixtures; no external AI requests were made.`);
} finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
