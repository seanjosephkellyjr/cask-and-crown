// Cask & Crown game engine. Pure state transitions; the service owns persistence.
import { formatDuration, formatGold, formatRate } from './format.ts';

export const GAME_TITLE = 'Cask & Crown';
export const TAVERN_NAME = 'The Cask & Crown';
export const STATE_VERSION = 1;

export const KEG_REGEN_MS = 25_000;
export const BASE_MAX_CHARGES = 3;
export const TAP_REWARD_SECONDS = 15;
export const BUZZ_PER_TAP = 1;
export const BUZZ_THRESHOLD = 10;
export const GOLDEN_HOUR_BASE_SECONDS = 45;
export const GOLDEN_HOUR_CAP_SECONDS = 180;
export const BASE_OFFLINE_CAP_SECONDS = 24 * 3600;
export const DAILY_REWARD_SECONDS = 180;
export const DAILY_STREAK_MAX = 7;
export const EVENT_FIRST_DELAY_MS = 60_000;
export const EVENT_INTERVAL_MS = 240_000;
export const EVENT_EXPIRE_MS = 180_000;
export const EVENT_COOLDOWN_MS = 180_000;
export const PRESTIGE_BASE = 500_000;
export const PRESTIGE_EXPONENT = 0.58;
export const PRESTIGE_CAREER_FRACTION = 0.10;
export const BALLAD_PASSIVE_BONUS = 1.0;

export type UpgradeKind = 'facility' | 'staff' | 'menu' | 'fame';

export interface FacilityDef {
  id: string;
  name: string;
  blurb: string;
  icon: string;
  baseOutput: number;
  baseCost: number;
  growth: number;
  unlockAt: number;
  startLevel: number;
}

export interface StaffDef {
  id: string;
  name: string;
  blurb: string;
  icon: string;
  effect: number;
  baseCost: number;
  growth: number;
  unlockAt: number;
}

export interface MenuDef {
  id: string;
  name: string;
  blurb: string;
  icon: string;
  mult: number;
  cost: number;
  unlockAt: number;
  startUnlocked: boolean;
}

export interface FameDef {
  id: string;
  name: string;
  blurb: string;
  icon: string;
  effect: number;
  baseCost: number;
  growth: number;
  unlockAt: number;
}

export interface PerkDef {
  id: string;
  name: string;
  blurb: string;
  icon: string;
  effect: number;
  baseCost: number;
  growth: number;
  maxLevel: number;
}

export interface RankDef {
  title: string;
  threshold: number;
}

export interface TavernDef {
  id: string;
  name: string;
  blurb: string;
  scene: string;
  unlockAt: number;
  cost: number;
  bonus: number;
}

export interface EventChoiceDef {
  id: string;
  label: string;
  hint: string;
  costSec?: number;
  rewardSec?: number;
  lossSec?: number;
  buffMult?: number;
  buffSec?: number;
}

export interface EventDef {
  id: string;
  title: string;
  flavor: string;
  choices: EventChoiceDef[];
}

export const FACILITIES: FacilityDef[] = [
  { id: 'taproom', name: 'Taproom', blurb: 'A sturdy bar and a row of stools. The heart of every pour.', icon: 'facility-taproom', baseOutput: 2, baseCost: 20, growth: 1.90, unlockAt: 0, startLevel: 1 },
  { id: 'tables', name: 'Courtyard Tables', blurb: 'Benches under the eaves for travellers who want a seat with their ale.', icon: 'facility-tables', baseOutput: 4, baseCost: 90, growth: 2.00, unlockAt: 120, startLevel: 0 },
  { id: 'hearth', name: 'Hearth Kitchen', blurb: 'A wide stone hearth turns grain and roots into bowls of hearty stew.', icon: 'facility-hearth', baseOutput: 8, baseCost: 300, growth: 2.10, unlockAt: 320, startLevel: 0 },
  { id: 'brewery', name: 'Brewery', blurb: 'Copper kettles and oak vats keep a steady river of ale flowing.', icon: 'facility-brewery', baseOutput: 16, baseCost: 900, growth: 2.20, unlockAt: 1500, startLevel: 0 },
  { id: 'cellar', name: 'Wine Cellar', blurb: 'Cool stone racks age casks into wine worth a lord\'s purse.', icon: 'facility-cellar', baseOutput: 32, baseCost: 2800, growth: 2.30, unlockAt: 7000, startLevel: 0 },
  { id: 'banquet', name: 'Banquet Hall', blurb: 'Long tables, banners and a roaring fire for whole companies at once.', icon: 'facility-banquet', baseOutput: 55, baseCost: 8500, growth: 2.40, unlockAt: 22000, startLevel: 0 },
  { id: 'lodge', name: 'Grand Lodge', blurb: 'Private parlours, musicians and a courtyard stable for the realm\'s elite.', icon: 'facility-lodge', baseOutput: 100, baseCost: 26000, growth: 2.50, unlockAt: 70000, startLevel: 0 },
  { id: 'pavilion', name: 'Royal Pavilion', blurb: 'A palace of feast and festival built beside your humble taproom.', icon: 'facility-pavilion', baseOutput: 180, baseCost: 80000, growth: 2.60, unlockAt: 250000, startLevel: 0 },
  { id: 'gallery', name: 'Gilded Gallery', blurb: 'A hall hung with golden tapestries where wealthy patrons linger over rare pours.', icon: 'facility-gallery', baseOutput: 260, baseCost: 250000, growth: 2.65, unlockAt: 1000000, startLevel: 0 },
  { id: 'conservatory', name: 'Crown Conservatory', blurb: 'Glass domes, rare orchards and court musicians keep the crown\u2019s guests pouring all evening.', icon: 'facility-conservatory', baseOutput: 360, baseCost: 800000, growth: 2.70, unlockAt: 5000000, startLevel: 0 },
  { id: 'menagerie', name: 'Royal Menagerie', blurb: 'A grand court of taprooms and parlours built for visiting lords and their whole households.', icon: 'facility-menagerie', baseOutput: 500, baseCost: 2600000, growth: 2.75, unlockAt: 25000000, startLevel: 0 },
  { id: 'observatory', name: 'Starlit Observatory', blurb: 'A tower-top feast hall where travelling astronomers and poets toast the night sky.', icon: 'facility-observatory', baseOutput: 680, baseCost: 8500000, growth: 2.80, unlockAt: 100000000, startLevel: 0 },
  { id: 'sanctum', name: 'Celestial Sanctum', blurb: 'A floating hall of lanterns and silver casks for guests who have outgrown mortal taverns.', icon: 'facility-sanctum', baseOutput: 900, baseCost: 28000000, growth: 2.85, unlockAt: 500000000, startLevel: 0 },
  { id: 'realmhall', name: 'Realm-Spanning Hall', blurb: 'Rooms that open onto every kingdom at once; stewards pour for a thousand tables.', icon: 'facility-realmhall', baseOutput: 1200, baseCost: 95000000, growth: 2.90, unlockAt: 2000000000, startLevel: 0 },
  { id: 'chronicle', name: 'Hall of Eternal Legends', blurb: 'Every tale ever told about your alehouse becomes a banquet in this living hall.', icon: 'facility-chronicle', baseOutput: 1600, baseCost: 320000000, growth: 2.95, unlockAt: 10000000000, startLevel: 0 },
  { id: 'infinity', name: 'Pavilion of All Existence', blurb: 'A palace beyond the horizon where every patron who ever lived raises a cup to your name.', icon: 'facility-infinity', baseOutput: 2200, baseCost: 1100000000, growth: 3.00, unlockAt: 100000000000, startLevel: 0 },
  { id: 'cosmic', name: 'Banquet of the Cosmos', blurb: 'Long tables set across constellations, lit by stars and poured from comet casks.', icon: 'facility-cosmic', baseOutput: 2900, baseCost: 4000000000, growth: 3.05, unlockAt: 1000000000000, startLevel: 0 },
  { id: 'quantum', name: 'Cellar of Infinite Vintages', blurb: 'A cellar with a barrel for every possible year, aged in parallel until each pour is perfect.', icon: 'facility-quantum', baseOutput: 3800, baseCost: 15000000000, growth: 3.10, unlockAt: 10000000000000, startLevel: 0 },
  { id: 'multiverse', name: 'Hall of Every Feast', blurb: 'Every feast that could ever happen, served side by side in one impossibly wide hall.', icon: 'facility-multiverse', baseOutput: 5000, baseCost: 50000000000, growth: 3.15, unlockAt: 100000000000000, startLevel: 0 },
  { id: 'existence', name: 'Tavern of All Existence', blurb: 'A single taproom that contains every alehouse, every patron and every pour ever imagined.', icon: 'facility-existence', baseOutput: 6800, baseCost: 180000000000, growth: 3.20, unlockAt: 1000000000000000, startLevel: 0 },
  { id: 'beyond', name: 'Pantry Beyond Time', blurb: 'Casks that pour before they are tapped; kitchens that cook tomorrow\u2019s feast yesterday.', icon: 'facility-beyond', baseOutput: 9000, baseCost: 600000000000, growth: 3.25, unlockAt: 10000000000000000, startLevel: 0 },
  { id: 'singularity', name: 'The First Pour Singularity', blurb: 'All taverns, all feasts and all ages pour into one infinite tankard.', icon: 'facility-singularity', baseOutput: 12000, baseCost: 2000000000000, growth: 3.30, unlockAt: 100000000000000000, startLevel: 0 },
  { id: 'eternalhall', name: 'The Eternal Taproom', blurb: 'The taproom that always was and always will be; its doors open onto every existence.', icon: 'facility-eternalhall', baseOutput: 16000, baseCost: 8000000000000, growth: 3.35, unlockAt: 1000000000000000000, startLevel: 0 },
];

