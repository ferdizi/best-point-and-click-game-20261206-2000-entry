// The Lantern Widow — sound, synthesized with WebAudio. No audio files:
// every blip, chime and swell is oscillators and filtered noise, made at
// run time. Safe to call before any gesture: the context is created lazily
// and resumes on the first click.

let ctx = null;
let master = null;

function audio() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.16;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  const c = audio();
  if (!c) return;
  const t0 = c.currentTime + when;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, filterFreq, vol, when = 0) {
  const c = audio();
  if (!c) return;
  const t0 = c.currentTime + when;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const g = c.createGain();
  g.gain.value = vol;
  src.connect(filter);
  filter.connect(g);
  g.connect(master);
  src.start(t0);
}

export const sfx = {
  blip() { tone(660, 0.07, 'sine', 0.5); },
  take() { tone(520, 0.08, 'triangle', 0.6); tone(780, 0.12, 'triangle', 0.5, 0.06); },
  chime() { tone(880, 0.35, 'sine', 0.5); tone(1318, 0.4, 'sine', 0.35, 0.09); },
  ratchet() {
    for (let i = 0; i < 5; i++) tone(180 + i * 40, 0.06, 'square', 0.28, i * 0.09);
    noiseBurst(0.18, 900, 0.25, 0.1);
  },
  clunk() { tone(140, 0.14, 'sine', 0.7, 0, 70); noiseBurst(0.08, 500, 0.3); },
  beam() {
    tone(220, 1.4, 'sine', 0.4, 0, 880);
    tone(330, 1.4, 'triangle', 0.25, 0.1, 990);
    tone(880, 0.9, 'sine', 0.3, 0.25);
  },
  waves() { noiseBurst(1.2, 400, 0.12); noiseBurst(1.2, 300, 0.1, 0.5); },
  step() { noiseBurst(0.05, 700, 0.12); },
};
