// Sổ sưu tập và thẻ thông tin nhân vật, dùng ở màn lab và phòng nuôi.
import { W, H, CHAR_IDS, CHARACTERS, THEMES, RECIPES, CHAR_INFO } from './data.js';
import { save } from './save.js';
import { sfx } from './audio.js';
import { txt } from './ui.js';
import { modal } from './menus.js';

// icon cuốn sổ hồng cho nút mở Sổ sưu tập
export function bookIcon(g) {
  g.fillStyle(0xff5fa2); g.fillRect(-14, -16, 28, 32); g.lineStyle(3, 0x000000); g.strokeRect(-14, -16, 28, 32);
  g.lineBetween(-8, -16, -8, 16); g.fillStyle(0xffd84a); g.fillCircle(4, -2, 5);
}

export function openCollection(scene) {
  sfx.flip();
  const m = modal(scene, { panelW: 500, panelH: 780, panelY: H / 2 - 10, fill: 0xfff6e0 });
  const D = 303;
  m.add(txt(scene, W / 2, 130, 'Sổ sưu tập', 44, 0xff5fa2, { stroke: '#000000', strokeThickness: 8 }));
  const found = CHAR_IDS.filter(id => save.data.collection[id]).length;
  m.add(txt(scene, W / 2, 178, found + ' / 5 · chạm vào nhân vật để xem', 22, 0x1d2a44));
  CHAR_IDS.forEach((id, i) => {
    const y = 262 + i * 118, x = 120;
    const c = save.data.collection[id];
    const g = scene.add.graphics().setDepth(D);
    g.fillStyle(c ? 0xffffff : 0xe6dccb); g.fillRoundedRect(40, y - 52, W - 80, 104, 18); g.lineStyle(4, 0x000000); g.strokeRoundedRect(40, y - 52, W - 80, 104, 18);
    m.add(g);
    const im = scene.add.image(x, y + 46, id).setOrigin(0.5, 1).setDepth(D + 1);
    im.setScale(Math.min(96 / im.height, 90 / im.width));
    if (!c) im.setTintFill(0x000000);
    m.add(im);
    m.add(txt(scene, 190, y - 22, c ? CHARACTERS[id].name : '???', 30, 0x1d2a44).setOrigin(0, 0.5).setDepth(D + 1));
    if (c && c.perfect) RECIPES[id].forEach((ing, k) => m.add(scene.add.image(205 + k * 50, y + 22, 'ing_' + ing).setScale(0.6).setDepth(D + 1)));
    else if (c) m.add(txt(scene, 190, y + 20, 'Công thức: chưa hoàn hảo', 20, 0x777777).setOrigin(0, 0.5).setDepth(D + 1));
    const hit = scene.add.zone(W / 2, y, W - 80, 104).setDepth(D + 2).setInteractive({ useHandCursor: true });
    hit.on('pointerup', () => { sfx.pop(); if (c) openInfo(scene, id); else scene.tweens.add({ targets: im, x: x + 8, duration: 50, yoyo: true, repeat: 3, onComplete: () => im.setX(x) }); });
    m.add(hit);
  });
}

export function openInfo(scene, id) {
  const t = THEMES[id];
  const m = modal(scene, { depth: 400, panelW: 460, panelH: 600, fill: 0xffffff });
  m.add(scene.add.circle(W / 2, 320, 115, id === 'tho' ? 0xbdbdbd : t.beam, id === 'tho' ? 1 : 0.45));
  const im = scene.add.image(W / 2, 435, id).setOrigin(0.5, 1); im.setScale(220 / im.height); m.add(im);
  const nameCol = id === 'vy' ? 0x7a4fb0 : id === 'utu' ? 0x6fb6f0 : id === 'tho' ? 0x111111 : t.btn === t.bg ? 0x111111 : (id === 'dat' ? 0xa02840 : t.btn);
  m.add(txt(scene, W / 2, 480, CHARACTERS[id].name, 48, nameCol, { stroke: '#ffffff', strokeThickness: 6 }));
  const para = txt(scene, W / 2, 520, CHAR_INFO[id], 27, 0x1d2a44, { wordWrap: { width: 400, useAdvancedWrap: true }, lineSpacing: 8, fontStyle: '700' }).setOrigin(0.5, 0);
  m.add(para);
}