export const STAFF: StaffDef[] = [
  { id: 'tapster', name: 'Tapsters', blurb: 'Quick hands behind the bar pour more rounds every hour.', icon: 'staff-tapster', effect: 0.06, baseCost: 85, growth: 1.90, unlockAt: 0 },
  { id: 'cook', name: 'Cooks', blurb: 'A busy kitchen serves every patron faster and fuller.', icon: 'staff-cook', effect: 0.08, baseCost: 260, growth: 2.00, unlockAt: 180 },
  { id: 'minstrel', name: 'Minstrels', blurb: 'Music keeps cups raised and feet tapping.', icon: 'staff-minstrel', effect: 0.10, baseCost: 520, growth: 2.10, unlockAt: 600 },
  { id: 'steward', name: 'Stewards', blurb: 'One trusted keeper runs the books, the stores and the doors.', icon: 'staff-steward', effect: 0.14, baseCost: 1800, growth: 2.20, unlockAt: 2500 },
  { id: 'ambassador', name: 'Royal Ambassadors', blurb: 'Silver-tongued hosts turn every passing traveller into a devoted patron.', icon: 'staff-ambassador', effect: 0.08, baseCost: 8500, growth: 2.35, unlockAt: 25000 },
  { id: 'brewmaster', name: 'Master Brewers', blurb: 'Whole guilds of brewers keep copper kettles singing day and night.', icon: 'staff-brewmaster', effect: 0.10, baseCost: 38000, growth: 2.45, unlockAt: 100000 },
  { id: 'orchestrator', name: 'Feast Orchestrators', blurb: 'A team that plans every banquet, dance and royal visit down to the last mug.', icon: 'staff-orchestrator', effect: 0.12, baseCost: 220000, growth: 2.55, unlockAt: 1000000 },
  { id: 'archsteward', name: 'Arch-Stewards', blurb: 'Keepers of the entire estate, balancing ledgers across a dozen halls at once.', icon: 'staff-archsteward', effect: 0.14, baseCost: 1600000, growth: 2.65, unlockAt: 10000000 },
  { id: 'cosmichost', name: 'Cosmic Hosts', blurb: 'Guides from the constellations pour welcome cups to guests from other worlds.', icon: 'staff-cosmichost', effect: 0.16, baseCost: 12000000, growth: 2.75, unlockAt: 100000000 },
  { id: 'legendkeeper', name: 'Legend Keepers', blurb: 'Chroniclers who turn every pour into a tale that fills every hall in creation.', icon: 'staff-legendkeeper', effect: 0.18, baseCost: 90000000, growth: 2.85, unlockAt: 1000000000 },
  { id: 'eternalsteward', name: 'Eternal Stewards', blurb: 'Stewards drawn from every age of existence keep the eternal taproom flowing.', icon: 'staff-eternalsteward', effect: 0.20, baseCost: 650000000, growth: 2.95, unlockAt: 10000000000 },
  { id: 'transcendent', name: 'Stewards of All Existence', blurb: 'Hosts beyond time who pour for every patron who ever lived or ever will.', icon: 'staff-transcendent', effect: 0.24, baseCost: 5000000000, growth: 3.05, unlockAt: 100000000000 },
];

export const MENU: MenuDef[] = [
  { id: 'ale', name: 'House Ale', blurb: 'Frothy, honest and poured by the tankard.', icon: 'menu-ale', mult: 1.0, cost: 0, unlockAt: 0, startUnlocked: true },
  { id: 'mead', name: 'Honey Mead', blurb: 'Sweet golden mead from the village hives.', icon: 'menu-mead', mult: 1.08, cost: 160, unlockAt: 0, startUnlocked: false },
  { id: 'stew', name: 'Hearty Stew', blurb: 'A bowl that warms the bones on a cold road.', icon: 'menu-stew', mult: 1.08, cost: 600, unlockAt: 300, startUnlocked: false },
  { id: 'mulled', name: 'Mulled Wine', blurb: 'Spiced wine simmered over the hearth fire.', icon: 'menu-mulled', mult: 1.10, cost: 2000, unlockAt: 1000, startUnlocked: false },
  { id: 'feast', name: 'Roast Feast', blurb: 'Whole joints of meat carved at the table.', icon: 'menu-feast', mult: 1.12, cost: 6000, unlockAt: 3500, startUnlocked: false },
  { id: 'pastries', name: 'Spiced Pastries', blurb: 'Honeyed pies and almond tarts for a second helping.', icon: 'menu-pastries', mult: 1.12, cost: 15000, unlockAt: 9000, startUnlocked: false },
  { id: 'wine', name: 'Fine Wine', blurb: 'Vintages sealed in wax and served in silver cups.', icon: 'menu-wine', mult: 1.14, cost: 40000, unlockAt: 25000, startUnlocked: false },
  { id: 'banquet', name: 'Royal Banquet', blurb: 'A full course for crowned heads and their retinues.', icon: 'menu-banquet', mult: 1.16, cost: 120000, unlockAt: 60000, startUnlocked: false },
  { id: 'vintage', name: 'Legendary Vintage', blurb: 'A cask of ages whose name is whispered in every hall.', icon: 'menu-vintage', mult: 1.20, cost: 350000, unlockAt: 150000, startUnlocked: false },
  { id: 'gilded', name: 'Gilded Ale', blurb: 'House ale poured from gold-leaf tankards, served only to patrons with a royal purse.', icon: 'menu-gilded', mult: 1.08, cost: 1100000, unlockAt: 500000, startUnlocked: false },
  { id: 'ambrosia', name: 'Ambrosia of the Court', blurb: 'A honeyed cordial said to be served at the court of every crowned head.', icon: 'menu-ambrosia', mult: 1.09, cost: 4000000, unlockAt: 2000000, startUnlocked: false },
  { id: 'elixir', name: 'Elixir of Ages', blurb: 'A barrel aged in every year of history at once; one sip tastes like a lifetime.', icon: 'menu-elixir', mult: 1.10, cost: 14000000, unlockAt: 7000000, startUnlocked: false },
  { id: 'stellar', name: 'Stellar Vintage', blurb: 'Vintages pressed from starlight grapes, chilled by comet tails.', icon: 'menu-stellar', mult: 1.11, cost: 55000000, unlockAt: 25000000, startUnlocked: false },
  { id: 'cosmic', name: 'Cosmic Feast', blurb: 'A feast course drawn from the skies, served in dishes carved from moons.', icon: 'menu-cosmic', mult: 1.12, cost: 220000000, unlockAt: 100000000, startUnlocked: false },
  { id: 'timeless', name: 'Timeless Banquet', blurb: 'A banquet that has already been eaten and is still being served, endlessly.', icon: 'menu-timeless', mult: 1.13, cost: 900000000, unlockAt: 400000000, startUnlocked: false },
  { id: 'existential', name: 'Banquet of All Existence', blurb: 'Every dish that could exist appears on one table, served to every guest ever born.', icon: 'menu-existential', mult: 1.14, cost: 4000000000, unlockAt: 2000000000, startUnlocked: false },
  { id: 'eternal', name: 'Eternal First Pour', blurb: 'The first mug ever poured, refilled forever with ale from the dawn of creation.', icon: 'menu-eternal', mult: 1.15, cost: 25000000000, unlockAt: 10000000000, startUnlocked: false },
  { id: 'infinite', name: 'Infinite Feast', blurb: 'A feast with no last course and no closing hour; guests arrive from every possible world.', icon: 'menu-infinite', mult: 1.16, cost: 150000000000, unlockAt: 100000000000, startUnlocked: false },
  { id: 'absolute', name: 'Absolute Vintage', blurb: 'The wine that defines wine across all creation, sealed in a cask older than time.', icon: 'menu-absolute', mult: 1.18, cost: 900000000000, unlockAt: 1000000000000, startUnlocked: false },
];

