// Lưu dữ liệu vào localStorage của trình duyệt. Lỗi thì vẫn chơi được, chỉ không lưu.
const KEY = 'secret-gift-v1';

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
}

export const save = {
  data: Object.assign({ collection: {}, pet: null, best: 0, muted: false }, load()),
  write() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) { /* bỏ qua */ } },
};
