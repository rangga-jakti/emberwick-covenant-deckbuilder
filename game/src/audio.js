// Synthesized WebAudio: no audio files, every sound is an oscillator.
// A low candle-room drone under card plays, kindle crackle, and hits.

let ctx = null;
let drone = null;

export function unlockAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const gain = ctx.createGain();
    gain.gain.value = 0.035;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = 73.4; // D2, the reliquary hum
    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = 110;
    osc.connect(gain); osc2.connect(gain);
    gain.connect(ctx.destination);
    osc.start(); osc2.start();
    drone = gain;
  } catch { ctx = null; }
}

function tone(freq, dur, type = 'sine', vol = 0.12, slide = 0) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}

export const sfx = {
  play: () => tone(520, 0.12, 'triangle', 0.10, 240),
  kindle: () => { tone(180, 0.35, 'sawtooth', 0.07, 700); tone(1200, 0.2, 'sine', 0.05, -500); },
  hit: () => tone(140, 0.18, 'square', 0.10, -70),
  hurt: () => tone(110, 0.25, 'square', 0.12, -50),
  block: () => tone(330, 0.14, 'triangle', 0.09, -80),
  win: () => [392, 523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.1), i * 110)),
  lose: () => [330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.1), i * 160)),
  click: () => tone(700, 0.06, 'sine', 0.06),
  coin: () => { tone(988, 0.09, 'sine', 0.08); setTimeout(() => tone(1319, 0.14, 'sine', 0.08), 70); },
};
