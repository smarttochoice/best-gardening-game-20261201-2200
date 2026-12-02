// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps (several in a slow frame, none in a fast one), and the renderer
// paints what is there. The game moves between four screens: title, play,
// paused and year-end.
//
// ?seed=N fixes the garden's pattern. ?shot=start|play|rain|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, CROPS, GARDENER, MARKET, SEASONS, STEP, WELL } from './config.js';
import { createRandom } from './random.js';
import {
  bedCentre, bedRect, buySeed, createWorld, endDay, EVENT_DAY, EVENT_DRY, EVENT_HARVEST,
  EVENT_OVER, EVENT_PLANT, EVENT_REFILL, EVENT_SEASON, EVENT_SELL, EVENT_WATER,
  harvestBed, nearestBed, plantInBed, refillCan, stepWorld, waterBed,
} from './world.js';
import {
  ACTION_CONFIRM, ACTION_END_DAY, ACTION_HARVEST, ACTION_MUTE, ACTION_PAUSE,
  ACTION_REFILL, ACTION_WATER, createInput,
} from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;
/** How close the gardener must be to act on a bed. */
const REACH = 150;
/** Where the gardener may walk: the garden and the right-hand strip. */
const WALK = { x0: 240, x1: 1250, y0: 92, y1: 632 };

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const random = createRandom(seed);
let world = createWorld(random);
const renderer = createRenderer(canvas);
const audio = createAudio();
const input = createInput(canvas);

const gardener = {
  x: GARDENER.startX, y: GARDENER.startY, facing: 1, walking: false, watering: false,
};
let wateringTime = 0;
let screen = SCREEN_TITLE;
let elapsed = 0;

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

let best = readBest();

function setStatus() {
  const s = world.state;
  if (screen === SCREEN_TITLE) {
    status.textContent = "Tiller's Year. Press Space or click to start gardening.";
  } else if (screen === SCREEN_OVER) {
    status.textContent = `The year is done. Final score ${s.earnedTotal} coins from ${s.harvestedTotal} harvests. Press Space to garden another year.`;
  } else if (screen === SCREEN_PAUSED) {
    status.textContent = 'Paused. Press P to keep gardening.';
  } else {
    const season = SEASONS[s.season];
    status.textContent = `${season.name}, day ${s.day} of 28, ${s.weather}, ${s.coins} coins, ${s.canWater} of ${s.canMax} water in the can. ${s.message}`;
  }
}

function playSound(event) {
  if (world.state.muted) return;
  if (event === EVENT_PLANT) audio.plant();
  else if (event === EVENT_WATER) audio.water();
  else if (event === EVENT_HARVEST) audio.harvest();
  else if (event === EVENT_SELL) audio.sell();
  else if (event === EVENT_DAY) audio.day();
  else if (event === EVENT_SEASON) audio.season();
  else if (event === EVENT_OVER) audio.over();
  else if (event === EVENT_DRY) audio.dry();
  else if (event === EVENT_REFILL) audio.refill();
}

function restart() {
  world = createWorld(createRandom(Math.floor(Math.random() * 4294967296)));
  gardener.x = GARDENER.startX;
  gardener.y = GARDENER.startY;
  gardener.facing = 1;
  screen = SCREEN_TITLE;
  setStatus();
}

/** The context action on the nearest bed: harvest if ready, water if thirsty, plant if empty. */
function contextAction() {
  const s = world.state;
  const bed = nearestBed(s, gardener.x, gardener.y);
  const c = bedCentre(bed);
  if (Math.hypot(c.x - gardener.x, c.y - gardener.y) > REACH) {
    s.message = 'Walk closer to a bed first.';
    s.messageTime = 2;
    return;
  }
  let event = null;
  if (bed.withered || (bed.crop && bed.stage >= 4)) event = harvestBed(world, bed);
  else if (bed.crop && bed.moisture < 0.99) { event = waterBed(world, bed); wateringTime = 0.5; }
  else if (!bed.crop) event = plantInBed(world, bed);
  else event = waterBed(world, bed);
  if (event) playSound(event);
}

function actOnBed(bed) {
  let event = null;
  if (bed.withered || (bed.crop && bed.stage >= 4)) event = harvestBed(world, bed);
  else if (bed.crop && bed.moisture < 0.99) { event = waterBed(world, bed); wateringTime = 0.5; }
  else if (!bed.crop) event = plantInBed(world, bed);
  if (event) playSound(event);
}

/** Hit-test a click against the seed list, market and well; returns true when handled. */
function clickPanels(x, y) {
  const s = world.state;
  // Seed rows: x 8..212, first row y 124, each 48 high.
  if (x >= 8 && x <= 212 && y >= 124 && y < 124 + CROPS.length * 48) {
    const i = Math.floor((y - 124) / 48);
    if (i >= 0 && i < CROPS.length) {
      s.selectedSeed = CROPS[i].id;
      s.message = `${CROPS[i].name} seed selected.`;
      s.messageTime = 2;
      return true;
    }
  }
  // Market: buy one of the selected seed.
  if (Math.hypot(x - MARKET.x, y - MARKET.y) < 56) {
    const event = buySeed(world, s.selectedSeed);
    if (event) playSound(event);
    return true;
  }
  // Well: refill the can.
  if (Math.hypot(x - WELL.x, y - WELL.y) < 48) {
    const event = refillCan(world);
    if (event) playSound(event);
    return true;
  }
  return false;
}

