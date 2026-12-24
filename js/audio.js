// Âm thanh tổng hợp bằng WebAudio: nhạc nền mỗi màn một bài Giáng Sinh, hiệu ứng kiểu chuông/hộp nhạc.
import { save } from './save.js';

let ctx = null, master = null, musicBus = null, sfxBus = null, verbSend = null, whiteBuf = null;
let cur = null, wanted = null;

export function unlockAudio() {
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.connect(ctx.destination);
      // vang nhẹ cho ấm: convolver với xung ồn tắt dần
      const verb = ctx.createConvolver();
      const len = Math.floor(ctx.sampleRate * 2.2), ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
      verb.buffer = ir;
      verbSend = ctx.createGain(); verbSend.gain.value = 0.22; verbSend.connect(verb); verb.connect(master);
      musicBus = ctx.createGain(); musicBus.gain.value = 0.32; musicBus.connect(master); musicBus.connect(verbSend);
      sfxBus = ctx.createGain(); sfxBus.gain.value = 0.9; sfxBus.connect(master);
      const sfxVerb = ctx.createGain(); sfxVerb.gain.value = 0.25; sfxBus.connect(sfxVerb); sfxVerb.connect(verbSend);
      whiteBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const w = whiteBuf.getChannelData(0); for (let i = 0; i < w.length; i++) w[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    applyMute();
    if (wanted && (!cur || cur.name !== wanted)) playMusic(wanted);
  } catch (e) { /* không có âm thanh cũng chơi được */ }
}

export function isMuted() { return !!save.data.muted; }
export function toggleMute() { save.data.muted = !save.data.muted; save.write(); applyMute(); }
function applyMute() { if (master) master.gain.value = isMuted() ? 0 : 0.7; }

// ---------------- nhạc cụ ----------------
const mf = m => 440 * Math.pow(2, (m - 69) / 12);
function env(g, t, a, peak, dur) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
}
function osc(type, f, t, dur, peak, dest, a = 0.005, slideTo = null) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  env(g, t, a, peak, dur); o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
  return o;
}
function noiseAt(t, dur, peak, dest, type = 'bandpass', f1 = 2000, f2 = null, q = 1) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = whiteBuf; s.loop = true; f.type = type; f.Q.value = q;
  f.frequency.setValueAtTime(f1, t); if (f2) f.frequency.exponentialRampToValueAtTime(f2, t + dur);
  env(g, t, 0.004, peak, dur); s.connect(f); f.connect(g); g.connect(dest);
  s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
}
// hộp nhạc: sine trong trẻo + hoạ âm tắt nhanh
function musicBox(f, t, dur, v, dest) {
  const d = Math.max(dur, 1.1);
  osc('sine', f, t, d, v, dest);
  osc('sine', f * 2, t, d * 0.5, v * 0.28, dest);
  osc('sine', f * 4.02, t, 0.18, v * 0.12, dest);
}
// chuông glockenspiel kiểu FM
function bellFM(f, t, dur, v, dest) {
  const c = ctx.createOscillator(), m = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain();
  c.type = 'sine'; m.type = 'sine'; c.frequency.value = f; m.frequency.value = f * 3.5;
  mg.gain.setValueAtTime(f * 1.6, t); mg.gain.exponentialRampToValueAtTime(f * 0.05, t + 0.6);
  m.connect(mg); mg.connect(c.frequency);
  const d = Math.max(dur, 1.3); env(g, t, 0.003, v, d);
  c.connect(g); g.connect(dest); c.start(t); m.start(t); c.stop(t + d + 0.05); m.stop(t + d + 0.05);
}
// gảy dây kiểu pizzicato
function pluck(f, t, dur, v, dest) {
  const o = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
  o.type = 'triangle'; o.frequency.value = f;
  fl.type = 'lowpass'; fl.frequency.setValueAtTime(4000, t); fl.frequency.exponentialRampToValueAtTime(500, t + 0.3);
  const d = Math.min(Math.max(dur, 0.25), 0.6); env(g, t, 0.003, v, d);
  o.connect(fl); fl.connect(g); g.connect(dest); o.start(t); o.stop(t + d + 0.05);
}
// nền êm: 2 sawtooth lệch nhẹ qua lowpass
function pad(fs, t, dur, v, dest) {
  const fl = ctx.createBiquadFilter(), g = ctx.createGain();
  fl.type = 'lowpass'; fl.frequency.value = 900;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.4);
  g.gain.setValueAtTime(v, t + Math.max(0.45, dur - 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.4);
  fl.connect(g); g.connect(dest);
  fs.forEach(f => [-6, 6].forEach(cents => {
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = cents;
    o.connect(fl); o.start(t); o.stop(t + dur + 0.5);
  }));
}
function bass(f, t, dur, v, dest) { osc('triangle', f, t, Math.min(dur, 1.2), v, dest, 0.01); osc('sine', f / 2, t, Math.min(dur, 1.2), v * 0.6, dest, 0.01); }
const sleigh = (t, v, dest) => noiseAt(t, 0.09, v, dest, 'highpass', 7000);
const kick = (t, v, dest) => osc('sine', 150, t, 0.18, v, dest, 0.002, 45);
const snare = (t, v, dest) => noiseAt(t, 0.12, v, dest, 'bandpass', 1800, null, 0.8);
const LEADS = { musicBox, bell: bellFM, pluck };

