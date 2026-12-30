import { describe, expect, test } from 'bun:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { GameStore } from '../service/core.ts';

const T0 = 1_500_000;

function tempDir(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'cask-crown-test-'));
}

function assertStatusShape(body: unknown): void {
  expect(body && typeof body === 'object').toBe(true);
  const view = body as Record<string, unknown>;
  expect(typeof view.summary).toBe('string');
  expect((view.summary as string).length).toBeLessThanOrEqual(60);
  const rows = view.rows;
  expect(Array.isArray(rows)).toBe(true);
  expect((rows as unknown[]).length).toBeGreaterThanOrEqual(1);
  expect((rows as unknown[]).length).toBeLessThanOrEqual(16);
  for (const rawRow of rows as unknown[]) {
    const row = rawRow as Record<string, unknown>;
    expect(row.kind === 'line' || row.kind === 'note').toBe(true);
    expect(typeof row.id).toBe('string');
    if (row.kind === 'line') {
      expect(typeof row.label).toBe('string');
      const actions = row.actions;
      if (Array.isArray(actions)) {
        expect(actions.length).toBeLessThanOrEqual(2);
        for (const action of actions as Array<Record<string, unknown>>) {
          expect(typeof action.id).toBe('string');
          expect(typeof action.label).toBe('string');
          expect((action.label as string).length).toBeLessThanOrEqual(40);
        }
      }
      const content = row.content as Record<string, unknown> | undefined;
      if (content && content.kind === 'bar') {
        expect(typeof content.value).toBe('number');
        expect((content.value as number) >= 0 && (content.value as number) <= 100).toBe(true);
      }
    } else {
      expect(typeof row.text).toBe('string');
    }
  }
}

