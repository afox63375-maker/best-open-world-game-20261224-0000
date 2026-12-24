// Sprite painting: every character, vehicle, building and landmark is drawn
// with canvas paths at draw time — no image files, all original art.
import { clamp } from './world.js';

export function shadow(ctx, x, y, rx, ry, alpha = 0.22) {
  ctx.fillStyle = `rgba(20,40,30,${alpha})`;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.29); ctx.fill();
}

export function drawTree(ctx, t, time) {
  const sway = Math.sin(time * 0.9 + t.x * 0.01 + t.y * 0.013) * 2.2;
  shadow(ctx, t.x + 10 * t.s, t.y + 14 * t.s, 30 * t.s, 11 * t.s, 0.18);
  ctx.fillStyle = '#6e4a2c';
  ctx.fillRect(t.x - 4 * t.s, t.y - 6 * t.s, 8 * t.s, 20 * t.s);
  if (t.pine) {
    const greens = ['#2c5f46', '#35704f', '#40855c'];
    for (let i = 0; i < 3; i++) {
      const w = (44 - i * 11) * t.s, y = t.y - (16 + i * 26) * t.s;
      ctx.fillStyle = greens[i];
      ctx.beginPath();
      ctx.moveTo(t.x - w / 2 + sway * i * 0.4, y);
      ctx.lineTo(t.x + w / 2 + sway * i * 0.4, y);
      ctx.lineTo(t.x + sway * (i + 1) * 0.5, y - 34 * t.s);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.arc(t.x + sway * 1.5, t.y - 96 * t.s, 5 * t.s, 0, 6.29); ctx.fill();
  } else {
    const base = t.hue < 0.18 ? ['#d98a3a', '#e8a34e', '#f2bc66'] : ['#3f7d3a', '#4f9a48', '#6ab85c'];
    const blobs = [[0, -46, 30], [-22, -30, 22], [22, -30, 22], [0, -66, 24]];
    blobs.forEach(([dx, dy, r], i) => {
      ctx.fillStyle = base[i % 3];
      ctx.beginPath(); ctx.arc(t.x + dx * t.s + sway, t.y + dy * t.s, r * t.s, 0, 6.29); ctx.fill();
    });
    ctx.fillStyle = 'rgba(255,255,220,0.35)';
    ctx.beginPath(); ctx.arc(t.x - 10 * t.s + sway, t.y - 62 * t.s, 12 * t.s, 0, 6.29); ctx.fill();
    if (t.hue > 0.8) {
      ctx.fillStyle = '#e86a5a';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.arc(t.x + Math.sin(i * 2.4 + t.x) * 24 * t.s + sway, t.y - (34 + (i % 3) * 14) * t.s, 3.4 * t.s, 0, 6.29);
        ctx.fill();
      }
    }
  }
}

