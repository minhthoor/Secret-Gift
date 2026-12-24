import { W, H, CHARACTERS, THEMES, ROOMS, PET, FOODS, WORK_EVENTS } from './data.js';
import { save } from './save.js';
import { sfx, playMusic } from './audio.js';
import { txt, button, confetti, lights, hex, iconButton } from './ui.js';
import { openCollection, bookIcon } from './collection.js';
import { rrect, circ, star } from './art.js';
import { dev, gearButton } from './menus.js';

const STAGE_NAMES = ['Giai đoạn 1', 'Giai đoạn 2', 'Giai đoạn 3'];
const STAGE_H = [240, 250, 250];
const FEET_Y = 640;
const CX = 324;
const STATS = ['hunger', 'clean', 'fun', 'brain'];
const ACTIONS = ['Cho ăn', 'Tắm', 'Vui chơi', 'Làm việc'];
const WIN = { x: 300, y: 180, w: 210, h: 180 };
const PANEL_Y = 686;               // mép trên bảng nút
const BTN_COLS = [0xffd84a, 0x8ff0e0, 0xd9a8f0, 0x9ad0ff];
const D_DARK = 18, D_GLOW = 19;

export class PetScene extends Phaser.Scene {
  constructor() { super('Pet'); }

  create() {
    playMusic('pet');
    this.p = save.data.pet;
    if (!this.p) { this.scene.start('Lab'); return; }
    this.id = this.p.id; this.ch = CHARACTERS[this.id]; this.theme = THEMES[this.id]; this.room = ROOMS[this.id];
    this.mode = null; // null | feed | bath | work
    this.ending = false;
    this.eventOpen = false;
    this.saveTimer = 0;
    this.roomLight = save.data.roomLight !== false;
    this.treeLight = save.data.treeLight !== false;
    this.makeTextures();
    this.drawRoom();
    this.drawHero();
    this.drawHud();
    this.drawControls();
    this.fx = { dirt: [], flies: null, cloud: null, zzz: null };
    this.refreshStage(false);
    this.refreshBars();
    this.applyLights();
    this.cameras.main.fadeIn(300, 255, 255, 255);
  }

  makeTextures() {
    if (!this.textures.exists('softlight')) {
      const c = this.textures.createCanvas('softlight', 256, 256), x = c.getContext();
      const gr = x.createRadialGradient(128, 128, 0, 128, 128, 128);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = gr; x.fillRect(0, 0, 256, 256); c.refresh();
    }
    if (!this.textures.exists('soap')) {
      const g = this.make.graphics({ add: false });
      rrect(g, 4, 10, 84, 50, 18, 0xff9ec8, 5); g.fillStyle(0xffffff, 0.7); g.fillRoundedRect(16, 18, 40, 10, 5);
      g.fillStyle(0xffffff, 0.85); g.fillCircle(78, 12, 8); g.fillCircle(66, 6, 5);
      g.generateTexture('soap', 92, 66); g.clear();
      // vòi sen cầm tay
      g.fillStyle(0xb8c2cc); g.fillRoundedRect(44, 40, 18, 70, 8); g.lineStyle(5, 0x000000); g.strokeRoundedRect(44, 40, 18, 70, 8);
      g.fillStyle(0xd9e0e6); g.fillEllipse(53, 30, 90, 40); g.lineStyle(5, 0x000000); g.strokeEllipse(53, 30, 90, 40);
      g.fillStyle(0x4aa8e8); for (let i = -2; i <= 2; i++) g.fillCircle(53 + i * 14, 38, 3);
      g.generateTexture('shower', 106, 114);
      g.destroy();
    }
    if (!this.textures.exists('ic_ball')) {
      const g = this.make.graphics({ add: false });
      // bóng bãi biển
      const cols = [0xff4f4f, 0xffd84a, 0x4fd8f0, 0xffffff];
      for (let i = 0; i < 6; i++) { g.fillStyle(cols[i % 4]); g.slice(36, 36, 30, i * Math.PI / 3, (i + 1) * Math.PI / 3, false); g.fillPath(); }
      g.lineStyle(4, 0x000000); g.strokeCircle(36, 36, 30); g.fillStyle(0xffffff); g.fillCircle(36, 36, 7); g.strokeCircle(36, 36, 7);
      g.generateTexture('ic_ball', 72, 72); g.clear();
      // bọt tắm
      [[30, 34, 20], [56, 52, 11], [50, 20, 8]].forEach(([x, y, r]) => { g.fillStyle(0xbfe8ff); g.fillCircle(x, y, r); g.lineStyle(4, 0x000000); g.strokeCircle(x, y, r); g.fillStyle(0xffffff); g.fillCircle(x - r * 0.35, y - r * 0.35, r * 0.28); });
      g.generateTexture('ic_bath', 72, 72); g.clear();
      // lưng máy tính: máy quay về phía nhân vật nên chỉ thấy nắp sau
      rrect(g, 12, 4, 116, 74, 8, 0xc9ced6, 5); g.fillStyle(0xffffff, 0.9); g.fillCircle(63, 38, 7); g.fillCircle(77, 38, 7); g.fillTriangle(56, 41, 84, 41, 70, 56);
      g.fillStyle(0xffffff, 0.35); g.fillRect(20, 10, 8, 60);
      rrect(g, 2, 76, 136, 12, 4, 0x8e949e, 4);
      g.generateTexture('laptop_back', 140, 92); g.clear();
      // máy may (Vy may túi)
      rrect(g, 4, 98, 172, 20, 5, 0xb48be0, 5);                 // đế
      rrect(g, 118, 26, 34, 76, 8, 0xf4f0fa, 5);                // thân đứng
      rrect(g, 16, 14, 148, 34, 14, 0xf4f0fa, 5);               // tay ngang
      rrect(g, 14, 14, 40, 56, 10, 0xf4f0fa, 5);                // đầu máy
      g.fillStyle(0xb48be0); g.fillRect(60, 24, 54, 8);          // sọc tím
      circ(g, 166, 50, 15, 0x5b3a8c, 4); g.lineStyle(3, 0xffffff); g.lineBetween(158, 50, 174, 50);
      rrect(g, 84, 2, 16, 14, 3, 0xff6fa8, 3);                  // cuộn chỉ
      g.generateTexture('sewing', 184, 122); g.clear();
      g.fillStyle(0x777777); g.fillRect(2, 0, 4, 26); g.fillStyle(0x000000); g.fillRect(0, 24, 8, 4);
      g.generateTexture('needle', 8, 30); g.clear();
      rrect(g, 2, 2, 90, 22, 4, 0xff9ec8, 3); g.lineStyle(2, 0xffffff); for (let x = 10; x < 90; x += 12) g.lineBetween(x, 13, x + 6, 13);
      g.generateTexture('fabric', 94, 26);
      g.destroy();
    }
    if (this.textures.exists('laptop')) return;
    const g = this.make.graphics({ add: false });
    rrect(g, 10, 4, 100, 64, 6, 0x333344); g.fillStyle(0x9ad0ff); g.fillRect(18, 12, 84, 48);
    rrect(g, 0, 66, 120, 14, 4, 0x555566);
    g.generateTexture('laptop', 120, 84); g.clear();
    rrect(g, 6, 20, 64, 44, 10, 0x7a3fbf); g.lineStyle(4, 0x000000); g.beginPath(); g.arc(38, 22, 16, Math.PI, 0); g.strokePath();
    g.generateTexture('bag', 76, 70); g.clear();
    circ(g, 30, 30, 22, 0x66cc66); g.lineStyle(6, 0x000000); g.lineBetween(30, 6, 30, 54); g.lineStyle(4, 0x000000); g.lineBetween(22, 10, 22, 22); g.lineBetween(38, 10, 38, 22);
    g.generateTexture('ic_play', 60, 60); g.clear();
    g.fillStyle(0xffffff, 0.5); g.fillCircle(24, 24, 24); g.fillStyle(0xffffff, 0.6); g.fillCircle(24, 24, 14);
    g.generateTexture('glow', 48, 48);
    g.destroy();
  }

