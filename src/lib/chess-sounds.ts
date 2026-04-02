const AudioCtx = typeof window !== 'undefined' ? (window.AudioContext || (window as any).webkitAudioContext) : null;
let ctx: AudioContext | null = null;

function getCtx() {
  if (!ctx && AudioCtx) ctx = new AudioCtx();
  return ctx;
}

function playTone(freq: number, duration: number, type: OscillatorType = 'sine', gain = 0.15) {
  const c = getCtx();
  if (!c) return;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.value = gain;
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
  osc.connect(g);
  g.connect(c.destination);
  osc.start();
  osc.stop(c.currentTime + duration);
}

export const sounds = {
  move: () => playTone(600, 0.08, 'sine', 0.12),
  capture: () => playTone(300, 0.15, 'triangle', 0.18),
  check: () => { playTone(800, 0.1); setTimeout(() => playTone(1000, 0.1), 100); },
  castle: () => { playTone(500, 0.08); setTimeout(() => playTone(600, 0.08), 80); },
  gameOver: () => { playTone(400, 0.2, 'triangle'); setTimeout(() => playTone(300, 0.3, 'triangle'), 200); },
  illegal: () => playTone(200, 0.15, 'sawtooth', 0.08),
};
