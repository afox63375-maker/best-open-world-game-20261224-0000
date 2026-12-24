// HUD and screens: quest tracker, minimap with route, compass, status bars,
// dialogue, the full parchment map, title, pause, help and ending screens.
import { VIEW, WORLD, LANDMARKS, QUESTS } from './config.js';
import { clamp, dist } from './world.js';
import { currentQuest, stageLabel } from './quests.js';
import { clockLabel, nightAmount } from './render.js';

const INK = '#fff6e0';
const PANEL = 'rgba(22,38,48,0.78)';
const GOLD = '#ffd24e';

function panel(ctx, x, y, w, h, r = 14) {
  ctx.fillStyle = PANEL;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = 'rgba(255,210,78,0.45)'; ctx.lineWidth = 2; ctx.stroke();
}

function text(ctx, str, x, y, size = 17, color = INK, align = 'left', bold = false) {
  ctx.font = `${bold ? 'bold ' : ''}${size}px Georgia, serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(str, x, y);
}

function wrap(ctx, str, x, y, maxWidth, lineHeight, size = 17, color = INK) {
  ctx.font = `${size}px Georgia, serif`;
  const words = str.split(' ');
  let line = '', ly = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      text(ctx, line, x, ly, size, color);
      line = word; ly += lineHeight;
    } else line = trial;
  }
  if (line) text(ctx, line, x, ly, size, color);
  return ly;
}

function bar(ctx, x, y, w, frac, color, label) {
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 13, 6); ctx.fill();
  ctx.fillStyle = color;
  if (frac > 0.01) {
    ctx.beginPath(); ctx.roundRect(x + 2, y + 2, (w - 4) * clamp(frac, 0, 1), 9, 4); ctx.fill();
  }
  text(ctx, label, x + w + 9, y + 11, 14, INK, 'left', true);
}

function lanternRow(ctx, x, y, lit) {
  for (let i = 0; i < 9; i++) {
    const lx = x + i * 21;
    ctx.fillStyle = i < lit ? '#f7c95c' : 'rgba(255,246,224,0.25)';
    ctx.beginPath(); ctx.roundRect(lx, y, 13, 17, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1.4; ctx.stroke();
    if (i < lit) {
      ctx.fillStyle = '#fff3c9';
      ctx.beginPath(); ctx.arc(lx + 6.5, y + 8.5, 3.4, 0, 6.29); ctx.fill();
    }
  }
}

function drawMinimap(ctx, state) {
  const cx = VIEW.width - 118, cy = 118, r = 96;
  const span = 1500; // world units across the minimap
  const p = state.player;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.29); ctx.clip();
  ctx.fillStyle = '#1d6f8e'; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  const srcW = span * 0.5;
  const originX = clamp(p.x - span / 2, 0, WORLD.width - span);
  const originY = clamp(p.y - span / 2, 0, WORLD.height - span);
  ctx.drawImage(state.terrain,
    originX * 0.5, originY * 0.5, srcW, srcW, cx - r, cy - r, r * 2, r * 2);
  const toMap = (x, y) => [cx - r + ((x - originX) / span) * r * 2, cy - r + ((y - originY) / span) * r * 2];
  // Golden route
  if (state.route) {
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    state.route.points.forEach((pt, i) => {
      const [mx, my] = toMap(pt.x, pt.y);
      if (i === 0) ctx.moveTo(mx, my); else ctx.lineTo(mx, my);
    });
    ctx.stroke();
    ctx.setLineDash([]);
  }
  for (const lm of LANDMARKS) {
    const [mx, my] = toMap(lm.x, lm.y);
    if (dist(mx, my, cx, cy) > r - 8) continue;
    ctx.fillStyle = '#fff6e0';
    ctx.beginPath(); ctx.arc(mx, my, 4, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#7a4d08'; ctx.lineWidth = 1.6; ctx.stroke();
  }
  for (const pk of state.world.pickups) {
    if (pk.taken || pk.kind === 'fruit') continue;
    const [mx, my] = toMap(pk.x, pk.y);
    if (dist(mx, my, cx, cy) > r - 6) continue;
    ctx.fillStyle = pk.kind === 'shard' ? '#8fd8ff' : '#ffd7e8';
    ctx.beginPath(); ctx.arc(mx, my, 3, 0, 6.29); ctx.fill();
  }
  if (state.target) {
    const [mx, my] = toMap(state.target.x, state.target.y);
    const d = dist(mx, my, cx, cy);
    const ex = d > r - 14 ? cx + ((mx - cx) / d) * (r - 14) : mx;
    const ey = d > r - 14 ? cy + ((my - cy) / d) * (r - 14) : my;
    ctx.fillStyle = GOLD;
    ctx.beginPath(); ctx.arc(ex, ey, 8, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#7a4d08';
    text(ctx, '!', ex, ey + 5, 14, '#7a4d08', 'center', true);
  }
  // Player arrow
  const [arrowX, arrowY] = toMap(p.x, p.y);
  ctx.save(); ctx.translate(arrowX, arrowY); ctx.rotate(p.angle);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(-8, -8); ctx.lineTo(-4, 0); ctx.lineTo(-8, 8); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2e7d8c'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.restore();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,210,78,0.8)'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.29); ctx.stroke();
  ctx.fillStyle = PANEL;
  ctx.beginPath(); ctx.arc(cx, cy - r - 2, 15, 0, 6.29); ctx.fill();
  text(ctx, 'N', cx, cy - r + 4, 16, GOLD, 'center', true);
  text(ctx, 'M — map', cx, cy + r + 24, 15, INK, 'center', true);
}

export function drawHud(ctx, state) {
  const p = state.player;
  // Quest tracker, top-left
  panel(ctx, 18, 16, 392, 152);
  const quest = currentQuest(state.quests);
  text(ctx, quest ? `TASK ${state.quests.index + 1}/${QUESTS.length} — ${quest.title}` : 'THE VALE IS LIT', 36, 46, 17, GOLD, 'left', true);
  wrap(ctx, stageLabel(state.quests), 36, 74, 356, 21, 17);
  if (state.target) {
    const metres = Math.round(dist(p.x, p.y, state.target.x, state.target.y) / 10);
    text(ctx, `◆ ${state.target.label} · ${metres} m`, 36, 122, 16, '#a8e0f0', 'left', true);
  } else if (quest) {
    text(ctx, '◆ Sparkles on the minimap mark what you seek', 36, 122, 15, '#a8e0f0');
  }
  text(ctx, 'Lanterns', 36, 152, 14, INK, 'left', true);
  lanternRow(ctx, 104, 138, state.quests.lanternsLit);

  drawMinimap(ctx, state);

  // Status, bottom-left
  panel(ctx, 18, VIEW.height - 118, 300, 100);
  bar(ctx, 36, VIEW.height - 98, 150, state.health / 100, '#e86a5a', 'Health');
  bar(ctx, 36, VIEW.height - 76, 150, state.stamina / 100, '#7dd87d', 'Stamina');
  if (state.vehicle && state.vehicle.kind === 'cart') {
    bar(ctx, 36, VIEW.height - 54, 150, state.vehicle.charge / 100, '#ffd24e', 'Cart charge');
  } else if (state.vehicle) {
    const wind = Math.cos(state.vehicle.angle - state.windAngle);
    bar(ctx, 36, VIEW.height - 54, 150, 0.5 + wind * 0.5, '#8fd8ff', 'Wind');
  } else {
    bar(ctx, 36, VIEW.height - 54, 150, state.quests.lanternsLit / 9, '#ffb35c', 'Lanterns');
  }
  text(ctx, `● ${state.coins} coins    ◆ ${state.shards} shards    ○ ${state.pearls} pearls`, 36, VIEW.height - 28, 16, INK, 'left', true);

  // Clock, weather, region, bottom-right
  panel(ctx, VIEW.width - 268, VIEW.height - 84, 250, 66);
  const night = nightAmount(state.dayT);
  const phase = night > 0.7 ? 'Night' : night > 0.35 ? (state.dayT < 0.5 ? 'Dawn' : 'Dusk') : 'Day';
  text(ctx, `${phase} ${clockLabel(state.dayT)} · ${state.weather}`, VIEW.width - 244, VIEW.height - 56, 17, INK, 'left', true);
  text(ctx, state.regionName, VIEW.width - 244, VIEW.height - 32, 16, '#a8e0f0', 'left', true);

  // Speed + vehicle banner
  if (state.vehicle) {
    const kmh = Math.round(Math.abs(state.vehicle.speed) / 9);
    panel(ctx, VIEW.width / 2 - 170, VIEW.height - 64, 340, 46);
    text(ctx, `${state.vehicle.name} · ${kmh} km/h · E to hop out`, VIEW.width / 2, VIEW.height - 35, 17, INK, 'center', true);
  }

  // Interaction prompt
  if (state.prompt) {
    ctx.font = 'bold 19px Georgia, serif';
    const w = ctx.measureText(state.prompt).width + 44;
    panel(ctx, VIEW.width / 2 - w / 2, VIEW.height - 150, w, 42, 21);
    text(ctx, state.prompt, VIEW.width / 2, VIEW.height - 122, 19, GOLD, 'center', true);
  }

  // Toast banner
  if (state.toast && state.toast.until > state.time) {
    const alpha = clamp((state.toast.until - state.time) / 0.6, 0, 1);
    ctx.globalAlpha = alpha;
    panel(ctx, VIEW.width / 2 - 360, 178, 720, 64);
    text(ctx, state.toast.title, VIEW.width / 2, 206, 21, GOLD, 'center', true);
    text(ctx, state.toast.body, VIEW.width / 2, 232, 16, INK, 'center');
    ctx.globalAlpha = 1;
  }

  // Dialogue box
  if (state.dialogue) {
    panel(ctx, 190, VIEW.height - 238, 900, 104);
    text(ctx, `${state.dialogue.name} — ${state.dialogue.role}`, 222, VIEW.height - 204, 19, GOLD, 'left', true);
    wrap(ctx, `“${state.dialogue.line}”`, 222, VIEW.height - 172, 836, 24, 19);
    text(ctx, 'E — continue', 1058, VIEW.height - 148, 15, '#a8e0f0', 'right', true);
  }

  // Controls hint, first minutes only
  if (state.time < 26 && state.screen === 'play') {
    panel(ctx, VIEW.width / 2 - 330, VIEW.height - 116, 660, 40);
    text(ctx, 'WASD move · Shift run · E talk / ride · M map · wheel zoom · H help', VIEW.width / 2, VIEW.height - 90, 17, INK, 'center', true);
  }
}

const REGION_LABELS = [
  ['THE SAFFRON COAST', 250, 1150], ['WHISPERWOOD', 1050, 380], ['THE GREEN HEARTLAND', 1560, 1080],
  ['MIRRORMERE', 2450, 800], ['FROSTCAP', 3080, 210], ['EMBERMESA', 3320, 1400], ['SOUTH MEADOWS', 1720, 2380],
];

export function drawMapScreen(ctx, state) {
  ctx.fillStyle = 'rgba(16,28,38,0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const mx = 70, my = 46, mw = 1140, mh = 628;
  // Parchment
  const g = ctx.createLinearGradient(mx, my, mx + mw, my + mh);
  g.addColorStop(0, '#f2e3bc'); g.addColorStop(0.5, '#ecd9ac'); g.addColorStop(1, '#e2cb96');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 18); ctx.fill();
  ctx.strokeStyle = '#8c6238'; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = 'rgba(140,98,56,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(mx + 12, my + 12, mw - 24, mh - 24, 12); ctx.stroke();

  const ix = mx + 36, iy = my + 84, iw = mw - 320, ih = iw * (WORLD.height / WORLD.width);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(ix, iy, iw, ih, 10); ctx.clip();
  ctx.drawImage(state.terrain, 0, 0, WORLD.width * 0.5, WORLD.height * 0.5, ix, iy, iw, ih);
  ctx.fillStyle = 'rgba(242,227,188,0.18)';
  ctx.fillRect(ix, iy, iw, ih);
  const toMap = (x, y) => [ix + (x / WORLD.width) * iw, iy + (y / WORLD.height) * ih];
  if (state.route) {
    ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.setLineDash([12, 9]);
    ctx.beginPath();
    state.route.points.forEach((pt, i) => {
      const [px, py] = toMap(pt.x, pt.y);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    });
    ctx.stroke();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3.4; ctx.stroke();
    ctx.setLineDash([]);
  }
  for (const [label, x, y] of REGION_LABELS) {
    const [px, py] = toMap(x, y);
    text(ctx, label, px, py, 15, 'rgba(90,64,32,0.85)', 'center', true);
  }
  for (const lm of LANDMARKS) {
    const [px, py] = toMap(lm.x, lm.y);
    ctx.fillStyle = '#fff6e0';
    ctx.beginPath(); ctx.arc(px, py, 7, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#7a4d08'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = '#b8860b';
    ctx.beginPath(); ctx.arc(px, py, 3, 0, 6.29); ctx.fill();
    ctx.font = 'bold 14.5px Georgia, serif';
    const w = ctx.measureText(lm.name).width;
    ctx.fillStyle = 'rgba(242,227,188,0.88)';
    ctx.beginPath(); ctx.roundRect(px - w / 2 - 5, py + 9, w + 10, 19, 6); ctx.fill();
    text(ctx, lm.name, px, py + 24, 14.5, '#5a4020', 'center', true);
  }
  if (state.target) {
    const [px, py] = toMap(state.target.x, state.target.y);
    ctx.fillStyle = '#d94f3d';
    ctx.beginPath(); ctx.arc(px, py, 13, 0, 6.29); ctx.fill();
    text(ctx, '!', px, py + 6, 17, '#ffffff', 'center', true);
  }
  const [px, py] = toMap(state.player.x, state.player.y);
  ctx.save(); ctx.translate(px, py); ctx.rotate(state.player.angle);
  ctx.fillStyle = '#2e7d8c';
  ctx.beginPath(); ctx.moveTo(15, 0); ctx.lineTo(-9, -9); ctx.lineTo(-5, 0); ctx.lineTo(-9, 9); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.restore();
  text(ctx, 'YOU', px, py - 16, 14, '#2e7d8c', 'center', true);
  ctx.restore();
  ctx.strokeStyle = '#8c6238'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(ix, iy, iw, ih, 10); ctx.stroke();

  text(ctx, 'MAP OF TIDEWATER VALE', mx + 40, my + 52, 30, '#5a4020', 'left', true);
  text(ctx, '— coast, forest, desert and snow, one courier road —', mx + 40, my + 76, 16, '#8c6238');
  // Compass rose
  const ccx = ix + iw - 44, ccy = iy + 46;
  ctx.fillStyle = 'rgba(242,227,188,0.9)';
  ctx.beginPath(); ctx.arc(ccx, ccy, 30, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#8c6238'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = '#b8860b';
  ctx.beginPath(); ctx.moveTo(ccx, ccy - 24); ctx.lineTo(ccx - 7, ccy); ctx.lineTo(ccx + 7, ccy); ctx.closePath(); ctx.fill();
  text(ctx, 'N', ccx, ccy - 34, 16, '#5a4020', 'center', true);

  // Side journal
  const jx = ix + iw + 28;
  text(ctx, 'Courier’s Journal', jx, iy + 26, 21, '#5a4020', 'left', true);
  const quest = currentQuest(state.quests);
  let ly = iy + 58;
  if (quest) {
    text(ctx, `Task ${state.quests.index + 1}: ${quest.title}`, jx, ly, 16.5, '#7a4d08', 'left', true);
    ly = wrap(ctx, quest.brief, jx, ly + 24, 232, 20, 15, '#5a4020') + 26;
    ly = wrap(ctx, `Now: ${stageLabel(state.quests)}`, jx, ly, 232, 20, 15, '#2e5f7a') + 30;
  } else {
    ly = wrap(ctx, 'All nine lanterns burn. The vale is yours to roam.', jx, ly, 232, 20, 15, '#5a4020') + 30;
  }
  text(ctx, `Lanterns lit: ${state.quests.lanternsLit} / 9`, jx, ly, 16, '#5a4020', 'left', true); ly += 26;
  text(ctx, `Places discovered: ${state.discovered.size} / ${LANDMARKS.length}`, jx, ly, 16, '#5a4020', 'left', true); ly += 26;
  text(ctx, `Coins ${state.coins} · Shards ${state.shards} · Pearls ${state.pearls}`, jx, ly, 15, '#5a4020'); ly += 34;
  text(ctx, 'Legend', jx, ly, 17, '#5a4020', 'left', true); ly += 24;
  const legend = [['#ffd24e', 'Golden route (roads)'], ['#d94f3d', 'Current task'], ['#2e7d8c', 'You, the courier'], ['#fff6e0', 'Landmark']];
  for (const [c, label] of legend) {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.arc(jx + 8, ly - 5, 7, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#8c6238'; ctx.lineWidth = 1.6; ctx.stroke();
    text(ctx, label, jx + 26, ly, 15, '#5a4020');
    ly += 24;
  }
  ly += 12;
  ly = wrap(ctx, 'Cross the vale on foot, by sun-cart (E beside one) or by sail skiff from either dock.', jx, ly, 232, 20, 15, '#5a4020') + 34;
  text(ctx, 'M / Esc — close map', jx, my + mh - 34, 16, '#7a4d08', 'left', true);
}

export const START_BUTTON = { x: 490, y: 478, w: 300, h: 62 };

export function drawTitle(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, 'rgba(13,32,48,0.55)');
  g.addColorStop(0.55, 'rgba(13,32,48,0.18)');
  g.addColorStop(1, 'rgba(13,32,48,0.62)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  text(ctx, 'TIDEWATER VALE', 640, 150, 76, '#fff6e0', 'center', true);
  text(ctx, 'Courier of the Nine Lanterns', 640, 196, 32, GOLD, 'center', true);
  text(ctx, 'One open world: coast, forest, desert and snow. Walk it, drive the', 640, 248, 19, '#fff6e0', 'center');
  text(ctx, 'sun-cart, sail the skiff — follow the golden route, help the vale’s', 640, 275, 19, '#fff6e0', 'center');
  text(ctx, 'people, and light all nine lanterns before winter.', 640, 302, 19, '#fff6e0', 'center');
  const b = START_BUTTON;
  const hover = state.mouse && state.mouse.x > b.x && state.mouse.x < b.x + b.w && state.mouse.y > b.y && state.mouse.y < b.y + b.h;
  ctx.fillStyle = hover ? '#f2a93a' : '#e8853a';
  ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 16); ctx.fill();
  ctx.strokeStyle = '#fff6e0'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, '▶  Start the route', 640, b.y + 41, 27, '#ffffff', 'center', true);
  panel(ctx, 330, 566, 620, 92);
  text(ctx, 'WASD / arrows — move & drive      E — talk, ride, sail', 640, 600, 18, INK, 'center', true);
  text(ctx, 'Shift — run / boost      M — map & journal      H — help      wheel — zoom', 640, 632, 18, INK, 'center', true);
}

export function drawPause(ctx, state, helpOnly = false) {
  ctx.fillStyle = 'rgba(13,28,40,0.66)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 340, 96, 600, 528);
  text(ctx, helpOnly ? 'How to play' : 'Paused', 640, 156, 40, GOLD, 'center', true);
  const lines = [
    ['Move / drive', 'WASD or arrow keys'],
    ['Run / cart boost', 'Shift (drains stamina / charge)'],
    ['Talk · ride · sail · hop out', 'E beside a person or vehicle'],
    ['Map & journal', 'M — golden route follows the roads'],
    ['Zoom camera', 'Mouse wheel'],
    ['Lantern beam', 'Mouse aims your light at night'],
    ['Pause / help / mute', 'Esc or P · H · N'],
    ['', ''],
    ['Your job', 'Eight courier tasks light eight lanterns;'],
    ['', 'the ninth already burns in Bramblewick.'],
    ['On foot', 'Walk, run and swim. Snow and sand slow you.'],
    ['Sun-cart', 'Fast on roads. Park by a lantern post to charge.'],
    ['Sail skiff', 'Water only. Run with the wind for full speed.'],
    ['Discover', 'Sky shards, tide pearls, fruit, wildlife,'],
    ['', 'ten named landmarks and a day/night vale.'],
  ];
  let ly = 206;
  for (const [a, b] of lines) {
    if (a) text(ctx, a, 392, ly, 18, GOLD, 'left', true);
    if (b) text(ctx, b, 640, ly, 18, INK, 'left');
    ly += 29;
  }
  text(ctx, helpOnly ? 'H / Esc — back to the road' : 'Esc / P — resume · H — help', 640, 596, 18, '#a8e0f0', 'center', true);
}

export function drawWon(ctx, state) {
  ctx.fillStyle = 'rgba(20,26,52,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 290, 150, 700, 420);
  text(ctx, '✦ THE NINE LANTERNS BURN ✦', 640, 228, 38, GOLD, 'center', true);
  lanternRow(ctx, 640 - 94, 256, 9);
  wrap(ctx, 'From Gullspire’s beam to the Embermesa flame, every road in Tidewater Vale is lit. The courier’s ledger is full, the vale is safe for winter — and the roads are still yours.',
    390, 330, 500, 27, 19, INK);
  text(ctx, `Coins earned: ${state.coins}    Sky shards: ${state.shards}    Places found: ${state.discovered.size}/${LANDMARKS.length}`,
    640, 452, 19, '#a8e0f0', 'center', true);
  text(ctx, `Journey time: ${Math.floor(state.time / 60)} min ${Math.floor(state.time % 60)} s`, 640, 484, 18, INK, 'center');
  text(ctx, 'Enter / click — keep roaming the vale', 640, 532, 20, GOLD, 'center', true);
}
