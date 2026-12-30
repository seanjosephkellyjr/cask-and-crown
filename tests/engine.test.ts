import { describe, expect, test } from 'bun:test';
import { formatGold } from '../shared/format.ts';
import {
  BASE_MAX_CHARGES,
  DAILY_REWARD_SECONDS,
  EVENT_EXPIRE_MS,
  EVENT_FIRST_DELAY_MS,
  EVENT_INTERVAL_MS,
  FACILITIES,
  FAME,
  KEG_REGEN_MS,
  MENU,
  PERKS,
  PRESTIGE_BASE,
  PRESTIGE_EXPONENT,
  RANKS,
  STAFF,
  TAP_REWARD_SECONDS,
  TAVERNS,
  accrue,
  ascend,
  baseIncome,
  buyPerk,
  buyTavern,
  buyUpgrade,
  chooseEvent,
  claimDaily,
  computeBalladsEarned,
  computeIncome,
  createInitialState,
  dailyClaimState,
  facilityOutput,
  getBalladMultiplier,
  getGoldenHourDurationSeconds,
  getGoldenHourMultiplier,
  getMaxCharges,
  getMenuPerkMultiplier,
  getOfflineCapSeconds,
  getRenownMultiplier,
  getSnapshot,
  getStatusView,
  neededRunGoldForAscend,
  normalizeState,
  rankInfo,
  selectTavern,
  tap,
  tavernMultiplier,
  type GameState,
} from '../shared/engine.ts';

const T0 = 1_000_000;

function fresh(now = T0): GameState {
  return createInitialState(now);
}

describe('fresh tavern', () => {
  test('starts with one taproom, house ale and no crowns', () => {
    const s = fresh();
    expect(s.gold).toBe(0);
    expect(s.facilities.taproom).toBe(1);
    expect(s.menu.ale).toBe(1);
    expect(facilityOutput(s)).toBe(2);
    expect(baseIncome(s)).toBe(2);
    expect(computeIncome(s, T0).total).toBe(2);
    expect(getMaxCharges(s)).toBe(BASE_MAX_CHARGES);
    expect(rankInfo(s).title).toBe('Humble Alekeeper');
  });

  test('normalizeState fills missing fields and clamps values', () => {
    const raw = { version: 1, gold: -50, facilities: { taproom: 3 }, menu: { ale: 1, mead: 2 }, perks: { patronMemory: 99 }, kegCharges: 99 };
    const s = normalizeState(raw, T0);
    expect(s.gold).toBe(0);
    expect(s.facilities.taproom).toBe(3);
    expect(s.menu.mead).toBe(1);
    expect(s.perks.patronMemory).toBe(8);
    expect(s.kegCharges).toBe(BASE_MAX_CHARGES);
    expect(s.lastAccruedAt).toBe(T0);
    expect(s.staff.tapster).toBe(0);
    expect(s.activeTavern).toBe('cottage');
    expect(s.taverns.cottage).toBe(true);
  });

  test('tavern venues are bought permanently and scenes can be switched freely', () => {
    const s = fresh();
    expect(TAVERNS.length).toBe(5);
    expect(s.activeTavern).toBe('cottage');
    expect(s.taverns.cottage).toBe(true);
    expect(tavernMultiplier(s)).toBe(1);
    expect(getSnapshot(s, T0).game.activeTavernName).toBe('Storybook Gabled Cottage');

    expect(buyTavern(s, 'mill', T0).ok).toBe(false);
    s.totalLifetimeGold = 250_000;
    s.gold = 150_000;
    expect(buyTavern(s, 'mill', T0).ok).toBe(true);
    expect(s.gold).toBe(0);
    expect(s.taverns.mill).toBe(true);
    expect(s.activeTavern).toBe('mill');
    expect(tavernMultiplier(s)).toBeCloseTo(1.06);
    expect(computeIncome(s, T0).tavernMult).toBeCloseTo(1.06);
    expect(baseIncome(s)).toBeCloseTo(2 * 1.06);
    expect(getSnapshot(s, T0).game.activeTavernName).toBe('River Mill Tavern');

    expect(selectTavern(s, 'cottage', T0).ok).toBe(true);
    expect(s.activeTavern).toBe('cottage');
    expect(tavernMultiplier(s)).toBeCloseTo(1.06);
    expect(selectTavern(s, 'treehouse', T0).ok).toBe(false);
    expect(buyTavern(s, 'keep', T0).ok).toBe(false);
    expect(buyTavern(s, 'mill', T0).ok).toBe(false);
    expect(buyTavern(s, 'mystery', T0).ok).toBe(false);
  });

  test('later venues unlock across the saga with steep crowns costs', () => {
    const s = fresh();
    expect(TAVERNS.map((t) => t.id)).toEqual(['cottage', 'mill', 'keep', 'treehouse', 'observatory']);
    expect(TAVERNS.find((t) => t.id === 'mill')).toMatchObject({ unlockAt: 250_000, cost: 150_000, bonus: 0.06 });
    expect(TAVERNS.find((t) => t.id === 'keep')).toMatchObject({ unlockAt: 5_000_000, cost: 2_500_000, bonus: 0.08 });
    expect(TAVERNS.find((t) => t.id === 'treehouse')).toMatchObject({ unlockAt: 100_000_000, cost: 50_000_000, bonus: 0.10 });
    expect(TAVERNS.find((t) => t.id === 'observatory')).toMatchObject({ unlockAt: 1e17, cost: 1e12, bonus: 0.14 });
    expect(TAVERNS[TAVERNS.length - 1]?.id).toBe('observatory');
    const snap = getSnapshot(s, T0);
    expect(snap.taverns.map((t) => t.scene)).toEqual(['tavern-a', 'tavern-d', 'tavern-b', 'tavern-c', 'tavern-e']);
    expect(snap.taverns[0]?.active).toBe(true);
    expect(snap.taverns[0]?.bonus).toBe(0);
    expect(snap.taverns[1]?.unlocked).toBe(false);
    expect(snap.taverns[4]?.unlocked).toBe(false);
    expect(snap.incomeBreakdown.tavernMult).toBe(1);
  });
});

