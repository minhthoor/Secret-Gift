// Vẽ asset tạm bằng code, theo phong cách nét đen dày, màu phẳng.
const K = 0x000000;
const LW = 4;

function tex(scene, key, w, h, draw) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  draw(g, w, h);
  g.generateTexture(key, w, h);
  g.destroy();
}
function circ(g, x, y, r, c, lw = LW) { g.fillStyle(c); g.fillCircle(x, y, r); g.lineStyle(lw, K); g.strokeCircle(x, y, r); }
function rrect(g, x, y, w, h, r, c, lw = LW) { g.fillStyle(c); g.fillRoundedRect(x, y, w, h, r); g.lineStyle(lw, K); g.strokeRoundedRect(x, y, w, h, r); }
function ell(g, x, y, w, h, c, lw = LW) { g.fillStyle(c); g.fillEllipse(x, y, w, h); g.lineStyle(lw, K); g.strokeEllipse(x, y, w, h); }
function poly(g, pts, c, lw = LW) {
  g.fillStyle(c); g.beginPath(); g.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.closePath(); g.fillPath(); g.lineStyle(lw, K); g.strokePath();
}
function star(g, x, y, r1, r2, c, n = 5, lw = 3, rot = -Math.PI / 2) {
  const p = [];
  for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r2 : r1, a = rot + i * Math.PI / n; p.push(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  poly(g, p, c, lw);
}
function coin(g, face, edge, line) {
  g.fillStyle(edge); g.fillEllipse(32, 36, 46, 46);            // vành dày phía dưới
  g.lineStyle(3, K); g.strokeEllipse(32, 36, 46, 46);
  g.fillStyle(face); g.fillCircle(32, 31, 22);
  g.lineStyle(3, K); g.strokeCircle(32, 31, 22);
  g.lineStyle(2, line); g.strokeCircle(32, 31, 16);
  star(g, 32, 31, 9, 4, edge, 5, 0);
  g.fillStyle(0xffffff, 0.85); g.fillEllipse(23, 22, 9, 5);
}
function shine(g, x, y, r) { g.fillStyle(0xffffff, 0.9); g.fillEllipse(x, y, r, r * 0.6); }

// ---------- Nguyên liệu 64x64 ----------
const ING = {
  // vàng/bạc là đồng xu (vật thể cứng), có vành dày và hình sao dập nổi
  bac(g) { coin(g, 0xdfe3e8, 0xa7adb6, 0x6f7680); },
  vang(g) { coin(g, 0xf7cc3a, 0xd49a12, 0x8a5a00); },
  caphe(g) { ell(g, 32, 32, 30, 40, 0x6b3e1e); g.lineStyle(3, 0x2b160a); g.beginPath(); g.moveTo(32, 14); g.lineTo(29, 26); g.lineTo(35, 38); g.lineTo(32, 50); g.strokePath(); },
  // Utu: đồ uống "chua ít ngọt" -> lát chanh
  chanh(g) { circ(g, 32, 32, 22, 0x8bc34a); g.fillStyle(0xf3f7c8); g.fillCircle(32, 32, 17); g.lineStyle(3, 0xc5d86d); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.lineBetween(32, 32, 32 + Math.cos(a) * 16, 32 + Math.sin(a) * 16); } g.fillStyle(0xf3f7c8); g.fillCircle(32, 32, 4); g.lineStyle(LW, K); g.strokeCircle(32, 32, 22); },
  // Thổ: matcha latte
  matcha(g) { rrect(g, 14, 22, 36, 34, 6, 0xffffff); g.lineStyle(LW, K); g.strokeCircle(52, 38, 7); ell(g, 32, 22, 36, 12, 0x8cbf4a, 3); g.lineStyle(2, 0xf4f2d8); g.beginPath(); g.moveTo(26, 22); g.lineTo(32, 18); g.lineTo(38, 22); g.strokePath(); g.lineBetween(32, 18, 32, 26); g.fillStyle(0x8cbf4a); g.fillRect(18, 34, 28, 6); },
  // Vy: "trà gì có đá" -> viên đá
  da(g) { g.fillStyle(0xdff4ff); g.lineStyle(LW, K); const f = [14, 22, 40, 14, 52, 26, 52, 48, 26, 56, 14, 44]; g.beginPath(); g.moveTo(f[0], f[1]); for (let i = 2; i < f.length; i += 2) g.lineTo(f[i], f[i + 1]); g.closePath(); g.fillPath(); g.strokePath(); g.lineStyle(3, K); g.lineBetween(14, 22, 26, 32); g.lineBetween(26, 32, 52, 26); g.lineBetween(26, 32, 26, 56); g.fillStyle(0xb8e3fa); g.fillTriangle(27, 34, 50, 28, 50, 47); g.fillStyle(0xffffff, 0.9); g.fillEllipse(22, 26, 8, 4); g.fillEllipse(38, 44, 5, 10); },
  // Ben: trà trái cây -> quả dâu
  dau(g) { g.fillStyle(0xe8364f); g.lineStyle(LW, K); g.beginPath(); g.moveTo(32, 58); g.lineTo(12, 30); g.arc(22, 26, 11, Math.PI * 0.85, Math.PI * 1.75); g.arc(42, 26, 11, Math.PI * 1.25, Math.PI * 0.15); g.closePath(); g.fillPath(); g.strokePath(); g.fillStyle(0xfff0a0); [[24, 32], [36, 30], [30, 42], [40, 40], [22, 42], [32, 50]].forEach(([x, y]) => g.fillEllipse(x, y, 3, 5)); poly(g, [20, 18, 26, 10, 32, 16, 38, 10, 44, 18, 32, 22], 0x5cb85c, 3); },
  raumeo(g) {
    poly(g, [26, 30, 38, 30, 32, 38], 0xff9eb5, 3);
    g.lineStyle(3, K);
    [[-1], [1]].forEach(([s]) => { for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(32 + s * 8, 34 + i * 4); g.lineTo(32 + s * 28, 30 + i * 9); g.strokePath(); } });
  },
  longvu(g) { g.fillStyle(0x8fd3ff); g.fillEllipse(32, 30, 22, 46); g.lineStyle(LW, K); g.strokeEllipse(32, 30, 22, 46); g.lineStyle(3, K); g.lineBetween(30, 10, 36, 58); g.lineStyle(2, 0x3b8fc4); for (let i = 0; i < 4; i++) { g.lineBetween(32, 18 + i * 8, 24, 14 + i * 8); g.lineBetween(33, 20 + i * 8, 41, 16 + i * 8); } },
  // Utu: muốn làm chuồn chuồn -> cánh chuồn chuồn
  chuonchuon(g) { g.fillStyle(0xd8f4ff, 0.9); g.lineStyle(3, K); [[18, 22, -0.5], [46, 22, 0.5], [20, 36, 0.4], [44, 36, -0.4]].forEach(([x, y, r]) => { g.save && 0; const pts = []; for (let i = 0; i < 20; i++) { const t = i / 20 * Math.PI * 2, ex = Math.cos(t) * 15, ey = Math.sin(t) * 6; pts.push({ x: x + ex * Math.cos(r) - ey * Math.sin(r), y: y + ex * Math.sin(r) + ey * Math.cos(r) }); } g.fillPoints(pts, true); g.strokePoints(pts, true); }); rrect(g, 28, 14, 8, 42, 4, 0x3f8fd8, 3); circ(g, 32, 14, 6, 0x2f6fb8, 3); },
  // Ben: con cá -> vảy cá
  vayca(g) { g.lineStyle(3, K); for (let r = 0; r < 3; r++) for (let c = 0; c < 3 - (r === 2 ? 1 : 0); c++) { const x = 18 + c * 14 + (r % 2 ? 7 : 0), y = 18 + r * 13; g.fillStyle([0x7fd6d0, 0x5bb8c9, 0x3f97b3][r]); g.slice(x, y, 10, 0, Math.PI, false); g.fillPath(); g.beginPath(); g.arc(x, y, 10, 0, Math.PI, false); g.strokePath(); } g.fillStyle(0xffffff, 0.8); g.fillEllipse(20, 22, 6, 3); },
  taycam(g) { rrect(g, 8, 20, 48, 26, 12, 0x6a6af0); g.fillStyle(K); g.fillRect(16, 31, 12, 4); g.fillRect(20, 27, 4, 12); circ(g, 42, 29, 3, 0xff5f5f, 2); circ(g, 48, 36, 3, 0x5fd35f, 2); },
  // Thổ: ngày nghỉ ngủ bù -> gối ngủ
  goi(g) { rrect(g, 8, 22, 48, 28, 12, 0xf3f0ff); g.lineStyle(2, 0xb9b0e8); g.lineBetween(14, 36, 50, 36); g.lineStyle(3, 0x6a5acd); g.beginPath(); g.moveTo(40, 6); g.lineTo(50, 6); g.lineTo(40, 16); g.lineTo(50, 16); g.strokePath(); },
  // Vy: ngày nghỉ dọn nhà -> cây chổi
  choi(g) { g.lineStyle(7, K); g.lineBetween(44, 6, 32, 34); g.lineStyle(4, 0xc98b4b); g.lineBetween(44, 6, 32, 34); poly(g, [24, 32, 40, 38, 40, 58, 12, 50], 0xf2c14e); g.lineStyle(2, 0xb8860b); g.lineBetween(30, 40, 22, 54); g.lineBetween(36, 42, 32, 57); g.lineBetween(24, 38, 16, 50); rrect(g, 22, 30, 20, 8, 2, 0xe05a5a, 3); },
  // Utu: ngày nghỉ đi ăn sáng ngoài quán -> tô và đôi đũa
  ansang(g) { g.lineStyle(5, K); g.lineBetween(36, 8, 50, 36); g.lineBetween(44, 6, 54, 34); g.lineStyle(3, 0xd9a35c); g.lineBetween(36, 8, 50, 36); g.lineBetween(44, 6, 54, 34); g.fillStyle(0xffffff); g.slice(32, 34, 24, 0, Math.PI, false); g.fillPath(); g.lineStyle(LW, K); g.beginPath(); g.arc(32, 34, 24, 0, Math.PI, false); g.closePath(); g.strokePath(); g.lineStyle(3, 0x4aa8e8); g.lineBetween(12, 44, 52, 44); g.fillStyle(0xf3e3b5); g.fillEllipse(32, 34, 40, 6); },
  // Ben: ngày nghỉ xem phim -> hộp bắp rang
  bap(g) { [[20, 18], [30, 12], [40, 16], [26, 22], [36, 22], [46, 22], [16, 24]].forEach(([x, y]) => circ(g, x, y, 7, 0xfff6d6, 3)); poly(g, [12, 26, 52, 26, 46, 58, 18, 58], 0xffffff); g.fillStyle(0xe8364f); g.fillRect(19, 28, 6, 28); g.fillRect(31, 28, 6, 28); g.fillRect(42, 28, 4, 28); g.lineStyle(LW, K); g.strokePoints([{ x: 12, y: 26 }, { x: 52, y: 26 }, { x: 46, y: 58 }, { x: 18, y: 58 }], true); },
  nang(g) { g.lineStyle(4, 0xffa500); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.lineBetween(32 + Math.cos(a) * 18, 32 + Math.sin(a) * 18, 32 + Math.cos(a) * 28, 32 + Math.sin(a) * 28); } circ(g, 32, 32, 14, 0xffd84a); },
  mua(g) { poly(g, [32, 8, 46, 34, 46, 40, 40, 50, 32, 54, 24, 50, 18, 40, 18, 34], 0x5ab4ff); shine(g, 26, 38, 6); },
  hoanghon(g) { g.fillStyle(0xff7b54); g.slice(32, 42, 20, Math.PI, 0, false); g.fillPath(); g.lineStyle(LW, K); g.beginPath(); g.arc(32, 42, 20, Math.PI, 0, false); g.closePath(); g.strokePath(); g.lineStyle(4, 0xffb26b); g.lineBetween(8, 48, 56, 48); g.lineStyle(3, 0xd94f70); g.lineBetween(14, 54, 50, 54); },
  sao(g) { star(g, 26, 28, 16, 7, 0xfff27a); star(g, 46, 44, 9, 4, 0xfff27a, 5, 2); star(g, 18, 48, 6, 3, 0xffffff, 5, 2); },
  tuyet(g) { g.lineStyle(6, K); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; g.lineBetween(32 - Math.cos(a) * 22, 32 - Math.sin(a) * 22, 32 + Math.cos(a) * 22, 32 + Math.sin(a) * 22); } g.lineStyle(3, 0xe8f6ff); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; g.lineBetween(32 - Math.cos(a) * 21, 32 - Math.sin(a) * 21, 32 + Math.cos(a) * 21, 32 + Math.sin(a) * 21); } circ(g, 32, 32, 5, 0xe8f6ff, 2); },
};

