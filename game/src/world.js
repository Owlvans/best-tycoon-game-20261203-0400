// World simulation: days, weather, customers walking the boardwalk and paying.
import { BUILDINGS, DAY_SECONDS, GOAL, WEATHERS, slotRect } from './config.js';
import { appealOf, capacityOf, makeLedger, serviceSeconds } from './economy.js';
let seed = 7;
export function setSeed(n) { seed = n >>> 0 || 7; }
function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
export function createState() {
  return {
    screen: 'title', money: GOAL.startMoney, day: 1, dayTime: 0, weather: WEATHERS[0],
    reputation: 72, buildings: Array(12).fill(null), selected: -1, buildType: 'snack',
    prices: Object.fromEntries(BUILDINGS.map((b) => [b.id, b.basePrice])),
    customers: [], pops: [], spawnTimer: 0, dayRevenue: {}, dayServed: {}, totalRevenue: 0,
    ledger: null, message: 'Pick an empty slot, then build!', happy: 0, unhappy: 0, servedTotal: 0,
  };
}
export function placeBuilding(state, slot, type) {
  const def = BUILDINGS.find((b) => b.id === type);
  if (!def || state.buildings[slot] || state.money < def.cost) return false;
  state.money -= def.cost;
  state.buildings[slot] = { slot, type, level: 1, staff: 0, busyUntil: 0, inside: 0 };
  state.message = `${def.name} built for $${def.cost}. Customers incoming!`;
  return true;
}
export function startDay(state) {
  state.weather = WEATHERS[Math.floor(rnd() * WEATHERS.length)];
  state.dayTime = 0; state.dayRevenue = {}; state.dayServed = {}; state.customers = []; state.screen = 'play';
}
function spawnCustomer(state) {
  const colors = ['#ef6f5c', '#2a9db5', '#ffd166', '#7c5cbf', '#2e9e6b', '#f4f1de'];
  state.customers.push({ x: 1010 + rnd() * 120, y: 590 + rnd() * 26, tx: 0, ty: 0, target: -1, state: 'walk', timer: 0, color: colors[Math.floor(rnd() * colors.length)], speed: 135 + rnd() * 60 });
}
function chooseTarget(state, c) {
  let best = -1; let bestScore = 0.4;
  state.buildings.forEach((b, i) => {
    if (!b) return;
    const price = state.prices[b.type];
    const value = appealOf(b, state.weather) / Math.max(4, price);
    const full = (b.inside || 0) >= capacityOf(b);
    const score = full ? 0 : value * (0.7 + rnd() * 0.6);
    if (score > bestScore) { bestScore = score; best = i; }
  });
  return best;
}
export function stepWorld(state, dt) {
  if (state.screen !== 'play') return;
  state.dayTime += dt;
  state.spawnTimer -= dt;
  const built = state.buildings.filter(Boolean).length;
  if (state.spawnTimer <= 0 && built > 0) { spawnCustomer(state); state.spawnTimer = Math.max(0.35, 1.1 - state.day * 0.02); }
  for (const c of state.customers) {
    if (c.state === 'walk') {
      if (c.target === -1) { c.target = chooseTarget(state, c); if (c.target === -1) { c.state = 'leave'; state.unhappy++; state.pops.push({ x: c.x, y: c.y - 34, text: 'Too pricey!', t: 1.2, color: '#d64541' }); continue; } const r = slotRect(c.target); c.tx = r.x + r.w / 2; c.ty = r.y + r.h + 16; }
      const dx = c.tx - c.x; const dy = c.ty - c.y; const d = Math.hypot(dx, dy);
      if (d < 8) { const b = state.buildings[c.target]; b.inside++; c.state = 'served'; c.timer = serviceSeconds(b); }
      else { c.x += (dx / d) * c.speed * dt; c.y += (dy / d) * c.speed * dt; }
    } else if (c.state === 'served') {
      c.timer -= dt;
      if (c.timer <= 0) {
        const b = state.buildings[c.target]; if (b) { b.inside = Math.max(0, b.inside - 1); const pay = state.prices[b.type]; state.money += pay; state.totalRevenue += pay; state.dayRevenue[b.slot] = (state.dayRevenue[b.slot] || 0) + pay; state.dayServed[b.slot] = (state.dayServed[b.slot] || 0) + 1; state.pops.push({ x: c.x, y: c.y - 36, text: `+$${pay}`, t: 1.4, color: '#ffb43a', coin: true }); }
        state.happy++; state.servedTotal++; c.state = 'leave';
      }
    } else if (c.state === 'leave') { c.x += c.speed * dt; c.y += 6 * dt; }
  }
  state.customers = state.customers.filter((c) => c.x < 1300);
  for (const p of state.pops) { p.t -= dt; p.y -= 28 * dt; }
  state.pops = state.pops.filter((p) => p.t > 0);
  if (state.happy + state.unhappy > 0) state.reputation = Math.round(100 * state.happy / (state.happy + state.unhappy) * 0.6 + state.reputation * 0.4 / 1) > 100 ? 100 : Math.round(state.reputation * 0.98 + (100 * state.happy / Math.max(1, state.happy + state.unhappy)) * 0.02);
  if (state.dayTime >= DAY_SECONDS) endDay(state);
}
export function endDay(state) {
  const ledger = makeLedger(state);
  state.money += ledger.net; state.ledger = ledger; state.screen = 'ledger';
}
export function nextDay(state) {
  if (state.day >= GOAL.lastDay) { state.screen = 'win'; return; }
  state.day++; startDay(state);
}