describe('active pouring and Golden Hour', () => {
  test('tap spends one charge and pays 15 seconds of income', () => {
    const s = fresh();
    const r = tap(s, T0);
    expect(r.ok).toBe(true);
    expect(r.reward).toBe(2 * TAP_REWARD_SECONDS);
    expect(s.gold).toBe(30);
    expect(s.kegCharges).toBe(BASE_MAX_CHARGES - 1);
    expect(s.buzz).toBe(1);
    expect(s.totals.taps).toBe(1);
  });

  test('empty keg refuses a tap and reports the wait', () => {
    const s = fresh();
    s.kegCharges = 0;
    s.kegRegenAt = T0 - KEG_REGEN_MS + 5_000;
    const r = tap(s, T0);
    expect(r.ok).toBe(false);
    expect(r.error).toContain('No keg charges left');
    expect(r.error).toContain('5s');
  });

  test('charges regenerate one at a time and stop at the maximum', () => {
    const s = fresh();
    s.kegCharges = 0;
    s.kegRegenAt = T0;
    accrue(s, T0 + KEG_REGEN_MS);
    expect(s.kegCharges).toBe(1);
    accrue(s, T0 + KEG_REGEN_MS * 2);
    expect(s.kegCharges).toBe(2);
    accrue(s, T0 + KEG_REGEN_MS * 3);
    expect(s.kegCharges).toBe(BASE_MAX_CHARGES);
    accrue(s, T0 + KEG_REGEN_MS * 10);
    expect(s.kegCharges).toBe(BASE_MAX_CHARGES);
    expect(s.kegRegenAt).toBe(T0 + KEG_REGEN_MS * 10);
  });

  test('ten taps trigger Golden Hour and double income until it expires', () => {
    const s = fresh();
    let now = T0;
    let triggered = false;
    for (let i = 0; i < 10; i++) {
      accrue(s, now);
      const r = tap(s, now);
      expect(r.ok).toBe(true);
      if (r.triggeredGoldenHour) triggered = true;
      now += KEG_REGEN_MS;
    }
    expect(triggered).toBe(true);
    expect(s.buzz).toBe(0);
    expect(s.totals.goldenHours).toBe(1);
    expect(computeIncome(s, now).goldenHourMult).toBe(2);
    expect(computeIncome(s, now).total).toBe(4);
    const remaining = s.goldenHourUntil - now;
    expect(remaining).toBeGreaterThan(0);
    expect(remaining).toBeLessThanOrEqual(getGoldenHourDurationSeconds(s) * 1000);
    accrue(s, s.goldenHourUntil + 1);
    expect(s.goldenHourUntil).toBe(0);
    expect(computeIncome(s, s.goldenHourUntil + 1).goldenHourMult).toBe(1);
  });

  test('Golden Hour extends when triggered again and respects the cap', () => {
    const s = fresh();
    const start = s.goldenHourUntil = T0 + 30_000;
    s.buzz = 9;
    const r = tap(s, T0);
    expect(r.ok).toBe(true);
    expect(r.triggeredGoldenHour).toBe(true);
    expect(s.goldenHourUntil).toBeGreaterThan(start);
    const capped = T0 + 180_000;
    s.goldenHourUntil = capped - 10_000;
    s.buzz = 9;
    s.kegCharges = BASE_MAX_CHARGES;
    const r2 = tap(s, T0);
    expect(r2.triggeredGoldenHour).toBe(true);
    expect(s.goldenHourUntil).toBeLessThanOrEqual(capped);
  });
});

