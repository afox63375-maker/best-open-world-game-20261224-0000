// Landmark structures: lighthouse, windmill, observatory, shrine, ruins,
// chapel, harbor dressing and the great village lantern. Each is a place
// the route can point at and the map can name.
import { shadow } from './sprites.js';

function signpost(ctx, x, y, text) {
  ctx.fillStyle = '#6e4a2c'; ctx.fillRect(x - 3, y - 26, 6, 34);
  ctx.font = 'bold 15px Georgia, serif';
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = '#a8743c';
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 52, w, 26, 6); ctx.fill();
  ctx.strokeStyle = '#6e4a2c'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = '#fff6e0'; ctx.textAlign = 'center';
  ctx.fillText(text, x, y - 34);
}

function crates(ctx, x, y) {
  for (const [dx, dy, s] of [[0, 0, 30], [34, 6, 24], [12, -24, 22]]) {
    ctx.fillStyle = '#b5854a';
    ctx.beginPath(); ctx.roundRect(x + dx, y + dy, s, s, 3); ctx.fill();
    ctx.strokeStyle = '#7d5c38'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + dx, y + dy); ctx.lineTo(x + dx + s, y + dy + s);
    ctx.moveTo(x + dx + s, y + dy); ctx.lineTo(x + dx, y + dy + s);
    ctx.stroke();
  }
  for (const dx of [72, 98]) {
    ctx.fillStyle = '#8c6238';
    ctx.beginPath(); ctx.ellipse(x + dx, y + 14, 13, 16, 0, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#5f4126'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(x + dx, y + 14, 13, 16, 0, 0, 6.29); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + dx - 13, y + 6); ctx.lineTo(x + dx + 13, y + 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + dx - 13, y + 22); ctx.lineTo(x + dx + 13, y + 22); ctx.stroke();
  }
}

