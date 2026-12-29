import { accrue, ascend, buyUpgrade, buyPerk, computeIncome, computeBalladsEarned, createInitialState, FACILITIES, FAME, MENU, PERKS, STAFF, nextCost, rankInfo, RANKS, getSnapshot } from '../shared/engine.ts';

function fmtSec(s: number): string {
  return `${Math.floor(s / 3600)}h${Math.floor((s % 3600) / 60)}m`;
}

function greedyBot(runHours = 3, prestigeAtBallads = 1, activeTap = false) {
  const nowStart = Date.UTC(2026, 0, 1);
  let state = createInitialState(nowStart);
  let t = nowStart;
  let totalHours = 0;
  let prestiges = 0;
  let finalAt: number | null = null;
  let firstPrestigeAt: number | null = null;
  const log: string[] = [];
  const stepMs = 2000;
  while (totalHours < runHours * 3600 * 1000) {
    t += stepMs;
    accrue(state, t);
    state.activeEvent = null;
    state.nextEventAt = Infinity;
    totalHours += stepMs;
    if (state.totalLifetimeGold >= RANKS[RANKS.length - 1]!.threshold && finalAt === null) finalAt = totalHours / 1000;

    const income = computeIncome(state, t).total;

    // Buy menus first if affordable (multiplicative).
    for (const def of MENU) {
      if ((state.menu[def.id] ?? 0) === 0 && state.totalLifetimeGold >= def.unlockAt && state.gold >= def.cost) {
        buyUpgrade(state, 'menu', def.id, t);
      }
    }

    // Evaluate best upgrade by payback time; buy the cheapest good one repeatedly.
    const candidates: Array<{ kind: 'facility' | 'staff' | 'fame'; id: string; cost: number; payback: number }> = [];
    const base = income;
    for (const def of FACILITIES) {
      if (state.totalLifetimeGold < def.unlockAt) continue;
      const lvl = state.facilities[def.id] ?? 0;
      const cost = nextCost(def.baseCost, def.growth, lvl);
      if (state.gold < cost) continue;
      // approximate incremental output at current multipliers excluding temp (use current income)
      const newOutput = def.baseOutput * (lvl + 1) - def.baseOutput * lvl;
      const inc = newOutput * (base / Math.max(1, income)); // rough; temp cancels; actual recompute below
      const payback = cost / Math.max(0.0001, inc);
      candidates.push({ kind: 'facility', id: def.id, cost, payback });
    }
    for (const def of STAFF) {
      if (state.totalLifetimeGold < def.unlockAt) continue;
      const lvl = state.staff[def.id] ?? 0;
      const cost = nextCost(def.baseCost, def.growth, lvl);
      if (state.gold < cost) continue;
      const curStaff = state.staff;
      state.staff[def.id] = lvl + 1;
      const newIncome = computeIncome(state, t).total;
      state.staff[def.id] = lvl;
      const inc = newIncome - income;
      candidates.push({ kind: 'staff', id: def.id, cost, payback: cost / Math.max(0.0001, inc) });
    }
    for (const def of FAME) {
      if (state.totalLifetimeGold < def.unlockAt) continue;
      const lvl = state.fame[def.id] ?? 0;
      const cost = nextCost(def.baseCost, def.growth, lvl);
      if (state.gold < cost) continue;
      state.fame[def.id] = lvl + 1;
      const newIncome = computeIncome(state, t).total;
      state.fame[def.id] = lvl;
      const inc = newIncome - income;
      candidates.push({ kind: 'fame', id: def.id, cost, payback: cost / Math.max(0.0001, inc) });
    }
    candidates.sort((a, b) => a.payback - b.payback || a.cost - b.cost);
    for (const c of candidates) {
      if (c.payback > 300) break;
      const r = buyUpgrade(state, c.kind, c.id, t);
      if (!r.ok) break;
    }

    // Active tap at full charges (optional).
    if (activeTap && state.kegCharges >= getSnapshot(state, t).keg.maxCharges) {
      // import tap lazily? skip here; not used
    }

    // Prestige when enough ballads, spend ballads on cheap perks greedily.
    const earned = computeBalladsEarned(state);
    if (earned >= prestigeAtBallads) {
      if (firstPrestigeAt === null) firstPrestigeAt = totalHours / 1000;
      const r = ascend(state, t);
      if (r.ok) {
        prestiges++;
        // Buy perks cheapest by cost (eternal, memory, casks, golden, renown, cellar) in rough order.
        for (const def of PERKS) {
          const lvl = state.perks[def.id] ?? 0;
          if (lvl >= def.maxLevel) continue;
          const cost = nextCost(def.baseCost, def.growth, lvl);
          if (state.ballads >= cost) {
            buyPerk(state, def.id, t);
            break;
          }
        }
        if (prestiges % 5 === 0) {
          const snap = getSnapshot(state, t);
          log.push(`P${prestiges} @ ${fmtSec(totalHours / 1000)}: ballads=${snap.ballads}/${snap.balladsTotalEarned}, income=${snap.incomePerSec.toFixed(1)}/s, rank=${snap.rank.title}, career=${snap.totalLifetimeGold}`);
        }
      }
    }
  }
  const snap = getSnapshot(state, t);
  return { state, snap, totalHours, prestiges, firstPrestigeAt, finalAt, log };
}

const scenarios: Array<[string, number, number]> = [
  ['no prestige, 24h', 24, 999999],
  ['prestige >=1 ballad, 24h', 24, 1],
  ['prestige >=3 ballads, 24h', 24, 3],
  ['prestige >=5 ballads, 24h', 24, 5],
  ['prestige >=10 ballads, 24h', 24, 10],
];
for (const [label, hours, threshold] of scenarios) {
  const r = greedyBot(hours, threshold);
  console.log(`--- ${label} ---`);
  console.log('prestiges', r.prestiges, 'firstPrestigeAt', fmtSec(r.firstPrestigeAt ?? 0), 'finalAt', r.finalAt === null ? 'not reached' : fmtSec(r.finalAt), 'rank', r.snap.rank.title, 'income', r.snap.incomePerSec.toFixed(2), 'career', r.snap.totalLifetimeGold.toFixed(0));
  console.log(r.log.slice(-5));
}
