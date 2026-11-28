import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { loadEnvFile } from 'node:process';
import { createApp } from './index.js';
import { createChallengeRecommendationHandler } from './challengeRecommendations.js';

/** Isolated preview. Existing app entry points and teammate-owned challenge stay untouched. */
export function createRecommendationsPreview(options = {}) {
  const app = createApp(options), handle = createChallengeRecommendationHandler(options);
  return createServer(async (req, res) => {
    if (await handle(req, res)) return;
    if (new URL(req.url, 'http://localhost').pathname === '/recommendations-preview') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PICCA DUO · Activity recommendation preview</title><link rel="stylesheet" href="/src/styles.css"><link rel="stylesheet" href="/src/challengeRecommendations/styles.css"><body><div id="app"></div><script type="module" src="/src/challengeRecommendations/preview.js"></script></body></html>');
    }
    app.emit('request', req, res);
  });
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { loadEnvFile(new URL('../.env.local', import.meta.url)); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  const port = Number(process.env.PORT || 4187), server = createRecommendationsPreview();
  server.on('error', error => { console.error(`Could not start preview: ${error.code || 'unknown error'}`); process.exitCode = 1; });
  server.listen(port, '127.0.0.1', () => console.log(`Recommendation preview: http://127.0.0.1:${port}/recommendations-preview`));
}