describe('buying rooms, staff, menu and fame', () => {
  test('taproom upgrade costs and level output grow', () => {
    const s = fresh();
    s.gold = 100;
    const r = buyUpgrade(s, 'facility', 'taproom', T0);
    expect(r.ok).toBe(true);
    expect(r.cost).toBe(38);
    expect(s.gold).toBe(62);
    expect(s.facilities.taproom).toBe(2);
    expect(facilityOutput(s)).toBe(4);
  });

  test('upgrades stay locked until career crowns reach the threshold', () => {
    const s = fresh();
    s.gold = 500;
    s.totalLifetimeGold = 119;
    const locked = buyUpgrade(s, 'facility', 'tables', T0);
    expect(locked.ok).toBe(false);
    expect(locked.error).toContain('unlocks at 120 career crowns');
    s.totalLifetimeGold = 120;
    const built = buyUpgrade(s, 'facility', 'tables', T0);
    expect(built.ok).toBe(true);
    expect(s.facilities.tables).toBe(1);
    expect(s.gold).toBe(410);
  });

  test('staff hires add to the staff multiplier', () => {
    const s = fresh();
    s.gold = 200;
    const r = buyUpgrade(s, 'staff', 'tapster', T0);
    expect(r.ok).toBe(true);
    expect(r.cost).toBe(85);
    expect(s.staff.tapster).toBe(1);
    expect(getSnapshot(s, T0).incomeBreakdown.staffMult).toBeCloseTo(1.06);
    expect(computeIncome(s, T0).total).toBeCloseTo(2 * 1.06);
  });

  test('menu recipes unlock, cost crowns and multiply menu value', () => {
    const s = fresh();
    s.gold = 500;
    expect(buyUpgrade(s, 'menu', 'mead', T0).ok).toBe(true);
    expect(s.menu.mead).toBe(1);
    expect(s.gold).toBe(340);
    expect(getSnapshot(s, T0).incomeBreakdown.menuMult).toBeCloseTo(1.08);
    expect(buyUpgrade(s, 'menu', 'mead', T0).ok).toBe(false);
    s.totalLifetimeGold = 299;
    expect(buyUpgrade(s, 'menu', 'stew', T0).ok).toBe(false);
    s.totalLifetimeGold = 300;
    s.gold = 700;
    expect(buyUpgrade(s, 'menu', 'stew', T0).ok).toBe(true);
    expect(s.menu.stew).toBe(1);
    expect(getSnapshot(s, T0).incomeBreakdown.menuMult).toBeCloseTo(1.08 * 1.08);
    expect(MENU.length).toBe(19);
  });

  test('fame upgrades add to renown multiplier', () => {
    const s = fresh();
    s.gold = 100;
    expect(buyUpgrade(s, 'fame', 'sign', T0).ok).toBe(true);
    expect(s.fame.sign).toBe(1);
    expect(s.gold).toBe(65);
    expect(getSnapshot(s, T0).incomeBreakdown.fameMult).toBeCloseTo(1.06);
    s.gold = 10;
    expect(buyUpgrade(s, 'fame', 'sign', T0).ok).toBe(false);
  });
});

