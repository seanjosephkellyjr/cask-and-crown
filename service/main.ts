// Loopback HTTP service entry point. Bundled with `openchamber-guest-bundle --node`.
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { GameStore } from './core.ts';

const port = Number(process.env.OPENCHAMBER_SERVICE_PORT);
const token = process.env.OPENCHAMBER_SERVICE_TOKEN ?? '';
const dataDir = process.env.OPENCHAMBER_SERVICE_DATA_DIR || path.join(os.homedir(), '.local', 'share', 'openchamber-cask-crown');
const statePath = path.join(dataDir, 'state.json');
const store = new GameStore(statePath);

const BODY_LIMIT = 64_000;

function sendJson(res: http.ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(body));
}

const server = http.createServer((req, res) => {
  if (req.headers.authorization !== `Bearer ${token}`) {
    sendJson(res, 401, { error: 'Unauthorized' });
    return;
  }
  const pathname = new URL(req.url ?? '/', 'http://127.0.0.1').pathname;
  let raw = '';
  let tooBig = false;
  req.on('data', (chunk: Buffer) => {
    if (tooBig) return;
    if (raw.length + chunk.length > BODY_LIMIT) {
      tooBig = true;
      raw = '';
      return;
    }
    raw += chunk.toString('utf8');
  });
  req.on('end', () => {
    if (tooBig) {
      sendJson(res, 413, { error: 'Request body too large.' });
      return;
    }
    try {
      const answer = store.handle(req.method ?? 'GET', pathname, raw);
      sendJson(res, answer.status, answer.body);
    } catch (error) {
      sendJson(res, 500, { error: error instanceof Error ? error.message : 'The tavern ledger could not be read.' });
    }
  });
  req.on('error', () => {
    sendJson(res, 400, { error: 'Bad request.' });
  });
});

server.listen(port, '127.0.0.1');