export const FAME: FameDef[] = [
  { id: 'sign', name: 'Hanging Sign', blurb: 'A painted board and a creaking bracket announce your door.', icon: 'fame-sign', effect: 0.06, baseCost: 35, growth: 1.90, unlockAt: 0 },
  { id: 'gossip', name: 'Word of Mouth', blurb: 'Serving wenches and grateful travellers spread your name.', icon: 'fame-gossip', effect: 0.08, baseCost: 110, growth: 2.00, unlockAt: 80 },
  { id: 'ballads', name: 'Minstrel Ballads', blurb: 'Songs about your alehouse are sung from village to village.', icon: 'fame-ballads', effect: 0.10, baseCost: 380, growth: 2.10, unlockAt: 400 },
  { id: 'road', name: 'Merchant Road', blurb: 'Caravans turn off the highway to water their horses at your trough.', icon: 'fame-road', effect: 0.12, baseCost: 1200, growth: 2.20, unlockAt: 1800 },
  { id: 'festival', name: 'Annual Festival', blurb: 'A week of dances, roast meat and banners draws the whole valley.', icon: 'fame-festival', effect: 0.16, baseCost: 4200, growth: 2.30, unlockAt: 6000 },
  { id: 'charter', name: 'Royal Charter', blurb: 'A wax seal names your tavern as a place fit for the crown.', icon: 'fame-charter', effect: 0.20, baseCost: 19000, growth: 2.40, unlockAt: 20000 },
  { id: 'legend', name: 'Living Legend', blurb: 'Travellers speak of your taproom as though you were already a figure from old tales.', icon: 'fame-legend', effect: 0.08, baseCost: 110000, growth: 2.50, unlockAt: 100000 },
  { id: 'chronicle', name: 'Realm Chronicles', blurb: 'Every court scribe records your feasts, so distant lords seek out your door.', icon: 'fame-chronicle', effect: 0.10, baseCost: 360000, growth: 2.55, unlockAt: 500000 },
  { id: 'myth', name: 'Myths of Ages', blurb: 'Your alehouse becomes a story told in every age, from village fires to royal halls.', icon: 'fame-myth', effect: 0.12, baseCost: 1300000, growth: 2.65, unlockAt: 2000000 },
  { id: 'cosmicrenown', name: 'Cosmic Renown', blurb: 'Constellations rearrange themselves around your banner, and star-guests arrive for supper.', icon: 'fame-cosmicrenown', effect: 0.15, baseCost: 6500000, growth: 2.75, unlockAt: 10000000 },
  { id: 'eternalfame', name: 'Eternal Renown', blurb: 'Every generation remembers your name before it is born, and arrives at opening hour.', icon: 'fame-eternalfame', effect: 0.18, baseCost: 32000000, growth: 2.85, unlockAt: 50000000 },
  { id: 'existrenown', name: 'Renown of All Existence', blurb: 'All worlds know your sign, your ale and your welcome; travellers cross creation for a mug.', icon: 'fame-existrenown', effect: 0.22, baseCost: 160000000, growth: 2.95, unlockAt: 250000000 },
  { id: 'transcend', name: 'Transcendent Renown', blurb: 'Your name rings through every reality and beyond, calling guests from outside existence.', icon: 'fame-transcend', effect: 0.28, baseCost: 800000000, growth: 3.05, unlockAt: 1000000000 },
];

export const PERKS: PerkDef[] = [
  { id: 'eternalTaproom', name: 'Eternal Taproom', blurb: 'Every ballad sung about you adds 12% more to the ballad bonus of every pour per level.', icon: 'perk-eternal', effect: 0.12, baseCost: 1, growth: 2, maxLevel: 25 },
  { id: 'patronMemory', name: 'Patron Memory', blurb: 'Patrons keep pouring while you are away. Adds 12 hours to the offline welcome per level.', icon: 'perk-memory', effect: 12, baseCost: 2, growth: 2, maxLevel: 8 },
  { id: 'overflowingCasks', name: 'Overflowing Casks', blurb: 'Extra fresh casks by the door. Adds one keg charge per level.', icon: 'perk-casks', effect: 1, baseCost: 2, growth: 2, maxLevel: 6 },
  { id: 'longGoldenHour', name: 'Long Golden Hour', blurb: 'A rush of golden trade lasts 10 seconds longer per level.', icon: 'perk-golden', effect: 10, baseCost: 2, growth: 2, maxLevel: 10 },
  { id: 'royalRenown', name: 'Royal Renown', blurb: 'Each passing of the crown earns 10% more ballads per level.', icon: 'perk-renown', effect: 0.10, baseCost: 3, growth: 2, maxLevel: 8 },
  { id: 'legendaryCellar', name: 'Legendary Cellar', blurb: 'A cellar stocked for kings multiplies your menu value by 6% per level.', icon: 'perk-cellar', effect: 0.06, baseCost: 4, growth: 2, maxLevel: 20 },
  { id: 'goldenLegacy', name: 'Golden Legacy', blurb: 'Golden Hour pours an extra 25% crowns per level, from double up to fourfold.', icon: 'perk-legacy', effect: 0.25, baseCost: 4, growth: 2, maxLevel: 8 },
];

export const RANKS: RankDef[] = [
  { title: 'Humble Alekeeper', threshold: 0 },
  { title: 'Village Favorite', threshold: 2500 },
  { title: 'Roadside Host', threshold: 12000 },
  { title: 'Town Patron', threshold: 50000 },
  { title: 'Guild Master', threshold: 250000 },
  { title: 'Merchant Baron', threshold: 1000000 },
  { title: 'Court Purveyor', threshold: 5000000 },
  { title: 'Royal Tavernkeeper', threshold: 25000000 },
  { title: 'Mythic Host', threshold: 100000000 },
  { title: 'Cosmic Sovereign', threshold: 500000000 },
  { title: 'Celestial Host', threshold: 2000000000 },
  { title: 'Eternal Legend', threshold: 10000000000 },
  { title: 'Crown of Ages', threshold: 100000000000 },
  { title: 'Lord of Endless Tables', threshold: 1e12 },
  { title: 'Architect of Infinite Feasts', threshold: 1e13 },
  { title: 'Keeper of the Bottomless Cellar', threshold: 1e14 },
  { title: 'Emperor of All Ale', threshold: 1e15 },
  { title: 'Dynasty of the Golden Cask', threshold: 1e16 },
  { title: 'Saga of the First Pour', threshold: 1e17 },
  { title: 'Tavernkeeper of the Void', threshold: 1e18 },
  { title: 'Host of the Cosmic Inn', threshold: 1e19 },
  { title: 'Steward of All Creation', threshold: 1e20 },
  { title: 'Sovereign of Every Age', threshold: 2e20 },
  { title: 'Overlord of All Realms', threshold: 5e20 },
  { title: 'Greatest Tavernkeeper in All Existence', threshold: 1e21 },
];

// Venues you can buy with crowns. The beginner cottage is the default scene;
// owning a venue adds a permanent bonus to every pour, and selecting one only
// changes which scene is displayed.
export const TAVERNS: TavernDef[] = [
  { id: 'cottage', name: 'Storybook Gabled Cottage', blurb: 'A crooked-roofed timber cottage with glowing windows, flower boxes and chimney smoke. Every saga begins here.', scene: 'tavern-a', unlockAt: 0, cost: 0, bonus: 0 },
  { id: 'keep', name: 'Regal Stone Guildhall Keep', blurb: 'A fortified stone guildhall with corner towers, crimson banners, stained glass and an arcane fountain.', scene: 'tavern-b', unlockAt: 250000, cost: 150000, bonus: 0.06 },
  { id: 'treehouse', name: 'Oakheart Treehouse Tavern', blurb: 'A lantern-lit cabin perched in an ancient oak with carved trunk windows, a wooden deck and glowing crystals.', scene: 'tavern-c', unlockAt: 5000000, cost: 2500000, bonus: 0.08 },
  { id: 'mill', name: 'River Mill Tavern', blurb: 'A timber mill beside a sunset river, with a turning waterwheel, stone bridge and moored lantern boat.', scene: 'tavern-d', unlockAt: 100000000, cost: 50000000, bonus: 0.10 },
  { id: 'observatory', name: 'Celestial Observatory Tavern', blurb: 'A copper-domed observatory tower with a telescope, floating lanterns, crystal gardens and auroras beneath a sea of clouds.', scene: 'tavern-e', unlockAt: 100000000000000000, cost: 1000000000000, bonus: 0.14 },
];

