// Keyboard + mouse input: WASD/arrows to move and drive, E to interact,
// M for the map, Shift to run/boost, mouse to aim the lantern beam and
// click menus, wheel to zoom the camera.
export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.pressed = new Set();
    this.mouse = { x: 640, y: 360, down: false, clicked: false };
    this.zoomDelta = 0;
    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
      if (!e.repeat) this.pressed.add(k);
      this.keys.add(k);
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    window.addEventListener('blur', () => this.keys.clear());
    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = ((e.clientX - r.left) / r.width) * 1280;
      this.mouse.y = ((e.clientY - r.top) / r.height) * 720;
    });
    canvas.addEventListener('mousedown', () => { this.mouse.down = true; this.mouse.clicked = true; });
    window.addEventListener('mouseup', () => { this.mouse.down = false; });
    canvas.addEventListener('wheel', (e) => { e.preventDefault(); this.zoomDelta += Math.sign(e.deltaY); }, { passive: false });
  }

  down(...names) { return names.some((n) => this.keys.has(n)); }
  hit(...names) { return names.some((n) => this.pressed.has(n)); }

  /** Movement intent on foot: {x, y, run} in world axes. */
  moveVector() {
    let x = 0, y = 0;
    if (this.down('a', 'arrowleft')) x -= 1;
    if (this.down('d', 'arrowright')) x += 1;
    if (this.down('w', 'arrowup')) y -= 1;
    if (this.down('s', 'arrowdown')) y += 1;
    const len = Math.hypot(x, y) || 1;
    return { x: x / len, y: y / len, active: x !== 0 || y !== 0, run: this.down('shift') };
  }

  /** Driving intent: throttle and steering for cart and skiff alike. */
  driveVector() {
    let throttle = 0, steer = 0;
    if (this.down('w', 'arrowup')) throttle += 1;
    if (this.down('s', 'arrowdown')) throttle -= 1;
    if (this.down('a', 'arrowleft')) steer -= 1;
    if (this.down('d', 'arrowright')) steer += 1;
    return { throttle, steer, boost: this.down('shift') };
  }

  endFrame() {
    this.pressed.clear();
    this.mouse.clicked = false;
    this.zoomDelta = 0;
  }
}
