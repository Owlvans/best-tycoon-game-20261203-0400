// Sunfall Strip entry point: canvas loop, wiring input, world and render together.
import { VIEW } from './config.js';
import { createState, stepWorld } from './world.js';
import { draw } from './render.js';
import { handleClick, handleKey } from './input.js';
import { stageShot } from './shots.js';
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width; canvas.height = VIEW.height;
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let state = shot ? stageShot(shot) : createState();
state.fresh = createState;
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shot) stepWorld(state, dt);
  draw(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
canvas.addEventListener('click', (ev) => {
  const rect = canvas.getBoundingClientRect();
  handleClick(state, (ev.clientX - rect.left) * VIEW.width / rect.width, (ev.clientY - rect.top) * VIEW.height / rect.height);
});
window.addEventListener('keydown', (ev) => handleKey(state, ev.key));
window.__sunfall = { get state() { return state; } };