export const EVENTS: EventDef[] = [
  {
    id: 'caravan-feast',
    title: 'A merchant caravan stops at your gate',
    flavor: 'Dusty traders, tired horses and a captain with a heavy purse. They want a hot meal before dusk.',
    choices: [
      { id: 'feast', label: 'Roast a feast for them', hint: 'Spend some crowns, earn goodwill and a long income boost.', costSec: 45, rewardSec: 120, buffMult: 1.4, buffSec: 300 },
      { id: 'simple', label: 'Serve bread and ale', hint: 'Quick and cheap: a small reward and a short boost.', rewardSec: 55, buffMult: 1.15, buffSec: 240 },
      { id: 'onward', label: 'Wave them down the road', hint: 'Take the small toll and keep the kitchen quiet.', rewardSec: 20 },
    ],
  },
  {
    id: 'harvest-dance',
    title: 'The village harvest dance needs a host',
    flavor: 'The farmers have cleared the fields and want music, lanterns and a place to dance.',
    choices: [
      { id: 'sponsor', label: 'Sponsor the dance', hint: 'Pay for lanterns and musicians; your hall fills with grateful neighbours.', costSec: 60, buffMult: 1.35, buffSec: 600 },
      { id: 'tune', label: 'Play a tune yourself', hint: 'A modest reward and a short evening boost.', rewardSec: 25, buffMult: 1.10, buffSec: 300 },
      { id: 'skip', label: 'Let the barn host it', hint: 'Send a barrel of ale and take a small courtesy payment.', rewardSec: 10 },
    ],
  },
  {
    id: 'royal-courier',
    title: 'A royal courier arrives with sealed dispatches',
    flavor: 'A rider in crown livery wants a bed, a bath and something better than common ale.',
    choices: [
      { id: 'banquet', label: 'Treat them like royalty', hint: 'Spend generously, earn a rich reward and a lasting boost.', costSec: 90, rewardSec: 80, buffMult: 1.5, buffSec: 900 },
      { id: 'bed', label: 'Give a warm bed and ale', hint: 'A solid reward for a solid welcome.', rewardSec: 70 },
      { id: 'quiet', label: 'Serve quietly and ask nothing', hint: 'Keep your curiosity to yourself and take the modest tip.', rewardSec: 25 },
    ],
  },
  {
    id: 'hop-blight',
    title: 'Hop blight has struck the valley stores',
    flavor: 'A merchant warns that tomorrow\'s hops will be scarce and dear. Your casks still hold enough for today.',
    choices: [
      { id: 'buy', label: 'Buy fresh hops before prices rise', hint: 'Pay now to keep the ale flowing without interruption.', costSec: 65 },
      { id: 'honey', label: 'Switch to local honey mead', hint: 'No coin lost, but the unfamiliar brew slows trade for a few minutes.', buffMult: 0.9, buffSec: 240 },
      { id: 'ride', label: 'Ride it out with what you have', hint: 'Lose some stock value when the weaker casks run dry.', lossSec: 20 },
    ],
  },
  {
    id: 'minstrel-ballad',
    title: 'A travelling minstrel offers a ballad for your alehouse',
    flavor: 'The lute is tuned and the minstrel has a quick pen. A song sung in every hall could fill your benches.',
    choices: [
      { id: 'commission', label: 'Commission the ballad', hint: 'Pay for a long ballad; the song brings patrons for a long while.', costSec: 70, buffMult: 1.25, buffSec: 1200 },
      { id: 'sing', label: 'Sing your own chorus', hint: 'A cheerful little song, a small reward and a short boost.', rewardSec: 20, buffMult: 1.12, buffSec: 480 },
      { id: 'decline', label: 'Send the minstrel onward', hint: 'Take a modest fee for ale and board.', rewardSec: 15 },
    ],
  },
  {
    id: 'noble-invite',
    title: 'A neighbouring lord invites your tavern to cater a gathering',
    flavor: 'A steward arrives with a sealed invitation and a list of guests twice the size of your common room.',
    choices: [
      { id: 'accept', label: 'Cater the gathering', hint: 'Spend on supplies and roast; earn a large reward and a steady boost.', costSec: 40, rewardSec: 110, buffMult: 1.3, buffSec: 720 },
      { id: 'gift', label: 'Send a gift of ale instead', hint: 'Spend a little and plant goodwill that lasts longer.', costSec: 35, buffMult: 1.2, buffSec: 1080 },
      { id: 'decline', label: 'Politely decline', hint: 'Keep the kitchen calm and accept a small courtesy payment.', rewardSec: 10 },
    ],
  },
  {
    id: 'brewmaster',
    title: 'A wandering brewmaster asks to taste your casks',
    flavor: 'His cloak smells of oak and malt. He claims his recipes could make your ale the talk of the road.',
    choices: [
      { id: 'hire', label: 'Hire them for a tasting', hint: 'Pay for a tasting session; earn a modest reward and a lasting boost.', costSec: 50, rewardSec: 30, buffMult: 1.25, buffSec: 900 },
      { id: 'trade', label: 'Trade recipes over a mug', hint: 'A fair reward and a short boost for the new brew.', rewardSec: 45, buffMult: 1.10, buffSec: 360 },
      { id: 'decline', label: 'Keep your secrets', hint: 'Take a small fee for the mug and send him onward.', rewardSec: 15 },
    ],
  },
];

export interface ActiveBuff {
  label: string;
  mult: number;
  until: number;
}

export interface ActiveEvent {
  defId: string;
  spawnedAt: number;
  expiresAt: number;
}

export interface GameState {
  version: number;
  createdAt: number;
  lastAccruedAt: number;
  gold: number;
  runLifetimeGold: number;
  totalLifetimeGold: number;
  ballads: number;
  balladsTotalEarned: number;
  ascensions: number;
  facilities: Record<string, number>;
  staff: Record<string, number>;
  menu: Record<string, number>;
  fame: Record<string, number>;
  perks: Record<string, number>;
  taverns: Record<string, boolean>;
  activeTavern: string;
  kegCharges: number;
  kegRegenAt: number;
  buzz: number;
  goldenHourUntil: number;
  activeBuff: ActiveBuff | null;
  lastEventDefId: string | null;
  activeEvent: ActiveEvent | null;
  nextEventAt: number;
  daily: { lastClaimDate: string | null; streak: number };
  lastWelcome: { secondsAway: number; earned: number; capped: boolean; at: number } | null;
  totals: { taps: number; goldenHours: number; dailyClaims: number; eventsAnswered: number };
}

function allZeros<T extends { id: string }>(defs: T[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const def of defs) out[def.id] = 0;
  return out;
}

export function createInitialState(now: number): GameState {
  const facilities = allZeros(FACILITIES);
  facilities.taproom = 1;
  const menu = allZeros(MENU);
  menu.ale = 1;
  const taverns: Record<string, boolean> = {};
  for (const def of TAVERNS) taverns[def.id] = def.id === 'cottage';
  const state: GameState = {
    version: STATE_VERSION,
    createdAt: now,
    lastAccruedAt: now,
    gold: 0,
    runLifetimeGold: 0,
    totalLifetimeGold: 0,
    ballads: 0,
    balladsTotalEarned: 0,
    ascensions: 0,
    facilities,
    staff: allZeros(STAFF),
    menu,
    fame: allZeros(FAME),
    perks: allZeros(PERKS),
    taverns,
    activeTavern: 'cottage',
    kegCharges: BASE_MAX_CHARGES,
    kegRegenAt: now,
    buzz: 0,
    goldenHourUntil: 0,
    activeBuff: null,
    lastEventDefId: null,
    activeEvent: null,
    nextEventAt: now + EVENT_FIRST_DELAY_MS,
    daily: { lastClaimDate: null, streak: 0 },
    lastWelcome: null,
    totals: { taps: 0, goldenHours: 0, dailyClaims: 0, eventsAnswered: 0 },
  };
  return state;
}

/** Fill in any fields missing from an older or partially corrupt state file. */
export function normalizeState(raw: unknown, now: number): GameState {
  const fresh = createInitialState(now);
  if (!raw || typeof raw !== 'object') return fresh;
  const r = raw as Partial<GameState>;
  if (r.version !== STATE_VERSION) {
    // Version 1 is the only shape so far; accept compatible partial data.
  }
  const state = fresh;
  const num = (v: unknown, fallback: number): number => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);
  state.createdAt = num(r.createdAt, now);
  state.lastAccruedAt = num(r.lastAccruedAt, now);
  state.gold = Math.max(0, num(r.gold, 0));
  state.runLifetimeGold = Math.max(0, num(r.runLifetimeGold, 0));
  state.totalLifetimeGold = Math.max(0, num(r.totalLifetimeGold, 0));
  state.ballads = Math.max(0, Math.floor(num(r.ballads, 0)));
  state.balladsTotalEarned = Math.max(0, Math.floor(num(r.balladsTotalEarned, 0)));
  state.ascensions = Math.max(0, Math.floor(num(r.ascensions, 0)));
  if (r.facilities && typeof r.facilities === 'object') {
    for (const def of FACILITIES) state.facilities[def.id] = Math.max(def.startLevel, Math.floor(num((r.facilities as Record<string, unknown>)[def.id], def.startLevel)));
  }
  if (r.staff && typeof r.staff === 'object') {
    for (const def of STAFF) state.staff[def.id] = Math.max(0, Math.floor(num((r.staff as Record<string, unknown>)[def.id], 0)));
  }
  if (r.menu && typeof r.menu === 'object') {
    for (const def of MENU) {
      const v = num((r.menu as Record<string, unknown>)[def.id], def.startUnlocked ? 1 : 0);
      state.menu[def.id] = v > 0 ? 1 : 0;
    }
    state.menu.ale = 1;
  }
  if (r.fame && typeof r.fame === 'object') {
    for (const def of FAME) state.fame[def.id] = Math.max(0, Math.floor(num((r.fame as Record<string, unknown>)[def.id], 0)));
  }
  if (r.perks && typeof r.perks === 'object') {
    for (const def of PERKS) {
      const level = Math.max(0, Math.floor(num((r.perks as Record<string, unknown>)[def.id], 0)));
      state.perks[def.id] = Math.min(def.maxLevel, level);
    }
  }
  if (r.taverns && typeof r.taverns === 'object') {
    for (const def of TAVERNS) {
      state.taverns[def.id] = Boolean((r.taverns as Record<string, unknown>)[def.id]);
    }
  }
  state.taverns.cottage = true;
  const activeRaw = typeof r.activeTavern === 'string' ? r.activeTavern : 'cottage';
  state.activeTavern = state.taverns[activeRaw] && TAVERNS.some((def) => def.id === activeRaw) ? activeRaw : 'cottage';
  state.kegCharges = Math.min(getMaxCharges(state), Math.max(0, Math.floor(num(r.kegCharges, BASE_MAX_CHARGES))));
  state.kegRegenAt = num(r.kegRegenAt, now);
  state.buzz = Math.min(BUZZ_THRESHOLD, Math.max(0, Math.floor(num(r.buzz, 0))));
  state.goldenHourUntil = Math.max(0, num(r.goldenHourUntil, 0));
  if (r.activeBuff && typeof r.activeBuff === 'object') {
    const b = r.activeBuff as Partial<ActiveBuff>;
    state.activeBuff = { label: typeof b.label === 'string' ? b.label : 'Festival boost', mult: num(b.mult, 1), until: num(b.until, 0) };
  } else state.activeBuff = null;
  state.lastEventDefId = typeof r.lastEventDefId === 'string' ? r.lastEventDefId : null;
  if (r.activeEvent && typeof r.activeEvent === 'object') {
    const e = r.activeEvent as Partial<ActiveEvent>;
    if (typeof e.defId === 'string' && EVENTS.some((d) => d.id === e.defId)) {
      state.activeEvent = { defId: e.defId, spawnedAt: num(e.spawnedAt, now), expiresAt: num(e.expiresAt, now + EVENT_EXPIRE_MS) };
    }
  }
  state.nextEventAt = num(r.nextEventAt, now + EVENT_FIRST_DELAY_MS);
  if (r.daily && typeof r.daily === 'object') {
    const d = r.daily as Partial<GameState['daily']>;
    state.daily = {
      lastClaimDate: typeof d.lastClaimDate === 'string' ? d.lastClaimDate : null,
      streak: Math.max(0, Math.min(DAILY_STREAK_MAX, Math.floor(num(d.streak, 0)))),
    };
  }
  if (r.lastWelcome && typeof r.lastWelcome === 'object') {
    const w = r.lastWelcome as Partial<NonNullable<GameState['lastWelcome']>>;
    state.lastWelcome = {
      secondsAway: num(w.secondsAway, 0),
      earned: num(w.earned, 0),
      capped: Boolean(w.capped),
      at: num(w.at, now),
    };
  }
  if (r.totals && typeof r.totals === 'object') {
    const t = r.totals as Partial<GameState['totals']>;
    state.totals = {
      taps: Math.max(0, Math.floor(num(t.taps, 0))),
      goldenHours: Math.max(0, Math.floor(num(t.goldenHours, 0))),
      dailyClaims: Math.max(0, Math.floor(num(t.dailyClaims, 0))),
      eventsAnswered: Math.max(0, Math.floor(num(t.eventsAnswered, 0))),
    };
  }
  return state;
}

