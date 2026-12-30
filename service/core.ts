// Request handling and JSON-file persistence for the Cask & Crown service.
import fs from 'node:fs';
import path from 'node:path';
import {
  ascend,
  buyPerk,
  buyTavern,
  buyUpgrade,
  chooseEvent,
  claimDaily,
  createInitialState,
  getSnapshot,
  getStatusView,
  normalizeState,
  selectTavern,
  tap,
  accrue,
  type GameState,
  type UpgradeKind,
} from '../shared/engine.ts';

export interface ApiAnswer {
  status: number;
  body: unknown;
}

type JsonObject = Record<string, unknown>;

function parseBody(body: string): JsonObject | null {
  if (!body.trim()) return {};
  try {
    const parsed = JSON.parse(body);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as JsonObject) : null;
  } catch {
    return null;
  }
}

function errorBody(message: string, snapshot?: unknown): JsonObject {
  return snapshot ? { ok: false, error: message, snapshot } : { ok: false, error: message };
}

export class GameStore {
  readonly statePath: string;
  private state: GameState;
  private readonly nowFn: () => number;
  private readonly randomFn: () => number;

  constructor(statePath: string, nowFn: () => number = Date.now, randomFn: () => number = Math.random) {
    this.statePath = statePath;
    this.nowFn = nowFn;
    this.randomFn = randomFn;
    fs.mkdirSync(path.dirname(statePath), { recursive: true });
    this.state = this.load();
  }

  private backupCorrupt(reason: string): void {
    try {
      if (fs.existsSync(this.statePath)) {
        const stamp = new Date(this.nowFn()).toISOString().replace(/[:.]/g, '-');
        fs.renameSync(this.statePath, `${this.statePath}.corrupt-${stamp}`);
      }
      fs.writeFileSync(`${this.statePath}.load-error`, `${reason}\n`, 'utf8');
    } catch {
      // Best-effort backup only; a fresh state still starts the game.
    }
  }

  private load(): GameState {
    const now = this.nowFn();
    if (!fs.existsSync(this.statePath)) return createInitialState(now);
    try {
      const raw = JSON.parse(fs.readFileSync(this.statePath, 'utf8'));
      return normalizeState(raw, now);
    } catch (error) {
      this.backupCorrupt(`Could not read saved state: ${error instanceof Error ? error.message : String(error)}`);
      return createInitialState(now);
    }
  }

  persist(): void {
    const tmp = `${this.statePath}.tmp-${process.pid}`;
    const json = JSON.stringify(this.state);
    fs.writeFileSync(tmp, json, 'utf8');
    fs.renameSync(tmp, this.statePath);
  }

  /** Advance idle time and return the server's current clock. */
  refresh(): number {
    const now = this.nowFn();
    accrue(this.state, now);
    return now;
  }

  snapshot(now?: number): unknown {
    const at = now ?? this.refresh();
    return getSnapshot(this.state, at);
  }

  status(now?: number): unknown {
    const at = now ?? this.refresh();
    return getStatusView(this.state, at);
  }

  private finish<T extends { ok: boolean; error?: string }>(result: T, now: number): ApiAnswer {
    this.persist();
    const snapshot = getSnapshot(this.state, now);
    if (!result.ok) return { status: 409, body: errorBody(result.error ?? 'That action could not be completed.', snapshot) };
    return { status: 200, body: { ...(result as unknown as JsonObject), snapshot } };
  }

  handle(method: string, pathname: string, rawBody: string): ApiAnswer {
    if (method === 'GET' && pathname === '/health') return { status: 200, body: {} };

    if (method === 'GET' && pathname === '/state') {
      const now = this.refresh();
      this.persist();
      return { status: 200, body: getSnapshot(this.state, now) };
    }

    if (method === 'GET' && pathname === '/status') {
      const now = this.refresh();
      this.persist();
      return { status: 200, body: getStatusView(this.state, now) };
    }

    if (method === 'POST' && pathname === '/status') {
      const body = parseBody(rawBody);
      if (!body) return { status: 400, body: { message: 'Send a JSON action.' } };
      const id = typeof body.id === 'string' ? body.id : '';
      const now = this.refresh();
      if (id === 'tap') {
        const result = tap(this.state, now);
        if (!result.ok) {
          this.persist();
          return { status: 409, body: { message: result.error ?? 'No keg charges left.' } };
        }
        this.persist();
        return { status: 200, body: getStatusView(this.state, now) };
      }
      if (id === 'claim-daily') {
        const result = claimDaily(this.state, now);
        if (!result.ok) {
          this.persist();
          return { status: 409, body: { message: result.error ?? 'The daily pour is already claimed.' } };
        }
        this.persist();
        return { status: 200, body: getStatusView(this.state, now) };
      }
      return { status: 400, body: { message: 'That tavern action is not available in Work Status.' } };
    }

    if (method !== 'POST') return { status: 404, body: { error: 'Not found.' } };
    const body = parseBody(rawBody);
    if (!body) return { status: 400, body: { error: 'Invalid JSON body.' } };
    const now = this.refresh();

    if (pathname === '/tap') {
      return this.finish(tap(this.state, now), now);
    }
    if (pathname === '/claim-daily') {
      return this.finish(claimDaily(this.state, now), now);
    }
    if (pathname === '/buy') {
      const kind = typeof body.kind === 'string' ? body.kind : '';
      const id = typeof body.id === 'string' ? body.id : '';
      if (kind !== 'facility' && kind !== 'staff' && kind !== 'menu' && kind !== 'fame') {
        return { status: 400, body: errorBody('Unknown upgrade kind.', getSnapshot(this.state, now)) };
      }
      return this.finish(buyUpgrade(this.state, kind as UpgradeKind, id, now), now);
    }
    if (pathname === '/perk') {
      const id = typeof body.id === 'string' ? body.id : '';
      return this.finish(buyPerk(this.state, id, now), now);
    }
    if (pathname === '/tavern/buy') {
      const id = typeof body.id === 'string' ? body.id : '';
      return this.finish(buyTavern(this.state, id, now), now);
    }
    if (pathname === '/tavern/select') {
      const id = typeof body.id === 'string' ? body.id : '';
      return this.finish(selectTavern(this.state, id, now), now);
    }
    if (pathname === '/ascend') {
      return this.finish(ascend(this.state, now), now);
    }
    if (pathname === '/event') {
      const eventId = typeof body.eventId === 'string' ? body.eventId : '';
      const choiceId = typeof body.choiceId === 'string' ? body.choiceId : '';
      return this.finish(chooseEvent(this.state, eventId, choiceId, now), now);
    }
    if (pathname === '/reset') {
      if (body.confirm !== 'reset') {
        return { status: 400, body: errorBody('Send confirm: "reset" to begin a fresh saga.', getSnapshot(this.state, now)) };
      }
      this.state = createInitialState(now);
      this.persist();
      return { status: 200, body: { ok: true, snapshot: getSnapshot(this.state, now) } };
    }
    return { status: 404, body: { error: 'Not found.' } };
  }
}