describe('offline accrual and welcome', () => {
  test('accrues idle income over a gap and records a welcome', () => {
    const s = fresh();
    accrue(s, T0 + 600_000);
    expect(s.gold).toBe(2 * 600);
    expect(s.runLifetimeGold).toBe(1200);
    expect(s.totalLifetimeGold).toBe(1200);
    expect(s.lastWelcome).not.toBeNull();
    expect(s.lastWelcome?.secondsAway).toBe(600);
    expect(s.lastWelcome?.earned).toBe(1200);
    expect(s.lastWelcome?.capped).toBe(false);
  });

  test('integrates Golden Hour and event boost expiry piecewise', () => {
    const s = fresh();
    s.goldenHourUntil = T0 + 60_000;
    s.activeBuff = { label: 'Test feast', mult: 1.5, until: T0 + 120_000 };
    accrue(s, T0 + 180_000);
    // 0-60s: base 2 * golden 2 * buff 1.5 = 6/s -> 360
    // 60-120s: base 2 * buff 1.5 = 3/s -> 180
    // 120-180s: base 2 -> 120
    expect(s.gold).toBeCloseTo(660);
    expect(s.activeBuff).toBeNull();
    expect(s.goldenHourUntil).toBe(0);
  });

  test('offline cap defaults to 24h and Patron Memory raises it', () => {
    const s = fresh();
    expect(getOfflineCapSeconds(s)).toBe(24 * 3600);
    s.perks.patronMemory = 2;
    expect(getOfflineCapSeconds(s)).toBe(24 * 3600 + 24 * 3600);
    accrue(s, T0 + 50 * 3600 * 1000);
    expect(s.lastWelcome?.capped).toBe(true);
    expect(s.gold).toBeCloseTo(2 * 48 * 3600);
  });

  test('a gap under one minute does not replace the welcome', () => {
    const s = fresh();
    accrue(s, T0 + 59_000);
    expect(s.lastWelcome).toBeNull();
    expect(s.gold).toBe(118);
  });

  test('a clock step backwards pays nothing', () => {
    const s = fresh();
    accrue(s, T0 - 30_000);
    expect(s.gold).toBe(0);
    expect(s.lastAccruedAt).toBe(T0 - 30_000);
  });
});

describe('daily first pour', () => {
  test('claimable once per local day, refills kegs and scales with streak', () => {
    const s = fresh();
    s.kegCharges = 0;
    const day1 = new Date(2026, 2, 10, 12, 0, 0).getTime();
    const state = fresh(day1);
    state.kegCharges = 0;
    const claim = claimDaily(state, day1);
    expect(claim.ok).toBe(true);
    expect(claim.streak).toBe(1);
    expect(claim.reward).toBe(2 * DAILY_REWARD_SECONDS);
    expect(state.kegCharges).toBe(BASE_MAX_CHARGES);
    expect(dailyClaimState(state, day1).claimable).toBe(false);
    expect(claimDaily(state, day1 + 3_600_000).ok).toBe(false);

    const day2 = new Date(2026, 2, 11, 12, 0, 0).getTime();
    const claim2 = claimDaily(state, day2);
    expect(claim2.ok).toBe(true);
    expect(claim2.streak).toBe(2);
    expect(claim2.reward).toBe(2 * DAILY_REWARD_SECONDS * 2);

    const day5 = new Date(2026, 2, 15, 12, 0, 0).getTime();
    expect(dailyClaimState(state, day5).nextStreak).toBe(1);
    const claim5 = claimDaily(state, day5);
    expect(claim5.streak).toBe(1);
  });

  test('streak caps at seven days', () => {
    const state = fresh();
    state.daily.lastClaimDate = '2026-03-10';
    state.daily.streak = 7;
    const day = new Date(2026, 2, 11, 12, 0, 0).getTime();
    const before = dailyClaimState(state, day);
    expect(before.nextStreak).toBe(7);
    expect(before.rewardSec).toBe(DAILY_REWARD_SECONDS * 7);
    const claim = claimDaily(state, day);
    expect(claim.ok).toBe(true);
    expect(claim.streak).toBe(7);
    expect(dailyClaimState(state, day).rewardSec).toBe(0);
  });
});

