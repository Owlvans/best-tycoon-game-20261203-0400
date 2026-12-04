// Tiny procedural WebAudio: coin, build, click and day-end sounds, no audio files.
let ctx = null;
function ensure() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } } return ctx; }
function tone(freq, dur, type, vol, when = 0) {
  const ac = ensure(); if (!ac) return;
  const o = ac.createOscillator(); const g = ac.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, ac.currentTime + when);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + dur);
  o.connect(g); g.connect(ac.destination); o.start(ac.currentTime + when); o.stop(ac.currentTime + when + dur);
}
export const sfx = {
  coin() { tone(950, 0.12, 'square', 0.06); tone(1420, 0.16, 'square', 0.05, 0.07); },
  build() { tone(220, 0.15, 'triangle', 0.12); tone(330, 0.18, 'triangle', 0.1, 0.09); },
  click() { tone(620, 0.06, 'sine', 0.07); },
  bad() { tone(180, 0.2, 'sawtooth', 0.06); },
  dayEnd() { tone(523, 0.18, 'triangle', 0.1); tone(659, 0.18, 'triangle', 0.1, 0.14); tone(784, 0.3, 'triangle', 0.1, 0.28); },
};
