// Screenshot poses behind ?pose=cover|map|town|vista. Each stages the real
// simulation at a moment a player genuinely reaches — mid-route in the
// sun-cart, the parchment map open, a village conversation, the snow road —
// so the four frames show map, character, route, landmarks, task and both
// ways of crossing the world.
import { findRoute, dist } from './world.js';
import { burst } from './sim.js';

function setQuest(state, index, lanternsLit, coins, shards, pearls) {
  state.quests.index = index;
  state.quests.stage = 0;
  state.quests.gathered = 0;
  state.quests.lanternsLit = lanternsLit;
  state.quests.finished = false;
  state.coins = coins;
  state.shards = shards;
  state.pearls = pearls;
}

function routeTo(state, x, y, label, npcId = null) {
  state.target = { x, y, label };
  state.targetNpcId = npcId;
  state.route = findRoute(state.player.x, state.player.y, x, y);
}

function boardCart(state, cartId, x, y, angle, speed) {
  const cart = state.vehicles.find((v) => v.id === cartId);
  cart.x = x; cart.y = y; cart.angle = angle; cart.speed = speed; cart.charge = 82;
  cart.occupied = true;
  state.vehicle = cart;
  state.player.x = x; state.player.y = y; state.player.angle = angle;
  state.player.moving = true;
  return cart;
}

function scatterBirds(state, cx, cy) {
  state.birds = [
    { x: cx - 320, y: cy - 240, vx: 110, vy: 8, phase: 1.2 },
    { x: cx - 250, y: cy - 285, vx: 110, vy: 8, phase: 2.6 },
    { x: cx + 380, y: cy - 200, vx: -95, vy: -6, phase: 4.1 },
    { x: cx + 450, y: cy - 245, vx: -95, vy: -6, phase: 0.4 },
  ];
}

/** Stage `state` for a named pose; returns the screen to show. */
export function stagePose(state, name) {
  state.time = 42;
  state.dialogue = null;
  state.toast = null;
  if (name === 'map') {
    setQuest(state, 7, 8, 386, 9, 5);
    boardCart(state, 'cart1', 2300, 1460, 0.32, 0);
    state.dayT = 0.42;
    state.weather = 'clear';
    state.discovered = new Set(['bramblewick', 'port', 'lighthouse', 'shrine', 'mill', 'lake', 'chapel', 'bridge']);
    routeTo(state, 3260, 1720, 'Embermesa Ruins');
    state.regionName = 'Stonebridge Crossing';
    return 'map';
  }
  if (name === 'town') {
    setQuest(state, 0, 1, 24, 0, 0);
    const marigold = state.npcs.find((n) => n.id === 'marigold');
    marigold.x = 1512; marigold.y = 1478; marigold.angle = 0.5;
    state.player.x = 1592; state.player.y = 1528;
    state.player.angle = Math.atan2(marigold.y - state.player.y, marigold.x - state.player.x);
    state.player.moving = false;
    state.vehicle = null;
    state.dayT = 0.375;
    state.weather = 'clear';
    state.dialogue = {
      name: 'Elder Marigold', role: 'Lantern-keeper',
      line: 'The nine lanterns are going dark, courier. Carry the flame road by road — cart, skiff or your own two feet.',
    };
    routeTo(state, marigold.x, marigold.y, 'Elder Marigold', 'marigold');
    state.regionName = 'Bramblewick Village';
    scatterBirds(state, 1592, 1528);
    return 'play';
  }
  if (name === 'vista') {
    setQuest(state, 6, 7, 512, 8, 5);
    boardCart(state, 'cart1', 2846, 612, -0.72, 210);
    state.dayT = 0.755; // blue dusk on the snowfield
    state.weather = 'clear';
    state.discovered = new Set(['bramblewick', 'port', 'lighthouse', 'shrine', 'mill', 'lake', 'bridge']);
    const sella = state.npcs.find((n) => n.id === 'sella');
    routeTo(state, sella.x, sella.y, 'Sella', 'sella');
    state.regionName = 'The Frostcap Snowfield';
    scatterBirds(state, 2846, 612);
    return 'play';
  }
  // cover: golden hour on the coast road, cart rolling toward Port Saffron,
  // lighthouse behind, harbor ahead, route line leading the eye.
  setQuest(state, 1, 2, 148, 2, 1);
  boardCart(state, 'cart1', 970, 1660, 2.49, 300);
  state.dayT = 0.715;
  state.weather = 'clear';
  state.discovered = new Set(['bramblewick', 'port']);
  const bram = state.npcs.find((n) => n.id === 'bram');
  routeTo(state, bram.x, bram.y, 'Bram', 'bram');
  state.regionName = 'The Saffron Coast';
  burst(state, 970, 1608, '#ffd24e', 10, 90);
  scatterBirds(state, 970, 1660);
  return 'play';
}

export { dist };
