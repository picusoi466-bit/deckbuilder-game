// Synthesized WebAudio bleeps — no audio files, works offline.
let ctx = null;
let muted = false;

export function isMuted() { return muted; }
export function toggleMute() { muted = !muted; return muted; }

function tone(freq, dur = 0.12, type = 'sine', gain = 0.08, slide = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    const now = ctx.currentTime;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), now + dur);
    amp.gain.setValueAtTime(gain, now);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur);
  } catch { /* audio is decoration only */ }
}

export const sfx = {
  card: () => tone(620, 0.09, 'triangle', 0.06, 240),
  hit: () => tone(160, 0.16, 'sawtooth', 0.09, -90),
  block: () => tone(320, 0.12, 'square', 0.05, 80),
  bell: () => { tone(880, 0.5, 'sine', 0.09); tone(1318, 0.4, 'sine', 0.05); },
  hurt: () => tone(110, 0.2, 'sawtooth', 0.1, -50),
  coin: () => { tone(990, 0.08, 'square', 0.05); setTimeout(() => tone(1320, 0.12, 'square', 0.05), 70); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'triangle', 0.08), i * 110)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.08), i * 140)),
  click: () => tone(480, 0.05, 'triangle', 0.04),
};
