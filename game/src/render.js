// Canvas rendering: HUD strip, boardwalk, distinct buildings, customers, panels and ledger.
import { BUILDINGS, PALETTE, VIEW, buildingById, slotRect } from './config.js';
import { GOAL } from './config.js';
import { capacityOf, netWorth, upgradeCost } from './economy.js';
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function text(ctx, s, x, y, size, color, align = 'left', bold = true) { ctx.fillStyle = color; ctx.font = `${bold ? '700' : '400'} ${size}px system-ui, sans-serif`; ctx.textAlign = align; ctx.fillText(s, x, y); }
export function draw(ctx, state) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (state.screen === 'title') return drawTitle(ctx, state);
  drawScene(ctx, state);
  if (state.screen === 'ledger') drawLedger(ctx, state);
  if (state.screen === 'win') drawWin(ctx, state);
}
function drawHUD(ctx, state) {
  ctx.fillStyle = PALETTE.teal; ctx.fillRect(0, 0, VIEW.width, 56);
  text(ctx, 'SUNFALL STRIP', 18, 37, 22, '#fff');
  text(ctx, `Money $${Math.round(state.money)}`, 285, 37, 19, '#ffd166');
  text(ctx, `Day ${state.day} / ${GOAL.lastDay}`, 475, 37, 19, '#fff');
  text(ctx, `Weather: ${state.weather.name}`, 640, 37, 19, '#fff');
  text(ctx, `Rep ${state.reputation}%`, 855, 37, 19, '#fff');
  text(ctx, `Net Worth $${netWorth(state)} / $${GOAL.netWorth}`, 1155, 37, 15, '#ffd166', 'center');
}
function drawScene(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, 220); g.addColorStop(0, PALETTE.skyTop); g.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.width, 150);
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(1150, 82, 34, 0, 7); ctx.fill();
  ctx.fillStyle = PALETTE.sea; ctx.fillRect(0, 108, VIEW.width, 42);
  ctx.fillStyle = PALETTE.sand; ctx.fillRect(0, 540, VIEW.width, 180);
  ctx.fillStyle = PALETTE.boardwalk; ctx.fillRect(0, 540, VIEW.width, 54);
  for (let x = 0; x < VIEW.width; x += 42) { ctx.fillStyle = PALETTE.boardwalkDark; ctx.fillRect(x, 540, 3, 54); }
  drawHUD(ctx, state);
  // slots
  for (let i = 0; i < 12; i++) {
    const r = slotRect(i); const b = state.buildings[i];
    ctx.fillStyle = b ? '#e8c98f' : 'rgba(255,250,240,0.75)'; rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
    ctx.strokeStyle = state.selected === i ? PALETTE.coral : '#8a5a3b'; ctx.lineWidth = state.selected === i ? 4 : 2; rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.stroke();
    if (!b) { text(ctx, 'EMPTY PLOT', r.x + r.w / 2, r.y + 62, 15, '#8a5a3b', 'center'); text(ctx, 'click to build', r.x + r.w / 2, r.y + 84, 12, '#8a5a3b', 'center', false); }
    else drawBuilding(ctx, b, r, state);
  }
  // customers
  for (const c of state.customers) {
    ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(c.x, c.y - 14, 9, 0, 7); ctx.fill();
    ctx.fillStyle = '#203038'; ctx.fillRect(c.x - 6, c.y - 5, 12, 16);
    if (c.state === 'served') text(ctx, '...', c.x, c.y - 30, 14, '#203038', 'center');
  }
  for (const p of state.pops) { if (p.coin) { ctx.fillStyle = '#ffb43a'; ctx.beginPath(); ctx.arc(p.x - 22, p.y + 4, 8, 0, 7); ctx.fill(); text(ctx, '$', p.x - 22, p.y + 8, 11, '#7a4a00', 'center'); } text(ctx, p.text, p.x, p.y, 18, p.color, 'center'); }
  drawPanel(ctx, state);
  text(ctx, state.message, 860, 625, 14, PALETTE.ink, 'left', false);
}
function drawBuilding(ctx, b, r, state) {
  const def = buildingById(b.type); const cx = r.x + r.w / 2;
  ctx.fillStyle = def.color;
  if (b.type === 'hotel') { ctx.fillRect(cx - 52, r.y + 28, 104, 84); ctx.fillStyle = def.roof; ctx.beginPath(); ctx.moveTo(cx - 60, r.y + 30); ctx.lineTo(cx, r.y + 4); ctx.lineTo(cx + 60, r.y + 30); ctx.fill(); for (let i = 0; i < 6; i++) { ctx.fillStyle = '#ffd166'; ctx.fillRect(cx - 40 + (i % 3) * 32, r.y + 44 + Math.floor(i / 3) * 30, 16, 16); } }
  else if (b.type === 'arcade') { ctx.fillRect(cx - 56, r.y + 38, 112, 74); ctx.fillStyle = def.roof; ctx.fillRect(cx - 62, r.y + 22, 124, 20); text(ctx, 'ARCADE', cx, r.y + 38, 13, '#fff', 'center'); ctx.fillStyle = '#ffd166'; ctx.fillRect(cx - 30, r.y + 62, 60, 34); }
  else if (b.type === 'surf') { ctx.fillRect(cx - 50, r.y + 62, 100, 50); ctx.fillStyle = def.roof; ctx.fillRect(cx - 56, r.y + 48, 112, 16); ctx.save(); ctx.translate(cx + 24, r.y + 52); ctx.rotate(0.5); ctx.fillStyle = '#ffd166'; ctx.fillRect(-6, -38, 12, 64); ctx.restore(); }
  else if (b.type === 'ice') { ctx.fillRect(cx - 48, r.y + 50, 96, 62); ctx.fillStyle = def.roof; ctx.beginPath(); ctx.arc(cx, r.y + 50, 50, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(cx, r.y + 6); ctx.lineTo(cx - 14, r.y + 34); ctx.lineTo(cx + 14, r.y + 34); ctx.fill(); }
  else { ctx.fillRect(cx - 52, r.y + 54, 104, 58); ctx.fillStyle = def.roof; ctx.fillRect(cx - 60, r.y + 38, 120, 18); text(ctx, 'SNACKS', cx, r.y + 52, 12, '#fff', 'center'); }
  text(ctx, `${def.name} Lv${b.level}`, cx, r.y + r.h - 18, 13, PALETTE.ink, 'center');
  text(ctx, `$${state.prices[b.type]}  cap ${capacityOf(b)}  staff ${b.staff}`, cx, r.y + r.h - 2, 11, '#5a4632', 'center', false);
}
function drawPanel(ctx, state) {
  ctx.fillStyle = PALETTE.panel; rr(ctx, 850, 122, 360, 396, 12); ctx.fill(); ctx.strokeStyle = '#d8c49a'; ctx.stroke();
  text(ctx, 'BUILD & MANAGE', 872, 154, 18, PALETTE.ink);
  BUILDINGS.forEach((def, i) => {
    const y = 172 + i * 42; const active = state.buildType === def.id;
    ctx.fillStyle = active ? '#ffe1a8' : '#f1e6cf'; rr(ctx, 872, y, 316, 36, 8); ctx.fill();
    ctx.fillStyle = def.color; ctx.fillRect(880, y + 8, 20, 20);
    text(ctx, `${def.name}  —  $${def.cost}  upk $${def.upkeep}/d`, 910, y + 24, 14, PALETTE.ink, 'left', false);
  });
  const sel = state.selected >= 0 ? state.buildings[state.selected] : null;
  if (sel) {
    const def = buildingById(sel.type); const y = 398;
    text(ctx, `Selected: ${def.name} Lv${sel.level}`, 872, y, 16, PALETTE.ink);
    text(ctx, `Price $${state.prices[sel.type]}   [ - ] [ + ]    Upgrade $${upgradeCost(sel)} [ U ]`, 872, y + 28, 13, PALETTE.ink, 'left', false);
    text(ctx, `Staff ${sel.staff}  Hire $60 [ H ]   Demolish [ X ]`, 872, y + 52, 13, PALETTE.ink, 'left', false);
    text(ctx, 'Weather shifts demand: Surf/Ice love Sun,', 872, y + 76, 12, '#6b5a44', 'left', false);
    text(ctx, 'Arcade loves Rain. Price too high = walk-aways.', 872, y + 94, 12, '#6b5a44', 'left', false);
  } else {
    text(ctx, 'Select an empty plot, pick a building above,', 872, 420, 13, '#6b5a44', 'left', false);
    text(ctx, 'then click the plot again to build it.', 872, 442, 13, '#6b5a44', 'left', false);
    text(ctx, 'Select a built plot to set price, upgrade,', 872, 466, 13, '#6b5a44', 'left', false);
    text(ctx, 'hire staff or demolish.', 872, 488, 13, '#6b5a44', 'left', false);
  }
}
function drawTitle(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height); g.addColorStop(0, PALETTE.skyTop); g.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = PALETTE.sand; ctx.fillRect(0, 560, VIEW.width, 160);
  ctx.fillStyle = PALETTE.boardwalk; ctx.fillRect(0, 540, VIEW.width, 30);
  text(ctx, 'SUNFALL STRIP', 640, 210, 72, '#fff', 'center');
  text(ctx, 'A Beach-Boardwalk Tycoon', 640, 262, 30, '#ffd166', 'center');
  text(ctx, 'Build 5 kinds of seaside businesses on 12 plots. Set prices, upgrade, hire staff.', 640, 330, 20, '#fff', 'center', false);
  text(ctx, 'Watch the weather: sun sells ice-cream and surfboards, rain fills the arcade.', 640, 362, 20, '#fff', 'center', false);
  text(ctx, `Reach $${GOAL.netWorth} net worth by Day ${GOAL.lastDay}.  Start money $${GOAL.startMoney}.`, 640, 394, 20, '#fff', 'center', false);
  ctx.fillStyle = PALETTE.coral; rr(ctx, 520, 440, 240, 58, 12); ctx.fill();
  text(ctx, 'START  (Enter)', 640, 477, 24, '#fff', 'center');
  text(ctx, 'Mouse: build / select / manage    Keys: 1-5 building, + - price, U upgrade, H hire', 640, 650, 16, PALETTE.ink, 'center', false);
}
function drawLedger(ctx, state) {
  ctx.fillStyle = 'rgba(20,40,48,0.82)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = PALETTE.panel; rr(ctx, 290, 90, 700, 540, 14); ctx.fill();
  text(ctx, `END OF DAY ${state.day} — PROFIT LEDGER`, 640, 140, 26, PALETTE.ink, 'center');
  text(ctx, `Weather today: ${state.weather.name}    Reputation ${state.reputation}%    Served ${state.servedTotal}`, 640, 172, 16, '#6b5a44', 'center', false);
  let y = 210;
  text(ctx, 'Building', 330, y, 15, PALETTE.ink); text(ctx, 'Served', 640, y, 15, PALETTE.ink, 'center'); text(ctx, 'Revenue', 820, y, 15, PALETTE.ink, 'center'); text(ctx, 'Upkeep', 930, y, 15, PALETTE.ink, 'center'); y += 12; ctx.strokeStyle = '#d8c49a'; ctx.beginPath(); ctx.moveTo(320, y); ctx.lineTo(960, y); ctx.stroke(); y += 30;
  for (const row of state.ledger.rows) { text(ctx, row.name, 330, y, 15, PALETTE.ink, 'left', false); text(ctx, `${row.served}`, 640, y, 15, PALETTE.ink, 'center', false); text(ctx, `$${row.revenue}`, 820, y, 15, PALETTE.green, 'center'); text(ctx, `-$${row.upkeep}`, 930, y, 15, PALETTE.red, 'center', false); y += 30; }
  if (!state.ledger.rows.length) { text(ctx, 'No buildings yet — build something tomorrow!', 640, y, 16, PALETTE.ink, 'center'); y += 30; }
  y += 10; text(ctx, `Total revenue  $${state.ledger.revenue}`, 640, y, 18, PALETTE.ink, 'center'); y += 30;
  text(ctx, `Upkeep -$${state.ledger.upkeep}    Staff wages -$${state.ledger.wages}`, 640, y, 18, PALETTE.ink, 'center'); y += 34;
  text(ctx, `NET  ${state.ledger.net >= 0 ? '+' : ''}$${state.ledger.net}`, 640, y, 26, state.ledger.net >= 0 ? PALETTE.green : PALETTE.red, 'center'); y += 32;
  text(ctx, `Money now $${Math.round(state.money)}    Net worth $${netWorth(state)} / $${GOAL.netWorth}`, 640, y, 17, PALETTE.ink, 'center', false); y += 44;
  ctx.fillStyle = PALETTE.teal; rr(ctx, 500, y, 280, 48, 10); ctx.fill(); text(ctx, state.day >= GOAL.lastDay ? 'SEE FINAL RESULT' : 'START NEXT DAY  (Enter)', 640, y + 32, 17, '#fff', 'center');
}
function drawWin(ctx, state) {
  ctx.fillStyle = 'rgba(20,40,48,0.85)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const won = netWorth(state) >= GOAL.netWorth;
  text(ctx, won ? 'YOU WIN — STRIP LEGEND!' : 'DAY 30 — FINAL LEDGER', 640, 240, 40, '#ffd166', 'center');
  text(ctx, `Final net worth $${netWorth(state)}  (goal $${GOAL.netWorth})`, 640, 300, 24, '#fff', 'center');
  text(ctx, `Money $${Math.round(state.money)}   Total revenue $${state.totalRevenue}   Customers served ${state.servedTotal}`, 640, 345, 19, '#fff', 'center', false);
  text(ctx, 'Press Enter to play again', 640, 410, 18, '#fff', 'center', false);
}
