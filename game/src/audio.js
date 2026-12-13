// Tiny WebAudio bleeps, generated in code — no audio files, no network.
let ctx = null;
function ensure() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch { ctx = null; }
  return ctx;
}
export function bleep(freq = 660, dur = 0.09, type = 'sine', gain = 0.05, slide = 0) {
  const ac = ensure();
  if (!ac) return;
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
export const sfx = {
  drop: () => bleep(520, 0.16, 'sine', 0.05, -320),
  jig: (good) => bleep(good ? 880 : 330, 0.08, 'triangle', 0.045, good ? 220 : -60),
  bite: () => { bleep(1180, 0.09, 'square', 0.035); setTimeout(() => bleep(1180, 0.09, 'square', 0.035), 110); },
  strike: () => bleep(740, 0.14, 'triangle', 0.06, 380),
  caught: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => bleep(f, 0.16, 'triangle', 0.055), i * 95)),
  snap: () => bleep(190, 0.25, 'sawtooth', 0.05, -130),
  coin: () => { bleep(1320, 0.07, 'square', 0.03); setTimeout(() => bleep(1760, 0.12, 'square', 0.03), 70); },
  buy: () => bleep(990, 0.12, 'triangle', 0.05, 330),
  denied: () => bleep(220, 0.14, 'square', 0.035),
};
