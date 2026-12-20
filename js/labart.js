// Đồ thí nghiệm nét đen, phong cách phòng lab trong phim hoạt hình (vẽ lại, không dùng hình gốc).
const K = 0x000000;

export function flask(g, x, y, s = 1, lw = 6) { // bình tam giác, đáy tại (x, y)
  g.lineStyle(lw, K);
  g.beginPath();
  g.moveTo(x - 10 * s, y - 120 * s); g.lineTo(x - 10 * s, y - 70 * s); g.lineTo(x - 50 * s, y); g.lineTo(x + 50 * s, y);
  g.lineTo(x + 10 * s, y - 70 * s); g.lineTo(x + 10 * s, y - 120 * s);
  g.strokePath();
  g.lineBetween(x - 18 * s, y - 120 * s, x + 18 * s, y - 120 * s);
}
export function roundFlask(g, x, y, s = 1, lw = 6) {
  g.lineStyle(lw, K);
  g.beginPath(); g.arc(x, y - 40 * s, 40 * s, Phaser.Math.DegToRad(-70), Phaser.Math.DegToRad(250)); g.strokePath();
  g.lineBetween(x - 13 * s, y - 78 * s, x - 13 * s, y - 130 * s); g.lineBetween(x + 13 * s, y - 78 * s, x + 13 * s, y - 130 * s);
  g.lineBetween(x - 20 * s, y - 130 * s, x + 20 * s, y - 130 * s);
}
export function tubeRack(g, x, y, s = 1, lw = 6) { // giá ống nghiệm, đáy tại y
  g.lineStyle(lw, K);
  g.strokeRect(x - 70 * s, y - 50 * s, 140 * s, 14 * s);
  g.lineBetween(x - 70 * s, y - 36 * s, x - 70 * s, y); g.lineBetween(x + 70 * s, y - 36 * s, x + 70 * s, y);
  g.lineBetween(x - 80 * s, y, x + 80 * s, y);
  [-45, 0, 45].forEach((dx, i) => {
    const top = y - (110 + i * 18) * s;
    g.beginPath(); g.moveTo(x + (dx - 12) * s, top); g.lineTo(x + (dx - 12) * s, y - 20 * s);
    g.arc(x + dx * s, y - 20 * s, 12 * s, Math.PI, 0, true); g.lineTo(x + (dx + 12) * s, top); g.strokePath();
    g.lineBetween(x + (dx - 17) * s, top, x + (dx + 17) * s, top);
  });
}
export function beaker(g, x, y, s = 1, lw = 6) {
  g.lineStyle(lw, K);
  g.beginPath(); g.moveTo(x - 30 * s, y - 70 * s); g.lineTo(x - 30 * s, y); g.lineTo(x + 30 * s, y); g.lineTo(x + 30 * s, y - 70 * s); g.lineTo(x + 38 * s, y - 78 * s); g.strokePath();
  for (let i = 1; i < 4; i++) g.lineBetween(x - 30 * s, y - i * 16 * s, x - 16 * s, y - i * 16 * s);
}
export function ringStand(g, x, y, s = 1, lw = 6) {
  g.lineStyle(lw, K);
  g.lineBetween(x - 50 * s, y, x + 40 * s, y);
  g.lineBetween(x - 30 * s, y, x - 30 * s, y - 220 * s);
  g.lineBetween(x - 30 * s, y - 150 * s, x + 20 * s, y - 150 * s);
  g.strokeEllipse(x + 40 * s, y - 150 * s, 50 * s, 14 * s);
  // phễu
  g.beginPath(); g.moveTo(x + 10 * s, y - 190 * s); g.lineTo(x + 70 * s, y - 190 * s); g.lineTo(x + 45 * s, y - 155 * s); g.lineTo(x + 45 * s, y - 120 * s);
  g.moveTo(x + 35 * s, y - 120 * s); g.lineTo(x + 35 * s, y - 155 * s); g.lineTo(x + 10 * s, y - 190 * s); g.strokePath();
}
export function cabinets(g, x0, y0, x1, y1, lw = 6) { // tủ ngăn kéo dưới mặt bàn
  g.lineStyle(lw, K);
  g.lineBetween(x0, y0, x1, y0);
  const n = Math.round((x1 - x0) / 110), w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const x = x0 + i * w;
    g.strokeRect(x + 8, y0 + 12, w - 16, (y1 - y0) - 20);
    g.lineBetween(x + w / 2 - 12, y0 + 28, x + w / 2 + 12, y0 + 28);
  }
}

