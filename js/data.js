// Dữ liệu game. Sửa ở đây để đổi nội dung mà không cần đụng code.
// LƯU Ý: nguyên liệu, công thức, đồ ăn và lời chúc bên dưới là DỮ LIỆU TẠM cho bản chơi thử.
// Thay bằng dữ liệu thật khi có kết quả form.

export const W = 540, H = 960;

export const CHARACTERS = {
  // img: hình v1 (bóng đen đầu game, màn kết quả). fly: _2 (Flappy). stages: ảnh 3 giai đoạn nuôi (_4, _3, _6).
  // Thổ và Utu chưa có _3 nên giai đoạn 2 tạm dùng hình v1.
  tho: { name: 'Thổ', img: 'tho', fly: 'tho_fly', stages: ['tho_s1', 'tho', 'tho_s3'], headX: 0.5, headY: 0.04, hatW: 0.62 },
  utu: { name: 'Utu', img: 'utu', fly: 'utu_fly', stages: ['utu_s1', 'utu', 'utu_s3'], headX: 0.55, headY: 0.03, hatW: 0.5 },
  vy:  { name: 'Vy',  img: 'vy',  fly: 'vy_fly', stages: ['vy_s1', 'vy_s2', 'vy_s3'], headX: 0.46, headY: 0.06, hatW: 0.55 },
  ben: { name: 'Ben', img: 'ben', fly: 'ben_fly', stages: ['ben_s1', 'ben_s2', 'ben_s3'], headX: 0.5, headY: 0.04, hatW: 0.62 },
  dat: { name: 'Đạt', img: 'dat', fly: 'dat_fly', stages: ['dat_s1', 'dat_s2', 'dat_s3'], headX: 0.55, headY: 0.05, hatW: 0.6 },
};
export const CHAR_IDS = ['tho', 'utu', 'vy', 'ben', 'dat'];

// 5 nhóm nguyên liệu. Không hiện chữ trong game, tên chỉ để đọc code.
export const GROUPS = [
  { id: 'g1', container: 'tray',  items: [
    { id: 'bac', name: 'Hạt châu bạc' }, { id: 'vang', name: 'Hạt châu vàng' } ] },
  { id: 'g2', container: 'jar',   items: [
    { id: 'caphe', name: 'Hạt cà phê' }, { id: 'chanh', name: 'Lát chanh' }, { id: 'matcha', name: 'Ly matcha' },
    { id: 'da', name: 'Viên đá' }, { id: 'dau', name: 'Quả dâu' } ] },
  { id: 'g3', container: 'glass', items: [
    { id: 'raumeo', name: 'Râu mèo' }, { id: 'longvu', name: 'Lông vũ' },
    { id: 'chuonchuon', name: 'Cánh chuồn chuồn' }, { id: 'vayca', name: 'Vảy cá' } ] },
  { id: 'g4', container: 'box',   items: [
    { id: 'taycam', name: 'Nút tay cầm' }, { id: 'choi', name: 'Cây chổi' },
    { id: 'ansang', name: 'Tô ăn sáng' }, { id: 'goi', name: 'Gối ngủ' }, { id: 'bap', name: 'Bắp rang' } ] },
  { id: 'g5', container: 'flask', items: [
    { id: 'nang', name: 'Tia nắng' }, { id: 'mua', name: 'Giọt mưa' },
    { id: 'hoanghon', name: 'Mảnh hoàng hôn' }, { id: 'sao', name: 'Bụi sao' },
    { id: 'tuyet', name: 'Bông tuyết' } ] },
];

// Công thức TẠM (thứ tự nhóm 1 → 5).
export const RECIPES = {
  tho: ['bac',  'matcha',   'raumeo', 'goi',     'hoanghon'],  // theo form của Thổ
  utu: ['bac',  'chanh',    'chuonchuon', 'ansang', 'nang'], // theo form của Utu
  vy:  ['bac',  'da',       'raumeo', 'choi',    'mua'],  // theo form của Vy
  ben: ['vang', 'dau',      'vayca',  'bap',     'mua'],  // theo form của Ben
  dat: ['bac',  'caphe',    'raumeo', 'bap',     'mua'],  // theo form của Đạt
};

