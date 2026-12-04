// Economy helpers: prices, upgrade costs, wages and the end-of-day ledger.
import { buildingById } from './config.js';
export function upgradeCost(building) { return Math.round(buildingById(building.type).cost * 0.6 * building.level); }
export function staffWagePerDay(building) { return building.staff * 12; }
export function serviceSeconds(building) { return Math.max(0.7, 2.4 - building.staff * 0.45 - (building.level - 1) * 0.3); }
export function capacityOf(building) { return buildingById(building.type).capacity + (building.level - 1) * 3; }
export function appealOf(building, weather) {
  const base = buildingById(building.type);
  const weatherBoost = weather ? (weather.demand[building.type] || 1) : 1;
  return base.appeal * weatherBoost * (1 + (building.level - 1) * 0.25);
}
export function makeLedger(state) {
  const rows = [];
  let revenue = 0; let upkeep = 0; let wages = 0;
  for (const b of state.buildings) {
    if (!b) continue;
    const def = buildingById(b.type);
    const rev = state.dayRevenue[b.slot] || 0;
    revenue += rev; upkeep += def.upkeep; wages += staffWagePerDay(b);
    rows.push({ name: `${def.name} Lv${b.level}`, served: state.dayServed[b.slot] || 0, revenue: rev, upkeep: def.upkeep });
  }
  const net = revenue - upkeep - wages;
  return { rows, revenue, upkeep, wages, net };
}
export function netWorth(state) {
  let assets = 0;
  for (const b of state.buildings) if (b) assets += buildingById(b.type).cost * (1 + (b.level - 1) * 0.6);
  return Math.round(state.money + assets);
}
