// Simulation: player movement on foot and swimming, driving, pickups,
// discovery, day cycle, weather, birds and particles. DOM-free so the
// headless tests can play whole routes through the real rules.
import { START, LANDMARKS, VEHICLE_DEFS, DAY_LENGTH } from './config.js';
import { buildWorld, blockers, resolveCollisions, isWater, biomeAt, roadDistance, findRoute, dist, clamp, makeRng } from './world.js';
import { newQuestState, talkTo, collectItem, checkReach, stageTarget, currentStage } from './quests.js';
import { makeVehicle, stepVehicle, idleVehicle } from './vehicle.js';
import { makeNpcs, stepNpcs, nextLine, makeAnimals, stepAnimals } from './npc.js';

const REGION_NAMES = {
  water: 'On the water', beach: 'The Saffron Coast', forest: 'Whisperwood',
  snow: 'The Frostcap Snowfield', desert: 'The Embermesa Desert',
  shore: 'Mirrormere Shore', meadow: 'The Green Heartland',
};

export function createSim() {
  const world = buildWorld();
  return {
    world,
    solids: blockers(world),
    player: { x: START.x, y: START.y, angle: -Math.PI / 2, walkPhase: 0, moving: false, swimming: false },
    vehicles: VEHICLE_DEFS.map(makeVehicle),
    vehicle: null,
    npcs: makeNpcs(),
    animals: makeAnimals(),
    quests: newQuestState(),
    coins: 0, shards: 0, pearls: 0,
    health: 100, stamina: 100,
    time: 0, dayT: 0.34, weather: 'clear', weatherTimer: 70,
    windAngle: 0.7,
    route: null, target: null, targetNpcId: null, routeTimer: 0,
    discovered: new Set(['bramblewick']),
    particles: [], birds: [],
    toast: null, dialogue: null, prompt: null,
    regionName: 'Bramblewick Village',
    rng: makeRng(987654),
    stepCount: 0,
  };
}

export function burst(state, x, y, color, n = 16, speed = 130) {
  for (let i = 0; i < n; i++) {
    const a = state.rng() * Math.PI * 2, s = speed * (0.35 + state.rng());
    state.particles.push({
      x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60,
      life: 0.7 + state.rng() * 0.6, maxLife: 1.2, size: 2.5 + state.rng() * 3.5, color,
    });
  }
}

function refreshTarget(state) {
  const stage = currentStage(state.quests);
  state.targetNpcId = stage && stage.kind === 'talk' ? stage.npc : null;
  state.target = stageTarget(state.quests, state.npcs);
  if (state.target) {
    state.route = findRoute(state.player.x, state.player.y, state.target.x, state.target.y);
  } else if (stage && stage.kind === 'gather') {
    // Route to the nearest uncollected item of the wanted kind.
    let best = null, bd = Infinity;
    for (const pk of state.world.pickups) {
      if (pk.taken || pk.kind !== stage.item) continue;
      const d = dist(state.player.x, state.player.y, pk.x, pk.y);
      if (d < bd) { bd = d; best = pk; }
    }
    if (best) {
      state.target = { x: best.x, y: best.y, label: stage.item === 'shard' ? 'Sky shard' : 'Tide pearl' };
      state.route = findRoute(state.player.x, state.player.y, best.x, best.y);
    } else state.route = null;
  } else state.route = null;
}

function handleQuestEvents(state, events, out) {
  for (const e of events) {
    out.push(e);
    if (e.type === 'quest-done') {
      burst(state, state.player.x, state.player.y - 30, '#ffd24e', 42, 210);
      burst(state, state.player.x, state.player.y - 30, '#ff9a5c', 26, 150);
      state.toast = {
        title: `✦ Lantern lit — ${e.quest.title} (+${e.reward} coins)`,
        body: e.text, until: state.time + 6,
      };
    } else if (e.type === 'quest-start') {
      state.toast = { title: `New task — ${e.quest.title}`, body: e.text, until: state.time + 6 };
    } else if (e.type === 'stage') {
      state.toast = { title: 'Task updated', body: e.text, until: state.time + 4.5 };
    }
  }
}