export function drawRock(ctx, r) {
  shadow(ctx, r.x + 6 * r.s, r.y + 8 * r.s, 20 * r.s, 8 * r.s, 0.2);
  ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.a);
  ctx.fillStyle = '#8d97a3';
  ctx.beginPath();
  ctx.moveTo(-18 * r.s, 8 * r.s); ctx.lineTo(-10 * r.s, -12 * r.s); ctx.lineTo(8 * r.s, -16 * r.s);
  ctx.lineTo(19 * r.s, 2 * r.s); ctx.lineTo(12 * r.s, 10 * r.s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#aeb8c2';
  ctx.beginPath();
  ctx.moveTo(-10 * r.s, -12 * r.s); ctx.lineTo(8 * r.s, -16 * r.s); ctx.lineTo(12 * r.s, -2 * r.s);
  ctx.lineTo(-4 * r.s, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawCactus(ctx, c) {
  shadow(ctx, c.x + 6, c.y + 10, 16 * c.s, 6 * c.s, 0.2);
  ctx.strokeStyle = '#3f7d4a'; ctx.lineCap = 'round';
  ctx.lineWidth = 13 * c.s;
  ctx.beginPath(); ctx.moveTo(c.x, c.y + 8); ctx.lineTo(c.x, c.y - 38 * c.s); ctx.stroke();
  ctx.lineWidth = 9 * c.s;
  ctx.beginPath(); ctx.moveTo(c.x, c.y - 18 * c.s); ctx.lineTo(c.x - 16 * c.s, c.y - 18 * c.s); ctx.lineTo(c.x - 16 * c.s, c.y - 34 * c.s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(c.x, c.y - 26 * c.s); ctx.lineTo(c.x + 15 * c.s, c.y - 26 * c.s); ctx.lineTo(c.x + 15 * c.s, c.y - 42 * c.s); ctx.stroke();
  if (c.bloom) {
    ctx.fillStyle = '#e86a92';
    ctx.beginPath(); ctx.arc(c.x, c.y - 46 * c.s, 5 * c.s, 0, 6.29); ctx.fill();
  }
}

export function drawBuilding(ctx, b, time, night) {
  shadow(ctx, b.x + 14, b.y + b.h / 2 + 8, b.w * 0.62, 14, 0.22);
  ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.angle);
  ctx.fillStyle = b.wall;
  ctx.beginPath(); ctx.roundRect(-b.w / 2, -b.h / 2, b.w, b.h, 6); ctx.fill();
  ctx.fillStyle = 'rgba(120,85,50,0.25)';
  ctx.fillRect(-b.w / 2, b.h / 2 - 8, b.w, 8);
  // Roof: two slopes meeting at a ridge, with shingle lines.
  ctx.fillStyle = b.roof;
  ctx.beginPath();
  ctx.moveTo(-b.w / 2 - 9, -b.h / 2 + 4); ctx.lineTo(0, -b.h / 2 - 26); ctx.lineTo(b.w / 2 + 9, -b.h / 2 + 4);
  ctx.lineTo(b.w / 2 + 9, b.h / 2 - 14); ctx.lineTo(-b.w / 2 - 9, b.h / 2 - 14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.moveTo(-b.w / 2 - 9, -b.h / 2 + 4); ctx.lineTo(0, -b.h / 2 - 26); ctx.lineTo(0, b.h / 2 - 14);
  ctx.lineTo(-b.w / 2 - 9, b.h / 2 - 14); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(60,30,20,0.35)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -b.h / 2 - 26); ctx.lineTo(0, b.h / 2 - 14); ctx.stroke();
  for (let i = 1; i < 4; i++) {
    const y = -b.h / 2 + i * (b.h / 4.4);
    ctx.strokeStyle = 'rgba(60,30,20,0.16)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-b.w / 2 - 6, y); ctx.lineTo(b.w / 2 + 6, y); ctx.stroke();
  }
  // Door and glowing windows on the south wall.
  ctx.fillStyle = '#6e4a2c';
  ctx.beginPath(); ctx.roundRect(-8, b.h / 2 - 26, 16, 26, 6); ctx.fill();
  ctx.fillStyle = night > 0.35 ? '#ffd977' : '#9fc4d4';
  for (const dx of [-b.w / 3, b.w / 3]) {
    ctx.beginPath(); ctx.roundRect(dx - 7, b.h / 2 - 24, 14, 14, 3); ctx.fill();
    ctx.strokeStyle = '#6e4a2c'; ctx.lineWidth = 2; ctx.stroke();
  }
  if (b.chimney) {
    ctx.fillStyle = '#9a8a7a'; ctx.fillRect(b.w / 4, -b.h / 2 - 18, 12, 22);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 3; i++) {
      const ph = (time * 0.35 + i / 3 + b.x * 0.001) % 1;
      ctx.globalAlpha = 0.5 * (1 - ph);
      ctx.beginPath(); ctx.arc(b.w / 4 + 6 + ph * 16, -b.h / 2 - 24 - ph * 42, 5 + ph * 9, 0, 6.29); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

export function drawLampPost(ctx, lamp, night, time) {
  shadow(ctx, lamp.x + 4, lamp.y + 6, 10, 4, 0.2);
  ctx.strokeStyle = '#4a3a2c'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(lamp.x, lamp.y + 8); ctx.lineTo(lamp.x, lamp.y - 34); ctx.stroke();
  const flicker = 0.9 + Math.sin(time * 7 + lamp.x) * 0.1;
  if (night > 0.15) {
    const g = ctx.createRadialGradient(lamp.x, lamp.y - 40, 2, lamp.x, lamp.y - 40, 95 * flicker);
    g.addColorStop(0, `rgba(255,205,110,${0.5 * night})`);
    g.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(lamp.x, lamp.y - 40, 95 * flicker, 0, 6.29); ctx.fill();
  }
  ctx.fillStyle = '#f7c95c';
  ctx.beginPath(); ctx.roundRect(lamp.x - 6, lamp.y - 48, 12, 16, 4); ctx.fill();
  ctx.strokeStyle = '#4a3a2c'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#4a3a2c';
  ctx.beginPath(); ctx.moveTo(lamp.x - 9, lamp.y - 48); ctx.lineTo(lamp.x + 9, lamp.y - 48); ctx.lineTo(lamp.x, lamp.y - 58); ctx.closePath(); ctx.fill();
}

export function drawPickup(ctx, p, time) {
  const bob = Math.sin(time * 2.4 + p.bob) * 5;
  const y = p.y - 14 + bob;
  shadow(ctx, p.x, p.y + 8, 13, 5, 0.2);
  if (p.kind === 'shard') {
    const g = ctx.createRadialGradient(p.x, y, 2, p.x, y, 42);
    g.addColorStop(0, 'rgba(150,220,255,0.75)'); g.addColorStop(1, 'rgba(150,220,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, y, 42, 0, 6.29); ctx.fill();
    ctx.save(); ctx.translate(p.x, y); ctx.rotate(Math.sin(time * 1.6 + p.bob) * 0.35);
    ctx.fillStyle = '#bfe9ff';
    ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(9, 0); ctx.lineTo(0, 20); ctx.lineTo(-9, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6fc4ee';
    ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(9, 0); ctx.lineTo(0, 20); ctx.closePath(); ctx.fill();
    ctx.restore();
  } else if (p.kind === 'pearl') {
    const g = ctx.createRadialGradient(p.x, y, 2, p.x, y, 34);
    g.addColorStop(0, 'rgba(255,230,240,0.8)'); g.addColorStop(1, 'rgba(255,230,240,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, y, 34, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#f7e8ee'; ctx.beginPath(); ctx.arc(p.x, y, 10, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(p.x - 3, y - 4, 4, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#d9a8bc'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, y, 10, 0, 6.29); ctx.stroke();
  } else {
    ctx.fillStyle = '#e84a4a'; ctx.beginPath(); ctx.arc(p.x, y, 9, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(p.x - 3, y - 3, 3, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#5a3a26'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(p.x, y - 8); ctx.quadraticCurveTo(p.x + 3, y - 14, p.x + 7, y - 14); ctx.stroke();
    ctx.fillStyle = '#4f9a48';
    ctx.beginPath(); ctx.ellipse(p.x + 8, y - 13, 6, 3, -0.5, 0, 6.29); ctx.fill();
  }
}

/** A little 3/4-view person: cloak, head, hat, stepping boots, satchel. */
export function drawPerson(ctx, p, opts = {}) {
  const coat = opts.coat || '#2e7d8c';
  const hat = opts.hat || '#e8853a';
  const phase = p.walkPhase || 0;
  const moving = opts.moving;
  const bob = moving ? Math.abs(Math.sin(phase)) * 3 : Math.sin((opts.time || 0) * 2 + p.x * 0.01) * 1;
  const flip = Math.cos(p.angle || 0) < -0.15 ? -1 : 1;
  shadow(ctx, p.x + 4, p.y + 16, 17, 6, 0.25);
  ctx.save(); ctx.translate(p.x, p.y - bob); ctx.scale(flip, 1);
  // Boots
  ctx.fillStyle = '#4a3220';
  const step = moving ? Math.sin(phase) * 8 : 0;
  ctx.beginPath(); ctx.ellipse(-6 + step, 15, 6, 4, 0, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(6 - step, 15, 6, 4, 0, 0, 6.29); ctx.fill();
  // Cloak body
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-13, 14); ctx.quadraticCurveTo(-16, -8, -8, -16);
  ctx.lineTo(8, -16); ctx.quadraticCurveTo(16, -8, 13, 14);
  ctx.quadraticCurveTo(0, 19, -13, 14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath(); ctx.ellipse(-5, -2, 5, 13, 0.15, 0, 6.29); ctx.fill();
  // Belt + satchel
  ctx.fillStyle = '#6e4a2c'; ctx.fillRect(-12, 3, 24, 5);
  ctx.fillStyle = '#a8743c';
  ctx.beginPath(); ctx.roundRect(6, 5, 13, 12, 3); ctx.fill();
  ctx.fillStyle = '#f2c14e'; ctx.fillRect(10, 9, 5, 4);
  // Arms
  ctx.strokeStyle = coat; ctx.lineCap = 'round'; ctx.lineWidth = 7;
  const swing = moving ? Math.sin(phase) * 6 : 0;
  ctx.beginPath(); ctx.moveTo(-11, -10); ctx.lineTo(-16, 2 + swing); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(11, -10); ctx.lineTo(16, 2 - swing); ctx.stroke();
  // Scarf
  ctx.fillStyle = opts.scarf || '#f2c14e';
  ctx.beginPath(); ctx.roundRect(-9, -19, 18, 7, 3); ctx.fill();
  const flutter = Math.sin((opts.time || 0) * 6 + p.y * 0.02) * 3;
  ctx.beginPath();
  ctx.moveTo(-9, -14); ctx.quadraticCurveTo(-20, -8 + flutter, -22, 4 + flutter);
  ctx.lineTo(-14, 4); ctx.quadraticCurveTo(-13, -6, -7, -11); ctx.closePath(); ctx.fill();
  // Head + hat
  ctx.fillStyle = opts.skin || '#f0c49a';
  ctx.beginPath(); ctx.arc(0, -26, 10.5, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#3a2a20';
  ctx.beginPath(); ctx.arc(4, -26, 1.8, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(-3, -26, 1.8, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#b57a52'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(1, -21.5, 3.4, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.fillStyle = 'rgba(240,130,120,0.55)';
  ctx.beginPath(); ctx.arc(7.5, -22.5, 2.6, 0, 6.29); ctx.fill();
  ctx.fillStyle = hat;
  ctx.beginPath(); ctx.ellipse(0, -33, 15, 5, 0, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-9, -46, 18, 14, 6); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(-9, -37, 18, 4);
  ctx.restore();
  if (opts.lantern) {
    const lx = p.x + flip * 20, ly = p.y - 2 - bob + (moving ? Math.sin(phase) * 2 : 0);
    const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 66);
    g.addColorStop(0, 'rgba(255,214,120,0.65)'); g.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, ly, 66, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#f7c95c';
    ctx.beginPath(); ctx.roundRect(lx - 5, ly - 7, 10, 14, 3); ctx.fill();
    ctx.strokeStyle = '#4a3a2c'; ctx.lineWidth = 2; ctx.stroke();
  }
  if (opts.name) {
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    const w = ctx.measureText(opts.name).width + 16;
    ctx.fillStyle = 'rgba(24,36,44,0.62)';
    ctx.beginPath(); ctx.roundRect(p.x - w / 2, p.y - 76, w, 22, 10); ctx.fill();
    ctx.fillStyle = '#fff6e0';
    ctx.fillText(opts.name, p.x, p.y - 60);
  }
}

export function drawAnimal(ctx, a, time) {
  const flip = Math.cos(a.angle) < 0 ? -1 : 1;
  const bob = a.moving ? Math.abs(Math.sin(a.phase)) * 2.4 : 0;
  shadow(ctx, a.x + 4, a.y + 10, 16, 5, 0.2);
  ctx.save(); ctx.translate(a.x, a.y - bob); ctx.scale(flip, 1);
  const legSwing = a.moving ? Math.sin(a.phase) * 5 : 0;
  ctx.strokeStyle = a.kind === 'sheep' ? '#5a4a3a' : a.kind === 'fox' ? '#8c4a26' : '#6e5638';
  ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  for (const [dx, s] of [[-9, 1], [-5, -1], [7, -1], [11, 1]]) {
    ctx.beginPath(); ctx.moveTo(dx, 4); ctx.lineTo(dx + legSwing * s, 13); ctx.stroke();
  }
  if (a.kind === 'sheep') {
    ctx.fillStyle = '#f4efe2';
    for (const [dx, dy, r] of [[-10, -4, 10], [0, -8, 12], [10, -4, 10], [0, 1, 11]]) {
      ctx.beginPath(); ctx.arc(dx, dy, r, 0, 6.29); ctx.fill();
    }
    const headY = -4 + a.graze * 9;
    ctx.fillStyle = '#5a4a3a';
    ctx.beginPath(); ctx.ellipse(19, headY, 7, 5.5, 0.3, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(17, headY - 5, 4.5, 0, 6.29); ctx.fill();
  } else if (a.kind === 'fox') {
    ctx.fillStyle = '#d9722e';
    ctx.beginPath(); ctx.ellipse(0, -3, 16, 8, 0, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-19, -6 + Math.sin(time * 3 + a.phase) * 2, 11, 5.5, -0.4, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#fff2e0';
    ctx.beginPath(); ctx.ellipse(-27, -9 + Math.sin(time * 3 + a.phase) * 2, 5, 3.6, -0.4, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#d9722e';
    ctx.beginPath(); ctx.arc(16, -8, 7, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.moveTo(12, -13); ctx.lineTo(14, -21); ctx.lineTo(18, -14); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(18, -13); ctx.lineTo(21, -20); ctx.lineTo(23, -12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff2e0';
    ctx.beginPath(); ctx.ellipse(21, -5, 4.5, 3.4, 0, 0, 6.29); ctx.fill();
  } else { // deer / goat
    const body = a.kind === 'goat' ? '#cfc4ae' : '#a87c50';
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(0, -5, 16, 8.5, 0, 0, 6.29); ctx.fill();
    if (a.kind === 'deer') {
      ctx.fillStyle = 'rgba(255,244,220,0.8)';
      for (const [dx, dy] of [[-7, -8], [1, -4], [7, -9]]) {
        ctx.beginPath(); ctx.arc(dx, dy, 2.2, 0, 6.29); ctx.fill();
      }
    }
    const headY = -15 + a.graze * 11;
    ctx.strokeStyle = body; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(12, -8); ctx.lineTo(19, headY + 3); ctx.stroke();
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(21, headY, 6.5, 4.8, 0.35, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#7a6248'; ctx.lineWidth = 2.2;
    if (a.kind === 'deer') {
      ctx.beginPath(); ctx.moveTo(18, headY - 4); ctx.quadraticCurveTo(14, headY - 15, 9, headY - 17); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(21, headY - 4); ctx.quadraticCurveTo(20, headY - 16, 25, headY - 19); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(17, headY - 4); ctx.quadraticCurveTo(12, headY - 12, 15, headY - 16); ctx.stroke();
      ctx.fillStyle = '#e8e0cc';
      ctx.beginPath(); ctx.ellipse(20, headY + 6, 3, 5, 0, 0, 6.29); ctx.fill();
    }
  }
  ctx.restore();
}

export function drawVehicle(ctx, v, time, night, driver) {
  if (v.kind === 'skiff') return drawSkiff(ctx, v, time, driver);
  shadow(ctx, v.x + 8, v.y + 20, 44, 13, 0.26);
  ctx.save(); ctx.translate(v.x, v.y); ctx.rotate(v.angle);
  // Wheels with spokes
  for (const [dx, dy] of [[-26, -24], [26, -24], [-26, 24], [26, 24]]) {
    ctx.save(); ctx.translate(dx, dy); ctx.rotate(v.wheelSpin);
    ctx.fillStyle = '#4a3220'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#c9a468'; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * -10, Math.sin(a) * -10); ctx.lineTo(Math.cos(a) * 10, Math.sin(a) * 10); ctx.stroke();
    }
    ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.arc(0, 0, 3.6, 0, 6.29); ctx.fill();
    ctx.restore();
  }
  // Body + cargo bed
  ctx.fillStyle = v.paint;
  ctx.beginPath(); ctx.roundRect(-42, -24, 84, 48, 12); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.20)';
  ctx.beginPath(); ctx.roundRect(-42, -24, 84, 16, 8); ctx.fill();
  ctx.fillStyle = '#8c6238';
  ctx.beginPath(); ctx.roundRect(-40, -19, 34, 38, 6); ctx.fill();
  ctx.fillStyle = '#a8743c';
  ctx.beginPath(); ctx.roundRect(-36, -15, 15, 14, 3); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-36, 2, 15, 14, 3); ctx.fill();
  ctx.fillStyle = '#7d5c38';
  ctx.beginPath(); ctx.arc(-13, 8, 8, 0, 6.29); ctx.fill();
  // Canopy over the bench
  ctx.fillStyle = '#f4ead5';
  ctx.beginPath(); ctx.roundRect(-2, -27, 34, 54, 14); ctx.fill();
  ctx.fillStyle = v.paint;
  for (let i = 0; i < 3; i++) ctx.fillRect(2 + i * 11, -27, 5.5, 54);
  ctx.strokeStyle = 'rgba(90,60,30,0.5)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect(-2, -27, 34, 54, 14); ctx.stroke();
  // Solar sail panel + lanterns
  ctx.fillStyle = '#2e4a7a';
  ctx.beginPath(); ctx.roundRect(-38, -8, 26, 16, 3); ctx.fill();
  ctx.strokeStyle = 'rgba(160,200,255,0.7)'; ctx.lineWidth = 1.4;
  for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-38 + i * 6.5, -8); ctx.lineTo(-38 + i * 6.5, 8); ctx.stroke(); }
  for (const dy of [-19, 19]) {
    if (night > 0.12) {
      const g = ctx.createRadialGradient(46, dy, 2, 46, dy, 60);
      g.addColorStop(0, `rgba(255,214,120,${0.55 * night})`); g.addColorStop(1, 'rgba(255,214,120,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(46, dy, 60, 0, 6.29); ctx.fill();
    }
    ctx.fillStyle = '#f7c95c';
    ctx.beginPath(); ctx.arc(44, dy, 5.5, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#4a3a2c'; ctx.lineWidth = 1.8; ctx.stroke();
  }
  ctx.restore();
  if (driver) {
    drawPerson(ctx, { x: v.x + Math.cos(v.angle) * 14, y: v.y + Math.sin(v.angle) * 14 - 8, angle: v.angle, walkPhase: 0 },
      { coat: '#2e7d8c', hat: '#e8853a', scarf: '#e8853a', time });
  }
}

function drawSkiff(ctx, v, time, driver) {
  // Wake + hull
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3;
  const back = v.angle + Math.PI;
  for (const side of [-0.35, 0.35]) {
    ctx.beginPath();
    ctx.moveTo(v.x + Math.cos(back + side) * 30, v.y + Math.sin(back + side) * 30);
    ctx.lineTo(v.x + Math.cos(back + side * 2.2) * (70 + Math.abs(v.speed) * 0.35),
               v.y + Math.sin(back + side * 2.2) * (70 + Math.abs(v.speed) * 0.35));
    ctx.stroke();
  }
  shadow(ctx, v.x + 6, v.y + 14, 42, 12, 0.18);
  ctx.save(); ctx.translate(v.x, v.y + Math.sin(time * 1.8 + v.x * 0.01) * 2); ctx.rotate(v.angle);
  ctx.fillStyle = '#8c5a2b';
  ctx.beginPath();
  ctx.moveTo(48, 0); ctx.quadraticCurveTo(20, -22, -34, -18);
  ctx.quadraticCurveTo(-46, 0, -34, 18); ctx.quadraticCurveTo(20, 22, 48, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c99a5e';
  ctx.beginPath();
  ctx.moveTo(42, 0); ctx.quadraticCurveTo(16, -16, -30, -13);
  ctx.quadraticCurveTo(-39, 0, -30, 13); ctx.quadraticCurveTo(16, 16, 42, 0);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7d5c38'; ctx.lineWidth = 3;
  for (const dx of [-22, -4, 14]) { ctx.beginPath(); ctx.moveTo(dx, -14); ctx.lineTo(dx, 14); ctx.stroke(); }
  // Mast + billowing sail
  ctx.strokeStyle = '#5a3a26'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(4, -64); ctx.stroke();
  const billow = 14 + v.sail * 22 + Math.sin(time * 2.6) * 3;
  ctx.fillStyle = '#fdf6e3';
  ctx.beginPath();
  ctx.moveTo(6, -62);
  ctx.quadraticCurveTo(6 + billow, -34, 6, -6);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(160,130,90,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#e8853a';
  ctx.beginPath();
  ctx.moveTo(6, -48); ctx.quadraticCurveTo(6 + billow * 0.82, -34, 6, -20);
  ctx.quadraticCurveTo(6 + billow * 0.4, -34, 6, -48);
  ctx.closePath(); ctx.fill();
  // Pennant
  ctx.fillStyle = '#e84a6a';
  ctx.beginPath();
  ctx.moveTo(4, -64); ctx.lineTo(24 + Math.sin(time * 7) * 3, -59); ctx.lineTo(4, -54);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  if (driver) {
    drawPerson(ctx, { x: v.x - Math.cos(v.angle) * 16, y: v.y - Math.sin(v.angle) * 16 - 6, angle: v.angle, walkPhase: 0 },
      { coat: '#2e7d8c', hat: '#e8853a', scarf: '#e8853a', time });
  }
}

export { clamp };
