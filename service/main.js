// service/main.ts
import http from "node:http";
import os from "node:os";
import path2 from "node:path";

// service/core.ts
import fs from "node:fs";
import path from "node:path";

// shared/format.ts
var MAX_NAMED_VALUE = 1e66;
var DENOMINATIONS = [
  [" vigintillion", 1e63],
  [" novemdecillion", 1e60],
  [" octodecillion", 1e57],
  [" septendecillion", 1e54],
  [" sexdecillion", 1e51],
  [" quindecillion", 1e48],
  [" quattuordecillion", 1e45],
  [" tredecillion", 1e42],
  [" duodecillion", 1e39],
  [" undecillion", 1e36],
  [" decillion", 1e33],
  [" nonillion", 1e30],
  [" octillion", 1e27],
  [" septillion", 1e24],
  [" sextillion", 1e21],
  [" quintillion", 1000000000000000000],
  [" quadrillion", 1000000000000000],
  ["T", 1000000000000],
  ["B", 1e9],
  ["M", 1e6],
  ["K", 1000]
];
function compactParts(value, decimalsSmall) {
  if (!Number.isFinite(value))
    return "—";
  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);
  if (abs < 1000) {
    const rounded = decimalsSmall ? Math.round(abs * 10) / 10 : Math.floor(abs);
    return `${sign}${rounded}`;
  }
  if (abs > MAX_NAMED_VALUE)
    return `${sign}${abs.toExponential(2)}`;
  for (const [suffix, unit] of DENOMINATIONS) {
    if (abs >= unit) {
      const scaled = abs / unit;
      const digits = scaled < 10 ? 2 : scaled < 100 ? 1 : 0;
      return `${sign}${scaled.toFixed(digits)}${suffix}`;
    }
  }
  return `${sign}${abs}`;
}
function formatGold(value) {
  if (!Number.isFinite(value))
    return "—";
  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);
  if (abs < 1000)
    return `${sign}${Math.floor(abs)}`;
  return compactParts(value, false);
}
function formatRate(value) {
  return compactParts(value, true);
}
function formatDuration(seconds) {
  if (!Number.isFinite(seconds))
    return "—";
  const s = Math.max(0, Math.floor(seconds));
  if (s < 60)
    return `${s}s`;
  if (s < 3600) {
    const minutes = Math.floor(s / 60);
    const rest = s % 60;
    return rest > 0 ? `${minutes}m ${rest}s` : `${minutes}m`;
  }
  if (s < 86400) {
    const hours = Math.floor(s / 3600);
    const minutes = Math.floor(s % 3600 / 60);
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }
  const days = Math.floor(s / 86400);
  const hours = Math.floor(s % 86400 / 3600);
  return hours > 0 ? `${days}d ${hours}h` : `${days}d`;
}

