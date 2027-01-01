// BỘ DÀN CHỮ + VẼ CHỮ. Dùng chung cho xem trước, xuất MP4 / MOV và tính vị trí cho CapCut, nên ba nơi luôn khớp nhau.
import { HINH, veHinh } from './hinh.js';
import { timMau, fontMau, NEN_THE } from './mau.js'; import { danTheoMau, hinhKhuon, hopTrang } from './theomau.js'; import { danKhoi, khoiHop, KHOI } from './khoi.js'; import { chonCho, nguoiTrong, phanDe, sangSau } from './soi.js'; import { toBo, mauHop, mauNhanCua } from './bomau.js';

// ---------- font ----------
const daNap = new Map(); // tên font -> Promise
export const khoa = (ten) => 'F_' + ten.replace(/[^\p{L}\p{N}]+/gu, '_');
export function napFont(ten) {
  if (!daNap.has(ten)) daNap.set(ten, (async () => {
    const f = new FontFace(khoa(ten), `url("/font?ten=${encodeURIComponent(ten)}")`); await f.load(); document.fonts.add(f); xoaNho(); return true;
  })().catch((e) => { console.warn('Không nạp được font', ten, e); return false; }));
  return daNap.get(ten);
}
/** 4 vai: t thường · v viết tay · d đậm · m mảnh (vai mảnh theo font chữ thường khi người dùng tự đổi font). */
export const VAI = ['t', 'v', 'd', 'm'];
export const vaiCuoi = (kieu, r, fonts, maus) => { const g = kieu[r], q = r === 'm' ? 't' : r; return { ...g, font: fonts?.[q] || g.font, mau: maus?.[q] || g.mau }; };
export function fontCan(p) { // mọi font mà dự án đang dùng
  const s = new Set(['Be Vietnam Pro ExtraBold', 'Be Vietnam Pro Medium']);
  for (const id of new Set([p.kieu.mau, ...p.cau.map((c) => c.mau)])) if (id !== undefined) { const m = timMau(id); fontMau(m).forEach((f) => s.add(f)); for (const r of VAI) s.add(vaiCuoi(m, r, p.kieu.font, null).font); }
  return [...s];
}

// ---------- đo ----------
const cvDo = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');
let nhoDo = new Map(), nhoDan = new Map();
let lanNho = 0; export function xoaNho() { lanNho++; nhoDo = new Map(); nhoDan = new Map(); nhoVien = new Map(); }
const css = (font, px) => `${px}px "${khoa(font)}", "Be Vietnam Pro", sans-serif`;
export function do1(font, chu, ls = 0) { // số đo ở cỡ 200px, chia ra theo em
  const k = font + '|' + chu + '|' + ls; let r = nhoDo.get(k); if (r) return r;
  cvDo.font = css(font, 200); cvDo.letterSpacing = ls * 200 + 'px'; const m = cvDo.measureText(chu);
  r = { w: m.width / 200, l: m.actualBoundingBoxLeft / 200, r: m.actualBoundingBoxRight / 200, a: m.actualBoundingBoxAscent / 200, d: m.actualBoundingBoxDescent / 200 }; nhoDo.set(k, r); return r;
}
/** Viền trên / dưới của nét mực theo từng cột (theo em, so với đường chân). null = cột trống. */
const cvVien = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d', { willReadFrequently: true }); let nhoVien = new Map();
function vien(font, chu, ls = 0) {
  const k = font + '|' + chu + '|' + ls; let r = nhoVien.get(k); if (r) return r; const d = do1(font, chu, ls), P = 80, cot = 2, w = Math.max(2, Math.ceil((d.l + d.r) * P) + 2), h = Math.max(2, Math.ceil((d.a + d.d) * P) + 4), y0 = Math.ceil(d.a * P) + 2; const g = cvVien; g.canvas.width = w; g.canvas.height = h; g.font = css(font, P); g.letterSpacing = ls * P + 'px'; g.fillStyle = '#000'; g.fillText(chu, d.l * P, y0); const A = g.getImageData(0, 0, w, h).data;
  const n = Math.ceil(w / cot), tren = Array(n).fill(null), duoi = Array(n).fill(null); for (let x = 0; x < w; x++) { const i = x / cot | 0; for (let y = 0; y < h; y++) if (A[(y * w + x) * 4 + 3] > 60) { const t = (y - y0) / P; if (tren[i] === null || t < tren[i]) tren[i] = t; if (duoi[i] === null || t + 1 / P > duoi[i]) duoi[i] = t + 1 / P; } } r = { n, b: cot / P, tren, duoi }; nhoVien.set(k, r); return r;
}
/** Cỡ font để thân chữ (chữ H nếu viết hoa, chữ x nếu viết thường) cao bằng nhau giữa mọi font. */
function coChuan(v) { const h = do1(v.font, v.hoa ? 'H' : 'x').a || .5; return (v.hoa ? .70 : .52) / h * v.k; }