// ---------- Đồ chứa 80x80 ----------
const CONT = {
  // màu theo mẫu màn lab của Thổ: bệ hồng, hũ kem nắp hồng, hộp kính nắp xanh, hộp cam hình thang, bình tròn trắng
  tray(g) { rrect(g, 4, 50, 72, 10, 2, 0xc93a72); rrect(g, 10, 58, 60, 18, 2, 0xe0548c); },
  jar(g) { rrect(g, 10, 18, 60, 58, 12, 0xf4f2c8); rrect(g, 20, 6, 40, 14, 3, 0xe9a7b4); g.fillStyle(0xffffff, 0.8); g.fillRoundedRect(16, 26, 5, 30, 3); },
  glass(g) { rrect(g, 8, 16, 64, 58, 2, 0xf4f2c8); rrect(g, 4, 6, 72, 12, 2, 0x7cc6dd); },
  box(g) { poly(g, [4, 76, 76, 76, 68, 18, 12, 18], 0xe98e5c); poly(g, [12, 18, 68, 18, 62, 8, 18, 8], 0xf0a6a0); g.fillStyle(0xffffff, 0.35); g.fillEllipse(40, 14, 22, 5); },
  flask(g) { g.fillStyle(0xffffff); g.fillCircle(40, 50, 27); g.fillRect(31, 6, 18, 24); g.lineStyle(LW, K); g.beginPath(); g.moveTo(31, 6); g.lineTo(31, 25); g.arc(40, 50, 27, Phaser.Math.DegToRad(-110), Phaser.Math.DegToRad(-70), true); g.lineTo(49, 6); g.strokePath(); },
};

