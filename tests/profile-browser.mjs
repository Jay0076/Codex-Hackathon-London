// Local UI verification with labelled API fixtures; never calls OpenAI.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { createApp } from '../server/index.js';
import { validateRequest, summarizeProfile } from '../src/health/model.js';
import { analysisFixture } from './fixtures.js';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const server = createApp({ apiKey: '' });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const browser = await chromium.launch({ headless: true, ...(process.env.CHROME_EXECUTABLE ? { executablePath: process.env.CHROME_EXECUTABLE } : {}) });
const url = `http://127.0.0.1:${server.address().port}`;
await mkdir('tmp', { recursive: true });
const errors = [], requests = [];
let checks = 0;
const pass = label => { checks++; console.log(`PASS: ${label}`); };
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  context.on('page', tab => tab.on('pageerror', error => errors.push(error.message)));
  page.on('pageerror', error => errors.push(error.message));
  await context.route('**/api/health/analyze', async route => {
    const body = route.request().postDataJSON(); requests.push(body);
    const request = validateRequest(body), analysis = analysisFixture();
    analysis.summary = 'TEST FIXTURE: This reply confirms that the current profile’s history reached the AI endpoint.';
    analysis.observations = [{ title: 'Profile context', explanation: 'Fictional saved health checks.', evidenceIds: ['journey'] }];
    await route.fulfill({ json: { analysis, evidence: summarizeProfile(request.profile), recommendationContext: null,
      meta: { provider: 'openai', model: 'TEST FIXTURE', responseId: 'resp_profile_test_only', generatedAt: new Date().toISOString(), isDemoData: true } } });
  });
  const go = async path => {
    await page.evaluate(value => { location.hash = value; }, path);
    await page.waitForURL(`**/#${path}`);
  };
  const signOut = async tab => {
    await tab.evaluate(() => { location.hash = '/profile'; });
    await tab.locator('[data-sign-out]').click();
    await tab.waitForURL('**/#/welcome');
    await tab.locator('a[href="#/profile"]').filter({ hasText: 'Get started' }).click();
  };
  const create = async (tab, name) => {
    await tab.locator('[data-auth-mode="signup"]').click();
    await tab.locator('[name="displayName"]').fill(name);
    await tab.locator('[data-demo-sign-up] [type="submit"]').click();
    await tab.locator('[data-health-profile-form]').waitFor();
  };
  const send = async text => {
    await page.locator('[data-consent]').check();
    await page.locator('#wh-message').fill(text);
    await page.locator('[data-chat-form] [type="submit"]').click();
    await page.locator('.wh-message.assistant').first().waitFor();
  };

  await page.goto(`${url}/#/profile`);
  await page.locator('[data-demo-sign-in]').click();
  await page.waitForURL('**/#/challenge');
  assert.equal(await page.locator('.quest-progress').innerText(), '7 / 14 complete');
  await go('/health/data');
  await page.locator('.wh-journey-stats').waitFor();
  assert.equal(await page.locator('.wh-timeline-item:not(.wh-timeline-activity)').count(), 5);
  assert.equal(await page.locator('.wh-timeline-activity').count(), 6);
  assert.equal(requests.length, 0, 'Loading Alex does not call AI');
  await page.screenshot({ path: 'tmp/alex-history-desktop.png', fullPage: true });
  pass('Alex enters an existing fictional journey with five health checks and seven quest steps');

  await go('/health/chat');
  await page.locator('#wh-message').waitFor();
  assert.equal(await page.locator('[data-consent]').isChecked(), false);
  await send('Help me choose a gentle activity from my fictional history.');
  assert.equal(requests[0].journey.checkIns.length, 5);
  assert.equal(requests[0].journey.activities.length, 6);
  assert.deepEqual(requests[0].history, []);
  pass('Alex’s actual saved history is included in the AI request after consent');

  await signOut(page);
  await create(page, 'Jamie');
  for (const name of ['age', 'heightCm', 'weightKg']) assert.equal(await page.locator(`[name="${name}"]`).inputValue(), '');
  await page.screenshot({ path: 'tmp/new-profile-desktop.png', fullPage: true });
  await go('/health/data');
  await page.getByRole('heading', { name: 'Start with one check.' }).waitFor();
  assert.equal(await page.locator('.wh-timeline-item').count(), 0);
  await go('/messages');
  assert.equal(await page.locator('.message-bubble').count(), 0);
  await go('/health/chat');
  await page.locator('.wh-chat-intro').waitFor();
  assert.equal(await page.locator('#wh-message').count(), 0);
  assert.equal(await page.locator('.wh-message').count(), 0);
  pass('a newly registered profile has empty intake, timeline and AI conversation');

  await go('/profile');
  await page.locator('[name="age"]').fill('40');
  await page.locator('[name="gender"]').selectOption('female');
  await page.locator('[name="heightCm"]').fill('165');
  await page.locator('[name="weightKg"]').fill('80');
  await page.locator('[name="localConsent"]').check();
  await page.locator('[data-health-profile-form] [type="submit"]').click();
  await page.locator('[name="interest"][value="Movement"]').check();
  await page.locator('[data-preference-form] [type="submit"]').click();
  await page.waitForURL('**/#/challenge');
  assert.equal(await page.locator('.quest-progress').innerText(), '0 / 14 complete');
  assert.match(await page.locator('.quest-stats').innerText(), /0 XP/);
  await go('/health/chat');
  await page.locator('#wh-message').waitFor();
  assert.equal(await page.locator('[data-consent]').isChecked(), false);
  await send('Help me get started with my new fictional profile.');
  assert.equal(requests[1].journey.checkIns.length, 1);
  assert.equal(requests[1].journey.checkIns[0].age, 40);
  assert.equal(requests[1].journey.activities.length, 0);
  assert.deepEqual(requests[1].history, []);
  pass('new onboarding starts at zero progress and AI receives only the new profile');

  await signOut(page);
  await page.locator('[data-demo-sign-in]').click();
  await page.waitForURL('**/#/challenge');
  assert.equal(await page.locator('.quest-progress').innerText(), '7 / 14 complete');
  await go('/health/chat');
  await page.locator('#wh-message').waitFor();
  assert.equal(await page.locator('.wh-message').count(), 0);
  assert.equal(await page.locator('[data-consent]').isChecked(), false);
  await send('Review Alex’s fictional starting point again.');
  assert.equal(requests[2].journey.checkIns.length, 5);
  assert.deepEqual(requests[2].history, []);
  pass('returning to Alex restores the same history and clears the previous AI session');

  const other = await context.newPage();
  await other.goto(`${url}/#/profile`);
  await signOut(other);
  await create(other, 'Sam');
  await page.locator('.wh-chat-intro').waitFor();
  assert.equal(await page.locator('.wh-message').count(), 0);
  assert.equal(await page.locator('#wh-message').count(), 0);
  pass('switching profiles in another tab also clears the old AI context');

  await signOut(other);
  await other.setViewportSize({ width: 375, height: 812 });
  assert.ok(await other.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await other.screenshot({ path: 'tmp/profile-choice-mobile.png', fullPage: true });
  await other.locator('[data-auth-mode="signup"]').click();
  assert.ok(await other.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await other.screenshot({ path: 'tmp/profile-create-mobile.png', fullPage: true });
  await other.setViewportSize({ width: 812, height: 375 });
  assert.ok(await other.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.deepEqual(errors, []);
  pass('both entry choices fit mobile and landscape with no JavaScript errors');
  console.log(`PROFILE BROWSER CHECKS: ${checks} passed; ${requests.length} explicitly mocked AI requests; no live API calls.`);
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
