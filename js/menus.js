// Cài đặt, bảng cheat để test nhanh, và lớp phủ "chạm ra ngoài để đóng".
import { W, H, CHAR_IDS, CHARACTERS, PET, RECIPES } from './data.js';
import { save } from './save.js';
import { isMuted, toggleMute, sfx } from './audio.js';
import { txt, button, iconButton } from './ui.js';

export const dev = { speed: 1, forceEvent: false };
const SPEEDS = [1, 5, 20];

// Lớp phủ: nền tối chạm vào là đóng. Panel (nếu có) chặn chạm để không đóng nhầm.
export function modal(scene, { depth = 300, panelW = 0, panelH = 0, panelY = H / 2, fill = 0xffffff, hint = true, onClose } = {}) {
  const items = [];
  const m = { items, closed: false };
  m.add = (...objs) => { objs.forEach(o => { o.setDepth && o.depth < depth && o.setDepth(depth + 2); items.push(o); }); return objs[0]; };
  m.close = () => { if (m.closed) return; m.closed = true; items.forEach(o => o.destroy()); onClose && onClose(); };
  const bg = scene.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.6).setDepth(depth).setInteractive();
  bg.on('pointerup', () => { sfx.pop(); m.close(); });
  items.push(bg);
  if (panelW) {
    const g = scene.add.graphics().setDepth(depth + 1);
    g.fillStyle(0x000000); g.fillRoundedRect(W / 2 - panelW / 2 + 4, panelY - panelH / 2 + 6, panelW, panelH, 28);
    g.fillStyle(fill); g.fillRoundedRect(W / 2 - panelW / 2, panelY - panelH / 2, panelW, panelH, 28);
    g.lineStyle(6, 0x000000); g.strokeRoundedRect(W / 2 - panelW / 2, panelY - panelH / 2, panelW, panelH, 28);
    const block = scene.add.zone(W / 2, panelY, panelW, panelH).setDepth(depth + 1).setInteractive();
    items.push(g, block);
  }
  if (hint) items.push(txt(scene, W / 2, H - 28, 'Chạm ra ngoài để đóng', 20, 0xffffff).setDepth(depth + 2).setAlpha(0.8));
  return m;
}

export function gearButton(scene, x, y, fill = 0xffffff) {
  return iconButton(scene, x, y, g => {
    g.fillStyle(0x000000);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.fillCircle(Math.cos(a) * 13, Math.sin(a) * 13, 5); }
    g.fillCircle(0, 0, 13); g.fillStyle(fill); g.fillCircle(0, 0, 5);
  }, () => openSettings(scene), fill).setDepth(50);
}

export function openSettings(scene) {
  const m = modal(scene, { panelW: 420, panelH: 470 });
  m.add(txt(scene, W / 2, H / 2 - 180, 'Cài đặt', 44, 0xff5fa2, { stroke: '#000000', strokeThickness: 8 }));
  const snd = m.add(button(scene, W / 2, H / 2 - 95, isMuted() ? 'Âm thanh: Tắt' : 'Âm thanh: Bật', () => {
    toggleMute(); snd.label.setText(isMuted() ? 'Âm thanh: Tắt' : 'Âm thanh: Bật');
  }, { w: 320, h: 60, size: 26, fill: 0xffffff, color: 0x000000 }));
  m.add(button(scene, W / 2, H / 2 - 15, 'Chơi lại từ đầu', () => {
    save.data.pet = null; save.write(); scene.scene.start('Lab');
  }, { w: 320, h: 60, size: 26 }));
  m.add(button(scene, W / 2, H / 2 + 65, 'Về màn hình chính', () => { save.write(); scene.scene.start('Title'); },
    { w: 320, h: 60, size: 26, fill: 0x9ad0ff, color: 0x000000 }));
  // bảng cheat chỉ hiện ở bản thử, ẩn trên bản thật (GitHub Pages)
  if (!location.hostname.endsWith('github.io')) m.add(button(scene, W / 2, H / 2 + 145, 'Bảng cheat (bản thử)', () => { m.close(); openCheat(scene); },
    { w: 320, h: 60, size: 24, fill: 0xffd84a, color: 0x000000 }));
}