function step(dt) {
  const s = world.state;
  elapsed += dt;
  const actions = input.update(s);
  const inp = input.state;

  if (screen === SCREEN_TITLE) {
    if (actions.includes(ACTION_CONFIRM) || inp.mouseDown) {
      audio.resume();
      s.started = true;
      screen = SCREEN_PLAY;
      s.message = 'Welcome to Spring — plant your first seeds!';
      s.messageTime = 3;
      setStatus();
    }
    return;
  }
  if (screen === SCREEN_OVER) {
    if (actions.includes(ACTION_CONFIRM) || inp.mouseDown) {
      audio.resume();
      restart();
    }
    return;
  }
  if (actions.includes(ACTION_PAUSE)) {
    s.paused = !s.paused;
    screen = s.paused ? SCREEN_PAUSED : SCREEN_PLAY;
    setStatus();
    return;
  }
  if (actions.includes(ACTION_MUTE)) {
    s.muted = !s.muted;
    setStatus();
    return;
  }
  if (s.paused) return;

  // Clicks: panels (seed list / market / well) act at once; anything else
  // sets a walk target, acting on a bed once the gardener arrives.
  if (inp.clicked) {
    inp.clicked = false;
    const cx = inp.clickX;
    const cy = inp.clickY;
    if (!clickPanels(cx, cy)) {
      let bed = null;
      for (const b of s.beds) {
        const r = bedRect(b);
        if (cx >= r.x && cx <= r.x + r.w && cy >= r.y && cy <= r.y + r.h) { bed = b; break; }
      }
      if (bed) {
        const c = bedCentre(bed);
        inp.target = { x: c.x, y: c.y + 40 };
        inp.pendingBed = bed;
      } else {
        inp.target = { x: cx, y: cy };
        inp.pendingBed = null;
      }
    } else {
      inp.target = null;
      inp.pendingBed = null;
    }
  }

  // Move the gardener: keys, or toward the click target.
  let vx = 0;
  let vy = 0;
  if (inp.moveX !== 0 || inp.moveY !== 0) {
    vx = inp.moveX;
    vy = inp.moveY;
  } else if (inp.target) {
    const dx = inp.target.x - gardener.x;
    const dy = inp.target.y - gardener.y;
    const d = Math.hypot(dx, dy);
    if (d < 8) {
      inp.target = null;
      if (inp.pendingBed) {
        const bed = inp.pendingBed;
        inp.pendingBed = null;
        actOnBed(bed);
      }
    } else {
      vx = dx / d;
      vy = dy / d;
    }
  }
  if (vx !== 0 || vy !== 0) {
    const len = Math.hypot(vx, vy);
    gardener.x = Math.min(WALK.x1, Math.max(WALK.x0, gardener.x + (vx / len) * GARDENER.speed * dt));
    gardener.y = Math.min(WALK.y1, Math.max(WALK.y0, gardener.y + (vy / len) * GARDENER.speed * dt));
    gardener.facing = vx < 0 ? -1 : vx > 0 ? 1 : gardener.facing;
    gardener.walking = true;
  } else {
    gardener.walking = false;
  }
  if (wateringTime > 0) wateringTime -= dt;
  gardener.watering = wateringTime > 0;

  // Keyboard actions on the nearest bed.
  if (actions.includes(ACTION_CONFIRM)) contextAction();
  if (actions.includes(ACTION_WATER)) {
    const bed = nearestBed(s, gardener.x, gardener.y);
    const c = bedCentre(bed);
    if (Math.hypot(c.x - gardener.x, c.y - gardener.y) <= REACH) {
      const event = waterBed(world, bed);
      if (event) { wateringTime = 0.5; playSound(event); }
    }
  }
  if (actions.includes(ACTION_HARVEST)) {
    const bed = nearestBed(s, gardener.x, gardener.y);
    const c = bedCentre(bed);
    if (Math.hypot(c.x - gardener.x, c.y - gardener.y) <= REACH) {
      const event = harvestBed(world, bed);
      if (event) playSound(event);
    }
  }
  if (actions.includes(ACTION_REFILL)) {
    if (Math.hypot(gardener.x - WELL.x, gardener.y - WELL.y) < 120) {
      const event = refillCan(world);
      if (event) playSound(event);
    } else {
      s.message = 'Walk to the well to refill the can.';
      s.messageTime = 2;
    }
  }
  if (actions.includes(ACTION_END_DAY)) {
    const event = endDay(world);
    if (event) playSound(event);
    if (event === EVENT_OVER) {
      screen = SCREEN_OVER;
      if (s.earnedTotal > best) { best = s.earnedTotal; saveBest(best); }
    }
  }

  const event = stepWorld(world, dt);
  if (event) {
    playSound(event);
    if (event === EVENT_OVER) {
      screen = SCREEN_OVER;
      if (s.earnedTotal > best) { best = s.earnedTotal; saveBest(best); }
    }
  }
  setStatus();
}

function runShot(name) {
  const scene = stageShot(name, world);
  screen = scene.screen;
  Object.assign(gardener, scene.gardener);
  let painted = 0;
  function paint() {
    const hover = null;
    renderer.draw(world.state, screen, gardener, scene.best, elapsed, hover);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else {
      window.__shotReady = true;
      window.__shotScreen = scene.screen;
    }
  }
  requestAnimationFrame(paint);
}

if (shot) {
  runShot(shot);
} else {
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    const dt = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    acc += dt;
    let n = 0;
    while (acc >= STEP && n < 8) {
      step(STEP);
      acc -= STEP;
      n += 1;
    }
    if (n === 8) acc = 0;
    const s = world.state;
    const hover = screen === SCREEN_PLAY ? nearestBed(s, input.state.mouseX, input.state.mouseY) : null;
    const hoverOk = hover && Math.hypot(bedCentre(hover).x - input.state.mouseX, bedCentre(hover).y - input.state.mouseY) < 120 ? hover : null;
    renderer.draw(s, screen, gardener, best, elapsed, hoverOk);
    requestAnimationFrame(frame);
  }
  setStatus();
  requestAnimationFrame(frame);
}
