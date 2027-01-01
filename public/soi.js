// SOI HÌNH: đọc kết quả py/soi.py để biết mặt người ở đâu, nền sau chữ sáng hay tối, rồi chọn chỗ đặt chữ. Hàm thuần, không đo chữ.
const giua = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];
/** Các mốc soi nằm trong đoạn giờ gốc [a, b], bỏ phần đã bị cắt. Đoạn quá ngắn thì lấy mốc gần nhất. */
function mocTrong(soi, a, b, con) { const n = soi.sang.length, ra = []; for (let i = Math.max(0, Math.ceil(a * soi.fps)); i <= Math.min(n - 1, Math.floor(b * soi.fps)); i++) if (con(i / soi.fps)) ra.push(i); return ra.length ? ra : [Math.max(0, Math.min(n - 1, Math.round((a + b) / 2 * soi.fps)))]; }
/** Vùng đầu và vùng thân người (điểm ảnh) trong đoạn giờ gốc. Không thấy mặt: null. */
export function nguoiTrong(soi, a, b, W, H) {
  if (!soi?.mat?.length) return null; let L = soi.mat.filter((m) => m[0] >= a - .5 && m[0] <= b + .5); if (!L.length) { const g = soi.mat.reduce((x, m) => (Math.abs(m[0] - (a + b) / 2) < Math.abs(x[0] - (a + b) / 2) ? m : x)); if (Math.abs(g[0] - (a + b) / 2) > 2) return null; L = [g]; }
  const co = giua(L.map((m) => m[3])) * W, cx = L.map((m) => m[1] * W), cy = L.map((m) => m[2] * H), x0 = Math.min(...cx), x1 = Math.max(...cx), y0 = Math.min(...cy), y1 = Math.max(...cy);
  return { dau: { x: x0 - co * .6, y: y0 - co * .85, w: x1 - x0 + co * 1.2, h: y1 - y0 + co * 1.6 }, than: { x: x0 - co * 1.3, y: y0 - co * .85, w: x1 - x0 + co * 2.6, h: H - y0 + co * .85 } };
}
/** Độ sáng trung bình 0..1 sau ô chữ. */
export function sangSau(soi, a, b, hop, W, H, con = () => true) {
  if (!soi?.sang?.length) return null; const o = soi.o, kep = (x) => Math.max(0, Math.min(o - 1, x)); const c0 = kep(Math.floor(hop.x / W * o)), c1 = kep(Math.ceil((hop.x + hop.w) / W * o) - 1), h0 = kep(Math.floor(hop.y / H * o)), h1 = kep(Math.ceil((hop.y + hop.h) / H * o) - 1); let t = 0, n = 0;
  for (const i of mocTrong(soi, a, b, con)) for (let y = h0; y <= h1; y++) for (let x = c0; x <= c1; x++) { t += parseInt(soi.sang[i].substr((y * o + x) * 2, 2), 16); n++; } return n ? t / n / 255 : null;
}
/** Phần của ô a bị ô b đè lên, 0..1. */
export const phanDe = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y)) / Math.max(1, a.w * a.h);
/** Chỗ mạng xã hội che trên khung dọc: mép trên, phần chú thích dưới, cột nút bên phải. */
export const vungChe = (W, H) => H > W ? [{ x: 0, y: 0, w: W, h: H * 150 / 1920 }, { x: 0, y: H * 1560 / 1920, w: W, h: H * 360 / 1920 }, { x: W * .898, y: H * 880 / 1920, w: W * .102, h: H * 680 / 1920 }] : [];
/** Chọn chỗ cho khối chữ rộng w, cao h. tranh = các ô khác phải né (nhãn). truoc = bên đã dùng ở câu trước, giữ bên đó cho mắt khỏi chạy.
 *  Trả {x lệch ngang, y tâm dọc (theo tỉ lệ khung), thu cỡ, ben}. Không thấy người thì giữ chỗ mặc định. */
export function chonCho({ w, h, W, H, y = .72, nguoi, tranh = [], truoc = '' }) {
  const doc = H > W, che = vungChe(W, H), L = []; const them = (cx, cy, thu, ben) => L.push({ cx, cy, thu, ben }); const yS = [y]; for (let q = doc ? .16 : .24; q < (doc ? .78 : .84); q += .015) yS.push(q);
  for (const q of yS) for (const thu of [1, .85, .7]) { them(W / 2, q * H, thu, 'giua'); if (doc) for (const x of [.46, .54, .58, .62]) them(W * x, q * H, thu, 'giua'); }
  if (nguoi && !doc) { const le = W * .05, kh = W * .02, t = nguoi.than, trai = t.x - kh - le, phai = W - le - (t.x + t.w + kh); for (const [rong, x0, ben] of [[trai, le, 'trai'], [phai, t.x + t.w + kh, 'phai']]) { const thu = Math.min(1, rong / w); if (rong < W * .18 || thu < .45) continue; for (const q of [.36, .44, .52, .6, .68]) them(ben === 'trai' ? x0 + w * thu / 2 : x0 + rong - w * thu / 2, q * H, thu, ben); } }
  let tot = null; for (const c of L) { const a = { x: c.cx - w * c.thu / 2, y: c.cy - h * c.thu / 2, w: w * c.thu, h: h * c.thu }; const ngoai = a.x < W * .02 || a.x + a.w > W * .98 || a.y < H * .03 || a.y + a.h > H * .97; let d = (ngoai ? 30 : 0) + (1 - c.thu) * 1.3 + Math.abs(c.cy / H - (c.ben === 'giua' ? y : .48)) * .7 + (truoc && truoc !== c.ben ? .25 : 0) + Math.abs(c.cx - W / 2) / W * (doc ? .5 : 0);
    for (const t of tranh) { const e = H * .012, q = phanDe(a, { x: t.x - e, y: t.y - e, w: t.w + 2 * e, h: t.h + 2 * e }); if (q > 0) d += 6 + 40 * q; } for (const t of che) d += 6 * phanDe(a, t); if (nguoi) d += 50 * phanDe(a, nguoi.dau) + (doc ? .25 : 1.2) * phanDe(a, nguoi.than); if (!tot || d < tot.d - 1e-9) tot = { ...c, d }; }
  return { x: +(tot.cx / W - .5).toFixed(4), y: +(tot.cy / H).toFixed(4), thu: +tot.thu.toFixed(3), ben: tot.ben };
}
