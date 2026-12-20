import { W, H, CHAR_IDS, CHARACTERS, GROUPS } from './data.js';
import { buildArt } from './art.js';
import { save } from './save.js';
import { unlockAudio, playMusic } from './audio.js';
import { txt, button, snow, soundButton, panel, dim, lights } from './ui.js';
import { LabScene } from './lab.js';
import { PetScene } from './pet.js';
import { FlappyScene } from './flappy.js';
import { EndScene } from './end.js';

class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }
  preload() {
    const bar = this.add.rectangle(W / 2 - 150, H / 2, 0, 16, 0xff5fa2).setOrigin(0, 0.5);
    this.add.rectangle(W / 2, H / 2, 304, 22).setStrokeStyle(4, 0x000000);
    this.load.on('progress', p => bar.width = 300 * p);
    CHAR_IDS.forEach(id => this.load.image(id, 'assets/' + CHARACTERS[id].img + '.webp'));
    CHAR_IDS.forEach(id => CHARACTERS[id].fly && this.load.image(id + '_fly', 'assets/' + CHARACTERS[id].fly + '.webp'));
    // ảnh theo giai đoạn: key trùng tên file (tho_s1...), bỏ qua key đã có (hình v1 dùng lại)
    CHAR_IDS.forEach(id => CHARACTERS[id].stages.forEach(k => { if (!CHAR_IDS.includes(k)) this.load.image(k, 'assets/' + k + '.webp'); }));
    this.load.image('npc_img', 'assets/npc_img.webp');
    ['jar', 'glass', 'box', 'flask'].forEach(k => this.load.image('cont_' + k, 'assets/cont_' + k + '.webp'));
    GROUPS.forEach(g => g.items.forEach(it => this.load.image('ing_' + it.id, 'assets/ing_' + it.id + '.webp')));
    CHAR_IDS.forEach(id => this.load.image('room_' + id, 'assets/room_' + id + '.webp'));
  }
  create() {
    buildArt(this);
    this.scene.start('Title');
  }
}

class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }
  create() {
    this.cameras.main.setBackgroundColor('#bfe6f2');
    const g = this.add.graphics();
    g.fillStyle(0x9fd3e6); g.fillRect(0, H * 0.72, W, H);
    for (let i = 0; i < 12; i++) { g.fillStyle(i % 2 ? 0xbfe6f2 : 0xaedcec); g.fillRect(i * 45, H * 0.72, 45, H); }
    lights(this, 40);
    snow(this, 5);

    // Logo
    const logo = this.add.container(W / 2, 250);
    const l1 = txt(this, 0, -40, 'Secret', 92, 0xff5fa2, { stroke: '#000000', strokeThickness: 14 });
    const l2 = txt(this, 0, 50, 'Gift', 110, 0x7ed957, { stroke: '#000000', strokeThickness: 14 });
    logo.add([l1, l2]);
    this.tweens.add({ targets: logo, y: 262, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    // 5 bóng đen bí ẩn, hiện lần lượt từng người, tô đen đặc
    const slotY = 640;
    const q = txt(this, W / 2, 520, '?', 64, 0xffffff, { stroke: '#000000', strokeThickness: 10 }).setDepth(3);
    const sils = CHAR_IDS.map(id => {
      const im = this.add.image(W / 2, slotY, id).setOrigin(0.5, 1).setTintFill(0x000000).setVisible(false);
      im.base = Math.min(230 / im.height, 230 / im.width); im.setScale(im.base);
      return im;
    });
    let cur = 0;
    const show = () => {
      sils.forEach(s => s.setVisible(false));
      const s = sils[cur]; s.setVisible(true).setScale(s.base * 0.2);
      this.tweens.add({ targets: s, scale: s.base, duration: 380, ease: 'Back.out' });
      q.setScale(0.3); this.tweens.add({ targets: q, scale: 1, duration: 380, ease: 'Back.out' });
      cur = (cur + 1) % sils.length;
    };
    show();
    this.time.addEvent({ delay: 1300, loop: true, callback: show });
    button(this, W / 2, 760, 'Bắt đầu', () => {
      unlockAudio(); playMusic('calm');
      if (save.data.pet) this.askContinue(); else this.scene.start('Lab');
    }, { w: 280, h: 76, size: 36 });
    soundButton(this, W - 44, 44);
    txt(this, W / 2, H - 40, 'Bản chơi thử: hình và công thức là tạm', 18, 0x1d2a44).setAlpha(0.6);
  }
  askContinue() {
    dim(this);
    panel(this, W / 2, H / 2, 440, 330, 0xffffff);
    const name = CHARACTERS[save.data.pet.id].name;
    txt(this, W / 2, H / 2 - 100, 'Tiếp tục nuôi ' + name + '?', 32).setDepth(101);
    button(this, W / 2, H / 2 + 10, 'Tiếp tục', () => this.scene.start('Pet'), { w: 260 }).setDepth(101);
    button(this, W / 2, H / 2 + 100, 'Về lab', () => { save.data.pet = null; save.write(); this.scene.start('Lab'); }, { w: 260, fill: 0xffffff, color: 0x000000 }).setDepth(101);
  }
}

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: W, height: H,
  backgroundColor: '#bfe6f2',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  input: { activePointers: 2 },
  scene: [BootScene, TitleScene, LabScene, PetScene, FlappyScene, EndScene],
});
window.__game = game;
