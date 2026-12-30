# Cask & Crown

A persistent pixel-art medieval tavernkeeper idle saga for OpenChamber. Every saga begins in the **Storybook Gabled Cottage**, a humble alehouse at dusk, and you keep pouring while you work on your projects. Leave OpenChamber, come back minutes, hours or days later, and your patrons have kept the trade going.

The saga follows one long career: grow rooms, staff, menu and renown, answer travellers at the door, keep a daily streak, pass the crown to earn ballads and unlock Legend Ledger perks, and climb twenty-five ranks from Humble Alekeeper to Greatest Tavernkeeper in All Existence — ending in crowns beyond 10 sextillion.

## Install

Requirements: OpenChamber `>=2.10.0` with guest extensions enabled. Web, desktop and mobile app runtimes load the extension; VS Code does not load guest extensions.

Install from Git by pasting this repository URL in **Settings → Extensions**, approving the service permission, then enabling the extension:

```text
https://github.com/seanjosephkellyjr/cask-and-crown.git
```

Or use the install link on any OpenChamber page:

```markdown
[Install Cask & Crown](openchamber://extensions/install?url=https%3A%2F%2Fgithub.com%2Fseanjosephkellyjr%2Fcask-and-crown)
```

The built panel and service bundles are committed, so installing never needs a build step and there are no runtime dependencies to install. The only requested capability is the extension's own local tavern service (`contributes.service`, no `exec` or `sockets` permissions).

Where to find it after enabling:

- **Rail panel**: the Cask & Crown pixel tavern screen, scene animations, upgrade tabs, daily pour and traveller choices.
- **Work Status section**: a compact Cask & Crown pane drawn by OpenChamber itself, showing crowns, pouring rate, rank progress, a **Tap a round** button and a **Claim daily pour** button when available.
- **Phone**: the panel is enabled with `panel.mobile: true`, so it appears as a workspace drawer tab; the Work Status section appears in the Status tab without extra opt-in.

## What is in the tavern

- **Five pixel tavern scenes**: every saga starts in the **Storybook Gabled Cottage**, and four more venues are bought across the career with crowns in order: **River Mill Tavern** (second venue, unlocks at Guild Master), **Regal Stone Guildhall Keep** (Court Purveyor), **Oakheart Treehouse Tavern** (Mythic Host) and **Celestial Observatory Tavern** (Saga of the First Pour, 1e17 career crowns). Each scene is a crisp 320×180 pixel-art exterior with its own animated patron, bartender, smoke, crown, spark, seated patron and fae-wisp placement; owned venues add a permanent bonus to every pour (total ×1.38) and can be switched freely from the Taverns tab without changing the bonus. Pixel icons cover every room, staff role, recipe, fame channel and perk, with parchment cards, wood title bars, ornate copper pixel frames and a midnight star-dust background.
- **Desktop zoom and phone layout**: the rail panel fills the available desktop width instead of stopping at 640px, scales rem-based text up about 20% on wide screens, uses a three-column upgrade grid on wide desktop (two-column Taverns scene grid), and falls back to single-column cards on phones.
- **Readable crown denominations**: familiar `K`, `M`, `B` and `T` codes below quadrillion, then full short-scale names from `quadrillion` through `vigintillion` (no cryptic mixed-case codes), with scientific notation beyond the vigintillion range.
- **Rooms**: twenty-three rooms from the Taproom, Courtyard Tables, Hearth Kitchen, Brewery, Wine Cellar, Banquet Hall, Grand Lodge and Royal Pavilion through the Gilded Gallery, Crown Conservatory, Royal Menagerie, Starlit Observatory, Celestial Sanctum, Realm-Spanning Hall, Hall of Eternal Legends, Pavilion of All Existence, Banquet of the Cosmos, Cellar of Infinite Vintages, Hall of Every Feast, Tavern of All Existence, Pantry Beyond Time, The First Pour Singularity and The Eternal Taproom.
- **Staff**: twelve roles from Tapsters, Cooks, Minstrels and Stewards up to Stewards of All Existence, each adding a percentage to staff speed.
- **Menu**: nineteen recipes from House Ale to Absolute Vintage, multiplying menu value.
- **Renown**: thirteen fame channels from Hanging Sign to Transcendent Renown.
- **Active play**: fresh casks (tap charges regenerate over time), a buzz meter that triggers Golden Hour (double income for a timed window), and the daily First Pour with a streak reward.
- **Travellers**: opportunities arrive at the door every few minutes with up to three choices; choices can spend or earn crowns, risk stock, or apply a temporary income boost.
- **Passing the crown**: prestige resets the current run's rooms, staff, menu and renown while keeping career rank, banked ballads, Legend Ledger perks and the tavern venues you own. Ballads add a passive multiplier to every pour and unlock seven Legend Ledger perks: Eternal Taproom, Patron Memory (longer offline welcome), Overflowing Casks (extra keg charges), Long Golden Hour, Royal Renown, Legendary Cellar and Golden Legacy (stronger Golden Hour).
- **Idle persistence**: income accrues while you are away, capped at 24 hours by default and extended by Patron Memory. Returning after a minute or more shows a welcome summary. A local calendar-day daily pour keeps a max-seven-day streak.