// ---------- chọn dáng ----------
const bam = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ h >>> 15) >>> 0; };
const hoaDau = (s) => s.charAt(0).toUpperCase() + s.slice(1);
/** Bỏ dấu câu thừa ở mép từ, giữ dấu ? ! và số thập phân / phần trăm. */
export const sachTu = (s) => s.replace(/^["'“”‘’(\[]+|["'“”‘’)\],.;:…]+$/g, '');

/** Chia n từ thành các hàng đều nhau theo số chữ. */
function chiaHang(ds, soHang) {
  if (soHang <= 1 || ds.length < 2) return [ds];
  const dai = ds.map((x) => x.chu.length + 1), tong = dai.reduce((a, b) => a + b, 0); let tot = null;
  const thu = (i, con, hang) => { if (con === 1) { const h = [...hang, [i, ds.length]]; const c = Math.max(...h.map(([a, b]) => Math.abs(dai.slice(a, b).reduce((x, y) => x + y, 0) - tong / soHang))); if (!tot || c < tot.c) tot = { c, h }; return; } for (let j = i + 1; j <= ds.length - con + 1; j++) if (!(ds[j - 1].nhan && ds[j].nhan) || hang.length > 9 || ds.every((x) => x.nhan)) thu(j, con - 1, [...hang, [i, j]]); };
  thu(0, Math.min(soHang, ds.length), []); if (!tot) return [ds]; return tot.h.map(([a, b]) => ds.slice(a, b));
}

/**
 * Dàn một câu. tu: [{chu, nhan, s, e, i}] · trả {manh: [{chu, vai, px, x, y, l, r, a, d, w, s, i}], hop: {x, y, w, h}} theo điểm ảnh khung W×H.
 * Chữ không bao giờ chồng nhau: hàng được xếp theo viền mực THẬT của từng từ (dấu tiếng Việt, đuôi chữ viết tay).
 */
export function danCau(tu, o) {
  const k = JSON.stringify([tu, o]); const c = nhoDan.get(k); if (c) return c; let tot = dan1(tu, o);
  // chữ phụ bé quá thì thử dáng khác, lấy dáng cho chữ nhỏ nhất to nhất (trừ khi người dùng tự chọn dáng)
  if (!o.dang && tot.hop && tot.dang !== 'Z' && tot.dang !== 'Y' && tot.be < o.W * .045) for (const d of KHOI[tot.dang] ? ['N', 'I', 'H', 'J', 'C'] : ['A', 'C', 'F']) { const x = dan1(tu, { ...o, dang: d }); if (x.dang === d && x.be > tot.be * 1.08) tot = x; if (tot.be >= o.W * .045) break; }
  if (nhoDan.size > 600) nhoDan = new Map(); nhoDan.set(k, tot); return tot;
}
/** Tách câu thành trước / cụm nhấn / sau. Câu không có từ nhấn hoặc nhấn hết: lấy cụm cuối làm nhấn. */
function tachCum(ds) {
  let a = -1, b = -1; for (let i = 0; i < ds.length; i++) if (ds[i].nhan) { let j = i; while (j + 1 < ds.length && ds[j + 1].nhan) j++; if (a < 0 || j - i > b - a) { a = i; b = j; } i = j; }
  if (ds.length > 2 && (a < 0 || b - a + 1 === ds.length)) { b = ds.length - 1; a = b - 1; } return { truoc: a < 0 ? [] : ds.slice(0, a), nhan: a < 0 ? [] : ds.slice(a, b + 1), sau: a < 0 ? [] : ds.slice(b + 1) };
}
const lamDs = (tu) => tu.map((t) => ({ ...t, chu: sachTu(t.chu) })).filter((t) => t.chu);
/** Chọn dáng cho một câu: có số thì ưu tiên số khổng lồ; tránh dáng của các câu ngay trước. Không cần đo chữ. */
export function chonDang(tu, o, tranh = []) {
  const kieu = timMau(o.mau); if (kieu.o) return 'Z'; if (kieu.dang === 'Y') return 'Y'; const L = [...kieu.dang].filter((d) => KHOI[d]); const ds = lamDs(tu), hat = bam((o.hat || 0) + '|' + ds.map((t) => t.chu).join(' ')); if (!L.length || !ds.length) return kieu.dang[(hat >>> 4) % kieu.dang.length];
  const hop = khoiHop(ds, tachCum(ds)); if (hop.includes('G') && tranh[0] !== 'G') return 'G'; let S = L.filter((d) => d !== 'G' && hop.includes(d)); if (!S.length) S = hop.filter((d) => d !== 'G'); if (!S.length) return hop[0] || (ds.length > 1 && ds.some((t) => t.nhan) ? 'E' : 'C'); const moi = S.filter((d) => !tranh.includes(d)); if (moi.length) S = moi; return S[(hat >>> 4) % S.length];
}
function dan1(tu, o) {
  const { W, H } = o; const kieu = timMau(o.mau);
  const hat = bam((o.hat || 0) + '|' + tu.map((t) => t.chu).join(' ')); const V = { t: vaiCuoi(kieu, 't', o.font, o.mauChu), v: vaiCuoi(kieu, 'v', o.font, o.mauChu), d: vaiCuoi(kieu, 'd', o.font, o.mauChu) };
  V.m = vaiCuoi(kieu, 'm', o.font, o.mauChu); let ds = lamDs(tu); if (!ds.length) return { manh: [], hop: null };
  const rNhan = kieu.nhan[hat % kieu.nhan.length];
  // cụm nhấn chính: cụm từ nhấn liền nhau dài nhất; từ nhấn rời vẫn đổi vai nhưng nằm cùng hàng
  let a = -1, b = -1; for (let i = 0; i < ds.length; i++) if (ds[i].nhan) { let j = i; while (j + 1 < ds.length && ds[j + 1].nhan) j++; if (a < 0 || j - i > b - a) { a = i; b = j; } i = j; }
  ds.forEach((t) => { t.vai = t.nhan ? (typeof t.nhan === 'string' ? t.nhan : rNhan) : 't'; });
  // số và chữ VIẾT HOA không hợp font viết tay: cả cụm chuyển sang vai đậm
  const kho = (t) => t.vai === 'v' && (/\d/.test(t.chu) || /^\p{Lu}{2,}$/u.test(t.chu)); if (ds.some(kho)) ds.forEach((t) => { if (t.vai === 'v') t.vai = 'd'; });
  const truoc = a < 0 ? [] : ds.slice(0, a), nhan = a < 0 ? [] : ds.slice(a, b + 1), sau = a < 0 ? [] : ds.slice(b + 1);
  let dang = o.dang || o.goi || chonDang(tu, o); let khoi = null;
  const doc = H > W; let zMau = 0; if (dang === 'Z') { const sua = (q) => o.font?.[q] || o.mauChu?.[q] ? { font: o.font?.[q], mau: o.mauChu?.[q] } : null; const S = sua('t') || sua('d') ? { font: o.font?.t || o.font?.d, mau: o.mauChu?.t || o.mauChu?.d } : null; khoi = kieu.o && danTheoMau(ds, kieu, { v: sua('v'), s: S }, { do1, vien, hoaDau, lan: () => lanNho, sang: (m) => o.goc ? m : sangMau(m), be: Math.min(W, H * .8) * .034, co: (w, h, to) => Math.min(W * .92 / w, Math.min((doc ? W * .84 : W * .62) / w, H * (doc ? .25 : .40) / h, Math.min(W, H) * .15 / to) * (o.co ?? 1)) }); if (khoi) zMau = khoi.z; else dang = 'C'; }
  if (KHOI[dang]) { const cum = tachCum(ds); if (dang === 'Y' || khoiHop(ds, cum).includes(dang)) { const so = cum.nhan.some((t) => /\d/.test(t.chu) || /^\p{Lu}{2,}$/u.test(t.chu)); khoi = danKhoi(dang, ds, { ...cum, chinh: so ? 'd' : cum.nhan.find((t) => typeof t.nhan === 'string')?.nhan || rNhan, dai: kieu.dai, bo: kieu.bo, nhanDai: kieu.nhanDai }, V, { do1, coChuan, vien, chiaHang, hoaDau }); } if (!khoi) dang = 'C'; }
  const T = 1, dn = nhan.reduce((x, t) => x + t.chu.length, 0), N = dn <= 5 ? 2.0 : dn <= 9 ? 1.65 : 1.35; // cỡ nhấn: chữ càng ngắn càng to
  // hang: {o: [[từ, cỡ]...], can: -1 trái · 0 giữa · 1 phải, dx: lệch (theo em)}
  let hang = []; const H1 = (x, c, can = 0, dx = 0) => x.length && hang.push({ o: x.map((t) => [t, c]), can, dx });
  if (a < 0 || nhan.length === ds.length) { // không có tương phản: dàn cỡ to nhỏ theo hàng
    const so = ds.length <= 2 ? 1 : ds.length <= 5 ? 2 : 3; const c = chiaHang(ds, so); c.forEach((x, i) => H1(x, so === 1 ? 1.5 : (i === (hat >>> 8) % so ? 1.35 : 1), 'CB'.includes(dang) ? (i % 2 ? 1 : -1) : 0));
  } else if (dang === 'A') { H1(truoc, T, -1); H1(nhan, N, 0); H1(sau, T, 1); }                       // bậc: nhỏ trái, nhấn to, nhỏ phải
  else if (dang === 'B') { const kep = truoc.length ? truoc : sau; if (truoc.length) { chiaHang(truoc, truoc.length > 3 ? 2 : 1).forEach((x) => H1(x, T * 1.12, -1)); H1([...nhan], N, 1, .3); H1(sau, T, 1); } else { H1(nhan, N, -1); chiaHang(kep, kep.length > 3 ? 2 : 1).forEach((x) => H1(x, T * 1.12, 1, .2)); } } // so le trái phải
  else if (dang === 'C') { H1(truoc, T, 0); H1(nhan, N * 1.12, 0); H1(sau, T * .9, 0); }               // căn giữa, nhấn rất to
  else if (dang === 'D' && truoc.length + sau.length >= 2) hang = [{ kep: 1, trai: truoc.length >= sau.length ? 0 : 1, nhan: [nhan, N * 1.1], phu: chiaHang(truoc.length >= sau.length ? truoc : sau, 2), con: truoc.length >= sau.length ? sau : truoc, sauCon: truoc.length >= sau.length }]; // nhấn một bên, hai hàng nhỏ xếp chồng bên kia
  else if (dang === 'E') { if (truoc.length) { hang.push({ o: [...truoc.map((t) => [t, T]), ...(truoc.length <= 2 ? nhan.map((t) => [t, N * .92]) : [])], can: 0, dx: 0 }); if (truoc.length > 2) H1(nhan, N, 0); H1(sau, T, 1); } else { hang.push({ o: [...nhan.map((t) => [t, N * .92]), ...(sau.length <= 2 ? sau.map((t) => [t, T]) : [])], can: 0, dx: 0 }); if (sau.length > 2) H1(sau, T, 1); } } // chung hàng
  else { chiaHang(ds, ds.length <= 3 ? 1 : 2).forEach((x) => hang.push({ o: x.map((t) => [t, t.nhan ? 1.35 : 1]), can: 0, dx: 0 })); } // hàng đều, nhấn nhô nhẹ

  const em = 100; const manh = [];
  const taoHang = (o1) => { // đặt các từ của một hàng cạnh nhau trên cùng đường chân, theo mép mực thật
    let x = 0; const m = []; let vTruoc = null;
    for (const [t, c] of o1) { const v = V[t.vai]; let chu = v.hoa ? t.chu.toUpperCase() : t.chu; if (t.vai === 'v' && /^\p{L}+$/u.test(chu) && t === nhan[0]) chu = hoaDau(chu);
      const px = em * c * coChuan(v), d = do1(v.font, chu, v.ls); const cach = m.length ? em * .26 * Math.min(c, m[m.length - 1].c) : 0; x += cach + d.l * px;
      m.push({ chu, vai: t.vai, font: v.font, mau: v.mau, ls: v.ls, px, c, x, y: 0, l: d.l * px, r: d.r * px, a: d.a * px, d: d.d * px, w: d.w * px, s: t.s, e: t.e, i: t.i }); x += d.r * px; vTruoc = v; }
    return { m, w: x, a: Math.max(...m.map((q) => q.a)), d: Math.max(...m.map((q) => q.d)) };
  };
  const dich = (h, dx, dy) => { for (const q of h.m) { q.x += dx; q.y += dy; } };
  const KHE = em * .13;
  const xep = (ds2) => { // chồng các hàng: mỗi cột chỉ cần hở theo chữ nằm ngay trên nó → khít mà không đè
    const w = Math.max(...ds2.map((h) => h.w)); let ra = [];
    for (const h of ds2) { const x0 = (h.can < 0 ? 0 : h.can > 0 ? w - h.w : (w - h.w) / 2) + (h.dx || 0) * em; dich(h, x0, 0); let y = ra.length ? -1e9 : h.a;
      for (const q of h.m) for (const p of ra) if (q.x - q.l < p.x + p.r + KHE && p.x - p.l < q.x + q.r + KHE) y = Math.max(y, p.y + p.d + q.a + KHE);
      if (y < -1e8) y = Math.max(...ra.map((p) => p.y + p.d)) + h.a + KHE; // không cột nào trùng
      if (ra.length) y = Math.max(y, ra[ra.length - 1].y + em * .55); dich(h, 0, y); ra = ra.concat(h.m); }
    return ra;
  };
  const tri = khoi?.tri || [];
  if (khoi) manh.push(...khoi.manh); else if (hang[0]?.kep) { const q = hang[0]; const nh = taoHang(q.nhan[0].map((t) => [t, q.nhan[1]])); const ph = q.phu.map((x) => ({ ...taoHang(x.map((t) => [t, T * .95])), can: q.trai ? -1 : 1, dx: 0 })); const pm = xep(ph);
    const bb = (m) => ({ x0: Math.min(...m.map((p) => p.x - p.l)), x1: Math.max(...m.map((p) => p.x + p.r)), y0: Math.min(...m.map((p) => p.y - p.a)), y1: Math.max(...m.map((p) => p.y + p.d)) }); const B1 = bb(pm), B2 = bb(nh.m);
    const lx = q.trai ? B2.x1 - B1.x0 + em * .22 : -B1.x1 - em * .22 + B2.x0, ly = (B2.y0 + B2.y1) / 2 - (B1.y0 + B1.y1) / 2; for (const p of pm) { p.x += lx; p.y += ly; } let ra = [...nh.m, ...pm];
    if (q.con.length) { const c = taoHang(q.con.map((t) => [t, T * .95])); const B = bb(ra); dich(c, q.sauCon ? B.x1 - c.w : B.x0, q.sauCon ? B.y1 + KHE + c.a : B.y0 - KHE - c.d); ra = ra.concat(c.m); } manh.push(...ra);
  } else manh.push(...xep(hang.map((h) => ({ ...taoHang(h.o), can: h.can, dx: h.dx }))));

  // co vừa khung
  const x0 = Math.min(...manh.map((p) => p.x - p.l), ...tri.map((p) => p.x)), x1 = Math.max(...manh.map((p) => p.x + p.r), ...tri.map((p) => p.x + p.w)), y0 = Math.min(...manh.map((p) => p.y - p.a), ...tri.map((p) => p.y)), y1 = Math.max(...manh.map((p) => p.y + p.d), ...tri.map((p) => p.y + p.h));
  const Y = dang === 'Y', rong = W * (doc ? .80 : Y ? .42 : .62), cao = H * (doc ? .25 : Y ? .36 : .38); const muon = (doc ? W * .105 : H * .115) / em * (o.co ?? 1); const z = (o.thu || 1) * (zMau ? Math.min(zMau, W * .92 / (x1 - x0), H * .8 / (y1 - y0)) : Math.min(muon, rong / (x1 - x0) * (Y ? o.co ?? 1 : 1), cao / (y1 - y0) * (Y ? o.co ?? 1 : 1), W * .92 / (x1 - x0)));
  const cx = W * .5 + (o.x || 0) * W, cy = H * (o.y ?? .72); const h2 = (y1 - y0) * z / 2; const tam = Math.max(H * .04 + h2, Math.min(H * .96 - h2, cy));
  for (const p of manh) { p.x = cx + (p.x - (x0 + x1) / 2) * z; p.y = tam + (p.y - (y0 + y1) / 2) * z; for (const k of ['px', 'l', 'r', 'a', 'd', 'w']) p[k] *= z; }
  for (const p of tri) { p.x = cx + (p.x - (x0 + x1) / 2) * z; p.y = tam + (p.y - (y0 + y1) / 2) * z; for (const k of ['w', 'h', 'bo', 'px', 'net', 'goc']) if (p[k] !== undefined) p[k] *= z; }
  if (o.bo) toBo(o.bo, { manh, tri, dang }, V, o); // bộ màu chung của cả video, đã có sẵn bản cho nền sáng
  else if (o.nenSang) { // nền sau chữ sáng: dùng màu sẫm cùng sắc, quầng sáng thay bóng đen; chữ trên dải và màu người dùng tự chọn giữ nguyên
    for (const q of manh) { if (q.trenDai) continue; q.toi = 1; const r = q.vai === 'm' ? 't' : q.vai; if (!o.mauChu?.[r]) q.mau = kieu.sang?.[r] || toiMau(q.mau); } for (const q of tri) { q.toi = 1; if (q.loai !== 'dai') q.mau = toiMau(q.mau); } }
  const kq = { manh, tri, hop: { x: cx - (x1 - x0) * z / 2, y: tam - h2, w: (x1 - x0) * z, h: h2 * 2 }, xeo: kieu.xeo, vao: o.vao || kieu.vao, dang, be: Math.min(...manh.map((p) => p.c)) * em * z }; return kq;
}

// ---------- vẽ ----------
const kep = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const raCham = (p) => 1 - (1 - p) ** 3; const vuot = (p) => { const c = 1.9; return 1 + (c + 1) * (p - 1) ** 3 + c * (p - 1) ** 2; };
const VAO_DAI = .27, RA_DAI = .13, GIU = .55; // đo từ video mẫu: vào ~8 khung, ra ~4 khung mỗi từ (30 hình/giây)
/** Chữ đặt trên video: màu quá tối (xanh đậm, đỏ sẫm, nâu) được nâng sáng, giữ nguyên sắc. */
export function sangMau(m) { if (Array.isArray(m)) { const L = m.map(doSang), tb = (L[0] + L[1] + L[2]) / 3; if (tb >= .60) return m; return m.map((x, i) => datSang(x, Math.min(.90, .72 + (L[i] - tb) * .55))); } return doSang(m) < .55 ? datSang(m, .74) : m; }
/** Màu sẫm cùng sắc để đặt trên nền sáng; trắng, xám thành gần đen. */
export function toiMau(m) { if (Array.isArray(m)) return m.map(toiMau); const [r, g, b] = [1, 3, 5].map((i) => parseInt(m.slice(i, i + 2), 16)); const M = Math.max(r, g, b), n = Math.min(r, g, b); return (M - n < 34 ? '#1B1E22' : doSang(m) <= .40 ? m.slice(0, 7) : datSang(m, .38)) + m.slice(7); }
const doSang = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); return Math.sqrt(.299 * r * r + .587 * g * g + .114 * b * b); };
function datSang(h, dich) { let a = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); const hex = (v) => '#' + v.map((x) => Math.round(kep(x) * 255).toString(16).padStart(2, '0')).join(''); const M = Math.max(...a) || 1; let s = a.map((x) => x / M); if (s[2] === 1 && s[0] < .7 && s[1] < .62) s[1] = .62; /* xanh đậm: nâng về xanh da trời, không ngả tím */ let lo = 0, hi = 1; if (doSang(hex(s)) >= dich) { for (let i = 0; i < 12; i++) { const k = (lo + hi) / 2; if (doSang(hex(s.map((x) => x * k))) < dich) lo = k; else hi = k; } return hex(s.map((x) => x * hi)); } for (let i = 0; i < 12; i++) { const k = (lo + hi) / 2; if (doSang(hex(s.map((x) => x + (1 - x) * k))) < dich) lo = k; else hi = k; } return hex(s.map((x) => x + (1 - x) * hi)); }
const sac = (m, i) => Array.isArray(m) ? m[i] : m;
function mauVe(g, p, kim) { if (!kim || !Array.isArray(p.mau)) return sac(p.mau, 0); const G = g.createLinearGradient(-p.l, -p.a, p.r * .9, p.d); G.addColorStop(0, p.mau[0]); G.addColorStop(.52, p.mau[1]); G.addColorStop(1, p.mau[2]); return G; }

