// Scene rendering: camera, terrain slice, golden route, depth-sorted
// living things, particles, birds, weather and the day/night wash.
import { VIEW, WORLD, LANDMARKS } from './config.js';
import { clamp, isWater } from './world.js';
import { TERRAIN_SCALE } from './terrain.js';
import { drawTree, drawRock, drawCactus, drawBuilding, drawLampPost, drawPickup, drawPerson, drawAnimal, drawVehicle } from './sprites.js';
import { drawLandmark } from './landmarks.js';

/** 0 at noon, 1 at midnight, smooth through dawn and dusk. */
export function nightAmount(dayT) {
  const sun = Math.sin((dayT - 0.25) * Math.PI * 2); // 1 at noon-ish
  return clamp(0.55 - sun * 0.75, 0, 1);
}

export function clockLabel(dayT) {
  const mins = Math.floor(dayT * 24 * 60);
  const h = Math.floor(mins / 60), m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function cameraFor(state) {
  const zoom = state.camera.zoom;
  const w = VIEW.width / zoom, h = VIEW.height / zoom;
  const cx = clamp(state.camera.x, w / 2 - 120, WORLD.width - w / 2 + 120);
  const cy = clamp(state.camera.y, h / 2 - 90, WORLD.height - h / 2 + 90);
  return { cx, cy, zoom, left: cx - w / 2, top: cy - h / 2, width: w, height: h };
}

function drawRoute(ctx, state, time) {
  const route = state.route;
  if (!route || route.points.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(120,80,20,0.55)';
  ctx.lineWidth = 13;
  ctx.setLineDash([2, 26]);
  ctx.lineDashOffset = -time * 46;
  ctx.beginPath();
  route.points.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.stroke();
  ctx.strokeStyle = '#ffd24e';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.setLineDash([]);
  // Destination beacon: a pillar of light and a bouncing marker.
  const end = route.points[route.points.length - 1];
  const pulse = 0.75 + Math.sin(time * 3.2) * 0.25;
  const g = ctx.createLinearGradient(end.x, end.y - 190, end.x, end.y);
  g.addColorStop(0, 'rgba(255,210,78,0)');
  g.addColorStop(1, `rgba(255,210,78,${0.4 * pulse})`);
  ctx.fillStyle = g;
  ctx.fillRect(end.x - 17, end.y - 190, 34, 190);
  ctx.strokeStyle = `rgba(255,210,78,${0.85 * pulse})`;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(end.x, end.y, 40 * pulse + 12, 15 * pulse + 5, 0, 0, 6.29); ctx.stroke();
  const bobY = end.y - 118 + Math.sin(time * 3.2) * 9;
  ctx.fillStyle = '#ffd24e';
  ctx.beginPath();
  ctx.moveTo(end.x, bobY + 30); ctx.lineTo(end.x - 17, bobY); ctx.lineTo(end.x + 17, bobY);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8c5f14'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#7a4d08';
  ctx.font = 'bold 24px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('!', end.x, bobY + 2);
  ctx.restore();
}

function inView(cam, x, y, pad = 160) {
  return x > cam.left - pad && x < cam.left + cam.width + pad && y > cam.top - pad && y < cam.top + cam.height + pad;
}

export function drawScene(ctx, state) {
  const cam = cameraFor(state);
  const time = state.time;
  const night = nightAmount(state.dayT);
  ctx.fillStyle = '#14486e';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.save();
  ctx.translate(VIEW.width / 2, VIEW.height / 2);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.cx, -cam.cy);

  // Terrain slice
  const sx = Math.max(0, cam.left) * TERRAIN_SCALE;
  const sy = Math.max(0, cam.top) * TERRAIN_SCALE;
  const sw = Math.min(WORLD.width, cam.left + cam.width) * TERRAIN_SCALE - sx;
  const sh = Math.min(WORLD.height, cam.top + cam.height) * TERRAIN_SCALE - sy;
  if (sw > 0 && sh > 0) {
    ctx.drawImage(state.terrain, sx, sy, sw, sh, sx / TERRAIN_SCALE, sy / TERRAIN_SCALE, sw / TERRAIN_SCALE, sh / TERRAIN_SCALE);
  }

  // Animated water sparkle where the sea/lake is on screen
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 2.6;
  for (let i = 0; i < 46; i++) {
    const seed = i * 137.5;
    const x = cam.left + ((seed * 7.3 + time * 26) % (cam.width + 120)) - 60;
    const y = cam.top + ((seed * 3.9) % (cam.height + 80)) - 40;
    if (!isWater(x, y)) continue;
    const w = 12 + Math.sin(time * 2 + seed) * 6;
    ctx.beginPath(); ctx.arc(x, y, w, 0.15 * Math.PI, 0.8 * Math.PI); ctx.stroke();
  }

  // Flowers under everything living
  for (const f of state.world.flowers) {
    if (!inView(cam, f.x, f.y, 40)) continue;
    ctx.fillStyle = f.c;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(f.x + Math.cos(a) * 3.4 * f.s, f.y + Math.sin(a) * 3.4 * f.s, 2.6 * f.s, 0, 6.29); ctx.fill();
    }
    ctx.fillStyle = '#f7c95c';
    ctx.beginPath(); ctx.arc(f.x, f.y, 2.2 * f.s, 0, 6.29); ctx.fill();
  }

  drawRoute(ctx, state, time);

  for (const p of state.world.pickups) {
    if (!p.taken && inView(cam, p.x, p.y, 80)) drawPickup(ctx, p, time);
  }
  for (const lamp of state.world.lamps) {
    if (inView(cam, lamp.x, lamp.y, 140)) drawLampPost(ctx, lamp, night, time);
  }

  // Depth-sorted drawables: painter's algorithm by ground y.
  const drawables = [];
  for (const t of state.world.trees) if (inView(cam, t.x, t.y, 200)) drawables.push({ y: t.y + 10, fn: () => drawTree(ctx, t, time) });
  for (const r of state.world.rocks) if (inView(cam, r.x, r.y, 90)) drawables.push({ y: r.y + 8, fn: () => drawRock(ctx, r) });
  for (const c of state.world.cacti) if (inView(cam, c.x, c.y, 90)) drawables.push({ y: c.y + 8, fn: () => drawCactus(ctx, c) });
  for (const b of state.world.buildings) if (inView(cam, b.x, b.y, 220)) drawables.push({ y: b.y + b.h / 2, fn: () => drawBuilding(ctx, b, time, night) });
  for (const lm of LANDMARKS) {
    if (lm.icon === 'lake' || lm.icon === 'bridge') continue;
    if (inView(cam, lm.x, lm.y, 420)) {
      drawables.push({ y: lm.y + 34, fn: () => drawLandmark(ctx, lm, time, night, state.quests.lanternsLit) });
    }
  }
  for (const a of state.animals) if (inView(cam, a.x, a.y, 90)) drawables.push({ y: a.y + 12, fn: () => drawAnimal(ctx, a, time) });
  for (const n of state.npcs) {
    if (inView(cam, n.x, n.y, 120)) {
      const isTarget = state.targetNpcId === n.id;
      drawables.push({
        y: n.y + 16,
        fn: () => {
          drawPerson(ctx, n, { coat: n.coat, hat: n.hat, moving: n.moving, time, name: isTarget ? `${n.name} !` : n.name });
          if (isTarget) {
            const bob = Math.sin(time * 3.4) * 6;
            ctx.fillStyle = '#ffd24e';
            ctx.beginPath();
            ctx.moveTo(n.x, n.y - 96 + bob); ctx.lineTo(n.x - 11, n.y - 116 + bob); ctx.lineTo(n.x + 11, n.y - 116 + bob);
            ctx.closePath(); ctx.fill();
          }
        },
      });
    }
  }
  for (const v of state.vehicles) {
    if (inView(cam, v.x, v.y, 240)) {
      drawables.push({ y: v.y + 24, fn: () => drawVehicle(ctx, v, time, night, state.vehicle === v) });
    }
  }
  if (!state.vehicle) {
    const p = state.player;
    drawables.push({
      y: p.y + 16,
      fn: () => {
        if (p.swimming) {
          ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 3;
          for (let i = 0; i < 2; i++) {
            const r = 20 + ((time * 26 + i * 17) % 34);
            ctx.globalAlpha = 1 - r / 60;
            ctx.beginPath(); ctx.ellipse(p.x, p.y + 8, r, r * 0.4, 0, 0, 6.29); ctx.stroke();
          }
          ctx.globalAlpha = 1;
        }
        drawPerson(ctx, p, { coat: '#2e7d8c', hat: '#e8853a', scarf: '#e8853a', moving: p.moving, time, lantern: true });
      },
    });
  }
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.fn();

  // Particles (sparkles, dust, splashes, celebration)
  for (const pt of state.particles) {
    ctx.globalAlpha = clamp(pt.life / pt.maxLife, 0, 1);
    ctx.fillStyle = pt.color;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, 6.29); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Birds crossing the vale
  ctx.strokeStyle = 'rgba(40,50,60,0.8)';
  ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  for (const bird of state.birds) {
    const flap = Math.sin(time * 9 + bird.phase) * 6;
    ctx.beginPath();
    ctx.moveTo(bird.x - 11, bird.y + flap);
    ctx.quadraticCurveTo(bird.x - 4, bird.y - 4, bird.x, bird.y);
    ctx.quadraticCurveTo(bird.x + 4, bird.y - 4, bird.x + 11, bird.y + flap);
    ctx.stroke();
  }

  ctx.restore();

  // Day/night wash + dusk warmth
  if (night > 0.02) {
    ctx.fillStyle = `rgba(14,24,58,${night * 0.42})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
  if (night > 0.5) {
    // Stars prick through the night wash, twinkling on a fixed lattice.
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 110; i++) {
      const x = (i * 379.7) % VIEW.width;
      const y = (i * 211.3) % (VIEW.height * 0.72);
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(time * 1.4 + i * 2.7));
      ctx.globalAlpha = (night - 0.5) * 1.6 * tw;
      ctx.beginPath(); ctx.arc(x, y, i % 9 === 0 ? 2.1 : 1.2, 0, 6.29); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // A low moon in the north-east corner of the sky.
    ctx.fillStyle = 'rgba(246,240,214,0.92)';
    ctx.beginPath(); ctx.arc(VIEW.width - 336, 74, 24, 0, 6.29); ctx.fill();
    ctx.fillStyle = 'rgba(14,24,58,0.55)';
    ctx.beginPath(); ctx.arc(VIEW.width - 324, 66, 20, 0, 6.29); ctx.fill();
  }
  const dusk = clamp(1 - Math.abs(night - 0.45) * 3.2, 0, 1);
  if (dusk > 0.05) {
    const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
    g.addColorStop(0, `rgba(255,150,80,${0.16 * dusk})`);
    g.addColorStop(1, 'rgba(255,120,80,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
  // Weather
  if (state.weather === 'rain') {
    ctx.strokeStyle = 'rgba(190,220,245,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 130; i++) {
      const x = ((i * 173.3 + time * 340) % (VIEW.width + 80)) - 40;
      const y = ((i * 271.7 + time * 780) % (VIEW.height + 60)) - 30;
      ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 24);
    }
    ctx.stroke();
    ctx.fillStyle = 'rgba(60,80,110,0.14)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  } else if (state.weather === 'mist') {
    for (let i = 0; i < 7; i++) {
      const x = ((i * 331 + time * 22) % (VIEW.width + 520)) - 260;
      const y = 90 + i * 92;
      const g = ctx.createRadialGradient(x, y, 10, x, y, 300);
      g.addColorStop(0, 'rgba(235,242,248,0.20)');
      g.addColorStop(1, 'rgba(235,242,248,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(x, y, 300, 74, 0, 0, 6.29); ctx.fill();
    }
  }
  // Vignette
  const v = ctx.createRadialGradient(640, 360, 420, 640, 360, 860);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(10,20,30,0.28)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}