// ---------------- bài nhạc (giai điệu Giáng Sinh cổ, phạm vi công cộng) ----------------
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function midi(s) { const m = /^([A-G])(#|b)?(\d)$/.exec(s); return 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); }
const parse = str => str.replace(/\|/g, ' ').trim().split(/\s+/).map(tok => { const [n, b] = tok.split(':'); return [n === 'r' ? 0 : midi(n), +b]; });
const QUAL = { '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], M7: [0, 4, 7, 11], m7: [0, 3, 7, 10] };
const parseChords = str => str.trim().split(/\s+/).map(tok => {
  const [n, b] = tok.split(':'); const m = /^([A-G])(#|b)?(M7|m7|m|7)?$/.exec(n);
  const root = 48 + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  return [root, QUAL[m[3] || ''], +b];
});

// Cả game dùng chung một bài: Jingle Bells (phạm vi công cộng), chuông + gảy dây + chuông lắc.
const TRACKS = {
  jingle: {
    bpm: 150, bar: 4, lead: 'bell', tr: 0, leadVol: 0.24, comp: 'oompah', sleigh: 1,
    mel: 'E5:.5 E5:.5 E5:1 E5:.5 E5:.5 E5:1 | E5:.5 G5:.5 C5:.75 D5:.25 E5:2 | F5:.5 F5:.5 F5:.75 F5:.25 F5:.5 E5:.5 E5:.5 E5:.25 E5:.25 | E5:.5 D5:.5 D5:.5 E5:.5 D5:1 G5:1 |' +
      'E5:.5 E5:.5 E5:1 E5:.5 E5:.5 E5:1 | E5:.5 G5:.5 C5:.75 D5:.25 E5:2 | F5:.5 F5:.5 F5:.5 F5:.5 F5:.5 E5:.5 E5:.5 E5:.25 E5:.25 | G5:.5 G5:.5 F5:.5 D5:.5 C5:2',
    chords: 'C:4 C:4 F:2 C:2 D7:2 G7:2 C:4 C:4 F:2 C:2 G7:2 C:2',
  },
};

function build(tr) {
  const ev = [], add = (b, f) => ev.push({ b, f });
  let b = 0;
  parse(tr.mel).forEach(([m, d]) => {
    if (m) {
      const f = mf(m + tr.tr), lead = LEADS[tr.lead];
      add(b, (t, dest, spb) => lead(f, t, d * spb, tr.leadVol, dest));
      if (tr.glock) add(b, (t, dest) => bellFM(f * 2, t, 0.3, 0.05, dest));
    }
    b += d;
  });
  const len = b; b = 0;
  parseChords(tr.chords).forEach(([root, q, d]) => {
    const tones = q.map(x => mf(root + 12 + x)), bf = mf(root);
    const start = b;
    if (tr.comp === 'waltz') {
      for (let k = 0; k < d; k++) {
        const beat = start + k;
        if ((beat % tr.bar) === 0) add(beat, (t, dest, spb) => bass(bf, t, spb * 1.5, 0.22, dest));
        else add(beat, (t, dest) => tones.slice(0, 3).forEach(f => pluck(f, t, 0.3, 0.06, dest)));
      }
    } else if (tr.comp === 'oompah') {
      for (let k = 0; k < d; k++) {
        const beat = start + k;
        if (k % 2 === 0) { const f = (k % 4 === 2) ? mf(root + 7 - 12) : bf; add(beat, (t, dest, spb) => bass(f, t, spb * 0.9, 0.24, dest)); }
        else add(beat, (t, dest) => tones.slice(0, 3).forEach(f => pluck(f, t, 0.2, 0.06, dest)));
      }
    } else if (tr.comp === 'arp') {
      add(start, (t, dest, spb) => { bass(bf, t, d * spb, 0.16, dest); pad(tones.map(f => f / 2), t, d * spb, tr.padVol, dest); });
      const pat = [0, 1, 2, 3 % tones.length, 2, 1].map(i => tones[Math.min(i, tones.length - 1)]);
      for (let k = 0, s = 0; s < d - 1e-6; k++, s += tr.arpStep) {
        const f = pat[k % pat.length];
        add(start + s, (t, dest) => musicBox(f, t, 0.5, 0.06, dest));
      }
    }
    b += d;
  });
  if (tr.drums) for (let k = 0; k < len; k++) add(k, (t, dest) => (k % 2 === 0 ? kick(t, 0.3, dest) : snare(t, 0.12, dest)));
  if (tr.sleigh) for (let s = 0; s < len; s += tr.sleigh) add(s, (t, dest) => sleigh(t, s % 1 === 0 ? 0.06 : 0.035, dest));
  ev.sort((x, y) => x.b - y.b);
  return { ev, len };
}
const BUILT = {};

// Mọi màn gọi playMusic, nhưng chỉ có một bài nên nhạc chạy liền không bị ngắt khi đổi màn.
export function playMusic() {
  const name = 'jingle';
  wanted = name;
  if (!ctx || (cur && cur.name === name)) return;
  stopMusic(); wanted = name;
  const tr = TRACKS[name];
  const { ev, len } = BUILT[name] || (BUILT[name] = build(tr));
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(1, ctx.currentTime + 0.8); g.connect(musicBus);
  const c = { name, g, ev, len, idx: 0, spb: 60 / tr.bpm, loopStart: ctx.currentTime + 0.15 };
  c.timer = setInterval(() => pump(c), 50); pump(c);
  cur = c;
}
function pump(c) {
  const now = ctx.currentTime, ahead = now + 0.3;
  if (c.loopStart + c.len * c.spb < now - 0.5) { c.loopStart = now + 0.05; c.idx = 0; } // tab bị ẩn lâu: bắt đầu lại
  for (let guard = 0; guard < 400; guard++) {
    if (c.idx >= c.ev.length) { c.idx = 0; c.loopStart += c.len * c.spb; }
    const e = c.ev[c.idx], t = c.loopStart + e.b * c.spb;
    if (t > ahead) break;
    if (t >= now - 0.02) e.f(Math.max(t, now), c.g, c.spb);
    c.idx++;
  }
}
export function stopMusic() {
  wanted = null;
  if (!cur) return;
  const c = cur; cur = null; clearInterval(c.timer);
  if (ctx) { const t = ctx.currentTime; c.g.gain.cancelScheduledValues(t); c.g.gain.setValueAtTime(c.g.gain.value, t); c.g.gain.linearRampToValueAtTime(0.0001, t + 0.5); }
  setTimeout(() => c.g.disconnect(), 1500);
}

// ---------------- hiệu ứng ----------------
const now = () => ctx.currentTime;
const S = fn => () => { if (ctx) fn(now(), sfxBus); };
const NOTES = { C5: 523, E5: 659, G5: 784, C6: 1047, D6: 1175, E6: 1319, G6: 1568, C7: 2093 };

export const sfx = {
  // đồng xu leng keng
  clink: S((t, d) => { bellFM(2400 + Math.random() * 400, t, 0.2, 0.12, d); osc('sine', 3600, t + 0.02, 0.1, 0.05, d); }),
  // nút bấm: bong bóng nhỏ
  pop: S((t, d) => { osc('sine', 520, t, 0.09, 0.22, d, 0.003, 980); osc('triangle', 1800, t, 0.03, 0.05, d); }),
  // nguyên liệu rơi vào nồi: giọt nước
  plop: S((t, d) => { osc('sine', 420, t, 0.18, 0.32, d, 0.003, 140); osc('sine', 700, t + 0.08, 0.1, 0.1, d, 0.003, 1200); }),
  bubble: S((t, d) => osc('sine', 260 + Math.random() * 260, t, 0.1, 0.12, d, 0.005, 700)),
  // nhân vật hiện ra: tiếng vút lên + mưa chuông lấp lánh
  boom: S((t, d) => {
    noiseAt(t, 1.0, 0.25, d, 'bandpass', 300, 4000, 0.7);
    osc('sine', 90, t, 0.6, 0.35, d, 0.01, 45);
    osc('triangle', 262, t, 0.9, 0.08, d, 0.2, 1046);
    [NOTES.C6, NOTES.E6, NOTES.G6, NOTES.C7, NOTES.G6, NOTES.C7].forEach((f, i) => bellFM(f, t + 0.35 + i * 0.07, 0.5, 0.09, d));
  }),
  // đúng / xong: chuông 3 nốt
  chime: S((t, d) => [NOTES.C6, NOTES.E6, NOTES.G6].forEach((f, i) => bellFM(f, t + i * 0.07, 0.6, 0.11, d))),
  // lên giai đoạn: chuỗi chuông đi lên + chuông lắc
  levelup: S((t, d) => {
    [NOTES.C5, NOTES.E5, NOTES.G5, NOTES.C6, NOTES.E6, NOTES.G6].forEach((f, i) => bellFM(f, t + i * 0.08, 0.8, 0.1, d));
    for (let k = 0; k < 6; k++) sleigh(t + k * 0.07, 0.07, d);
  }),
  // nhai nhóp nhép
  chomp: S((t, d) => [0, 0.14].forEach(o => { noiseAt(t + o, 0.07, 0.3, d, 'bandpass', 900, 500, 1.5); osc('sine', 220, t + o, 0.07, 0.15, d, 0.003, 120); })),
  // chà xà phòng: bọt lách tách
  scrub: S((t, d) => { noiseAt(t, 0.1, 0.08, d, 'bandpass', 3000, 1800, 1.2); osc('sine', 600 + Math.random() * 500, t + 0.03, 0.06, 0.06, d, 0.003, 1400); }),
  whoosh: S((t, d) => noiseAt(t, 0.25, 0.22, d, 'bandpass', 400, 2600, 1)),
  // va chạm trong Flappy: tiếng bụp mềm
  bonk: S((t, d) => { osc('sine', 240, t, 0.28, 0.35, d, 0.003, 70); noiseAt(t, 0.12, 0.2, d, 'lowpass', 900); }),
  // gõ phím
  type: S((t, d) => { noiseAt(t, 0.025, 0.12, d, 'highpass', 3500); osc('sine', 1700 + Math.random() * 300, t, 0.02, 0.04, d); }),
  // sai: "ư-ừ" nhẹ
  no: S((t, d) => { osc('triangle', 440, t, 0.14, 0.16, d, 0.01); osc('triangle', 330, t + 0.15, 0.2, 0.16, d, 0.01); }),
  // nhấc đồ lên / thả về chỗ cũ
  pickup: S((t, d) => { osc('sine', 650, t, 0.07, 0.18, d, 0.003, 1150); osc('triangle', 1300, t + 0.02, 0.05, 0.05, d); }),
  drop: S((t, d) => { osc('sine', 300, t, 0.12, 0.22, d, 0.003, 150); noiseAt(t, 0.05, 0.12, d, 'lowpass', 700); }),
  // rót chất lỏng: róc rách
  pour: S((t, d) => {
    noiseAt(t, 0.6, 0.07, d, 'bandpass', 700, 1400, 2);
    for (let k = 0; k < 7; k++) osc('sine', 280 + Math.random() * 350, t + k * 0.08 + Math.random() * 0.03, 0.08, 0.1, d, 0.004, 650 + Math.random() * 400);
  }),
  // lấp lánh (hộp xác nhận sẵn sàng, mở quà)
  sparkle: S((t, d) => { for (let k = 0; k < 6; k++) bellFM(1800 + Math.random() * 1800, t + k * 0.06, 0.25, 0.05, d); }),
  // nguyên liệu vào ô
  ding: S((t, d) => { bellFM(NOTES.E6, t, 0.4, 0.09, d); bellFM(NOTES.E6 * 2, t + 0.01, 0.2, 0.03, d); }),
  // công tắc đèn
  click: S((t, d) => { noiseAt(t, 0.015, 0.25, d, 'highpass', 2500); osc('square', 2600, t, 0.012, 0.04, d); noiseAt(t + 0.05, 0.012, 0.15, d, 'highpass', 3000); }),
  // lật sổ
  flip: S((t, d) => { noiseAt(t, 0.14, 0.12, d, 'bandpass', 1200, 4000, 0.8); noiseAt(t + 0.1, 0.12, 0.08, d, 'bandpass', 1500, 4500, 0.8); }),
  // chọc nhân vật: tiếng cười khúc khích
  giggle: S((t, d) => { [720, 860, 1000].forEach((f, i) => osc('sine', f, t + i * 0.07, 0.07, 0.13, d, 0.004, f * 1.35)); }),
  // thua Flappy: 3 nốt đi xuống
  gameover: S((t, d) => { [NOTES.G5, NOTES.E5, NOTES.C5].forEach((f, i) => { osc('triangle', f, t + 0.25 + i * 0.18, 0.3, 0.14, d, 0.01); }); }),
  // mở bảng (cho ăn, sổ, sự kiện)
  open: S((t, d) => { noiseAt(t, 0.16, 0.06, d, 'bandpass', 500, 2200, 1); osc('sine', 500, t, 0.14, 0.1, d, 0.01, 900); }),
  // sự kiện bất ngờ khi làm việc: tiếng báo thông báo
  alert: S((t, d) => { bellFM(1760, t, 0.3, 0.12, d); bellFM(1319, t + 0.14, 0.4, 0.12, d); }),
  // chuông cây thông / ghi điểm
  bell: S((t, d) => { bellFM(NOTES.G6, t, 0.6, 0.12, d); bellFM(NOTES.D6, t + 0.05, 0.6, 0.06, d); sleigh(t, 0.05, d); }),
};