function lighthouse(ctx, lm, time, night, lit) {
  const { x, y } = lm;
  shadow(ctx, x + 16, y + 30, 52, 14, 0.25);
  // Rocky base
  ctx.fillStyle = '#8d97a3';
  ctx.beginPath(); ctx.ellipse(x, y + 26, 58, 22, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#aeb8c2';
  ctx.beginPath(); ctx.ellipse(x - 14, y + 18, 36, 15, 0, 0, 6.29); ctx.fill();
  // Striped tower
  for (let i = 0; i < 5; i++) {
    const wTop = 30 - i * 2.4, wBot = 30 - (i - 1) * 2.4;
    const yTop = y + 22 - (i + 1) * 34, yBot = y + 22 - i * 34;
    ctx.fillStyle = i % 2 ? '#f4ead5' : '#d94f3d';
    ctx.beginPath();
    ctx.moveTo(x - wBot, yBot); ctx.lineTo(x - wTop, yTop);
    ctx.lineTo(x + wTop, yTop); ctx.lineTo(x + wBot, yBot);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#5a3a26';
  ctx.beginPath(); ctx.roundRect(x - 9, y - 6, 18, 28, 8); ctx.fill();
  ctx.fillStyle = '#ffd977';
  ctx.beginPath(); ctx.roundRect(x - 6, y - 78, 12, 15, 3); ctx.fill();
  // Lamp room + rotating beam
  const lampY = y - 160;
  if (lit && night > 0.08) {
    const a = time * 0.45;
    for (const dir of [a, a + Math.PI]) {
      const g = ctx.createRadialGradient(x, lampY, 4, x + Math.cos(dir) * 420, lampY + Math.sin(dir) * 120, 420);
      g.addColorStop(0, `rgba(255,236,170,${0.5 * night})`);
      g.addColorStop(1, 'rgba(255,236,170,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x, lampY);
      ctx.lineTo(x + Math.cos(dir - 0.09) * 440, lampY + Math.sin(dir - 0.09) * 140);
      ctx.lineTo(x + Math.cos(dir + 0.09) * 440, lampY + Math.sin(dir + 0.09) * 140);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.fillStyle = '#3a4a5a'; ctx.fillRect(x - 20, lampY + 12, 40, 8);
  ctx.fillStyle = lit ? '#ffe9a8' : '#9fc4d4';
  ctx.beginPath(); ctx.roundRect(x - 13, lampY - 14, 26, 27, 5); ctx.fill();
  ctx.strokeStyle = '#3a4a5a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#d94f3d';
  ctx.beginPath(); ctx.moveTo(x - 20, lampY - 14); ctx.lineTo(x + 20, lampY - 14); ctx.lineTo(x, lampY - 38); ctx.closePath(); ctx.fill();
  signpost(ctx, x + 84, y + 44, 'Gullspire');
}

function windmill(ctx, lm, time) {
  const { x, y } = lm;
  shadow(ctx, x + 18, y + 34, 58, 15, 0.25);
  ctx.fillStyle = '#f0e2c8';
  ctx.beginPath();
  ctx.moveTo(x - 42, y + 34); ctx.lineTo(x - 26, y - 88); ctx.lineTo(x + 26, y - 88); ctx.lineTo(x + 42, y + 34);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(160,120,70,0.25)';
  ctx.beginPath(); ctx.moveTo(x, y - 88); ctx.lineTo(x + 26, y - 88); ctx.lineTo(x + 42, y + 34); ctx.lineTo(x, y + 34); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8c5a2b';
  ctx.beginPath(); ctx.moveTo(x - 34, y - 86); ctx.lineTo(x + 34, y - 86); ctx.lineTo(x, y - 124); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6e4a2c';
  ctx.beginPath(); ctx.roundRect(x - 10, y + 2, 20, 32, 8); ctx.fill();
  ctx.fillStyle = '#ffd977';
  ctx.beginPath(); ctx.roundRect(x - 7, y - 52, 14, 16, 3); ctx.fill();
  // Four lattice sails turning in the wind
  ctx.save(); ctx.translate(x, y - 92); ctx.rotate(time * 0.5);
  for (let i = 0; i < 4; i++) {
    ctx.save(); ctx.rotate((i / 4) * Math.PI * 2);
    ctx.strokeStyle = '#6e4a2c'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -104); ctx.stroke();
    ctx.fillStyle = 'rgba(253,246,227,0.92)';
    ctx.beginPath(); ctx.roundRect(4, -102, 30, 74, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(140,110,70,0.7)'; ctx.lineWidth = 2;
    for (let j = 1; j < 4; j++) { ctx.beginPath(); ctx.moveTo(4, -102 + j * 18); ctx.lineTo(34, -102 + j * 18); ctx.stroke(); }
    ctx.restore();
  }
  ctx.fillStyle = '#d94f3d'; ctx.beginPath(); ctx.arc(0, 0, 10, 0, 6.29); ctx.fill();
  ctx.restore();
  signpost(ctx, x + 96, y + 52, 'Pinwheel Mill');
}

function observatory(ctx, lm, time, night) {
  const { x, y } = lm;
  shadow(ctx, x + 18, y + 36, 66, 16, 0.25);
  ctx.fillStyle = '#dfe6ee';
  ctx.beginPath(); ctx.roundRect(x - 52, y - 40, 104, 76, 10); ctx.fill();
  ctx.fillStyle = '#b9c6d4'; ctx.fillRect(x - 52, y + 22, 104, 14);
  ctx.fillStyle = '#5a7d9c';
  ctx.beginPath(); ctx.arc(x, y - 40, 54, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#7ba3c4';
  ctx.beginPath(); ctx.arc(x - 16, y - 58, 30, Math.PI, 0); ctx.fill();
  // Dome slit + telescope tube
  ctx.save(); ctx.translate(x + 18, y - 78); ctx.rotate(-0.62);
  ctx.fillStyle = '#c98a2b';
  ctx.beginPath(); ctx.roundRect(-9, -58, 18, 66, 7); ctx.fill();
  ctx.fillStyle = '#8c5a2b'; ctx.fillRect(-11, -62, 22, 10);
  ctx.fillStyle = '#bfe9ff'; ctx.beginPath(); ctx.arc(0, -58, 6, 0, 6.29); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#3a4a5a';
  ctx.beginPath(); ctx.roundRect(x - 11, y - 2, 22, 38, 9); ctx.fill();
  ctx.fillStyle = night > 0.3 ? '#ffd977' : '#9fc4d4';
  for (const dx of [-36, 36]) { ctx.beginPath(); ctx.roundRect(x + dx - 8, y - 18, 16, 18, 3); ctx.fill(); }
  // Flag + star chart board
  ctx.strokeStyle = '#5a3a26'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(x - 66, y + 30); ctx.lineTo(x - 66, y - 44); ctx.stroke();
  ctx.fillStyle = '#3a4a8c';
  ctx.beginPath(); ctx.moveTo(x - 66, y - 44); ctx.lineTo(x - 34 + Math.sin(time * 6) * 3, y - 37); ctx.lineTo(x - 66, y - 29); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(x - 56, y - 37, 2.6, 0, 6.29); ctx.fill();
  signpost(ctx, x + 104, y + 58, 'Frostcap');
}

function shrine(ctx, lm, time, night, lit) {
  const { x, y } = lm;
  shadow(ctx, x + 10, y + 30, 70, 15, 0.22);
  // Stone steps
  ctx.fillStyle = '#a8b0a4';
  ctx.beginPath(); ctx.roundRect(x - 74, y + 16, 148, 18, 5); ctx.fill();
  ctx.fillStyle = '#bcc4b4';
  ctx.beginPath(); ctx.roundRect(x - 60, y + 2, 120, 16, 5); ctx.fill();
  // Twin pillars + curved lintel
  ctx.fillStyle = '#8c4a3a';
  ctx.fillRect(x - 58, y - 96, 15, 102);
  ctx.fillRect(x + 43, y - 96, 15, 102);
  ctx.fillStyle = '#a85a44';
  ctx.beginPath();
  ctx.moveTo(x - 84, y - 108); ctx.quadraticCurveTo(x, y - 128, x + 84, y - 108);
  ctx.lineTo(x + 84, y - 90); ctx.quadraticCurveTo(x, y - 108, x - 84, y - 90);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(x - 66, y - 78, 132, 10);
  // Hanging lanterns
  for (const dx of [-38, 0, 38]) {
    const sway = Math.sin(time * 1.7 + dx) * 4;
    ctx.strokeStyle = '#5a3a26'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + dx, y - 92); ctx.lineTo(x + dx + sway, y - 66); ctx.stroke();
    if (lit && night > 0.1) {
      const g = ctx.createRadialGradient(x + dx + sway, y - 56, 2, x + dx + sway, y - 56, 52);
      g.addColorStop(0, `rgba(255,205,110,${0.55 * night})`); g.addColorStop(1, 'rgba(255,205,110,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x + dx + sway, y - 56, 52, 0, 6.29); ctx.fill();
    }
    ctx.fillStyle = lit ? '#f7c95c' : '#d8cfae';
    ctx.beginPath(); ctx.roundRect(x + dx + sway - 8, y - 66, 16, 20, 5); ctx.fill();
    ctx.strokeStyle = '#5a3a26'; ctx.stroke();
  }
  // Stone lanterns flanking
  for (const dx of [-96, 96]) {
    ctx.fillStyle = '#9aa294'; ctx.fillRect(x + dx - 5, y - 26, 10, 44);
    ctx.fillStyle = lit ? '#ffd977' : '#c9cfc0';
    ctx.beginPath(); ctx.roundRect(x + dx - 11, y - 46, 22, 20, 4); ctx.fill();
    ctx.fillStyle = '#7d8578';
    ctx.beginPath(); ctx.moveTo(x + dx - 15, y - 46); ctx.lineTo(x + dx + 15, y - 46); ctx.lineTo(x + dx, y - 60); ctx.closePath(); ctx.fill();
  }
  signpost(ctx, x + 122, y + 52, 'Whisperwood Shrine');
}

function ruins(ctx, lm, time, night, lit) {
  const { x, y } = lm;
  shadow(ctx, x + 14, y + 36, 92, 17, 0.25);
  const stone = '#c97e4e', stoneDark = '#a85f36', stoneLight = '#e09a62';
  // Broken colonnade
  const cols = [[-110, 54], [-66, 96], [66, 88], [110, 44]];
  for (const [dx, h] of cols) {
    ctx.fillStyle = stone;
    ctx.beginPath(); ctx.roundRect(x + dx - 13, y + 30 - h, 26, h, 5); ctx.fill();
    ctx.fillStyle = stoneLight; ctx.fillRect(x + dx - 13, y + 30 - h, 9, h);
    ctx.fillStyle = stoneDark;
    ctx.fillRect(x + dx - 17, y + 24, 34, 10);
    ctx.fillRect(x + dx - 16, y + 30 - h, 32, 9);
    ctx.strokeStyle = 'rgba(120,60,30,0.4)'; ctx.lineWidth = 2;
    for (let ly = y + 30 - h + 22; ly < y + 22; ly += 20) {
      ctx.beginPath(); ctx.moveTo(x + dx - 13, ly); ctx.lineTo(x + dx + 13, ly); ctx.stroke();
    }
  }
  // Central arch
  ctx.strokeStyle = stone; ctx.lineWidth = 26; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y + 28, 52, Math.PI, 0); ctx.stroke();
  ctx.strokeStyle = stoneLight; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(x, y + 28, 60, Math.PI * 1.08, Math.PI * 1.55); ctx.stroke();
  ctx.fillStyle = stone;
  ctx.fillRect(x - 66, y - 24, 26, 58);
  ctx.fillRect(x + 40, y - 24, 26, 58);
  // The ninth lantern on its plinth
  ctx.fillStyle = stoneDark;
  ctx.beginPath(); ctx.roundRect(x - 20, y - 6, 40, 40, 5); ctx.fill();
  if (lit) {
    const flicker = 0.92 + Math.sin(time * 6.3) * 0.08;
    const g = ctx.createRadialGradient(x, y - 34, 3, x, y - 34, 130 * flicker);
    g.addColorStop(0, `rgba(255,190,90,${0.65 + night * 0.3})`); g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 34, 130 * flicker, 0, 6.29); ctx.fill();
  }
  ctx.fillStyle = lit ? '#ffca6a' : '#d8cfae';
  ctx.beginPath(); ctx.roundRect(x - 13, y - 50, 26, 34, 6); ctx.fill();
  ctx.strokeStyle = '#5a3a26'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = stoneDark;
  ctx.beginPath(); ctx.moveTo(x - 19, y - 50); ctx.lineTo(x + 19, y - 50); ctx.lineTo(x, y - 70); ctx.closePath(); ctx.fill();
  // Fallen blocks
  ctx.fillStyle = stone;
  for (const [dx, dy, r] of [[-140, 44, 0.4], [138, 40, -0.3], [-88, 58, 0.9]]) {
    ctx.save(); ctx.translate(x + dx, y + dy); ctx.rotate(r);
    ctx.beginPath(); ctx.roundRect(-22, -11, 44, 22, 4); ctx.fill();
    ctx.restore();
  }
  signpost(ctx, x + 150, y + 66, 'Embermesa Ruins');
}

function chapel(ctx, lm, night) {
  const { x, y } = lm;
  shadow(ctx, x + 14, y + 34, 56, 14, 0.24);
  ctx.fillStyle = '#e8e0cc';
  ctx.beginPath(); ctx.roundRect(x - 44, y - 34, 88, 68, 8); ctx.fill();
  ctx.fillStyle = '#6b7a8c';
  ctx.beginPath(); ctx.moveTo(x - 54, y - 32); ctx.lineTo(x, y - 78); ctx.lineTo(x + 54, y - 32); ctx.closePath(); ctx.fill();
  // Bell tower
  ctx.fillStyle = '#ddd2b8'; ctx.fillRect(x - 16, y - 128, 32, 62);
  ctx.fillStyle = '#54687c';
  ctx.beginPath(); ctx.moveTo(x - 22, y - 126); ctx.lineTo(x + 22, y - 126); ctx.lineTo(x, y - 158); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a4a5a';
  ctx.beginPath(); ctx.roundRect(x - 10, y - 118, 20, 30, 9); ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 96); ctx.quadraticCurveTo(x, y - 116, x + 8, y - 96);
  ctx.lineTo(x + 10, y - 90); ctx.lineTo(x - 10, y - 90); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a3a26';
  ctx.beginPath(); ctx.roundRect(x - 10, y - 4, 20, 38, 9); ctx.fill();
  ctx.fillStyle = night > 0.3 ? '#ffd977' : '#9fc4d4';
  for (const dx of [-30, 30]) {
    ctx.beginPath(); ctx.roundRect(x + dx - 6, y - 22, 12, 24, 6); ctx.fill();
  }
  signpost(ctx, x + 92, y + 54, 'Sunken Bell Chapel');
}

function villageLantern(ctx, lm, time, night, litCount) {
  const { x, y } = lm;
  // Market stalls around the plaza
  for (const [dx, dy, c] of [[-150, 66, '#c95d3a'], [132, 74, '#2e7d8c'], [-168, -30, '#7a5aa0']]) {
    shadow(ctx, x + dx + 6, y + dy + 20, 44, 10, 0.2);
    ctx.fillStyle = '#8c6238'; ctx.fillRect(x + dx - 38, y + dy - 2, 76, 24);
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(x + dx - 46, y + dy - 4); ctx.lineTo(x + dx, y + dy - 34); ctx.lineTo(x + dx + 46, y + dy - 4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = -2; i <= 2; i++) ctx.fillRect(x + dx + i * 17 - 4, y + dy - 30 + Math.abs(i) * 6, 8, 26 - Math.abs(i) * 6);
    ctx.fillStyle = '#e84a4a';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x + dx - 26 + i * 17, y + dy + 8, 6, 0, 6.29); ctx.fill(); }
  }
  // The great lantern post: nine small flames, lit as quests complete
  shadow(ctx, x + 8, y + 26, 34, 10, 0.24);
  ctx.strokeStyle = '#4a3a2c'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y + 24); ctx.lineTo(x, y - 104); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x - 52, y - 88); ctx.lineTo(x + 52, y - 88); ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const lx = x - 52 + i * 13;
    const sway = Math.sin(time * 2 + i * 1.3) * 2.4;
    const lit = i < litCount;
    ctx.strokeStyle = '#4a3a2c'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(lx, y - 88); ctx.lineTo(lx + sway, y - 74); ctx.stroke();
    if (lit && night > 0.08) {
      const g = ctx.createRadialGradient(lx + sway, y - 64, 2, lx + sway, y - 64, 44);
      g.addColorStop(0, `rgba(255,205,110,${0.5 * night})`); g.addColorStop(1, 'rgba(255,205,110,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx + sway, y - 64, 44, 0, 6.29); ctx.fill();
    }
    ctx.fillStyle = lit ? '#f7c95c' : '#cfc4a8';
    ctx.beginPath(); ctx.roundRect(lx + sway - 5.5, y - 74, 11, 15, 3.5); ctx.fill();
    ctx.strokeStyle = '#4a3a2c'; ctx.stroke();
  }
  ctx.fillStyle = '#d94f3d';
  ctx.beginPath(); ctx.moveTo(x - 16, y - 104); ctx.lineTo(x + 16, y - 104); ctx.lineTo(x, y - 126); ctx.closePath(); ctx.fill();
  signpost(ctx, x - 4, y + 92, 'Bramblewick');
}