export function getPerkLevel(state: GameState, id: string): number {
  return state.perks[id] ?? 0;
}

export function getMaxCharges(state: GameState): number {
  return BASE_MAX_CHARGES + Math.min(6, getPerkLevel(state, 'overflowingCasks'));
}

export function getGoldenHourDurationSeconds(state: GameState): number {
  return GOLDEN_HOUR_BASE_SECONDS + Math.min(10, getPerkLevel(state, 'longGoldenHour')) * 10;
}

export function getGoldenHourMultiplier(state: GameState): number {
  return 2 + Math.min(8, getPerkLevel(state, 'goldenLegacy')) * 0.25;
}

export function getOfflineCapSeconds(state: GameState): number {
  return BASE_OFFLINE_CAP_SECONDS + Math.min(8, getPerkLevel(state, 'patronMemory')) * 12 * 3600;
}

export function getRenownMultiplier(state: GameState): number {
  return 1 + Math.min(8, getPerkLevel(state, 'royalRenown')) * 0.10;
}

export function getMenuPerkMultiplier(state: GameState): number {
  return 1 + Math.min(20, getPerkLevel(state, 'legendaryCellar')) * 0.06;
}

export function getBalladMultiplier(state: GameState): number {
  return 1 + BALLAD_PASSIVE_BONUS * Math.sqrt(state.balladsTotalEarned) * (1 + 0.12 * Math.min(25, getPerkLevel(state, 'eternalTaproom')));
}

/** Permanent bonus from every venue you own; selecting a scene does not change it. */
export function tavernMultiplier(state: GameState): number {
  let mult = 1;
  for (const def of TAVERNS) {
    if (state.taverns[def.id]) mult += def.bonus;
  }
  return mult;
}

export function nextCost(baseCost: number, growth: number, level: number): number {
  return Math.ceil(baseCost * Math.pow(growth, level));
}

export function facilityOutput(state: GameState): number {
  let out = 0;
  for (const def of FACILITIES) out += def.baseOutput * (state.facilities[def.id] ?? 0);
  return out;
}

export function staffMultiplier(state: GameState): number {
  let mult = 1;
  for (const def of STAFF) mult += def.effect * (state.staff[def.id] ?? 0);
  return mult;
}

export function menuMultiplier(state: GameState): number {
  let mult = 1;
  for (const def of MENU) {
    if ((state.menu[def.id] ?? 0) > 0) mult *= def.mult;
  }
  return mult * getMenuPerkMultiplier(state);
}

export function fameMultiplier(state: GameState): number {
  let mult = 1;
  for (const def of FAME) mult += def.effect * (state.fame[def.id] ?? 0);
  return mult;
}

export interface IncomeBreakdown {
  facilityOutput: number;
  staffMult: number;
  menuMult: number;
  fameMult: number;
  balladMult: number;
  tavernMult: number;
  goldenHourMult: number;
  buffMult: number;
  total: number;
}

/** Income before temporary boosts (Golden Hour and event buffs). */
export function baseIncome(state: GameState): number {
  return facilityOutput(state) * staffMultiplier(state) * menuMultiplier(state) * fameMultiplier(state) * getBalladMultiplier(state) * tavernMultiplier(state);
}

export function computeIncome(state: GameState, now: number): IncomeBreakdown {
  const goldenHourMult = state.goldenHourUntil > now ? getGoldenHourMultiplier(state) : 1;
  const buffMult = state.activeBuff && state.activeBuff.until > now ? state.activeBuff.mult : 1;
  const base = baseIncome(state);
  return {
    facilityOutput: facilityOutput(state),
    staffMult: staffMultiplier(state),
    menuMult: menuMultiplier(state),
    fameMult: fameMultiplier(state),
    balladMult: getBalladMultiplier(state),
    tavernMult: tavernMultiplier(state),
    goldenHourMult,
    buffMult,
    total: base * goldenHourMult * buffMult,
  };
}

export function computeBalladsEarned(state: GameState): number {
  if (state.runLifetimeGold <= 0) return 0;
  const raw = Math.pow(state.runLifetimeGold / PRESTIGE_BASE, PRESTIGE_EXPONENT) * getRenownMultiplier(state);
  return Math.floor(raw);
}

/** Minimum run crowns before the crown may pass: a fresh run needs the base stake; later runs must add at least 10% of the career already banked. */
export function neededRunGoldForAscend(state: GameState): number {
  const careerBeforeRun = Math.max(0, state.totalLifetimeGold - state.runLifetimeGold);
  return Math.max(PRESTIGE_BASE, Math.ceil(careerBeforeRun * PRESTIGE_CAREER_FRACTION));
}

export function neededRunGoldForBallad(state: GameState): number {
  const bonus = getRenownMultiplier(state);
  return Math.ceil(PRESTIGE_BASE * Math.pow(1 / bonus, 1 / PRESTIGE_EXPONENT));
}

export function localDateString(now: number): string {
  const d = new Date(now);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function dayNumber(date: string): number {
  const [y, m, d] = date.split('-').map((part) => Number(part));
  if (!y || !m || !d) return NaN;
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

export function dailyClaimState(state: GameState, now: number): { claimable: boolean; claimedToday: boolean; today: string; streak: number; nextStreak: number; rewardSec: number } {
  const today = localDateString(now);
  const last = state.daily.lastClaimDate;
  const claimedToday = last === today;
  let nextStreak = 1;
  if (!claimedToday) {
    if (!last) nextStreak = 1;
    else {
      const diff = dayNumber(today) - dayNumber(last);
      nextStreak = diff === 1 ? Math.min(DAILY_STREAK_MAX, state.daily.streak + 1) : 1;
    }
  }
  return {
    claimable: !claimedToday,
    claimedToday,
    today,
    streak: state.daily.streak,
    nextStreak: claimedToday ? state.daily.streak : nextStreak,
    rewardSec: claimedToday ? 0 : DAILY_REWARD_SECONDS * nextStreak,
  };
}

export function hydrateEventChoice(state: GameState, now: number, choice: EventChoiceDef): { id: string; label: string; hint: string; cost: number; reward: number; loss: number; buffMult: number | null; buffSec: number; canAfford: boolean } {
  const income = computeIncome(state, now).total;
  const cost = choice.costSec ? Math.ceil(income * choice.costSec) : 0;
  const reward = choice.rewardSec ? Math.max(1, Math.round(income * choice.rewardSec)) : 0;
  const loss = choice.lossSec ? Math.min(Math.max(0, state.gold), Math.max(1, Math.round(income * choice.lossSec))) : 0;
  return {
    id: choice.id,
    label: choice.label,
    hint: choice.hint,
    cost,
    reward,
    loss,
    buffMult: choice.buffMult ?? null,
    buffSec: choice.buffSec ?? 0,
    canAfford: cost <= state.gold,
  };
}

function eventDef(id: string): EventDef | undefined {
  return EVENTS.find((e) => e.id === id);
}

function spawnEvent(state: GameState, now: number): void {
  const pool = EVENTS.filter((e) => e.id !== state.lastEventDefId);
  const choices = pool.length > 0 ? pool : EVENTS;
  const chosen = choices[Math.floor(Math.random() * choices.length)] ?? EVENTS[0]!;
  state.lastEventDefId = chosen.id;
  state.activeEvent = { defId: chosen.id, spawnedAt: now, expiresAt: now + EVENT_EXPIRE_MS };
  state.nextEventAt = now + EVENT_INTERVAL_MS;
}

/**
 * Bring the state up to `now`: add idle income, regenerate keg charges, expire
 * temporary boosts and events, and spawn an opportunity when one is due.
 */
export function accrue(state: GameState, now: number): void {
  const prev = state.lastAccruedAt;
  let gapMs = now - prev;
  if (gapMs < 0) {
    // Clock stepped backwards; do not pay for negative time.
    gapMs = 0;
    state.lastAccruedAt = now;
  }

  if (gapMs > 0) {
    const capMs = getOfflineCapSeconds(state) * 1000;
    const from = prev;
    const to = Math.min(now, prev + capMs);
    const capped = gapMs > capMs;
    const baseRate = baseIncome(state);
    const goldenUntil = state.goldenHourUntil;
    const buff = state.activeBuff;
    const points = [from, to];
    if (goldenUntil > from && goldenUntil < to) points.push(goldenUntil);
    if (buff && buff.until > from && buff.until < to) points.push(buff.until);
    points.sort((a, b) => a - b);
    let earned = 0;
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i] ?? from;
      const b = points[i + 1] ?? to;
      if (b <= a) continue;
      let mult = 1;
      if (goldenUntil > a) mult *= getGoldenHourMultiplier(state);
      if (buff && buff.until > a) mult *= buff.mult;
      earned += baseRate * mult * ((b - a) / 1000);
    }
    if (earned > 0) {
      state.gold += earned;
      state.runLifetimeGold += earned;
      state.totalLifetimeGold += earned;
    }
    if (gapMs >= 60_000) {
      state.lastWelcome = {
        secondsAway: gapMs / 1000,
        earned,
        capped,
        at: now,
      };
    }
    state.lastAccruedAt = now;
  }

  // Keg charges regenerate one at a time; a full cellar starts its clock now.
  const maxCharges = getMaxCharges(state);
  if (state.kegCharges >= maxCharges) {
    state.kegCharges = maxCharges;
    state.kegRegenAt = now;
  } else {
    if (now < state.kegRegenAt) state.kegRegenAt = now;
    const elapsed = Math.max(0, now - state.kegRegenAt);
    const gained = Math.floor(elapsed / KEG_REGEN_MS);
    state.kegCharges = Math.min(maxCharges, state.kegCharges + gained);
    if (state.kegCharges >= maxCharges) state.kegRegenAt = now;
    else state.kegRegenAt += gained * KEG_REGEN_MS;
  }

  if (state.goldenHourUntil <= now) state.goldenHourUntil = 0;
  if (state.activeBuff && state.activeBuff.until <= now) state.activeBuff = null;

  if (state.activeEvent && now >= state.activeEvent.expiresAt) {
    state.activeEvent = null;
  }
  if (!state.activeEvent && now >= state.nextEventAt) {
    spawnEvent(state, now);
  }
}