The balance target is roughly 33–34 hours of continuous idle trade (about a day and a half, advancing across daily visits thanks to the offline welcome) to reach the final rank, or roughly 10½ hours with steady active tapping. A first crown passing becomes available after roughly 8–12 minutes of idle trade. The simulated progression spreads all 71 unlocks (67 rooms/staff/menu/renown plus four buyable venues) across the first few hours — venue unlocks land around 7 minutes, 28 minutes, 1 hour and 3 hours 50 minutes of idle trade — and then keeps climbing through absurd crown milestones to 1e21. `scripts/balance.ts` simulates the progression.

## Storage and runtime design

- The panel is a static HTML page with a classic bundled script (`panel/main.js`); it has no network access and talks only to its own extension service through `host.serviceRequest`.
- The service (`service/main.js`) is a loopback Node HTTP server on `127.0.0.1` authenticated with OpenChamber's bearer token. It exposes `/health`, `/state`, `/status`, `/tap`, `/claim-daily`, `/buy`, `/perk`, `/tavern/buy`, `/tavern/select`, `/ascend`, `/event` and `/reset`.
- Game state is one JSON file, `state.json`, under OpenChamber's extension data directory (`OPENCHAMBER_SERVICE_DATA_DIR`, or `~/.local/share/openchamber-cask-crown` when run outside the host). Writes go through a temporary file and rename so updates are atomic. A corrupt file is moved aside as `state.json.corrupt-<timestamp>` with a `.load-error` note and replaced by a fresh game.
- There is no database, external API, cloud sync or runtime package dependency.
- Shared pure game logic lives in `shared/engine.ts` and formatting helpers in `shared/format.ts`; the service and panel build from these TypeScript sources. The panel uses a custom pixel theme with its own local assets rather than the host UI kit's look.
- The Work Status section uses `statusSection.source` (`GET /status`, 5 s interval), so the host draws the compact pane without loading another frame. A status action posts `{ id }` to `/status`; `tap` and `claim-daily` are supported there.

## Build and verify

Bun is used for bundling and tests; the committed `.js` files are what OpenChamber loads.

```bash
bun run typecheck
bun run build
bun run check
bun test
```

`bun run build` bundles the panel as a classic IIFE and the service as Node ESM with `openchamber-guest-bundle`. `bun run check` runs `openchamber-guest-check` and verifies the package manifest and built entries. Tests cover engine mechanics, service routes/persistence/status schema and the bundled service entry.

Pixel assets are generated by:

```bash
python3 scripts/build_scene.py
python3 scripts/build_taverns.py
python3 scripts/build_icons.py
```

The scripts use Pillow and write PNG/SVG assets into `panel/assets/` and the package icon. `build_taverns.py` writes the five buyable tavern scenes (`tavern-a.png` through `tavern-e.png`); `build_scene.py` writes the sprite sheet, textures, logo and crest, and `build_icons.py` writes the upgrade icons.

## Files

| Path | Role |
|---|---|
| `package.json` | OpenChamber extension manifest and scripts |
| `icon.svg` | Pixel crest used as the rail icon |
| `panel/index.html`, `panel/style.css`, `panel/main.js` | Pixel tavern panel |
| `panel/assets/` | Five tavern scenes, sprite sheet, textures, logo and pixel icons |
| `service/main.js` | Bundled loopback service |
| `shared/engine.ts`, `shared/format.ts` | Pure game rules and formatting |
| `tests/` | Engine, service and bundled-entry tests |
| `scripts/` | Asset generators and balance simulator |

## License

MIT — see `LICENSE.md`.