function harbor(ctx, lm, time) {
  const { x, y } = lm;
  crates(ctx, x - 150, y + 66);
  crates(ctx, x + 60, y - 96);
  // Moored fishing boats bobbing by the dock
  for (const [dx, dy, c] of [[-330, 96, '#c95d3a'], [-300, 150, '#2e7d8c'], [-360, 40, '#d9a441']]) {
    const bob = Math.sin(time * 1.6 + dx) * 3;
    ctx.save(); ctx.translate(x + dx, y + dy + bob); ctx.rotate(0.5 + Math.sin(time + dx) * 0.03);
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(40, 0); ctx.quadraticCurveTo(14, -17, -30, -14);
    ctx.quadraticCurveTo(-40, 0, -30, 14); ctx.quadraticCurveTo(14, 17, 40, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c99a5e';
    ctx.beginPath(); ctx.ellipse(0, 0, 30, 10, 0, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#5a3a26'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(2, -38); ctx.stroke();
    ctx.fillStyle = '#fdf6e3';
    ctx.beginPath(); ctx.moveTo(4, -36); ctx.quadraticCurveTo(20, -20, 4, -4); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  signpost(ctx, x - 60, y + 128, 'Port Saffron');
}

/** Draw one landmark structure. `lit` maps quest progress to flame state. */
export function drawLandmark(ctx, lm, time, night, lanternsLit) {
  switch (lm.icon) {
    case 'lighthouse': lighthouse(ctx, lm, time, night, lanternsLit >= 4); break;
    case 'mill': windmill(ctx, lm, time); break;
    case 'observatory': observatory(ctx, lm, time, night); break;
    case 'shrine': shrine(ctx, lm, time, night, lanternsLit >= 5); break;
    case 'ruins': ruins(ctx, lm, time, night, lanternsLit >= 9); break;
    case 'chapel': chapel(ctx, lm, night); break;
    case 'village': villageLantern(ctx, lm, time, night, lanternsLit); break;
    case 'harbor': harbor(ctx, lm, time); break;
    default: break; // lake and bridge are painted into the terrain
  }
}
