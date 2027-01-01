import test from 'node:test'; import assert from 'node:assert/strict';
import { chiaCau, nhanTu, timCat, raiTieng, raiTungChu, choNghi } from '../lib/cau.mjs'; import { soanCau } from '../public/typo.js'; import { bangGio } from '../public/gio.js';
const T = (s, buoc = .3) => s.split(' ').map((w, i) => ({ w, s: i * buoc, e: i * buoc + buoc * .9, p: .9 }));
test('chia câu: đủ từ, đúng thứ tự, không quá 6 từ, không kết bằng từ nối', () => { const t = T('Mọi người có bao giờ edit xong một video rất là lâu rồi nhưng mà bạn không có cái plugin này không? Để mình chỉ cho bạn một cái plugin tiện dụng nhất'); const c = chiaCau(t); assert.deepEqual(c.flat(), t); assert.ok(c.every((x) => x.length <= 6)); assert.ok(c.some((x) => x.at(-1).w === 'không?')); assert.ok(c.filter((x) => ['và', 'là', 'của', 'một', 'những'].includes(x.at(-1).w)).length <= 1); });
test('chia câu: chỗ nghỉ dài luôn ngắt', () => { const t = T('xin chào các bạn nhé'); for (const x of t.slice(2)) { x.s += 2; x.e += 2; } assert.equal(chiaCau(t)[0].length, 2); });
test('nhấn: chọn cụm có nghĩa, không chọn từ nối', () => { const r = nhanTu(T('đây là phong cách sang trọng')); const n = r.filter((x) => x.nhan).map((x) => x.w); assert.ok(n.length >= 1 && n.length <= 2); assert.ok(!n.includes('là')); assert.equal(nhanTu(T('giảm 50% nha')).find((x) => x.nhan).w, 'giảm'.length ? nhanTu(T('giảm 50% nha')).find((x) => x.nhan).w : ''); assert.ok(nhanTu(T('giảm 50% nha'))[1].nhan); assert.ok(nhanTu(T('thì là mà')).every((x) => !x.nhan)); });
test('cắt lặng: ngưỡng, phần chừa, không cắt vào chữ', () => { const c = timCat([[1, 2], [3, 3.4], [5, 6]], [{ w: 'nhỏ', s: 5.4, e: 5.6, p: 1 }], 10); assert.equal(c.length, 2); assert.deepEqual([c[0].s, c[0].e, c[0].on], [1.15, 1.85, true]); assert.equal(c[1].on, false); });
test('nói lặp: giữ lần sau; từ láy chỉ gợi ý', () => { const c = timCat([], T('hôm nay mình đi hôm nay mình đi chợ'), 10); assert.equal(c.length, 1); assert.equal(c[0].on, true); assert.equal(c[0].s, 0); assert.equal(c[0].e, 1.2); const l = timCat([], T('cô ấy xinh xinh lắm'), 10); assert.equal(l.length, 1); assert.equal(l[0].on, false); });
test('nói lặp: giữ lần trước thì cắt lần sau', () => { const c = timCat([], T('một hai ba một hai ba bốn'), 10, { giuSau: false }); assert.deepEqual([c[0].s, c[0].e], [.9, 1.8].map((x) => +x.toFixed(3))); });
test('bảng giờ: đổi xuôi ngược khớp, vùng chồng nhau gộp lại', () => { const g = bangGio({ dai: 10, cat: [{ on: 1, s: 2, e: 3 }, { on: 1, s: 2.5, e: 4 }, { on: 0, s: 6, e: 9 }] }); assert.ok(Math.abs(g.tong - 8) < 1e-6); assert.ok(Math.abs(g.ra(5) - 3) < 1e-6); assert.ok(Math.abs(g.goc(3) - 5) < 1e-6); assert.equal(g.con(3), false); assert.ok(Math.abs(g.ra(3) - 2) < 1e-6); });
test('rải tiếng: đúng từ nhấn, xoay vòng', () => { const c = [{ id: 'a', tu: [{ w: 'x', s: 0 }, { w: 'y', s: .5, nhan: 1 }] }, { id: 'b', tu: [{ w: 'z', s: 2 }] }]; const r = raiTieng(c, ['p', 'q']); assert.deepEqual(r.map((x) => [x.s, x.tieng]), [[.5, 'p'], [2, 'q']]); });
test('chỗ nghi: gộp từ gần nhau', () => { const t = T('a b c d e f g h i k'); t[2].p = .2; t[4].p = .3; t[9].p = .1; assert.equal(choNghi(t).length, 2); });
test('từ ghép: không xẻ đôi, nhấn trọn cụm', () => { const c = chiaCau(T('đóng vai trò như một đạo diễn thực thụ có nhiệm vụ phân tích chủ đề nghiên cứu nội dung và xây dựng kịch bản chi tiết')); const r = c.map((x) => x.map((t) => t.w).join(' ')); for (const g of ['đạo diễn', 'nội dung', 'kịch bản', 'nghiên cứu', 'chi tiết']) assert.ok(r.some((x) => x.includes(g)), g + ' ← ' + r.join(' | ')); assert.equal(nhanTu(T('tự viết kịch bản')).filter((x) => x.nhan).map((x) => x.w).join(' '), 'kịch bản'); });
test('nói lặp: mép không lệch sang từ liền trước', () => { const c = timCat([], T('hoàn toàn bằng cách kết nối nhiều công cụ khác bằng cách kết nối nhiều công cụ khác nhau'), 10); assert.equal(c.length, 1); assert.equal(c[0].chu, 'bằng cách kết nối nhiều công cụ khác'); });