export interface ActionResult {
  ok: boolean;
  error?: string;
  reward?: number;
  triggeredGoldenHour?: boolean;
  goldenHourExtendedSec?: number;
  buzz?: number;
  charges?: number;
}

export function tap(state: GameState, now: number): ActionResult {
  accrue(state, now);
  if (state.kegCharges <= 0) {
    const nextSec = Math.max(0, Math.ceil((KEG_REGEN_MS - Math.max(0, now - state.kegRegenAt)) / 1000));
    return { ok: false, error: `No keg charges left — the next one arrives in ${formatDuration(nextSec)}.` };
  }
  state.kegCharges -= 1;
  const income = computeIncome(state, now).total;
  const reward = income * TAP_REWARD_SECONDS;
  state.gold += reward;
  state.runLifetimeGold += reward;
  state.totalLifetimeGold += reward;
  state.buzz += BUZZ_PER_TAP;
  state.totals.taps += 1;
  let triggeredGoldenHour = false;
  let extendedSec = 0;
  if (state.buzz >= BUZZ_THRESHOLD) {
    state.buzz = 0;
    triggeredGoldenHour = true;
    state.totals.goldenHours += 1;
    const durationMs = getGoldenHourDurationSeconds(state) * 1000;
    const capMs = GOLDEN_HOUR_CAP_SECONDS * 1000;
    const current = state.goldenHourUntil;
    if (current > now) {
      const next = Math.min(now + capMs, current + durationMs);
      extendedSec = Math.max(0, (next - current) / 1000);
      state.goldenHourUntil = Math.max(current, next);
    } else {
      state.goldenHourUntil = Math.max(current, now + durationMs);
    }
  }
  return { ok: true, reward, triggeredGoldenHour, goldenHourExtendedSec: extendedSec, buzz: state.buzz, charges: state.kegCharges };
}

export interface DailyClaimResult {
  ok: boolean;
  error?: string;
  reward?: number;
  streak?: number;
  claimedToday?: boolean;
}

export function claimDaily(state: GameState, now: number): DailyClaimResult {
  accrue(state, now);
  const claim = dailyClaimState(state, now);
  if (!claim.claimable) return { ok: false, error: 'Today\'s first pour is already claimed. Come back tomorrow for a new streak day.' };
  const income = computeIncome(state, now).total;
  const reward = income * claim.rewardSec;
  state.gold += reward;
  state.runLifetimeGold += reward;
  state.totalLifetimeGold += reward;
  state.daily.lastClaimDate = claim.today;
  state.daily.streak = claim.nextStreak;
  state.totals.dailyClaims += 1;
  const maxCharges = getMaxCharges(state);
  state.kegCharges = maxCharges;
  state.kegRegenAt = now;
  return { ok: true, reward, streak: claim.nextStreak };
}

export interface BuyUpgradeResult {
  ok: boolean;
  error?: string;
  cost?: number;
  kind?: UpgradeKind | 'perk' | 'tavern';
  id?: string;
  level?: number;
}

function isUnlocked(unlockAt: number, state: GameState): boolean {
  return state.totalLifetimeGold >= unlockAt;
}

export function buyUpgrade(state: GameState, kind: UpgradeKind, id: string, now: number): BuyUpgradeResult {
  accrue(state, now);
  if (kind === 'facility') {
    const def = FACILITIES.find((d) => d.id === id);
    if (!def) return { ok: false, error: 'Unknown taproom upgrade.' };
    if (!isUnlocked(def.unlockAt, state)) return { ok: false, error: `${def.name} unlocks at ${formatGold(def.unlockAt)} career crowns.` };
    const level = state.facilities[id] ?? 0;
    const cost = nextCost(def.baseCost, def.growth, level);
    if (state.gold < cost) return { ok: false, error: `Not enough crowns — ${def.name} costs ${formatGold(cost)}.` };
    state.gold -= cost;
    state.facilities[id] = level + 1;
    return { ok: true, cost, kind, id, level: level + 1 };
  }
  if (kind === 'staff') {
    const def = STAFF.find((d) => d.id === id);
    if (!def) return { ok: false, error: 'Unknown staff role.' };
    if (!isUnlocked(def.unlockAt, state)) return { ok: false, error: `${def.name} unlock at ${formatGold(def.unlockAt)} career crowns.` };
    const level = state.staff[id] ?? 0;
    const cost = nextCost(def.baseCost, def.growth, level);
    if (state.gold < cost) return { ok: false, error: `Not enough crowns — ${def.name} cost ${formatGold(cost)}.` };
    state.gold -= cost;
    state.staff[id] = level + 1;
    return { ok: true, cost, kind, id, level: level + 1 };
  }
  if (kind === 'fame') {
    const def = FAME.find((d) => d.id === id);
    if (!def) return { ok: false, error: 'Unknown renown upgrade.' };
    if (!isUnlocked(def.unlockAt, state)) return { ok: false, error: `${def.name} unlocks at ${formatGold(def.unlockAt)} career crowns.` };
    const level = state.fame[id] ?? 0;
    const cost = nextCost(def.baseCost, def.growth, level);
    if (state.gold < cost) return { ok: false, error: `Not enough crowns — ${def.name} costs ${formatGold(cost)}.` };
    state.gold -= cost;
    state.fame[id] = level + 1;
    return { ok: true, cost, kind, id, level: level + 1 };
  }
  if (kind === 'menu') {
    const def = MENU.find((d) => d.id === id);
    if (!def) return { ok: false, error: 'Unknown menu item.' };
    if ((state.menu[id] ?? 0) > 0) return { ok: false, error: `${def.name} is already on the menu.` };
    if (!isUnlocked(def.unlockAt, state)) return { ok: false, error: `${def.name} unlocks at ${formatGold(def.unlockAt)} career crowns.` };
    if (state.gold < def.cost) return { ok: false, error: `Not enough crowns — ${def.name} costs ${formatGold(def.cost)}.` };
    state.gold -= def.cost;
    state.menu[id] = 1;
    return { ok: true, cost: def.cost, kind, id, level: 1 };
  }
  return { ok: false, error: 'Unknown upgrade.' };
}

export function buyPerk(state: GameState, id: string, now: number): BuyUpgradeResult {
  accrue(state, now);
  const def = PERKS.find((d) => d.id === id);
  if (!def) return { ok: false, error: 'Unknown ballad perk.' };
  if (state.ascensions === 0 && state.balladsTotalEarned === 0) return { ok: false, error: 'Pass the crown once to earn ballads and open the Legend Ledger.' };
  const level = state.perks[id] ?? 0;
  if (level >= def.maxLevel) return { ok: false, error: `${def.name} is already at its highest level.` };
  const cost = nextCost(def.baseCost, def.growth, level);
  if (state.ballads < cost) return { ok: false, error: `Not enough ballads — ${def.name} needs ${cost} ballads.` };
  state.ballads -= cost;
  state.perks[id] = level + 1;
  return { ok: true, cost, kind: 'perk', id, level: level + 1 };
}