// ---------- Đồ ăn 64x64 ----------
const FOOD = {
  gingerbread(g) { circ(g, 32, 16, 10, 0xc07a3a); rrect(g, 20, 24, 24, 26, 8, 0xc07a3a); circ(g, 16, 32, 6, 0xc07a3a); circ(g, 48, 32, 6, 0xc07a3a); circ(g, 24, 52, 6, 0xc07a3a); circ(g, 40, 52, 6, 0xc07a3a); g.fillStyle(0xc07a3a); g.fillRect(22, 26, 20, 26); g.fillStyle(0xffffff); g.fillCircle(32, 32, 2); g.fillCircle(32, 40, 2); g.fillStyle(K); g.fillCircle(28, 14, 2); g.fillCircle(36, 14, 2); },
  candycane(g) { g.lineStyle(14, K); g.beginPath(); g.arc(36, 20, 10, Math.PI, 0, false); g.moveTo(26, 20); g.lineTo(26, 58); g.strokePath(); g.lineStyle(8, 0xffffff); g.beginPath(); g.arc(36, 20, 10, Math.PI, 0, false); g.moveTo(26, 20); g.lineTo(26, 58); g.strokePath(); g.lineStyle(8, 0xe23b3b); for (let y = 26; y < 56; y += 10) g.lineBetween(26, y, 26, y + 4); g.beginPath(); g.arc(36, 20, 10, Math.PI * 1.25, Math.PI * 1.5, false); g.strokePath(); g.beginPath(); g.arc(36, 20, 10, Math.PI * 1.8, Math.PI * 1.95, false); g.strokePath(); },
  milk(g) { rrect(g, 14, 20, 30, 36, 6, 0xff6b6b); g.lineStyle(LW, K); g.strokeCircle(48, 36, 8); g.fillStyle(0xffffff); g.fillEllipse(29, 22, 26, 8); g.lineStyle(2, 0xdddddd); g.beginPath(); g.moveTo(24, 14); g.lineTo(26, 8); g.moveTo(34, 14); g.lineTo(32, 6); g.strokePath(); },
  // Ben: bún bò
  bunbo(g) { g.fillStyle(0xd9542b); g.fillEllipse(32, 30, 50, 12); g.lineStyle(3, 0xf7ecd2); for (let i = 0; i < 4; i++) g.lineBetween(14 + i * 10, 30, 22 + i * 10, 14); g.fillStyle(0xffffff); g.slice(32, 30, 26, 0, Math.PI, false); g.fillPath(); g.lineStyle(LW, K); g.beginPath(); g.arc(32, 30, 26, 0, Math.PI, false); g.closePath(); g.strokePath(); g.lineStyle(3, 0x4aa8e8); g.lineBetween(10, 40, 54, 40); circ(g, 20, 28, 4, 0x8b4a2b, 2); circ(g, 42, 27, 3, 0xe8364f, 2); g.fillStyle(0x5cb85c); g.fillCircle(32, 26, 3); },
  banhmi(g) { ell(g, 32, 34, 56, 24, 0xe0a050); g.lineStyle(3, 0xa86a20); for (let i = 0; i < 3; i++) g.lineBetween(16 + i * 12, 30, 24 + i * 12, 26); g.fillStyle(0x5cb85c); g.fillRect(14, 38, 36, 3); },
  // Vy: ghẹ
  ghe(g) { g.lineStyle(4, K); [[-1], [1]].forEach(([d]) => { for (let i = 0; i < 3; i++) g.lineBetween(32 + d * 14, 40 + i * 4, 32 + d * 28, 44 + i * 6); }); g.lineStyle(3, 0xe8542b); [[-1], [1]].forEach(([d]) => { for (let i = 0; i < 3; i++) g.lineBetween(32 + d * 14, 40 + i * 4, 32 + d * 27, 44 + i * 6); }); circ(g, 14, 18, 8, 0xe8542b, 3); circ(g, 50, 18, 8, 0xe8542b, 3); g.lineStyle(3, K); g.lineBetween(18, 26, 24, 34); g.lineBetween(46, 26, 40, 34); ell(g, 32, 40, 40, 24, 0xe8542b); circ(g, 26, 32, 3, 0xffffff, 2); circ(g, 38, 32, 3, 0xffffff, 2); g.fillStyle(0xffa27a); g.fillEllipse(32, 44, 20, 6); },
  // Thổ: gà rán
  garan(g) { g.lineStyle(LW, K); g.fillStyle(0xd98b3a); g.beginPath(); g.moveTo(30, 40); g.arc(28, 26, 18, Math.PI * 0.6, Math.PI * 2.25); g.closePath(); g.fillPath(); g.strokePath(); g.fillStyle(0xb8661f); [[22, 20], [32, 16], [28, 30], [38, 26]].forEach(([x, y]) => g.fillCircle(x, y, 3)); rrect(g, 34, 38, 8, 14, 3, 0xfff6e6, 3); circ(g, 40, 54, 5, 0xfff6e6, 3); circ(g, 46, 50, 5, 0xfff6e6, 3); },
  // Đạt: mì (tô mì, đũa nhấc sợi)
  mi(g) { g.lineStyle(5, K); g.lineBetween(38, 4, 46, 30); g.lineBetween(46, 4, 50, 30); g.lineStyle(3, 0xd9a35c); g.lineBetween(38, 4, 46, 30); g.lineBetween(46, 4, 50, 30); g.lineStyle(3, 0xf3d27a); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(40 + i, 12); g.lineTo(36 + i * 2, 20); g.lineTo(42 + i, 28); g.strokePath(); } g.fillStyle(0xf3d27a); g.fillEllipse(32, 32, 48, 10); g.fillStyle(0xffffff); g.slice(32, 32, 26, 0, Math.PI, false); g.fillPath(); g.lineStyle(LW, K); g.beginPath(); g.arc(32, 32, 26, 0, Math.PI, false); g.closePath(); g.strokePath(); g.lineStyle(3, 0xe8364f); g.lineBetween(10, 42, 54, 42); circ(g, 22, 30, 4, 0xf28c28, 2); g.fillStyle(0x5cb85c); g.fillCircle(30, 29, 3); },
};