// Màu phòng nuôi theo theme nhân vật (tường, sọc trang trí, khung trên, bảng nút, rèm, thảm 3 vòng).
export const ROOMS = {
  tho: { wall: 0xdcdcdc, stripe: 0xf4f4f4, hud: 0x222222, panel: 0xf2f2f2, curtain: 0x3a3a3a, rug: [0x222222, 0xffffff, 0x9a9a9a] },
  utu: { wall: 0xfff0c2, stripe: 0xfffae6, hud: 0x8cc6f5, panel: 0xffe3e8, curtain: 0xff9aa2, rug: [0x9ad0ff, 0xfff6c8, 0xff9aa2] },
  vy:  { wall: 0xc4b0e2, stripe: 0xe2d8f2, hud: 0x5b3a8c, panel: 0xe4dcf0, curtain: 0x7a5aa6, rug: [0x3b1f5e, 0xd5d8e0, 0xa77bdb] },
  ben: { wall: 0xffe39a, stripe: 0xfff3c8, hud: 0xe9b93a, panel: 0xfff1c6, curtain: 0xe8a93c, rug: [0xe9b93a, 0xffffff, 0xf7a8b8] },
  dat: { wall: 0xc45d6d, stripe: 0xd9838f, hud: 0x7b1e2e, panel: 0xf3c9cf, curtain: 0x8e2438, rug: [0x7b1e2e, 0xf6e0c0, 0xd9838f] },
};

export const THEMES = {
  lab: { bg: 0xffd23f, bg2: 0xf5b82e, panel: 0xffffff, btn: 0xff5fa2, btnText: 0xffffff, text: 0x1d2a44, beam: 0xffffff,
         heartBg: 0xffd23f, hearts: [0xffffff], trail: [0xffffff], rings: [0xf5b82e, 0xfff3c4, 0xffd23f] },
  vy:  { bg: 0x3b1f5e, bg2: 0x2a1545, panel: 0xd5d8e0, btn: 0xd5d8e0, btnText: 0x1a1a1a, text: 0xffffff, beam: 0xa77bdb,
         heartBg: 0x3b1f5e, hearts: [0xa77bdb, 0xd5d8e0], trail: [0xb48be0], rings: [0x5b2f8e, 0xe4e6ee, 0xa77bdb] },
  utu: { bg: 0xfff3df, bg2: 0xffe2b8, panel: 0xffffff, btn: 0x9ad0ff, btnText: 0x23324a, text: 0x333333, beam: 0x9ad0ff,
         btns: [0xff9aa2, 0xffe08a, 0x9ad0ff, 0xff9aa2],
         heartBg: 0xfff3df, hearts: [0xff9aa2, 0xffe08a, 0x9ad0ff], trail: [0xff9aa2, 0xffe08a, 0x9ad0ff], rings: [0xff9aa2, 0xfff3df, 0xffe08a, 0xfff3df, 0x9ad0ff, 0xfff3df] },
  tho: { bg: 0xffffff, bg2: 0xe6e6e6, panel: 0x111111, btn: 0x111111, btnText: 0xffffff, text: 0x111111, beam: 0xffffff,
         heartBg: 0xffffff, hearts: [0x111111], trail: [0xffffff, 0x111111], rings: [0x111111, 0xffffff, 0x8a8a8a, 0xffffff] },
  dat: { bg: 0x6d1a2b, bg2: 0x4f1220, panel: 0xf6e7c8, btn: 0xf6e7c8, btnText: 0x4f1220, text: 0xf6e7c8, beam: 0xd23a5a,
         heartBg: 0x6d1a2b, hearts: [0xd23a5a, 0xf6e7c8], trail: [0xd23a5a], rings: [0x8e2238, 0xf6e7c8, 0xd23a5a] },
  ben: { bg: 0xffe48a, bg2: 0xf5cf5c, panel: 0xfff6d6, btn: 0x8a5a2b, btnText: 0xfff6d6, text: 0x5a3a1a, beam: 0xffd84a,
         heartBg: 0xffe48a, hearts: [0xfff6d6, 0x8a5a2b], trail: [0xffd84a], rings: [0xe9b949, 0xfff6d6, 0xffe48a] },
};