// shared/engine.ts
var GAME_TITLE = "Cask & Crown";
var TAVERN_NAME = "The Cask & Crown";
var STATE_VERSION = 1;
var KEG_REGEN_MS = 25000;
var BASE_MAX_CHARGES = 3;
var TAP_REWARD_SECONDS = 15;
var BUZZ_PER_TAP = 1;
var BUZZ_THRESHOLD = 10;
var GOLDEN_HOUR_BASE_SECONDS = 45;
var GOLDEN_HOUR_CAP_SECONDS = 180;
var BASE_OFFLINE_CAP_SECONDS = 24 * 3600;
var DAILY_REWARD_SECONDS = 180;
var DAILY_STREAK_MAX = 7;
var EVENT_FIRST_DELAY_MS = 60000;
var EVENT_INTERVAL_MS = 240000;
var EVENT_EXPIRE_MS = 180000;
var EVENT_COOLDOWN_MS = 180000;
var PRESTIGE_BASE = 500000;
var PRESTIGE_EXPONENT = 0.58;
var PRESTIGE_CAREER_FRACTION = 0.1;
var BALLAD_PASSIVE_BONUS = 1;
var FACILITIES = [
  { id: "taproom", name: "Taproom", blurb: "A sturdy bar and a row of stools. The heart of every pour.", icon: "facility-taproom", baseOutput: 2, baseCost: 20, growth: 1.9, unlockAt: 0, startLevel: 1 },
  { id: "tables", name: "Courtyard Tables", blurb: "Benches under the eaves for travellers who want a seat with their ale.", icon: "facility-tables", baseOutput: 4, baseCost: 90, growth: 2, unlockAt: 120, startLevel: 0 },
  { id: "hearth", name: "Hearth Kitchen", blurb: "A wide stone hearth turns grain and roots into bowls of hearty stew.", icon: "facility-hearth", baseOutput: 8, baseCost: 300, growth: 2.1, unlockAt: 320, startLevel: 0 },
  { id: "brewery", name: "Brewery", blurb: "Copper kettles and oak vats keep a steady river of ale flowing.", icon: "facility-brewery", baseOutput: 16, baseCost: 900, growth: 2.2, unlockAt: 1500, startLevel: 0 },
  { id: "cellar", name: "Wine Cellar", blurb: "Cool stone racks age casks into wine worth a lord's purse.", icon: "facility-cellar", baseOutput: 32, baseCost: 2800, growth: 2.3, unlockAt: 7000, startLevel: 0 },
  { id: "banquet", name: "Banquet Hall", blurb: "Long tables, banners and a roaring fire for whole companies at once.", icon: "facility-banquet", baseOutput: 55, baseCost: 8500, growth: 2.4, unlockAt: 22000, startLevel: 0 },
  { id: "lodge", name: "Grand Lodge", blurb: "Private parlours, musicians and a courtyard stable for the realm's elite.", icon: "facility-lodge", baseOutput: 100, baseCost: 26000, growth: 2.5, unlockAt: 70000, startLevel: 0 },
  { id: "pavilion", name: "Royal Pavilion", blurb: "A palace of feast and festival built beside your humble taproom.", icon: "facility-pavilion", baseOutput: 180, baseCost: 80000, growth: 2.6, unlockAt: 250000, startLevel: 0 },
  { id: "gallery", name: "Gilded Gallery", blurb: "A hall hung with golden tapestries where wealthy patrons linger over rare pours.", icon: "facility-gallery", baseOutput: 260, baseCost: 250000, growth: 2.65, unlockAt: 1e6, startLevel: 0 },
  { id: "conservatory", name: "Crown Conservatory", blurb: "Glass domes, rare orchards and court musicians keep the crown’s guests pouring all evening.", icon: "facility-conservatory", baseOutput: 360, baseCost: 800000, growth: 2.7, unlockAt: 5000000, startLevel: 0 },
  { id: "menagerie", name: "Royal Menagerie", blurb: "A grand court of taprooms and parlours built for visiting lords and their whole households.", icon: "facility-menagerie", baseOutput: 500, baseCost: 2600000, growth: 2.75, unlockAt: 25000000, startLevel: 0 },
  { id: "observatory", name: "Starlit Observatory", blurb: "A tower-top feast hall where travelling astronomers and poets toast the night sky.", icon: "facility-observatory", baseOutput: 680, baseCost: 8500000, growth: 2.8, unlockAt: 1e8, startLevel: 0 },
  { id: "sanctum", name: "Celestial Sanctum", blurb: "A floating hall of lanterns and silver casks for guests who have outgrown mortal taverns.", icon: "facility-sanctum", baseOutput: 900, baseCost: 28000000, growth: 2.85, unlockAt: 500000000, startLevel: 0 },
  { id: "realmhall", name: "Realm-Spanning Hall", blurb: "Rooms that open onto every kingdom at once; stewards pour for a thousand tables.", icon: "facility-realmhall", baseOutput: 1200, baseCost: 95000000, growth: 2.9, unlockAt: 2000000000, startLevel: 0 },
  { id: "chronicle", name: "Hall of Eternal Legends", blurb: "Every tale ever told about your alehouse becomes a banquet in this living hall.", icon: "facility-chronicle", baseOutput: 1600, baseCost: 320000000, growth: 2.95, unlockAt: 10000000000, startLevel: 0 },
  { id: "infinity", name: "Pavilion of All Existence", blurb: "A palace beyond the horizon where every patron who ever lived raises a cup to your name.", icon: "facility-infinity", baseOutput: 2200, baseCost: 1100000000, growth: 3, unlockAt: 100000000000, startLevel: 0 },
  { id: "cosmic", name: "Banquet of the Cosmos", blurb: "Long tables set across constellations, lit by stars and poured from comet casks.", icon: "facility-cosmic", baseOutput: 2900, baseCost: 4000000000, growth: 3.05, unlockAt: 1000000000000, startLevel: 0 },
  { id: "quantum", name: "Cellar of Infinite Vintages", blurb: "A cellar with a barrel for every possible year, aged in parallel until each pour is perfect.", icon: "facility-quantum", baseOutput: 3800, baseCost: 15000000000, growth: 3.1, unlockAt: 10000000000000, startLevel: 0 },
  { id: "multiverse", name: "Hall of Every Feast", blurb: "Every feast that could ever happen, served side by side in one impossibly wide hall.", icon: "facility-multiverse", baseOutput: 5000, baseCost: 50000000000, growth: 3.15, unlockAt: 100000000000000, startLevel: 0 },
  { id: "existence", name: "Tavern of All Existence", blurb: "A single taproom that contains every alehouse, every patron and every pour ever imagined.", icon: "facility-existence", baseOutput: 6800, baseCost: 180000000000, growth: 3.2, unlockAt: 1000000000000000, startLevel: 0 },
  { id: "beyond", name: "Pantry Beyond Time", blurb: "Casks that pour before they are tapped; kitchens that cook tomorrow’s feast yesterday.", icon: "facility-beyond", baseOutput: 9000, baseCost: 600000000000, growth: 3.25, unlockAt: 10000000000000000, startLevel: 0 },
  { id: "singularity", name: "The First Pour Singularity", blurb: "All taverns, all feasts and all ages pour into one infinite tankard.", icon: "facility-singularity", baseOutput: 12000, baseCost: 2000000000000, growth: 3.3, unlockAt: 100000000000000000, startLevel: 0 },
  { id: "eternalhall", name: "The Eternal Taproom", blurb: "The taproom that always was and always will be; its doors open onto every existence.", icon: "facility-eternalhall", baseOutput: 16000, baseCost: 8000000000000, growth: 3.35, unlockAt: 1000000000000000000, startLevel: 0 }
];
var STAFF = [
  { id: "tapster", name: "Tapsters", blurb: "Quick hands behind the bar pour more rounds every hour.", icon: "staff-tapster", effect: 0.06, baseCost: 85, growth: 1.9, unlockAt: 0 },
  { id: "cook", name: "Cooks", blurb: "A busy kitchen serves every patron faster and fuller.", icon: "staff-cook", effect: 0.08, baseCost: 260, growth: 2, unlockAt: 180 },
  { id: "minstrel", name: "Minstrels", blurb: "Music keeps cups raised and feet tapping.", icon: "staff-minstrel", effect: 0.1, baseCost: 520, growth: 2.1, unlockAt: 600 },
  { id: "steward", name: "Stewards", blurb: "One trusted keeper runs the books, the stores and the doors.", icon: "staff-steward", effect: 0.14, baseCost: 1800, growth: 2.2, unlockAt: 2500 },
  { id: "ambassador", name: "Royal Ambassadors", blurb: "Silver-tongued hosts turn every passing traveller into a devoted patron.", icon: "staff-ambassador", effect: 0.08, baseCost: 8500, growth: 2.35, unlockAt: 25000 },
  { id: "brewmaster", name: "Master Brewers", blurb: "Whole guilds of brewers keep copper kettles singing day and night.", icon: "staff-brewmaster", effect: 0.1, baseCost: 38000, growth: 2.45, unlockAt: 1e5 },
  { id: "orchestrator", name: "Feast Orchestrators", blurb: "A team that plans every banquet, dance and royal visit down to the last mug.", icon: "staff-orchestrator", effect: 0.12, baseCost: 220000, growth: 2.55, unlockAt: 1e6 },
  { id: "archsteward", name: "Arch-Stewards", blurb: "Keepers of the entire estate, balancing ledgers across a dozen halls at once.", icon: "staff-archsteward", effect: 0.14, baseCost: 1600000, growth: 2.65, unlockAt: 1e7 },
  { id: "cosmichost", name: "Cosmic Hosts", blurb: "Guides from the constellations pour welcome cups to guests from other worlds.", icon: "staff-cosmichost", effect: 0.16, baseCost: 12000000, growth: 2.75, unlockAt: 1e8 },
  { id: "legendkeeper", name: "Legend Keepers", blurb: "Chroniclers who turn every pour into a tale that fills every hall in creation.", icon: "staff-legendkeeper", effect: 0.18, baseCost: 90000000, growth: 2.85, unlockAt: 1e9 },
  { id: "eternalsteward", name: "Eternal Stewards", blurb: "Stewards drawn from every age of existence keep the eternal taproom flowing.", icon: "staff-eternalsteward", effect: 0.2, baseCost: 650000000, growth: 2.95, unlockAt: 10000000000 },
  { id: "transcendent", name: "Stewards of All Existence", blurb: "Hosts beyond time who pour for every patron who ever lived or ever will.", icon: "staff-transcendent", effect: 0.24, baseCost: 5000000000, growth: 3.05, unlockAt: 100000000000 }
];
var MENU = [
  { id: "ale", name: "House Ale", blurb: "Frothy, honest and poured by the tankard.", icon: "menu-ale", mult: 1, cost: 0, unlockAt: 0, startUnlocked: true },
  { id: "mead", name: "Honey Mead", blurb: "Sweet golden mead from the village hives.", icon: "menu-mead", mult: 1.08, cost: 160, unlockAt: 0, startUnlocked: false },
  { id: "stew", name: "Hearty Stew", blurb: "A bowl that warms the bones on a cold road.", icon: "menu-stew", mult: 1.08, cost: 600, unlockAt: 300, startUnlocked: false },
  { id: "mulled", name: "Mulled Wine", blurb: "Spiced wine simmered over the hearth fire.", icon: "menu-mulled", mult: 1.1, cost: 2000, unlockAt: 1000, startUnlocked: false },
  { id: "feast", name: "Roast Feast", blurb: "Whole joints of meat carved at the table.", icon: "menu-feast", mult: 1.12, cost: 6000, unlockAt: 3500, startUnlocked: false },
  { id: "pastries", name: "Spiced Pastries", blurb: "Honeyed pies and almond tarts for a second helping.", icon: "menu-pastries", mult: 1.12, cost: 15000, unlockAt: 9000, startUnlocked: false },
  { id: "wine", name: "Fine Wine", blurb: "Vintages sealed in wax and served in silver cups.", icon: "menu-wine", mult: 1.14, cost: 40000, unlockAt: 25000, startUnlocked: false },
  { id: "banquet", name: "Royal Banquet", blurb: "A full course for crowned heads and their retinues.", icon: "menu-banquet", mult: 1.16, cost: 120000, unlockAt: 60000, startUnlocked: false },
  { id: "vintage", name: "Legendary Vintage", blurb: "A cask of ages whose name is whispered in every hall.", icon: "menu-vintage", mult: 1.2, cost: 350000, unlockAt: 150000, startUnlocked: false },
  { id: "gilded", name: "Gilded Ale", blurb: "House ale poured from gold-leaf tankards, served only to patrons with a royal purse.", icon: "menu-gilded", mult: 1.08, cost: 1100000, unlockAt: 500000, startUnlocked: false },
  { id: "ambrosia", name: "Ambrosia of the Court", blurb: "A honeyed cordial said to be served at the court of every crowned head.", icon: "menu-ambrosia", mult: 1.09, cost: 4000000, unlockAt: 2000000, startUnlocked: false },
  { id: "elixir", name: "Elixir of Ages", blurb: "A barrel aged in every year of history at once; one sip tastes like a lifetime.", icon: "menu-elixir", mult: 1.1, cost: 14000000, unlockAt: 7000000, startUnlocked: false },
  { id: "stellar", name: "Stellar Vintage", blurb: "Vintages pressed from starlight grapes, chilled by comet tails.", icon: "menu-stellar", mult: 1.11, cost: 55000000, unlockAt: 25000000, startUnlocked: false },
  { id: "cosmic", name: "Cosmic Feast", blurb: "A feast course drawn from the skies, served in dishes carved from moons.", icon: "menu-cosmic", mult: 1.12, cost: 220000000, unlockAt: 1e8, startUnlocked: false },
  { id: "timeless", name: "Timeless Banquet", blurb: "A banquet that has already been eaten and is still being served, endlessly.", icon: "menu-timeless", mult: 1.13, cost: 900000000, unlockAt: 400000000, startUnlocked: false },
  { id: "existential", name: "Banquet of All Existence", blurb: "Every dish that could exist appears on one table, served to every guest ever born.", icon: "menu-existential", mult: 1.14, cost: 4000000000, unlockAt: 2000000000, startUnlocked: false },
  { id: "eternal", name: "Eternal First Pour", blurb: "The first mug ever poured, refilled forever with ale from the dawn of creation.", icon: "menu-eternal", mult: 1.15, cost: 25000000000, unlockAt: 10000000000, startUnlocked: false },
  { id: "infinite", name: "Infinite Feast", blurb: "A feast with no last course and no closing hour; guests arrive from every possible world.", icon: "menu-infinite", mult: 1.16, cost: 150000000000, unlockAt: 100000000000, startUnlocked: false },
  { id: "absolute", name: "Absolute Vintage", blurb: "The wine that defines wine across all creation, sealed in a cask older than time.", icon: "menu-absolute", mult: 1.18, cost: 900000000000, unlockAt: 1000000000000, startUnlocked: false }
];
var FAME = [
  { id: "sign", name: "Hanging Sign", blurb: "A painted board and a creaking bracket announce your door.", icon: "fame-sign", effect: 0.06, baseCost: 35, growth: 1.9, unlockAt: 0 },
  { id: "gossip", name: "Word of Mouth", blurb: "Serving wenches and grateful travellers spread your name.", icon: "fame-gossip", effect: 0.08, baseCost: 110, growth: 2, unlockAt: 80 },
  { id: "ballads", name: "Minstrel Ballads", blurb: "Songs about your alehouse are sung from village to village.", icon: "fame-ballads", effect: 0.1, baseCost: 380, growth: 2.1, unlockAt: 400 },
  { id: "road", name: "Merchant Road", blurb: "Caravans turn off the highway to water their horses at your trough.", icon: "fame-road", effect: 0.12, baseCost: 1200, growth: 2.2, unlockAt: 1800 },
  { id: "festival", name: "Annual Festival", blurb: "A week of dances, roast meat and banners draws the whole valley.", icon: "fame-festival", effect: 0.16, baseCost: 4200, growth: 2.3, unlockAt: 6000 },
  { id: "charter", name: "Royal Charter", blurb: "A wax seal names your tavern as a place fit for the crown.", icon: "fame-charter", effect: 0.2, baseCost: 19000, growth: 2.4, unlockAt: 20000 },
  { id: "legend", name: "Living Legend", blurb: "Travellers speak of your taproom as though you were already a figure from old tales.", icon: "fame-legend", effect: 0.08, baseCost: 110000, growth: 2.5, unlockAt: 1e5 },
  { id: "chronicle", name: "Realm Chronicles", blurb: "Every court scribe records your feasts, so distant lords seek out your door.", icon: "fame-chronicle", effect: 0.1, baseCost: 360000, growth: 2.55, unlockAt: 500000 },
  { id: "myth", name: "Myths of Ages", blurb: "Your alehouse becomes a story told in every age, from village fires to royal halls.", icon: "fame-myth", effect: 0.12, baseCost: 1300000, growth: 2.65, unlockAt: 2000000 },
  { id: "cosmicrenown", name: "Cosmic Renown", blurb: "Constellations rearrange themselves around your banner, and star-guests arrive for supper.", icon: "fame-cosmicrenown", effect: 0.15, baseCost: 6500000, growth: 2.75, unlockAt: 1e7 },
  { id: "eternalfame", name: "Eternal Renown", blurb: "Every generation remembers your name before it is born, and arrives at opening hour.", icon: "fame-eternalfame", effect: 0.18, baseCost: 32000000, growth: 2.85, unlockAt: 50000000 },
  { id: "existrenown", name: "Renown of All Existence", blurb: "All worlds know your sign, your ale and your welcome; travellers cross creation for a mug.", icon: "fame-existrenown", effect: 0.22, baseCost: 160000000, growth: 2.95, unlockAt: 250000000 },
  { id: "transcend", name: "Transcendent Renown", blurb: "Your name rings through every reality and beyond, calling guests from outside existence.", icon: "fame-transcend", effect: 0.28, baseCost: 800000000, growth: 3.05, unlockAt: 1e9 }
];
var PERKS = [
  { id: "eternalTaproom", name: "Eternal Taproom", blurb: "Every ballad sung about you adds 12% more to the ballad bonus of every pour per level.", icon: "perk-eternal", effect: 0.12, baseCost: 1, growth: 2, maxLevel: 25 },
  { id: "patronMemory", name: "Patron Memory", blurb: "Patrons keep pouring while you are away. Adds 12 hours to the offline welcome per level.", icon: "perk-memory", effect: 12, baseCost: 2, growth: 2, maxLevel: 8 },
  { id: "overflowingCasks", name: "Overflowing Casks", blurb: "Extra fresh casks by the door. Adds one keg charge per level.", icon: "perk-casks", effect: 1, baseCost: 2, growth: 2, maxLevel: 6 },
  { id: "longGoldenHour", name: "Long Golden Hour", blurb: "A rush of golden trade lasts 10 seconds longer per level.", icon: "perk-golden", effect: 10, baseCost: 2, growth: 2, maxLevel: 10 },
  { id: "royalRenown", name: "Royal Renown", blurb: "Each passing of the crown earns 10% more ballads per level.", icon: "perk-renown", effect: 0.1, baseCost: 3, growth: 2, maxLevel: 8 },
  { id: "legendaryCellar", name: "Legendary Cellar", blurb: "A cellar stocked for kings multiplies your menu value by 6% per level.", icon: "perk-cellar", effect: 0.06, baseCost: 4, growth: 2, maxLevel: 20 },
  { id: "goldenLegacy", name: "Golden Legacy", blurb: "Golden Hour pours an extra 25% crowns per level, from double up to fourfold.", icon: "perk-legacy", effect: 0.25, baseCost: 4, growth: 2, maxLevel: 8 }
];
var RANKS = [
  { title: "Humble Alekeeper", threshold: 0 },
  { title: "Village Favorite", threshold: 2500 },
  { title: "Roadside Host", threshold: 12000 },
  { title: "Town Patron", threshold: 50000 },
  { title: "Guild Master", threshold: 250000 },
  { title: "Merchant Baron", threshold: 1e6 },
  { title: "Court Purveyor", threshold: 5000000 },
  { title: "Royal Tavernkeeper", threshold: 25000000 },
  { title: "Mythic Host", threshold: 1e8 },
  { title: "Cosmic Sovereign", threshold: 500000000 },
  { title: "Celestial Host", threshold: 2000000000 },
  { title: "Eternal Legend", threshold: 10000000000 },
  { title: "Crown of Ages", threshold: 100000000000 },
  { title: "Lord of Endless Tables", threshold: 1000000000000 },
  { title: "Architect of Infinite Feasts", threshold: 10000000000000 },
  { title: "Keeper of the Bottomless Cellar", threshold: 100000000000000 },
  { title: "Emperor of All Ale", threshold: 1000000000000000 },
  { title: "Dynasty of the Golden Cask", threshold: 10000000000000000 },
  { title: "Saga of the First Pour", threshold: 100000000000000000 },
  { title: "Tavernkeeper of the Void", threshold: 1000000000000000000 },
  { title: "Host of the Cosmic Inn", threshold: 10000000000000000000 },
  { title: "Steward of All Creation", threshold: 100000000000000000000 },
  { title: "Sovereign of Every Age", threshold: 200000000000000000000 },
  { title: "Overlord of All Realms", threshold: 500000000000000000000 },
  { title: "Greatest Tavernkeeper in All Existence", threshold: 1e21 }
];
var TAVERNS = [
  { id: "cottage", name: "Storybook Gabled Cottage", blurb: "A crooked-roofed timber cottage with glowing windows, flower boxes and chimney smoke. Every saga begins here.", scene: "tavern-a", unlockAt: 0, cost: 0, bonus: 0 },
  { id: "mill", name: "River Mill Tavern", blurb: "A timber mill beside a sunset river, with a turning waterwheel, stone bridge and moored lantern boat.", scene: "tavern-d", unlockAt: 250000, cost: 150000, bonus: 0.06 },
  { id: "keep", name: "Regal Stone Guildhall Keep", blurb: "A fortified stone guildhall with corner towers, crimson banners, stained glass and an arcane fountain.", scene: "tavern-b", unlockAt: 5000000, cost: 2500000, bonus: 0.08 },
  { id: "treehouse", name: "Oakheart Treehouse Tavern", blurb: "A lantern-lit cabin perched in an ancient oak with carved trunk windows, a wooden deck and glowing crystals.", scene: "tavern-c", unlockAt: 1e8, cost: 50000000, bonus: 0.1 },
  { id: "observatory", name: "Celestial Observatory Tavern", blurb: "A copper-domed observatory tower with a telescope, floating lanterns, crystal gardens and auroras beneath a sea of clouds.", scene: "tavern-e", unlockAt: 100000000000000000, cost: 1000000000000, bonus: 0.14 }
];
var EVENTS = [
  {
    id: "caravan-feast",
    title: "A merchant caravan stops at your gate",
    flavor: "Dusty traders, tired horses and a captain with a heavy purse. They want a hot meal before dusk.",
    choices: [
      { id: "feast", label: "Roast a feast for them", hint: "Spend some crowns, earn goodwill and a long income boost.", costSec: 45, rewardSec: 120, buffMult: 1.4, buffSec: 300 },
      { id: "simple", label: "Serve bread and ale", hint: "Quick and cheap: a small reward and a short boost.", rewardSec: 55, buffMult: 1.15, buffSec: 240 },
      { id: "onward", label: "Wave them down the road", hint: "Take the small toll and keep the kitchen quiet.", rewardSec: 20 }
    ]
  },
  {
    id: "harvest-dance",
    title: "The village harvest dance needs a host",
    flavor: "The farmers have cleared the fields and want music, lanterns and a place to dance.",
    choices: [
      { id: "sponsor", label: "Sponsor the dance", hint: "Pay for lanterns and musicians; your hall fills with grateful neighbours.", costSec: 60, buffMult: 1.35, buffSec: 600 },
      { id: "tune", label: "Play a tune yourself", hint: "A modest reward and a short evening boost.", rewardSec: 25, buffMult: 1.1, buffSec: 300 },
      { id: "skip", label: "Let the barn host it", hint: "Send a barrel of ale and take a small courtesy payment.", rewardSec: 10 }
    ]
  },
  {
    id: "royal-courier",
    title: "A royal courier arrives with sealed dispatches",
    flavor: "A rider in crown livery wants a bed, a bath and something better than common ale.",
    choices: [
      { id: "banquet", label: "Treat them like royalty", hint: "Spend generously, earn a rich reward and a lasting boost.", costSec: 90, rewardSec: 80, buffMult: 1.5, buffSec: 900 },
      { id: "bed", label: "Give a warm bed and ale", hint: "A solid reward for a solid welcome.", rewardSec: 70 },
      { id: "quiet", label: "Serve quietly and ask nothing", hint: "Keep your curiosity to yourself and take the modest tip.", rewardSec: 25 }
    ]
  },
  {
    id: "hop-blight",
    title: "Hop blight has struck the valley stores",
    flavor: "A merchant warns that tomorrow's hops will be scarce and dear. Your casks still hold enough for today.",
    choices: [
      { id: "buy", label: "Buy fresh hops before prices rise", hint: "Pay now to keep the ale flowing without interruption.", costSec: 65 },
      { id: "honey", label: "Switch to local honey mead", hint: "No coin lost, but the unfamiliar brew slows trade for a few minutes.", buffMult: 0.9, buffSec: 240 },
      { id: "ride", label: "Ride it out with what you have", hint: "Lose some stock value when the weaker casks run dry.", lossSec: 20 }
    ]
  },
  {
    id: "minstrel-ballad",
    title: "A travelling minstrel offers a ballad for your alehouse",
    flavor: "The lute is tuned and the minstrel has a quick pen. A song sung in every hall could fill your benches.",
    choices: [
      { id: "commission", label: "Commission the ballad", hint: "Pay for a long ballad; the song brings patrons for a long while.", costSec: 70, buffMult: 1.25, buffSec: 1200 },
      { id: "sing", label: "Sing your own chorus", hint: "A cheerful little song, a small reward and a short boost.", rewardSec: 20, buffMult: 1.12, buffSec: 480 },
      { id: "decline", label: "Send the minstrel onward", hint: "Take a modest fee for ale and board.", rewardSec: 15 }
    ]
  },
  {
    id: "noble-invite",
    title: "A neighbouring lord invites your tavern to cater a gathering",
    flavor: "A steward arrives with a sealed invitation and a list of guests twice the size of your common room.",
    choices: [
      { id: "accept", label: "Cater the gathering", hint: "Spend on supplies and roast; earn a large reward and a steady boost.", costSec: 40, rewardSec: 110, buffMult: 1.3, buffSec: 720 },
      { id: "gift", label: "Send a gift of ale instead", hint: "Spend a little and plant goodwill that lasts longer.", costSec: 35, buffMult: 1.2, buffSec: 1080 },
      { id: "decline", label: "Politely decline", hint: "Keep the kitchen calm and accept a small courtesy payment.", rewardSec: 10 }
    ]
  },
  {
    id: "brewmaster",
    title: "A wandering brewmaster asks to taste your casks",
    flavor: "His cloak smells of oak and malt. He claims his recipes could make your ale the talk of the road.",
    choices: [
      { id: "hire", label: "Hire them for a tasting", hint: "Pay for a tasting session; earn a modest reward and a lasting boost.", costSec: 50, rewardSec: 30, buffMult: 1.25, buffSec: 900 },
      { id: "trade", label: "Trade recipes over a mug", hint: "A fair reward and a short boost for the new brew.", rewardSec: 45, buffMult: 1.1, buffSec: 360 },
      { id: "decline", label: "Keep your secrets", hint: "Take a small fee for the mug and send him onward.", rewardSec: 15 }
    ]
  }
];
function allZeros(defs) {
  const out = {};
  for (const def of defs)
    out[def.id] = 0;
  return out;
}
function createInitialState(now) {
  const facilities = allZeros(FACILITIES);
  facilities.taproom = 1;
  const menu = allZeros(MENU);
  menu.ale = 1;
  const taverns = {};
  for (const def of TAVERNS)
    taverns[def.id] = def.id === "cottage";
  const state = {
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
    activeTavern: "cottage",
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
    totals: { taps: 0, goldenHours: 0, dailyClaims: 0, eventsAnswered: 0 }
  };
  return state;
}
function normalizeState(raw, now) {
  const fresh = createInitialState(now);
  if (!raw || typeof raw !== "object")
    return fresh;
  const r = raw;
  if (r.version !== STATE_VERSION) {}
  const state = fresh;
  const num = (v, fallback) => typeof v === "number" && Number.isFinite(v) ? v : fallback;
  state.createdAt = num(r.createdAt, now);
  state.lastAccruedAt = num(r.lastAccruedAt, now);
  state.gold = Math.max(0, num(r.gold, 0));
  state.runLifetimeGold = Math.max(0, num(r.runLifetimeGold, 0));
  state.totalLifetimeGold = Math.max(0, num(r.totalLifetimeGold, 0));
  state.ballads = Math.max(0, Math.floor(num(r.ballads, 0)));
  state.balladsTotalEarned = Math.max(0, Math.floor(num(r.balladsTotalEarned, 0)));
  state.ascensions = Math.max(0, Math.floor(num(r.ascensions, 0)));
  if (r.facilities && typeof r.facilities === "object") {
    for (const def of FACILITIES)
      state.facilities[def.id] = Math.max(def.startLevel, Math.floor(num(r.facilities[def.id], def.startLevel)));
  }
  if (r.staff && typeof r.staff === "object") {
    for (const def of STAFF)
      state.staff[def.id] = Math.max(0, Math.floor(num(r.staff[def.id], 0)));
  }
  if (r.menu && typeof r.menu === "object") {
    for (const def of MENU) {
      const v = num(r.menu[def.id], def.startUnlocked ? 1 : 0);
      state.menu[def.id] = v > 0 ? 1 : 0;
    }
    state.menu.ale = 1;
  }
  if (r.fame && typeof r.fame === "object") {
    for (const def of FAME)
      state.fame[def.id] = Math.max(0, Math.floor(num(r.fame[def.id], 0)));
  }
  if (r.perks && typeof r.perks === "object") {
    for (const def of PERKS) {
      const level = Math.max(0, Math.floor(num(r.perks[def.id], 0)));
      state.perks[def.id] = Math.min(def.maxLevel, level);
    }
  }
  if (r.taverns && typeof r.taverns === "object") {
    for (const def of TAVERNS) {
      state.taverns[def.id] = Boolean(r.taverns[def.id]);
    }
  }
  state.taverns.cottage = true;
  const activeRaw = typeof r.activeTavern === "string" ? r.activeTavern : "cottage";
  state.activeTavern = state.taverns[activeRaw] && TAVERNS.some((def) => def.id === activeRaw) ? activeRaw : "cottage";
  state.kegCharges = Math.min(getMaxCharges(state), Math.max(0, Math.floor(num(r.kegCharges, BASE_MAX_CHARGES))));
  state.kegRegenAt = num(r.kegRegenAt, now);
  state.buzz = Math.min(BUZZ_THRESHOLD, Math.max(0, Math.floor(num(r.buzz, 0))));
  state.goldenHourUntil = Math.max(0, num(r.goldenHourUntil, 0));
  if (r.activeBuff && typeof r.activeBuff === "object") {
    const b = r.activeBuff;
    state.activeBuff = { label: typeof b.label === "string" ? b.label : "Festival boost", mult: num(b.mult, 1), until: num(b.until, 0) };
  } else
    state.activeBuff = null;
  state.lastEventDefId = typeof r.lastEventDefId === "string" ? r.lastEventDefId : null;
  if (r.activeEvent && typeof r.activeEvent === "object") {
    const e = r.activeEvent;
    if (typeof e.defId === "string" && EVENTS.some((d) => d.id === e.defId)) {
      state.activeEvent = { defId: e.defId, spawnedAt: num(e.spawnedAt, now), expiresAt: num(e.expiresAt, now + EVENT_EXPIRE_MS) };
    }
  }
  state.nextEventAt = num(r.nextEventAt, now + EVENT_FIRST_DELAY_MS);
  if (r.daily && typeof r.daily === "object") {
    const d = r.daily;
    state.daily = {
      lastClaimDate: typeof d.lastClaimDate === "string" ? d.lastClaimDate : null,
      streak: Math.max(0, Math.min(DAILY_STREAK_MAX, Math.floor(num(d.streak, 0))))
    };
  }
  if (r.lastWelcome && typeof r.lastWelcome === "object") {
    const w = r.lastWelcome;
    state.lastWelcome = {
      secondsAway: num(w.secondsAway, 0),
      earned: num(w.earned, 0),
      capped: Boolean(w.capped),
      at: num(w.at, now)
    };
  }
  if (r.totals && typeof r.totals === "object") {
    const t = r.totals;
    state.totals = {
      taps: Math.max(0, Math.floor(num(t.taps, 0))),
      goldenHours: Math.max(0, Math.floor(num(t.goldenHours, 0))),
      dailyClaims: Math.max(0, Math.floor(num(t.dailyClaims, 0))),
      eventsAnswered: Math.max(0, Math.floor(num(t.eventsAnswered, 0)))
    };
  }
  return state;
}
function getPerkLevel(state, id) {
  return state.perks[id] ?? 0;
}
function getMaxCharges(state) {
  return BASE_MAX_CHARGES + Math.min(6, getPerkLevel(state, "overflowingCasks"));
}
function getGoldenHourDurationSeconds(state) {
  return GOLDEN_HOUR_BASE_SECONDS + Math.min(10, getPerkLevel(state, "longGoldenHour")) * 10;
}
function getGoldenHourMultiplier(state) {
  return 2 + Math.min(8, getPerkLevel(state, "goldenLegacy")) * 0.25;
}
function getOfflineCapSeconds(state) {
  return BASE_OFFLINE_CAP_SECONDS + Math.min(8, getPerkLevel(state, "patronMemory")) * 12 * 3600;
}
function getRenownMultiplier(state) {
  return 1 + Math.min(8, getPerkLevel(state, "royalRenown")) * 0.1;
}
function getMenuPerkMultiplier(state) {
  return 1 + Math.min(20, getPerkLevel(state, "legendaryCellar")) * 0.06;
}
function getBalladMultiplier(state) {
  return 1 + BALLAD_PASSIVE_BONUS * Math.sqrt(state.balladsTotalEarned) * (1 + 0.12 * Math.min(25, getPerkLevel(state, "eternalTaproom")));
}
function tavernMultiplier(state) {
  let mult = 1;
  for (const def of TAVERNS) {
    if (state.taverns[def.id])
      mult += def.bonus;
  }
  return mult;
}
function nextCost(baseCost, growth, level) {
  return Math.ceil(baseCost * Math.pow(growth, level));
}
function facilityOutput(state) {
  let out = 0;
  for (const def of FACILITIES)
    out += def.baseOutput * (state.facilities[def.id] ?? 0);
  return out;
}
function staffMultiplier(state) {
  let mult = 1;
  for (const def of STAFF)
    mult += def.effect * (state.staff[def.id] ?? 0);
  return mult;
}
function menuMultiplier(state) {
  let mult = 1;
  for (const def of MENU) {
    if ((state.menu[def.id] ?? 0) > 0)
      mult *= def.mult;
  }
  return mult * getMenuPerkMultiplier(state);
}
function fameMultiplier(state) {
  let mult = 1;
  for (const def of FAME)
    mult += def.effect * (state.fame[def.id] ?? 0);
  return mult;
}
function baseIncome(state) {
  return facilityOutput(state) * staffMultiplier(state) * menuMultiplier(state) * fameMultiplier(state) * getBalladMultiplier(state) * tavernMultiplier(state);
}
function computeIncome(state, now) {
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
    total: base * goldenHourMult * buffMult
  };
}
function computeBalladsEarned(state) {
  if (state.runLifetimeGold <= 0)
    return 0;
  const raw = Math.pow(state.runLifetimeGold / PRESTIGE_BASE, PRESTIGE_EXPONENT) * getRenownMultiplier(state);
  return Math.floor(raw);
}
function neededRunGoldForAscend(state) {
  const careerBeforeRun = Math.max(0, state.totalLifetimeGold - state.runLifetimeGold);
  return Math.max(PRESTIGE_BASE, Math.ceil(careerBeforeRun * PRESTIGE_CAREER_FRACTION));
}
function neededRunGoldForBallad(state) {
  const bonus = getRenownMultiplier(state);
  return Math.ceil(PRESTIGE_BASE * Math.pow(1 / bonus, 1 / PRESTIGE_EXPONENT));
}
function localDateString(now) {
  const d = new Date(now);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function dayNumber(date) {
  const [y, m, d] = date.split("-").map((part) => Number(part));
  if (!y || !m || !d)
    return NaN;
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
}
function dailyClaimState(state, now) {
  const today = localDateString(now);
  const last = state.daily.lastClaimDate;
  const claimedToday = last === today;
  let nextStreak = 1;
  if (!claimedToday) {
    if (!last)
      nextStreak = 1;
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
    rewardSec: claimedToday ? 0 : DAILY_REWARD_SECONDS * nextStreak
  };
}
function hydrateEventChoice(state, now, choice) {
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
    canAfford: cost <= state.gold
  };
}
function eventDef(id) {
  return EVENTS.find((e) => e.id === id);
}
function spawnEvent(state, now) {
  const pool = EVENTS.filter((e) => e.id !== state.lastEventDefId);
  const choices = pool.length > 0 ? pool : EVENTS;
  const chosen = choices[Math.floor(Math.random() * choices.length)] ?? EVENTS[0];
  state.lastEventDefId = chosen.id;
  state.activeEvent = { defId: chosen.id, spawnedAt: now, expiresAt: now + EVENT_EXPIRE_MS };
  state.nextEventAt = now + EVENT_INTERVAL_MS;
}
function accrue(state, now) {
  const prev = state.lastAccruedAt;
  let gapMs = now - prev;
  if (gapMs < 0) {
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
    if (goldenUntil > from && goldenUntil < to)
      points.push(goldenUntil);
    if (buff && buff.until > from && buff.until < to)
      points.push(buff.until);
    points.sort((a, b) => a - b);
    let earned = 0;
    for (let i = 0;i < points.length - 1; i++) {
      const a = points[i] ?? from;
      const b = points[i + 1] ?? to;
      if (b <= a)
        continue;
      let mult = 1;
      if (goldenUntil > a)
        mult *= getGoldenHourMultiplier(state);
      if (buff && buff.until > a)
        mult *= buff.mult;
      earned += baseRate * mult * ((b - a) / 1000);
    }
    if (earned > 0) {
      state.gold += earned;
      state.runLifetimeGold += earned;
      state.totalLifetimeGold += earned;
    }
    if (gapMs >= 60000) {
      state.lastWelcome = {
        secondsAway: gapMs / 1000,
        earned,
        capped,
        at: now
      };
    }
    state.lastAccruedAt = now;
  }
  const maxCharges = getMaxCharges(state);
  if (state.kegCharges >= maxCharges) {
    state.kegCharges = maxCharges;
    state.kegRegenAt = now;
  } else {
    if (now < state.kegRegenAt)
      state.kegRegenAt = now;
    const elapsed = Math.max(0, now - state.kegRegenAt);
    const gained = Math.floor(elapsed / KEG_REGEN_MS);
    state.kegCharges = Math.min(maxCharges, state.kegCharges + gained);
    if (state.kegCharges >= maxCharges)
      state.kegRegenAt = now;
    else
      state.kegRegenAt += gained * KEG_REGEN_MS;
  }
  if (state.goldenHourUntil <= now)
    state.goldenHourUntil = 0;
  if (state.activeBuff && state.activeBuff.until <= now)
    state.activeBuff = null;
  if (state.activeEvent && now >= state.activeEvent.expiresAt) {
    state.activeEvent = null;
  }
  if (!state.activeEvent && now >= state.nextEventAt) {
    spawnEvent(state, now);
  }
}
function tap(state, now) {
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
function claimDaily(state, now) {
  accrue(state, now);
  const claim = dailyClaimState(state, now);
  if (!claim.claimable)
    return { ok: false, error: "Today's first pour is already claimed. Come back tomorrow for a new streak day." };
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
function isUnlocked(unlockAt, state) {
  return state.totalLifetimeGold >= unlockAt;
}
function buyUpgrade(state, kind, id, now) {
  accrue(state, now);
  if (kind === "facility") {
    const def = FACILITIES.find((d) => d.id === id);
    if (!def)
      return { ok: false, error: "Unknown taproom upgrade." };
    if (!isUnlocked(def.unlockAt, state))
      return { ok: false, error: `${def.name} unlocks at ${formatGold(def.unlockAt)} career crowns.` };
    const level = state.facilities[id] ?? 0;
    const cost = nextCost(def.baseCost, def.growth, level);
    if (state.gold < cost)
      return { ok: false, error: `Not enough crowns — ${def.name} costs ${formatGold(cost)}.` };
    state.gold -= cost;
    state.facilities[id] = level + 1;
    return { ok: true, cost, kind, id, level: level + 1 };
  }
  if (kind === "staff") {
    const def = STAFF.find((d) => d.id === id);
    if (!def)
      return { ok: false, error: "Unknown staff role." };
    if (!isUnlocked(def.unlockAt, state))
      return { ok: false, error: `${def.name} unlock at ${formatGold(def.unlockAt)} career crowns.` };
    const level = state.staff[id] ?? 0;
    const cost = nextCost(def.baseCost, def.growth, level);
    if (state.gold < cost)
      return { ok: false, error: `Not enough crowns — ${def.name} cost ${formatGold(cost)}.` };
    state.gold -= cost;
    state.staff[id] = level + 1;
    return { ok: true, cost, kind, id, level: level + 1 };
  }
  if (kind === "fame") {
    const def = FAME.find((d) => d.id === id);
    if (!def)
      return { ok: false, error: "Unknown renown upgrade." };
    if (!isUnlocked(def.unlockAt, state))
      return { ok: false, error: `${def.name} unlocks at ${formatGold(def.unlockAt)} career crowns.` };
    const level = state.fame[id] ?? 0;
    const cost = nextCost(def.baseCost, def.growth, level);
    if (state.gold < cost)
      return { ok: false, error: `Not enough crowns — ${def.name} costs ${formatGold(cost)}.` };
    state.gold -= cost;
    state.fame[id] = level + 1;
    return { ok: true, cost, kind, id, level: level + 1 };
  }
  if (kind === "menu") {
    const def = MENU.find((d) => d.id === id);
    if (!def)
      return { ok: false, error: "Unknown menu item." };
    if ((state.menu[id] ?? 0) > 0)
      return { ok: false, error: `${def.name} is already on the menu.` };
    if (!isUnlocked(def.unlockAt, state))
      return { ok: false, error: `${def.name} unlocks at ${formatGold(def.unlockAt)} career crowns.` };
    if (state.gold < def.cost)
      return { ok: false, error: `Not enough crowns — ${def.name} costs ${formatGold(def.cost)}.` };
    state.gold -= def.cost;
    state.menu[id] = 1;
    return { ok: true, cost: def.cost, kind, id, level: 1 };
  }
  return { ok: false, error: "Unknown upgrade." };
}
function buyPerk(state, id, now) {
  accrue(state, now);
  const def = PERKS.find((d) => d.id === id);
  if (!def)
    return { ok: false, error: "Unknown ballad perk." };
  if (state.ascensions === 0 && state.balladsTotalEarned === 0)
    return { ok: false, error: "Pass the crown once to earn ballads and open the Legend Ledger." };
  const level = state.perks[id] ?? 0;
  if (level >= def.maxLevel)
    return { ok: false, error: `${def.name} is already at its highest level.` };
  const cost = nextCost(def.baseCost, def.growth, level);
  if (state.ballads < cost)
    return { ok: false, error: `Not enough ballads — ${def.name} needs ${cost} ballads.` };
  state.ballads -= cost;
  state.perks[id] = level + 1;
  return { ok: true, cost, kind: "perk", id, level: level + 1 };
}
function buyTavern(state, id, now) {
  accrue(state, now);
  const def = TAVERNS.find((d) => d.id === id);
  if (!def)
    return { ok: false, error: "Unknown tavern." };
  if (state.taverns[id])
    return { ok: false, error: `${def.name} is already yours.` };
  if (!isUnlocked(def.unlockAt, state))
    return { ok: false, error: `${def.name} unlocks at ${formatGold(def.unlockAt)} career crowns.` };
  if (state.gold < def.cost)
    return { ok: false, error: `Not enough crowns — ${def.name} costs ${formatGold(def.cost)}.` };
  state.gold -= def.cost;
  state.taverns[id] = true;
  state.activeTavern = id;
  return { ok: true, cost: def.cost, kind: "tavern", id, level: 1 };
}
function selectTavern(state, id, now) {
  accrue(state, now);
  const def = TAVERNS.find((d) => d.id === id);
  if (!def)
    return { ok: false, error: "Unknown tavern." };
  if (!state.taverns[id])
    return { ok: false, error: `${def.name} is not yours yet.` };
  state.activeTavern = id;
  return { ok: true, id };
}
function ascend(state, now) {
  accrue(state, now);
  const earned = computeBalladsEarned(state);
  const gate = neededRunGoldForAscend(state);
  if (earned < 1 || state.runLifetimeGold < gate) {
    return { ok: false, error: `Keep pouring — passing the crown needs ${formatGold(gate)} crowns earned in this run${earned < 1 ? ` (a ballad needs ${formatGold(neededRunGoldForBallad(state))})` : ""}.` };
  }
  state.ballads += earned;
  state.balladsTotalEarned += earned;
  state.ascensions += 1;
  state.gold = 0;
  state.runLifetimeGold = 0;
  for (const def of FACILITIES)
    state.facilities[def.id] = def.startLevel;
  for (const def of STAFF)
    state.staff[def.id] = 0;
  for (const def of FAME)
    state.fame[def.id] = 0;
  for (const def of MENU)
    state.menu[def.id] = def.startUnlocked ? 1 : 0;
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
function chooseEvent(state, eventId, choiceId, now) {
  accrue(state, now);
  if (!state.activeEvent || state.activeEvent.defId !== eventId)
    return { ok: false, error: "That traveller has already gone." };
  const def = eventDef(eventId);
  if (!def)
    return { ok: false, error: "Unknown opportunity." };
  const choiceDef = def.choices.find((c) => c.id === choiceId);
  if (!choiceDef)
    return { ok: false, error: "Unknown choice." };
  const choice = hydrateEventChoice(state, now, choiceDef);
  if (!choice.canAfford)
    return { ok: false, error: `Not enough crowns — that choice needs ${formatGold(choice.cost)}.` };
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
        until: Math.max(old.until, until)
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
function rankInfo(state) {
  let index = 0;
  for (let i = 0;i < RANKS.length; i++) {
    if (state.totalLifetimeGold >= RANKS[i].threshold)
      index = i;
  }
  const current = RANKS[index];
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
    final
  };
}
function getSnapshot(state, now) {
  const income = computeIncome(state, now);
  const rank = rankInfo(state);
  const maxCharges = getMaxCharges(state);
  const goldenActive = state.goldenHourUntil > now;
  const goldenRemaining = goldenActive ? Math.max(0, (state.goldenHourUntil - now) / 1000) : 0;
  const activeBuff = state.activeBuff && state.activeBuff.until > now ? { label: state.activeBuff.label, mult: state.activeBuff.mult, remainingSec: Math.max(0, (state.activeBuff.until - now) / 1000), until: state.activeBuff.until } : null;
  const daily = dailyClaimState(state, now);
  const balladsEarned = computeBalladsEarned(state);
  const facilities = FACILITIES.map((def) => {
    const level = state.facilities[def.id] ?? 0;
    const unlocked = isUnlocked(def.unlockAt, state);
    const cost = nextCost(def.baseCost, def.growth, level);
    return {
      id: def.id,
      name: def.name,
      blurb: def.blurb,
      icon: def.icon,
      level,
      unlocked,
      unlockAt: def.unlockAt,
      nextCost: unlocked ? cost : null,
      canBuy: unlocked && state.gold >= cost,
      outputPerLevel: def.baseOutput
    };
  });
  const staff = STAFF.map((def) => {
    const level = state.staff[def.id] ?? 0;
    const unlocked = isUnlocked(def.unlockAt, state);
    const cost = nextCost(def.baseCost, def.growth, level);
    return {
      id: def.id,
      name: def.name,
      blurb: def.blurb,
      icon: def.icon,
      level,
      unlocked,
      unlockAt: def.unlockAt,
      nextCost: unlocked ? cost : null,
      canBuy: unlocked && state.gold >= cost,
      effect: def.effect
    };
  });
  const menu = MENU.map((def) => {
    const unlocked = (state.menu[def.id] ?? 0) > 0;
    const available = isUnlocked(def.unlockAt, state);
    return {
      id: def.id,
      name: def.name,
      blurb: def.blurb,
      icon: def.icon,
      unlocked,
      cost: def.cost,
      canBuy: !unlocked && available && state.gold >= def.cost,
      mult: def.mult,
      unlockAt: def.unlockAt
    };
  });
  const fame = FAME.map((def) => {
    const level = state.fame[def.id] ?? 0;
    const unlocked = isUnlocked(def.unlockAt, state);
    const cost = nextCost(def.baseCost, def.growth, level);
    return {
      id: def.id,
      name: def.name,
      blurb: def.blurb,
      icon: def.icon,
      level,
      unlocked,
      unlockAt: def.unlockAt,
      nextCost: unlocked ? cost : null,
      canBuy: unlocked && state.gold >= cost,
      effect: def.effect
    };
  });
  const perks = PERKS.map((def) => {
    const level = state.perks[def.id] ?? 0;
    const unlocked = state.ascensions > 0 || state.balladsTotalEarned > 0;
    const maxed = level >= def.maxLevel;
    const cost = nextCost(def.baseCost, def.growth, level);
    return {
      id: def.id,
      name: def.name,
      blurb: def.blurb,
      icon: def.icon,
      level,
      maxLevel: def.maxLevel,
      unlocked,
      nextCost: maxed || !unlocked ? null : cost,
      canBuy: unlocked && !maxed && state.ballads >= cost,
      effect: def.effect
    };
  });
  const taverns = TAVERNS.map((def) => {
    const owned = Boolean(state.taverns[def.id]);
    const unlocked = isUnlocked(def.unlockAt, state);
    const active = state.activeTavern === def.id;
    return {
      id: def.id,
      name: def.name,
      blurb: def.blurb,
      scene: def.scene,
      owned,
      active,
      unlocked,
      unlockAt: def.unlockAt,
      cost: def.cost,
      bonus: def.bonus,
      canBuy: !owned && unlocked && state.gold >= def.cost
    };
  });
  const activeTavernDef = TAVERNS.find((def) => def.id === state.activeTavern) ?? TAVERNS[0];
  let event = null;
  if (state.activeEvent) {
    const def = eventDef(state.activeEvent.defId);
    if (def) {
      event = {
        id: def.id,
        title: def.title,
        flavor: def.flavor,
        expiresAt: state.activeEvent.expiresAt,
        remainingSec: Math.max(0, Math.ceil((state.activeEvent.expiresAt - now) / 1000)),
        choices: def.choices.map((c) => hydrateEventChoice(state, now, c))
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
      tapReward: income.total * TAP_REWARD_SECONDS
    },
    activeBuff,
    daily: {
      claimable: daily.claimable,
      claimedToday: daily.claimedToday,
      today: daily.today,
      streak: daily.streak,
      nextStreak: daily.nextStreak,
      rewardPreview: daily.claimable ? income.total * daily.rewardSec : 0,
      rewardSec: daily.rewardSec
    },
    event,
    prestige: {
      canAscend: balladsEarned >= 1 && state.runLifetimeGold >= neededRunGoldForAscend(state),
      balladsEarned,
      neededRunGold: neededRunGoldForAscend(state),
      balladThreshold: neededRunGoldForBallad(state),
      renownMult: getRenownMultiplier(state)
    },
    offlineCapSec: getOfflineCapSeconds(state),
    lastWelcome: state.lastWelcome,
    totals: { ...state.totals }
  };
}
function getStatusView(state, now) {
  const snap = getSnapshot(state, now);
  const rankTitle = snap.rank.title;
  const percent = Math.round(snap.rank.progress * 100);
  const goldText = `${formatGold(snap.gold)} crowns · +${formatRate(snap.incomePerSec)}/s`;
  const actions = [{ kind: "button", id: "tap", label: "Tap a round", variant: "outline" }];
  if (snap.daily.claimable)
    actions.push({ kind: "button", id: "claim-daily", label: "Claim daily pour", variant: "default" });
  const rows = [
    {
      kind: "line",
      id: "tavern",
      label: "Cask & Crown",
      dot: snap.keg.goldenHourActive ? "success" : "accent",
      content: { kind: "text", text: goldText.slice(0, 200) },
      badge: { label: rankTitle.slice(0, 60), tone: snap.rank.final ? "success" : "accent" },
      tooltip: `${snap.game.activeTavernName} ${formatRate(snap.incomePerSec)}/s${snap.keg.goldenHourActive ? " · Golden Hour" : ""}${snap.keg.goldenHourActive ? ` · ${formatDuration(snap.keg.goldenHourRemainingSec)} left` : ""}`.slice(0, 200),
      actions
    },
    {
      kind: "line",
      id: "legend-path",
      label: "Path to legend",
      content: { kind: "bar", value: percent, tone: snap.rank.final ? "success" : "accent" },
      value: snap.rank.final ? "Saga complete" : `${percent}%`,
      valueTone: snap.rank.final ? "success" : "accent",
      tooltip: snap.rank.nextTitle && snap.rank.nextThreshold ? `Next: ${snap.rank.nextTitle} at ${formatGold(snap.rank.nextThreshold)} career crowns`.slice(0, 200) : "You are the greatest tavernkeeper in all existence."
    }
  ];
  if (snap.event) {
    rows.push({ kind: "note", id: "traveller", text: "A traveller waits at the door. Open the tavern to answer.", tone: "info" });
  } else if (!snap.daily.claimedToday) {
    rows.push({ kind: "note", id: "daily", text: `Daily first pour ready${snap.daily.nextStreak > 1 ? ` · streak ${snap.daily.nextStreak}` : ""}.`, tone: "muted" });
  }
  let summary = `${formatGold(snap.gold)} crowns · ${rankTitle}`;
  if (summary.length > 60)
    summary = summary.slice(0, 60).trim();
  return { rows, summary };
}

// service/core.ts
function parseBody(body) {
  if (!body.trim())
    return {};
  try {
    const parsed = JSON.parse(body);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
function errorBody(message, snapshot) {
  return snapshot ? { ok: false, error: message, snapshot } : { ok: false, error: message };
}

class GameStore {
  statePath;
  state;
  nowFn;
  randomFn;
  constructor(statePath, nowFn = Date.now, randomFn = Math.random) {
    this.statePath = statePath;
    this.nowFn = nowFn;
    this.randomFn = randomFn;
    fs.mkdirSync(path.dirname(statePath), { recursive: true });
    this.state = this.load();
  }
  backupCorrupt(reason) {
    try {
      if (fs.existsSync(this.statePath)) {
        const stamp = new Date(this.nowFn()).toISOString().replace(/[:.]/g, "-");
        fs.renameSync(this.statePath, `${this.statePath}.corrupt-${stamp}`);
      }
      fs.writeFileSync(`${this.statePath}.load-error`, `${reason}
`, "utf8");
    } catch {}
  }
  load() {
    const now = this.nowFn();
    if (!fs.existsSync(this.statePath))
      return createInitialState(now);
    try {
      const raw = JSON.parse(fs.readFileSync(this.statePath, "utf8"));
      return normalizeState(raw, now);
    } catch (error) {
      this.backupCorrupt(`Could not read saved state: ${error instanceof Error ? error.message : String(error)}`);
      return createInitialState(now);
    }
  }
  persist() {
    const tmp = `${this.statePath}.tmp-${process.pid}`;
    const json = JSON.stringify(this.state);
    fs.writeFileSync(tmp, json, "utf8");
    fs.renameSync(tmp, this.statePath);
  }
  refresh() {
    const now = this.nowFn();
    accrue(this.state, now);
    return now;
  }
  snapshot(now) {
    const at = now ?? this.refresh();
    return getSnapshot(this.state, at);
  }
  status(now) {
    const at = now ?? this.refresh();
    return getStatusView(this.state, at);
  }
  finish(result, now) {
    this.persist();
    const snapshot = getSnapshot(this.state, now);
    if (!result.ok)
      return { status: 409, body: errorBody(result.error ?? "That action could not be completed.", snapshot) };
    return { status: 200, body: { ...result, snapshot } };
  }
  handle(method, pathname, rawBody) {
    if (method === "GET" && pathname === "/health")
      return { status: 200, body: {} };
    if (method === "GET" && pathname === "/state") {
      const now = this.refresh();
      this.persist();
      return { status: 200, body: getSnapshot(this.state, now) };
    }
    if (method === "GET" && pathname === "/status") {
      const now = this.refresh();
      this.persist();
      return { status: 200, body: getStatusView(this.state, now) };
    }
    if (method === "POST" && pathname === "/status") {
      const body = parseBody(rawBody);
      if (!body)
        return { status: 400, body: { message: "Send a JSON action." } };
      const id = typeof body.id === "string" ? body.id : "";
      const now = this.refresh();
      if (id === "tap") {
        const result = tap(this.state, now);
        if (!result.ok) {
          this.persist();
          return { status: 409, body: { message: result.error ?? "No keg charges left." } };
        }
        this.persist();
        return { status: 200, body: getStatusView(this.state, now) };
      }
      if (id === "claim-daily") {
        const result = claimDaily(this.state, now);
        if (!result.ok) {
          this.persist();
          return { status: 409, body: { message: result.error ?? "The daily pour is already claimed." } };
        }
        this.persist();
        return { status: 200, body: getStatusView(this.state, now) };
      }
      return { status: 400, body: { message: "That tavern action is not available in Work Status." } };
    }
    if (method !== "POST")
      return { status: 404, body: { error: "Not found." } };
    const body = parseBody(rawBody);
    if (!body)
      return { status: 400, body: { error: "Invalid JSON body." } };
    const now = this.refresh();
    if (pathname === "/tap") {
      return this.finish(tap(this.state, now), now);
    }
    if (pathname === "/claim-daily") {
      return this.finish(claimDaily(this.state, now), now);
    }
    if (pathname === "/buy") {
      const kind = typeof body.kind === "string" ? body.kind : "";
      const id = typeof body.id === "string" ? body.id : "";
      if (kind !== "facility" && kind !== "staff" && kind !== "menu" && kind !== "fame") {
        return { status: 400, body: errorBody("Unknown upgrade kind.", getSnapshot(this.state, now)) };
      }
      return this.finish(buyUpgrade(this.state, kind, id, now), now);
    }
    if (pathname === "/perk") {
      const id = typeof body.id === "string" ? body.id : "";
      return this.finish(buyPerk(this.state, id, now), now);
    }
    if (pathname === "/tavern/buy") {
      const id = typeof body.id === "string" ? body.id : "";
      return this.finish(buyTavern(this.state, id, now), now);
    }
    if (pathname === "/tavern/select") {
      const id = typeof body.id === "string" ? body.id : "";
      return this.finish(selectTavern(this.state, id, now), now);
    }
    if (pathname === "/ascend") {
      return this.finish(ascend(this.state, now), now);
    }
    if (pathname === "/event") {
      const eventId = typeof body.eventId === "string" ? body.eventId : "";
      const choiceId = typeof body.choiceId === "string" ? body.choiceId : "";
      return this.finish(chooseEvent(this.state, eventId, choiceId, now), now);
    }
    if (pathname === "/reset") {
      if (body.confirm !== "reset") {
        return { status: 400, body: errorBody('Send confirm: "reset" to begin a fresh saga.', getSnapshot(this.state, now)) };
      }
      this.state = createInitialState(now);
      this.persist();
      return { status: 200, body: { ok: true, snapshot: getSnapshot(this.state, now) } };
    }
    return { status: 404, body: { error: "Not found." } };
  }
}

// service/main.ts
var port = Number(process.env.OPENCHAMBER_SERVICE_PORT);
var token = process.env.OPENCHAMBER_SERVICE_TOKEN ?? "";
var dataDir = process.env.OPENCHAMBER_SERVICE_DATA_DIR || path2.join(os.homedir(), ".local", "share", "openchamber-cask-crown");
var statePath = path2.join(dataDir, "state.json");
var store = new GameStore(statePath);
var BODY_LIMIT = 64000;
function sendJson(res, status, body) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(JSON.stringify(body));
}
var server = http.createServer((req, res) => {
  if (req.headers.authorization !== `Bearer ${token}`) {
    sendJson(res, 401, { error: "Unauthorized" });
    return;
  }
  const pathname = new URL(req.url ?? "/", "http://127.0.0.1").pathname;
  let raw = "";
  let tooBig = false;
  req.on("data", (chunk) => {
    if (tooBig)
      return;
    if (raw.length + chunk.length > BODY_LIMIT) {
      tooBig = true;
      raw = "";
      return;
    }
    raw += chunk.toString("utf8");
  });
  req.on("end", () => {
    if (tooBig) {
      sendJson(res, 413, { error: "Request body too large." });
      return;
    }
    try {
      const answer = store.handle(req.method ?? "GET", pathname, raw);
      sendJson(res, answer.status, answer.body);
    } catch (error) {
      sendJson(res, 500, { error: error instanceof Error ? error.message : "The tavern ledger could not be read." });
    }
  });
  req.on("error", () => {
    sendJson(res, 400, { error: "Bad request." });
  });
});
server.listen(port, "127.0.0.1");