function newPet(id) {
  save.data.pet = { id, stats: { hunger: PET.start, clean: PET.start, fun: PET.start, brain: PET.start }, growth: 0, stage: 0 };
  save.write();
}

export function openCheat(scene) {
  const m = modal(scene, { panelW: 510, panelH: 860, panelY: H / 2 - 14, fill: 0xfff6e0 });
  const key = scene.scene.key;
  const pet = () => save.data.pet;
  const small = (x, y, label, fn, w = 92, fill = 0xffffff) => m.add(button(scene, x, y, label, fn, { w, h: 48, size: 20, fill, color: 0x000000 }));
  const head = (y, s) => m.add(txt(scene, 34, y, s, 22, 0x1d2a44).setOrigin(0, 0.5));
  const note = m.add(txt(scene, W / 2, 878, '', 20, 0x2f8f4f));
  const done = s => { note.setText(s); sfx.chime(); };

  m.add(txt(scene, W / 2, 62, 'Bảng cheat', 38, 0xff5fa2, { stroke: '#000000', strokeThickness: 7 }));
  const xs = CHAR_IDS.map((_, i) => 70 + i * 100);

  head(112, 'Điền sẵn công thức vào nồi');
  CHAR_IDS.forEach((id, i) => small(xs[i], 150, CHARACTERS[id].name, () => {
    m.close();
    if (key === 'Lab') scene.cheatFill(id); else scene.scene.start('Lab', { fill: id });
  }));
  head(198, 'Bỏ qua lab, nuôi ngay');
  CHAR_IDS.forEach((id, i) => small(xs[i], 236, CHARACTERS[id].name, () => {
    newPet(id); const c = save.data.collection[id] || {}; save.data.collection[id] = { made: true, perfect: !!c.perfect }; save.write();
    scene.scene.start('Pet');
  }, 92, 0xffe08a));

  head(286, 'Màn nuôi (cần đang nuôi một nhân vật)');
  const needPet = fn => () => { if (!pet()) { note.setColor('#d03030').setText('Chưa nuôi ai cả'); return; } note.setColor('#2f8f4f'); fn(); };
  small(140, 326, 'Chỉ số đầy', needPet(() => { Object.keys(pet().stats).forEach(k => pet().stats[k] = 100); save.write(); done('Đã đầy 4 chỉ số'); }), 200);
  small(400, 326, 'Chỉ số thấp', needPet(() => { Object.keys(pet().stats).forEach(k => pet().stats[k] = 15); save.write(); done('Đã hạ 4 chỉ số'); }), 200);
  small(140, 386, 'Lớn 1 giai đoạn', needPet(() => {
    const p = pet(), next = PET.stages[p.stage + 1];
    if (next === undefined) return done('Đã ở giai đoạn cuối');
    p.growth = next; save.write(); done('Đang lớn lên...');
    if (key !== 'Pet') scene.scene.start('Pet');
  }), 200);
  const sp = small(400, 386, 'Tốc độ: x' + dev.speed, () => {
    dev.speed = SPEEDS[(SPEEDS.indexOf(dev.speed) + 1) % SPEEDS.length]; sp.label.setText('Tốc độ: x' + dev.speed);
  }, 200);
  small(140, 506, 'Chơi Flappy', needPet(() => scene.scene.start('Flappy')), 200);
  small(400, 506, 'Xem thiệp cuối', needPet(() => scene.scene.start('End')), 200);

  head(556, 'Dữ liệu');
  small(140, 596, 'Mở hết sổ', () => { CHAR_IDS.forEach(id => save.data.collection[id] = { made: true, perfect: true }); save.write(); done('Đã mở hết Sổ sưu tập'); }, 200);
  small(400, 596, 'Xóa dữ liệu', () => { save.data = { collection: {}, pet: null, best: 0, muted: save.data.muted }; save.write(); scene.scene.start('Title'); }, 200, 0xff9aa2);

  head(650, 'Công thức tạm hiện tại');
  CHAR_IDS.forEach((id, i) => {
    m.add(txt(scene, 50, 690 + i * 34, CHARACTERS[id].name, 20, 0x1d2a44).setOrigin(0, 0.5));
    RECIPES[id].forEach((ing, k) => m.add(scene.add.image(150 + k * 44, 690 + i * 34, 'ing_' + ing).setScale(0.48)));
  });
}
