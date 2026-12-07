// audio.js — tiny WebAudio bleeps, synthesized, no sound files to load.
// One clear job: click, pickup, success and ending sounds.

let ctx = null;

function ac() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, vol, when = 0) {
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(vol, c.currentTime + when);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + when + dur);
  o.connect(g);
  g.connect(c.destination);
  o.start(c.currentTime + when);
  o.stop(c.currentTime + when + dur + 0.02);
}

export function playClick() {
  tone(620, 0.06, 'triangle', 0.08);
}

export function playPickup() {
  tone(520, 0.09, 'sine', 0.12);
  tone(780, 0.12, 'sine', 0.1, 0.08);
}

export function playLamp() {
  // a little whoosh up: the lamp catching
  tone(220, 0.25, 'sawtooth', 0.05);
  tone(440, 0.3, 'sine', 0.12, 0.1);
  tone(660, 0.4, 'sine', 0.1, 0.2);
}

export function playWin() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.5, 'sine', 0.12, i * 0.14));
}

export function playMeow() {
  tone(880, 0.12, 'sine', 0.07);
  tone(660, 0.18, 'sine', 0.07, 0.1);
}