// Đồ ăn TẠM: 3 món Noel + 5 món giả cho món yêu thích của 5 người.
export const FOODS = [
  { id: 'gingerbread', name: 'Bánh gừng', value: 20 },
  { id: 'candycane', name: 'Kẹo gậy', value: 10 },
  { id: 'milk', name: 'Sữa nóng', value: 15 },
  { id: 'bunbo', name: 'Bún bò', value: 35 }, // Ben,
  { id: 'banhmi', name: 'Bánh mì', value: 30 }, // món Utu ăn cả tuần không chán
  { id: 'ghe', name: 'Ghẹ', value: 40 }, // Vy: ghẹ với ốc,
  { id: 'garan', name: 'Gà rán', value: 30 }, // Thổ,
  { id: 'mi', name: 'Mì', value: 25 }, // Đạt: tất cả thể loại mì
];

export const WISHES = {
  tho: 'Năm 2027 chúc Thổ việc trơn tru, tiền về đều, game làm ra không bug. Cuối tuần ngủ bù cho đã, chiều ngắm hoàng hôn, tối gà rán. ☕🌅🎄',
  utu: 'Chúc Utu năm mới ngủ đủ 8 tiếng mỗi ngày, thức dậy vì đã ngủ đủ chứ không phải vì báo thức. Thứ duy nhất khiến Utu mất ngủ là nghĩ xem có quá nhiều tiền thì nên tiêu như thế nào. 😴💰🎄',
  vy:  'Chúc Vy một năm mới bận rộn với việc đóng đơn và đóng vali. Sáng check doanh thu, chiều check-in sân bay, tối check xem mai đi đâu chơi tiếp. 🧳✈️🎁',
  ben: 'Mong năm sau tụi mình vẫn đón Giáng Sinh với nhau nha, vẫn ngồi lê đôi mách, vẫn cười mấy chuyện vô tri á. Chỉ khác là lúc đó Ben ngồi ở một nước khác rồi, có một công việc thiệt xịn bên bển nè. 🎄🌍✨',
  dat: 'Chúc Đạt năm mới chân đi không mỏi, ví tiền không vơi, xin phép là được duyệt, rủ rê là có người đi, lịch đi chơi kín hơn lịch họp. 🎅🎒🎉',
};

// Thông số nuôi thú (giây).
export const PET = {
  start: 70,
  decay: { hunger: 3, clean: 4, fun: 3.5, brain: 5 }, // mỗi X giây giảm 1 điểm
  growThreshold: 40,
  // tốc độ lớn: mọi nhu cầu ở mức xanh (>= 60) thì nhanh, có nhu cầu đỏ (< 30) thì rất chậm, còn lại chậm vừa
  growRate: { good: 1.6, ok: 0.6, bad: 0.15 }, greenAt: 60, redAt: 30,
  stages: [0, 75, 200], // rút ngắn 1/2 so với GDD (150, 400)
  feedRefuse: 90,
  playBase: 15, playPerPoint: 5, playHungerCost: 10,
  workPerTap: 2, workTaps: 15,
};

// Thông số Flappy, tính theo H (chiều cao) và W (chiều rộng).
export const FLAPPY = {
  gravity: 2.5, flap: 0.8, speed: 0.3, gap: 0.28, spacing: 0.6, hitbox: 0.8,
};

