// Sunfall Strip configuration: canvas size, timing, palette and building catalogue.
export const VIEW = { width: 1280, height: 720 };
export const DAY_SECONDS = 20;
export const GOAL = { netWorth: 25000, lastDay: 30, startMoney: 1600 };
export const PALETTE = {
  skyTop: '#2a6f77', skyBottom: '#f2a65a', sea: '#1d5f6b', sand: '#f4d8a0',
  boardwalk: '#8a5a3b', boardwalkDark: '#6f452c', cream: '#fff6e3',
  ink: '#203038', coral: '#ef6f5c', amber: '#ffb43a', teal: '#14666e',
  panel: '#fffaf0', green: '#2e9e6b', red: '#d64541',
};
export const WEATHERS = [
  { name: 'Sunny', icon: 'SUN', demand: { snack: 1.1, surf: 1.5, ice: 1.7, arcade: 0.8, hotel: 1.1 } },
  { name: 'Cloudy', icon: 'CLD', demand: { snack: 1.1, surf: 0.9, ice: 0.9, arcade: 1.1, hotel: 1.0 } },
  { name: 'Rain', icon: 'RAIN', demand: { snack: 0.9, surf: 0.3, ice: 0.4, arcade: 1.8, hotel: 0.9 } },
];
export const BUILDINGS = [
  { id: 'snack', name: 'Snack Shack', cost: 300, upkeep: 18, capacity: 6, basePrice: 8, appeal: 7, color: '#ef6f5c', roof: '#b83a2e' },
  { id: 'surf', name: 'Surf Rental', cost: 450, upkeep: 28, capacity: 5, basePrice: 14, appeal: 8, color: '#2a9db5', roof: '#14666e' },
  { id: 'ice', name: 'Ice-Cream Parlour', cost: 400, upkeep: 24, capacity: 7, basePrice: 7, appeal: 9, color: '#ffd166', roof: '#ef6f5c' },
  { id: 'arcade', name: 'Arcade', cost: 700, upkeep: 42, capacity: 10, basePrice: 10, appeal: 8, color: '#7c5cbf', roof: '#4a3577' },
  { id: 'hotel', name: 'Boardwalk Hotel', cost: 1200, upkeep: 75, capacity: 8, basePrice: 28, appeal: 10, color: '#f4f1de', roof: '#c95d3a' },
];
export const SLOTS = { cols: 4, rows: 3, x: 70, y: 122, w: 170, h: 122, gapX: 24, gapY: 16 };
export function slotRect(index) {
  const col = index % SLOTS.cols; const row = Math.floor(index / SLOTS.cols);
  return { x: SLOTS.x + col * (SLOTS.w + SLOTS.gapX), y: SLOTS.y + row * (SLOTS.h + SLOTS.gapY), w: SLOTS.w, h: SLOTS.h };
}
export function buildingById(id) { return BUILDINGS.find((b) => b.id === id); }