/** Buy a permanent venue license with crowns; the newly bought tavern becomes the displayed scene. */
export function buyTavern(state: GameState, id: string, now: number): BuyUpgradeResult {
  accrue(state, now);
  const def = TAVERNS.find((d) => d.id === id);
  if (!def) return { ok: false, error: 'Unknown tavern.' };
  if (state.taverns[id]) return { ok: false, error: `${def.name} is already yours.` };
  if (!isUnlocked(def.unlockAt, state)) return { ok: false, error: `${def.name} unlocks at ${formatGold(def.unlockAt)} career crowns.` };
  if (state.gold < def.cost) return { ok: false, error: `Not enough crowns — ${def.name} costs ${formatGold(def.cost)}.` };
  state.gold -= def.cost;
  state.taverns[id] = true;
  state.activeTavern = id;
  return { ok: true, cost: def.cost, kind: 'tavern', id, level: 1 };
}

export interface SelectTavernResult {
  ok: boolean;
  error?: string;
  id?: string;
}

/** Switch the displayed tavern scene to any venue you already own. */
export function selectTavern(state: GameState, id: string, now: number): SelectTavernResult {
  accrue(state, now);
  const def = TAVERNS.find((d) => d.id === id);
  if (!def) return { ok: false, error: 'Unknown tavern.' };
  if (!state.taverns[id]) return { ok: false, error: `${def.name} is not yours yet.` };
  state.activeTavern = id;
  return { ok: true, id };
}

export interface AscendResult {
  ok: boolean;
  error?: string;
  earned?: number;
  ascensions?: number;
}

export function ascend(state: GameState, now: number): AscendResult {
  accrue(state, now);
  const earned = computeBalladsEarned(state);
  const gate = neededRunGoldForAscend(state);
  if (earned < 1 || state.runLifetimeGold < gate) {
    return { ok: false, error: `Keep pouring — passing the crown needs ${formatGold(gate)} crowns earned in this run${earned < 1 ? ` (a ballad needs ${formatGold(neededRunGoldForBallad(state))})` : ''}.` };
  }
  state.ballads += earned;
  state.balladsTotalEarned += earned;
  state.ascensions += 1;
  state.gold = 0;
  state.runLifetimeGold = 0;
  // totalLifetimeGold stays as the career ledger and rank measure.
  for (const def of FACILITIES) state.facilities[def.id] = def.startLevel;
  for (const def of STAFF) state.staff[def.id] = 0;
  for (const def of FAME) state.fame[def.id] = 0;
  for (const def of MENU) state.menu[def.id] = def.startUnlocked ? 1 : 0;
  state.kegCharges = getMaxCharges(state);
  state.kegRegenAt = now;
  state.buzz = 0;
  state.goldenHourUntil = 0;
  state.activeBuff = null;
  state.activeEvent = null;
  state.lastEventDefId = null;
  state.nextEventAt = now + EVENT_FIRST_DELAY_MS;
  state.lastAccruedAt = now;
  state.lastWelcome = null;
  return { ok: true, earned, ascensions: state.ascensions };
}

export interface ChooseEventResult {
  ok: boolean;
  error?: string;
  choice?: string;
  goldDelta?: number;
  buffMult?: number | null;
  buffSec?: number;
}

export function chooseEvent(state: GameState, eventId: string, choiceId: string, now: number): ChooseEventResult {
  accrue(state, now);
  if (!state.activeEvent || state.activeEvent.defId !== eventId) return { ok: false, error: 'That traveller has already gone.' };
  const def = eventDef(eventId);
  if (!def) return { ok: false, error: 'Unknown opportunity.' };
  const choiceDef = def.choices.find((c) => c.id === choiceId);
  if (!choiceDef) return { ok: false, error: 'Unknown choice.' };
  const choice = hydrateEventChoice(state, now, choiceDef);
  if (!choice.canAfford) return { ok: false, error: `Not enough crowns — that choice needs ${formatGold(choice.cost)}.` };
  let delta = 0;
  if (choice.cost > 0) {
    state.gold -= choice.cost;
    delta -= choice.cost;
  }
  if (choice.reward > 0) {
    state.gold += choice.reward;
    state.runLifetimeGold += choice.reward;
    state.totalLifetimeGold += choice.reward;
    delta += choice.reward;
  }
  if (choice.loss > 0) {
    const loss = Math.min(state.gold, choice.loss);
    state.gold -= loss;
    delta -= loss;
  }
  if (choice.buffMult && choice.buffSec > 0) {
    const until = now + choice.buffSec * 1000;
    if (state.activeBuff && state.activeBuff.until > now) {
      const old = state.activeBuff;
      state.activeBuff = {
        label: choice.buffMult >= old.mult ? choice.label : old.label,
        mult: Math.max(old.mult, choice.buffMult),
        until: Math.max(old.until, until),
      };
    } else {
      state.activeBuff = { label: choice.label, mult: choice.buffMult, until };
    }
  }
  state.activeEvent = null;
  state.nextEventAt = Math.max(state.nextEventAt, now + EVENT_COOLDOWN_MS);
  state.totals.eventsAnswered += 1;
  return { ok: true, choice: choice.id, goldDelta: delta, buffMult: choice.buffMult ?? null, buffSec: choice.buffSec ?? 0 };
}

export interface RankInfo {
  index: number;
  title: string;
  threshold: number;
  nextTitle: string | null;
  nextThreshold: number | null;
  progress: number;
  final: boolean;
}

export function rankInfo(state: GameState): RankInfo {
  let index = 0;
  for (let i = 0; i < RANKS.length; i++) {
    if (state.totalLifetimeGold >= RANKS[i]!.threshold) index = i;
  }
  const current = RANKS[index]!;
  const next = RANKS[index + 1] ?? null;
  const final = next === null;
  const progress = final ? 1 : Math.max(0, Math.min(1, (state.totalLifetimeGold - current.threshold) / (next.threshold - current.threshold)));
  return {
    index,
    title: current.title,
    threshold: current.threshold,
    nextTitle: next?.title ?? null,
    nextThreshold: next?.threshold ?? null,
    progress,
    final,
  };
}

export interface SnapshotFacility {
  id: string;
  name: string;
  blurb: string;
  icon: string;
  level: number;
  unlocked: boolean;
  unlockAt: number;
  nextCost: number | null;
  canBuy: boolean;
  outputPerLevel: number;
}

export interface SnapshotStaff {
  id: string;
  name: string;
  blurb: string;
  icon: string;
  level: number;
  unlocked: boolean;
  unlockAt: number;
  nextCost: number | null;
  canBuy: boolean;
  effect: number;
}

export interface SnapshotMenu {
  id: string;
  name: string;
  blurb: string;
  icon: string;
  unlocked: boolean;
  cost: number;
  canBuy: boolean;
  mult: number;
  unlockAt: number;
}

export interface SnapshotFame {
  id: string;
  name: string;
  blurb: string;
  icon: string;
  level: number;
  unlocked: boolean;
  unlockAt: number;
  nextCost: number | null;
  canBuy: boolean;
  effect: number;
}

export interface SnapshotPerk {
  id: string;
  name: string;
  blurb: string;
  icon: string;
  level: number;
  maxLevel: number;
  unlocked: boolean;
  nextCost: number | null;
  canBuy: boolean;
  effect: number;
}

export interface SnapshotTavern {
  id: string;
  name: string;
  blurb: string;
  scene: string;
  owned: boolean;
  active: boolean;
  unlocked: boolean;
  unlockAt: number;
  cost: number;
  bonus: number;
  canBuy: boolean;
}

export interface SnapshotEventChoice {
  id: string;
  label: string;
  hint: string;
  cost: number;
  reward: number;
  loss: number;
  buffMult: number | null;
  buffSec: number;
  canAfford: boolean;
}

export interface SnapshotEvent {
  id: string;
  title: string;
  flavor: string;
  expiresAt: number;
  remainingSec: number;
  choices: SnapshotEventChoice[];
}

export interface GameSnapshot {
  now: number;
  version: number;
  createdAt: number;
  game: { title: string; tavernName: string; activeTavernId: string; activeTavernName: string };
  gold: number;
  incomePerSec: number;
  incomeBreakdown: IncomeBreakdown;
  runLifetimeGold: number;
  totalLifetimeGold: number;
  ballads: number;
  balladsTotalEarned: number;
  ascensions: number;
  rank: RankInfo;
  facilities: SnapshotFacility[];
  staff: SnapshotStaff[];
  menu: SnapshotMenu[];
  fame: SnapshotFame[];
  perks: SnapshotPerk[];
  taverns: SnapshotTavern[];
  keg: {
    charges: number;
    maxCharges: number;
    regenMs: number;
    nextChargeSec: number;
    buzz: number;
    buzzThreshold: number;
    goldenHourActive: boolean;
    goldenHourRemainingSec: number;
    goldenHourDurationSec: number;
    goldenHourMult: number;
    tapReward: number;
  };
  activeBuff: { label: string; mult: number; remainingSec: number; until: number } | null;
  daily: {
    claimable: boolean;
    claimedToday: boolean;
    today: string;
    streak: number;
    nextStreak: number;
    rewardPreview: number;
    rewardSec: number;
  };
  event: SnapshotEvent | null;
  prestige: {
    canAscend: boolean;
    balladsEarned: number;
    neededRunGold: number;
    balladThreshold: number;
    renownMult: number;
  };
  offlineCapSec: number;
  lastWelcome: { secondsAway: number; earned: number; capped: boolean; at: number } | null;
  totals: GameState['totals'];
}