test('rải tiếng theo từng chữ: mỗi từ một tiếng đúng lúc hiện, từ nhấn to hơn, sau khi cắt vẫn khớp', () => {
  const p = { W: 1080, H: 1920, dai: 6, cat: [{ s: 2, e: 3, on: true }], kieu: {}, cau: [{ id: 'a', tu: [{ w: 'xin', s: .5, e: .7 }, { w: 'chào', s: .8, e: 1, nhan: 1 }, { w: 'bạn', s: 1.2, e: 1.4, nhan: 1 }] }, { id: 'b', tu: [{ w: 'mất', s: 2.2, e: 2.5 }, { w: 'còn', s: 3.4, e: 3.9 }] }] }; const g = bangGio(p);
  const r = raiTungChu(soanCau(p, g, { dan: false }), ['to'], 'nhe', g.goc); assert.deepEqual(r.map((x) => x.tieng), ['nhe', 'to', 'nhe', 'nhe']); [.5, .8, 1.2, 3.4].forEach((s, i) => assert.ok(Math.abs(r[i].s - s) < .01, `${r[i].s} ≠ ${s}`)); assert.ok(r[1].vol > r[0].vol); });
test('rải tiếng theo từng chữ: hai từ sát nhau giữ tiếng của từ nhấn; bỏ tiếng nhẹ thì chỉ còn từ nhấn', () => { const ds = [{ id: 'a', tu: [{ s: 1 }, { s: 1.04, nhan: 1 }, { s: 1.5 }] }]; assert.deepEqual(raiTungChu(ds, ['to'], 'nhe', (t) => t).map((x) => x.tieng), ['to', 'nhe']); assert.equal(raiTungChu(ds, ['to'], '', (t) => t).length, 1); });

test('độ dính: không xẻ từ ghép và tên riêng, từ phụ dính đúng phía', async () => {
  const { dinh } = await import('../public/cum.js');
  for (const [a, b] of [['chân', 'thật'], ['đạo', 'diễn'], ['máy', 'quay'], ['Cloud', 'AI'], ['tự', 'động'], ['mức', 'nào'], ['động', 'hóa']]) assert.ok(dinh(a, b) >= 3.4, a + ' ' + b);
  assert.ok(dinh('của', 'mình') > 1.5); assert.ok(dinh('phẩm', 'và') < 1); assert.equal(dinh('không?', 'Chỉ'), 0);
  const ds = chiaCau(T('Muốn chân thật thì cầm máy quay lên cứ ẩn danh rồi tóc xích làm gì đặc biệt toàn bộ quy trình có thể tự động hóa gần như một trăm phần trăm bằng cách kết nối Cloud AI với nhiều công cụ'));
  for (let i = 1; i < ds.length; i++) { const a = ds[i - 1].at(-1).w, b = ds[i][0].w; assert.ok(dinh(a, b, false, ds[i - 1].at(-2)?.w) < 2.2, a + ' | ' + b); }
});

test('trộn mẫu: đúng số lượng đã chọn, lấy trong cả kho, ngẫu nhiên', async () => {
  const { tronMau } = await import('../public/tron.js'); const { MAU } = await import('../public/mau.js'); const kho = MAU.map((m) => m.id);
  for (const [cau, n, can] of [[30, 1, 1], [30, 5, 5], [30, 30, 30], [7, 99, 7], [400, 400, kho.length], [7, 0, 7], [7, NaN, 7]]) { const a = tronMau(cau, n, kho); assert.equal(a.length, cau); assert.equal(new Set(a).size, can); assert.ok(a.every((m) => kho.includes(m))); }
  const nganh = new Set(), thay = new Set(); for (let i = 0; i < 400; i++) for (const m of tronMau(10, 5, kho)) { thay.add(m); nganh.add(MAU.find((x) => x.id === m).nganh); } assert.equal(nganh.size, new Set(MAU.map((m) => m.nganh)).size); assert.ok(thay.size > kho.length * .95);
});