function hopTron(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, h / 2, w / 2)); }
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
export function veNen(g, loai, hop, mau, W) {
  const u = W / 1080, px = 46 * u, py = 34 * u, x = hop.x - px, y = hop.y - py, w = hop.w + px * 2, h = hop.h + py * 2, r = 40 * u; g.save();
  const kinh = (m1, m2, vien) => { g.shadowColor = 'rgba(0,0,0,.28)'; g.shadowBlur = 34 * u; g.shadowOffsetY = 12 * u; const G = g.createLinearGradient(x, y, x + w, y + h); G.addColorStop(0, m1); G.addColorStop(1, m2); g.fillStyle = G; hopTron(g, x, y, w, h, r); g.fill(); g.shadowColor = 'transparent';
    const L = g.createLinearGradient(x, y, x, y + h * .55); L.addColorStop(0, 'rgba(255,255,255,.30)'); L.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = L; hopTron(g, x + 3 * u, y + 3 * u, w - 6 * u, h * .5, r * .9); g.fill(); const S = g.createLinearGradient(x, y, x + w, y + h); S.addColorStop(0, 'rgba(255,255,255,.95)'); S.addColorStop(.5, vien); S.addColorStop(1, 'rgba(255,255,255,.7)'); g.strokeStyle = S; g.lineWidth = 2.5 * u; hopTron(g, x, y, w, h, r); g.stroke(); };
  if (loai === 'kinh-mau') kinh(rgba(mau, .62), rgba(mau, .40), rgba(mau, .5));
  else if (loai === 'kinh-trang') kinh('rgba(120,130,145,.55)', 'rgba(70,80,95,.50)', 'rgba(255,255,255,.35)');
  else if (loai === 'bong-3d') { g.fillStyle = 'rgba(0,0,0,.45)'; hopTron(g, x, y + 14 * u, w, h, r); g.fill(); g.fillStyle = mau; hopTron(g, x, y + 8 * u, w, h, r); g.fill(); g.fillStyle = 'rgba(0,0,0,.35)'; hopTron(g, x, y + 8 * u, w, h, r); g.fill(); g.fillStyle = mau; hopTron(g, x, y, w, h, r); g.fill(); const L = g.createLinearGradient(0, y, 0, y + h); L.addColorStop(0, 'rgba(255,255,255,.38)'); L.addColorStop(.45, 'rgba(255,255,255,.05)'); L.addColorStop(1, 'rgba(0,0,0,.22)'); g.fillStyle = L; hopTron(g, x, y, w, h, r); g.fill(); }
  else if (loai === 'neon') { g.fillStyle = 'rgba(8,10,16,.42)'; hopTron(g, x, y, w, h, r); g.fill(); g.strokeStyle = mau; g.shadowColor = mau; g.lineWidth = 5 * u; for (const b of [46, 22, 8]) { g.shadowBlur = b * u; hopTron(g, x, y, w, h, r); g.stroke(); } g.shadowBlur = 0; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.8 * u; hopTron(g, x, y, w, h, r); g.stroke(); }
  else if (loai === 'goc') { const c = Math.min(w, h) * .28; g.strokeStyle = mau; g.lineWidth = 7 * u; g.lineCap = 'round'; g.lineJoin = 'round'; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 10 * u; for (const [a, b, sx, sy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) { g.beginPath(); g.moveTo(a + c * sx, b); g.lineTo(a, b); g.lineTo(a, b + c * sy); g.stroke(); } }
  else if (loai === 'chat') { g.shadowColor = 'rgba(0,0,0,.32)'; g.shadowBlur = 26 * u; g.shadowOffsetY = 10 * u; g.fillStyle = mau; g.beginPath(); g.roundRect(x, y, w, h, Math.min(r * 1.2, h / 2)); g.fill(); g.shadowColor = 'transparent'; const c = Math.min(w * .12, 80 * u), q = x + Math.min(w * .14, 90 * u); g.beginPath(); g.moveTo(q, y + h - 20 * u); g.quadraticCurveTo(q + 4 * u, y + h + 30 * u, q - 34 * u, y + h + 46 * u); g.quadraticCurveTo(q + c * .7, y + h + 40 * u, q + c, y + h - 20 * u); g.closePath(); g.fill(); }
  g.restore();
}

/** Câu đã sẵn sàng để vẽ ở giờ ĐẦU RA: [{s, e, dan, nen…}]. Lọc từ đã bị cắt, nối giờ, tránh hai câu chồng nhau. */
/** dan: false = chỉ tính giờ từng từ (máy chủ rải tiếng động dùng, không cần đo chữ). */
export function soanCau(p, gio, { dan = true, soi = p.soi } = {}) {
  const ra = [], som = p.kieu.som || 0; for (const c of p.cau) { if (c.tat || (p.kieu.chiY && !c.chinh)) continue; const tu = c.tu.filter((t) => gio.con((t.s + t.e) / 2)).map((t, i) => ({ chu: t.w, nhan: t.nhan || 0, s: Math.max(0, +(gio.ra(t.s) - som).toFixed(4)), e: gio.ra(t.e), i })); if (!tu.length) continue; if (c.dan && (c.dang || timMau(c.mau ?? p.kieu.mau).dang) === 'Y') tu.unshift(...c.dan.trim().split(/\s+/).map((chu, i) => ({ chu, nhan: 0, dan: 1, s: tu[0].s, e: tu[0].s, i: -1 - i })));
    const k = p.kieu; ra.push({ id: c.id, s: tu[0].s, e: tu[tu.length - 1].e, tu, o: { W: p.W, H: p.H, mau: c.mau ?? k.mau, dang: c.dang || '', hat: (k.hat || 0) + (c.hat || 0), co: (k.co ?? 1) * (c.co ?? 1), y: c.y ?? k.y ?? .72, x: c.x || 0, ...(c.thu ? { thu: c.thu } : {}), ...(k.tranhMat && c.x === undefined && c.y === undefined ? { tuDat: 1 } : {}), vao: c.vao || k.vao || '', font: k.font || {}, mauChu: k.mauChu || {}, ...(k.mauGoc ? { goc: 1 } : {}), ...(k.bo ? { bo: k.bo } : {}) }, nen: c.nen ?? k.nen ?? '', mauNen: mauHop(k, c.nen ?? k.nen ?? '') }); }
  ra.sort((a, b) => a.s - b.s); const vua = []; if (dan) for (const c of ra) { c.o.goi = c.o.dang || chonDang(c.tu, c.o, vua); vua.unshift(c.o.goi); if (vua.length > 2) vua.pop(); }
  ra.forEach((c, i) => { const n = ra[i + 1]; const het = n ? n.s : gio.tong; c.het = Math.min(het, Math.max(c.e + .15, het - c.e < .7 ? het : c.e + (p.kieu.chiY ? 1.1 : .35))); // chỉ nhấn ý chính: chữ đứng lại lâu hơn cho kịp đọc
    // người nói nhanh: từ cuối phải đứng đủ GIU giây trước khi câu rời đi, nên cho các từ vào sớm dần lên (từ đầu vẫn đúng tiếng)
    const cuoi = c.tu[c.tu.length - 1].s, han = Math.max(c.s, c.het - GIU); if (cuoi > han && cuoi > c.s) { const z = (han - c.s) / (cuoi - c.s); c.tu = c.tu.map((t) => ({ ...t, s: +(c.s + (t.s - c.s) * z).toFixed(4) })); } }); ra.nhan = dan ? soanNhan(p, gio) : []; ra.tong = gio.tong;
  if (dan && soi) { for (const n of ra.nhan) { const q = p.nhan.find((x) => x.id === n.id); if (n.loai !== 'tin' || q.x !== undefined) continue; const ng = nguoiTrong(soi, gio.goc(n.s), gio.goc(n.het - .05), p.W, p.H); if (ng && phanDe(n.hop, ng.dau) > 0) n.hop = { ...n.hop, y: p.H * (p.H > p.W ? .8 : .94) - n.hop.h }; } // nhãn số liệu chạm mặt thì xuống dưới
    let truoc = ''; for (const c of ra) { const a = gio.goc(c.s), b = gio.goc(Math.max(c.s, c.het - .05)), { W, H } = p;
    if (c.o.tuDat) { const D = danCau(c.tu, c.o); if (D.hop) { const k = chonCho({ w: D.hop.w, h: D.hop.h, W, H, y: c.o.y, nguoi: nguoiTrong(soi, a, b, W, H), tranh: ra.nhan.filter((n) => n.s < c.het && n.het > c.s).map((n) => n.hop), truoc }); truoc = k.ben; c.o = { ...c.o, x: k.x, y: k.y, ...(k.thu < 1 ? { thu: k.thu } : {}) }; } }
    if (p.kieu.mauTheoNen && !c.nen) { const D = danCau(c.tu, c.o), l = D.hop && sangSau(soi, a, b, D.hop, W, H, gio.con); if (l > .58) c.o = { ...c.o, nenSang: 1 }; } } }
  return ra;
}

// ---------- nhãn phần (góc trên, giữ tới nhãn phần kế) và nhãn số liệu / nguồn ----------
/** p.nhan: [{id, loai: 'phan' | 'tin', chu, s (giờ gốc), d, x, y}] → nhãn theo giờ đầu ra, kèm ô và các dòng chữ đã đo. */
export function soanNhan(p, gio) {
  const L = (p.nhan || []).filter((n) => n.chu?.trim()).map((n) => ({ ...n, s0: n.s, s: gio.ra(n.s) })).sort((a, b) => a.s0 - b.s0), P = L.filter((n) => n.loai === 'phan'); const ra = [];
  for (const n of L) { const ke = P[P.indexOf(n) + 1]; const het = n.loai === 'phan' ? Math.min(gio.tong, ke ? ke.s : gio.tong, n.d ? n.s + n.d : 1e9) : Math.min(gio.tong, n.s + (n.d || 3)); if (het - n.s < .1) continue; ra.push({ id: n.id, loai: n.loai, chu: n.chu.trim(), s: n.s, het, ...hopNhan(n, p) }); } return ra;
}
function hopNhan(n, p) {
  const { W, H } = p, doc = H > W, u = Math.min(W, H) / 1080, phan = n.loai === 'phan', font = phan ? 'Be Vietnam Pro ExtraBold' : 'Be Vietnam Pro Medium', px = (phan ? 38 : 34) * u * (doc ? 1.1 : .92), toi = W * (doc ? .74 : .4), do2 = (s) => (cvDo ? do1(font, s, 0).w : s.length * .55) * px; const tu = n.chu.trim().split(/\s+/), dong = ['']; for (const t of tu) { const x = (dong[dong.length - 1] + ' ' + t).trim(); if (do2(x) > toi && dong[dong.length - 1]) dong.push(t); else dong[dong.length - 1] = x; }
  const lx = px * .62, ly = px * .4, w = Math.max(...dong.map(do2)) + lx * 2, h = px * 1.22 * dong.length + ly * 2, le = W * (doc ? .065 : .04); let x = le, y = phan ? H * (doc ? .085 : .05) : doc ? H * .085 + px * 2.5 : H * .94 - h; if (n.x !== undefined) { x = n.x * W - w / 2; y = (n.y ?? .1) * H - h / 2; } return { font, px, dong, lx, ly, hop: { x, y, w, h } };
}
export function veNhan(g, n, p) { const { x, y, w, h } = n.hop, phan = n.loai === 'phan', r = Math.min(h / 2, phan ? n.px * .32 : n.px * .5); g.save(); g.shadowColor = 'rgba(0,0,0,.28)'; g.shadowBlur = n.px * .45; g.shadowOffsetY = n.px * .12; g.fillStyle = phan ? mauNhanCua(p.kieu) : '#FFFFFF'; hopTron(g, x, y, w, h, r); g.fill(); g.shadowColor = 'transparent'; g.font = css(n.font, n.px); g.letterSpacing = '0px'; g.textBaseline = 'alphabetic'; g.fillStyle = phan && doSang(mauNhanCua(p.kieu)) < .72 ? '#FFFFFF' : '#1B1E22'; n.dong.forEach((s, i) => g.fillText(s, x + n.lx, y + n.ly + n.px * (.92 + 1.22 * i))); g.restore(); }
/** Trạng thái từng mảnh tại giờ t: {al, sc, dx, dy}. */
function buoc(vao, p) { const q = kep(p); if (vao === 'mo') return { al: raCham(q), sc: 1, dx: 0, dy: 0 }; if (vao === 'truot') return { al: kep(q * 1.8), sc: 1, dx: (1 - raCham(q)) * .55, dy: 0 }; if (vao === 'troi') return { al: raCham(q), sc: 1, dx: 0, dy: (1 - raCham(q)) * .45 }; return { al: kep(q * 2.6), sc: .45 + .55 * vuot(q), dx: 0, dy: 0 }; }

/** Vẽ một miếng chữ, gốc toạ độ đã đặt ở đường chân. */
export function veChu(g, q, { kim = true, sang = false, u = 1, bong = true } = {}) {
  g.font = css(q.font, q.px); g.letterSpacing = q.ls * q.px + 'px'; g.textBaseline = 'alphabetic'; const B = q.toi ? '255,255,255' : '0,0,0', bm = (a) => `rgba(${B},${a})`;
  if (q.vien) { g.lineJoin = 'round'; g.lineWidth = Math.max(2.2 * u, q.px * .026); g.strokeStyle = mauVe(g, q, kim); if (bong) { g.shadowColor = bm(.75); g.shadowBlur = 14 * u; g.shadowOffsetY = q.toi ? 0 : 3 * u; } g.strokeText(q.chu, 0, 0); if (bong) { g.shadowBlur = 5 * u; g.strokeText(q.chu, 0, 0); } return; }
  if (sang && q.vai !== 't' && !q.trenDai) { g.shadowColor = rgba(sac(q.mau, 1), .9); g.shadowBlur = 38 * u; g.fillStyle = sac(q.mau, 1); g.fillText(q.chu, 0, 0); }
  g.fillStyle = mauVe(g, q, kim); if (!bong || q.trenDai) { g.shadowColor = 'transparent'; g.fillText(q.chu, 0, 0); return; }
  g.shadowColor = bm(q.toi ? .5 : .72); g.shadowBlur = 20 * u; g.shadowOffsetY = q.toi ? 0 : 4 * u; g.fillText(q.chu, 0, 0); g.shadowColor = bm(q.toi ? .35 : .6); g.shadowBlur = 5 * u; g.shadowOffsetY = q.toi ? 0 : 1.5 * u; g.fillText(q.chu, 0, 0);
}
/** Vẽ một miếng trang trí (dải nhãn, vạch kẻ, bóng lặp) tại đúng chỗ của nó. */
export function veTri(g, q, { u = 1, bong = true } = {}) {
  if (bong) { g.shadowColor = q.toi && q.loai !== 'dai' ? 'rgba(255,255,255,.4)' : 'rgba(0,0,0,.4)'; g.shadowBlur = 16 * u; g.shadowOffsetY = 4 * u; }
  if (q.loai === 'bong') { g.beginPath(); g.rect(q.x - q.px * .1, q.y, q.w + q.px * .2, q.h); g.clip(); g.font = css(q.font, q.px); g.letterSpacing = q.ls * q.px + 'px'; g.lineJoin = 'round'; g.lineWidth = Math.max(1.6 * u, q.net); g.strokeStyle = sac(q.mau, 1); g.strokeText(q.chu, q.x + q.goc, q.y + q.h); return; }
  if (q.trang) { const G = Array.isArray(q.mau) ? q.mau[0] : q.mau, cx = q.x + q.w / 2, cy = q.y + q.h / 2, r = q.h / 2; g.fillStyle = g.strokeStyle = G; const sao = (x, y, k) => { g.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * k, y + Math.sin(a) * k); g.quadraticCurveTo(x, y, x + Math.cos(a + Math.PI / 2) * k, y + Math.sin(a + Math.PI / 2) * k); } g.fill(); };
    if (HINH[q.loai]) veHinh(g, q.loai, q.x, q.y, q.w, q.h); else if (q.loai === 'vong') { g.lineWidth = q.w * .006; g.globalAlpha *= .75; g.beginPath(); g.ellipse(cx, cy, q.w / 2, q.h / 2, -.06, 0, Math.PI * 2); g.stroke(); } else if (q.loai === 'sao') sao(cx, cy, r); else if (q.loai === 'luc') { g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(cx + Math.cos(i * Math.PI / 3 + .5) * r, cy + Math.sin(i * Math.PI / 3 + .5) * r); g.fill(); } else if (q.loai === 'saoke') { g.fillRect(q.x, cy - q.h * .06, q.w, q.h * .12); sao(cx, cy, r * 1.1); } else if (q.loai === 'tim') { g.lineWidth = r * .16; g.beginPath(); g.moveTo(cx, cy + r * .8); g.bezierCurveTo(cx - r * 1.5, cy - r * .2, cx - r * .7, cy - r * 1.2, cx, cy - r * .35); g.bezierCurveTo(cx + r * .7, cy - r * 1.2, cx + r * 1.5, cy - r * .2, cx, cy + r * .8); g.stroke(); }
    else if (q.loai === 'gach') { const X = (a) => q.x + a * q.w, Y = (a) => q.y + a * q.h; g.lineCap = g.lineJoin = 'round'; g.lineWidth = q.w * .013; g.beginPath(); g.moveTo(X(0), Y(.75)); g.bezierCurveTo(X(.12), Y(.35), X(.3), Y(.1), X(.42), Y(.12)); g.bezierCurveTo(X(.36), Y(.4), X(.26), Y(.7), X(.24), Y(1)); g.bezierCurveTo(X(.45), Y(.5), X(.75), Y(.15), X(1), Y(.02)); g.stroke(); } else g.fillRect(q.x, q.y, q.w, q.h); return; }
  if (Array.isArray(q.mau)) { const G = g.createLinearGradient(q.x, 0, q.x + q.w, 0); q.mau.forEach((m, i) => G.addColorStop(i / 2, m)); g.fillStyle = G; } else g.fillStyle = q.mau; if (q.loai === 'dai') { hopTron(g, q.x, q.y, q.w, q.h, q.bo || 0); g.fill(); } else g.fillRect(q.x, q.y, q.w, q.h);
}
/** Vẽ mọi chữ tại giờ t. Trả về khoá trạng thái: hai khung cùng khoá thì giống hệt nhau (xuất video dùng để khỏi vẽ lại). */
export function veKhung(g, ds, t, p, { ve = true, chiKhoa = false } = {}) {
  const khoaKhung = []; const kim = p.kieu.kim !== false, sang = !!p.kieu.sang, W = p.W, u = W / 1080 * (p.H > W ? 1 : .8);
  for (const c of ds) { if (t < c.s - .02 || t >= c.het) continue; const D = danCau(c.tu, c.o); if (!D.hop) continue; const N = D.manh.length; const raTu = c.het - RA_DAI - Math.min(.06, N * .02);
    const tt = D.manh.map((q, i) => { const a = (t - q.s + .02) / VAO_DAI; const b = kep((t - raTu - i * Math.min(.02, .06 / N)) / RA_DAI); const v = buoc(D.vao, a); v.al *= (a < 0 ? 0 : 1) * (1 - b); return v; });
    const tr = (D.tri || []).map((q) => { const a = (t - q.s + .04) / .24, b = kep((t - raTu) / RA_DAI); const m = a <= 0 ? 0 : raCham(kep(a)); return { mo: m, al: Math.min(1, m * 1.6) * (1 - b) }; });
    khoaKhung.push(c.id + ':' + tr.map((v) => v.al.toFixed(3) + v.mo.toFixed(3)).join() + ';' + tt.map((v) => v.al.toFixed(3) + v.sc.toFixed(3) + v.dx.toFixed(3) + v.dy.toFixed(3)).join()); if (chiKhoa || !ve) continue;
    g.save(); const cx = D.hop.x + D.hop.w / 2, cy = D.hop.y + D.hop.h / 2; if (D.xeo) { g.translate(cx, cy); g.rotate(D.xeo * Math.PI / 180); g.translate(-cx, -cy); }
    if (c.nen) { const a = kep((t - c.s + .02) / .3), b = kep((c.het - t) / RA_DAI); g.save(); g.globalAlpha = raCham(a) * b; const z = .9 + .1 * vuot(a); g.translate(cx, cy); g.scale(z, z); g.translate(-cx, -cy); veNen(g, c.nen, D.hop, c.mauNen, W); g.restore(); }
    (D.tri || []).forEach((q, i) => { const v = tr[i]; if (v.al <= .002) return; g.save(); g.globalAlpha = v.al; if (v.mo < 1) { g.translate(q.x, 0); g.scale(.25 + .75 * v.mo, 1); g.translate(-q.x, 0); } veTri(g, q, { u }); g.restore(); }); // dải nhãn, vạch kẻ mở từ trái sang
    D.manh.forEach((q, i) => { const v = tt[i]; if (v.al <= .002) return; const mx = q.x + (q.r - q.l) / 2, my = q.y - (q.a - q.d) / 2; g.save(); g.globalAlpha = v.al; g.translate(mx + v.dx * q.px, my + v.dy * q.px); g.scale(v.sc, v.sc); g.translate(q.x - mx, q.y - my);
      veChu(g, q, { kim, sang, u }); g.restore(); });
    g.restore();
  }
  for (const n of ds.nhan || []) { if (t < n.s || t >= n.het) continue; const a = raCham(kep((t - n.s) / .32 + .04)), b = n.het >= (ds.tong ?? 1e9) - .01 ? 0 : kep((t - n.het + .16) / .16), al = a * (1 - b); khoaKhung.push('n:' + n.id + al.toFixed(3)); if (chiKhoa || !ve) continue; g.save(); g.globalAlpha = al; g.translate(0, (1 - a) * n.px * (n.loai === 'phan' ? -.6 : .6)); veNhan(g, n, p); g.restore(); }
  if (p.kieu.phuDe) { const c = ds.find((c) => t >= c.s && t < c.het); if (c) { const chu = c.tu.map((x) => x.chu).join(' '); khoaKhung.push('pd:' + c.id); if (!chiKhoa) { g.save(); let px = 40 * u; g.font = css('Be Vietnam Pro ExtraBold', px); const w = g.measureText(chu).width; if (w > W * .88) { px *= W * .88 / w; g.font = css('Be Vietnam Pro ExtraBold', px); } g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = 'rgba(0,0,0,.85)'; g.lineWidth = px * .18; g.strokeText(chu, W / 2, p.H * .93); g.fillStyle = '#fff'; g.fillText(chu, W / 2, p.H * .93); g.restore(); } } }
  return khoaKhung.join('|');
}

