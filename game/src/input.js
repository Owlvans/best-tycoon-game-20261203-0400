// Mouse and keyboard input: build, select, price, upgrade, hire, demolish, advance days.
import { BUILDINGS, slotRect } from './config.js';
import { upgradeCost } from './economy.js';
import { nextDay, placeBuilding } from './world.js';
import { sfx } from './audio.js';
export function handleClick(state, x, y) {
  if (state.screen === 'title') { state.screen = 'play'; sfx.click(); return; }
  if (state.screen === 'ledger' || state.screen === 'win') { advance(state); return; }
  // build menu rows
  BUILDINGS.forEach((def, i) => { const ry = 172 + i * 42; if (x >= 872 && x <= 1188 && y >= ry && y <= ry + 36) { state.buildType = def.id; sfx.click(); } });
  // price / action zones when a building is selected
  const sel = state.selected >= 0 ? state.buildings[state.selected] : null;
  if (sel && x >= 850 && y >= 415 && y <= 475) { adjust(state, x < 1000 ? 'priceDown' : 'priceUp'); return; }
  for (let i = 0; i < 12; i++) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      if (state.buildings[i]) { state.selected = i; sfx.click(); }
      else if (state.selected === i) { if (placeBuilding(state, i, state.buildType)) sfx.build(); else sfx.bad(); }
      else state.selected = i;
      return;
    }
  }
}
export function adjust(state, action) {
  const sel = state.selected >= 0 ? state.buildings[state.selected] : null; if (!sel) return;
  if (action === 'priceUp') state.prices[sel.type] = Math.min(60, state.prices[sel.type] + 1);
  if (action === 'priceDown') state.prices[sel.type] = Math.max(1, state.prices[sel.type] - 1);
  if (action === 'upgrade') { const cost = upgradeCost(sel); if (sel.level < 3 && state.money >= cost) { state.money -= cost; sel.level++; state.message = `Upgraded to Lv${sel.level} for $${cost}`; sfx.build(); } }
  if (action === 'hire') { if (state.money >= 60) { state.money -= 60; sel.staff++; state.message = `Hired staff #${sel.staff} ($60, wages $12/day)`; sfx.click(); } }
  if (action === 'demolish') { state.buildings[state.selected] = null; state.message = 'Demolished. Plot is empty again.'; sfx.bad(); }
}
export function advance(state) {
  if (state.screen === 'ledger') { nextDay(state); sfx.dayEnd(); }
  else if (state.screen === 'win') { Object.assign(state, state.fresh()); }
}
export function handleKey(state, key) {
  if (key === 'Enter') { if (state.screen === 'title') state.screen = 'play'; else advance(state); return; }
  const idx = ['1', '2', '3', '4', '5'].indexOf(key); if (idx >= 0) state.buildType = BUILDINGS[idx].id;
  if (key === '+' || key === '=') adjust(state, 'priceUp');
  if (key === '-') adjust(state, 'priceDown');
  if (key === 'u' || key === 'U') adjust(state, 'upgrade');
  if (key === 'h' || key === 'H') adjust(state, 'hire');
  if (key === 'x' || key === 'X') adjust(state, 'demolish');
}
