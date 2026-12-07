// Tidekeeper — synthesized sound: every sound is made with WebAudio, no audio files.
// Waves are looped filtered noise, the bell is struck harmonics, the rest are short blips.

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.waveNodes = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.startWaves();
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  startWaves() {
    const ctx = this.ctx;
    const len = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const gain = ctx.createGain();
    gain.gain.value = 0.035;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.12;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.02;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
    lfo.start();
    this.waveNodes = { src, gain };
  }

  tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  play(name) {
    if (!this.ensure()) return;
    switch (name) {
      case 'click':
        this.tone(660, 0.07, 'triangle', 0.12);
        break;
      case 'step':
        this.tone(180, 0.09, 'sine', 0.08, 0, 120);
        break;
      case 'pickup':
        this.tone(523, 0.1, 'triangle', 0.14);
        this.tone(784, 0.16, 'triangle', 0.14, 0.08);
        break;
      case 'unlock':
        this.tone(220, 0.12, 'square', 0.07);
        this.tone(330, 0.12, 'square', 0.07, 0.1);
        this.tone(440, 0.2, 'square', 0.07, 0.2);
        break;
      case 'gear':
        this.tone(196, 0.15, 'sawtooth', 0.05);
        this.tone(262, 0.15, 'sawtooth', 0.05, 0.12);
        this.tone(392, 0.3, 'triangle', 0.1, 0.24);
        break;
      case 'splash':
        this.tone(300, 0.4, 'sine', 0.12, 0, 90);
        this.tone(520, 0.18, 'triangle', 0.07, 0.15);
        break;
      case 'bell':
        // A struck bell: fundamental plus inharmonic partials, long decay.
        for (const [freq, vol, dur] of [[392, 0.28, 3.2], [523, 0.16, 2.4], [659, 0.1, 1.8], [1046, 0.06, 1.2]]) {
          this.tone(freq, dur, 'sine', vol);
        }
        this.tone(392, 3.2, 'sine', 0.2, 0.9);
        this.tone(523, 2.4, 'sine', 0.12, 0.9);
        break;
      default:
        this.tone(440, 0.08, 'triangle', 0.1);
    }
  }
}