/** E key: talk, board a vehicle, or hop out. Returns event list. */
export function interact(state) {
  const out = [];
  const p = state.player;
  if (state.dialogue) { state.dialogue = null; return out; }
  if (state.vehicle) {
    const v = state.vehicle;
    v.occupied = false;
    state.vehicle = null;
    const side = v.angle + Math.PI / 2;
    p.x = v.x + Math.cos(side) * 52;
    p.y = v.y + Math.sin(side) * 52;
    const fixed = resolveCollisions(p.x, p.y, 16, state.solids);
    p.x = fixed.x; p.y = fixed.y;
    out.push({ type: 'exit-vehicle', vehicle: v });
    return out;
  }
  // Nearest wins: standing by the cart boards it even if Juno is chatting
  // nearby; standing by a person talks even with a vehicle in reach.
  let bestNpc = null, npcDist = 105;
  for (const n of state.npcs) {
    const d = dist(p.x, p.y, n.x, n.y);
    if (d < npcDist) { npcDist = d; bestNpc = n; }
  }
  let bestVehicle = null, vehicleDist = 125;
  for (const v of state.vehicles) {
    const d = dist(p.x, p.y, v.x, v.y);
    if (d < vehicleDist) { vehicleDist = d; bestVehicle = v; }
  }
  if (bestNpc && (!bestVehicle || npcDist <= vehicleDist)) {
    const events = talkTo(state, bestNpc.id);
    state.dialogue = { name: bestNpc.name, role: bestNpc.role, line: nextLine(bestNpc) };
    handleQuestEvents(state, events, out);
    out.push({ type: 'talk', npc: bestNpc });
    refreshTarget(state);
    return out;
  }
  if (bestVehicle) {
    state.vehicle = bestVehicle;
    bestVehicle.occupied = true;
    p.x = bestVehicle.x; p.y = bestVehicle.y;
    out.push({ type: 'enter-vehicle', vehicle: bestVehicle });
  }
  return out;
}

function nearestPrompt(state) {
  if (state.dialogue) return null;
  if (state.vehicle) return null;
  const p = state.player;
  let npc = null, npcDist = 105;
  for (const n of state.npcs) {
    const d = dist(p.x, p.y, n.x, n.y);
    if (d < npcDist) { npcDist = d; npc = n; }
  }
  let vehicle = null, vehicleDist = 125;
  for (const v of state.vehicles) {
    const d = dist(p.x, p.y, v.x, v.y);
    if (d < vehicleDist) { vehicleDist = d; vehicle = v; }
  }
  if (vehicle && (!npc || vehicleDist < npcDist)) {
    return vehicle.kind === 'cart' ? `E — Drive the ${vehicle.name}` : `E — Sail the ${vehicle.name}`;
  }
  if (npc) return `E — Talk to ${npc.name}`;
  return null;
}