/** Thẻ mẫu: vẽ đúng khuôn (chữ, chỗ đứng, màu gốc) trên nền của mẫu. */
export function veThe(cv, m, font) { const g = cv.getContext('2d'), W = cv.width, H = cv.height; g.clearRect(0, 0, W, H);
  if (m.o) { const z = Math.min(W / 330, H / 183); g.fillStyle = NEN_THE[m.nen]; g.fillRect(0, 0, W, H); g.save(); g.translate((W - 330 * z) / 2, (H - 183 * z) / 2); g.scale(z, z); const K = hinhKhuon(m, { do1, lan: () => lanNho }); let noi = null; const dai = [];
    for (const q of K.o) if (q.dai) { const p = q.px, h = { x: q.x0 - q.dai.dx * p, y: q.y0 - q.dai.dy * p, w: q.w + 2 * q.dai.dx * p, h: q.h + 2 * q.dai.dy * p }; if (q.dai.noi && noi) { const x = Math.min(noi.x, h.x), y = Math.min(noi.y, h.y); noi.w = Math.max(noi.x + noi.w, h.x + h.w) - x; noi.h = Math.max(noi.y + noi.h, h.y + h.h) - y; noi.x = x; noi.y = y; } else { const r = { loai: 'dai', ...h, bo: q.dai.bo, mau: q.dai.mau }; dai.push(r); if (q.dai.noi) noi = r; } }
    for (const r of dai) { g.save(); veTri(g, r, { bong: false }); g.restore(); } for (const t of m.trang) { g.save(); veTri(g, { ...hopTrang(t), loai: t.loai, mau: t.mau, trang: 1 }, { bong: false }); g.restore(); }
    for (const q of K.o) { const d = q.d, p = q.px; g.save(); g.translate(q.x0 + q.w / 2, q.y0 + q.h / 2); g.rotate(m.xeo * Math.PI / 180); g.translate(-q.w / 2 + d.l * p, -q.h / 2 + d.a * p); veChu(g, { chu: q.chu, font: q.font, mau: q.mau, ls: 0, px: p, l: d.l * p, r: d.r * p, a: d.a * p, d: d.d * p }, { bong: false }); g.restore(); } g.restore(); return; }
  let i = 0; const tu = m.demo.flatMap(([c, r]) => c.split(' ').map((w) => ({ chu: w, nhan: r === 't' ? 0 : r, s: 0, e: 1, i: i++ }))); const D = danCau(tu, { W: 1080, H: 760, mau: m.id, dang: m.dang === 'Y' ? 'Y' : 'F', hat: 0, co: 1.9, y: .5, font: font || {}, mauChu: {} }); if (!D.hop) return; const z = Math.min(W * .86 / D.hop.w, H * .78 / D.hop.h, 1.2); g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-(D.hop.x + D.hop.w / 2), -(D.hop.y + D.hop.h / 2)); for (const q of D.tri || []) { g.save(); veTri(g, q, { bong: false }); g.restore(); } for (const q of D.manh) { g.save(); g.translate(q.x, q.y); veChu(g, q, { bong: false }); g.restore(); } g.restore(); }