export function buildArt(scene) {
  // icon thật của Thổ (assets/ing_*.webp) được nạp sẵn, chỉ vẽ bằng code khi thiếu
  Object.entries(ING).forEach(([k, f]) => { if (!scene.textures.exists('ing_' + k)) tex(scene, 'ing_' + k, 64, 64, f); });
  Object.entries(CONT).forEach(([k, f]) => { if (!scene.textures.exists('cont_' + k)) tex(scene, 'cont_' + k, 80, 80, f); });
  Object.entries(FOOD).forEach(([k, f]) => tex(scene, 'food_' + k, 64, 64, f));

  // Hạt tuyết, kim tuyến, bọt, khói
  tex(scene, 'dot', 16, 16, g => { g.fillStyle(0xffffff); g.fillCircle(8, 8, 7); });
  tex(scene, 'spark', 24, 24, g => star(g, 12, 12, 11, 4, 0xfff27a, 4, 2));
  tex(scene, 'bubble', 40, 40, g => { g.fillStyle(0xffffff, 0.75); g.fillCircle(20, 20, 17); g.lineStyle(3, 0x7fc8ff); g.strokeCircle(20, 20, 17); g.fillStyle(0xffffff); g.fillCircle(13, 13, 4); });
  tex(scene, 'smoke', 64, 64, g => { g.fillStyle(0xffffff, 0.85); g.fillCircle(32, 32, 30); });
  tex(scene, 'drop', 12, 20, g => { g.fillStyle(0x7fd0ff); g.fillEllipse(6, 12, 8, 14); });
  tex(scene, 'dirt', 30, 22, g => { g.fillStyle(0x7a5230, 0.85); g.fillEllipse(15, 11, 28, 18); g.fillStyle(0x5a3a20, 0.85); g.fillCircle(9, 8, 4); });
  tex(scene, 'fly', 24, 18, g => { g.fillStyle(0xffffff, 0.8); g.fillEllipse(8, 5, 10, 8); g.fillEllipse(16, 5, 10, 8); g.fillStyle(K); g.fillCircle(12, 11, 5); });
  tex(scene, 'cloud', 120, 70, g => { g.fillStyle(0x8a94a6); [[30, 40, 22], [55, 28, 26], [82, 38, 22], [60, 46, 22]].forEach(([x, y, r]) => g.fillCircle(x, y, r)); g.lineStyle(3, K); [[30, 40, 22], [55, 28, 26], [82, 38, 22]].forEach(([x, y, r]) => g.strokeCircle(x, y, r)); g.fillStyle(0x8a94a6); g.fillRect(28, 40, 56, 24); });
  tex(scene, 'heart', 32, 30, g => { g.fillStyle(0xff4f8b); g.fillCircle(10, 10, 9); g.fillCircle(22, 10, 9); g.fillTriangle(2, 13, 30, 13, 16, 28); });

  // Mũ len (Em bé) và mũ Noel (Phiên bản Noel tạm)
  tex(scene, 'beanie', 200, 120, g => { g.fillStyle(0x4fb0ff); g.slice(100, 110, 88, Math.PI, 0, false); g.fillPath(); g.lineStyle(6, K); g.beginPath(); g.arc(100, 110, 88, Math.PI, 0, false); g.strokePath(); rrect(g, 6, 92, 188, 26, 12, 0xffffff, 6); circ(g, 100, 18, 16, 0xffffff, 6); });
  tex(scene, 'santa', 220, 170, g => { poly(g, [20, 140, 200, 140, 150, 40, 190, 30], 0xe23b3b, 6); rrect(g, 6, 124, 208, 36, 16, 0xffffff, 6); circ(g, 192, 30, 18, 0xffffff, 6); });

  // NPC người qua đường
  tex(scene, 'npc', 300, 400, g => {
    rrect(g, 105, 250, 90, 100, 30, 0x9aa5b1, 8);
    circ(g, 120, 370, 18, 0x555555, 8); circ(g, 180, 370, 18, 0x555555, 8);
    circ(g, 150, 150, 120, 0xffd9b8, 8);
    g.fillStyle(0x6b4a2a); g.slice(150, 150, 122, Math.PI * 1.05, Math.PI * 1.95, false); g.fillPath();
    g.lineStyle(8, K); g.beginPath(); g.arc(150, 150, 120, Math.PI * 1.05, Math.PI * 1.95, false); g.strokePath();
    g.fillStyle(K); g.fillCircle(110, 160, 10); g.fillCircle(190, 160, 10);
    g.lineStyle(6, K); g.lineBetween(130, 210, 170, 210);
  });

  // Ống khói và kẹo gậy cho Flappy (vẽ theo chiều cao lớn rồi cắt bằng crop)
  tex(scene, 'chimney', 110, 900, g => {
    g.fillStyle(0xb5452b); g.fillRect(8, 30, 94, 870); g.lineStyle(5, K); g.strokeRect(8, 30, 94, 870);
    g.lineStyle(3, 0x7a2a18); for (let y = 60; y < 900; y += 26) { g.lineBetween(8, y, 102, y); const o = (y / 26) % 2 ? 30 : 60; g.lineBetween(o, y, o, y + 26); }
    rrect(g, 0, 10, 110, 34, 8, 0xc9553a, 5);
    g.fillStyle(0xffffff); g.fillRoundedRect(-2, 0, 114, 22, 10); g.lineStyle(4, K); g.strokeRoundedRect(-2, 0, 114, 22, 10);
  });
  tex(scene, 'cane', 110, 900, g => {
    g.fillStyle(0xffffff); g.fillRect(25, 0, 60, 900); g.lineStyle(5, K); g.strokeRect(25, 0, 60, 900);
    g.fillStyle(0xe23b3b); for (let y = -60; y < 900; y += 50) { g.beginPath(); g.moveTo(25, y); g.lineTo(85, y + 30); g.lineTo(85, y + 52); g.lineTo(25, y + 22); g.closePath(); g.fillPath(); }
    g.lineStyle(5, K); g.strokeRect(25, 0, 60, 900);
    rrect(g, 15, 878, 80, 22, 10, 0xe23b3b, 5);
  });
}

export { star, rrect, circ, poly, ell };
