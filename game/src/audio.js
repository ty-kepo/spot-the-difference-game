// Tiny WebAudio synth — no audio files, everything is generated.
let ctx = null;
let muted = false;

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', vol = 0.16, when = 0, slideTo = null) {
  if (muted) return;
  try {
    const a = ac(), t = a.currentTime + when;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination);
    o.start(t); o.stop(t + dur + 0.05);
  } catch { /* audio is decoration */ }
}

export const sfx = {
  found(streak) {
    const base = 660 + Math.min(streak, 8) * 60;
    tone(base, 0.16, 'sine', 0.18);
    tone(base * 1.5, 0.22, 'sine', 0.15, 0.07);
    tone(base * 2, 0.3, 'triangle', 0.1, 0.14);
  },
  miss() { tone(190, 0.22, 'square', 0.07, 0, 130); },
  hint() { tone(1180, 0.35, 'sine', 0.1, 0, 1560); },
  click() { tone(520, 0.07, 'triangle', 0.1); },
  levelClear() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.34, 'triangle', 0.16, i * 0.11));
  },
  win() {
    [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) =>
      tone(f, 0.42, 'triangle', 0.16, i * 0.14));
  },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, 0.4, 'sine', 0.14, i * 0.18)); },
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
};
