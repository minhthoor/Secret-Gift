import { W, H, GROUPS, RECIPES, CHAR_IDS, CHARACTERS, THEMES, PET, CHAR_INFO } from './data.js';
import { save } from './save.js';
import { sfx, playMusic } from './audio.js';
import { txt, button, iconButton, confetti, lights } from './ui.js';
import { flask, roundFlask, potShape, makeBurst, heartTunnel } from './labart.js';
import { star } from './art.js';
import { modal, gearButton } from './menus.js';

const POT = { x: 236, y: 620 };   // tâm miệng nồi
const BENCH_Y = 788;               // mặt sàn
const SLOT_Y = 878;
const BOX = { x: 473, y: 700 };    // hộp bột tuyết (nút xác nhận)
const SHELF_Y = [176, 256, 334, 411, 500]; // mặt trên từng tấm kệ
// tâm đồ chứa và tâm nguyên liệu so với mặt kệ, theo từng loại đồ chứa
const CONT_DY = { tray: -34, jar: -34, glass: -34, box: -34, flask: -34 };
const ING_DY = { tray: -54, jar: -28, glass: -32, box: -26, flask: -26 };
const SPREAD = 46;                 // khoảng cách nguyên liệu nổi trên bọt
const PASTEL = [0xf6a6c1, 0xf5e27a, 0x8fb8e8, 0xc9a8e0];
const ING_COLORS = {
  bac: 0xd9dde3, vang: 0xf4c430, caphe: 0x8b5a2b, chanh: 0x9ccc4a, da: 0xbfe8ff, matcha: 0x8cbf4a, goi: 0xd8d0ff, dau: 0xe8364f,
  raumeo: 0xff9eb5, longvu: 0x8fd3ff, chuonchuon: 0x8fd3ff, vayca: 0x5bb8c9, taycam: 0x6a6af0, choi: 0xf2c14e,
  ansang: 0xf3e3b5, bap: 0xfff6d6, nang: 0xffd84a, mua: 0x5ab4ff, hoanghon: 0xff7b54, sao: 0xfff27a, tuyet: 0xe8f6ff,
};

// Tính kết quả: nhân vật điểm cao nhất duy nhất, hòa thì ra NPC.
export function scoreRecipe(sel) {
  const scores = CHAR_IDS.map(id => ({ id, s: RECIPES[id].filter((v, i) => sel[i] === v).length }));
  const max = Math.max(...scores.map(x => x.s));
  const top = scores.filter(x => x.s === max);
  if (top.length > 1) return { id: 'npc', perfect: false };
  return { id: top[0].id, perfect: max === 5 };
}

export class LabScene extends Phaser.Scene {
  constructor() { super('Lab'); }
  init(data) { this.fillOnStart = data && data.fill; }

  create() {
    playMusic('calm');
    this.selected = [null, null, null, null, null];
    this.floaters = [null, null, null, null, null];
    this.busy = false;
    this.heartScroll = false;
    this.input.dragDistanceThreshold = 10;
    this.drawRoom();
    this.drawShelves();
    this.drawPot();
    this.drawBox();
    this.drawSlots();

    iconButton(this, 44, 44, g => {
      g.fillStyle(0xff5fa2); g.fillRect(-14, -16, 28, 32); g.lineStyle(3, 0x000000); g.strokeRect(-14, -16, 28, 32);
      g.lineBetween(-8, -16, -8, 16); g.fillStyle(0xffd84a); g.fillCircle(4, -2, 5);
    }, () => this.openCollection()).setDepth(50);
    gearButton(this, W - 44, 44);
    if (this.fillOnStart) this.time.delayedCall(200, () => this.cheatFill(this.fillOnStart));
  }

