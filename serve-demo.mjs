import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { servePublicFile } from './server/publicFiles.js';

const root = fileURLToPath(new URL('./', import.meta.url));
const port = Number(process.env.PORT || 4173);
const server = createServer(async (req, res) => {
  try { await servePublicFile(req, res, root); }
  catch (error) {
    if (res.headersSent || res.destroyed) return;
    const status = error.code === 'ENOENT' ? 404 : error instanceof URIError || error instanceof TypeError ? 400 : 500;
    res.writeHead(status, { 'Content-Type': 'application/json', 'X-Content-Type-Options': 'nosniff' });
    res.end(JSON.stringify({ error: { message: status === 404 ? 'Not found.' : 'Could not load this file.' } }));
  }
});
server.on('error', (error) => { console.error(error.code === 'EADDRINUSE' ? `Port ${port} is already in use. Choose another PORT.` : 'Could not start the preview.'); process.exitCode = 1; });
server.listen(port, '127.0.0.1', () => console.log(`WellDay community: http://127.0.0.1:${port}/#/community`));