export function getSnapshot(state: GameState, now: number): GameSnapshot {
  const income = computeIncome(state, now);
  const rank = rankInfo(state);
  const maxCharges = getMaxCharges(state);
  const goldenActive = state.goldenHourUntil > now;
  const goldenRemaining = goldenActive ? Math.max(0, (state.goldenHourUntil - now) / 1000) : 0;
  const activeBuff = state.activeBuff && state.activeBuff.until > now
    ? { label: state.activeBuff.label, mult: state.activeBuff.mult, remainingSec: Math.max(0, (state.activeBuff.until - now) / 1000), until: state.activeBuff.until }
    : null;
  const daily = dailyClaimState(state, now);
  const balladsEarned = computeBalladsEarned(state);

  const facilities: SnapshotFacility[] = FACILITIES.map((def) => {
    const level = state.facilities[def.id] ?? 0;
    const unlocked = isUnlocked(def.unlockAt, state);
    const cost = nextCost(def.baseCost, def.growth, level);
    return {
      id: def.id, name: def.name, blurb: def.blurb, icon: def.icon,
      level, unlocked, unlockAt: def.unlockAt,
      nextCost: unlocked ? cost : null,
      canBuy: unlocked && state.gold >= cost,
      outputPerLevel: def.baseOutput,
    };
  });
  const staff: SnapshotStaff[] = STAFF.map((def) => {
    const level = state.staff[def.id] ?? 0;
    const unlocked = isUnlocked(def.unlockAt, state);
    const cost = nextCost(def.baseCost, def.growth, level);
    return {
      id: def.id, name: def.name, blurb: def.blurb, icon: def.icon,
      level, unlocked, unlockAt: def.unlockAt,
      nextCost: unlocked ? cost : null,
      canBuy: unlocked && state.gold >= cost,
      effect: def.effect,
    };
  });
  const menu: SnapshotMenu[] = MENU.map((def) => {
    const unlocked = (state.menu[def.id] ?? 0) > 0;
    const available = isUnlocked(def.unlockAt, state);
    return {
      id: def.id, name: def.name, blurb: def.blurb, icon: def.icon,
      unlocked, cost: def.cost, canBuy: !unlocked && available && state.gold >= def.cost,
      mult: def.mult, unlockAt: def.unlockAt,
    };
  });
  const fame: SnapshotFame[] = FAME.map((def) => {
    const level = state.fame[def.id] ?? 0;
    const unlocked = isUnlocked(def.unlockAt, state);
    const cost = nextCost(def.baseCost, def.growth, level);
    return {
      id: def.id, name: def.name, blurb: def.blurb, icon: def.icon,
      level, unlocked, unlockAt: def.unlockAt,
      nextCost: unlocked ? cost : null,
      canBuy: unlocked && state.gold >= cost,
      effect: def.effect,
    };
  });
  const perks: SnapshotPerk[] = PERKS.map((def) => {
    const level = state.perks[def.id] ?? 0;
    const unlocked = state.ascensions > 0 || state.balladsTotalEarned > 0;
    const maxed = level >= def.maxLevel;
    const cost = nextCost(def.baseCost, def.growth, level);
    return {
      id: def.id, name: def.name, blurb: def.blurb, icon: def.icon,
      level, maxLevel: def.maxLevel, unlocked,
      nextCost: maxed || !unlocked ? null : cost,
      canBuy: unlocked && !maxed && state.ballads >= cost,
      effect: def.effect,
    };
  });
  const taverns: SnapshotTavern[] = TAVERNS.map((def) => {
    const owned = Boolean(state.taverns[def.id]);
    const unlocked = isUnlocked(def.unlockAt, state);
    const active = state.activeTavern === def.id;
    return {
      id: def.id, name: def.name, blurb: def.blurb, scene: def.scene,
      owned, active, unlocked, unlockAt: def.unlockAt, cost: def.cost, bonus: def.bonus,
      canBuy: !owned && unlocked && state.gold >= def.cost,
    };
  });
  const activeTavernDef = TAVERNS.find((def) => def.id === state.activeTavern) ?? TAVERNS[0]!;

  let event: SnapshotEvent | null = null;
  if (state.activeEvent) {
    const def = eventDef(state.activeEvent.defId);
    if (def) {
      event = {
        id: def.id,
        title: def.title,
        flavor: def.flavor,
        expiresAt: state.activeEvent.expiresAt,
        remainingSec: Math.max(0, Math.ceil((state.activeEvent.expiresAt - now) / 1000)),
        choices: def.choices.map((c) => hydrateEventChoice(state, now, c)),
      };
    }
  }

  const nextChargeSec = state.kegCharges >= maxCharges ? 0 : Math.max(0, Math.ceil((KEG_REGEN_MS - Math.max(0, now - state.kegRegenAt)) / 1000));

  return {
    now,
    version: state.version,
    createdAt: state.createdAt,
    game: { title: GAME_TITLE, tavernName: TAVERN_NAME, activeTavernId: activeTavernDef.id, activeTavernName: activeTavernDef.name },
    gold: state.gold,
    incomePerSec: income.total,
    incomeBreakdown: income,
    runLifetimeGold: state.runLifetimeGold,
    totalLifetimeGold: state.totalLifetimeGold,
    ballads: state.ballads,
    balladsTotalEarned: state.balladsTotalEarned,
    ascensions: state.ascensions,
    rank,
    facilities,
    staff,
    menu,
    fame,
    perks,
    taverns,
    keg: {
      charges: state.kegCharges,
      maxCharges,
      regenMs: KEG_REGEN_MS,
      nextChargeSec,
      buzz: state.buzz,
      buzzThreshold: BUZZ_THRESHOLD,
      goldenHourActive: goldenActive,
      goldenHourRemainingSec: goldenRemaining,
      goldenHourDurationSec: getGoldenHourDurationSeconds(state),
      goldenHourMult: getGoldenHourMultiplier(state),
      tapReward: income.total * TAP_REWARD_SECONDS,
    },
    activeBuff,
    daily: {
      claimable: daily.claimable,
      claimedToday: daily.claimedToday,
      today: daily.today,
      streak: daily.streak,
      nextStreak: daily.nextStreak,
      rewardPreview: daily.claimable ? income.total * daily.rewardSec : 0,
      rewardSec: daily.rewardSec,
    },
    event,
    prestige: {
      canAscend: balladsEarned >= 1 && state.runLifetimeGold >= neededRunGoldForAscend(state),
      balladsEarned,
      neededRunGold: neededRunGoldForAscend(state),
      balladThreshold: neededRunGoldForBallad(state),
      renownMult: getRenownMultiplier(state),
    },
    offlineCapSec: getOfflineCapSeconds(state),
    lastWelcome: state.lastWelcome,
    totals: { ...state.totals },
  };
}

/** The compact Work Status view drawn by OpenChamber itself. */
export function getStatusView(state: GameState, now: number): Record<string, unknown> {
  const snap = getSnapshot(state, now);
  const rankTitle = snap.rank.title;
  const percent = Math.round(snap.rank.progress * 100);
  const goldText = `${formatGold(snap.gold)} crowns · +${formatRate(snap.incomePerSec)}/s`;
  const actions: Array<Record<string, unknown>> = [{ kind: 'button', id: 'tap', label: 'Tap a round', variant: 'outline' }];
  if (snap.daily.claimable) actions.push({ kind: 'button', id: 'claim-daily', label: 'Claim daily pour', variant: 'default' });

  const rows: Array<Record<string, unknown>> = [
    {
      kind: 'line',
      id: 'tavern',
      label: 'Cask & Crown',
      dot: snap.keg.goldenHourActive ? 'success' : 'accent',
      content: { kind: 'text', text: goldText.slice(0, 200) },
      badge: { label: rankTitle.slice(0, 60), tone: snap.rank.final ? 'success' : 'accent' },
      tooltip: `${snap.game.activeTavernName} ${formatRate(snap.incomePerSec)}/s${snap.keg.goldenHourActive ? ' · Golden Hour' : ''}${snap.keg.goldenHourActive ? ` · ${formatDuration(snap.keg.goldenHourRemainingSec)} left` : ''}`.slice(0, 200),
      actions,
    },
    {
      kind: 'line',
      id: 'legend-path',
      label: 'Path to legend',
      content: { kind: 'bar', value: percent, tone: snap.rank.final ? 'success' : 'accent' },
      value: snap.rank.final ? 'Saga complete' : `${percent}%`,
      valueTone: snap.rank.final ? 'success' : 'accent',
      tooltip: snap.rank.nextTitle && snap.rank.nextThreshold
        ? `Next: ${snap.rank.nextTitle} at ${formatGold(snap.rank.nextThreshold)} career crowns`.slice(0, 200)
        : 'You are the greatest tavernkeeper in all existence.',
    },
  ];

  if (snap.event) {
    rows.push({ kind: 'note', id: 'traveller', text: 'A traveller waits at the door. Open the tavern to answer.', tone: 'info' });
  } else if (!snap.daily.claimedToday) {
    rows.push({ kind: 'note', id: 'daily', text: `Daily first pour ready${snap.daily.nextStreak > 1 ? ` · streak ${snap.daily.nextStreak}` : ''}.`, tone: 'muted' });
  }

  let summary = `${formatGold(snap.gold)} crowns · ${rankTitle}`;
  if (summary.length > 60) summary = summary.slice(0, 60).trim();
  return { rows, summary };
}
