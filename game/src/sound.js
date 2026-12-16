// Tiny WebAudio synth: every sound is an oscillator, no audio files ship.

let ctx = null;
let muted = false;
let bubbleTimer = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, length, type, volume, slideTo) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + length);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + length + 0.05);
}

export function setMuted(value) {
  muted = value;
  if (muted && bubbleTimer) {
    clearInterval(bubbleTimer);
    bubbleTimer = null;
  }
}

export function isMuted() {
  return muted;
}

export function soundFind(combo) {
  const base = 620 + Math.min(combo, 8) * 60;
  tone(base, 0, 0.16, 'sine', 0.22, base * 1.5);
  tone(base * 1.5, 0.07, 0.2, 'triangle', 0.18, base * 2);
  tone(base * 2, 0.14, 0.24, 'sine', 0.12);
}

export function soundWrong() {
  tone(190, 0, 0.22, 'sawtooth', 0.1, 120);
  tone(150, 0.05, 0.2, 'square', 0.05, 95);
}

export function soundHint() {
  tone(880, 0, 0.3, 'sine', 0.14, 1320);
  tone(1320, 0.16, 0.34, 'sine', 0.1, 1760);
}

export function soundTick() {
  tone(1050, 0, 0.07, 'square', 0.05);
}

export function soundClear() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.34, 'triangle', 0.18));
  tone(1318, 0.46, 0.5, 'sine', 0.14);
}

export function soundGameOver() {
  [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.4, 'triangle', 0.16));
}

export function soundClick() {
  tone(740, 0, 0.08, 'triangle', 0.1, 980);
}

export function startAmbience() {
  if (bubbleTimer || muted) return;
  ensureContext();
  bubbleTimer = setInterval(() => {
    if (muted || Math.random() > 0.55) return;
    const f = 300 + Math.random() * 500;
    tone(f, 0, 0.18, 'sine', 0.035, f * 1.8);
  }, 900);
}
