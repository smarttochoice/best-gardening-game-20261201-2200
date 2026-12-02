// Keyboard and mouse: one file, one job — turn keys and clicks into the
// gardener's intent (move target, selected seed, context action on a bed).
import { CROPS } from './config.js';

export const ACTION_CONFIRM = 'confirm';
export const ACTION_WATER = 'water';
export const ACTION_HARVEST = 'harvest';
export const ACTION_END_DAY = 'end-day';
export const ACTION_PAUSE = 'pause';
export const ACTION_MUTE = 'mute';
export const ACTION_REFILL = 'refill';

export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  const state = {
    moveX: 0, moveY: 0,
    mouseX: -1, mouseY: -1,
    mouseDown: false,
    clickX: -1, clickY: -1, clicked: false,
    target: null, // {x, y} the gardener walks toward, or null
    pendingBed: null, // bed clicked on, acted on once the gardener arrives
  };

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) event.preventDefault();
    if (!event.repeat) pressed.add(event.code);
    keys.add(event.code);
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPoint(event);
    state.mouseX = p.x; state.mouseY = p.y;
  });
  canvas.addEventListener('mousedown', (event) => {
    const p = canvasPoint(event);
    state.mouseDown = true;
    state.clickX = p.x; state.clickY = p.y; state.clicked = true;
  });
  window.addEventListener('mouseup', () => { state.mouseDown = false; });

  function update(worldState) {
    // Held movement keys.
    let mx = 0;
    let my = 0;
    if (keys.has('ArrowLeft') || keys.has('KeyA')) mx -= 1;
    if (keys.has('ArrowRight') || keys.has('KeyD')) mx += 1;
    if (keys.has('ArrowUp') || keys.has('KeyW')) my -= 1;
    if (keys.has('ArrowDown') || keys.has('KeyS')) my += 1;
    if (mx !== 0 || my !== 0) { state.target = null; state.pendingBed = null; }
    state.moveX = mx;
    state.moveY = my;

    // Seed selection 1..5.
    for (let i = 0; i < CROPS.length; i += 1) {
      if (pressed.has(`Digit${i + 1}`)) worldState.selectedSeed = CROPS[i].id;
    }

    const actions = [];
    if (pressed.has('Space')) actions.push(ACTION_CONFIRM);
    if (pressed.has('KeyE')) actions.push(ACTION_WATER);
    if (pressed.has('KeyH')) actions.push(ACTION_HARVEST);
    if (pressed.has('KeyN')) actions.push(ACTION_END_DAY);
    if (pressed.has('KeyP')) actions.push(ACTION_PAUSE);
    if (pressed.has('KeyM')) actions.push(ACTION_MUTE);
    if (pressed.has('KeyR')) actions.push(ACTION_REFILL);

    // Clicks are left for the caller (main.js): it hit-tests the seed list,
    // market and well first, and only then sets a walk target.
    pressed.clear();
    return actions;
  }

  return { state, update };
}
