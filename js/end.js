import { W, H, CHARACTERS, THEMES, WISHES } from './data.js';
import { save } from './save.js';
import { sfx, playMusic } from './audio.js';
import { txt, button, confetti, panel, hex, lights } from './ui.js';
import { heartTunnel } from './labart.js';

export class EndScene extends Phaser.Scene {
  constructor() { super('End'); }

  create() {
    playMusic('end');
    const p = save.data.pet || { id: 'tho' };
    const id = p.id, ch = CHARACTERS[id], t = THEMES[id];
    this.cameras.main.setBackgroundColor(hex(t.bg));
    // nền tim đồng tâm chuyển động như màn kết quả nhân vật
    this.heartBg = heartTunnel(this, W / 2, 360, t.rings, 0);
    lights(this, 20, 2);
    // tuyết rơi, bông to hơn
    this.add.particles(0, -20, 'dot', {
      x: { min: 0, max: W }, lifespan: 9000, speedY: { min: 45, max: 95 }, speedX: { min: -18, max: 18 },
      scale: { min: 0.6, max: 1.5 }, alpha: { min: 0.6, max: 1 }, frequency: 110, quantity: 1,
    }).setDepth(9);
    const hero = this.add.image(W / 2, 505, ch.stages[2]).setOrigin(0.5, 1).setDepth(5);
    hero.setScale(Math.min(400 / hero.height, 420 / hero.width));
    this.tweens.add({ targets: hero, y: '-=14', duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    sfx.levelup(); confetti(this, W / 2, 300);
    this.time.addEvent({ delay: 2500, loop: true, callback: () => confetti(this, Phaser.Math.Between(100, W - 100), 250) });

    // thiệp
    panel(this, W / 2, 690, 470, 340, 0xfff8ec, 10);
    const card = this.add.graphics().setDepth(11);
    card.lineStyle(4, 0xe23b3b); card.strokeRoundedRect(W / 2 - 215, 535, 430, 310, 20);
    txt(this, W / 2, 578, 'Merry Christmas,\n' + ch.name + '!', 38, 0xe23b3b, { lineSpacing: -10 }).setDepth(12);
    txt(this, W / 2, 712, WISHES[id], 22, 0x1d2a44, { wordWrap: { width: 400, useAdvancedWrap: true } }).setDepth(12);
    // chữ ký
    txt(this, W / 2 + 190, 818, '-Thổ-', 26, 0xe23b3b).setOrigin(1, 0.5).setDepth(12);


    button(this, W / 2, 908, 'Chơi lại', () => {
      save.data.pet = null; save.write();
      this.scene.start('Lab');
    }, { w: 260, fill: t.btn, color: t.btnText }).setDepth(12);
  }
  update(t, dt) { if (this.heartBg) this.heartBg.tick(dt); }
}