describe('travellers and event boosts', () => {
  test('first traveller appears after 60s and expires after 3 minutes', () => {
    const s = fresh();
    accrue(s, T0 + EVENT_FIRST_DELAY_MS - 1);
    expect(s.activeEvent).toBeNull();
    accrue(s, T0 + EVENT_FIRST_DELAY_MS);
    expect(s.activeEvent).not.toBeNull();
    expect(s.nextEventAt).toBeGreaterThanOrEqual(T0 + EVENT_INTERVAL_MS);
    const expiresAt = s.activeEvent!.expiresAt;
    expect(expiresAt).toBe(T0 + EVENT_FIRST_DELAY_MS + EVENT_EXPIRE_MS);
    accrue(s, expiresAt);
    expect(s.activeEvent).toBeNull();
  });

  test('answering a traveller applies gold and buff and consumes the event', () => {
    const s = fresh();
    // Exclude the one event without a free reward choice so the assertion is deterministic.
    s.lastEventDefId = 'hop-blight';
    accrue(s, T0 + EVENT_FIRST_DELAY_MS);
    const active = s.activeEvent!;
    const eventDef = getSnapshot(s, T0 + EVENT_FIRST_DELAY_MS).event!;
    expect(eventDef.id).toBe(active.defId);
    const simpleChoice = eventDef.choices.find((c) => c.id !== 'feast' && c.reward > 0 && c.cost === 0)!;
    s.gold = 1_000;
    const beforeGold = s.gold;
    const beforeRun = s.runLifetimeGold;
    const beforeTotal = s.totalLifetimeGold;
    const result = chooseEvent(s, eventDef.id, simpleChoice.id, T0 + EVENT_FIRST_DELAY_MS);
    expect(result.ok).toBe(true);
    expect(s.activeEvent).toBeNull();
    expect(s.gold).toBeGreaterThan(beforeGold);
    expect(s.runLifetimeGold).toBeGreaterThan(beforeRun);
    expect(s.totalLifetimeGold).toBeGreaterThan(beforeTotal);
    expect(s.totals.eventsAnswered).toBe(1);
    expect(s.nextEventAt).toBeGreaterThanOrEqual(T0 + EVENT_FIRST_DELAY_MS + 180_000);
  });

  test('an unaffordable event choice is refused', () => {
    const s = fresh();
    accrue(s, T0 + EVENT_FIRST_DELAY_MS);
    const ev = getSnapshot(s, T0 + EVENT_FIRST_DELAY_MS).event!;
    const costly = ev.choices.find((c) => c.cost > 0)!;
    s.gold = costly.cost - 1;
    const result = chooseEvent(s, ev.id, costly.id, T0 + EVENT_FIRST_DELAY_MS);
    expect(result.ok).toBe(false);
    expect(result.error).toContain('Not enough crowns');
    expect(s.activeEvent).not.toBeNull();
  });
});

