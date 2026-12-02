// The garden's state and rules: beds, crops, water, days, seasons, coins.
// One file, one job: what happens when the gardener plants, waters, harvests,
// or ends the day — and nothing about drawing or input.
import {
  CROPS, DAYS_PER_SEASON, DAY_SECONDS, GARDEN, SEASONS, STAGE_NAMES, START_COINS,
  START_SEEDS, WEATHER_TABLE, YEAR_DAYS,
} from './config.js';

export const EVENT_PLANT = 'plant';
export const EVENT_WATER = 'water';
export const EVENT_HARVEST = 'harvest';
export const EVENT_SELL = 'sell';
export const EVENT_DAY = 'day';
export const EVENT_SEASON = 'season';
export const EVENT_OVER = 'over';
export const EVENT_REFILL = 'refill';
export const EVENT_DRY = 'dry';
export const EVENT_WITHER = 'wither';

export function cropById(id) {
  return CROPS.find((c) => c.id === id);
}

function bedAt(col, row) {
  return {
    col, row,
    crop: null,      // crop id or null
    growth: 0,       // days of growth banked
    stage: 0,        // 0 seed .. 4 ready
    moisture: 0.5,   // 0 dry .. 1 soaked; carries between days
    withered: false,
    justPlanted: 0,  // seconds left on the plant pop
    justWatered: 0,  // seconds left on the water shimmer
    justHarvested: 0,
  };
}

export function createWorld(random) {
  const beds = [];
  for (let row = 0; row < GARDEN.rows; row += 1) {
    for (let col = 0; col < GARDEN.cols; col += 1) beds.push(bedAt(col, row));
  }
  const state = {
    beds,
    day: 1,
    dayTime: 0,          // seconds into the current day
    season: 0,
    weather: 'sunny',
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: {},         // crop id -> count harvested this year
    harvestedTotal: 0,
    earnedTotal: 0,      // coins earned from selling, this year
    earnedSeason: 0,     // coins earned this season (against the goal)
    selectedSeed: 'radish',
    canWater: 10,
    canMax: 10,
    over: false,
    started: false,
    paused: false,
    muted: false,
    message: '',
    messageTime: 0,
    seasonComplete: [false, false, false, false],
    stats: { planted: 0, watered: 0, harvested: 0, rained: 0 },
    rainDrops: [],
  };
  rollWeather(state, random);
  return { state, random };
}

function seasonIndex(day) {
  return Math.min(3, Math.floor((day - 1) / DAYS_PER_SEASON));
}

function rollWeather(state, random) {
  const table = WEATHER_TABLE[state.season];
  const roll = random.next();
  state.weather = roll < table[0] ? 'sunny' : roll < table[0] + table[1] ? 'cloudy' : 'rain';
  if (state.weather === 'rain') state.stats.rained += 1;
  state.rainDrops = [];
  for (let i = 0; i < 90; i += 1) {
    state.rainDrops.push({
      x: random.next() * 1280, y: random.next() * 720,
      speed: 420 + random.next() * 220, len: 10 + random.next() * 10,
    });
  }
}

function setMessage(state, text) {
  state.message = text;
  state.messageTime = 3;
}

export function bedRect(bed) {
  return {
    x: GARDEN.x + bed.col * (GARDEN.bedW + GARDEN.gapX),
    y: GARDEN.y + bed.row * (GARDEN.bedH + GARDEN.gapY),
    w: GARDEN.bedW, h: GARDEN.bedH,
  };
}

