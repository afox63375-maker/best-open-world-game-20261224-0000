// World generation: deterministic terrain, biomes, scatter, buildings,
// collectibles and the road route finder. No DOM here — the same code is
// exercised by the headless logic tests.
import { WORLD, LANDMARKS, ROAD_NODES, ROAD_EDGES, RIVER, LAKE } from './config.js';

export function makeRng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
export const lerp = (a, b, t) => a + (b - a) * t;

function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy || 1;
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / len2, 0, 1);
  return dist(px, py, ax + dx * t, ay + dy * t);
}

/** The wavy western shoreline: ocean lies west of this x at height y. */
export function shoreX(y) {
  return 400 + Math.sin(y * 0.0016) * 90 + Math.sin(y * 0.0043 + 1.7) * 45;
}

export function riverDistance(x, y) {
  let best = Infinity;
  for (let i = 0; i < RIVER.length - 1; i++) {
    best = Math.min(best, distToSegment(x, y, RIVER[i].x, RIVER[i].y, RIVER[i + 1].x, RIVER[i + 1].y));
  }
  return best;
}

export function inLake(x, y) {
  const dx = (x - LAKE.x) / LAKE.rx, dy = (y - LAKE.y) / LAKE.ry;
  return dx * dx + dy * dy < 1;
}

/** Stonebridge deck: a dry strip across the outflow where the road crosses. */
export function onBridge(x, y) {
  return distToSegment(x, y, 2080, 1360, 2520, 1560) < 34 && riverDistance(x, y) < 130;
}

export function isWater(x, y) {
  if (onBridge(x, y)) return false;
  if (x < shoreX(y)) return true;
  if (inLake(x, y)) return true;
  return riverDistance(x, y) < 52;
}

/** Biome name at a point — drives terrain colour, speed and ambience. */
export function biomeAt(x, y) {
  if (isWater(x, y)) return 'water';
  if (x < shoreX(y) + 95) return 'beach';
  const snow = ((x - 3050) / 780) ** 2 + ((y - 330) / 560) ** 2;
  if (snow < 1) return 'snow';
  const desert = ((x - 3300) / 720) ** 2 + ((y - 1800) / 760) ** 2;
  if (desert < 1) return 'desert';
  const forest = ((x - 1050) / 760) ** 2 + ((y - 620) / 560) ** 2;
  if (forest < 1) return 'forest';
  if (riverDistance(x, y) < 120 || inLake(x + 130, y) || inLake(x - 130, y)) return 'shore';
  return 'meadow';
}

export function roadDistance(x, y) {
  let best = Infinity;
  for (const [a, b] of ROAD_EDGES) {
    const A = ROAD_NODES[a], B = ROAD_NODES[b];
    best = Math.min(best, distToSegment(x, y, A.x, A.y, B.x, B.y));
  }
  return best;
}

const TOWN_SPOTS = [
  { cx: 1560, cy: 1420, n: 11, spread: 230, roof: ['#b5523c', '#c96a3a', '#8c4a6b', '#a03d31'] },
  { cx: 800, cy: 1800, n: 10, spread: 210, roof: ['#2e6b7a', '#c98a2b', '#b5523c', '#4a7d5a'] },
  { cx: 2240, cy: 2080, n: 4, spread: 150, roof: ['#8c6b3a', '#a05a2c'] },
  { cx: 1050, cy: 2320, n: 3, spread: 130, roof: ['#6b7a8c', '#b5523c'] },
];

