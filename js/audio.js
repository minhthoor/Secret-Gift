// Âm thanh tổng hợp bằng WebAudio (tạm, chưa cần file nhạc).
import { save } from './save.js';

let ctx = null, master = null, musicGain = null, musicTimer = null, musicMode = null;

export function unlockAudio() {
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.connect(ctx.destination);
      musicGain = ctx.createGain(); musicGain.gain.value = 0.18; musicGain.connect(master);
    }
    if (ctx.state === 'suspended') ctx.resume();
    applyMute();
  } catch (e) { /* không có âm thanh cũng chơi được */ }
}

export function isMuted() { return !!save.data.muted; }
export function toggleMute() { save.data.muted = !save.data.muted; save.write(); applyMute(); }
function applyMute() { if (master) master.gain.value = isMuted() ? 0 : 0.6; }

function tone(freq, dur, type = 'sine', vol = 0.3, slideTo = null, when = 0, dest = null) {
  if (!ctx) return;
  const t = ctx.currentTime + when;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol = 0.3, filterFreq = 1200) {
  if (!ctx) return;
  const len = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = b; f.type = 'lowpass'; f.frequency.value = filterFreq; g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(master); s.start();
}

export const sfx = {
  clink: () => { tone(2300 + Math.random() * 300, 0.12, 'triangle', 0.16); tone(3400, 0.08, 'sine', 0.08, null, 0.02); },
  pop: () => tone(600, 0.08, 'triangle', 0.25, 900),
  plop: () => { tone(300, 0.15, 'sine', 0.4, 120); },
  bubble: () => tone(200 + Math.random() * 200, 0.1, 'sine', 0.15, 500),
  boom: () => { noise(0.8, 0.7, 600); tone(120, 0.6, 'sawtooth', 0.3, 40); },
  chime: () => { [1046, 1318, 1568].forEach((f, i) => tone(f, 0.4, 'triangle', 0.2, null, i * 0.08)); },
  levelup: () => { [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.35, 'triangle', 0.22, null, i * 0.1)); },
  chomp: () => { noise(0.07, 0.4, 2000); setTimeout(() => noise(0.07, 0.4, 2000), 120); },
  scrub: () => noise(0.12, 0.12, 3000),
  whoosh: () => { noise(0.12, 0.25, 2500); tone(400, 0.1, 'sine', 0.1, 700); },
  bonk: () => { tone(180, 0.25, 'square', 0.25, 60); noise(0.15, 0.3, 800); },
  type: () => tone(1500 + Math.random() * 400, 0.03, 'square', 0.08),
  no: () => { tone(300, 0.12, 'square', 0.15); tone(220, 0.15, 'square', 0.15, null, 0.13); },
  bell: () => { tone(1568, 0.3, 'triangle', 0.2); tone(2093, 0.3, 'sine', 0.12, null, 0.05); },
};

// Jingle Bells đơn giản, lặp lại. mode 'calm' hoặc 'fast'.
const E = 659, G = 784, C = 523, D = 587, F = 698;
const MELODY = [E, E, E, 0, E, E, E, 0, E, G, C, D, E, 0, 0, 0, F, F, F, F, F, E, E, E, E, D, D, E, D, 0, G, 0];
export function playMusic(mode = 'calm') {
  if (!ctx || musicMode === mode) return;
  stopMusic(); musicMode = mode;
  const step = mode === 'fast' ? 0.16 : 0.24;
  let i = 0;
  const tick = () => {
    const n = MELODY[i % MELODY.length];
    if (n) { tone(n, step * 0.9, 'triangle', 0.5, null, 0, musicGain); }
    if (i % 4 === 0) tone(MELODY[(i) % MELODY.length] ? 131 : 196, step * 1.8, 'sine', 0.4, null, 0, musicGain);
    i++;
  };
  musicTimer = setInterval(tick, step * 1000);
}
export function stopMusic() { if (musicTimer) clearInterval(musicTimer); musicTimer = null; musicMode = null; }
