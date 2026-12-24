// Terrain painting: the whole vale is pre-rendered once onto an offscreen
// canvas at half scale — ocean, biomes, river, lake, roads and bridges —
// so each frame only blits the visible slice and draws living things.
import { WORLD, ROAD_NODES, ROAD_EDGES, RIVER, LAKE, LANDMARKS } from './config.js';
import { shoreX, makeRng, biomeAt } from './world.js';

export const TERRAIN_SCALE = 0.5;

function blob(ctx, x, y, rx, ry, color) {
  const g = ctx.createRadialGradient(x, y, 10, x, y, Math.max(rx, ry));
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.translate(x, y); ctx.scale(1, ry / rx); ctx.translate(-x, -y);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, rx, 0, 6.29); ctx.fill();
  ctx.restore();
}

function speckles(ctx, rng, n, color, size, test) {
  ctx.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const x = rng() * WORLD.width, y = rng() * WORLD.height;
    if (test && !test(x, y)) continue;
    const s = size * (0.5 + rng());
    ctx.beginPath(); ctx.ellipse(x, y, s, s * 0.55, rng() * 3, 0, 6.29); ctx.fill();
  }
}

export function paintTerrain() {
  const rng = makeRng(424242);
  const canvas = document.createElement('canvas');
  canvas.width = WORLD.width * TERRAIN_SCALE;
  canvas.height = WORLD.height * TERRAIN_SCALE;
  const ctx = canvas.getContext('2d');
  ctx.scale(TERRAIN_SCALE, TERRAIN_SCALE);

  // Ocean: deep west fading to turquoise at the shore, with wave arcs.
  const sea = ctx.createLinearGradient(0, 0, 900, 0);
  sea.addColorStop(0, '#14486e'); sea.addColorStop(0.55, '#1d6f8e'); sea.addColorStop(1, '#3fa8b5');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  ctx.strokeStyle = 'rgba(255,255,255,0.20)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 260; i++) {
    const y = rng() * WORLD.height, x = rng() * (shoreX(y) - 30);
    ctx.beginPath(); ctx.arc(x, y, 14 + rng() * 30, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }

  // Landmass east of the shoreline.
  ctx.beginPath();
  ctx.moveTo(shoreX(-40), -40);
  for (let y = 0; y <= WORLD.height + 40; y += 40) ctx.lineTo(shoreX(y), y);
  ctx.lineTo(WORLD.width + 40, WORLD.height + 40);
  ctx.lineTo(WORLD.width + 40, -40);
  ctx.closePath();
  const meadow = ctx.createLinearGradient(0, 0, WORLD.width, WORLD.height);
  meadow.addColorStop(0, '#7fb85a'); meadow.addColorStop(0.5, '#8fc464'); meadow.addColorStop(1, '#a8c46a');
  ctx.fillStyle = meadow;
  ctx.fill();
  ctx.save();
  ctx.clip();

  // Biome washes.
  blob(ctx, 1050, 620, 820, 600, 'rgba(46,94,52,0.55)');        // Whisperwood
  blob(ctx, 3300, 1800, 780, 820, 'rgba(232,178,106,0.95)');    // Embermesa
  blob(ctx, 3050, 330, 840, 600, 'rgba(240,246,252,0.97)');     // Frostcap
  blob(ctx, 3080, 360, 580, 420, 'rgba(248,251,255,0.95)');     // snowfield core
  blob(ctx, 3320, 1820, 540, 560, 'rgba(238,190,118,0.9)');     // Embermesa core
  blob(ctx, 1560, 1420, 700, 520, 'rgba(150,205,105,0.35)');    // heartland glow
  blob(ctx, 900, 2200, 620, 460, 'rgba(120,190,110,0.30)');     // south meadows
  speckles(ctx, rng, 2600, 'rgba(70,130,60,0.20)', 16, (x, y) => biomeAt(x, y) === 'meadow');
  speckles(ctx, rng, 1500, 'rgba(30,80,44,0.28)', 20, (x, y) => biomeAt(x, y) === 'forest');
  speckles(ctx, rng, 900, 'rgba(255,255,255,0.5)', 14, (x, y) => biomeAt(x, y) === 'snow');
  speckles(ctx, rng, 700, 'rgba(196,120,60,0.25)', 18, (x, y) => biomeAt(x, y) === 'desert');

  // Desert dune arcs and mesa shelves.
  ctx.strokeStyle = 'rgba(205,140,72,0.55)'; ctx.lineWidth = 7;
  for (let i = 0; i < 42; i++) {
    const x = 2750 + rng() * 1050, y = 1150 + rng() * 1300;
    if (biomeAt(x, y) !== 'desert') continue;
    ctx.beginPath(); ctx.arc(x, y, 40 + rng() * 90, 0.1 * Math.PI, 0.75 * Math.PI); ctx.stroke();
  }
  // Snow sparkle ridges.
  ctx.strokeStyle = 'rgba(190,215,240,0.7)'; ctx.lineWidth = 5;
  for (let i = 0; i < 30; i++) {
    const x = 2450 + rng() * 1300, y = rng() * 800;
    if (biomeAt(x, y) !== 'snow') continue;
    ctx.beginPath(); ctx.arc(x, y, 30 + rng() * 70, 0.15 * Math.PI, 0.8 * Math.PI); ctx.stroke();
  }

  // Farm fields around the heartland and mill.
  const fields = [
    [1250, 1180, 300, 170, '#d9b84e'], [1750, 1180, 260, 150, '#9cc45e'],
    [1300, 1680, 280, 160, '#b5cf6a'], [1980, 2220, 320, 170, '#e3c25c'],
    [980, 1980, 240, 140, '#a8c86a'], [1900, 900, 240, 140, '#cfe08a'],
  ];
  for (const [x, y, w, h, c] of fields) {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.fill();
    ctx.strokeStyle = 'rgba(120,90,40,0.35)'; ctx.lineWidth = 3;
    for (let ly = y + 16; ly < y + h - 8; ly += 18) {
      ctx.beginPath(); ctx.moveTo(x + 10, ly); ctx.lineTo(x + w - 10, ly); ctx.stroke();
    }
  }

  // Beach: a pale ribbon hugging the shoreline.
  ctx.beginPath();
  ctx.moveTo(shoreX(-40), -40);
  for (let y = 0; y <= WORLD.height + 40; y += 40) ctx.lineTo(shoreX(y), y);
  for (let y = WORLD.height + 40; y >= -40; y -= 40) ctx.lineTo(shoreX(y) + 105, y);
  ctx.closePath();
  ctx.fillStyle = '#eed9a4';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 6;
  ctx.beginPath();
  for (let y = -40; y <= WORLD.height + 40; y += 40) {
    const x = shoreX(y) + 4;
    if (y === -40) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // River and lake with sandy banks.
  const waterPath = (width, style) => {
    ctx.strokeStyle = style; ctx.lineWidth = width;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    RIVER.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.stroke();
    ctx.fillStyle = style;
    ctx.beginPath(); ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx + width / 2 - 40, LAKE.ry + width / 2 - 40, 0, 0, 6.29); ctx.fill();
  };
  waterPath(150, '#e6d29a');
  waterPath(112, '#57b6c4');
  waterPath(76, '#3f9db8');
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 4;
  for (let i = 0; i < 60; i++) {
    const a = rng() * 6.28, r = rng() * 0.85;
    const x = LAKE.x + Math.cos(a) * LAKE.rx * r, y = LAKE.y + Math.sin(a) * LAKE.ry * r;
    ctx.beginPath(); ctx.arc(x, y, 12 + rng() * 22, 0.15 * Math.PI, 0.8 * Math.PI); ctx.stroke();
  }

  // Roads: broad tan bed, lighter crown, cobble speckle, edge stones.
  const roadStroke = (width, style) => {
    ctx.strokeStyle = style; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [a, b] of ROAD_EDGES) {
      const A = ROAD_NODES[a], B = ROAD_NODES[b];
      const mx = (A.x + B.x) / 2 + Math.sin(a * 7 + b * 3) * 26;
      const my = (A.y + B.y) / 2 + Math.cos(a * 5 + b * 11) * 26;
      ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.quadraticCurveTo(mx, my, B.x, B.y); ctx.stroke();
    }
  };
  roadStroke(58, '#c8a468');
  roadStroke(44, '#dec08a');
  roadStroke(30, '#e9d2a0');
  ctx.fillStyle = 'rgba(150,115,70,0.4)';
  for (const [a, b] of ROAD_EDGES) {
    const A = ROAD_NODES[a], B = ROAD_NODES[b];
    const len = Math.hypot(B.x - A.x, B.y - A.y);
    for (let d = 0; d < len; d += 26) {
      const t = d / len;
      const x = A.x + (B.x - A.x) * t + (rng() - 0.5) * 30;
      const y = A.y + (B.y - A.y) * t + (rng() - 0.5) * 30;
      ctx.beginPath(); ctx.ellipse(x, y, 4 + rng() * 4, 3 + rng() * 3, rng() * 3, 0, 6.29); ctx.fill();
    }
  }

  // Town plazas and landmark pads.
  for (const lm of LANDMARKS) {
    if (lm.icon === 'lake' || lm.icon === 'bridge') continue;
    ctx.fillStyle = lm.icon === 'ruins' ? 'rgba(205,150,95,0.8)' : 'rgba(233,210,160,0.85)';
    ctx.beginPath(); ctx.ellipse(lm.x, lm.y + 26, 120, 72, 0, 0, 6.29); ctx.fill();
    ctx.strokeStyle = 'rgba(160,120,70,0.5)'; ctx.lineWidth = 4; ctx.stroke();
  }

  // Stonebridge deck over the outflow.
  ctx.save();
  ctx.translate(2300, 1460); ctx.rotate(Math.atan2(1560 - 1360, 2520 - 2080));
  ctx.fillStyle = '#b8ab94'; ctx.fillRect(-250, -36, 500, 72);
  ctx.fillStyle = '#cabd9f';
  for (let x = -240; x < 250; x += 34) ctx.fillRect(x, -32, 28, 64);
  ctx.fillStyle = '#8a7a5e';
  ctx.fillRect(-250, -42, 500, 10); ctx.fillRect(-250, 32, 500, 10);
  ctx.restore();

  // Harbor dock planks reaching into the sea at Port Saffron.
  ctx.fillStyle = '#9a7248';
  ctx.fillRect(430, 1862, 260, 34);
  ctx.fillStyle = '#7d5c38';
  for (let x = 438; x < 690; x += 30) ctx.fillRect(x, 1862, 5, 34);
  ctx.fillRect(2030, 1062, 170, 30); // Mirrormere west dock
  for (let x = 2038; x < 2200; x += 30) ctx.fillRect(x, 1062, 5, 30);

  ctx.restore(); // un-clip landmass
  return canvas;
}