// Thông tin nhân vật trong Sổ sưu tập: một đoạn văn ngắn tả người đó, viết từ câu trả lời form.
export const CHAR_INFO = {
  tho: 'Một con mèo mùa thu: ngày nghỉ chỉ muốn cuộn tròn ngủ bù, chiều dậy ngồi ngắm hoàng hôn với ly matcha. Đói thì gà rán, vui thì bật nguyên playlist ATVNCG.',
  utu: 'Một con chuồn chuồn dậy sớm: bay ra quán ăn sáng lúc nắng còn non, ổ bánh mì ngày nào cũng được. Cái gì cũng thích chua chua, ngọt thì một chút thôi.',
  vy:  'Một con mèo mê ngày đông mưa rả rích, vậy mà rảnh là xắn tay dọn nhà. Trà thì phải có đá, mâm thì phải có ghẹ với ốc, micro thì phải là Haru Haru.',
  ben: 'Một con cá thích ngày mưa: trời càng rả rích càng hợp nằm xem phim. Bên cạnh luôn có ly trà trái cây, và tô bún bò ăn cả tuần không chán.',
  dat: 'Một con mèo mùa hạ: tỉnh táo nhờ ly Americano, rảnh là nằm xem phim nghe mưa rả rích. Mì loại nào cũng chiều, còn bài karaoke tủ thì nhiều quá hông nhớ nổi.',
};