export function bedCentre(bed) {
  const r = bedRect(bed);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

/** The bed nearest to a point, for keyboard play. */
export function nearestBed(state, x, y) {
  let best = null;
  let bestD = Infinity;
  for (const bed of state.beds) {
    const c = bedCentre(bed);
    const d = Math.hypot(c.x - x, c.y - y);
    if (d < bestD) { bestD = d; best = bed; }
  }
  return best;
}

function stageFor(crop, growth) {
  if (growth <= 0) return 0;
  const frac = growth / crop.days;
  if (frac < 0.25) return 1;
  if (frac < 0.6) return 2;
  if (frac < 1) return 3;
  return 4;
}

/** Plant the selected seed in a bed. Returns an event name or null. */
export function plantInBed(world, bed) {
  const { state } = world;
  if (state.over || !state.started) return null;
  if (bed.crop) { setMessage(state, 'This bed is already planted.'); return null; }
  if (bed.withered) { setMessage(state, 'Clear the withered plant first — harvest it.'); return null; }
  const crop = cropById(state.selectedSeed);
  const have = state.seeds[crop.id] ?? 0;
  if (have <= 0) { setMessage(state, `No ${crop.name} seeds left — buy more at the market.`); return null; }
  state.seeds[crop.id] = have - 1;
  bed.crop = crop.id;
  bed.growth = 0;
  bed.stage = 0;
  bed.justPlanted = 0.6;
  state.stats.planted += 1;
  setMessage(state, `Planted ${crop.name} — ready in ${crop.days} watered days.`);
  return EVENT_PLANT;
}

/** Water a bed from the can. Returns an event name or null. */
export function waterBed(world, bed) {
  const { state } = world;
  if (state.over || !state.started) return null;
  if (state.canWater <= 0) { setMessage(state, 'The can is empty — refill at the well (top right).'); return EVENT_DRY; }
  if (!bed.crop && bed.moisture >= 0.99) { setMessage(state, 'This soil is already soaked.'); return null; }
  state.canWater -= 1;
  bed.moisture = 1;
  bed.justWatered = 0.8;
  state.stats.watered += 1;
  return EVENT_WATER;
}

/** Harvest a ready (or withered) bed. Returns an event name or null. */
export function harvestBed(world, bed) {
  const { state } = world;
  if (state.over || !state.started) return null;
  if (!bed.crop) return null;
  if (bed.withered) {
    bed.crop = null; bed.withered = false; bed.growth = 0; bed.stage = 0;
    setMessage(state, 'Cleared the withered plant. The bed is free again.');
    return EVENT_HARVEST;
  }
  if (bed.stage < 4) { setMessage(state, `${cropById(bed.crop).name} is not ready yet — ${STAGE_NAMES[bed.stage]}.`); return null; }
  const crop = cropById(bed.crop);
  const bonus = crop.season === state.season;
  const price = crop.sell * (bonus ? 2 : 1);
  state.coins += price;
  state.earnedTotal += price;
  state.earnedSeason += price;
  state.harvest[crop.id] = (state.harvest[crop.id] ?? 0) + 1;
  state.harvestedTotal += 1;
  state.stats.harvested += 1;
  bed.crop = null; bed.growth = 0; bed.stage = 0; bed.moisture = 0.4;
  bed.justHarvested = 0.8;
  setMessage(state, bonus
    ? `Sold ${crop.name} for ${price} coins — in-season bonus ×2!`
    : `Sold ${crop.name} for ${price} coins.`);
  return EVENT_SELL;
}

/** Buy one seed of a crop at the market. Returns an event name or null. */
export function buySeed(world, cropId) {
  const { state } = world;
  if (state.over || !state.started) return null;
  const crop = cropById(cropId);
  if (state.coins < crop.cost) { setMessage(state, `Not enough coins for ${crop.name} seed (${crop.cost}).`); return null; }
  state.coins -= crop.cost;
  state.seeds[crop.id] = (state.seeds[crop.id] ?? 0) + 1;
  setMessage(state, `Bought 1 ${crop.name} seed for ${crop.cost} coins.`);
  return EVENT_PLANT;
}

/** Refill the watering can at the well. */
export function refillCan(world) {
  const { state } = world;
  if (state.canWater >= state.canMax) return null;
  state.canWater = state.canMax;
  setMessage(state, 'Can refilled at the well.');
  return EVENT_REFILL;
}

/** Advance the world by dt seconds. Returns an event name or null. */
export function stepWorld(world, dt) {
  const { state, random } = world;
  if (!state.started || state.over || state.paused) return null;
  state.dayTime += dt;
  if (state.messageTime > 0) state.messageTime -= dt;
  for (const bed of state.beds) {
    if (bed.justPlanted > 0) bed.justPlanted -= dt;
    if (bed.justWatered > 0) bed.justWatered -= dt;
    if (bed.justHarvested > 0) bed.justHarvested -= dt;
  }
  if (state.weather === 'rain') {
    for (const drop of state.rainDrops) {
      drop.y += drop.speed * dt;
      drop.x -= drop.speed * 0.25 * dt;
      if (drop.y > 720) { drop.y = -20; drop.x = random.next() * 1280 + 60; }
    }
  }
  if (state.dayTime >= DAY_SECONDS) return endDay(world);
  return null;
}

/** End the day: crops grow if watered, soil dries, the season may turn. */
export function endDay(world) {
  const { state, random } = world;
  state.dayTime = 0;
  const raining = state.weather === 'rain';
  for (const bed of state.beds) {
    if (!bed.crop) { bed.moisture = Math.max(0, bed.moisture - 0.15); continue; }
    if (raining) bed.moisture = 1;
    const crop = cropById(bed.crop);
    if (bed.moisture > 0.25) {
      bed.growth += 1;
      bed.stage = stageFor(crop, bed.growth);
      bed.moisture = Math.max(0, bed.moisture - 0.45);
    } else if (bed.stage >= 3) {
      // A mature plant left dry for a day withers.
      bed.withered = true;
      bed.stage = 3;
    } else {
      bed.moisture = Math.max(0, bed.moisture - 0.2);
    }
  }
  const goal = SEASONS[state.season].goal;
  const seasonDone = state.day % DAYS_PER_SEASON === 0;
  if (seasonDone && state.earnedSeason >= goal) state.seasonComplete[state.season] = true;
  state.day += 1;
  if (state.day > YEAR_DAYS) {
    state.over = true;
    return EVENT_OVER;
  }
  const newSeason = seasonIndex(state.day);
  state.season = newSeason;
  if (seasonDone) {
    state.earnedSeason = 0;
    rollWeather(state, random);
    setMessage(state, `Welcome to ${SEASONS[newSeason].name} — Day ${state.day} of ${YEAR_DAYS}.`);
    return EVENT_SEASON;
  }
  rollWeather(state, random);
  return EVENT_DAY;
}

export function seasonGoalMet(state) {
  return state.earnedSeason >= SEASONS[state.season].goal;
}

export { STAGE_NAMES };
