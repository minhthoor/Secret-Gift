import { W, H } from './data.js';
import { sfx, isMuted, toggleMute } from './audio.js';

export const FONT = '"Baloo 2", "Nunito", system-ui, sans-serif';
export const hex = c => '#' + c.toString(16).padStart(6, '0');

export function txt(scene, x, y, s, size = 28, color = 0x1d2a44, opts = {}) {
  const t = scene.add.text(x, y, s, Object.assign({
    fontFamily: FONT, fontSize: size + 'px', fontStyle: '800', color: hex(color), align: 'center',
  }, opts));
  t.setOrigin(0.5);
  return t;
}

// Nút hình viên thuốc, viền đen dày, nảy khi bấm.
export function button(scene, x, y, label, onClick, o = {}) {
  const w = o.w || 240, h = o.h || 64, fill = o.fill ?? 0xff5fa2, color = o.color ?? 0xffffff;
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  const draw = (f) => {
    g.clear();
    g.fillStyle(0x000000); g.fillRoundedRect(-w / 2 + 3, -h / 2 + 5, w, h, h / 2);
    g.fillStyle(f); g.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    g.lineStyle(5, 0x000000); g.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    g.fillStyle(0xffffff, 0.35); g.fillRoundedRect(-w / 2 + 14, -h / 2 + 8, w - 28, h * 0.22, 6);
  };
  draw(fill);
  const t = txt(scene, 0, 2, label, o.size || 28, color);
  c.add([g, t]);
  if (o.icon) { const ic = scene.add.image(-w / 2 + h / 2 + 4, 0, o.icon).setScale(o.iconScale || 0.6); c.add(ic); t.x += h / 4; }
  c.setSize(w, h);
  c.setInteractive({ useHandCursor: true });
  c.on('pointerdown', () => scene.tweens.add({ targets: c, scale: 0.92, duration: 60, yoyo: true }));
  c.on('pointerup', () => { if (c.disabled) return; sfx.pop(); onClick && onClick(); });
  c.setEnabled = (on) => { c.disabled = !on; c.setAlpha(on ? 1 : 0.45); };
  c.label = t; c.redraw = draw;
  return c;
}

// Nút tròn icon nhỏ (âm thanh, sổ sưu tập).
export function iconButton(scene, x, y, drawIcon, onClick, fill = 0xffffff) {
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  g.fillStyle(0x000000); g.fillCircle(2, 4, 26);
  g.fillStyle(fill); g.fillCircle(0, 0, 26); g.lineStyle(4, 0x000000); g.strokeCircle(0, 0, 26);
  const ic = scene.add.graphics();
  drawIcon(ic);
  c.add([g, ic]); c.icon = ic; c.redrawIcon = () => { ic.clear(); drawIcon(ic); };
  c.setSize(56, 56); c.setInteractive({ useHandCursor: true });
  c.on('pointerup', () => { sfx.pop(); onClick(); });
  return c;
}

export function soundButton(scene, x, y, fill) {
  const b = iconButton(scene, x, y, g => {
    g.fillStyle(0x000000); g.fillRect(-12, -6, 8, 12); g.fillTriangle(-6, -6, 6, -14, 6, 14); g.fillTriangle(-6, 6, 6, -14, 6, 14);
    g.lineStyle(3, 0x000000);
    if (isMuted()) { g.lineBetween(10, -8, 18, 8); g.lineBetween(18, -8, 10, 8); }
    else { g.beginPath(); g.arc(8, 0, 6, -1, 1); g.strokePath(); g.beginPath(); g.arc(8, 0, 11, -1, 1); g.strokePath(); }
  }, () => { toggleMute(); b.redrawIcon(); }, fill);
  return b;
}

export function snow(scene, depth = 0, count = 1) {
  return scene.add.particles(0, -10, 'dot', {
    x: { min: 0, max: W }, lifespan: 9000, speedY: { min: 40, max: 90 }, speedX: { min: -15, max: 15 },
    scale: { min: 0.25, max: 0.7 }, alpha: { min: 0.5, max: 0.95 }, frequency: 160 / count, quantity: 1,
  }).setDepth(depth);
}

export function confetti(scene, x, y, depth = 50) {
  const p = scene.add.particles(x, y, 'spark', {
    speed: { min: 150, max: 420 }, angle: { min: 0, max: 360 }, lifespan: 1300, gravityY: 300,
    scale: { start: 1, end: 0.2 }, rotate: { min: 0, max: 360 }, quantity: 40, emitting: false,
  }).setDepth(depth);
  p.explode(40);
  scene.time.delayedCall(1600, () => p.destroy());
}

// Khung bảng nổi (dùng cho overlay).
export function panel(scene, x, y, w, h, fill = 0xffffff, depth = 100) {
  const g = scene.add.graphics().setDepth(depth);
  g.fillStyle(0x000000); g.fillRoundedRect(x - w / 2 + 4, y - h / 2 + 6, w, h, 28);
  g.fillStyle(fill); g.fillRoundedRect(x - w / 2, y - h / 2, w, h, 28);
  g.lineStyle(6, 0x000000); g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 28);
  return g;
}

export function dim(scene, depth = 99, alpha = 0.55) {
  const r = scene.add.rectangle(W / 2, H / 2, W, H, 0x000000, alpha).setDepth(depth).setInteractive();
  return r;
}

export function lights(scene, y, depth = 1, opt = {}) {
  const g = scene.add.graphics().setDepth(depth);
  g.lineStyle(opt.wireW || 3, opt.wire ?? 0x1d4d2b);
  g.beginPath(); g.moveTo(0, y);
  for (let x = 0; x <= W; x += 10) g.lineTo(x, y + Math.sin(x / 45) * 12 + 10);
  g.strokePath();
  const cols = opt.cols || [0xff4f4f, 0xffd84a, 0x4fb0ff, 0x7ed957, 0xff8fd1];
  const step = opt.step || 45, bw = opt.bulbW || 14, bh = opt.bulbH || 20;
  const bulbs = [];
  for (let i = 0, x = 20; x < W; x += step, i++) {
    const b = scene.add.ellipse(x, y + Math.sin(x / 45) * 12 + 10 + bh / 2, bw, bh, cols[i % cols.length]).setStrokeStyle(3, 0x000000).setDepth(depth);
    b.col = cols[i % cols.length];
    bulbs.push(b);
  }
  const L = { bulbs, on: true };
  L.setOn = on => { L.on = on; bulbs.forEach(b => { b.setFillStyle(on ? b.col : 0x555555); b.setAlpha(1); }); };
  L.setDepth = d => { g.setDepth(d); bulbs.forEach(b => b.setDepth(d)); return L; };
  scene.time.addEvent({ delay: 500, loop: true, callback: () => { if (L.on) bulbs.forEach(b => b.setAlpha(Math.random() < 0.3 ? 0.4 : 1)); } });
  return L;
}
