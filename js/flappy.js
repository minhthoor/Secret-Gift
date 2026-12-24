import { W, H, CHARACTERS, THEMES, PET, FLAPPY } from './data.js';
import { save } from './save.js';
import { sfx, playMusic } from './audio.js';
import { txt, button, snow, panel, hex } from './ui.js';

const GROUND = H - 90;

export class FlappyScene extends Phaser.Scene {
  constructor() { super('Flappy'); }

  create() {
    playMusic('flappy');
    this.p = save.data.pet;
    this.id = this.p ? this.p.id : 'tho';
    this.theme = THEMES[this.id];
    this.makeCity();
    this.cameras.main.setBackgroundColor('#141a3c');
    // trời đêm pha màu theme
    const sky = this.add.graphics();
    const c1 = Phaser.Display.Color.IntegerToColor(0x141a3c), c2 = Phaser.Display.Color.IntegerToColor(this.theme.beam);
    for (let i = 0; i < 20; i++) {
      const c = Phaser.Display.Color.Interpolate.ColorWithColor(c1, c2, 20, i * 0.45);
      sky.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b)); sky.fillRect(0, i * (GROUND / 20), W, GROUND / 20 + 1);
    }
    this.add.circle(420, 140, 46, 0xfff6c8).setStrokeStyle(5, 0x000000);
    this.far = this.add.tileSprite(0, GROUND, W, 260, 'city_far').setOrigin(0, 1);
    this.near = this.add.tileSprite(0, GROUND, W, 180, 'city_near').setOrigin(0, 1);
    snow(this, 3, 0.6);
    this.pipes = this.add.group();
    this.ground = this.add.tileSprite(0, GROUND, W, 90, 'ground').setOrigin(0, 0).setDepth(10);

    // vệt bay sau lưng như trong phim, màu theo nhân vật
    this.trail = [];
    this.trailG = this.add.graphics().setDepth(7);
    this.trailCols = this.theme.trail || [0xffffff];
    // nhân vật có pose bay (Tên_2) thì dùng pose đó, không thì dùng hình đứng
    this.flyPose = this.textures.exists(this.id + '_fly');
    this.bird = this.add.image(W * 0.3, H * 0.42, this.flyPose ? this.id + '_fly' : this.id).setDepth(8);
    this.bird.setScale(this.flyPose ? 124 / this.bird.width : 86 / this.bird.height);
    this.radius = Math.min(this.bird.displayWidth, this.bird.displayHeight) / 2 * FLAPPY.hitbox;
    this.trailDX = this.flyPose ? -this.bird.displayWidth * 0.32 : -18;
    this.trailDY = this.flyPose ? this.bird.displayHeight * 0.12 : 4;
    this.vy = 0;
    this.state = 'ready';
    this.score = 0;
    this.distSinceSpawn = 0;
    this.scoreText = txt(this, W / 2, 110, '0', 80, 0xffffff, { stroke: '#000000', strokeThickness: 12 }).setDepth(20).setVisible(false);
    this.hint = txt(this, W / 2, H * 0.58, 'Chạm để bay', 44, 0xffffff, { stroke: '#000000', strokeThickness: 10 }).setDepth(20);
    this.tweens.add({ targets: this.hint, scale: 1.08, duration: 500, yoyo: true, repeat: -1 });
    this.hover = this.tweens.add({ targets: this.bird, y: H * 0.42 - 16, duration: 450, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.input.on('pointerdown', () => this.flap());
    this.input.keyboard && this.input.keyboard.on('keydown-SPACE', () => this.flap());
    this.cameras.main.fadeIn(250);
  }

  makeCity() {
    if (this.textures.exists('city_far')) return;
    const g = this.make.graphics({ add: false });
    // lớp xa
    g.fillStyle(0x27306b); let x = 0;
    while (x < W) { const w = Phaser.Math.Between(50, 90), h = Phaser.Math.Between(110, 240); g.fillRect(x, 260 - h, w, h); g.fillStyle(0xfff3a0, 0.5); for (let yy = 260 - h + 14; yy < 250; yy += 26) for (let xx = x + 10; xx < x + w - 12; xx += 20) if (Math.random() < 0.5) g.fillRect(xx, yy, 8, 10); g.fillStyle(0x27306b); x += w + 4; }
    g.generateTexture('city_far', W, 260); g.clear();
    // lớp gần: nhà mái tuyết
    x = 0;
    while (x < W) {
      const w = Phaser.Math.Between(80, 120), h = Phaser.Math.Between(70, 130);
      g.fillStyle(0x3b2a5c); g.fillRect(x, 180 - h, w, h); g.lineStyle(4, 0x000000); g.strokeRect(x, 180 - h, w, h);
      g.fillStyle(0xffffff); g.fillTriangle(x - 6, 180 - h, x + w + 6, 180 - h, x + w / 2, 180 - h - 36); g.strokeTriangle(x - 6, 180 - h, x + w + 6, 180 - h, x + w / 2, 180 - h - 36);
      g.fillStyle(0xffd84a); g.fillRect(x + 16, 180 - h + 20, 18, 22); g.fillRect(x + w - 34, 180 - h + 20, 18, 22);
      x += w + 10;
    }
    g.generateTexture('city_near', W, 180); g.clear();
    g.fillStyle(0xffffff); g.fillRect(0, 0, 120, 90); g.fillStyle(0xd8ecff); g.fillRect(0, 22, 120, 68);
    g.fillStyle(0xbcd9f5); for (let i = 0; i < 4; i++) g.fillCircle(15 + i * 30, 50, 6);
    g.lineStyle(5, 0x000000); g.lineBetween(0, 2, 120, 2);
    g.generateTexture('ground', 120, 90);
    g.destroy();
  }

  flap() {
    if (this.state === 'over') return;
    if (this.state === 'ready') { this.state = 'play'; this.hover.stop(); this.hint.destroy(); this.scoreText.setVisible(true); }
    this.vy = -FLAPPY.flap * H;
    sfx.whoosh();
    this.tweens.add({ targets: this.bird, scaleY: this.bird.scaleX * 0.85, duration: 80, yoyo: true });
  }

  spawn() {
    const gap = FLAPPY.gap * H;
    const minC = gap / 2 + 80, maxC = GROUND - gap / 2 - 60;
    const cy = Phaser.Math.Between(minC, maxC);
    const x = W + 60;
    const top = this.add.image(x, cy - gap / 2, 'cane').setOrigin(0.5, 1).setDepth(5);
    const bot = this.add.image(x, cy + gap / 2, 'chimney').setOrigin(0.5, 0).setDepth(5);
    top.kind = 'top'; bot.kind = 'bot'; bot.scored = false;
    this.pipes.addMultiple([top, bot]);
  }

  update(time, deltaMs) {
    const dt = Math.min(deltaMs, 50) / 1000;
    const speed = FLAPPY.speed * W;
    if (this.state !== 'over') {
      this.far.tilePositionX += speed * 0.15 * dt;
      this.near.tilePositionX += speed * 0.4 * dt;
      this.ground.tilePositionX += speed * dt;
    }
    if (this.state !== 'over') this.drawTrail(speed * dt);
    if (this.state !== 'play') return;
    this.vy += FLAPPY.gravity * H * dt;
    this.bird.y += this.vy * dt;
    this.bird.angle = Phaser.Math.Clamp(this.vy / H * 60, -25, 80);

    this.distSinceSpawn += speed * dt;
    if (this.pipes.getLength() === 0 || this.distSinceSpawn >= FLAPPY.spacing * W) { this.spawn(); this.distSinceSpawn = 0; }

    const bx = this.bird.x, by = this.bird.y, r = this.radius;
    let hit = by + r >= GROUND || by - r < -40;
    this.pipes.getChildren().slice().forEach(p => {
      p.x -= speed * dt;
      if (p.x < -80) { p.destroy(); return; }
      const half = p.kind === 'bot' ? 50 : 32;
      const top = p.kind === 'bot' ? p.y : -1000, bottom = p.kind === 'bot' ? 2000 : p.y;
      const cx = Phaser.Math.Clamp(bx, p.x - half, p.x + half), cy = Phaser.Math.Clamp(by, top, bottom);
      if ((bx - cx) ** 2 + (by - cy) ** 2 < r * r) hit = true;
      if (p.kind === 'bot' && !p.scored && p.x + half < bx - r) { p.scored = true; this.score++; this.scoreText.setText(this.score); sfx.bell(); }
    });
    if (hit) this.gameOver();
  }

  drawTrail(shift) {
    this.trail.forEach(p => p.x -= shift);
    const a = this.bird.rotation;
    this.trail.push({ x: this.bird.x + this.trailDX * Math.cos(a) - this.trailDY * Math.sin(a), y: this.bird.y + this.trailDX * Math.sin(a) + this.trailDY * Math.cos(a) });
    while (this.trail.length > 2 && this.trail[0].x < -30) this.trail.shift();
    if (this.trail.length > 40) this.trail.shift();
    const g = this.trailG, pts = this.trail, n = this.trailCols.length;
    const band = n === 1 ? 30 : 14;
    g.clear();
    for (let i = 1; i < pts.length; i++) {
      const k = i / pts.length; // 0 ở đuôi, 1 sát nhân vật
      const w = band * (0.35 + 0.65 * k);
      this.trailCols.forEach((c, s) => {
        const off = (s - (n - 1) / 2) * w;
        g.lineStyle(w + 1, c, 0.35 + 0.65 * k);
        g.lineBetween(pts[i - 1].x, pts[i - 1].y + off, pts[i].x, pts[i].y + off);
      });
    }
  }

  gameOver() {
    this.state = 'over';
    sfx.bonk(); sfx.gameover();
    this.cameras.main.shake(200, 0.015);
    this.bird.setTint(0xff9999);
    this.tweens.add({ targets: this.bird, y: GROUND - this.bird.displayHeight / 2, angle: 90, duration: 500, ease: 'Quad.in' });
    // mỗi lượt đều cộng Vui vẻ, trừ No bụng
    if (this.p) {
      const s = this.p.stats;
      s.fun = Math.min(100, s.fun + PET.playBase + PET.playPerPoint * this.score);
      s.hunger = Math.max(0, s.hunger - PET.playHungerCost);
    }
    const newBest = this.score > (save.data.best || 0);
    if (newBest) save.data.best = this.score;
    save.write();

    this.time.delayedCall(600, () => {
      if (newBest) sfx.levelup();
      const D = 50;
      panel(this, W / 2, H / 2 - 20, 400, 420, 0xffffff, D);
      txt(this, W / 2, H / 2 - 180, 'Hết lượt!', 46, 0xff5fa2, { stroke: '#000000', strokeThickness: 8 }).setDepth(D + 1);
      txt(this, W / 2, H / 2 - 110, 'Điểm: ' + this.score, 36, 0x1d2a44).setDepth(D + 1);
      txt(this, W / 2, H / 2 - 65, (newBest ? 'Kỷ lục mới! ' : 'Cao nhất: ') + save.data.best, 28, newBest ? 0xe0a000 : 0x555555).setDepth(D + 1);
      txt(this, W / 2, H / 2 - 22, 'Vui vẻ +' + (PET.playBase + PET.playPerPoint * this.score), 24, 0x2fbf4f).setDepth(D + 1);
      button(this, W / 2, H / 2 + 50, 'Chơi nữa', () => this.scene.restart(), { w: 260, fill: this.theme.btn, color: this.theme.btnText }).setDepth(D + 1);
      button(this, W / 2, H / 2 + 135, 'Về nhà', () => this.scene.start(this.p ? 'Pet' : 'Lab'), { w: 260, fill: 0xffffff, color: 0x000000 }).setDepth(D + 1);
    });
  }
}