// Nồi kiểu phim: khối đen hình thang, hai quai, miệng xám. Vẽ quanh tâm miệng (x, y).
export function potShape(g, x, y, w = 300, h = 180) {
  const tw = w, bw = w * 0.8;
  g.fillStyle(K);
  // quai
  g.fillRect(x - tw / 2 - 34, y + 30, 40, 18); g.fillRect(x - tw / 2 - 34, y + 30, 18, 60);
  g.fillRect(x + tw / 2 - 6, y + 30, 40, 18); g.fillRect(x + tw / 2 + 16, y + 30, 18, 60);
  g.beginPath(); g.moveTo(x - tw / 2, y); g.lineTo(x + tw / 2, y); g.lineTo(x + bw / 2, y + h); g.lineTo(x - bw / 2, y + h); g.closePath(); g.fillPath();
  // vệt sáng góc cạnh kiểu hoạt hình
  g.fillStyle(0x6f6a8c);
  g.beginPath(); g.moveTo(x - tw / 2 + 40, y + 26); g.lineTo(x - tw / 2 + 66, y + 26); g.lineTo(x - bw / 2 + 58, y + h * 0.62); g.lineTo(x - bw / 2 + 34, y + h * 0.62); g.closePath(); g.fillPath();
  g.beginPath(); g.moveTo(x - bw / 2 + 32, y + h * 0.7); g.lineTo(x - bw / 2 + 56, y + h * 0.7); g.lineTo(x - bw / 2 + 54, y + h - 8); g.lineTo(x - bw / 2 + 30, y + h - 8); g.closePath(); g.fillPath();
  g.beginPath(); g.moveTo(x + tw / 2 - 40, y + 26); g.lineTo(x + tw / 2 - 30, y + 26); g.lineTo(x + bw / 2 - 26, y + h - 8); g.lineTo(x + bw / 2 - 36, y + h - 8); g.closePath(); g.fillPath();
  // miệng
  g.fillStyle(0x222222); g.fillEllipse(x, y, tw, 46);
  g.lineStyle(6, 0x000000); g.strokeEllipse(x, y, tw, 46);
}

export function makeHeartTile(scene, key, bg, hearts) {
  if (scene.textures.exists(key)) return key;
  const g = scene.make.graphics({ add: false });
  const S = 160;
  g.fillStyle(bg); g.fillRect(0, 0, S, S);
  const heart = (cx, cy, r, c) => {
    g.fillStyle(c);
    g.fillCircle(cx - r * 0.5, cy - r * 0.2, r * 0.55); g.fillCircle(cx + r * 0.5, cy - r * 0.2, r * 0.55);
    g.fillTriangle(cx - r * 1.03, cy + r * 0.05, cx + r * 1.03, cy + r * 0.05, cx, cy + r * 1.05);
  };
  heart(40, 40, 24, hearts[0]);
  heart(120, 120, 24, hearts[1 % hearts.length]);
  heart(120, 40, 12, hearts[2 % hearts.length]);
  heart(40, 120, 12, hearts[(hearts.length > 1 ? 1 : 0)]);
  g.generateTexture(key, S, S); g.destroy();
  return key;
}

// Hào quang răng cưa phía sau nhân vật.
export function makeBurst(scene) {
  if (scene.textures.exists('burst')) return;
  const g = scene.make.graphics({ add: false });
  const S = 520, c = S / 2;
  const spiky = (r1, r2, n, col, a) => {
    const p = [];
    for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r2 : r1, t = i * Math.PI / n; p.push(new Phaser.Geom.Point(c + Math.cos(t) * r, c + Math.sin(t) * r)); }
    g.fillStyle(col, a); g.fillPoints(p, true);
  };
  spiky(255, 220, 26, 0xffffff, 0.45);
  spiky(225, 190, 22, 0xfffbe0, 0.9);
  g.fillStyle(0xffffff, 1); g.fillCircle(c, c, 150);
  g.generateTexture('burst', S, S); g.destroy();
}

// Nền trái tim đồng tâm phóng to dần từ tâm ra ngoài, như cảnh mở đầu phim. Vẽ lại mỗi khung hình.
const HEART_PTS = (() => {
  const p = [];
  for (let i = 0; i < 72; i++) {
    const t = i / 72 * Math.PI * 2;
    p.push({ x: 16 * Math.sin(t) ** 3 / 17, y: -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17 });
  }
  return p;
})();
export function heartTunnel(scene, cx, cy, colors, depth = 0) {
  const g = scene.add.graphics().setDepth(depth);
  const pts = HEART_PTS.map(() => new Phaser.Geom.Point());
  const G = 1.45, S0 = 3, MAX = 2600;
  let t = 0;
  g.tick = (dt) => {
    t += dt * 0.0011;
    g.clear();
    const n = colors.length;
    // vòng r có cỡ S0 * G^(t - r); vẽ từ vòng to nhất vào trong
    const rMin = Math.ceil(t - Math.log(MAX / S0) / Math.log(G));
    for (let r = rMin; r <= Math.floor(t) + 1; r++) {
      const s = S0 * Math.pow(G, t - r);
      HEART_PTS.forEach((q, i) => { pts[i].x = cx + q.x * s; pts[i].y = cy + q.y * s; });
      g.fillStyle(colors[((r % n) + n) % n]);
      g.fillPoints(pts, true);
    }
  };
  g.tick(0);
  return g;
}
