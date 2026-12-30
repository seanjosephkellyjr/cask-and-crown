// Balance simulator for Cask & Crown. Models an idle keeper who buys upgrades
// by payback time, buys menu recipes when worthwhile, and passes the crown
// at the chosen ballad threshold while spending ballads on income perks.
import {
  accrue, ascend, baseIncome, buyPerk, buyTavern, buyUpgrade, computeBalladsEarned, computeIncome,
  createInitialState, FACILITIES, FAME, MENU, PERKS, STAFF, TAVERNS, tavernMultiplier, getSnapshot, nextCost, rankInfo, RANKS,
  tap, type GameState,
} from '../shared/engine.ts';

function fmtSec(s: number): string {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60);
  return `${h}h${m}m${sec}s`;
}

function fmtNum(n: number): string {
  return n >= 1e12 ? `${(n / 1e12).toFixed(2)}T` : n >= 1e9 ? `${(n / 1e9).toFixed(2)}B` : n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : n.toFixed(0);
}

interface Milestone { title: string; atSec: number; career: number; income: number }
interface Unlock { kind: string; name: string; atSec: number; threshold: number }

interface BotOptions {
  runHours: number;
  prestigeAtBallads: number;
  activeTap?: boolean;
  stepMs?: number;
  upgradePaybackSec?: number;
  menuPaybackSec?: number;
  tavernPaybackSec?: number;
}