/** Build the whole static world once, from a fixed seed. */
export function buildWorld(seed = 20261224) {
  const rng = makeRng(seed);
  const buildings = [];
  for (const town of TOWN_SPOTS) {
    let placed = 0;
    for (let i = 0; i < town.n * 6 && placed < town.n; i++) {
      const a = rng() * Math.PI * 2, r = 60 + rng() * town.spread;
      const x = town.cx + Math.cos(a) * r, y = town.cy + Math.sin(a) * r * 0.78;
      if (isWater(x, y) || roadDistance(x, y) < 62) continue;
      if (buildings.some((h) => dist(x, y, h.x, h.y) < 108)) continue;
      placed += 1;
      buildings.push({
        x, y, w: 64 + rng() * 44, h: 52 + rng() * 34,
        roof: town.roof[(rng() * town.roof.length) | 0],
        wall: ['#f0e2c8', '#e8d3ae', '#f4ead5', '#e2cfae'][(rng() * 4) | 0],
        angle: (rng() - 0.5) * 0.5, chimney: rng() < 0.6,
      });
    }
  }
  const trees = [], rocks = [], flowers = [], cacti = [], lamps = [];
  let guard = 0;
  while (trees.length < 520 && guard++ < 9000) {
    const x = 120 + rng() * (WORLD.width - 240), y = 80 + rng() * (WORLD.height - 160);
    const b = biomeAt(x, y);
    if (b === 'water' || b === 'beach' || b === 'desert') continue;
    if (roadDistance(x, y) < 46) continue;
    if (buildings.some((h) => dist(x, y, h.x, h.y) < 95)) continue;
    if (LANDMARKS.some((l) => dist(x, y, l.x, l.y) < 165)) continue;
    const density = b === 'forest' ? 0.95 : b === 'snow' ? 0.4 : 0.55;
    if (rng() > density) continue;
    trees.push({ x, y, s: 0.75 + rng() * 0.8, pine: b === 'snow' || b === 'forest' || rng() < 0.35, hue: rng() });
  }
  guard = 0;
  while (rocks.length < 150 && guard++ < 4000) {
    const x = 80 + rng() * (WORLD.width - 160), y = 60 + rng() * (WORLD.height - 120);
    if (isWater(x, y) || roadDistance(x, y) < 40) continue;
    rocks.push({ x, y, s: 0.6 + rng() * 1.5, a: rng() * Math.PI });
  }
  guard = 0;
  while (flowers.length < 420 && guard++ < 6000) {
    const x = 200 + rng() * (WORLD.width - 400), y = 100 + rng() * (WORLD.height - 200);
    const b = biomeAt(x, y);
    if (b !== 'meadow' && b !== 'forest' && b !== 'shore') continue;
    flowers.push({ x, y, c: ['#f2c14e', '#e86a92', '#ffffff', '#9a7de8'][(rng() * 4) | 0], s: 0.7 + rng() * 0.7 });
  }
  guard = 0;
  while (cacti.length < 60 && guard++ < 2000) {
    const x = 2700 + rng() * 1050, y = 1100 + rng() * 1350;
    if (biomeAt(x, y) !== 'desert' || roadDistance(x, y) < 44) continue;
    cacti.push({ x, y, s: 0.8 + rng() * 0.9, bloom: rng() < 0.4 });
  }
  // Lantern posts along the roads: light at night, cart charging points.
  for (const [a, b] of ROAD_EDGES) {
    const A = ROAD_NODES[a], B = ROAD_NODES[b];
    const len = dist(A.x, A.y, B.x, B.y);
    const steps = Math.floor(len / 330);
    for (let i = 1; i <= steps; i++) {
      const t = i / (steps + 1);
      const x = lerp(A.x, B.x, t) + 34, y = lerp(A.y, B.y, t) - 20;
      if (!isWater(x, y)) lamps.push({ x, y });
    }
  }
  const shards = [], pearls = [], fruit = [];
  const shardSpots = [
    [1180, 420], [700, 1050], [1750, 700], [2450, 1050], [3020, 300], [3400, 1500],
    [2240, 1880], [1050, 2400], [1560, 1150], [2900, 950], [520, 1500], [1980, 2300],
    [1350, 1850], [2650, 1850], [900, 700], [3300, 2100], [2100, 500], [600, 2150],
    [1800, 1600], [3100, 700], [1250, 950], [2400, 2350], [3550, 1900], [450, 950],
  ];
  for (const [x, y] of shardSpots) shards.push({ kind: 'shard', x, y, taken: false, bob: rng() * 6.28 });
  for (let i = 0; i < 12; i++) {
    const y = 500 + i * 165 + rng() * 60;
    pearls.push({ kind: 'pearl', x: shoreX(y) + 26 + rng() * 40, y, taken: false, bob: rng() * 6.28 });
  }
  guard = 0;
  while (fruit.length < 16 && guard++ < 2000) {
    const t = trees[(rng() * trees.length) | 0];
    if (!t || t.pine) continue;
    fruit.push({ kind: 'fruit', x: t.x + 26, y: t.y + 30, taken: false, bob: rng() * 6.28 });
  }
  return { buildings, trees, rocks, flowers, cacti, lamps, pickups: [...shards, ...pearls, ...fruit] };
}

