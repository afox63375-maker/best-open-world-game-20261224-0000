// Vehicles: the sun-cart (land, battery charge, boost) and the sail skiff
// (water only, speed follows the wind). Pure physics over plain objects.
import { clamp, isWater, biomeAt, roadDistance, resolveCollisions } from './world.js';

export function makeVehicle(def) {
  return {
    ...def, vx: 0, vy: 0, speed: 0, charge: 100, occupied: false,
    sail: 0, wheelSpin: 0, wake: [],
  };
}

export function vehicleSpeedCap(v, windAngle) {
  if (v.kind === 'skiff') {
    // Running with the wind is fast; tacking into it is slow but possible.
    const align = Math.cos(v.angle - windAngle);
    return 150 + 190 * Math.max(0, align) + 40 * Math.max(0, -align);
  }
  return 430;
}

/**
 * Step a driven vehicle. input: {throttle -1..1, steer -1..1, boost}.
 * Returns events (splash, stranded, charged...) for sound and toasts.
 */
export function stepVehicle(v, input, dt, solids, windAngle, nearLamp) {
  const events = [];
  const cap = vehicleSpeedCap(v, windAngle);
  if (v.kind === 'cart') {
    const terrain = biomeAt(v.x, v.y);
    const grip = roadDistance(v.x, v.y) < 40 ? 1 : terrain === 'snow' ? 0.55 : terrain === 'desert' ? 0.7 : 0.82;
    const boost = input.boost && v.charge > 2 ? 1.45 : 1;
    const target = input.throttle * cap * grip * boost * (input.throttle < 0 ? 0.45 : 1);
    const accel = v.charge <= 0 ? 60 : 340;
    v.speed += clamp(target - v.speed, -accel * dt * 2.2, accel * dt);
    if (Math.abs(input.throttle) > 0.1 && v.charge > 0) {
      v.charge = Math.max(0, v.charge - dt * (input.boost ? 3.2 : 1.15));
      if (v.charge === 0) events.push({ type: 'charge-empty' });
    }
    if (nearLamp && Math.abs(v.speed) < 30) {
      const before = v.charge;
      v.charge = Math.min(100, v.charge + dt * 14);
      if (before < 100 && v.charge >= 100) events.push({ type: 'charged' });
    }
  } else {
    const target = input.throttle > 0.1 ? cap : input.throttle < -0.1 ? -70 : 0;
    v.speed += clamp(target - v.speed, -120 * dt, 95 * dt);
    v.sail = clamp(v.sail + ((input.throttle > 0.1 ? 1 : 0.25) - v.sail) * dt * 2, 0, 1);
  }
  const turnRate = v.kind === 'cart' ? 2.5 : 1.35;
  const steerAuthority = clamp(Math.abs(v.speed) / 130, 0, 1) * Math.sign(v.speed || 1);
  v.angle += input.steer * turnRate * steerAuthority * dt;
  const nx = v.x + Math.cos(v.angle) * v.speed * dt;
  const ny = v.y + Math.sin(v.angle) * v.speed * dt;
  // Carts refuse deep water; skiffs refuse land. Bump and slow instead.
  const blocked = v.kind === 'cart' ? isWater(nx, ny) : !isWater(nx, ny);
  if (blocked) {
    if (Math.abs(v.speed) > 90) events.push({ type: v.kind === 'cart' ? 'splash' : 'grounded' });
    v.speed *= 0.35;
  } else {
    v.x = nx; v.y = ny;
  }
  if (v.kind === 'cart') {
    const fixed = resolveCollisions(v.x, v.y, 26, solids);
    if (Math.hypot(fixed.x - v.x, fixed.y - v.y) > 4 && Math.abs(v.speed) > 160) {
      events.push({ type: 'bump' });
      v.speed *= 0.55;
    }
    v.x = fixed.x; v.y = fixed.y;
    v.wheelSpin += (v.speed * dt) / 11;
  }
  v.vx = Math.cos(v.angle) * v.speed;
  v.vy = Math.sin(v.angle) * v.speed;
  return events;
}

/** Coast to a stop when nobody is driving. */
export function idleVehicle(v, dt) {
  v.speed -= clamp(v.speed, -160 * dt, 160 * dt);
  if (v.kind === 'skiff') v.sail = clamp(v.sail - dt * 0.5, 0.15, 1);
  const nx = v.x + Math.cos(v.angle) * v.speed * dt;
  const ny = v.y + Math.sin(v.angle) * v.speed * dt;
  const blocked = v.kind === 'cart' ? isWater(nx, ny) : !isWater(nx, ny);
  if (!blocked) { v.x = nx; v.y = ny; }
}
