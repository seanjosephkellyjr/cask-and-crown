import { describe, expect, test } from 'bun:test';
import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const TOKEN = 'test-service-token';
const SERVICE_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      if (typeof address === 'object' && address) {
        const port = address.port;
        server.close(() => resolve(port));
        return;
      }
      server.close();
      reject(new Error('No port assigned'));
    });
    server.on('error', reject);
  });
}

async function waitForHealth(url: string, token: string): Promise<void> {
  const deadline = Date.now() + 4_000;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${url}/health`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.status === 200) return;
    } catch {
      // service is still starting
    }
    await Bun.sleep(40);
  }
  throw new Error('Service did not become healthy.');
}

describe('bundled service entry', () => {
  test('authenticates every route, answers health and state, and runs status actions', async () => {
    const port = await freePort();
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cask-crown-main-'));
    const child: ChildProcess = spawn('node', ['service/main.js'], {
      cwd: SERVICE_DIR,
      env: {
        ...process.env,
        OPENCHAMBER_SERVICE_PORT: String(port),
        OPENCHAMBER_SERVICE_TOKEN: TOKEN,
        OPENCHAMBER_SERVICE_DATA_DIR: dir,
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stderr = '';
    child.stderr?.on('data', (chunk: Buffer) => { stderr += chunk.toString('utf8'); });
    const url = `http://127.0.0.1:${port}`;
    try {
      await waitForHealth(url, TOKEN);
      expect(child.exitCode).toBeNull();

      const unauth = await fetch(`${url}/health`);
      expect(unauth.status).toBe(401);
      const badToken = await fetch(`${url}/state`, { headers: { Authorization: 'Bearer wrong' } });
      expect(badToken.status).toBe(401);

      const health = await fetch(`${url}/health`, { headers: { Authorization: `Bearer ${TOKEN}` } });
      expect(health.status).toBe(200);
      expect(await health.json()).toEqual({});

      const stateRes = await fetch(`${url}/state`, { headers: { Authorization: `Bearer ${TOKEN}` } });
      expect(stateRes.status).toBe(200);
      const state = await stateRes.json() as Record<string, unknown>;
      expect(typeof state.gold).toBe('number');
      expect((state.gold as number) >= 0 && (state.gold as number) < 1).toBe(true);
      expect(typeof state.incomePerSec).toBe('number');
      expect(fs.existsSync(path.join(dir, 'state.json'))).toBe(true);

      const statusRes = await fetch(`${url}/status`, { headers: { Authorization: `Bearer ${TOKEN}` } });
      expect(statusRes.status).toBe(200);
      const status = await statusRes.json() as Record<string, unknown>;
      expect(typeof status.summary).toBe('string');
      expect(Array.isArray(status.rows)).toBe(true);

      const tapRes = await fetch(`${url}/status`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: 'tap' }),
      });
      expect(tapRes.status).toBe(200);
      const tapStatus = await tapRes.json() as Record<string, unknown>;
      expect(Array.isArray(tapStatus.rows)).toBe(true);

      const afterTapRes = await fetch(`${url}/state`, { headers: { Authorization: `Bearer ${TOKEN}` } });
      const afterTap = await afterTapRes.json() as Record<string, unknown>;
      expect(typeof afterTap.gold).toBe('number');
      expect((afterTap.gold as number) >= 30 && (afterTap.gold as number) < 31).toBe(true);
      expect((afterTap.keg as Record<string, unknown>).charges).toBe(2);

      const dailyRes = await fetch(`${url}/status`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: 'claim-daily' }),
      });
      expect(dailyRes.status).toBe(200);
      const afterDailyRes = await fetch(`${url}/state`, { headers: { Authorization: `Bearer ${TOKEN}` } });
      const afterDaily = await afterDailyRes.json() as Record<string, unknown>;
      expect((afterDaily.daily as Record<string, unknown>).claimedToday).toBe(true);

      const buyRes = await fetch(`${url}/buy`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'facility', id: 'taproom' }),
      });
      expect(buyRes.status).toBe(200);
      const buy = await buyRes.json() as Record<string, unknown>;
      expect(buy.ok).toBe(true);

      const oversized = await fetch(`${url}/tap`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
        body: 'x'.repeat(70_000),
      });
      expect(oversized.status).toBe(413);
    } finally {
      child.kill('SIGTERM');
      await Bun.sleep(80);
      fs.rmSync(dir, { recursive: true, force: true });
    }
    if (child.exitCode !== null && child.exitCode !== 0) {
      throw new Error(`Service exited badly: ${child.exitCode} ${stderr}`);
    }
  });
});