function greedyBot(opts: BotOptions) {
  const stepMs = opts.stepMs ?? 2000;
  const upgradePaybackSec = opts.upgradePaybackSec ?? 1800;
  const menuPaybackSec = opts.menuPaybackSec ?? 7200;
  const tavernPaybackSec = opts.tavernPaybackSec ?? 259200;
  const activeTap = opts.activeTap ?? false;
  const priority = activeTap
    ? ['royalRenown', 'legendaryCellar', 'eternalTaproom', 'goldenLegacy', 'longGoldenHour', 'overflowingCasks']
    : ['royalRenown', 'legendaryCellar', 'eternalTaproom'];
  const nowStart = Date.UTC(2026, 0, 1);
  const state: GameState = createInitialState(nowStart);
  let t = nowStart;
  let elapsedMs = 0;
  const limitMs = opts.runHours * 3600 * 1000;
  let prestiges = 0;
  let firstPrestigeAt: number | null = null;
  let finalAt: number | null = null;
  const milestones: Milestone[] = [];
  const unlocks: Unlock[] = [];
  let lastRank = -1;
  const unlockedKeys = new Set<string>();

  const recordUnlocks = (sec: number) => {
    const check = (kind: string, defs: Array<{ id: string; name: string; unlockAt: number }>) => {
      for (const def of defs) {
        const key = `${kind}:${def.id}`;
        if (unlockedKeys.has(key) || state.totalLifetimeGold < def.unlockAt) continue;
        unlockedKeys.add(key);
        unlocks.push({ kind, name: def.name, atSec: sec, threshold: def.unlockAt });
      }
    };
    check('facility', FACILITIES);
    check('staff', STAFF);
    check('menu', MENU);
    check('fame', FAME);
    check('tavern', TAVERNS.filter((t) => t.id !== 'cottage'));
  };

  while (elapsedMs < limitMs) {
    t += stepMs;
    accrue(state, t);
    state.activeEvent = null;
    state.nextEventAt = Infinity;
    elapsedMs += stepMs;
    const sec = elapsedMs / 1000;

    const rank = rankInfo(state);
    if (rank.index !== lastRank) {
      lastRank = rank.index;
      const incomeNow = computeIncome(state, t);
      milestones.push({ title: rank.title, atSec: sec, career: state.totalLifetimeGold, income: incomeNow.total });
      if (rank.final && finalAt === null) finalAt = sec;
    }
    recordUnlocks(sec);

    if (activeTap && state.kegCharges > 0) tap(state, t);

    // Buy menu recipes when affordable and their payback is within the horizon.
    const incomeNow = computeIncome(state, t);
    const baseNow = baseIncome(state);
    for (const def of MENU) {
      if ((state.menu[def.id] ?? 0) > 0) continue;
      if (state.totalLifetimeGold < def.unlockAt || state.gold < def.cost) continue;
      const inc = baseNow * (def.mult - 1);
      const payback = def.cost / Math.max(0.0001, inc);
      if (payback <= menuPaybackSec) {
        buyUpgrade(state, 'menu', def.id, t);
      }
    }

    // Buy the upgrades with the best payback while they are affordable.
    const bd = computeIncome(state, t);
    const base = baseIncome(state);
    const candidates: Array<{ kind: 'facility' | 'staff' | 'fame'; id: string; cost: number; payback: number }> = [];
    const facilityScale = bd.facilityOutput > 0 ? base / bd.facilityOutput : base;
    for (const def of FACILITIES) {
      if (state.totalLifetimeGold < def.unlockAt) continue;
      const lvl = state.facilities[def.id] ?? 0;
      const cost = nextCost(def.baseCost, def.growth, lvl);
      if (state.gold < cost) continue;
      const inc = def.baseOutput * facilityScale;
      candidates.push({ kind: 'facility', id: def.id, cost, payback: cost / Math.max(0.0001, inc) });
    }
    const staffScale = bd.staffMult > 0 ? base / bd.staffMult : base;
    for (const def of STAFF) {
      if (state.totalLifetimeGold < def.unlockAt) continue;
      const lvl = state.staff[def.id] ?? 0;
      const cost = nextCost(def.baseCost, def.growth, lvl);
      if (state.gold < cost) continue;
      const inc = def.effect * staffScale;
      candidates.push({ kind: 'staff', id: def.id, cost, payback: cost / Math.max(0.0001, inc) });
    }
    const fameScale = bd.fameMult > 0 ? base / bd.fameMult : base;
    for (const def of FAME) {
      if (state.totalLifetimeGold < def.unlockAt) continue;
      const lvl = state.fame[def.id] ?? 0;
      const cost = nextCost(def.baseCost, def.growth, lvl);
      if (state.gold < cost) continue;
      const inc = def.effect * fameScale;
      candidates.push({ kind: 'fame', id: def.id, cost, payback: cost / Math.max(0.0001, inc) });
    }
    candidates.sort((a, b) => a.payback - b.payback || a.cost - b.cost);
    for (const c of candidates) {
      if (c.payback > upgradePaybackSec) break;
      if (state.gold < c.cost) continue;
      const r = buyUpgrade(state, c.kind, c.id, t);
      if (!r.ok) break;
    }

    // Buy permanent venue licenses when affordable and worthwhile over the horizon.
    for (const def of TAVERNS) {
      if (def.id === 'cottage' || state.taverns[def.id]) continue;
      if (state.totalLifetimeGold < def.unlockAt || state.gold < def.cost) continue;
      const tm = tavernMultiplier(state);
      const baseT = baseIncome(state);
      const inc = def.bonus * (baseT / Math.max(0.0001, tm));
      const payback = def.cost / Math.max(0.0001, inc);
      if (payback <= tavernPaybackSec) {
        buyTavern(state, def.id, t);
      }
    }

    // Pass the crown once enough ballads are ready, then spend ballads on income perks.
    const earned = computeBalladsEarned(state);
    if (earned >= opts.prestigeAtBallads) {
      const r = ascend(state, t);
      if (r.ok) {
        if (firstPrestigeAt === null) firstPrestigeAt = sec;
        prestiges++;
        let bought = true;
        while (bought) {
          bought = false;
          for (const id of priority) {
            const def = PERKS.find((p) => p.id === id);
            if (!def) continue;
            const lvl = state.perks[id] ?? 0;
            if (lvl >= def.maxLevel) continue;
            const cost = nextCost(def.baseCost, def.growth, lvl);
            if (state.ballads >= cost && buyPerk(state, id, t).ok) {
              bought = true;
              break;
            }
          }
        }
      }
    }
  }

  const snap = getSnapshot(state, t);
  return { state, snap, prestiges, firstPrestigeAt, finalAt, milestones, unlocks };
}

