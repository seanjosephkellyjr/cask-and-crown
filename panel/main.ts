// Cask & Crown panel: pixel tavern scene, live idle HUD, upgrade cards and Work Status actions.
import { connectHost } from '@openchamber/sdk';
import { applyHostReady } from '@openchamber/sdk/ui';
import { formatDuration, formatGold, formatPercent, formatRate } from '../shared/format.ts';
import type { GameSnapshot } from '../shared/engine.ts';

type TabId = 'facilities' | 'staff' | 'menu' | 'fame' | 'taverns' | 'perks' | 'ascend';
type UpgradeKind = 'facility' | 'staff' | 'menu' | 'fame';
interface ApiResult { status: number; data: unknown }

const host = connectHost();
const rootElement = document.querySelector<HTMLElement>('#app');
if (!rootElement) throw new Error('Cask & Crown panel root is missing.');
const root: HTMLElement = rootElement;

let mounted = false;
let snapshot: GameSnapshot | null = null;
let activeTab: TabId = 'facilities';
let busy = false;
let pollTimer: number | null = null;
let flashTimer: number | null = null;
let flashPersistentServiceError = false;
let dismissedWelcomeAt: number | null = null;

function esc(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function formatMult(mult: number): string {
  const rounded = Number(mult.toFixed(2));
  return `×${rounded}`;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

function isSnapshot(value: unknown): value is GameSnapshot {
  const r = asRecord(value);
  return Boolean(
    r &&
    typeof r.gold === 'number' &&
    typeof r.incomePerSec === 'number' &&
    Array.isArray(r.facilities) &&
    Array.isArray(r.staff) &&
    Array.isArray(r.menu) &&
    Array.isArray(r.fame) &&
    Array.isArray(r.perks) &&
    Array.isArray(r.taverns) &&
    typeof r.game === 'object' &&
    typeof r.rank === 'object' &&
    typeof r.keg === 'object' &&
    typeof r.daily === 'object' &&
    typeof r.prestige === 'object',
  );
}

function decodeBody(body: unknown): unknown {
  if (typeof body !== 'string') return body;
  try {
    return JSON.parse(body);
  } catch {
    return null;
  }
}

function extractMessage(data: unknown, fallback: string): string {
  const r = asRecord(data);
  if (r) {
    for (const key of ['message', 'error'] as const) {
      const value = r[key];
      if (typeof value === 'string' && value.length > 0) return value;
    }
  }
  return fallback;
}

function requestErrorMessage(error: unknown): string {
  const code = typeof (error as { code?: unknown })?.code === 'string' ? (error as { code: string }).code : '';
  if (code === 'NO_SERVICE') {
    return 'Cask & Crown needs its local tavern service allowed. Open Settings → Extensions, allow the service, then reopen this panel.';
  }
  if (code === 'NOT_GRANTED') {
    return 'The tavern service permission was declined. Allow it in Settings → Extensions, then reopen this panel.';
  }
  if (code === 'HOST_UNAVAILABLE' || code === 'HOST_TIMEOUT') {
    return 'The tavern ledger is waking up — retrying…';
  }
  return code
    ? `The tavern ledger could not be reached (${code}). Check Settings → Extensions and try again.`
    : 'The tavern ledger could not be reached. Check Settings → Extensions and try again.';
}

async function request(method: 'GET' | 'POST', path: string, body?: unknown): Promise<ApiResult> {
  try {
    const answer = await host.serviceRequest({
      method,
      path,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: answer.status, data: decodeBody(answer.body) };
  } catch (error) {
    return { status: 0, data: { error: requestErrorMessage(error) } };
  }
}

function byId<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Cask & Crown element ${id} is missing.`);
  return element as T;
}

function showFlash(message: string, isError: boolean, autoHideMs?: number): void {
  const flash = byId<HTMLElement>('flash');
  flash.textContent = message;
  flash.classList.remove('hidden');
  flash.classList.toggle('error', isError);
  flashPersistentServiceError = false;
  if (flashTimer !== null) window.clearTimeout(flashTimer);
  if (autoHideMs && autoHideMs > 0) {
    flashTimer = window.setTimeout(() => hideFlash(), autoHideMs);
  } else {
    flashTimer = null;
    if (isError) flashPersistentServiceError = true;
  }
}

function hideFlash(): void {
  const flash = byId<HTMLElement>('flash');
  flash.classList.add('hidden');
  flash.textContent = '';
  flash.classList.remove('error');
  if (flashTimer !== null) window.clearTimeout(flashTimer);
  flashTimer = null;
}

const SKELETON = `
<div class="titlebar pixel-frame">
  <img class="logo" src="./assets/logo.png" alt="Cask &amp; Crown crest">
  <div class="titlebar-copy">
    <h1>Cask &amp; Crown</h1>
    <div class="titlebar-sub">The Cask &amp; Crown Tavern</div>
  </div>
  <div class="titlebar-chip" id="rank-chip">Humble Alekeeper</div>
</div>
<div class="hud">
  <div class="hud-cell pixel-card">
    <span class="hud-label">Crowns</span>
    <span class="hud-value gold" id="gold-value">—</span>
    <span class="hud-sub" id="gold-sub">Tavern purse</span>
  </div>
  <div class="hud-cell pixel-card">
    <span class="hud-label">Pouring</span>
    <span class="hud-value rate" id="rate-value">—</span>
    <span class="hud-sub" id="rate-sub">per second</span>
  </div>
  <div class="hud-cell pixel-card career">
    <span class="hud-label">Rank</span>
    <span class="hud-value" id="rank-value">—</span>
    <span class="hud-sub" id="rank-sub">Career ledger</span>
    <div class="progress-track"><div class="progress-fill" id="rank-fill"></div></div>
  </div>
</div>
<div class="buffs" id="buffs"></div>
<div class="scene-shell pixel-frame">
  <div class="scene-stage" id="scene-stage">
    <img class="scene-bg" id="scene-bg" src="./assets/tavern-a.png" alt="Pixel-art view of the Storybook Gabled Cottage tavern at dusk">
    <div class="scene-glow"></div>
    <div class="sp sp-wisp-a"></div>
    <div class="sp sp-wisp-b"></div>
    <div class="sp sp-patron-a"></div>
    <div class="sp sp-patron-b"></div>
    <div class="sp sp-patron-c"></div>
    <div class="sp sp-bartender"></div>
    <div class="sp sp-steam"></div>
    <div class="sp sp-crown"></div>
    <div class="sp sp-spark"></div>
    <div class="sp sp-seated-a"></div>
    <div class="sp sp-seated-b"></div>
    <div class="scene-caption"><strong id="scene-title">Storybook Gabled Cottage</strong><span id="scene-status">Evening trade</span></div>
  </div>
</div>
<div class="quick">
  <div class="tap-card pixel-card">
    <div class="tap-top">
      <img class="pixel-icon" src="./assets/icons/tap.png" alt="Tankard">
      <div class="tap-copy">
        <div class="tap-title">Tap a fresh cask</div>
        <div class="tap-sub">Each pour pays 15 seconds of tavern trade.</div>
      </div>
    </div>
    <button class="tap-btn" id="tap-btn" data-action="tap">
      <span id="tap-label">Tap a round</span>
      <span class="tap-reward" id="tap-reward"></span>
    </button>
    <div class="keg-row">
      <span>Kegs</span><span class="pips" id="charge-pips"></span>
      <span class="buzz-wrap"><span class="buzz-label">Buzz</span><span class="pips" id="buzz-pips"></span></span>
      <span id="keg-timer"></span>
    </div>
    <div class="golden-note hidden" id="golden-note"></div>
  </div>
  <div class="card-strip">
    <div id="daily-slot"></div>
    <div id="event-slot"></div>
    <div id="welcome-slot"></div>
  </div>
  <div class="flash hidden" id="flash"></div>
</div>
<div class="tabbar" id="tabbar">
  <button class="tab-btn active" data-action="tab" data-tab="facilities">Rooms</button>
  <button class="tab-btn" data-action="tab" data-tab="staff">Staff</button>
  <button class="tab-btn" data-action="tab" data-tab="menu">Menu</button>
  <button class="tab-btn" data-action="tab" data-tab="fame">Fame</button>
  <button class="tab-btn" data-action="tab" data-tab="taverns">Taverns</button>
  <button class="tab-btn" data-action="tab" data-tab="perks">Perks</button>
  <button class="tab-btn" data-action="tab" data-tab="ascend">Crown</button>
</div>
<div class="tab-head hidden" id="tab-head"></div>
<div class="cards" id="tab-panel"><div class="loading">Opening the tavern ledger…</div></div>
<details class="ledger">
  <summary>Tavern ledger</summary>
  <div class="ledger-body" id="ledger-body"></div>
</details>
<div class="footer-note"><span>Idle trade continues while you work.</span><span>Cask &amp; Crown 1.3.1</span></div>
<div id="modal" class="hidden"></div>
`;

function renderDaily(s: GameSnapshot): void {
  const slot = byId<HTMLElement>('daily-slot');
  const icon = '<img class="pixel-icon" src="./assets/icons/daily.png" alt="First pour">';
  if (s.daily.claimable) {
    slot.innerHTML = `
      <div class="daily-card pixel-card">
        ${icon}
        <div class="daily-copy">
          <div class="daily-title">First Pour of the Day</div>
          <div class="daily-sub">Streak ${s.daily.nextStreak} · pours ${formatDuration(s.daily.rewardSec)} of trade · +${formatGold(s.daily.rewardPreview)} crowns</div>
        </div>
        <button class="daily-btn" data-action="daily">Claim pour</button>
      </div>`;
    return;
  }
  const buttonLabel = s.daily.claimedToday ? 'Claimed today' : 'Come back tomorrow';
  const note = s.daily.claimedToday ? ' · return tomorrow for the next pour' : '';
  slot.innerHTML = `
    <div class="daily-card pixel-card">
      ${icon}
      <div class="daily-copy">
        <div class="daily-title">First Pour claimed</div>
        <div class="daily-sub">Streak ${s.daily.streak}${note}</div>
      </div>
      <button class="daily-btn" disabled>${esc(buttonLabel)}</button>
    </div>`;
}

function renderEvent(s: GameSnapshot): void {
  const slot = byId<HTMLElement>('event-slot');
  const event = s.event;
  if (!event) {
    slot.innerHTML = '';
    return;
  }
  const choices = event.choices.map((choice) => {
    const parts: string[] = [];
    if (choice.cost > 0) parts.push(`Spend ${formatGold(choice.cost)} crowns`);
    if (choice.reward > 0) parts.push(`Gain +${formatGold(choice.reward)} crowns`);
    if (choice.loss > 0) parts.push(`Risk −${formatGold(choice.loss)} crowns`);
    if (choice.buffMult !== null && choice.buffSec > 0) {
      parts.push(`Boost ${formatMult(choice.buffMult)} for ${formatDuration(choice.buffSec)}`);
    }
    const buttonLabel = choice.canAfford ? 'Choose' : 'Not enough crowns';
    return `
      <div class="event-choice">
        <div class="event-choice-head">
          <span class="event-choice-label">${esc(choice.label)}</span>
          <button class="event-choice-btn" data-action="event" data-event-id="${esc(event.id)}" data-choice-id="${esc(choice.id)}" ${choice.canAfford ? '' : 'disabled'}>${esc(buttonLabel)}</button>
        </div>
        <div class="event-choice-hint">${esc(choice.hint)}</div>
        <div class="event-choice-cost">${esc(parts.join(' · '))}</div>
      </div>`;
  }).join('');
  slot.innerHTML = `
    <div class="event-card pixel-card">
      <div class="event-head">
        <img class="pixel-icon" src="./assets/icons/event.png" alt="Traveller">
        <div class="event-title">${esc(event.title)}</div>
        <span class="event-timer">${formatDuration(event.remainingSec)}</span>
      </div>
      <div class="event-flavor">${esc(event.flavor)}</div>
      <div class="event-choices">${choices}</div>
    </div>`;
}

function renderWelcome(s: GameSnapshot): void {
  const slot = byId<HTMLElement>('welcome-slot');
  const welcome = s.lastWelcome;
  if (!welcome || dismissedWelcomeAt === welcome.at) {
    slot.innerHTML = '';
    return;
  }
  const capped = welcome.capped
    ? `<div class="welcome-capped">Welcome capped at ${formatDuration(s.offlineCapSec)} — Patron Memory extends the wait.</div>`
    : '';
  slot.innerHTML = `
    <div class="welcome-card pixel-card">
      <img class="pixel-icon" src="./assets/icons/rank.png" alt="Welcome back">
      <div class="welcome-copy">
        <strong>Welcome back, keeper.</strong> Patrons poured ${formatDuration(welcome.secondsAway)} while you were away: +${formatGold(welcome.earned)} crowns.${capped}
      </div>
      <button class="dismiss-btn" data-action="dismiss-welcome">Hide</button>
    </div>`;
}

function spawnTapParticles(reward: number): void {
  const stage = byId<HTMLElement>('scene-stage');
  const doorCenters: Record<string, number> = { cottage: 46, keep: 45, treehouse: 45, mill: 38, observatory: 43 };
  const base = doorCenters[stage.dataset.tavern ?? 'cottage'] ?? 44;
  const coin = document.createElement('div');
  coin.className = 'coin-pop';
  coin.style.left = `${base + Math.random() * 10}%`;
  coin.style.bottom = `${6 + Math.random() * 8}%`;
  stage.appendChild(coin);
  const text = document.createElement('div');
  text.className = 'reward-pop';
  text.textContent = `+${formatGold(reward)}`;
  text.style.left = `${base + Math.random() * 8}%`;
  text.style.bottom = `${20 + Math.random() * 8}%`;
  stage.appendChild(text);
  window.setTimeout(() => coin.remove(), 800);
  window.setTimeout(() => text.remove(), 950);
}

function renderBuffs(s: GameSnapshot): void {
  const container = byId<HTMLElement>('buffs');
  const chips: string[] = [];
  if (s.keg.goldenHourActive) {
    chips.push(`<span class="buff-chip golden">Golden Hour ${formatMult(s.incomeBreakdown.goldenHourMult)} · ${formatDuration(s.keg.goldenHourRemainingSec)} left</span>`);
  }
  if (s.activeBuff) {
    chips.push(`<span class="buff-chip">${esc(s.activeBuff.label)} ${formatMult(s.activeBuff.mult)} · ${formatDuration(s.activeBuff.remainingSec)} left</span>`);
  }
  container.innerHTML = chips.join('');
}

function renderTap(s: GameSnapshot): void {
  const tapButton = byId<HTMLButtonElement>('tap-btn');
  tapButton.disabled = s.keg.charges <= 0;
  byId<HTMLElement>('tap-label').textContent = s.keg.charges > 0 ? 'Tap a round' : 'No casks ready';
  byId<HTMLElement>('tap-reward').textContent = s.keg.charges > 0 ? `+${formatGold(s.keg.tapReward)} crowns` : '';
  const chargePips = Array.from({ length: s.keg.maxCharges }, (_, index) =>
    `<span class="pip${index < s.keg.charges ? ' on' : ''}"></span>`).join('');
  byId<HTMLElement>('charge-pips').innerHTML = chargePips;
  const buzzPips = Array.from({ length: s.keg.buzzThreshold }, (_, index) =>
    `<span class="pip${index < s.keg.buzz ? ' buzz-on' : ''}"></span>`).join('');
  byId<HTMLElement>('buzz-pips').innerHTML = buzzPips;
  byId<HTMLElement>('keg-timer').textContent = s.keg.charges >= s.keg.maxCharges
    ? 'Cellar full'
    : `Next cask ${formatDuration(s.keg.nextChargeSec)}`;
  const goldenNote = byId<HTMLElement>('golden-note');
  if (s.keg.goldenHourActive) {
    goldenNote.textContent = `Golden Hour ${formatMult(s.incomeBreakdown.goldenHourMult)} · ${formatDuration(s.keg.goldenHourRemainingSec)} left`;
    goldenNote.classList.remove('hidden');
  } else {
    goldenNote.classList.add('hidden');
    goldenNote.textContent = '';
  }
}

function renderHud(s: GameSnapshot): void {
  byId<HTMLElement>('rank-chip').textContent = s.rank.title;
  byId<HTMLElement>('gold-value').textContent = formatGold(s.gold);
  byId<HTMLElement>('gold-sub').textContent = s.keg.goldenHourActive ? `Golden Hour ${formatMult(s.incomeBreakdown.goldenHourMult)} active` : 'Tavern purse';
  byId<HTMLElement>('rate-value').textContent = `+${formatRate(s.incomePerSec)}/s`;
  byId<HTMLElement>('rate-sub').textContent = s.activeBuff ? `${s.activeBuff.label} ${formatMult(s.activeBuff.mult)}` : 'per second';
  const rankValue = byId<HTMLElement>('rank-value');
  rankValue.textContent = s.rank.title;
  rankValue.title = s.rank.final
    ? 'Greatest Tavernkeeper in All Existence — the saga is complete.'
    : `Next rank: ${s.rank.nextTitle ?? '—'} at ${formatGold(s.rank.nextThreshold ?? 0)} career crowns`;
  byId<HTMLElement>('rank-sub').textContent = s.rank.final
    ? `Career ${formatGold(s.totalLifetimeGold)} · greatest`
    : `Career ${formatGold(s.totalLifetimeGold)} → ${formatGold(s.rank.nextThreshold ?? 0)}`;
  const fill = byId<HTMLElement>('rank-fill');
  fill.style.width = `${Math.round(Math.max(0, Math.min(1, s.rank.progress)) * 100)}%`;
  const stage = byId<HTMLElement>('scene-stage');
  const activeTavern = s.taverns.find((tavern) => tavern.active) ?? s.taverns[0];
  if (activeTavern) {
    const sceneImg = byId<HTMLImageElement>('scene-bg');
    const src = `./assets/${activeTavern.scene}.png`;
    if (sceneImg.getAttribute('src') !== src) sceneImg.setAttribute('src', src);
    sceneImg.alt = `Pixel-art view of ${activeTavern.name} at dusk`;
    byId<HTMLElement>('scene-title').textContent = activeTavern.name;
    stage.dataset.tavern = activeTavern.id;
  }
  stage.classList.toggle('scene-golden', s.keg.goldenHourActive);
  let sceneStatus = 'Evening trade';
  if (s.keg.goldenHourActive) sceneStatus = `Golden Hour · ${formatMult(s.incomeBreakdown.goldenHourMult)} pours`;
  else if (s.event) sceneStatus = 'A traveller waits at the door';
  else if (s.activeBuff) sceneStatus = `${s.activeBuff.label} ${formatMult(s.activeBuff.mult)}`;
  byId<HTMLElement>('scene-status').textContent = sceneStatus;
}

function ledgerRow(label: string, value: string): string {
  return `<div class="ledger-row"><span>${esc(label)}</span><span>${esc(value)}</span></div>`;
}

function renderLedger(s: GameSnapshot): void {
  const b = s.incomeBreakdown;
  const rows: string[] = [
    ledgerRow('Crowns on hand', formatGold(s.gold)),
    ledgerRow('Pouring now', `+${formatRate(s.incomePerSec)}/s`),
    ledgerRow('Room output', formatGold(b.facilityOutput)),
    ledgerRow('Staff multiplier', formatMult(b.staffMult)),
    ledgerRow('Menu multiplier', formatMult(b.menuMult)),
    ledgerRow('Renown multiplier', formatMult(b.fameMult)),
    ledgerRow('Ballad multiplier', formatMult(b.balladMult)),
    ledgerRow('Tavern multiplier', formatMult(b.tavernMult)),
    ledgerRow('Active tavern', s.game.activeTavernName),
    ledgerRow('Venues owned', `${s.taverns.filter((tavern) => tavern.owned).length} of ${s.taverns.length}`),
    ledgerRow('Golden Hour', b.goldenHourMult > 1 ? formatMult(b.goldenHourMult) : '—'),
    ledgerRow('Festival boost', b.buffMult > 1 ? formatMult(b.buffMult) : '—'),
    ledgerRow('Career crowns', formatGold(s.totalLifetimeGold)),
    ledgerRow('Run crowns', formatGold(s.runLifetimeGold)),
    ledgerRow('Crowns passed', `${s.ascensions}`),
    ledgerRow('Ballads', `${s.ballads} banked · ${s.balladsTotalEarned} earned`),
    ledgerRow('Offline welcome cap', formatDuration(s.offlineCapSec)),
    ledgerRow('Daily streak', `${s.daily.streak}`),
    ledgerRow('Lifetime activity', `${s.totals.taps} taps · ${s.totals.goldenHours} golden hours · ${s.totals.dailyClaims} daily pours · ${s.totals.eventsAnswered} travellers answered`),
  ];
  if (s.lastWelcome) {
    rows.push(ledgerRow('Last welcome', `${formatDuration(s.lastWelcome.secondsAway)} away · +${formatGold(s.lastWelcome.earned)} crowns${s.lastWelcome.capped ? ' (capped)' : ''}`));
  }
  byId<HTMLElement>('ledger-body').innerHTML = rows.join('') + `
    <div class="ledger-actions">
      <button class="ghost-btn danger" data-action="reset-open">Reset saga</button>
    </div>`;
}

function cardIcon(icon: string, alt: string): string {
  return `<img class="pixel-icon" src="./assets/icons/${esc(icon)}.png" alt="${esc(alt)}">`;
}

function facilitiesCards(s: GameSnapshot): string {
  return s.facilities.map((facility) => {
    const locked = !facility.unlocked;
    const built = facility.level > 0;
    const badge = locked
      ? '<span class="up-badge locked">Locked</span>'
      : `<span class="up-badge${built ? ' owned' : ''}">${built ? `Level ${facility.level}` : 'Not built'}</span>`;
    const levelLine = locked ? 'Awaiting career renown' : built ? `Built at level ${facility.level}` : 'Ready to build';
    const effect = locked
      ? `Unlocks at ${formatGold(facility.unlockAt)} career crowns.`
      : `Each level adds ${formatGold(facility.outputPerLevel)} to room output.`;
    let footer = `<span class="up-cost">${formatGold(facility.unlockAt)} career crowns to unlock</span>`;
    if (!locked && facility.nextCost !== null) {
      footer = `<span class="up-cost${facility.canBuy ? ' ready' : ''}">${formatGold(facility.nextCost)} crowns</span>
        <button class="buy-btn" data-action="buy" data-kind="facility" data-id="${esc(facility.id)}" ${facility.canBuy ? '' : 'disabled'}>${facility.level === 0 ? 'Build' : 'Upgrade'}</button>`;
    }
    return `
      <div class="up-card pixel-card${locked ? ' locked' : ''}">
        <div class="up-top">
          ${cardIcon(facility.icon, facility.name)}
          <div class="up-copy">
            <div class="up-name">${esc(facility.name)} ${badge}</div>
            <div class="up-level">${esc(levelLine)}</div>
          </div>
        </div>
        <p class="up-blurb">${esc(facility.blurb)}</p>
        <div class="up-effect${locked ? ' locked-note' : ''}">${esc(effect)}</div>
        <div class="up-footer">${footer}</div>
      </div>`;
  }).join('');
}

function staffCards(s: GameSnapshot): string {
  return s.staff.map((role) => {
    const locked = !role.unlocked;
    const hired = role.level > 0;
    const badge = locked
      ? '<span class="up-badge locked">Locked</span>'
      : `<span class="up-badge${hired ? ' owned' : ''}">${hired ? `${role.level} hired` : 'None'}</span>`;
    const levelLine = locked ? 'Awaiting career renown' : hired ? `${role.level} on the payroll` : 'Hiring open';
    const effect = locked
      ? `Unlocks at ${formatGold(role.unlockAt)} career crowns.`
      : `Each hire adds ${formatPercent(role.effect)} to staff speed.`;
    let footer = `<span class="up-cost">${formatGold(role.unlockAt)} career crowns to unlock</span>`;
    if (!locked && role.nextCost !== null) {
      footer = `<span class="up-cost${role.canBuy ? ' ready' : ''}">${formatGold(role.nextCost)} crowns</span>
        <button class="buy-btn" data-action="buy" data-kind="staff" data-id="${esc(role.id)}" ${role.canBuy ? '' : 'disabled'}>${hired ? 'Hire more' : 'Hire'}</button>`;
    }
    return `
      <div class="up-card pixel-card${locked ? ' locked' : ''}">
        <div class="up-top">
          ${cardIcon(role.icon, role.name)}
          <div class="up-copy">
            <div class="up-name">${esc(role.name)} ${badge}</div>
            <div class="up-level">${esc(levelLine)}</div>
          </div>
        </div>
        <p class="up-blurb">${esc(role.blurb)}</p>
        <div class="up-effect${locked ? ' locked-note' : ''}">${esc(effect)}</div>
        <div class="up-footer">${footer}</div>
      </div>`;
  }).join('');
}

function menuCards(s: GameSnapshot): string {
  return s.menu.map((recipe) => {
    const served = recipe.unlocked;
    const available = s.totalLifetimeGold >= recipe.unlockAt;
    const locked = !served && !available;
    const badge = served
      ? '<span class="up-badge owned">On menu</span>'
      : locked ? '<span class="up-badge locked">Locked</span>' : '<span class="up-badge">Ready</span>';
    const levelLine = served ? 'Served to every patron' : locked ? 'Awaiting career renown' : 'Ready for the menu';
    const effect = served || available
      ? `Adds ${formatMult(recipe.mult)} to menu value.`
      : `Unlocks at ${formatGold(recipe.unlockAt)} career crowns.`;
    let footer = `<span class="up-cost">${formatGold(recipe.unlockAt)} career crowns to unlock</span>`;
    if (served) {
      footer = `<span class="up-cost">On the menu · ${formatMult(recipe.mult)}</span>`;
    } else if (available) {
      footer = `<span class="up-cost${recipe.canBuy ? ' ready' : ''}">${formatGold(recipe.cost)} crowns</span>
        <button class="buy-btn" data-action="buy" data-kind="menu" data-id="${esc(recipe.id)}" ${recipe.canBuy ? '' : 'disabled'}>Add to menu</button>`;
    }
    return `
      <div class="up-card pixel-card${locked ? ' locked' : ''}${served ? ' maxed' : ''}">
        <div class="up-top">
          ${cardIcon(recipe.icon, recipe.name)}
          <div class="up-copy">
            <div class="up-name">${esc(recipe.name)} ${badge}</div>
            <div class="up-level">${esc(levelLine)}</div>
          </div>
        </div>
        <p class="up-blurb">${esc(recipe.blurb)}</p>
        <div class="up-effect${locked ? ' locked-note' : ''}">${esc(effect)}</div>
        <div class="up-footer">${footer}</div>
      </div>`;
  }).join('');
}

function fameCards(s: GameSnapshot): string {
  return s.fame.map((channel) => {
    const locked = !channel.unlocked;
    const built = channel.level > 0;
    const badge = locked
      ? '<span class="up-badge locked">Locked</span>'
      : `<span class="up-badge${built ? ' owned' : ''}">${built ? `Level ${channel.level}` : 'Unbuilt'}</span>`;
    const levelLine = locked ? 'Awaiting career renown' : built ? `Renown at level ${channel.level}` : 'Ready to establish';
    const effect = locked
      ? `Unlocks at ${formatGold(channel.unlockAt)} career crowns.`
      : `Each level adds ${formatPercent(channel.effect)} to renown.`;
    let footer = `<span class="up-cost">${formatGold(channel.unlockAt)} career crowns to unlock</span>`;
    if (!locked && channel.nextCost !== null) {
      footer = `<span class="up-cost${channel.canBuy ? ' ready' : ''}">${formatGold(channel.nextCost)} crowns</span>
        <button class="buy-btn" data-action="buy" data-kind="fame" data-id="${esc(channel.id)}" ${channel.canBuy ? '' : 'disabled'}>${channel.level === 0 ? 'Establish' : 'Upgrade'}</button>`;
    }
    return `
      <div class="up-card pixel-card${locked ? ' locked' : ''}">
        <div class="up-top">
          ${cardIcon(channel.icon, channel.name)}
          <div class="up-copy">
            <div class="up-name">${esc(channel.name)} ${badge}</div>
            <div class="up-level">${esc(levelLine)}</div>
          </div>
        </div>
        <p class="up-blurb">${esc(channel.blurb)}</p>
        <div class="up-effect${locked ? ' locked-note' : ''}">${esc(effect)}</div>
        <div class="up-footer">${footer}</div>
      </div>`;
  }).join('');
}

function tavernsCards(s: GameSnapshot): string {
  return s.taverns.map((tavern) => {
    const locked = !tavern.unlocked && !tavern.owned;
    const badge = tavern.owned
      ? (tavern.active ? '<span class="up-badge owned active-badge">On display</span>' : '<span class="up-badge owned">Owned</span>')
      : locked ? '<span class="up-badge locked">Locked</span>' : '<span class="up-badge">Ready</span>';
    const bonusText = tavern.bonus > 0
      ? `Adds ${formatPercent(tavern.bonus)} to every pour`
      : 'The beginner tavern — every saga starts here';
    const effect = tavern.owned
      ? (tavern.bonus > 0
        ? `${bonusText}${tavern.active ? ' · now showing in the scene' : ' · bonus applies even while visiting another tavern'}.`
        : `${bonusText}.`)
      : locked ? `Unlocks at ${formatGold(tavern.unlockAt)} career crowns.`
      : `Buying adds ${formatPercent(tavern.bonus)} to every pour permanently.`;
    let footer = '';
    if (tavern.owned) {
      const bonusLabel = tavern.bonus > 0 ? `${formatPercent(tavern.bonus)} bonus` : 'Beginner tavern';
      footer = tavern.active
        ? `<span class="up-cost ready">${bonusLabel}</span><button class="buy-btn" disabled>Current tavern</button>`
        : `<span class="up-cost">${bonusLabel}</span><button class="buy-btn visit-btn" data-action="tavern-select" data-id="${esc(tavern.id)}">Visit tavern</button>`;
    } else if (locked) {
      footer = `<span class="up-cost">${formatGold(tavern.unlockAt)} career crowns to unlock</span>`;
    } else {
      footer = `<span class="up-cost${tavern.canBuy ? ' ready' : ''}">${formatGold(tavern.cost)} crowns${tavern.canBuy ? '' : ' · not enough crowns'}</span>
        <button class="buy-btn" data-action="tavern-buy" data-id="${esc(tavern.id)}" ${tavern.canBuy ? '' : 'disabled'}>Buy tavern</button>`;
    }
    return `
      <div class="tavern-card pixel-card${locked ? ' locked' : ''}${tavern.active ? ' active-tavern' : ''}${tavern.owned ? ' owned' : ''}">
        <div class="tavern-head">
          <span class="tavern-name">${esc(tavern.name)}</span>
          ${badge}
        </div>
        <img class="tavern-img" src="./assets/${esc(tavern.scene)}.png" alt="${esc(tavern.name)} pixel-art tavern scene">
        <p class="tavern-blurb">${esc(tavern.blurb)}</p>
        <div class="tavern-effect${locked ? ' locked-note' : ''}">${esc(effect)}</div>
        <div class="tavern-footer">${footer}</div>
      </div>`;
  }).join('');
}

function perkEffect(perkId: string, effect: number, s: GameSnapshot): string {
  switch (perkId) {
    case 'eternalTaproom':
      return `Each level adds ${formatPercent(effect)} more to the ballad bonus.`;
    case 'patronMemory':
      return `Offline welcome cap +${Math.round(effect)}h per level (now ${formatDuration(s.offlineCapSec)}).`;
    case 'overflowingCasks':
      return `+${Math.round(effect)} keg charge per level (now ${s.keg.maxCharges} maximum).`;
    case 'longGoldenHour':
      return `Golden Hour lasts +${Math.round(effect)}s per level (now ${s.keg.goldenHourDurationSec}s).`;
    case 'royalRenown':
      return `+${formatPercent(effect)} ballads earned per level.`;
    case 'legendaryCellar':
      return `Menu multiplier +${formatPercent(effect)} per level.`;
    case 'goldenLegacy':
      return `Golden Hour pays ${formatPercent(effect)} more per level (now ${formatMult(s.keg.goldenHourMult)}).`;
    default:
      return `Each level adds ${formatPercent(effect)}.`;
  }
}

function perksCards(s: GameSnapshot): string {
  return s.perks.map((perk) => {
    const locked = !perk.unlocked;
    const maxed = perk.level >= perk.maxLevel;
    const badge = locked
      ? '<span class="up-badge locked">Locked</span>'
      : maxed ? '<span class="up-badge maxed">Maxed</span>'
        : `<span class="up-badge${perk.level > 0 ? ' owned' : ''}">Level ${perk.level}/${perk.maxLevel}</span>`;
    const levelLine = locked ? 'Pass the crown to open the Legend Ledger'
      : maxed ? 'Mastered for all your future runs' : `Level ${perk.level} of ${perk.maxLevel}`;
    const effect = locked ? `Unlocks after your first crown passing.` : perkEffect(perk.id, perk.effect, s);
    let footer = '<span class="up-cost">Pass the crown once to open</span>';
    if (!locked && !maxed && perk.nextCost !== null) {
      footer = `<span class="up-cost${perk.canBuy ? ' ready' : ''}">${perk.nextCost} ballads</span>
        <button class="buy-btn" data-action="perk" data-id="${esc(perk.id)}" ${perk.canBuy ? '' : 'disabled'}>Learn</button>`;
    } else if (!locked && maxed) {
      footer = '<span class="up-cost">Mastered</span>';
    }
    return `
      <div class="up-card pixel-card${locked ? ' locked' : ''}${maxed ? ' maxed' : ''}">
        <div class="up-top">
          ${cardIcon(perk.icon, perk.name)}
          <div class="up-copy">
            <div class="up-name">${esc(perk.name)} ${badge}</div>
            <div class="up-level">${esc(levelLine)}</div>
          </div>
        </div>
        <p class="up-blurb">${esc(perk.blurb)}</p>
        <div class="up-effect${locked ? ' locked-note' : ''}">${esc(effect)}</div>
        <div class="up-footer">${footer}</div>
      </div>`;
  }).join('');
}

function prestigeRow(label: string, value: string, ready = false): string {
  return `<div class="prestige-row${ready ? ' ready' : ''}"><span>${esc(label)}</span><span>${esc(value)}</span></div>`;
}

function ascendCard(s: GameSnapshot): string {
  const p = s.prestige;
  const ready = p.canAscend;
  const rows = [
    prestigeRow('Run crowns earned', formatGold(s.runLifetimeGold)),
    prestigeRow('Run stake needed', formatGold(p.neededRunGold), s.runLifetimeGold >= p.neededRunGold),
    prestigeRow('Ballads ready', `${p.balladsEarned}`, p.balladsEarned >= 1),
    prestigeRow('First ballad at', formatGold(p.balladThreshold)),
    prestigeRow('Career crowns', formatGold(s.totalLifetimeGold)),
    prestigeRow('Ballads banked', `${s.ballads}`),
    prestigeRow('Renown bonus', formatMult(p.renownMult)),
    prestigeRow('Crowns passed', `${s.ascensions}`),
  ];
  if (s.rank.final) {
    rows.push(prestigeRow('Saga status', 'Greatest Tavernkeeper in All Existence', true));
  }
  const notes = ready
    ? 'Each new run must add at least 10% of your career crowns. Ballads add a passive bonus to every pour and unlock Legend Ledger perks.'
    : `Earn ${formatGold(p.neededRunGold)} run crowns${p.balladsEarned < 1 ? ` (the first ballad arrives at ${formatGold(p.balladThreshold)} run crowns)` : ''} before passing the crown.`;
  return `
    <div class="prestige-card pixel-card">
      <div class="prestige-head">
        ${cardIcon('prestige', 'Crown')}
        <div class="prestige-title">Pass the Crown</div>
      </div>
      <p class="prestige-copy">When the crown passes, your rooms, staff, menu and fame begin anew. Career rank, banked ballads, Legend Ledger perks and the tavern venues you own stay with you.</p>
      ${rows.join('')}
      <button class="prestige-btn" data-action="ascend-open" ${ready ? '' : 'disabled'}>${ready ? `Pass the Crown · +${p.balladsEarned} ballads` : 'Not ready to pass the crown'}</button>
      <div class="prestige-notes">${esc(notes)}</div>
    </div>`;
}

function renderTabContent(s: GameSnapshot): void {
  const head = byId<HTMLElement>('tab-head');
  const panel = byId<HTMLElement>('tab-panel');
  head.classList.remove('hidden');
  panel.classList.toggle('taverns-grid', activeTab === 'taverns');
  const b = s.incomeBreakdown;
  let headHtml = '';
  let cardsHtml = '';
  if (activeTab === 'facilities') {
    headHtml = `<span>Taproom &amp; halls</span><strong>${formatGold(b.facilityOutput)} room output · ${formatGold(s.incomePerSec)}/s</strong>`;
    cardsHtml = facilitiesCards(s);
  } else if (activeTab === 'staff') {
    headHtml = `<span>Staff behind the bar</span><strong>Staff ${formatMult(b.staffMult)}</strong>`;
    cardsHtml = staffCards(s);
  } else if (activeTab === 'menu') {
    headHtml = `<span>Menu &amp; recipes</span><strong>Menu ${formatMult(b.menuMult)}</strong>`;
    cardsHtml = menuCards(s);
  } else if (activeTab === 'fame') {
    headHtml = `<span>Renown &amp; reputation</span><strong>Renown ${formatMult(b.fameMult)}</strong>`;
    cardsHtml = fameCards(s);
  } else if (activeTab === 'taverns') {
    const owned = s.taverns.filter((tavern) => tavern.owned).length;
    headHtml = `<span>Venues &amp; scenes · ${owned}/${s.taverns.length} owned · ${esc(s.game.activeTavernName)}</span><strong>Tavern ${formatMult(b.tavernMult)}</strong>`;
    cardsHtml = tavernsCards(s);
  } else if (activeTab === 'perks') {
    const unlocked = s.ascensions > 0 || s.balladsTotalEarned > 0;
    headHtml = `<span>Legend Ledger · ${s.ballads} ballads</span><strong>${unlocked ? `Ballad ${formatMult(b.balladMult)}` : 'Pass the crown to open'}</strong>`;
    cardsHtml = perksCards(s);
  } else {
    headHtml = `<span>Passing the crown</span><strong>${s.ascensions} passed · ${s.ballads} ballads</strong>`;
    cardsHtml = ascendCard(s);
  }
  head.innerHTML = headHtml;
  panel.innerHTML = cardsHtml;
}

function renderTabs(): void {
  document.querySelectorAll<HTMLButtonElement>('.tab-btn').forEach((button) => {
    button.classList.toggle('active', button.dataset.tab === activeTab);
  });
}

function renderSnapshot(): void {
  const s = snapshot;
  if (!s) return;
  renderHud(s);
  renderBuffs(s);
  renderTap(s);
  renderDaily(s);
  renderEvent(s);
  renderWelcome(s);
  renderTabs();
  renderTabContent(s);
  renderLedger(s);
}

function applySnapshot(value: unknown): boolean {
  if (!isSnapshot(value)) return false;
  snapshot = value;
  renderSnapshot();
  return true;
}

async function mutate(path: string, body: unknown, fallbackError: string): Promise<Record<string, unknown> | null> {
  if (busy) return null;
  busy = true;
  const result = await request('POST', path, body);
  busy = false;
  const data = asRecord(result.data);
  if (data) applySnapshot(data.snapshot);
  if (result.status === 200 && data) return data;
  const message = extractMessage(result.data, fallbackError);
  showFlash(message, true, result.status === 0 ? undefined : 5000);
  return null;
}

function showModal(innerHtml: string): void {
  const modal = byId<HTMLElement>('modal');
  modal.innerHTML = `<div class="modal-backdrop"><div class="modal-card">${innerHtml}</div></div>`;
  modal.classList.remove('hidden');
}

function hideModal(): void {
  const modal = byId<HTMLElement>('modal');
  modal.classList.add('hidden');
  modal.innerHTML = '';
}

function openAscendModal(): void {
  const s = snapshot;
  if (!s || !s.prestige.canAscend) return;
  const p = s.prestige;
  showModal(`
    <div class="modal-title">Pass the Crown?</div>
    <p class="modal-body">The crown passes and earns <strong>${p.balladsEarned} ballads</strong>. Rooms, staff, menu and renown reset to the humble taproom. Career rank ${formatGold(s.totalLifetimeGold)} crowns, ${s.ballads} banked ballads, Legend Ledger perks and your tavern venues remain.</p>
    <div class="modal-actions">
      <button class="modal-btn cancel" data-action="modal-cancel">Not yet</button>
      <button class="modal-btn confirm" data-action="ascend-confirm">Pass the Crown</button>
    </div>`);
}

function openResetModal(): void {
  showModal(`
    <div class="modal-title">Reset the whole saga?</div>
    <p class="modal-body">This clears every crown, career rank, ballad, perk, tavern venue, daily streak and room. The tavern returns to the Storybook Gabled Cottage in a brand-new saga. This cannot be undone.</p>
    <div class="modal-actions">
      <button class="modal-btn cancel" data-action="modal-cancel">Keep my tavern</button>
      <button class="modal-btn confirm danger" data-action="reset-confirm">Reset everything</button>
    </div>`);
}

async function handleTap(): Promise<void> {
  const data = await mutate('/tap', {}, 'No casks are ready for a pour.');
  if (!data) return;
  const reward = typeof data.reward === 'number' ? data.reward : null;
  if (reward !== null) spawnTapParticles(reward);
  if (data.triggeredGoldenHour === true) {
    showFlash(`Golden Hour begins — every pour is doubled for ${formatDuration(snapshot?.keg.goldenHourRemainingSec ?? 0)}.`, false, 3500);
  } else if (typeof data.goldenHourExtendedSec === 'number' && data.goldenHourExtendedSec > 0) {
    showFlash(`Golden Hour extended by ${formatDuration(data.goldenHourExtendedSec)}.`, false, 3000);
  }
}

async function handleDaily(): Promise<void> {
  const data = await mutate('/claim-daily', {}, 'Could not claim the first pour.');
  if (!data) return;
  const reward = typeof data.reward === 'number' ? data.reward : 0;
  const streak = typeof data.streak === 'number' ? data.streak : snapshot?.daily.streak ?? 0;
  showFlash(`First pour claimed: +${formatGold(reward)} crowns${streak > 0 ? ` · streak ${streak}` : ''}.`, false, 3500);
}

async function handleEvent(eventId: string, choiceId: string): Promise<void> {
  const data = await mutate('/event', { eventId, choiceId }, 'That traveller could not be served.');
  if (!data) return;
  const parts: string[] = [];
  if (typeof data.goldDelta === 'number' && data.goldDelta !== 0) {
    parts.push(`${data.goldDelta > 0 ? '+' : '−'}${formatGold(Math.abs(data.goldDelta))} crowns`);
  }
  if (typeof data.buffMult === 'number' && typeof data.buffSec === 'number' && data.buffSec > 0) {
    parts.push(`${formatMult(data.buffMult)} for ${formatDuration(data.buffSec)}`);
  }
  showFlash(parts.length > 0 ? `Hospitality answered — ${parts.join(' · ')}.` : 'Hospitality answered.', false, 3500);
}

async function handleBuy(kind: UpgradeKind, id: string): Promise<void> {
  await mutate('/buy', { kind, id }, 'That upgrade could not be bought.');
}

async function handlePerk(id: string): Promise<void> {
  await mutate('/perk', { id }, 'That perk could not be learned.');
}

async function handleTavernBuy(id: string): Promise<void> {
  const data = await mutate('/tavern/buy', { id }, 'That tavern could not be bought.');
  if (!data) return;
  const tavern = snapshot?.taverns.find((entry) => entry.id === id);
  showFlash(`${tavern?.name ?? 'Tavern'} is yours — now on display.`, false, 3500);
}

async function handleTavernSelect(id: string): Promise<void> {
  const data = await mutate('/tavern/select', { id }, 'That tavern could not be visited.');
  if (!data) return;
  const tavern = snapshot?.taverns.find((entry) => entry.id === id);
  showFlash(`Now visiting ${tavern?.name ?? 'that tavern'}.`, false, 3000);
}

async function handleAscendConfirm(): Promise<void> {
  const data = await mutate('/ascend', {}, 'The crown could not be passed.');
  hideModal();
  if (!data) return;
  const earned = typeof data.earned === 'number' ? data.earned : 0;
  const passed = typeof data.ascensions === 'number' ? data.ascensions : snapshot?.ascensions ?? 0;
  showFlash(`The crown passes! +${earned} ballads · ${passed} crown${passed === 1 ? '' : 's'} passed.`, false, 4000);
}

async function handleResetConfirm(): Promise<void> {
  const data = await mutate('/reset', { confirm: 'reset' }, 'The saga could not be reset.');
  hideModal();
  if (data) showFlash('A fresh saga begins at the Storybook Gabled Cottage.', false, 3500);
}

function isTabId(value: unknown): value is TabId {
  return value === 'facilities' || value === 'staff' || value === 'menu' || value === 'fame' || value === 'taverns' || value === 'perks' || value === 'ascend';
}

function isUpgradeKind(value: unknown): value is UpgradeKind {
  return value === 'facility' || value === 'staff' || value === 'menu' || value === 'fame';
}

function handleClick(event: Event): void {
  const target = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-action]');
  if (!target) return;
  const action = target.dataset.action;
  if (!action) return;
  if (action === 'tab') {
    const tab = target.dataset.tab;
    if (isTabId(tab)) {
      activeTab = tab;
      renderTabs();
      if (snapshot) renderTabContent(snapshot);
    }
    return;
  }
  if (action === 'modal-cancel') {
    hideModal();
    return;
  }
  if (action === 'dismiss-welcome') {
    dismissedWelcomeAt = snapshot?.lastWelcome?.at ?? null;
    if (snapshot) renderWelcome(snapshot);
    return;
  }
  if (busy) return;
  if (action === 'tap') {
    void handleTap();
  } else if (action === 'daily') {
    void handleDaily();
  } else if (action === 'event') {
    const eventId = target.dataset.eventId ?? '';
    const choiceId = target.dataset.choiceId ?? '';
    if (eventId && choiceId) void handleEvent(eventId, choiceId);
  } else if (action === 'buy') {
    const kind = target.dataset.kind;
    const id = target.dataset.id ?? '';
    if (isUpgradeKind(kind) && id) void handleBuy(kind, id);
  } else if (action === 'perk') {
    const id = target.dataset.id ?? '';
    if (id) void handlePerk(id);
  } else if (action === 'tavern-buy') {
    const id = target.dataset.id ?? '';
    if (id) void handleTavernBuy(id);
  } else if (action === 'tavern-select') {
    const id = target.dataset.id ?? '';
    if (id) void handleTavernSelect(id);
  } else if (action === 'ascend-open') {
    openAscendModal();
  } else if (action === 'reset-open') {
    openResetModal();
  } else if (action === 'ascend-confirm') {
    void handleAscendConfirm();
  } else if (action === 'reset-confirm') {
    void handleResetConfirm();
  }
}

async function refresh(silent: boolean): Promise<void> {
  const result = await request('GET', '/state');
  if (result.status === 200 && isSnapshot(result.data)) {
    snapshot = result.data;
    renderSnapshot();
    if (flashPersistentServiceError) {
      flashPersistentServiceError = false;
      hideFlash();
    }
    return;
  }
  const message = extractMessage(result.data, 'The tavern ledger could not be read yet.');
  const persistent = result.status === 0 || !snapshot;
  showFlash(message, true, persistent ? undefined : 5000);
  if (persistent) flashPersistentServiceError = true;
  if (!silent && !snapshot) {
    byId<HTMLElement>('tab-panel').innerHTML = '<div class="loading">The tavern ledger is waking up…</div>';
  }
}

function clearPoll(): void {
  if (pollTimer !== null) {
    window.clearTimeout(pollTimer);
    pollTimer = null;
  }
}

function nextPollDelay(): number {
  if (flashPersistentServiceError) return 5000;
  return snapshot ? 1000 : 1500;
}

function schedulePoll(delay?: number): void {
  clearPoll();
  if (document.hidden) return;
  const wait = delay ?? nextPollDelay();
  pollTimer = window.setTimeout(() => {
    pollTimer = null;
    void refresh(true).finally(() => schedulePoll());
  }, wait);
}

function mount(): void {
  root.innerHTML = SKELETON;
  root.addEventListener('click', handleClick);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearPoll();
    } else {
      void refresh(true).finally(() => schedulePoll());
    }
  });
  void refresh(false).finally(() => schedulePoll());
}

host.onReady((context) => {
  applyHostReady(context, document.documentElement);
  if (mounted) return;
  mounted = true;
  mount();
});






