// Deterministic screenshot scenes: title, busy boardwalk, management and ledger.
import { createState, endDay, placeBuilding, setSeed, stepWorld } from './world.js';
export function stageShot(name) {
  setSeed(42);
  const state = createState(); state.fresh = createState;
  if (name === 'title') { state.screen = 'title'; return state; }
  placeBuilding(state, 0, 'snack'); placeBuilding(state, 1, 'ice'); placeBuilding(state, 2, 'surf'); state.money += 1700; placeBuilding(state, 5, 'arcade'); placeBuilding(state, 6, 'hotel'); state.money = 2840;
  const hotel = state.buildings[6]; if (hotel) { hotel.level = 2; hotel.staff = 1; }
  const arcade = state.buildings[5]; if (arcade) arcade.staff = 1;
  state.selected = 6; state.buildType = 'hotel'; state.day = 7; state.weather = { name: 'Sunny', demand: { snack: 1.1, surf: 1.5, ice: 1.7, arcade: 0.8, hotel: 1.1 } };
  state.screen = 'play';
  if (name === 'manage') { state.message = 'Hotel selected: raise price, upgrade or hire staff.'; seedCustomers(state); return state; }
  if (name === 'ledger') {
    for (let i = 0; i < 300; i++) stepWorld(state, 0.05);
    if (state.screen === 'play') endDay(state);
    return state;
  }
  // play scene: run the simulation so customers and coin pops are real
  for (let i = 0; i < 260; i++) stepWorld(state, 0.05);
  if (!state.pops.length) state.pops.push({ x: 300, y: 300, text: '+$7', t: 1.2, color: '#ffb43a', coin: true });
  state.message = 'Sunny day! Ice-cream and surf rentals are booming.';
  return state;
}
function seedCustomers(state) {
  const spots = [[1120, 600], [980, 592], [760, 605], [520, 596], [340, 608]];
  state.customers = spots.map((s, i) => ({ x: s[0], y: s[1], tx: 0, ty: 0, target: -1, state: 'leave', timer: 0, color: ['#ef6f5c', '#2a9db5', '#ffd166', '#7c5cbf', '#2e9e6b'][i], speed: 60 }));
  state.pops.push({ x: 260, y: 270, text: '+$7', t: 1.2, color: '#ffb43a', coin: true });
  state.pops.push({ x: 620, y: 430, text: '+$28', t: 1.2, color: '#ffb43a', coin: true });
}