  // Phòng lab theo mẫu của Thổ: nền xanh nhạt, vệt sáng chéo, đồ thí nghiệm nét đen.
  drawRoom() {
    this.cameras.main.setBackgroundColor('#8ec5dd');
    const g = this.add.graphics();
    // vệt sáng chéo từ trên xuống
    g.fillStyle(0xa9d6ea);
    g.beginPath(); g.moveTo(300, 0); g.lineTo(430, 0); g.lineTo(90, BENCH_Y); g.lineTo(-60, BENCH_Y); g.closePath(); g.fillPath();
    g.fillStyle(0xb8deef, 0.7);
    g.beginPath(); g.moveTo(470, 0); g.lineTo(540, 0); g.lineTo(540, 140); g.lineTo(250, BENCH_Y); g.lineTo(170, BENCH_Y); g.closePath(); g.fillPath();
    // nét đồ vật mờ phía sau (khung cửa, dây điện cuộn)
    g.lineStyle(3, 0xd4ecf8, 0.9);
    g.strokeRect(140, -10, 52, 56); g.lineBetween(150, 20, 182, 20);
    g.lineStyle(3, 0x5a7fc0, 0.8);
    g.lineBetween(462, 0, 462, 70); g.lineBetween(505, 0, 505, 60);
    for (let i = 0; i < 4; i++) { g.strokeCircle(470 + i * 16, 128 + (i % 2) * 8, 10); }
    g.beginPath(); g.moveTo(462, 70); g.lineTo(462, 128); g.moveTo(505, 60); g.lineTo(530, 150); g.strokePath();
    // sàn gạch
    g.fillStyle(0x86bcd6); g.fillRect(0, BENCH_Y, W, H - BENCH_Y);
    g.lineStyle(2, 0x2d4f8f);
    for (let i = -4; i <= 8; i++) g.lineBetween(W / 2 + i * 70, BENCH_Y, W / 2 + i * 150, H);
    g.lineBetween(0, BENCH_Y + 40, W, BENCH_Y + 40); g.lineBetween(0, BENCH_Y + 110, W, BENCH_Y + 110);
    g.lineStyle(5, 0x000000); g.lineBetween(0, BENCH_Y, W, BENCH_Y);
    // giá kẹp bên trái, giữ quai nồi
    g.lineStyle(5, 0x000000); g.lineBetween(19, 662, 19, BENCH_Y + 30); g.fillStyle(0x000000); g.fillCircle(19, 660, 6);
    g.lineBetween(19, 704, 50, 704);
    g.fillStyle(0x000000); g.fillRect(40, 688, 26, 32); g.fillStyle(0xc6d3e4); g.fillRect(45, 694, 14, 10);
    // kệ nhỏ bên phải có bình thí nghiệm
    g.fillStyle(0xcde9f7); g.fillRect(397, 571, 135, 11); g.lineStyle(4, 0x000000); g.strokeRect(397, 571, 135, 11);
    g.fillStyle(0x000000); g.fillTriangle(418, 582, 432, 582, 425, 600); g.fillTriangle(500, 582, 514, 582, 507, 600);
    g.fillStyle(0xd9eef9); g.fillTriangle(418, 569, 448, 569, 433, 530);
    flask(g, 433, 569, 0.36, 4); roundFlask(g, 482, 569, 0.38, 4);
    g.lineStyle(4, 0x000000); g.strokeRect(514, 520, 12, 49);
    lights(this, 62, 1, { cols: PASTEL, wire: 0x000000, step: 49, bulbW: 17, bulbH: 26 });
  }

