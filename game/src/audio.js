// Tiny harbour-bell sounds, synthesised with WebAudio — no audio files.
// The context is only created after the player's first interaction, which
// keeps browsers happy and the game silent until it is actually played.

let context = null;
let enabled = true;

function ensureContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === "suspended") context.resume();
  return context;
}

function tone(freq, startIn, length, type = "sine", gain = 0.16) {
  const ctx = ensureContext();
  if (!ctx || !enabled) return;
  const at = ctx.currentTime + startIn;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  amp.gain.setValueAtTime(0, at);
  amp.gain.linearRampToValueAtTime(gain, at + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(amp).connect(ctx.destination);
  osc.start(at);
  osc.stop(at + length + 0.05);
}

export function setSoundEnabled(on) {
  enabled = on;
  if (on) ensureContext();
}

export function playFound(streak) {
  // a rising two-note bell, pitched up a little with each streak step
  const lift = Math.min(streak, 6) * 40;
  tone(880 + lift, 0, 0.34, "sine", 0.17);
  tone(1318 + lift, 0.09, 0.42, "sine", 0.14);
}

export function playMiss() {
  tone(196, 0, 0.22, "triangle", 0.13);
  tone(147, 0.07, 0.28, "triangle", 0.11);
}

export function playHint() {
  tone(1174, 0, 0.3, "sine", 0.1);
  tone(1174, 0.16, 0.3, "sine", 0.07);
}

export function playComplete() {
  [523, 659, 784, 1046].forEach((freq, i) => tone(freq, i * 0.13, 0.55, "sine", 0.15));
}

export function playTick() {
  tone(1568, 0, 0.07, "sine", 0.05);
}
