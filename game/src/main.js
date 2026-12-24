// Tidewater Vale — entry point. Wires the simulation to canvas, input and
// procedural audio; owns screens (title / play / map / pause / help / won),
// the camera, and the ?pose= screenshot staging.
import { VIEW, STEP } from './config.js';
import { paintTerrain } from './terrain.js';
import { createSim, stepSim, interact } from './sim.js';
import { drawScene } from './render.js';
import { drawHud, drawMapScreen, drawTitle, drawPause, drawWon, START_BUTTON } from './hud.js';
import { Input } from './input.js';
import { ValeAudio } from './audio.js';
import { stagePose } from './shots.js';
import { biomeAt, clamp } from './world.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');
const input = new Input(canvas);
const audio = new ValeAudio();

const state = createSim();
state.terrain = paintTerrain();
state.screen = 'title';
state.camera = { x: 1560, y: 1420, zoom: 0.82 };
state.mouse = input.mouse;

const params = new URLSearchParams(location.search);
const pose = params.get('pose');
state.frozen = Boolean(pose); // screenshot poses hold the staged moment
if (pose) {
  state.screen = stagePose(state, pose);
  state.camera.x = state.player.x;
  state.camera.y = state.player.y;
  state.camera.zoom = pose === 'town' ? 1.02 : pose === 'cover' ? 0.88 : 0.9;
  if (pose === 'cover') { state.camera.x -= 60; state.camera.y -= 90; }
  if (pose === 'vista') { state.camera.x += 90; state.camera.y -= 60; }
}

function announce(message) {
  status.textContent = message;
}

function handleEvents(events) {
  for (const e of events) {
    if (e.type === 'pickup') { audio.pickup(); if (e.kind !== 'fruit') audio.coin(); }
    else if (e.type === 'quest-done') { audio.questDone(); audio.bell(); announce(`Lantern lit: ${e.quest.title}`); }
    else if (e.type === 'quest-start') announce(`New task: ${e.quest.title}`);
    else if (e.type === 'game-won') { state.screen = 'won'; audio.bell(); }
    else if (e.type === 'talk') audio.talk();
    else if (e.type === 'splash' || e.type === 'grounded') audio.splash();
    else if (e.type === 'bump') audio.bump();
    else if (e.type === 'footstep' && e.swimming) audio.splash();
    else if (e.type === 'charge-empty') {
      state.toast = { title: 'The sun-cart is out of charge', body: 'Park beside a lantern post or a landmark to recharge.', until: state.time + 5 };
    } else if (e.type === 'charged') {
      state.toast = { title: 'Sun-cart fully charged', body: 'Shift gives you a boost on the open road.', until: state.time + 3.5 };
    } else if (e.type === 'discovered') announce(`Discovered ${e.landmark.name}`);
  }
}

function startGame() {
  audio.ensure();
  if (state.screen === 'title') {
    state.screen = 'play';
    state.toast = {
      title: 'Task 1 — The Courier’s Satchel',
      body: 'Speak with Elder Marigold by the Bramblewick lantern post. Follow the golden route.',
      until: state.time + 7,
    };
    announce('Tidewater Vale started. Speak with Elder Marigold.');
  }
}

let last = performance.now();
let accumulator = 0;
let titlePan = 0;

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (state.frozen) {
    // Posed screenshot: advance only the visual clock (route dashes, lamp
    // flicker, sail sway) and draw the staged frame; no simulation step.
    state.time += dt;
    drawScene(ctx, state);
    if (state.screen === 'map') drawMapScreen(ctx, state);
    else drawHud(ctx, state);
    input.endFrame();
    return;
  }

  // Screen transitions from keys and clicks
  if (input.hit('n')) { audio.ensure(); audio.toggleMute(); }
  if (state.screen === 'title') {
    titlePan += dt;
    state.camera.x = 1560 + Math.sin(titlePan * 0.07) * 420;
    state.camera.y = 1420 + Math.cos(titlePan * 0.05) * 240;
    state.camera.zoom = 0.8;
    state.dayT = 0.66 + Math.sin(titlePan * 0.03) * 0.03;
    if (input.hit('enter', ' ')) startGame();
    if (input.mouse.clicked) {
      const b = START_BUTTON;
      if (input.mouse.x > b.x && input.mouse.x < b.x + b.w && input.mouse.y > b.y && input.mouse.y < b.y + b.h) startGame();
    }
    // Ambient life behind the title
    accumulator += dt;
    while (accumulator >= STEP) {
      stepSim(state, { move: { x: 0, y: 0, active: false, run: false }, drive: { throttle: 0, steer: 0, boost: false } }, STEP);
      accumulator -= STEP;
    }
    state.toast = null;
    state.dialogue = null;
  } else if (state.screen === 'map') {
    if (input.hit('m', 'escape', 'tab')) state.screen = 'play';
  } else if (state.screen === 'pause' || state.screen === 'help') {
    if (input.hit('escape', 'p')) state.screen = 'play';
    if (input.hit('h')) state.screen = state.screen === 'help' ? 'play' : 'help';
  } else if (state.screen === 'won') {
    if (input.hit('enter', ' ') || input.mouse.clicked) state.screen = 'play';
    accumulator += dt;
    while (accumulator >= STEP) {
      handleEvents(stepSim(state, { move: input.moveVector(), drive: input.driveVector() }, STEP));
      accumulator -= STEP;
    }
  } else {
    // play
    if (input.hit('m', 'tab')) state.screen = 'map';
    else if (input.hit('escape', 'p')) state.screen = 'pause';
    else if (input.hit('h')) state.screen = 'help';
    if (input.hit('e', 'f')) { audio.ensure(); handleEvents(interact(state)); }
    if (input.mouse.clicked) audio.ensure();
    if (input.zoomDelta) state.camera.zoom = clamp(state.camera.zoom - input.zoomDelta * 0.09, 0.62, 1.35);
    accumulator += dt;
    let guard = 0;
    while (accumulator >= STEP && guard++ < 8) {
      handleEvents(stepSim(state, { move: input.moveVector(), drive: input.driveVector() }, STEP));
      accumulator -= STEP;
    }
    // Camera follows with lookahead toward travel direction
    const p = state.player;
    const look = state.vehicle ? 130 : 46;
    const tx = p.x + Math.cos(p.angle) * look * (p.moving ? 1 : 0.25);
    const ty = p.y + Math.sin(p.angle) * look * (p.moving ? 1 : 0.25);
    const ease = 1 - Math.pow(0.0015, dt);
    state.camera.x += (tx - state.camera.x) * ease;
    state.camera.y += (ty - state.camera.y) * ease;
    const night = state.dayT > 0.78 || state.dayT < 0.22;
    audio.update(dt, biomeAt(p.x, p.y), night);
  }

  drawScene(ctx, state);
  if (state.screen === 'title') drawTitle(ctx, state);
  else if (state.screen === 'map') drawMapScreen(ctx, state);
  else if (state.screen === 'pause') { drawHud(ctx, state); drawPause(ctx, state); }
  else if (state.screen === 'help') { drawHud(ctx, state); drawPause(ctx, state, true); }
  else if (state.screen === 'won') { drawHud(ctx, state); drawWon(ctx, state); }
  else drawHud(ctx, state);

  input.endFrame();
}
requestAnimationFrame(frame);
announce('Tidewater Vale: courier of the nine lanterns. Press Enter to start.');