  drawShelves() {
    GROUPS.forEach((grp, gi) => {
      const y = SHELF_Y[gi];
      const sg = this.add.graphics();
      sg.fillStyle(0xcde9f7); sg.fillRect(17, y, W - 34, 13);
      sg.lineStyle(4, 0x000000); sg.strokeRect(17, y, W - 34, 13);
      sg.fillStyle(0x000000); sg.fillTriangle(34, y + 13, 50, y + 13, 42, y + 44); sg.fillTriangle(W - 50, y + 13, W - 34, y + 13, W - 42, y + 44);
      const n = grp.items.length, c = grp.container;
      grp.items.forEach((it, j) => {
        const x = W / 2 + (j - (n - 1) / 2) * (n === 2 ? 111 : 100);
        // bình/hộp và nguyên liệu đi chung một khối: kéo cả khối vào nồi rồi đổ
        const sc = c === 'tray' ? 0.85 : 0.78;
        const unit = this.add.container(x, y + CONT_DY[c]);
        const contImg = this.add.image(0, 0, 'cont_' + c).setScale(0.95);
        const icon = this.add.image(0, ING_DY[c] - CONT_DY[c], 'ing_' + it.id).setScale(sc);
        unit.add([contImg, icon]);
        unit.setSize(80, 80).setInteractive({ useHandCursor: true, draggable: true });
        unit.home = { x, y: y + CONT_DY[c] };
        unit.icon = icon;
        this.tweens.add({ targets: icon, angle: { from: -3, to: 3 }, duration: 900 + Math.random() * 600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
        unit.on('dragstart', () => { if (unit.pouring) return; unit.dragged = true; unit.setDepth(50).setScale(1.15); sfx.pop(); });
        unit.on('drag', (p, dx, dy) => { if (!unit.pouring) unit.setPosition(dx, dy); });
        unit.on('dragend', () => {
          if (unit.pouring) return;
          const inPot = Math.abs(unit.x - POT.x) < 190 && unit.y > POT.y - 260 && unit.y < POT.y + 120;
          if (inPot && !this.busy) this.pour(gi, it, unit);
          else this.tweens.add({ targets: unit, x: unit.home.x, y: unit.home.y, scale: 1, duration: 200, onComplete: () => unit.setDepth(0) });
        });
        unit.on('pointerup', () => {
          if (unit.dragged) { unit.dragged = false; return; }
          if (!this.busy && !unit.pouring) this.pour(gi, it, unit);
        });
      });
    });
  }

  drawPot() {
    const c = this.add.container(POT.x, POT.y).setDepth(5);
    const g = this.add.graphics();
    potShape(g, 0, 0, 300, BENCH_Y - POT.y);
    // bọt trắng trong nồi kiểu phim
    const foam = this.add.graphics();
    foam.fillStyle(0xffffff);
    const puffs = [[-120, -2, 26], [-92, -18, 30], [-56, -34, 34], [-14, -44, 36], [30, -40, 34], [70, -28, 30], [104, -14, 28], [128, -2, 22], [-60, 0, 34], [0, -6, 40], [60, 0, 34]];
    foam.lineStyle(10, 0x000000); puffs.forEach(([x, y, r]) => foam.strokeCircle(x, y, r));
    foam.fillStyle(0xffffff); puffs.forEach(([x, y, r]) => foam.fillCircle(x, y, r));
    foam.fillRect(-140, -4, 280, 22);
    foam.lineStyle(4, 0x000000);
    [[-40, -6, 22], [40, -8, 22]].forEach(([x, y, r]) => { foam.beginPath(); foam.arc(x, y, r, Math.PI * 1.1, Math.PI * 1.9); foam.strokePath(); });
    c.add([g, foam]);
    this.pot = c;
    this.potGlow = this.add.circle(POT.x, POT.y - 10, 30, 0xffffff, 1).setAlpha(0).setDepth(7);
    this.bubbles = this.add.particles(0, 0, 'dot', {
      x: { min: POT.x - 110, max: POT.x + 110 }, y: POT.y - 40, lifespan: 900, speedY: { min: -70, max: -25 },
      scale: { start: 0.7, end: 0 }, frequency: 220, alpha: { start: 1, end: 0 },
    }).setDepth(6);
    this.sparkles = this.add.particles(POT.x, POT.y - 50, 'spark', {
      x: { min: -110, max: 110 }, y: { min: -10, max: 10 }, lifespan: 700, scale: { start: 0.8, end: 0 }, frequency: 500, alpha: 0.9,
    }).setDepth(6);
  }

  // Hộp "bột tuyết" xanh có hoa tuyết: nút xác nhận, rót vào nồi như cảnh rót đường trong phim.
  drawBox() {
    const c = this.add.container(BOX.x, BOX.y).setDepth(8);
    const g = this.add.graphics();
    // xám khi chưa đủ nguyên liệu, xanh đậm khi đủ
    this.paintBox = (ready) => {
      g.clear();
      g.fillStyle(ready ? 0x2a62b8 : 0x7b7794); g.fillRect(-46, -58, 92, 134); g.lineStyle(5, 0x000000); g.strokeRect(-46, -58, 92, 134);
      g.fillStyle(ready ? 0x4f8fd8 : 0x9b98b0); g.beginPath(); g.moveTo(-46, -58); g.lineTo(-38, -78); g.lineTo(38, -78); g.lineTo(46, -58); g.closePath(); g.fillPath(); g.strokePath();
      g.lineStyle(3, 0xffffff);
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; g.lineBetween(-Math.cos(a) * 30, 6 - Math.sin(a) * 30, Math.cos(a) * 30, 6 + Math.sin(a) * 30); }
      star(g, -26, -30, 11, 5, 0xffd84a, 4, 3); star(g, 28, 50, 12, 5, 0xffd84a, 4, 3);
      g.lineStyle(2, 0xffffff); g.lineBetween(-30, 44, -30, 58); g.lineBetween(-37, 51, -23, 51);
    };
    this.paintBox(false);
    c.add([g]);
    c.setSize(100, 170).setInteractive({ useHandCursor: true });
    c.on('pointerup', () => this.confirm());
    this.box = c; this.boxSparkle = null; this.boxTween = null;
    this.updateBox();
  }

  drawSlots() {
    const g = this.add.graphics().setDepth(9);
    g.fillStyle(0xeb9ab5); g.fillRoundedRect(10, 811, W - 20, 136, 16);
    g.lineStyle(5, 0x000000); g.strokeRoundedRect(10, 811, W - 20, 136, 16);
    this.slots = GROUPS.map((grp, i) => {
      const x = W / 2 + (i - 2) * 101;
      const box = this.add.graphics().setDepth(9);
      box.fillStyle(0xffffff); box.fillRoundedRect(x - 46, SLOT_Y - 48, 92, 96, 14);
      box.lineStyle(4, 0x000000); box.strokeRoundedRect(x - 46, SLOT_Y - 48, 92, 96, 14);
      const ghost = this.add.image(x, SLOT_Y, 'cont_' + grp.container).setScale(0.8).setTintFill(0x9d9bbb).setAlpha(0.9).setDepth(9);
      const icon = this.add.image(x, SLOT_Y, 'ing_' + grp.items[0].id).setVisible(false).setDepth(9);
      const hit = this.add.zone(x, SLOT_Y, 92, 96).setInteractive({ useHandCursor: true }).setDepth(9);
      hit.on('pointerup', () => { if (!this.busy && this.selected[i]) this.removeIng(i); });
      return { x, ghost, icon };
    });
  }

  // Bình/hộp bay tới trên nồi, nghiêng đổ nguyên liệu xuống như cảnh trong phim, rồi về lại kệ.
  pour(gi, item, unit) {
    unit.pouring = true; unit.dragged = false;
    unit.setDepth(50);
    const tilt = -125;                               // nghiêng sang trái, miệng chúc xuống nồi
    const px = POT.x + 70 + (gi - 2) * 18, py = POT.y - 175;
    if (gi === 0) return this.dropCoins(gi, item, unit, px, py);
    this.tweens.add({ targets: unit, x: px, y: py, scale: 1.15, duration: 260, ease: 'Sine.out', onComplete: () => {
      sfx.whoosh && sfx.whoosh();
      this.tweens.add({ targets: unit, angle: tilt, duration: 220, ease: 'Back.out', onComplete: () => {
        // miệng bình/hộp: đỉnh hình bình (cách tâm 32px ở scale 1), xoay theo góc nghiêng, bám theo khi bình lắc
        const mouth = () => { const r = Phaser.Math.DegToRad(unit.angle), m = 32 * unit.scale; return [unit.x + m * Math.sin(r), unit.y - m * Math.cos(r)]; };
        const [mx, my] = mouth();
        const col = ING_COLORS[item.id] || 0xffffff;
        const bits = this.add.particles(mx, my, 'ing_' + item.id, {
          speedX: { min: -40, max: 10 }, speedY: { min: 30, max: 90 }, gravityY: 700, lifespan: 520,
          scale: { min: 0.22, max: 0.4 }, rotate: { min: 0, max: 360 }, frequency: 45,
        }).setDepth(4);
        const dust = this.add.particles(mx, my, 'dot', {
          speedX: { min: -30, max: 10 }, speedY: { min: 40, max: 110 }, gravityY: 700, lifespan: 480,
          scale: { start: 0.6, end: 0.25 }, tint: col, frequency: 18,
        }).setDepth(4);
        const follow = () => { const [x, y] = mouth(); bits.setPosition(x, y); dust.setPosition(x, y); };
        this.events.on('update', follow);
        const unfollow = () => this.events.off('update', follow);
        this.events.once('shutdown', unfollow);
        this.time.delayedCall(640, () => { unfollow(); this.events.off('shutdown', unfollow); });
        this.tweens.add({ targets: unit, angle: tilt - 12, duration: 120, yoyo: true, repeat: 2 });
        this.time.delayedCall(620, () => {
          bits.stop(); dust.stop();
          this.time.delayedCall(700, () => { bits.destroy(); dust.destroy(); });
          sfx.plop();
          const sp = this.add.particles(POT.x + (gi - 2) * 30, POT.y - 30, 'dot', { speed: { min: 80, max: 220 }, angle: { min: 200, max: 340 }, gravityY: 500, lifespan: 600, scale: { start: 0.8, end: 0.1 }, tint: col, emitting: false }).setDepth(61);
          sp.explode(16); this.time.delayedCall(800, () => sp.destroy());
          this.setIng(gi, item.id);
          this.tweens.add({ targets: this.pot, scaleX: 1.04, scaleY: 0.96, duration: 90, yoyo: true });
          this.tweens.add({ targets: unit, x: unit.home.x, y: unit.home.y, angle: 0, scale: 1, duration: 320, ease: 'Sine.inOut', onComplete: () => { unit.setDepth(0); unit.pouring = false; } });
        });
      } });
    } });
  }

  // Vàng/bạc là đồng xu: bệ bay tới, nghiêng nhẹ, từng đồng trượt ra, lật tròn và rơi "keng" vào nồi.
  dropCoins(gi, item, unit, px, py) {
    this.tweens.add({ targets: unit, x: px, y: py - 10, scale: 1.15, duration: 260, ease: 'Sine.out', onComplete: () => {
      sfx.whoosh && sfx.whoosh();
      this.tweens.add({ targets: unit, angle: -28, duration: 200, ease: 'Back.out', onComplete: () => {
        const N = 4;
        for (let k = 0; k < N; k++) this.time.delayedCall(k * 150, () => {
          // đồng xu trượt ra từ mặt bệ (vị trí icon trên bệ, xoay theo góc nghiêng)
          const r = Phaser.Math.DegToRad(unit.angle), m = 20 * unit.scale;
          const c = this.add.image(unit.x + m * Math.sin(r), unit.y - m * Math.cos(r), 'ing_' + item.id).setScale(0.6).setDepth(4);
          const tx = POT.x + Phaser.Math.Between(-70, 70), ty = POT.y - 30;
          // lật đồng xu khi rơi
          this.tweens.add({ targets: c, scaleX: { from: 0.6, to: 0.08 }, duration: 110, yoyo: true, repeat: 3 });
          this.tweens.add({ targets: c, x: tx, duration: 520, ease: 'Linear' });
          this.tweens.add({ targets: c, y: unit.y - 70, duration: 180, ease: 'Sine.out', onComplete: () => {
            this.tweens.add({ targets: c, y: ty, duration: 340, ease: 'Quad.in', onComplete: () => {
              sfx.clink();
              const sp = this.add.particles(tx, ty, 'spark', { speed: { min: 60, max: 160 }, angle: { min: 210, max: 330 }, lifespan: 380, scale: { start: 0.5, end: 0 }, emitting: false }).setDepth(61);
              sp.explode(5); this.time.delayedCall(500, () => sp.destroy());
              c.destroy();
              if (k === N - 1) {
                this.setIng(gi, item.id);
                this.tweens.add({ targets: this.pot, scaleX: 1.03, scaleY: 0.97, duration: 80, yoyo: true });
                this.tweens.add({ targets: unit, x: unit.home.x, y: unit.home.y, angle: 0, scale: 1, duration: 320, ease: 'Sine.inOut', onComplete: () => { unit.setDepth(0); unit.pouring = false; } });
              }
            } });
          } });
        });
      } });
    } });
  }

  // Chỗ nổi trên bọt: mỗi nguyên liệu 3 bản (1 to, 2 nhỏ) rải lẫn nhau khắp mặt nồi.
  floatSpots() {
    if (this.spots) return this.spots;
    const pts = [];
    for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) {
      const x = -112 + k * 56 + (r % 2 ? 28 : 0) - 14 + Phaser.Math.Between(-8, 8);
      const y = [-34, -16, 2][r] + Math.abs(x) * (r === 0 ? 0.12 : 0.05) + Phaser.Math.Between(-5, 5);
      pts.push({ x: Phaser.Math.Clamp(x, -120, 120), y });
    }
    this.spots = Phaser.Utils.Array.Shuffle(pts);
    return this.spots;
  }

