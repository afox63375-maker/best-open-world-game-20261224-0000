// Villagers and wildlife: gentle wanderers with homes, dialogue and moods.
import { NPC_DEFS } from './config.js';
import { clamp, dist, isWater, makeRng } from './world.js';

export function makeNpcs() {
  return NPC_DEFS.map((def, i) => ({
    ...def, homeX: def.x, homeY: def.y, angle: i * 1.3, walkPhase: i * 2.1,
    targetX: def.x, targetY: def.y, wait: i * 0.7, lineIndex: 0, moving: false,
  }));
}

export function stepNpcs(npcs, dt, rng, player) {
  for (const n of npcs) {
    const nearPlayer = dist(n.x, n.y, player.x, player.y) < 130;
    if (nearPlayer) {
      // Turn to face the courier and stand still for a chat.
      n.angle = Math.atan2(player.y - n.y, player.x - n.x);
      n.moving = false;
      continue;
    }
    if (n.wait > 0) { n.wait -= dt; n.moving = false; continue; }
    const d = dist(n.x, n.y, n.targetX, n.targetY);
    if (d < 8) {
      n.wait = 1.5 + rng() * 4;
      const a = rng() * Math.PI * 2, r = 30 + rng() * 110;
      const tx = n.homeX + Math.cos(a) * r, ty = n.homeY + Math.sin(a) * r * 0.8;
      if (!isWater(tx, ty)) { n.targetX = tx; n.targetY = ty; }
      continue;
    }
    n.angle = Math.atan2(n.targetY - n.y, n.targetX - n.x);
    n.x += Math.cos(n.angle) * 46 * dt;
    n.y += Math.sin(n.angle) * 46 * dt;
    n.walkPhase += dt * 7;
    n.moving = true;
  }
}

export function nextLine(npc) {
  const line = npc.lines[npc.lineIndex % npc.lines.length];
  npc.lineIndex += 1;
  return line;
}

const ANIMAL_SPOTS = [
  ['sheep', 1750, 1250], ['sheep', 1820, 1330], ['sheep', 1690, 1350],
  ['deer', 1050, 760], ['deer', 1300, 430], ['deer', 900, 520],
  ['fox', 2050, 1750], ['goat', 2900, 620], ['goat', 3150, 560],
  ['sheep', 2350, 2150], ['deer', 1950, 950], ['fox', 1400, 2050],
];

export function makeAnimals() {
  const rng = makeRng(777);
  return ANIMAL_SPOTS.map(([kind, x, y], i) => ({
    kind, x, y, homeX: x, homeY: y, angle: rng() * 6.28,
    phase: i * 1.7, wait: rng() * 3, targetX: x, targetY: y, moving: false, graze: 0,
  }));
}

export function stepAnimals(animals, dt, rng, player) {
  for (const a of animals) {
    const flee = dist(a.x, a.y, player.x, player.y) < 95 && (a.kind === 'deer' || a.kind === 'fox');
    if (flee) {
      a.angle = Math.atan2(a.y - player.y, a.x - player.x);
      const nx = a.x + Math.cos(a.angle) * 190 * dt;
      const ny = a.y + Math.sin(a.angle) * 190 * dt;
      if (!isWater(nx, ny)) { a.x = nx; a.y = ny; }
      a.phase += dt * 13; a.moving = true; a.graze = 0;
      continue;
    }
    if (a.wait > 0) {
      a.wait -= dt; a.moving = false;
      a.graze = clamp(a.graze + dt * 2, 0, 1);
      continue;
    }
    const d = dist(a.x, a.y, a.targetX, a.targetY);
    if (d < 10) {
      a.wait = 2 + rng() * 5;
      const ang = rng() * Math.PI * 2, r = 40 + rng() * 170;
      const tx = a.homeX + Math.cos(ang) * r, ty = a.homeY + Math.sin(ang) * r * 0.8;
      if (!isWater(tx, ty)) { a.targetX = tx; a.targetY = ty; }
      continue;
    }
    a.graze = clamp(a.graze - dt * 3, 0, 1);
    a.angle = Math.atan2(a.targetY - a.y, a.targetX - a.x);
    const sp = a.kind === 'sheep' ? 34 : 62;
    a.x += Math.cos(a.angle) * sp * dt;
    a.y += Math.sin(a.angle) * sp * dt;
    a.phase += dt * 8;
    a.moving = true;
  }
}