export function stepSim(state, input, dt) {
  const out = [];
  const p = state.player;
  state.time += dt;
  state.stepCount += 1;
  state.dayT = (state.dayT + dt / DAY_LENGTH) % 1;
  state.windAngle += Math.sin(state.time * 0.01) * dt * 0.02;

  state.weatherTimer -= dt;
  if (state.weatherTimer <= 0) {
    state.weatherTimer = 55 + state.rng() * 70;
    const roll = state.rng();
    state.weather = roll < 0.62 ? 'clear' : roll < 0.82 ? 'mist' : 'rain';
    out.push({ type: 'weather', weather: state.weather });
  }

  if (state.vehicle) {
    const v = state.vehicle;
    const nearLamp = state.world.lamps.some((l) => dist(v.x, v.y, l.x, l.y) < 120)
      || LANDMARKS.some((l) => dist(v.x, v.y, l.x, l.y) < 200);
    out.push(...stepVehicle(v, input.drive, dt, state.solids, state.windAngle, nearLamp));
    p.x = v.x; p.y = v.y; p.angle = v.angle; p.moving = Math.abs(v.speed) > 12; p.swimming = false;
    if (Math.abs(v.speed) > 200 && state.stepCount % 4 === 0) {
      state.particles.push({
        x: v.x - Math.cos(v.angle) * 40, y: v.y - Math.sin(v.angle) * 40 + 14,
        vx: (state.rng() - 0.5) * 40, vy: -24 - state.rng() * 30,
        life: 0.55, maxLife: 0.55, size: 3.4, color: v.kind === 'skiff' ? '#dff4ff' : '#e8d9b0',
      });
    }
  } else {
    const mv = input.move;
    const biome = biomeAt(p.x, p.y);
    p.swimming = isWater(p.x, p.y);
    let speed = 218;
    if (p.swimming) speed = 108;
    else if (biome === 'snow') speed = 158;
    else if (biome === 'desert') speed = 172;
    else if (roadDistance(p.x, p.y) < 34) speed = 248;
    const wantRun = mv.run && mv.active && state.stamina > 1 && !p.swimming;
    if (wantRun) {
      speed *= 1.62;
      state.stamina = Math.max(0, state.stamina - dt * 17);
    } else {
      state.stamina = Math.min(100, state.stamina + dt * (mv.active ? 7 : 15));
    }
    p.moving = mv.active;
    if (mv.active) {
      p.angle = Math.atan2(mv.y, mv.x);
      p.x += mv.x * speed * dt;
      p.y += mv.y * speed * dt;
      p.walkPhase += dt * (wantRun ? 13 : 9.5);
      const fixed = resolveCollisions(p.x, p.y, 16, state.solids);
      p.x = fixed.x; p.y = fixed.y;
      if (state.stepCount % 16 === 0) out.push({ type: 'footstep', swimming: p.swimming });
    }
    if (p.swimming) state.stamina = Math.max(0, state.stamina - dt * 3.2);
  }
  for (const v of state.vehicles) if (v !== state.vehicle) idleVehicle(v, dt);

  stepNpcs(state.npcs, dt, state.rng, p);
  stepAnimals(state.animals, dt, state.rng, p);

  // Pickups
  for (const pk of state.world.pickups) {
    if (pk.taken) continue;
    if (dist(p.x, p.y, pk.x, pk.y) < 44) {
      pk.taken = true;
      if (pk.kind === 'shard') { state.shards += 1; state.coins += 8; }
      if (pk.kind === 'pearl') { state.pearls += 1; state.coins += 6; }
      if (pk.kind === 'fruit') { state.health = clamp(state.health + 26, 0, 100); state.stamina = 100; }
      burst(state, pk.x, pk.y - 16, pk.kind === 'shard' ? '#8fd8ff' : pk.kind === 'pearl' ? '#ffd7e8' : '#ff9a8a', 18, 140);
      out.push({ type: 'pickup', kind: pk.kind });
      handleQuestEvents(state, collectItem(state, pk.kind), out);
      refreshTarget(state);
    }
  }

  handleQuestEvents(state, checkReach(state), out);

  // Discovery + region label
  let nearest = null, nd = Infinity;
  for (const lm of LANDMARKS) {
    const d = dist(p.x, p.y, lm.x, lm.y);
    if (d < nd) { nd = d; nearest = lm; }
    if (d < 300 && !state.discovered.has(lm.id)) {
      state.discovered.add(lm.id);
      state.coins += 10;
      state.toast = { title: `✦ Discovered — ${lm.name} (+10 coins)`, body: lm.blurb, until: state.time + 5 };
      out.push({ type: 'discovered', landmark: lm });
    }
  }
  state.regionName = nd < 330 ? nearest.name : REGION_NAMES[biomeAt(p.x, p.y)];

  // Route refresh (cheap Dijkstra, throttled)
  state.routeTimer -= dt;
  if (state.routeTimer <= 0) {
    state.routeTimer = 0.45;
    refreshTarget(state);
  }
  state.prompt = nearestPrompt(state);

  // Birds drift across the vale
  if (state.birds.length < 7 && state.rng() < dt * 0.35) {
    const fromWest = state.rng() < 0.5;
    state.birds.push({
      x: fromWest ? -60 : 3900, y: 200 + state.rng() * 2000,
      vx: (fromWest ? 1 : -1) * (95 + state.rng() * 60), vy: (state.rng() - 0.5) * 26,
      phase: state.rng() * 6.28,
    });
  }
  state.birds = state.birds.filter((b) => b.x > -160 && b.x < 4000);
  for (const b of state.birds) { b.x += b.vx * dt; b.y += b.vy * dt; }

  // Particles
  for (const pt of state.particles) {
    pt.life -= dt;
    pt.x += pt.vx * dt; pt.y += pt.vy * dt;
    pt.vy += 190 * dt;
    pt.vx *= 0.985;
  }
  state.particles = state.particles.filter((pt) => pt.life > 0);

  state.health = clamp(state.health + dt * 0.7, 0, 100);
  return out;
}