  setIng(gi, id) {
    this.selected[gi] = id;
    // nguyên liệu nổi trên bọt, to và trộn lẫn như cảnh trong phim
    (this.floaters[gi] || []).forEach(f => f.destroy());
    const spots = this.floatSpots();
    this.floaters[gi] = [0, 1, 2].map(k => {
      const sp = spots[gi * 3 + k];
      const f = this.add.image(POT.x + sp.x, POT.y + sp.y, 'ing_' + id).setDepth(6).setAngle(Phaser.Math.Between(-30, 30));
      const target = k === 0 ? 0.95 : 0.55;
      f.setScale(0.2);
      this.tweens.add({ targets: f, scale: target, duration: 300, delay: k * 80, ease: 'Back.out' });
      if (gi === 0) {   // đồng xu: nằm yên trên bọt, thỉnh thoảng lóe sáng xoay một vòng
        f.setAngle(Phaser.Math.Between(-12, 12));
        this.time.delayedCall(400, () => this.tweens.add({ targets: f, scaleX: { from: target, to: target * 0.1 }, duration: 160, yoyo: true, repeat: -1, repeatDelay: 2400 + k * 700 }));
      } else
      this.tweens.add({ targets: f, y: f.y - 6, angle: f.angle + Phaser.Math.Between(-14, 14), duration: 700 + Math.random() * 500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      return f;
    });
    // bản to nằm trên cùng
    this.floaters[gi][0].setDepth(6.5);
    this.updateSlot(gi); this.updateBox();
  }

  removeIng(i) {
    this.selected[i] = null; sfx.pop();
    (this.floaters[i] || []).forEach(f => f.destroy()); this.floaters[i] = null;
    this.updateSlot(i); this.updateBox();
  }

  cheatFill(id) {
    RECIPES[id].forEach((ing, gi) => this.setIng(gi, ing));
    sfx.chime();
  }

  updateSlot(i) {
    const s = this.slots[i], id = this.selected[i];
    s.ghost.setVisible(!id);
    s.icon.setVisible(!!id);
    if (id) { s.icon.setTexture('ing_' + id).setScale(0.4); this.tweens.add({ targets: s.icon, scale: 1, duration: 260, ease: 'Back.out' }); }
  }

  updateBox() {
    const ready = this.selected.every(Boolean);
    this.paintBox(ready);
    // đủ nguyên liệu: hộp lắc nhẹ và tỏa hạt lấp lánh
    if (!this.boxSparkle) this.boxSparkle = this.add.particles(BOX.x, BOX.y, 'spark', {
      x: { min: -70, max: 70 }, y: { min: -100, max: 90 }, lifespan: 900, scale: { start: 0.9, end: 0 }, alpha: { start: 1, end: 0 },
      speedY: { min: -40, max: -10 }, frequency: 90, emitting: false }).setDepth(9);
    if (ready && !this.boxTween) { this.boxTween = this.tweens.add({ targets: this.box, scale: 1.1, angle: 6, duration: 420, yoyo: true, repeat: -1 }); this.boxSparkle.start(); }
    if (!ready && this.boxTween) { this.boxTween.stop(); this.boxTween = null; this.box.setScale(1).setAngle(0); this.boxSparkle.stop(); }
  }

  confirm() {
    if (this.busy) return;
    if (!this.selected.every(Boolean)) { sfx.no(); this.tweens.add({ targets: this.box, x: BOX.x + 12, duration: 50, yoyo: true, repeat: 3 }); this.flashEmptySlots(); return; }
    this.busy = true;
    if (this.boxTween) { this.boxTween.stop(); this.boxTween = null; }
    if (this.boxSparkle) this.boxSparkle.stop();
    const result = scoreRecipe(this.selected);
    // nghiêng hộp, rót bột tuyết vào nồi
    this.tweens.add({ targets: this.box, x: POT.x + 120, y: POT.y - 150, angle: -125, scale: 1, duration: 450, ease: 'Sine.inOut', onComplete: () => {
      // miệng hộp sau khi nghiêng (nắp cách tâm ~72px)
      const br = Phaser.Math.DegToRad(this.box.angle), bmx = this.box.x + 72 * Math.sin(br), bmy = this.box.y - 72 * Math.cos(br);
      const stream = this.add.particles(bmx, bmy, 'dot', { speedX: { min: -90, max: -50 }, speedY: { min: 120, max: 220 }, lifespan: 650, scale: { start: 0.6, end: 0.3 }, frequency: 12 }).setDepth(70);
      const glit = this.add.particles(bmx, bmy, 'spark', { speedX: { min: -120, max: -30 }, speedY: { min: 80, max: 200 }, lifespan: 700, scale: { start: 0.7, end: 0 }, frequency: 60 }).setDepth(70);
      sfx.chime();
      this.time.delayedCall(800, () => { stream.stop(); glit.stop(); this.tweens.add({ targets: this.box, alpha: 0, duration: 200 }); this.reveal(result); });
    } });
  }

  flashEmptySlots() {
    this.slots.forEach((s, i) => { if (!this.selected[i]) this.tweens.add({ targets: s.ghost, alpha: 0.8, duration: 150, yoyo: true, repeat: 2 }); });
  }

  // ----------------- Animation ra đời, theo cảnh trong phim -----------------
  reveal(result) {
    const isNpc = result.id === 'npc';
    const theme = isNpc ? THEMES.lab : THEMES[result.id];
    const D = 200;
    const steps = [];
    const at = (t, f) => steps.push(this.time.delayedCall(t, f));
    let finished = false;
    makeBurst(this);

    // 1. nồi sôi, rung, phát sáng
    this.bubbles.setFrequency(25); this.sparkles.setFrequency(60);
    const shake = this.tweens.add({ targets: this.pot, x: POT.x + 6, duration: 40, yoyo: true, repeat: -1 });
    this.tweens.add({ targets: this.potGlow, radius: 260, alpha: 0.95, duration: 1500, ease: 'Quad.in' });
    for (let i = 0; i < 5; i++) at(i * 300, () => sfx.bubble());

    const flash = this.add.rectangle(W / 2, H / 2, W, H, 0xffffff, 1).setAlpha(0).setDepth(D + 5);
    const black = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 1).setAlpha(0).setDepth(D + 3);

    // cảnh kết quả: nền trái tim chuyển động, bàn lab nét đen, nồi, nhân vật đứng trên nồi trong hào quang
    const layer = this.add.container(0, 0).setDepth(D).setVisible(false);
    this.heartBg = heartTunnel(this, W / 2, 470, theme.rings);
    const key = isNpc ? 'npc_img' : result.id;
    const HERO_Y = 740;
    const hero = this.add.image(W / 2, HERO_Y, key).setOrigin(0.5, 1);
    hero.setScale(Math.min(440 / hero.height, 460 / hero.width));
    const heroScale = hero.scale;
    layer.add([this.heartBg, hero]);

    // 2. BÙM
    at(1500, () => { shake.stop(); sfx.boom(); flash.setAlpha(1); this.cameras.main.shake(300, 0.02);
      this.tweens.add({ targets: black, alpha: 1, duration: 400, delay: 100 }); this.tweens.add({ targets: flash, alpha: 0, duration: 400, delay: 150 }); });

    // 3. trong bóng tối: hào quang và bóng đen nhân vật đứng trên nồi, khói tan
    at(2000, () => {
      // nền tim mờ trong bóng tối, nhân vật còn là bóng đen
      layer.setVisible(true); this.heartScroll = true;
      hero.setTintFill(0x000000).setAlpha(0);
      this.tweens.add({ targets: hero, alpha: 1, duration: 400 });
      this.tweens.add({ targets: black, alpha: 0.55, duration: 500 });
      for (let i = 0; i < 14; i++) {
        const s = this.add.image(W / 2 + Phaser.Math.Between(-200, 200), 620 + Phaser.Math.Between(-80, 80), 'smoke').setScale(Phaser.Math.FloatBetween(1, 2)).setAlpha(0.9).setDepth(D + 4);
        this.tweens.add({ targets: s, alpha: 0, x: s.x + Phaser.Math.Between(-80, 80), y: s.y - 60, scale: s.scale * 1.4, duration: 1500, delay: i * 40, onComplete: () => s.destroy() });
      }
    });

    // 4. bật sáng: nhân vật hiện màu, nền trái tim theo theme, tên lớn
    const finish = () => {
      if (finished) return; finished = true;
      steps.forEach(s => s.remove(false)); shake.stop();
      hero.clearTint().setAlpha(1);
      black.setAlpha(0);
      flash.setAlpha(1); this.tweens.add({ targets: flash, alpha: 0, duration: 350 });
      layer.setVisible(true);
      this.tweens.add({ targets: hero, y: HERO_Y - 14, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.heartScroll = true;
      sfx.levelup(); confetti(this, W / 2, 380, D + 6);
      const titleCol = isNpc || result.id === 'tho' || theme.btn === theme.bg ? 0xffffff : theme.btn;
      const title = txt(this, W / 2, 110, isNpc ? 'Người qua đường' : CHARACTERS[result.id].name, isNpc ? 56 : 92,
        titleCol, { stroke: '#000000', strokeThickness: 14 }).setDepth(D + 6).setScale(0.2);
      this.tweens.add({ targets: title, scale: 1, duration: 500, ease: 'Back.out' });

      if (isNpc) {
        txt(this, W / 2, 190, 'Ơ... chẳng ai nhận ra người này.\nCông thức chưa đúng của ai cả!', 26, 0xffffff, { stroke: '#000000', strokeThickness: 7 }).setDepth(D + 6);
        button(this, W / 2, 870, 'Thử lại', () => this.scene.restart(), { w: 260, h: 70, size: 32 }).setDepth(D + 6);
        return;
      }
      if (result.perfect) {
        const p = txt(this, W / 2, 190, 'Công thức hoàn hảo!', 34, 0xffd84a, { stroke: '#000000', strokeThickness: 8 }).setDepth(D + 6);
        this.tweens.add({ targets: p, scale: 1.1, duration: 400, yoyo: true, repeat: -1 });
      }
      const col = save.data.collection[result.id] || {};
      save.data.collection[result.id] = { made: true, perfect: col.perfect || result.perfect };
      save.write();
      button(this, W / 2, 835, 'Nhận nuôi', () => this.adopt(result.id), { w: 280, h: 76, size: 34, fill: theme.btn, color: theme.btnText }).setDepth(D + 6);
      button(this, W / 2, 918, 'Thử lại', () => this.scene.restart(), { w: 200, h: 54, size: 26, fill: 0xffffff, color: 0x000000 }).setDepth(D + 6);
    };
    at(3600, finish);
    at(1700, () => this.input.once('pointerdown', () => { if (!finished) finish(); }));
  }

  update(t, dt) {
    if (this.heartScroll && this.heartBg) this.heartBg.tick(dt);
  }

  adopt(id) {
    save.data.pet = { id, stats: { hunger: PET.start, clean: PET.start, fun: PET.start, brain: PET.start }, growth: 0, stage: 0 };
    save.write();
    this.cameras.main.fadeOut(300, 255, 255, 255);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Pet'));
  }

  // ----------------- Sổ sưu tập -----------------
  openCollection() {
    if (this.busy) return;
    const m = modal(this, { panelW: 500, panelH: 780, panelY: H / 2 - 10, fill: 0xfff6e0 });
    const D = 303;
    m.add(txt(this, W / 2, 130, 'Sổ sưu tập', 44, 0xff5fa2, { stroke: '#000000', strokeThickness: 8 }));
    const found = CHAR_IDS.filter(id => save.data.collection[id]).length;
    m.add(txt(this, W / 2, 178, found + ' / 5 · chạm vào nhân vật để xem', 22, 0x1d2a44));
    CHAR_IDS.forEach((id, i) => {
      const y = 262 + i * 118, x = 120;
      const c = save.data.collection[id];
      const g = this.add.graphics().setDepth(D);
      g.fillStyle(c ? 0xffffff : 0xe6dccb); g.fillRoundedRect(40, y - 52, W - 80, 104, 18); g.lineStyle(4, 0x000000); g.strokeRoundedRect(40, y - 52, W - 80, 104, 18);
      m.add(g);
      const im = this.add.image(x, y + 46, id).setOrigin(0.5, 1).setDepth(D + 1);
      im.setScale(Math.min(96 / im.height, 90 / im.width));
      if (!c) im.setTintFill(0x000000);
      m.add(im);
      m.add(txt(this, 190, y - 22, c ? CHARACTERS[id].name : '???', 30, 0x1d2a44).setOrigin(0, 0.5).setDepth(D + 1));
      if (c && c.perfect) RECIPES[id].forEach((ing, k) => m.add(this.add.image(205 + k * 50, y + 22, 'ing_' + ing).setScale(0.6).setDepth(D + 1)));
      else if (c) m.add(txt(this, 190, y + 20, 'Công thức: chưa hoàn hảo', 20, 0x777777).setOrigin(0, 0.5).setDepth(D + 1));
      const hit = this.add.zone(W / 2, y, W - 80, 104).setDepth(D + 2).setInteractive({ useHandCursor: true });
      hit.on('pointerup', () => { sfx.pop(); if (c) this.openInfo(id); else this.tweens.add({ targets: im, x: x + 8, duration: 50, yoyo: true, repeat: 3, onComplete: () => im.setX(x) }); });
      m.add(hit);
    });
  }

  openInfo(id) {
    const t = THEMES[id];
    const m = modal(this, { depth: 400, panelW: 460, panelH: 600, fill: 0xffffff });
    m.add(this.add.circle(W / 2, 320, 115, id === 'tho' ? 0xbdbdbd : t.beam, id === 'tho' ? 1 : 0.45));
    const im = this.add.image(W / 2, 435, id).setOrigin(0.5, 1); im.setScale(220 / im.height); m.add(im);
    const nameCol = id === 'vy' ? 0x7a4fb0 : id === 'utu' ? 0x6fb6f0 : id === 'tho' ? 0x111111 : t.btn === t.bg ? 0x111111 : (id === 'dat' ? 0xa02840 : t.btn);
    m.add(txt(this, W / 2, 480, CHARACTERS[id].name, 48, nameCol, { stroke: '#ffffff', strokeThickness: 6 }));
    const para = txt(this, W / 2, 520, CHAR_INFO[id], 27, 0x1d2a44, { wordWrap: { width: 400, useAdvancedWrap: true }, lineSpacing: 8, fontStyle: '700' }).setOrigin(0.5, 0);
    m.add(para);
  }
}