describe('passing the crown and Legend Ledger', () => {
  test('ballads scale with run crowns and Royal Renown', () => {
    const s = fresh();
    s.runLifetimeGold = PRESTIGE_BASE;
    expect(computeBalladsEarned(s)).toBe(1);
    s.runLifetimeGold = PRESTIGE_BASE * 8;
    const baseEight = Math.floor(Math.pow(8, PRESTIGE_EXPONENT));
    expect(baseEight).toBeGreaterThan(2);
    expect(computeBalladsEarned(s)).toBe(baseEight);
    s.perks.royalRenown = 2;
    expect(getRenownMultiplier(s)).toBeCloseTo(1.2);
    expect(computeBalladsEarned(s)).toBe(Math.floor(Math.pow(8, PRESTIGE_EXPONENT) * 1.2));
  });

  test('career gate needs the base stake and 10% of banked career crowns', () => {
    const s = fresh();
    s.totalLifetimeGold = 2_000_000;
    s.runLifetimeGold = 0;
    expect(neededRunGoldForAscend(s)).toBe(500_000);
    s.totalLifetimeGold = 10_000_000;
    s.runLifetimeGold = 0;
    expect(neededRunGoldForAscend(s)).toBe(1_000_000);
    s.runLifetimeGold = 500_000;
    expect(getSnapshot(s, T0).prestige.balladsEarned).toBe(1);
    expect(getSnapshot(s, T0).prestige.canAscend).toBe(false);
    s.runLifetimeGold = 1_000_000;
    expect(getSnapshot(s, T0).prestige.canAscend).toBe(true);
    expect(getSnapshot(s, T0).prestige.balladsEarned).toBe(1);
  });

  test('ascend resets upgrades and keeps career, ballads and perks', () => {
    const s = fresh();
    s.runLifetimeGold = PRESTIGE_BASE;
    s.totalLifetimeGold = PRESTIGE_BASE;
    s.gold = 123;
    s.facilities.taproom = 5;
    s.facilities.tables = 2;
    s.staff.tapster = 3;
    s.menu.mead = 1;
    s.fame.sign = 2;
    s.taverns.keep = true;
    s.activeTavern = 'keep';
    const r = ascend(s, T0);
    expect(r.ok).toBe(true);
    expect(r.earned).toBe(1);
    expect(s.ascensions).toBe(1);
    expect(s.ballads).toBe(1);
    expect(s.balladsTotalEarned).toBe(1);
    expect(s.gold).toBe(0);
    expect(s.runLifetimeGold).toBe(0);
    expect(s.totalLifetimeGold).toBe(PRESTIGE_BASE);
    expect(s.facilities.taproom).toBe(1);
    expect(s.facilities.tables).toBe(0);
    expect(s.staff.tapster).toBe(0);
    expect(s.menu.mead).toBe(0);
    expect(s.menu.ale).toBe(1);
    expect(s.fame.sign).toBe(0);
    expect(s.taverns.keep).toBe(true);
    expect(s.activeTavern).toBe('keep');
    expect(tavernMultiplier(s)).toBeCloseTo(1.08);
    expect(s.kegCharges).toBe(BASE_MAX_CHARGES);

    expect(buyPerk(s, 'eternalTaproom', T0).ok).toBe(true);
    expect(s.perks.eternalTaproom).toBe(1);
    expect(s.ballads).toBe(0);
    expect(getBalladMultiplier(s)).toBeCloseTo(1 + Math.sqrt(1) + 0.12);
    s.runLifetimeGold = PRESTIGE_BASE * 2;
    s.totalLifetimeGold += PRESTIGE_BASE * 2;
    expect(ascend(s, T0).ok).toBe(true);
    expect(s.ascensions).toBe(2);
    expect(s.perks.eternalTaproom).toBe(1);
    expect(s.ballads).toBeGreaterThan(0);
    expect(s.perks).toEqual({ ...s.perks });
  });

  test('ascend refuses without a ballad or before the run stake', () => {
    const s = fresh();
    s.runLifetimeGold = 499_999;
    expect(ascend(s, T0).ok).toBe(false);
    expect(s.ascensions).toBe(0);
    s.runLifetimeGold = PRESTIGE_BASE;
    expect(computeBalladsEarned(s)).toBe(1);
    expect(ascend(s, T0).ok).toBe(true);
  });

  test('perks open after the first passing and obey costs and caps', () => {
    const s = fresh();
    expect(buyPerk(s, 'eternalTaproom', T0).ok).toBe(false);
    s.ascensions = 1;
    s.ballads = 3;
    s.balladsTotalEarned = 1;
    expect(buyPerk(s, 'eternalTaproom', T0).ok).toBe(true);
    expect(s.perks.eternalTaproom).toBe(1);
    expect(s.ballads).toBe(2);
    expect(buyPerk(s, 'eternalTaproom', T0).ok).toBe(true);
    expect(s.ballads).toBe(0);
    expect(buyPerk(s, 'eternalTaproom', T0).ok).toBe(false);

    s.ballads = 1_000;
    expect(buyPerk(s, 'overflowingCasks', T0).ok).toBe(true);
    expect(getMaxCharges(s)).toBe(BASE_MAX_CHARGES + 1);
    s.perks.overflowingCasks = 6;
    expect(getMaxCharges(s)).toBe(BASE_MAX_CHARGES + 6);
    expect(buyPerk(s, 'overflowingCasks', T0).ok).toBe(false);

    s.perks.longGoldenHour = 5;
    expect(getGoldenHourDurationSeconds(s)).toBe(45 + 50);
    s.perks.longGoldenHour = 10;
    expect(getGoldenHourDurationSeconds(s)).toBe(45 + 100);
    expect(buyPerk(s, 'longGoldenHour', T0).ok).toBe(false);

    s.perks.legendaryCellar = 3;
    expect(getMenuPerkMultiplier(s)).toBeCloseTo(1.18);
    s.perks.legendaryCellar = 20;
    expect(getMenuPerkMultiplier(s)).toBeCloseTo(2.2);
    expect(buyPerk(s, 'legendaryCellar', T0).ok).toBe(false);

    s.perks.goldenLegacy = 8;
    expect(getGoldenHourMultiplier(s)).toBeCloseTo(4);
    expect(buyPerk(s, 'goldenLegacy', T0).ok).toBe(false);
    s.goldenHourUntil = T0 + 60_000;
    expect(computeIncome(s, T0).goldenHourMult).toBeCloseTo(4);

    s.perks.patronMemory = 8;
    expect(getOfflineCapSeconds(s)).toBe(24 * 3600 + 8 * 12 * 3600);
    expect(buyPerk(s, 'patronMemory', T0).ok).toBe(false);

    s.perks.eternalTaproom = 25;
    s.balladsTotalEarned = 4;
    expect(getBalladMultiplier(s)).toBeCloseTo(1 + Math.sqrt(4) * (1 + 0.12 * 25));
    expect(buyPerk(s, 'eternalTaproom', T0).ok).toBe(false);
    expect(PERKS.length).toBe(7);
  });

  test('the expanded saga has late rooms, staff, recipes, renown and absurd ranks', () => {
    expect(FACILITIES.length).toBe(23);
    expect(FACILITIES[22]?.id).toBe('eternalhall');
    expect(FACILITIES[22]?.unlockAt).toBe(1e18);
    expect(STAFF.length).toBe(12);
    expect(MENU.length).toBe(19);
    expect(FAME.length).toBe(13);
    expect(RANKS.length).toBe(25);
    expect(RANKS[RANKS.length - 1]?.threshold).toBe(1e21);
    expect(rankInfo(fresh()).title).toBe('Humble Alekeeper');
  });

  test('absurd crown totals format with readable denomination names', () => {
    expect(formatGold(1e12)).toBe('1.00T');
    expect(formatGold(1e15)).toBe('1.00 quadrillion');
    expect(formatGold(1e18)).toBe('1.00 quintillion');
    expect(formatGold(1e20)).toBe('100 quintillion');
    expect(formatGold(1e21)).toBe('1.00 sextillion');
    expect(formatGold(1e24)).toBe('1.00 septillion');
    expect(formatGold(1e48)).toBe('1.00 quindecillion');
    expect(formatGold(1e51)).toBe('1.00 sexdecillion');
    expect(formatGold(1e63)).toBe('1.00 vigintillion');
    expect(formatGold(1.5e63)).toBe('1.50 vigintillion');
    expect(formatGold(1e67)).toBe('1.00e+67');
  });

  test('rank progression reaches the final title', () => {
    const s = fresh();
    expect(rankInfo(s).final).toBe(false);
    s.totalLifetimeGold = 100_000_000_000;
    expect(rankInfo(s).final).toBe(false);
    expect(rankInfo(s).title).toBe('Crown of Ages');
    s.totalLifetimeGold = 1e20;
    expect(rankInfo(s).title).toBe('Steward of All Creation');
    s.totalLifetimeGold = 2e20;
    expect(rankInfo(s).title).toBe('Sovereign of Every Age');
    s.totalLifetimeGold = 5e20;
    expect(rankInfo(s).title).toBe('Overlord of All Realms');
    s.totalLifetimeGold = 1e21;
    const r = rankInfo(s);
    expect(r.final).toBe(true);
    expect(r.title).toBe('Greatest Tavernkeeper in All Existence');
    expect(r.progress).toBe(1);
    expect(getStatusView(s, T0)).toHaveProperty('summary');
  });
});
