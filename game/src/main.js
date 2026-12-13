// Abyss Lantern Angler — entry point. Canvas 1280x720, no assets, no network.
import { createState, update } from './state.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { seedFromQuery } from './random.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = createState(seedFromQuery());

const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(state, shot);

attachInput(state, canvas);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(state, dt);
  render(state, ctx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