  // Phòng dùng ảnh nền của Thổ (assets/room_<id>.webp, đã đổi màu tường/rèm/thảm theo theme).
  // Chỉ vẽ thêm phần động: ánh đèn, tuyết ngoài cửa sổ, cần gạt công tắc.
  drawRoom() {
    this.add.image(0, 0, 'room_' + this.id).setOrigin(0, 0);
    this.add.ellipse(CX, FEET_Y, 150, 22, 0x000000, 0.15);
    const tx = 103;
    // bóng trên cây và bóng đèn dây, đúng vị trí trong ảnh nền
    const orn = [[80, 343, 0xff4f4f], [134, 367, 0xffd84a], [86, 405, 0x4fd8f0], [139, 441, 0xff6fb5], [56, 476, 0xff4f4f], [147, 495, 0xffd84a]];
    const str = [[30, 150, 0xffe14d], [85, 156, 0xff6fb5], [142, 148, 0x4fd8f0], [187, 134, 0x7ed957], [281, 137, 0xffe14d], [339, 148, 0xff6fb5], [400, 149, 0x4fd8f0], [457, 139, 0x7ed957], [513, 125, 0xffe14d]];
    const mk = ([x, y, c], r) => {
      const off = this.add.circle(x, y, r, 0x555555).setStrokeStyle(3, 0x000000).setDepth(D_GLOW).setVisible(false);
      off.glow = this.add.image(x, y, 'glow').setTint(c).setScale(r / 12).setDepth(D_GLOW).setBlendMode(Phaser.BlendModes.ADD);
      return off;
    };
    this.treeBulbs = orn.map(o => mk(o, 14));
    this.strBulbs = str.map(o => mk(o, 12));
    this.tweens.add({ targets: this.treeBulbs.map(b => b.glow), alpha: { from: 0.5, to: 1 }, duration: 600, yoyo: true, repeat: -1 });
    this.time.addEvent({ delay: 500, loop: true, callback: () => { if (this.treeLight) this.strBulbs.forEach(b => b.glow.setAlpha(Math.random() < 0.3 ? 0.3 : 1)); } });
    this.treeStar = this.add.image(100, 262, 'glow').setTint(0xffe14d).setScale(2.2).setDepth(D_GLOW).setBlendMode(Phaser.BlendModes.ADD);
    // ánh sáng dịu từ cây thông hắt ra phòng
    this.treeGlow = [[tx, 430, 0xff9a3c, 3.0], [tx - 20, 500, 0xff3f6f, 2.2], [tx + 40, 360, 0x3f8fff, 2.0]].map(([x, y, c, sc], i) => {
      const l = this.add.image(x, y, 'softlight').setTint(c).setScale(sc).setBlendMode(Phaser.BlendModes.ADD).setDepth(D_DARK + 0.5);
      l.pulse = this.tweens.add({ targets: l, scale: sc * 1.08, duration: 1400 + i * 500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      return l;
    });
    const treeHit = this.add.zone(tx, 440, 220, 380).setInteractive({ useHandCursor: true }).setDepth(D_GLOW);
    treeHit.on('pointerup', () => { if (this.mode) return; this.treeLight = !this.treeLight; sfx.bell(); this.applyLights(); });
    this.strLights = { setOn: on => this.strBulbs.forEach(b => { b.setVisible(!on); b.glow.setVisible(on); }) };

    // tuyết rơi trong 4 ô kính cửa sổ
    const mask = this.make.graphics({ add: false });
    [[317, 179, 95, 79], [422, 179, 76, 79], [317, 264, 95, 83], [422, 264, 76, 83]].forEach(([x, y, w, h]) => mask.fillRect(x, y, w, h));
    const snowWin = this.add.particles(0, 172, 'dot', {
      x: { min: 312, max: 500 }, lifespan: 3600, speedY: { min: 30, max: 60 }, speedX: { min: -10, max: 10 },
      scale: { min: 0.18, max: 0.4 }, frequency: 70,
    }).setDepth(D_GLOW);
    snowWin.setMask(mask.createGeometryMask());

    // công tắc đèn phòng (đè lên công tắc trong ảnh)
    const sw = this.add.container(505, 420).setDepth(D_GLOW);
    const plate = this.add.rectangle(0, -2, 22, 40, 0xfff3e0);
    this.lever = this.add.rectangle(0, -8, 13, 20, 0x333333).setStrokeStyle(2, 0x000000);
    sw.add([plate, this.lever]); sw.setSize(60, 80).setInteractive({ useHandCursor: true });
    sw.on('pointerup', () => { if (this.mode) return; this.roomLight = !this.roomLight; sfx.click(); this.applyLights(); });

    this.dark = this.add.rectangle(W / 2, H / 2, W, H, 0x0a0a24, 0.68).setDepth(D_DARK).setVisible(false);
  }

  applyLights() {
    this.dark.setVisible(!this.roomLight);
    this.lever.setY(this.roomLight ? -8 : 8);
    this.treeBulbs.forEach(b => { b.setVisible(!this.treeLight); b.glow.setVisible(this.treeLight); });
    this.treeGlow.forEach(l => l.setVisible(this.treeLight).setAlpha(this.roomLight ? 0.16 : 0.38));
    this.treeStar.setVisible(this.treeLight);
    this.strLights.setOn(this.treeLight);
    save.data.roomLight = this.roomLight; save.data.treeLight = this.treeLight; save.write();
  }

  drawHero() {
    this.hero = this.add.container(CX, FEET_Y);
    this.heroImg = this.add.image(0, 0, this.ch.stages[this.p.stage]).setOrigin(0.5, 1);
    this.hat = this.add.image(0, 0, 'beanie').setOrigin(0.5, 0.85);
    this.hero.add([this.heroImg, this.hat]);
    this.heroImg.setInteractive({ useHandCursor: true });
    this.heroImg.on('pointerdown', () => { if (!this.mode) this.poke(); });
    this.breath = this.tweens.add({ targets: this.heroImg, scaleY: { from: 1, to: 1.03 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }

  heroScale() { return STAGE_H[this.p.stage] / this.textures.get(this.ch.stages[this.p.stage]).getSourceImage().height; }

  refreshStage(animate) {
    const s = this.heroScale();
    this.breath.stop(); this.heroImg.setTexture(this.ch.stages[this.p.stage]).setScale(s);
    this.breath = this.tweens.add({ targets: this.heroImg, scaleY: { from: s, to: s * 1.03 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    const ih = this.heroImg.displayHeight, iw = this.heroImg.displayWidth;
    const hx = (this.ch.headX - 0.5) * iw, hy = -ih + this.ch.headY * ih;
    this.hat.setVisible(false); // ảnh mỗi giai đoạn đã có trang phục riêng, không cần nón vẽ thêm
    this.stageText && this.stageText.setText(STAGE_NAMES[this.p.stage]);
    if (animate) {
      sfx.levelup(); confetti(this, CX, FEET_Y - 200);
      const t = txt(this, W / 2, 420, 'Lớn lên rồi!', 48, 0xffffff, { stroke: '#000000', strokeThickness: 10 }).setDepth(80);
      this.tweens.add({ targets: t, y: 360, alpha: 0, duration: 1600, delay: 500, onComplete: () => t.destroy() });
      this.tweens.add({ targets: this.hero, scale: { from: 0.6, to: 1 }, duration: 600, ease: 'Back.out' });
    }
  }

  drawHud() {
    const R = this.room;
    const g = this.add.graphics().setDepth(20);
    g.fillStyle(R.hud); g.fillRoundedRect(10, 12, 456, 94, 26);
    g.lineStyle(5, 0x000000); g.strokeRoundedRect(10, 12, 456, 94, 26);
    const st = { stroke: '#000000', strokeThickness: 8 };
    txt(this, 34, 46, this.ch.name, 40, 0xffffff, st).setOrigin(0, 0.5).setDepth(21);
    this.stageText = txt(this, 446, 44, STAGE_NAMES[this.p.stage], 24, 0xffffff, { stroke: '#000000', strokeThickness: 6 }).setOrigin(1, 0.5).setDepth(21);
    this.add.rectangle(34, 82, 408, 18, 0x3a2a30).setOrigin(0, 0.5).setDepth(21).setStrokeStyle(4, 0x000000);
    this.growBar = this.add.rectangle(36, 82, 0, 12, 0xffd84a).setOrigin(0, 0.5).setDepth(21);
    gearButton(this, 502, 58, 0xffd84a);
    // Sổ sưu tập ngay dưới nút cài đặt
    iconButton(this, 502, 128, bookIcon, () => { sfx.pop(); openCollection(this); }, 0xffd84a).setDepth(21);
  }

  drawControls() {
    const R = this.room;
    const g = this.add.graphics().setDepth(20);
    g.fillStyle(R.panel); g.fillRoundedRect(10, PANEL_Y, W - 20, 264, 30);
    g.lineStyle(5, 0x000000); g.strokeRoundedRect(10, PANEL_Y, W - 20, 264, 30);
    const icons = [['food_gingerbread', 1.35], ['ic_bath', 1.1], ['ic_ball', 1.05], ['laptop', 0.62]];
    this.btns = []; this.bars = [];
    STATS.forEach((k, i) => {
      const x = 79 + i * 127.5, y = 776;
      const c = this.add.container(x, y).setDepth(21);
      const bg = this.add.graphics();
      bg.fillStyle(BTN_COLS[i]); bg.fillCircle(0, 0, 54); bg.lineStyle(5, 0x000000); bg.strokeCircle(0, 0, 54);
      const ic = this.add.image(0, 0, icons[i][0]).setScale(icons[i][1]);
      c.add([bg, ic]); c.setSize(110, 110).setInteractive({ useHandCursor: true });
      c.on('pointerdown', () => this.tweens.add({ targets: c, scale: 0.9, duration: 60, yoyo: true }));
      c.on('pointerup', () => { sfx.pop(); this.doAction(i); });
      this.btns.push(c);
      txt(this, x, 858, ACTIONS[i], 25, 0x1d1d1d).setDepth(21);
      this.add.rectangle(x, 902, 112, 24, 0xffffff).setStrokeStyle(4, 0x000000).setDepth(21);
      this.bars.push(this.add.rectangle(x - 54, 902, 108, 16, 0x5cd65c).setOrigin(0, 0.5).setDepth(21));
    });
  }

  refreshBars() {
    STATS.forEach((k, i) => {
      const v = this.p.stats[k];
      const b = this.bars[i];
      b.width = 108 * v / 100;
      b.setFillStyle(v >= 60 ? 0x5cd65c : v >= 30 ? 0xffc93c : 0xff4f4f);
      const btn = this.btns[i];
      if (v < 30 && !btn.pulse) btn.pulse = this.tweens.add({ targets: btn, scale: 1.12, duration: 380, yoyo: true, repeat: -1 });
      if (v >= 30 && btn.pulse) { btn.pulse.stop(); btn.pulse = null; btn.setScale(1); }
    });
    const st = PET.stages, s = this.p.stage;
    const prog = s + 1 < st.length ? (this.p.growth - st[s]) / (st[s + 1] - st[s]) : 1;
    this.growBar.width = 404 * Phaser.Math.Clamp(prog, 0, 1);
    this.growBar.setFillStyle({ good: 0xffd84a, ok: 0xd9b54a, bad: 0x9a8f7a }[this.growMode || 'ok']);
  }

  update(time, deltaMs) {
    if (!this.p || this.ending) return;
    const dt = deltaMs / 1000 * dev.speed;
    const s = this.p.stats;
    if (!this.eventOpen) {
      STATS.forEach(k => { s[k] = Math.max(0, s[k] - dt / PET.decay[k]); });
      // đáp ứng tốt (mọi thanh xanh) thì lớn nhanh, có thanh đỏ thì lớn rất chậm
      this.growMode = STATS.every(k => s[k] >= PET.greenAt) ? 'good' : STATS.some(k => s[k] < PET.redAt) ? 'bad' : 'ok';
      this.p.growth += dt * PET.growRate[this.growMode];
    }
    const nextStage = PET.stages.filter(v => this.p.growth >= v).length - 1;
    if (nextStage > this.p.stage) {
      this.p.stage = nextStage;
      this.refreshStage(true);
      if (nextStage === PET.stages.length - 1) this.finish();
    }
    this.refreshBars();
    this.updateFx();
    this.saveTimer += deltaMs;
    if (this.saveTimer > 2000) { this.saveTimer = 0; save.write(); }
  }

  updateFx() {
    const s = this.p.stats, ih = this.heroImg.displayHeight;
    const dirty = s.clean < 30;
    if (dirty && !this.fx.dirt.length) {
      for (let i = 0; i < 4; i++) {
        const d = this.add.image(Phaser.Math.Between(-50, 50), -Phaser.Math.Between(20, ih * 0.7), 'dirt').setScale(Phaser.Math.FloatBetween(0.8, 1.3));
        this.hero.add(d); this.fx.dirt.push(d);
      }
      this.fx.flies = [0, 1].map(i => {
        const f = this.add.image(CX, FEET_Y - ih, 'fly').setDepth(15);
        this.tweens.add({ targets: f, x: { from: CX - 80, to: CX + 80 }, duration: 700 + i * 300, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
        this.tweens.add({ targets: f, y: { from: FEET_Y - ih - 20, to: FEET_Y - ih + 40 }, duration: 450 + i * 200, yoyo: true, repeat: -1 });
        return f;
      });
    }
    if (!dirty && this.fx.dirt.length) { this.fx.dirt.forEach(d => d.destroy()); this.fx.dirt = []; this.fx.flies.forEach(f => f.destroy()); this.fx.flies = null; }
    const sad = s.fun < 30;
    if (sad && !this.fx.cloud) {
      const c = this.add.container(CX, FEET_Y - ih - 70).setDepth(15);
      c.add(this.add.image(0, 0, 'cloud'));
      c.add(this.add.particles(0, 20, 'drop', { x: { min: -40, max: 40 }, speedY: 200, lifespan: 400, frequency: 90 }));
      this.fx.cloud = c;
      this.tweens.add({ targets: c, x: CX + 10, duration: 1200, yoyo: true, repeat: -1 });
    }
    if (!sad && this.fx.cloud) { this.fx.cloud.destroy(); this.fx.cloud = null; }
    const tired = s.brain < 30;
    if (tired && !this.fx.zzz) {
      this.fx.zzz = txt(this, CX + 90, FEET_Y - ih, 'z z z', 30, this.theme.text, { stroke: '#000000', strokeThickness: 2 }).setDepth(15);
      this.tweens.add({ targets: this.fx.zzz, y: '-=30', alpha: 0.3, duration: 1200, yoyo: true, repeat: -1 });
    }
    if (!tired && this.fx.zzz) { this.fx.zzz.destroy(); this.fx.zzz = null; }
    const hungry = s.hunger < 30;
    if (hungry && !this.hungerTw) this.hungerTw = this.tweens.add({ targets: this.heroImg, angle: { from: -3, to: 3 }, duration: 120, yoyo: true, repeat: -1, repeatDelay: 1500 });
    if (!hungry && this.hungerTw) { this.hungerTw.stop(); this.hungerTw = null; this.heroImg.setAngle(0); }
  }

  poke() {
    // chạm liên tục: bỏ qua khi động tác trước chưa xong, để nhân vật không bị lệch, méo hay lơ lửng
    if (this.pokeBusy) return;
    this.pokeBusy = true;
    const reset = () => { this.hero.setPosition(CX, FEET_Y).setAngle(0).setScale(1); this.pokeBusy = false; };
    const r = Phaser.Math.Between(0, 2);
    if (r === 0) this.tweens.add({ targets: this.hero, y: { from: FEET_Y, to: FEET_Y - 60 }, duration: 200, yoyo: true, ease: 'Quad.out', onComplete: reset });
    if (r === 1) this.tweens.add({ targets: this.hero, angle: { from: -8, to: 8 }, duration: 120, yoyo: true, repeat: 2, onComplete: reset });
    if (r === 2) this.tweens.add({ targets: this.hero, scaleX: { from: 1, to: 1.15 }, scaleY: { from: 1, to: 0.85 }, duration: 120, yoyo: true, onComplete: reset });
    const h = this.add.image(CX + Phaser.Math.Between(-60, 60), FEET_Y - this.heroImg.displayHeight, 'heart').setDepth(30);
    this.tweens.add({ targets: h, y: h.y - 80, alpha: 0, duration: 900, onComplete: () => h.destroy() });
    sfx.giggle();
  }

  doAction(i) {
    if (this.mode || this.ending) return;
    [() => this.feed(), () => this.bath(), () => this.play(), () => this.work()][i]();
  }

  // Lớp hành động che khu nút. closable: chạm ra ngoài là đóng (không có nút X).
  openMode(mode, hint, closable = true) {
    this.mode = mode; sfx.open();
    this.modeItems = [];
    if (closable) {
      // chạm ra ngoài khung là đóng; chạm trong khung thì không
      const back = this.add.zone(W / 2, PANEL_Y / 2, W, PANEL_Y).setDepth(39).setInteractive();
      back.on('pointerdown', () => { sfx.pop(); this.closeMode(); });
      this.modeItems.push(back);
    }
    const cover = this.add.graphics().setDepth(40);
    cover.fillStyle(this.room.panel); cover.fillRoundedRect(10, PANEL_Y, W - 20, 264, 30);
    cover.lineStyle(5, 0x000000); cover.strokeRoundedRect(10, PANEL_Y, W - 20, 264, 30);
    const block = this.add.zone(W / 2, PANEL_Y + (H - PANEL_Y) / 2, W, H - PANEL_Y).setDepth(40).setInteractive(); // chặn chạm xuyên xuống nút
    this.modeItems.push(cover, block);
    this.modeItems.push(txt(this, W / 2, PANEL_Y + 26, hint, 25, 0xffffff, { stroke: '#000000', strokeThickness: 7 }).setDepth(41));
    if (closable) this.modeItems.push(txt(this, W / 2, PANEL_Y - 22, 'Chạm ra ngoài khung để đóng', 18, 0xffffff, { stroke: '#000000', strokeThickness: 4 }).setDepth(41).setAlpha(0.9));
  }
  closeMode() {
    (this.modeItems || []).forEach(o => o.destroy());
    this.modeItems = []; this.mode = null;
    save.write();
  }
  gain(k, v) { this.p.stats[k] = Phaser.Math.Clamp(this.p.stats[k] + v, 0, 100); this.refreshBars(); }

  mouth() { return { x: CX + (this.ch.headX - 0.5) * this.heroImg.displayWidth, y: FEET_Y - this.heroImg.displayHeight * 0.45 }; }

  // ---------- Cho ăn ----------
  feed() {
    this.openMode('feed', 'Kéo món ăn vào nhân vật');
    FOODS.forEach((f, i) => {
      const x = 80 + (i % 4) * 127, y = 768 + Math.floor(i / 4) * 98;
      const plate = this.add.circle(x, y, 42, 0xffffff).setStrokeStyle(4, 0x000000).setDepth(41);
      const im = this.add.image(x, y, 'food_' + f.id).setDepth(42).setInteractive({ draggable: true, useHandCursor: true });
      this.modeItems.push(plate, im);
      const tryEat = () => {
        const m = this.mouth();
        if (Phaser.Math.Distance.Between(im.x, im.y, m.x, m.y) >= 150) { sfx.drop(); this.tweens.add({ targets: im, x, y, duration: 200 }); return; }
        if (this.p.stats.hunger > PET.feedRefuse) {
          sfx.no(); this.tweens.add({ targets: this.hero, x: CX + 12, duration: 70, yoyo: true, repeat: 3, onComplete: () => this.hero.setX(CX) });
          this.tweens.add({ targets: im, x, y, duration: 300 }); return;
        }
        im.disableInteractive();
        this.tweens.add({ targets: im, x: m.x, y: m.y, scale: 0, duration: 400, onComplete: () => {
          sfx.chomp(); this.gain('hunger', f.value);
          if (!this.pokeBusy) { this.pokeBusy = true; this.tweens.add({ targets: this.hero, scaleY: { from: 1, to: 0.92 }, duration: 100, yoyo: true, repeat: 2, onComplete: () => { this.hero.setScale(1); this.pokeBusy = false; } }); }
          for (let k = 0; k < 3; k++) { const h = this.add.image(m.x + (k - 1) * 40, m.y - 40, 'heart').setDepth(30); this.tweens.add({ targets: h, y: h.y - 70, alpha: 0, duration: 800, delay: k * 100, onComplete: () => h.destroy() }); }
          // không tự đóng: món ăn hiện lại trên đĩa để cho ăn tiếp
          if (this.mode !== 'feed') return;
          im.setPosition(x, y).setScale(0);
          this.tweens.add({ targets: im, scale: 1, duration: 250, delay: 300, ease: 'Back.out', onComplete: () => im.setInteractive({ draggable: true, useHandCursor: true }) });
        } });
      };
      im.on('dragstart', () => { im.dragged = true; sfx.pickup(); });
      im.on('drag', (p, dx, dy) => { im.x = dx; im.y = dy; });
      im.on('dragend', tryEat);
      im.on('pointerup', () => { if (im.dragged) { im.dragged = false; return; } const m = this.mouth(); im.x = m.x; im.y = m.y; tryEat(); });
    });
  }

  // ---------- Tắm: chà xà phòng khắp người, rồi kéo vòi sen xả bọt ----------
  bath() {
    this.openMode('bath', 'Kéo xà phòng chà khắp người');
    const hint = this.modeItems[this.modeItems.length - 2];
    const iw = this.heroImg.displayWidth, ih = this.heroImg.displayHeight;
    const box = { x: CX - iw / 2, y: FEET_Y - ih, w: iw, h: ih };
    const COLS = 4, ROWS = 5, need = Math.ceil(COLS * ROWS * 0.8);
    const covered = new Set();
    const bubbles = [];
    let lastB = null, sound = 0;
    const soap = this.add.image(W / 2, 810, 'soap').setScale(1.2).setDepth(46).setInteractive({ draggable: true, useHandCursor: true });
    soap.on('dragstart', () => sfx.pickup());
    this.modeItems.push(soap);
    const home = { x: soap.x, y: soap.y };
    this.tweens.add({ targets: soap, angle: { from: -6, to: 6 }, duration: 500, yoyo: true, repeat: -1 });
    soap.on('drag', (p, dx, dy) => {
      soap.x = dx; soap.y = dy;
      const inX = dx > box.x - 20 && dx < box.x + box.w + 20, inY = dy > box.y - 20 && dy < box.y + box.h + 10;
      if (!inX || !inY) return;
      const c = Phaser.Math.Clamp(Math.floor((dx - box.x) / box.w * COLS), 0, COLS - 1), r = Phaser.Math.Clamp(Math.floor((dy - box.y) / box.h * ROWS), 0, ROWS - 1);
      covered.add(r * COLS + c);
      if (!lastB || Phaser.Math.Distance.Between(lastB.x, lastB.y, dx, dy) > 18) {
        lastB = { x: dx, y: dy };
        const b = this.add.image(dx + Phaser.Math.Between(-14, 14), dy + Phaser.Math.Between(-14, 14), 'bubble').setDepth(44).setScale(Phaser.Math.FloatBetween(0.6, 1.2));
        bubbles.push(b); this.modeItems.push(b);
        this.gain('clean', 0.8);
        if (this.time.now - sound > 110) { sound = this.time.now; sfx.scrub(); }
      }
      if (covered.size >= need && !this.showerOn) step2();
    });
    soap.on('dragend', () => { if (!this.showerOn) this.tweens.add({ targets: soap, x: home.x, y: home.y, duration: 200 }); });
    this.showerOn = false;

    const step2 = () => {
      this.showerOn = true;
      sfx.chime();
      soap.disableInteractive(); this.tweens.add({ targets: soap, alpha: 0, duration: 200 });
      hint.setText('Kéo vòi sen trên đầu để xả sạch bọt');
      // vòi sen tự hiện ngay trên đầu nhân vật
      const sy = FEET_Y - ih - 60;
      const shower = this.add.image(CX, sy, 'shower').setFlipY(true).setDepth(47).setInteractive({ draggable: true, useHandCursor: true });
      this.modeItems.push(shower);
      shower.setScale(0);
      this.tweens.add({ targets: shower, scale: 1, duration: 350, ease: 'Back.out' });
      const bob = this.tweens.add({ targets: shower, y: sy - 10, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.inOut', delay: 350 });
      const water = this.add.particles(0, 0, 'drop', { x: { min: -36, max: 36 }, speedY: { min: 420, max: 620 }, speedX: { min: -30, max: 30 }, lifespan: 520, frequency: 14, quantity: 2, emitting: false }).setDepth(46);
      this.modeItems.push(water);
      let finished = false;
      shower.on('dragstart', () => { bob.stop(); water.start(); sfx.whoosh(); });
      shower.on('drag', (p, dx, dy) => {
        shower.x = dx; shower.y = Math.min(dy, FEET_Y - 40);
        water.setPosition(shower.x, shower.y + 40);
        bubbles.forEach(b => {
          if (!b.washing && Math.abs(b.x - shower.x) < 48 && b.y > shower.y && b.y - shower.y < 320) {
            b.washing = true;
            this.tweens.add({ targets: b, alpha: 0, y: b.y + 50, duration: 300, onComplete: () => b.setVisible(false) });
          }
        });
        if (this.time.now - sound > 300) { sound = this.time.now; sfx.scrub(); }
        if (!finished && bubbles.every(b => b.washing)) {
          finished = true; water.stop();
          this.gain('clean', 45); sfx.levelup(); confetti(this, CX, FEET_Y - ih / 2);
          hint.setText('Sạch bong!');
          this.time.delayedCall(900, () => this.closeMode());
        }
      });
      shower.on('dragend', () => water.stop());
    };
  }

  // ---------- Vui chơi: Flappy ----------
  play() {
    save.write();
    this.cameras.main.fadeOut(250, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Flappy'));
  }

  // ---------- Làm việc, có sự kiện ngẫu nhiên ----------
  work() {
    const isVy = this.id === 'vy';
    this.openMode('work', 'Chạm liên tục để làm việc!', false);
    let taps = 0, gained = 0;
    const eventAt = Phaser.Math.Between(4, 11); // lần làm việc nào cũng có 1 sự kiện
    const desk = this.add.graphics().setDepth(42);
    rrect(desk, CX - 190, FEET_Y - 70, 380, 30, 8, 0xa0682e, 5);
    desk.fillStyle(0xa0682e); desk.fillRect(CX - 176, FEET_Y - 40, 20, 50); desk.fillRect(CX + 156, FEET_Y - 40, 20, 50);
    this.modeItems.push(desk);
    // máy tính quay về phía nhân vật (chỉ thấy lưng máy); Vy may túi bằng máy may
    // đặt lệch sang bên để không che mặt nhân vật
    const MX = isVy ? CX - 112 : CX + 112;
    const tool = this.add.image(MX, FEET_Y - 68, isVy ? 'sewing' : 'laptop_back').setOrigin(0.5, 1).setDepth(43).setScale(isVy ? 0.75 : 0.72);
    this.modeItems.push(tool);
    let needle = null, fabric = null;
    if (isVy) {
      fabric = this.add.image(MX - 40, FEET_Y - 78, 'fabric').setScale(0.7).setDepth(43.5);
      needle = this.add.image(MX - 44, FEET_Y - 108, 'needle').setOrigin(0.5, 0).setScale(0.8).setDepth(43.4);
      this.modeItems.push(fabric, needle);
    }
    const prog = this.add.image(CX + 130, FEET_Y - 96, 'bag').setDepth(44).setVisible(isVy).setScale(0.2).setAlpha(0.4);
    this.modeItems.push(prog);
    const counter = txt(this, W / 2, 800, '0 / ' + PET.workTaps, 52, 0xffffff, { stroke: '#000000', strokeThickness: 8 }).setDepth(45);
    this.modeItems.push(counter);
    const area = this.add.zone(W / 2, H / 2, W, H).setDepth(46).setInteractive();
    this.modeItems.push(area);
    const tap = () => {
      if (taps >= PET.workTaps || this.eventOpen) return;
      taps++;
      if (gained < 30) { const v = Math.min(PET.workPerTap, 30 - gained); gained += v; this.gain('brain', v); }
      counter.setText(taps + ' / ' + PET.workTaps);
      if (this.workBob) this.workBob.stop(); this.heroImg.y = 0; this.workBob = this.tweens.add({ targets: this.heroImg, y: { from: 0, to: 6 }, duration: 50, yoyo: true, onComplete: () => { this.heroImg.y = 0; } });
      if (isVy) {
        sfx.type(); prog.setScale(0.2 + 0.8 * taps / PET.workTaps).setAlpha(0.4 + 0.6 * taps / PET.workTaps);
        this.tweens.add({ targets: needle, y: needle.y + 10, duration: 60, yoyo: true });
        fabric.x = MX - 40 + ((taps * 6) % 24) - 12;
        const s = this.add.image(MX - 44 + Phaser.Math.Between(-20, 20), FEET_Y - 90, 'spark').setDepth(45); this.tweens.add({ targets: s, alpha: 0, y: s.y - 40, duration: 400, onComplete: () => s.destroy() });
      } else {
        sfx.type();
        // chữ bay lên từ sau màn hình như đang gõ
        const ch = Phaser.Utils.Array.GetRandom(['a', 'b', '01', '</>', '#', 'ok', '{ }', '=']);
        const t = txt(this, MX + Phaser.Math.Between(-35, 35), FEET_Y - 150, ch, 22, 0x1d2a44, { stroke: '#ffffff', strokeThickness: 5 }).setDepth(45);
        this.tweens.add({ targets: t, y: t.y - 50, alpha: 0, duration: 600, onComplete: () => t.destroy() });
        this.tweens.add({ targets: tool, y: tool.y + 2, duration: 40, yoyo: true });
      }
      if (taps === eventAt) { this.eventOpen = true; this.time.delayedCall(250, () => this.workEvent(isVy)); return; }
      if (taps >= PET.workTaps) {
        sfx.chime(); area.disableInteractive();
        const done = isVy ? prog : txt(this, CX, FEET_Y - 210, '✔', 80, 0x2fbf4f, { stroke: '#000000', strokeThickness: 8 }).setDepth(46);
        if (!isVy) this.modeItems.push(done);
        this.tweens.add({ targets: done, scale: done.scale * 1.4, duration: 250, yoyo: true });
        confetti(this, CX, FEET_Y - 150);
        this.time.delayedCall(1100, () => this.closeMode());
      }
    };
    area.on('pointerdown', tap);
  }

  workEvent(isVy) {
    this.eventOpen = true;
    const pool = WORK_EVENTS.filter(e => e.tag === 'any' || e.tag === this.id);
    // không lặp lại sự kiện vừa gặp ở lần trước (nhớ qua cả lúc tải lại trang)
    const last = this.p.lastEvent;
    const ev = Phaser.Utils.Array.GetRandom(pool.filter(e => e.q !== last));
    this.p.lastEvent = ev.q; save.write();
    const items = [];
    const D = 60;
    const dim = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.6).setDepth(D).setInteractive();
    items.push(dim);
    const card = this.add.container(W / 2, 480).setDepth(D + 1);
    const g = this.add.graphics();
    g.fillStyle(0x000000); g.fillRoundedRect(-236, -244, 480, 520, 26);
    g.fillStyle(0xffffff); g.fillRoundedRect(-240, -250, 480, 520, 26);
    g.lineStyle(6, 0x000000); g.strokeRoundedRect(-240, -250, 480, 520, 26);
    const title = txt(this, 0, -205, 'Có biến!', 40, 0xff5fa2, { stroke: '#000000', strokeThickness: 7 });
    const q = txt(this, 0, -130, ev.q, 26, 0x1d2a44, { wordWrap: { width: 420 } });
    card.add([g, title, q]);
    items.push(card);
    sfx.alert();
    // thẻ bật ra và lắc để người chơi dừng tay, các lựa chọn hiện dần sau đó
    card.setScale(0.3);
    this.tweens.add({ targets: card, scale: 1, duration: 350, ease: 'Back.out' });
    this.tweens.add({ targets: title, angle: { from: -6, to: 6 }, duration: 90, yoyo: true, repeat: 5, delay: 350, onComplete: () => title.setAngle(0) });
    const opts = ev.options.map((o, i) => {
      const b = button(this, W / 2, 470 + i * 88, o.a, () => choose(o), { w: 420, h: 70, size: 21, fill: [0xffd84a, 0x9ad0ff, 0xff9aa2][i], color: 0x000000 }).setDepth(D + 2);
      b.setAlpha(0); b.disableInteractive();
      this.tweens.add({ targets: b, alpha: 1, duration: 250, delay: 1500 + i * 120, onComplete: () => b.setInteractive({ useHandCursor: true }) });
      items.push(b);
      return b;
    });
    const choose = (o) => {
      opts.forEach(b => b.destroy());
      Object.entries(o.effect).forEach(([k, v]) => this.gain(k, v));
      const eff = Object.entries(o.effect).map(([k, v]) => ({ hunger: 'No bụng', clean: 'Sạch sẽ', fun: 'Vui vẻ', brain: 'Trí tuệ' }[k] + ' ' + (v > 0 ? '+' : '') + v)).join(' · ');
      items.push(txt(this, W / 2, 500, o.r, 28, 0x1d2a44, { wordWrap: { width: 420 } }).setDepth(D + 2));
      items.push(txt(this, W / 2, 590, eff, 24, 0x2f8f4f).setDepth(D + 2));
      const tap = txt(this, W / 2, 690, 'Chạm để tiếp tục', 22, 0x888888).setDepth(D + 2).setAlpha(0);
      items.push(tap);
      sfx.chime();
      // người chơi tự đóng; chỉ nhận chạm sau khi kịp đọc kết quả, tránh chạm nhầm khi đang bấm liên tục
      this.time.delayedCall(1000, () => {
        tap.setAlpha(1); this.tweens.add({ targets: tap, alpha: 0.4, duration: 600, yoyo: true, repeat: -1 });
        dim.once('pointerdown', () => { sfx.pop(); items.forEach(x => x.destroy()); this.eventOpen = false; });
      });
    };
  }

  finish() {
    this.ending = true;
    save.write();
    this.time.delayedCall(2200, () => {
      this.cameras.main.fadeOut(500, 255, 255, 255);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('End'));
    });
  }
}