describe('GameStore routes and persistence', () => {
  test('initial state, tap actions and JSON persistence', () => {
    const dir = tempDir();
    let now = T0;
    const statePath = path.join(dir, 'state.json');
    const store = new GameStore(statePath, () => now, () => 0.5);

    const initial = store.handle('GET', '/state', '');
    expect(initial.status).toBe(200);
    const snap = initial.body as Record<string, unknown>;
    expect(snap.gold).toBe(0);
    expect(typeof snap.incomePerSec).toBe('number');
    expect((snap.keg as Record<string, unknown>).charges).toBe(3);

    const tap1 = store.handle('POST', '/tap', '{}');
    expect(tap1.status).toBe(200);
    const tapBody = tap1.body as Record<string, unknown>;
    expect(tapBody.ok).toBe(true);
    expect(tapBody.reward).toBe(30);
    expect((tapBody.snapshot as Record<string, unknown>).gold).toBe(30);

    store.handle('POST', '/tap', '{}');
    store.handle('POST', '/tap', '{}');
    const empty = store.handle('POST', '/tap', '{}');
    expect(empty.status).toBe(409);
    const emptyBody = empty.body as Record<string, unknown>;
    expect(emptyBody.ok).toBe(false);
    expect((emptyBody.error as string)).toContain('No keg charges left');
    expect((emptyBody.snapshot as Record<string, unknown>).gold).toBe(90);

    expect(fs.existsSync(statePath)).toBe(true);
    expect(fs.readFileSync(statePath, 'utf8')).toContain('"gold":90');
    expect(fs.readdirSync(dir).filter((name) => name.includes('.tmp-')).length).toBe(0);

    const reloaded = new GameStore(statePath, () => now, () => 0.5);
    const loaded = reloaded.handle('GET', '/state', '').body as Record<string, unknown>;
    expect(loaded.gold).toBe(90);
    expect((loaded.keg as Record<string, unknown>).charges).toBe(0);
  });

  test('buying upgrades validates locks, costs and kinds', () => {
    const dir = tempDir();
    const statePath = path.join(dir, 'state.json');
    let now = T0;
    const store = new GameStore(statePath, () => now, () => 0.5);
    for (let i = 0; i < 3; i++) store.handle('POST', '/tap', '{}');
    const locked = store.handle('POST', '/buy', JSON.stringify({ kind: 'facility', id: 'tables' }));
    expect(locked.status).toBe(409);
    expect((locked.body as Record<string, unknown>).error).toContain('unlocks at 120');

    const bought = store.handle('POST', '/buy', JSON.stringify({ kind: 'facility', id: 'taproom' }));
    expect(bought.status).toBe(200);
    const body = bought.body as Record<string, unknown>;
    expect(body.ok).toBe(true);
    expect(body.cost).toBe(38);
    expect((body.snapshot as Record<string, unknown>).gold).toBe(52);

    const badKind = store.handle('POST', '/buy', JSON.stringify({ kind: 'potion', id: 'taproom' }));
    expect(badKind.status).toBe(400);
    const badBody = badKind.body as Record<string, unknown>;
    expect(typeof badBody.error).toBe('string');

    const unknownId = store.handle('POST', '/buy', JSON.stringify({ kind: 'facility', id: 'moon-roof' }));
    expect(unknownId.status).toBe(409);
    expect((unknownId.body as Record<string, unknown>).error).toContain('Unknown taproom upgrade');

    const invalidJson = store.handle('POST', '/buy', '{not json');
    expect(invalidJson.status).toBe(400);
  });

  test('tavern venues can be bought, visited and reset cleanly', () => {
    const dir = tempDir();
    const statePath = path.join(dir, 'state.json');
    const day = new Date(2026, 4, 20, 9, 0, 0).getTime();
    fs.writeFileSync(statePath, JSON.stringify({
      version: 1, lastAccruedAt: day, gold: 200000, runLifetimeGold: 300000,
      totalLifetimeGold: 300000, facilities: { taproom: 1 }, menu: { ale: 1 },
    }), 'utf8');
    const store = new GameStore(statePath, () => day, () => 0.5);

    const initial = store.handle('GET', '/state', '').body as Record<string, unknown>;
    const taverns = initial.taverns as Array<Record<string, unknown>>;
    expect(taverns.length).toBe(5);
    expect(taverns[0]?.id).toBe('cottage');
    expect(taverns[0]?.owned).toBe(true);
    expect(taverns[0]?.active).toBe(true);
    expect(taverns[1]?.id).toBe('mill');

    const bought = store.handle('POST', '/tavern/buy', JSON.stringify({ id: 'mill' }));
    expect(bought.status).toBe(200);
    const boughtBody = bought.body as Record<string, unknown>;
    expect(boughtBody.ok).toBe(true);
    expect(boughtBody.cost).toBe(150000);
    const boughtSnap = boughtBody.snapshot as Record<string, unknown>;
    expect(boughtSnap.gold).toBe(50000);
    expect((boughtSnap.game as Record<string, unknown>).activeTavernName).toBe('River Mill Tavern');
    expect((boughtSnap.incomeBreakdown as Record<string, unknown>).tavernMult).toBeCloseTo(1.06);

    const visitCottage = store.handle('POST', '/tavern/select', JSON.stringify({ id: 'cottage' }));
    expect(visitCottage.status).toBe(200);
    expect(((visitCottage.body as Record<string, unknown>).snapshot as Record<string, unknown>).game).toMatchObject({ activeTavernId: 'cottage' });

    const lockedBuy = store.handle('POST', '/tavern/buy', JSON.stringify({ id: 'keep' }));
    expect(lockedBuy.status).toBe(409);
    expect((lockedBuy.body as Record<string, unknown>).error).toContain('unlocks at 5.00M');
    const lockedVisit = store.handle('POST', '/tavern/select', JSON.stringify({ id: 'keep' }));
    expect(lockedVisit.status).toBe(409);
    const duplicate = store.handle('POST', '/tavern/buy', JSON.stringify({ id: 'mill' }));
    expect(duplicate.status).toBe(409);
    const unknown = store.handle('POST', '/tavern/buy', JSON.stringify({ id: 'castle-moon' }));
    expect(unknown.status).toBe(409);

    const reset = store.handle('POST', '/reset', JSON.stringify({ confirm: 'reset' }));
    expect(reset.status).toBe(200);
    const resetSnap = (reset.body as Record<string, unknown>).snapshot as Record<string, unknown>;
    expect((resetSnap.game as Record<string, unknown>).activeTavernId).toBe('cottage');
    const resetTaverns = resetSnap.taverns as Array<Record<string, unknown>>;
    expect(resetTaverns.filter((t) => t.owned).map((t) => t.id)).toEqual(['cottage']);
  });

  test('daily claim and reset confirmations', () => {
    const dir = tempDir();
    const statePath = path.join(dir, 'state.json');
    const day = new Date(2026, 4, 20, 9, 0, 0).getTime();
    const store = new GameStore(statePath, () => day, () => 0.5);
    const claim = store.handle('POST', '/claim-daily', '{}');
    expect(claim.status).toBe(200);
    const claimBody = claim.body as Record<string, unknown>;
    expect(claimBody.ok).toBe(true);
    expect(claimBody.streak).toBe(1);
    expect(claimBody.reward).toBe(360);
    const again = store.handle('POST', '/claim-daily', '{}');
    expect(again.status).toBe(409);
    expect((again.body as Record<string, unknown>).error).toContain('already claimed');

    const wrongReset = store.handle('POST', '/reset', JSON.stringify({ confirm: 'yes' }));
    expect(wrongReset.status).toBe(400);
    expect((wrongReset.body as Record<string, unknown>).error).toContain('confirm');
    const reset = store.handle('POST', '/reset', JSON.stringify({ confirm: 'reset' }));
    expect(reset.status).toBe(200);
    const resetSnap = (reset.body as Record<string, unknown>).snapshot as Record<string, unknown>;
    expect(resetSnap.gold).toBe(0);
    expect((resetSnap.daily as Record<string, unknown>).streak).toBe(0);

    const perkLocked = store.handle('POST', '/perk', JSON.stringify({ id: 'eternalTaproom' }));
    expect(perkLocked.status).toBe(409);
    expect((perkLocked.body as Record<string, unknown>).error).toContain('Pass the crown');

    const ascendLocked = store.handle('POST', '/ascend', '{}');
    expect(ascendLocked.status).toBe(409);
  });

  test('corrupt state is backed up and replaced with a fresh game', () => {
    const dir = tempDir();
    const statePath = path.join(dir, 'state.json');
    fs.writeFileSync(statePath, '{broken json', 'utf8');
    const store = new GameStore(statePath, () => T0, () => 0.5);
    const snap = store.handle('GET', '/state', '').body as Record<string, unknown>;
    expect(snap.gold).toBe(0);
    expect((snap.keg as Record<string, unknown>).charges).toBe(3);
    expect(fs.existsSync(`${statePath}.load-error`)).toBe(true);
    expect(fs.readdirSync(dir).some((name) => name.startsWith('state.json.corrupt-'))).toBe(true);
  });

  test('status view validates and status actions work', () => {
    const dir = tempDir();
    const statePath = path.join(dir, 'state.json');
    const day = new Date(2026, 4, 20, 9, 0, 0).getTime();
    const store = new GameStore(statePath, () => day, () => 0.5);

    const initialStatus = store.handle('GET', '/status', '');
    expect(initialStatus.status).toBe(200);
    assertStatusShape(initialStatus.body);

    const tapAction = store.handle('POST', '/status', JSON.stringify({ id: 'tap' }));
    expect(tapAction.status).toBe(200);
    assertStatusShape(tapAction.body);
    const snapAfterTap = store.handle('GET', '/state', '').body as Record<string, unknown>;
    expect(snapAfterTap.gold).toBe(30);
    expect((snapAfterTap.keg as Record<string, unknown>).charges).toBe(2);

    const claimAction = store.handle('POST', '/status', JSON.stringify({ id: 'claim-daily' }));
    expect(claimAction.status).toBe(200);
    assertStatusShape(claimAction.body);
    const snapAfterClaim = store.handle('GET', '/state', '').body as Record<string, unknown>;
    expect((snapAfterClaim.daily as Record<string, unknown>).claimedToday).toBe(true);

    const claimAgain = store.handle('POST', '/status', JSON.stringify({ id: 'claim-daily' }));
    expect(claimAgain.status).toBe(409);
    expect(typeof (claimAgain.body as Record<string, unknown>).message).toBe('string');

    const unknown = store.handle('POST', '/status', JSON.stringify({ id: 'dance' }));
    expect(unknown.status).toBe(400);

    const noteCheck = store.handle('GET', '/status', '');
    expect(noteCheck.status).toBe(200);
    assertStatusShape(noteCheck.body);
  });

  test('unknown paths and methods answer 404', () => {
    const dir = tempDir();
    const store = new GameStore(path.join(dir, 'state.json'), () => T0, () => 0.5);
    expect(store.handle('GET', '/nope', '').status).toBe(404);
    expect(store.handle('DELETE', '/state', '').status).toBe(404);
    expect(store.handle('POST', '/event', JSON.stringify({ eventId: 'caravan-feast', choiceId: 'feast' })).status).toBe(409);
  });
});
