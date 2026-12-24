// Procedural WebAudio: soft plucked-lute arpeggios that follow the biome,
// plus little synthesized effects. No audio files, no network.
const SCALES = {
  meadow: [261.6, 293.7, 329.6, 392.0, 440.0, 523.3],
  forest: [220.0, 261.6, 293.7, 329.6, 392.0, 440.0],
  beach: [293.7, 329.6, 392.0, 440.0, 493.9, 587.3],
  water: [293.7, 329.6, 392.0, 440.0, 493.9, 587.3],
  desert: [220.0, 246.9, 311.1, 329.6, 415.3, 466.2],
  snow: [329.6, 392.0, 440.0, 493.9, 587.3, 659.3],
  shore: [261.6, 329.6, 392.0, 440.0, 523.3, 587.3],
};

export class ValeAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.noteTimer = 0;
    this.step = 0;
  }

  ensure() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  tone(freq, dur = 0.35, type = 'triangle', vol = 0.16, slide = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(this.master);
    osc.start(t); osc.stop(t + dur + 0.05);
  }

  noise(dur = 0.25, vol = 0.12, freq = 900) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass'; filter.frequency.value = freq; filter.Q.value = 0.8;
    const gain = this.ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(this.master);
    src.start(t);
  }

  /** Gentle generative music, called every frame with the local biome. */
  update(dt, biome, night) {
    if (!this.ctx || this.muted) return;
    this.noteTimer -= dt;
    if (this.noteTimer > 0) return;
    this.noteTimer = night ? 0.62 : 0.46;
    const scale = SCALES[biome] || SCALES.meadow;
    const pattern = [0, 2, 4, 3, 5, 4, 2, 1];
    const idx = pattern[this.step % pattern.length];
    this.step += 1;
    if (this.step % 8 === 1) this.tone(scale[0] / 2, 1.6, 'sine', 0.10);
    this.tone(scale[idx % scale.length] * (night ? 0.5 : 1), 0.8, 'triangle', 0.07);
    if (this.step % 4 === 3) this.tone(scale[(idx + 2) % scale.length] * 2, 0.5, 'sine', 0.03);
  }

  pickup() { this.tone(880, 0.18, 'sine', 0.14); this.tone(1318, 0.3, 'sine', 0.10); }
  coin() { this.tone(1568, 0.12, 'square', 0.05); this.tone(2093, 0.22, 'square', 0.04); }
  questDone() { [523.3, 659.3, 784.0, 1046.5].forEach((f, i) => setTimeout(() => this.tone(f, 0.7, 'triangle', 0.14), i * 110)); }
  talk() { this.tone(440 + Math.random() * 120, 0.12, 'sine', 0.07); }
  splash() { this.noise(0.4, 0.16, 700); }
  bump() { this.noise(0.18, 0.18, 220); this.tone(90, 0.2, 'sine', 0.16, -30); }
  bell() { this.tone(659.3, 1.8, 'sine', 0.16); this.tone(1318.5, 1.2, 'sine', 0.06); }
  step() { this.noise(0.06, 0.025, 500); }
}