// Sự kiện ngẫu nhiên khi Làm việc. tag: office (gõ máy tính), sew (Vy may túi), any (ai cũng gặp).
// effect: cộng trừ chỉ số hunger, clean, fun, brain.
// Sự kiện khi Làm việc. tag = id nhân vật (5 câu riêng theo nghề) hoặc 'any' (3 câu dùng chung).
// Vy may túi; Utu làm 3D, sân khấu; Đạt thiết kế sự kiện; Ben graphic design, branding; Thổ game design.
export const WORK_EVENTS = [
  // ----- Dùng chung -----
  { tag: 'any', q: 'Bạn thân rủ đi trà sữa giữa giờ. Bạn sẽ:', options: [
    { a: 'Đi luôn', r: 'Trà sữa ngon, việc thì chờ đó.', effect: { fun: 15, brain: -5 } },
    { a: 'Nhờ mua hộ một ly', r: 'Vừa có trà sữa, vừa làm xong việc.', effect: { fun: 5, brain: 5, hunger: 5 } },
    { a: 'Từ chối, đang tập trung', r: 'Năng suất tăng vọt.', effect: { brain: 10 } } ] },
  { tag: 'any', q: 'Wifi rớt mạng đúng lúc đang gửi file. Bạn sẽ:', options: [
    { a: 'Phát 4G từ điện thoại', r: 'Gửi xong, hết sạch data.', effect: { brain: 5, fun: -3 } },
    { a: 'Ra quán cà phê ngồi làm', r: 'Đổi gió, đầu óc sáng hẳn.', effect: { brain: 5, fun: 5 } },
    { a: 'Coi như trời cho nghỉ', r: 'Nằm lướt điện thoại... à quên, mất mạng.', effect: { fun: 5, brain: -5 } } ] },
  { tag: 'any', q: 'Đã 2 giờ chiều mà chưa ăn trưa. Bạn sẽ:', options: [
    { a: 'Làm nốt rồi ăn', r: 'Xong việc, bụng réo vang phòng.', effect: { brain: 8, hunger: -10 } },
    { a: 'Gọi đồ ăn giao tận nơi', r: 'Vừa ăn vừa làm, ngon lành.', effect: { hunger: 15, brain: 3 } },
    { a: 'Ăn vặt cầm hơi', r: 'Bánh quy Noel cứu một bàn thua.', effect: { hunger: 8, fun: 3 } } ] },

  // ----- Vy: may túi -----
  { tag: 'vy', q: 'Khách đặt gấp 10 chiếc túi, giao trước Noel. Bạn sẽ:', options: [
    { a: 'Nhận hết, thức xuyên đêm', r: 'Xong 10 túi, mắt như gấu trúc.', effect: { brain: 10, fun: -10 } },
    { a: 'Nhận 5 cái thôi', r: 'Vừa sức, vẫn kịp đi chơi Noel.', effect: { brain: 5, fun: 5 } },
    { a: 'Tăng giá gấp đôi', r: 'Khách vẫn đặt. Quá hời!', effect: { fun: 10 } } ] },
  { tag: 'vy', q: 'Kim may gãy giữa chừng. Bạn sẽ:', options: [
    { a: 'Thay kim mới ngay', r: 'Chuyên nghiệp quá!', effect: { brain: 5 } },
    { a: 'Khâu tay luôn cho nhanh', r: 'Đường may hơi... nghệ thuật.', effect: { fun: 5, brain: 3 } },
    { a: 'Nghỉ, đi ăn vặt', r: 'Ăn xong có cảm hứng hẳn.', effect: { hunger: 15, fun: 5 } } ] },
  { tag: 'vy', q: 'Vải về sai màu: đặt tím, ra màu cà phê sữa. Bạn sẽ:', options: [
    { a: 'Đổi lại vải', r: 'Chờ thêm 3 ngày, nhưng đúng ý.', effect: { brain: 5, fun: -3 } },
    { a: 'May luôn, gọi là bản giới hạn', r: 'Khách khen "màu lạ mà xinh".', effect: { fun: 10 } },
    { a: 'Nhuộm lại cho tím', r: 'Tím thật... cả tay bạn cũng tím.', effect: { brain: 3, clean: -10, fun: 5 } } ] },
  { tag: 'vy', q: 'Khách nhờ thêu tên lên túi, tên dài 18 chữ. Bạn sẽ:', options: [
    { a: 'Thêu đủ 18 chữ', r: 'Túi thành bảng hiệu di động.', effect: { brain: 8, fun: -5 } },
    { a: 'Đề nghị thêu chữ cái đầu', r: 'Khách thích, gọn mà sang.', effect: { brain: 5, fun: 5 } },
    { a: 'Thêu thêm cái nơ Noel tặng kèm', r: 'Khách cảm động, đặt thêm 2 túi.', effect: { fun: 8, brain: 3 } } ] },
  { tag: 'vy', q: 'Mèo nhà nằm ngủ ngay trên đống vải. Bạn sẽ:', options: [
    { a: 'Bế mèo ra chỗ khác', r: 'Mèo dỗi, nhưng việc chạy tiếp.', effect: { brain: 5 } },
    { a: 'Chờ mèo dậy', r: 'Bạn cũng ngủ gật theo luôn.', effect: { fun: 5, brain: -3 } },
    { a: 'May cho mèo một cái túi', r: 'Mèo chui vào túi, hết giành vải.', effect: { fun: 10, brain: 3 } } ] },

  // ----- Utu: 3D, CGI cho MV và quảng cáo -----
  { tag: 'utu', q: 'Render cảnh CGI cho MV còn 9 tiếng, hạn nộp sáng mai. Bạn sẽ:', options: [
    { a: 'Giảm chất lượng render', r: 'Kịp giờ, khách không nhận ra.', effect: { brain: 5, fun: 3 } },
    { a: 'Để máy chạy, đi ngủ', r: 'Sáng dậy máy... đã tự tắt.', effect: { fun: 5, brain: -5 } },
    { a: 'Thuê render farm', r: 'Xong trong 30 phút, ví hơi đau.', effect: { brain: 8, fun: -3 } } ] },
  { tag: 'utu', q: 'Đạo diễn MV muốn đổi cả bầu trời CGI sang màu hồng, sau khi đã render xong. Bạn sẽ:', options: [
    { a: 'Render lại từ đầu', r: 'Trời hồng thật đẹp, bạn thì bơ phờ.', effect: { brain: 10, fun: -5 } },
    { a: 'Chỉnh màu ở hậu kỳ', r: 'Nhanh gọn, đạo diễn không phân biệt được.', effect: { brain: 5, fun: 5 } },
    { a: 'Gửi bản trời tím để thương lượng', r: 'Đạo diễn mê luôn màu tím.', effect: { fun: 8 } } ] },
  { tag: 'utu', q: 'Mô hình 3D bị lật mặt, nhìn đâu cũng thấy lỗ. Bạn sẽ:', options: [
    { a: 'Sửa từng mặt một', r: 'Lành lặn, mắt hơi mỏi.', effect: { brain: 8, fun: -3 } },
    { a: 'Bấm nút sửa tự động', r: 'Sửa xong... thêm 3 lỗ mới.', effect: { fun: -3, brain: 3 } },
    { a: 'Hỏi nhóm bạn 3D', r: 'Có người chỉ mẹo, xong trong 1 phút.', effect: { brain: 5, fun: 5 } } ] },
  { tag: 'utu', q: 'Quảng cáo nước ngọt: khách muốn chai "lấp lánh hơn nữa". Bạn sẽ:', options: [
    { a: 'Tăng độ bóng hết cỡ', r: 'Chai sáng tới mức chói mắt khán giả.', effect: { fun: 5, brain: -3 } },
    { a: 'Thêm giọt nước đọng trên chai', r: 'Nhìn là khát, khách duyệt ngay.', effect: { brain: 8, fun: 3 } },
    { a: 'Cho bong bóng bay quanh chai', r: 'Khách vui, xin thêm cả pháo hoa.', effect: { fun: 8, brain: 3 } } ] },
  { tag: 'utu', q: 'Khách xem bản 3D sản phẩm và hỏi: "Xoay thử bên kia được không?". Bạn sẽ:', options: [
    { a: 'Xoay ngay', r: 'Bên kia... chưa làm gì cả.', effect: { fun: -5, brain: 3 } },
    { a: 'Nói "bên đó là bất ngờ"', r: 'Khách cười, hẹn tuần sau xem tiếp.', effect: { fun: 8 } },
    { a: 'Làm nốt mặt sau tại chỗ', r: 'Khách trầm trồ tốc độ.', effect: { brain: 10, fun: -3 } } ] },

  // ----- Đạt: thiết kế đồ họa cho sự kiện (key visual, backdrop, poster, thiệp mời) -----
  { tag: 'dat', q: 'Key visual sự kiện đã duyệt, khách xin đổi màu chủ đạo lúc 11 giờ đêm. Bạn sẽ:', options: [
    { a: 'Đổi ngay cho xong', r: 'Xong lúc 2 giờ sáng, khách thả tim.', effect: { brain: 10, fun: -5 } },
    { a: 'Gửi 2 bảng màu để chọn', r: 'Khách chọn nhanh, ai cũng vui.', effect: { brain: 5, fun: 5 } },
    { a: 'Hẹn sáng mai sửa', r: 'Ngủ ngon, sáng ra ý tưởng còn đẹp hơn.', effect: { fun: 8, brain: 3 } } ] },
  { tag: 'dat', q: 'Backdrop in ra, chữ tên sự kiện bị lệch khỏi khung. Bạn sẽ:', options: [
    { a: 'Chỉnh file, in lại gấp', r: 'Kịp giờ, tốn thêm tiền in.', effect: { brain: 5, fun: -3 } },
    { a: 'Dán đè miếng chữ đúng lên', r: 'Nhìn kỹ mới thấy, ổn áp.', effect: { brain: 5, fun: 3 } },
    { a: 'Thêm hoa văn cho lệch có chủ đích', r: 'Ai cũng khen bố cục phá cách.', effect: { fun: 8, brain: 3 } } ] },
  { tag: 'dat', q: 'Khách muốn nhét 12 logo nhà tài trợ lên một cái standee nhỏ. Bạn sẽ:', options: [
    { a: 'Xếp đủ 12 logo', r: 'Standee thành bảng ghép hình.', effect: { brain: 8, fun: -5 } },
    { a: 'Chia logo theo hạng tài trợ', r: 'Gọn gàng, khách gật gù.', effect: { brain: 8, fun: 3 } },
    { a: 'Đề xuất làm thêm standee thứ hai', r: 'Khách đồng ý, có thêm việc thêm tiền.', effect: { fun: 5, brain: 5 } } ] },
  { tag: 'dat', q: 'Thiệp mời sự kiện in xong mới thấy sai ngày. Bạn sẽ:', options: [
    { a: 'In lại toàn bộ', r: 'Đúng ngày, ví hơi mỏng.', effect: { brain: 5, fun: -5 } },
    { a: 'In tem dán sửa ngày thật xinh', r: 'Tem dễ thương tới mức khách tưởng cố ý.', effect: { fun: 8, brain: 3 } },
    { a: 'Gửi thêm thiệp điện tử đính chính', r: 'Nhanh gọn, không ai đi nhầm ngày.', effect: { brain: 8 } } ] },
  { tag: 'dat', q: 'Còn 1 tiếng nữa sự kiện mở cửa, khách xin thêm 5 ảnh đăng mạng xã hội. Bạn sẽ:', options: [
    { a: 'Làm 1 mẫu, thay chữ ra 5 ảnh', r: 'Đồng bộ, đẹp, kịp giờ.', effect: { brain: 5, fun: 5 } },
    { a: 'Cày đủ 5 ảnh khác nhau', r: 'Ảnh nào cũng xịn, tay muốn rụng.', effect: { brain: 10, fun: -5 } },
    { a: 'Tranh thủ ăn bánh của sự kiện trước', r: 'No bụng, làm nhanh gấp đôi.', effect: { hunger: 10, brain: 3 } } ] },

  // ----- Ben: graphic design, branding -----
  { tag: 'ben', q: 'Khách muốn logo "to hơn nhưng nhỏ lại". Bạn sẽ:', options: [
    { a: 'Phóng to rồi thu nhỏ', r: 'Khách: "Đúng rồi, chuẩn ý anh!"', effect: { fun: 8 } },
    { a: 'Hỏi lại cho rõ', r: 'Thì ra khách muốn chữ dày hơn.', effect: { brain: 8 } },
    { a: 'Gửi lại đúng bản cũ', r: 'Khách duyệt. Bí mật giữ kín.', effect: { fun: 10, brain: -3 } } ] },
  { tag: 'ben', q: 'File thiết kế 3GB không mở được nữa. Bạn sẽ:', options: [
    { a: 'Mở bản lưu tự động', r: 'Mất 2 tiếng làm, còn hơn mất hết.', effect: { brain: 5, fun: -3 } },
    { a: 'Làm lại từ đầu', r: 'Bản mới đẹp hơn hẳn bản cũ.', effect: { brain: 10, fun: -5 } },
    { a: 'Đi uống cà phê rồi thử lại', r: 'Về mở lại... được luôn!', effect: { fun: 8 } } ] },
  { tag: 'ben', q: 'Khách chọn font chữ comic cho thương hiệu ngân hàng. Bạn sẽ:', options: [
    { a: 'Làm theo ý khách', r: 'Ngân hàng vui tính nhất thành phố.', effect: { fun: 5, brain: -3 } },
    { a: 'Gửi 3 font nghiêm túc để so', r: 'Khách đổi ý, cảm ơn bạn.', effect: { brain: 8 } },
    { a: 'Dùng font comic cho bao lì xì thôi', r: 'Ai cũng hài lòng.', effect: { brain: 5, fun: 5 } } ] },
  { tag: 'ben', q: 'Bộ nhận diện in ra màu vàng thành màu cam. Bạn sẽ:', options: [
    { a: 'Chỉnh màu in lại', r: 'Vàng bơ chuẩn chỉnh.', effect: { brain: 8, fun: -3 } },
    { a: 'Bảo khách đó là cam hoàng hôn', r: 'Khách tin. Hơi run.', effect: { fun: 5, brain: -3 } },
    { a: 'Ra xưởng in đứng canh máy', r: 'Bản in đẹp, quen luôn anh thợ.', effect: { brain: 5, fun: 5 } } ] },
  { tag: 'ben', q: 'Deadline 3 poster Noel trong 1 tiếng. Bạn sẽ:', options: [
    { a: 'Làm 1 mẫu, đổi màu thành 3', r: 'Nhanh gọn, nhìn vẫn đồng bộ.', effect: { brain: 5, fun: 5 } },
    { a: 'Cày hết sức', r: '3 poster xịn, tay muốn rụng.', effect: { brain: 10, fun: -5 } },
    { a: 'Xin thêm 1 ngày', r: 'Khách đồng ý, còn tặng bánh.', effect: { fun: 5, hunger: 5 } } ] },

  // ----- Thổ: game design -----
  { tag: 'tho', q: 'Playtest: người chơi bỏ qua tính năng bạn tâm đắc nhất. Bạn sẽ:', options: [
    { a: 'Làm hướng dẫn to rõ hơn', r: 'Giờ ai cũng thấy, ai cũng thích.', effect: { brain: 8 } },
    { a: 'Cắt luôn tính năng', r: 'Đau lòng, nhưng game gọn hơn.', effect: { brain: 5, fun: -5 } },
    { a: 'Ngồi xem thêm 10 người chơi', r: 'Hiểu ra vấn đề, sửa trúng chỗ.', effect: { brain: 10, fun: -3 } } ] },
  { tag: 'tho', q: 'Lập trình viên nói tính năng mới "mất 3 tháng". Bạn sẽ:', options: [
    { a: 'Cắt bớt cho vừa 1 tuần', r: 'Bản gọn vẫn vui, ai cũng mừng.', effect: { brain: 8, fun: 3 } },
    { a: 'Mời trà sữa để thương lượng', r: 'Còn 2 tháng 29 ngày.', effect: { fun: 5, hunger: 5 } },
    { a: 'Tự làm prototype để chứng minh', r: 'Prototype chạy được, cả team phục.', effect: { brain: 10, fun: -5 } } ] },
  { tag: 'tho', q: 'Phát hiện combo giúp người chơi bất tử. Bạn sẽ:', options: [
    { a: 'Sửa ngay', r: 'Cân bằng lại, game công bằng.', effect: { brain: 8 } },
    { a: 'Giữ lại làm "tính năng ẩn"', r: 'Cộng đồng phát cuồng vì bí mật này.', effect: { fun: 10 } },
    { a: 'Chơi thử thêm vài tiếng đã', r: 'Vui quá quên cả làm việc.', effect: { fun: 8, brain: -5 } } ] },
  { tag: 'tho', q: 'Sếp muốn thêm "gacha" vào game nuôi thú cưng. Bạn sẽ:', options: [
    { a: 'Thiết kế gacha thật dễ thương', r: 'Ai quay cũng ra quà, không ai buồn.', effect: { brain: 5, fun: 5 } },
    { a: 'Thuyết trình lý do không nên', r: 'Sếp gật đầu sau 30 slide.', effect: { brain: 10, fun: -5 } },
    { a: 'Đổi thành hộp quà Noel miễn phí', r: 'Người chơi cảm ơn rối rít.', effect: { fun: 8, brain: 3 } } ] },
  { tag: 'tho', q: 'Tài liệu thiết kế dài 80 trang, không ai đọc. Bạn sẽ:', options: [
    { a: 'Rút gọn còn 1 trang', r: 'Cả team đọc hết trong 2 phút.', effect: { brain: 8, fun: 3 } },
    { a: 'Vẽ thành truyện tranh', r: 'Ai cũng đọc, còn xin thêm tập 2.', effect: { fun: 10, brain: 3 } },
    { a: 'Thuyết trình bằng meme', r: 'Cười lăn, nhớ luôn.', effect: { fun: 8 } } ] },
];