/** Solid circles the walker/cart cannot pass: buildings, trees, landmarks. */
export function blockers(world) {
  const list = [];
  for (const b of world.buildings) list.push({ x: b.x, y: b.y, r: Math.max(b.w, b.h) * 0.52 });
  for (const t of world.trees) list.push({ x: t.x, y: t.y + 6, r: 13 * t.s });
  for (const r of world.rocks) if (r.s > 1.1) list.push({ x: r.x, y: r.y, r: 16 * r.s });
  for (const l of LANDMARKS) if (l.icon !== 'lake' && l.icon !== 'bridge') list.push({ x: l.x, y: l.y, r: 46 });
  return list;
}

/** Push a circle of radius r out of every blocker; returns corrected point. */
export function resolveCollisions(x, y, r, solids) {
  for (const s of solids) {
    const d = dist(x, y, s.x, s.y), min = r + s.r;
    if (d > 0.001 && d < min) {
      x = s.x + ((x - s.x) / d) * min;
      y = s.y + ((y - s.y) / d) * min;
    }
  }
  return { x: clamp(x, 30, WORLD.width - 30), y: clamp(y, 30, WORLD.height - 30) };
}

function nearestNode(x, y) {
  let best = 0, bd = Infinity;
  ROAD_NODES.forEach((n, i) => {
    const d = dist(x, y, n.x, n.y);
    if (d < bd) { bd = d; best = i; }
  });
  return best;
}

/**
 * Golden route from (x,y) to (tx,ty): Dijkstra over the road graph, with
 * straight spurs at both ends. Returns the polyline and its length.
 */
export function findRoute(x, y, tx, ty) {
  const start = nearestNode(x, y), goal = nearestNode(tx, ty);
  const prev = new Array(ROAD_NODES.length).fill(-1);
  const cost = new Array(ROAD_NODES.length).fill(Infinity);
  cost[start] = 0;
  const open = new Set([start]);
  while (open.size) {
    let cur = -1, cc = Infinity;
    for (const i of open) if (cost[i] < cc) { cc = cost[i]; cur = i; }
    open.delete(cur);
    if (cur === goal) break;
    for (const [a, b] of ROAD_EDGES) {
      const nxt = a === cur ? b : b === cur ? a : -1;
      if (nxt < 0) continue;
      const w = dist(ROAD_NODES[cur].x, ROAD_NODES[cur].y, ROAD_NODES[nxt].x, ROAD_NODES[nxt].y);
      if (cost[cur] + w < cost[nxt]) { cost[nxt] = cost[cur] + w; prev[nxt] = cur; open.add(nxt); }
    }
  }
  const chain = [];
  for (let i = goal; i !== -1; i = prev[i]) chain.unshift(ROAD_NODES[i]);
  const points = [{ x, y }, ...chain, { x: tx, y: ty }];
  let length = 0;
  for (let i = 1; i < points.length; i++) length += dist(points[i - 1].x, points[i - 1].y, points[i].x, points[i].y);
  return { points, length };
}