function summarize(label: string, opts: BotOptions): void {
  const r = greedyBot(opts);
  const snap = r.snap;
  console.log(`\n--- ${label} ---`);
  console.log(`prestiges ${r.prestiges} | firstPrestige ${r.firstPrestigeAt === null ? 'none' : fmtSec(r.firstPrestigeAt)} | final ${r.finalAt === null ? 'not reached' : fmtSec(r.finalAt)}`);
  console.log(`rank ${snap.rank.title} | income ${fmtNum(snap.incomePerSec)}/s | career ${fmtNum(snap.totalLifetimeGold)} | ballads ${snap.ballads}/${snap.balladsTotalEarned}`);
  console.log(`breakdown rooms ${fmtNum(snap.incomeBreakdown.facilityOutput)} | staff ${snap.incomeBreakdown.staffMult.toFixed(1)}x | menu ${snap.incomeBreakdown.menuMult.toFixed(1)}x | fame ${snap.incomeBreakdown.fameMult.toFixed(1)}x | ballad ${snap.incomeBreakdown.balladMult.toFixed(1)}x | tavern ${snap.incomeBreakdown.tavernMult.toFixed(2)}x`);
  console.log(`unlocks ${r.unlocks.length}/${FACILITIES.length + STAFF.length + MENU.length + FAME.length + TAVERNS.length - 1}`);
  console.log(`taverns owned ${snap.taverns.filter((t) => t.owned).map((t) => `${t.name}${t.active ? ' (active)' : ''}`).join(', ')}`);
  console.log(`tavern unlocks ${r.unlocks.filter((u) => u.kind === 'tavern').map((u) => `${u.name} ${fmtSec(u.atSec)}`).join(' | ')}`);
  const topFacilities = snap.facilities.filter((f) => f.level > 0).sort((a, b) => b.level * b.outputPerLevel - a.level * a.outputPerLevel).slice(0, 5)
    .map((f) => `${f.name} L${f.level} (${fmtNum(f.level * f.outputPerLevel)})`).join(', ');
  console.log(`top rooms ${topFacilities}`);
  const topStaff = snap.staff.filter((x) => x.level > 0).sort((a, b) => b.level * b.effect - a.level * a.effect).slice(0, 4)
    .map((x) => `${x.name} L${x.level}`).join(', ');
  console.log(`top staff ${topStaff}`);
  const topFame = snap.fame.filter((x) => x.level > 0).sort((a, b) => b.level * b.effect - a.level * a.effect).slice(0, 4)
    .map((x) => `${x.name} L${x.level}`).join(', ');
  console.log(`top fame ${topFame}`);
  console.log(`perks ${snap.perks.filter((p) => p.level > 0).map((p) => `${p.id} ${p.level}/${p.maxLevel}`).join(', ') || 'none'}`);
  console.log(`rank milestones ${r.milestones.map((m) => `${m.title} ${fmtSec(m.atSec)}`).join(' | ')}`);
  console.log(`last unlocks ${r.unlocks.slice(-4).map((u) => `${u.name} ${fmtSec(u.atSec)}`).join(' | ')}`);
}

const scenarios: Array<[string, BotOptions]> = [
  ['idle, no prestige, 24h', { runHours: 24, prestigeAtBallads: 999999, stepMs: 2000 }],
  ['idle, prestige >=1 ballad, 24h', { runHours: 24, prestigeAtBallads: 1, stepMs: 2000 }],
  ['idle, prestige >=3 ballads, 24h', { runHours: 24, prestigeAtBallads: 3, stepMs: 2000 }],
  ['idle, prestige >=5 ballads, 24h', { runHours: 24, prestigeAtBallads: 5, stepMs: 2000 }],
  ['idle, prestige >=10 ballads, 24h', { runHours: 24, prestigeAtBallads: 10, stepMs: 2000 }],
  ['idle, prestige >=1 ballad, 72h', { runHours: 72, prestigeAtBallads: 1, stepMs: 5000 }],
  ['idle, prestige >=1 ballad, 168h', { runHours: 168, prestigeAtBallads: 1, stepMs: 5000 }],
  ['active taps, prestige >=1 ballad, 72h', { runHours: 72, prestigeAtBallads: 1, activeTap: true, stepMs: 5000 }],
];
for (const [label, opts] of scenarios) summarize(label, opts);
