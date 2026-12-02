// The screenshot scenes behind ?shot=start|play|rain|end. Each one plays the
// real rules forward from a fresh world for a fixed number of days, steered
// by a simple autopilot (plant a rotating crop in every empty bed, water
// everything, harvest what is ready, then end the day), so the frame is what
// a real game looks like and the same seed always gives the same frame.
import { CROPS } from './config.js';
import {
  bedCentre, buySeed, endDay, harvestBed, plantInBed, refillCan, waterBed,
} from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** One autopilot day: stock seeds, plant, water, harvest, then end the day. */
function autopilotDay(world) {
  const { state } = world;
  // Keep the seed box stocked, like a player who reinvests at the market.
  for (const crop of CROPS) {
    while ((state.seeds[crop.id] ?? 0) < 2 && state.coins >= crop.cost) buySeed(world, crop.id);
  }
  const cropOrder = CROPS.map((c) => c.id);
  let i = 0;
  for (const bed of state.beds) {
    if (!bed.crop && !bed.withered) {
      state.selectedSeed = cropOrder[(state.day + i) % cropOrder.length];
      plantInBed(world, bed);
      i += 1;
    }
  }
  for (const bed of state.beds) {
    if (bed.crop && bed.moisture < 0.95) {
      if (state.canWater <= 0) refillCan(world);
      waterBed(world, bed);
    }
  }
  for (const bed of state.beds) {
    if (bed.crop && bed.stage >= 4 && !bed.withered) harvestBed(world, bed);
  }
  return endDay(world);
}

function runDays(world, count) {
  for (let i = 0; i < count; i += 1) {
    if (world.state.over) break;
    autopilotDay(world);
  }
}

function gardenerAt(bed, facing = 1) {
  const c = bedCentre(bed);
  return { x: c.x, y: c.y + 90, facing, walking: false, watering: false };
}

export function stageShot(name, world) {
  const { state } = world;
  state.started = true;
  if (name === 'start') {
    runDays(world, 3);
    state.started = false;
    const bed = state.beds[5];
    return { screen: SCREEN_TITLE, gardener: gardenerAt(bed), best: 0 };
  }
  if (name === 'play') {
    runDays(world, 9);
    // A mid-summer garden: mixed stages, one bed ready, can in hand.
    const ready = state.beds.find((b) => b.crop && b.stage >= 4) ?? state.beds[5];
    const gardener = gardenerAt(ready);
    gardener.watering = true;
    return { screen: SCREEN_PLAY, gardener, best: 0 };
  }
  if (name === 'rain') {
    runDays(world, 14);
    // Find a rainy autumn day; if the seeded weather never rains, the
    // shot still shows rain by rolling one more day with rain forced.
    let found = false;
    for (let i = 0; i < 7 && !world.state.over; i += 1) {
      if (world.state.weather === 'rain') { found = true; break; }
      autopilotDay(world);
    }
    if (!found) {
      world.state.weather = 'rain';
      world.state.rainDrops = [];
      for (let i = 0; i < 90; i += 1) {
        world.state.rainDrops.push({
          x: world.random.next() * 1280, y: world.random.next() * 720,
          speed: 420 + world.random.next() * 220, len: 10 + world.random.next() * 10,
        });
      }
    }
    for (const bed of state.beds) bed.moisture = 1;
    const bed = state.beds[6];
    const gardener = gardenerAt(bed, -1);
    return { screen: SCREEN_PLAY, gardener, best: 0 };
  }
  // end: play the whole year, then the year-end screen.
  runDays(world, 28);
  state.over = true;
  const gardener = gardenerAt(state.beds[5]);
  return { screen: SCREEN_OVER, gardener, best: state.earnedTotal };
}
