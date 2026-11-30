// Fully procedural audio: no audio files, so the game is offline-complete and tiny.
// Every sound is synthesised with WebAudio at runtime.
const NOTE = { D2: 73.42, G2: 98.0, A2: 110.0, Bb2: 116.54, C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, Bb3: 233.08, C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, Bb4: 466.16, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0 };

const CHORDS = [
  ['D3', 'F3', 'A3'],
  ['Bb2', 'D3', 'F3'],
  ['G2', 'Bb2', 'D3'],
  ['A2', 'C3', 'E3'],
];
const MELODY = ['D4', 'F4', 'A4', 'C5', 'E4', 'G4'];

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.ready = false;
    this.vol = { master: 0.8, music: 0.5, sfx: 0.85, ambience: 0.65 };
    this.muted = false;
    this.musicTimer = null;
    this.melodyTimer = null;
    this.musicPlaying = false;
    this.ambience = null;
    this.noiseBuffer = null;
    this.recording = null;
    this._creakTimer = null;
  }

  async unlock() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return false;
      this.ctx = new Ctx();
      this.build();
    }
    if (this.ctx.state === 'suspended') {
      try { await this.ctx.resume(); } catch (e) { /* ignore */ }
    }
    this.ready = this.ctx.state === 'running';
    return this.ready;
  }

  build() {
    const ctx = this.ctx;
    this.comp = ctx.createDynamicsCompressor();
    this.comp.threshold.value = -14;
    this.comp.knee.value = 18;
    this.comp.ratio.value = 3;
    this.comp.attack.value = 0.006;
    this.comp.release.value = 0.25;

    this.master = ctx.createGain();
    this.master.gain.value = this.vol.master;
    this.master.connect(this.comp).connect(ctx.destination);

    const mk = (v) => { const g = ctx.createGain(); g.gain.value = v; g.connect(this.master); return g; };
    this.busMusic = mk(this.vol.music * 0.5);
    this.busSfx = mk(this.vol.sfx);
    this.busAmb = mk(this.vol.ambience * 0.5);
    this.busVoice = mk(this.vol.sfx * 0.9);

    // shared noise buffer (2s of pink-ish noise)
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.0990460;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.16;
    }
    this.noiseBuffer = buf;
  }

  setVolumes(v) {
    this.vol = Object.assign(this.vol, v);
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const ramp = (g, val) => { try { g.gain.setTargetAtTime(val, t, 0.08); } catch (e) { /* ignore */ } };
    ramp(this.master, this.muted ? 0 : this.vol.master);
    ramp(this.busMusic, this.vol.music * 0.5);
    ramp(this.busSfx, this.vol.sfx);
    ramp(this.busAmb, this.vol.ambience * 0.5);
    ramp(this.busVoice, this.vol.sfx * 0.9);
  }

  /* ---------- primitives ---------- */
  _osc(type, freq, t, dur, gain, bus, opts = {}) {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (opts.slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, opts.slideTo), t + dur);
    if (opts.detune) o.detune.value = opts.detune;
    const peak = gain;
    const atk = opts.attack ?? Math.min(0.02, dur * 0.2);
    const dec = opts.decay ?? dur;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t + atk + dec);
    let node = g;
    if (opts.filter) {
      const f = ctx.createBiquadFilter();
      f.type = opts.filter.type || 'lowpass';
      f.frequency.value = opts.filter.freq || 1200;
      f.Q.value = opts.filter.q ?? 1;
      g.connect(f);
      node = f;
    }
    if (opts.pan !== undefined && ctx.createStereoPanner) {
      const pan = ctx.createStereoPanner();
      pan.pan.value = opts.pan;
      node.connect(pan);
      node = pan;
    }
    node.connect(bus || this.busSfx);
    o.connect(g);
    o.start(t);
    o.stop(t + atk + dec + 0.05);
    return o;
  }

  _noise(t, dur, gain, opts = {}) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter();
    f.type = opts.type || 'bandpass';
    f.frequency.value = opts.freq || 1200;
    f.Q.value = opts.q ?? 1;
    const atk = opts.attack ?? 0.01;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = f;
    if (opts.pan !== undefined && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner(); p.pan.value = opts.pan; f.connect(p); node = p;
    }
    src.connect(g).connect(f);
    node.connect(opts.bus || this.busSfx);
    src.start(t);
    src.stop(t + dur + 0.05);
    return src;
  }

  get now() { return this.ctx ? this.ctx.currentTime : 0; }

  /* ---------- sfx ---------- */
  click() {
    if (!this.ready) return;
    const t = this.now;
    this._noise(t, 0.035, 0.18, { type: 'highpass', freq: 2600, q: 0.7 });
    this._osc('sine', 1500, t, 0.03, 0.05, this.busSfx);
  }

  hover() {
    if (!this.ready) return;
    this._osc('sine', 900, this.now, 0.04, 0.012, this.busSfx);
  }

  page() {
    if (!this.ready) return;
    const t = this.now;
    this._noise(t, 0.22, 0.13, { type: 'bandpass', freq: 2400, q: 0.6, attack: 0.03 });
    this._noise(t + 0.08, 0.18, 0.07, { type: 'bandpass', freq: 1500, q: 0.8 });
  }

  drawer(open = true) {
    if (!this.ready) return;
    const t = this.now;
    this._noise(t, 0.4, 0.14, { type: 'lowpass', freq: open ? 700 : 500, q: 0.9, attack: 0.05 });
    this._osc('sawtooth', open ? 120 : 90, t + 0.05, 0.3, 0.03, this.busSfx, { filter: { type: 'lowpass', freq: 500 } });
    this._noise(t + 0.34, 0.12, 0.12, { type: 'lowpass', freq: 300, q: 1 });
  }

  unlockSfx() {
    if (!this.ready) return;
    const t = this.now;
    this._noise(t, 0.06, 0.2, { type: 'highpass', freq: 3000 });
    this._osc('triangle', 2200, t + 0.05, 0.09, 0.08, this.busSfx);
    this._osc('triangle', 3300, t + 0.12, 0.12, 0.06, this.busSfx);
    this._noise(t + 0.18, 0.18, 0.1, { type: 'lowpass', freq: 600 });
  }

  lockFail() {
    if (!this.ready) return;
    const t = this.now;
    this._osc('square', 160, t, 0.12, 0.05, this.busSfx, { filter: { type: 'lowpass', freq: 700 } });
    this._osc('square', 120, t + 0.13, 0.16, 0.045, this.busSfx, { filter: { type: 'lowpass', freq: 600 } });
    this._noise(t, 0.22, 0.05, { type: 'lowpass', freq: 400 });
  }

  chime(n = 1) {
    if (!this.ready) return;
    const t0 = this.now;
    const base = NOTE.A3;
    for (let i = 0; i < n; i++) {
      const t = t0 + i * 0.62;
      const partials = [1, 2.01, 2.98, 4.06, 5.43];
      const amps = [0.16, 0.07, 0.04, 0.025, 0.014];
      partials.forEach((p, k) => {
        this._osc('sine', base * p, t, 1.6 / (1 + k * 0.4), amps[k], this.busSfx, { attack: 0.004, decay: 1.4 / (1 + k * 0.4), pan: -0.1 });
      });
      this._noise(t, 0.05, 0.05, { type: 'bandpass', freq: 3200, q: 2 });
    }
  }

  ring() {
    if (!this.ready) return;
    const t0 = this.now;
    for (let i = 0; i < 2; i++) {
      const t = t0 + i * 0.42;
      this._osc('sine', 440, t, 0.36, 0.09, this.busSfx, { attack: 0.01, decay: 0.34, pan: -0.2 });
      this._osc('sine', 480, t, 0.36, 0.09, this.busSfx, { attack: 0.01, decay: 0.34, pan: 0.2 });
    }
  }

  dialTick() {
    if (!this.ready) return;
    const t = this.now;
    this._noise(t, 0.03, 0.16, { type: 'highpass', freq: 2200, q: 1.2 });
  }

  pulse() {
    if (!this.ready) return;
    const t = this.now;
    this._osc('sine', 480, t, 0.09, 0.05, this.busSfx, { attack: 0.005 });
    this._osc('sine', 620, t + 0.1, 0.09, 0.05, this.busSfx, { attack: 0.005 });
  }

  cup(index = 0, pan = 0) {
    if (!this.ready) return;
    const freqs = [NOTE.C5, NOTE.D5, NOTE.E5, NOTE.G5];
    const f = freqs[index % 4] * (index >= 4 ? 1.12 : 1);
    const t = this.now;
    [[1, 0.14], [2.4, 0.05], [3.9, 0.03], [5.2, 0.015]].forEach(([p, a], k) => {
      this._osc('sine', f * p, t, 0.9 / (1 + k * 0.5), a, this.busSfx, { attack: 0.002, decay: 0.8 / (1 + k * 0.5), pan });
    });
    this._noise(t, 0.03, 0.06, { type: 'highpass', freq: 4000, pan });
  }

  door(open = true) {
    if (!this.ready) return;
    const t = this.now;
    this._osc('sawtooth', open ? 70 : 100, t, 1.4, 0.05, this.busSfx, {
      slideTo: open ? 110 : 60, filter: { type: 'lowpass', freq: 420, q: 4 }, attack: 0.2,
    });
    this._noise(t, 1.2, 0.08, { type: 'bandpass', freq: 900, q: 2.5, attack: 0.3 });
    this._noise(t + 1.3, 0.4, 0.14, { type: 'lowpass', freq: 220 });
  }

  whoosh() {
    if (!this.ready) return;
    const t = this.now;
    this._noise(t, 0.7, 0.12, { type: 'bandpass', freq: 500, q: 1.4, attack: 0.25 });
  }

  glitch() {
    if (!this.ready) return;
    const t = this.now;
    for (let i = 0; i < 4; i++) {
      this._osc('square', 300 + Math.random() * 1600, t + i * 0.045, 0.04, 0.035, this.busSfx, { filter: { type: 'bandpass', freq: 1400, q: 3 } });
    }
    this._noise(t, 0.22, 0.09, { type: 'highpass', freq: 1800 });
  }

  heartbeat() {
    if (!this.ready) return;
    const t = this.now;
    this._osc('sine', 62, t, 0.22, 0.22, this.busSfx, { attack: 0.01, decay: 0.2 });
    this._osc('sine', 52, t + 0.28, 0.26, 0.16, this.busSfx, { attack: 0.01, decay: 0.24 });
  }

  success() {
    if (!this.ready) return;
    const t = this.now;
    ['D4', 'F4', 'A4', 'D5'].forEach((n, i) => {
      this._osc('sine', NOTE[n], t + i * 0.1, 1.4, 0.07, this.busSfx, { attack: 0.01, decay: 1.3, pan: -0.2 + i * 0.13 });
      this._osc('sine', NOTE[n] * 2, t + i * 0.1, 0.8, 0.02, this.busSfx, { attack: 0.01, decay: 0.7 });
    });
  }

  failSoft() {
    if (!this.ready) return;
    const t = this.now;
    this._osc('triangle', NOTE.D3, t, 0.7, 0.05, this.busSfx, { slideTo: NOTE.A2, attack: 0.05, decay: 0.6 });
  }

  whisper(pan = 0) {
    if (!this.ready) return;
    const t = this.now;
    this._noise(t, 0.9, 0.06, { type: 'bandpass', freq: 1800, q: 6, attack: 0.25, pan });
    this._osc('sine', 210, t + 0.1, 0.7, 0.02, this.busSfx, { attack: 0.2, decay: 0.5, pan, filter: { type: 'bandpass', freq: 600, q: 4 } });
  }

  /* ---------- ambience ---------- */
  startAmbience() {
    if (!this.ready || this.ambience) return;
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 380;
    lp.Q.value = 0.4;
    const g = ctx.createGain();
    g.gain.value = 0.0001;
    g.gain.setTargetAtTime(0.5, ctx.currentTime, 1.4);
    src.connect(lp).connect(g).connect(this.busAmb);
    src.start();

    const hum = ctx.createOscillator();
    hum.type = 'sine';
    hum.frequency.value = 49.6;
    const hg = ctx.createGain();
    hg.gain.value = 0.012;
    hum.connect(hg).connect(this.busAmb);
    hum.start();

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.06;
    const lg = ctx.createGain();
    lg.gain.value = 0.14;
    lfo.connect(lg).connect(g.gain);
    lfo.start();

    this.ambience = { src, hum, g, lfo };
    this.scheduleCreak();
  }

  scheduleCreak() {
    clearTimeout(this._creakTimer);
    this._creakTimer = setTimeout(() => {
      if (this.ambience && this.ready) {
        const t = this.now;
        const f = 240 + Math.random() * 500;
        this._noise(t, 0.5 + Math.random() * 0.7, 0.05, { type: 'bandpass', freq: f, q: 8, attack: 0.2, pan: Math.random() * 1.6 - 0.8 });
        if (Math.random() < 0.3) this._osc('sine', 90 + Math.random() * 40, t, 0.4, 0.02, this.busAmb, { attack: 0.1 });
      }
      this.scheduleCreak();
    }, 9000 + Math.random() * 16000);
  }

  stopAmbience() {
    clearTimeout(this._creakTimer);
    if (!this.ambience) return;
    const t = this.now;
    const { src, hum, g, lfo } = this.ambience;
    try { g.gain.setTargetAtTime(0.0001, t, 0.3); } catch (e) { /* ignore */ }
    setTimeout(() => { try { src.stop(); hum.stop(); lfo.stop(); } catch (e) { /* ignore */ } }, 900);
    this.ambience = null;
  }

  /* ---------- music ---------- */
  startMusic() {
    if (!this.ready || this.musicPlaying) return;
    this.musicPlaying = true;
    let chordIndex = 0;
    const playChord = () => {
      if (!this.musicPlaying || !this.ctx) return;
      const chord = CHORDS[chordIndex % CHORDS.length];
      const t = this.now + 0.05;
      chord.forEach((n, i) => {
        const f = NOTE[n];
        [-4, 0, 5].forEach((det, k) => {
          const o = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          const filt = this.ctx.createBiquadFilter();
          filt.type = 'lowpass';
          filt.frequency.value = 900;
          filt.Q.value = 0.7;
          o.type = k === 0 ? 'triangle' : 'sine';
          o.frequency.value = f;
          o.detune.value = det;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.028 / (1 + i * 0.4), t + 2.4);
          g.gain.linearRampToValueAtTime(0.0001, t + 7.4);
          o.connect(g).connect(filt).connect(this.busMusic);
          o.start(t);
          o.stop(t + 7.6);
        });
      });
      chordIndex++;
    };
    playChord();
    this.musicTimer = setInterval(playChord, 6400);
    this.melodyTimer = setInterval(() => {
      if (!this.musicPlaying || Math.random() < 0.35) return;
      const n = MELODY[Math.floor(Math.random() * MELODY.length)];
      const t = this.now + 0.05;
      const f = NOTE[n];
      [[1, 0.05], [2.01, 0.014], [3.02, 0.007]].forEach(([p, a], k) => {
        this._osc('sine', f * p, t, 2.2 / (1 + k), a, this.busMusic, { attack: 0.01, decay: 2.0 / (1 + k), pan: Math.random() * 0.8 - 0.4 });
      });
    }, 5200);
  }

  stopMusic() {
    this.musicPlaying = false;
    clearInterval(this.musicTimer);
    clearInterval(this.melodyTimer);
    this.musicTimer = null;
    this.melodyTimer = null;
    if (this.busMusic && this.ctx) {
      const t = this.now;
      const g = this.busMusic.gain.value;
      try {
        this.busMusic.gain.setTargetAtTime(0.0001, t, 0.4);
        setTimeout(() => { if (this.busMusic) this.busMusic.gain.setTargetAtTime(g, this.now, 0.2); }, 2200);
      } catch (e) { /* ignore */ }
    }
  }

  /* ---------- the recording (audio puzzle) ---------- */
  playRecording() {
    if (!this.ready) return null;
    const ctx = this.ctx;
    this.stopRecording();
    const out = ctx.createGain();
    out.gain.value = 0.0;
    out.gain.setTargetAtTime(1, ctx.currentTime, 0.3);

    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    noise.loop = true;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.55;
    const noiseFilt = ctx.createBiquadFilter();
    noiseFilt.type = 'bandpass';
    noiseFilt.frequency.value = 900;
    noiseFilt.Q.value = 0.7;
    noise.connect(noiseFilt).connect(noiseGain).connect(out);

    const voice = ctx.createOscillator();
    voice.type = 'sawtooth';
    voice.frequency.value = 118;
    const voiceGain = ctx.createGain();
    voiceGain.gain.value = 0.0;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 400;
    band.Q.value = 7;
    const formant = ctx.createBiquadFilter();
    formant.type = 'bandpass';
    formant.frequency.value = 1500;
    formant.Q.value = 5;
    const formantGain = ctx.createGain();
    formantGain.gain.value = 0.35;
    voice.connect(voiceGain).connect(band).connect(out);
    voiceGain.connect(formant).connect(formantGain).connect(out);

    const now = ctx.currentTime;
    let t = now + 0.2;
    const syllables = [0.18, 0.26, 0.14, 0.3, 0.22, 0.16, 0.34, 0.2, 0.28, 0.12, 0.24, 0.3];
    for (let i = 0; i < 14; i++) {
      const d = syllables[i % syllables.length];
      voiceGain.gain.setValueAtTime(0.0001, t);
      voiceGain.gain.linearRampToValueAtTime(0.5, t + 0.03);
      voiceGain.gain.linearRampToValueAtTime(0.02, t + d);
      band.frequency.setValueAtTime(300 + (i % 3) * 130, t);
      formant.frequency.setValueAtTime(900 + ((i * 7) % 5) * 260, t);
      t += d + 0.05;
    }
    voiceGain.gain.linearRampToValueAtTime(0.0001, t + 0.1);

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 4.6;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 3.5;
    lfo.connect(lfoGain).connect(voice.frequency);

    voice.start(now);
    voice.stop(t + 1.2);
    lfo.start(now);
    lfo.stop(t + 1.2);
    noise.start(now);
    noise.stop(t + 1.2);
    out.connect(this.busVoice);

    this.recording = { out, noiseGain, band, noiseFilt, voice, loopTimer: null, stop: () => this.stopRecording() };
    this.recording.loopTimer = setTimeout(() => {
      if (this.recording) this.playRecordingLoop();
    }, Math.max(1200, (t - now + 0.4) * 1000));
    return this.recording;
  }

  playRecordingLoop() {
    if (!this.recording || !this.ready) return;
    const ctx = this.ctx;
    const { band, noiseGain } = this.recording;
    const now = ctx.currentTime;
    for (let i = 0; i < 6; i++) {
      const t = now + i * 0.34;
      band.frequency.setValueAtTime(320 + (i % 3) * 120, t);
      noiseGain.gain.setValueAtTime(0.5, t);
    }
    this.recording.loopTimer = setTimeout(() => this.playRecordingLoop(), 2100);
  }

  setRecordingTuning(v) {
    if (!this.recording || !this.ctx) return;
    const t = this.ctx.currentTime;
    const { band, noiseGain, noiseFilt, out } = this.recording;
    const clarity = Math.max(0, 1 - Math.abs(v - 0.62) / 0.34);
    band.frequency.setTargetAtTime(320 + v * 620, t, 0.05);
    band.Q.setTargetAtTime(3 + clarity * 12, t, 0.05);
    noiseGain.gain.setTargetAtTime(0.6 - clarity * 0.55, t, 0.05);
    noiseFilt.frequency.setTargetAtTime(700 + v * 900, t, 0.05);
    out.gain.setTargetAtTime(0.6 + clarity * 0.5, t, 0.1);
  }

  stopRecording() {
    if (!this.recording) return;
    const r = this.recording;
    clearTimeout(r.loopTimer);
    try {
      r.out.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.15);
      setTimeout(() => {
        try { r.voice.stop(); } catch (e) { /* already stopped */ }
        try { r.out.disconnect(); } catch (e) { /* ignore */ }
      }, 500);
    } catch (e) { /* ignore */ }
    this.recording = null;
  }
}

export const audio = new AudioEngine();
export { NOTE };
