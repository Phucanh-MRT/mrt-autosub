// CHIA CÂU · TỰ NHẤN TỪ · CHỖ LẶNG VÀ CHỖ NÓI LẶP · RẢI TIẾNG ĐỘNG. Hàm thuần, có kiểm thử ở test/cau.test.mjs.
import { dinh, laGhepChu } from '../public/cum.js';
/** Hai tiếng liền nhau là một từ ghép (không có dấu câu xen giữa). */
const laGhep = (a, b) => !!a && !!b && !/[.,;:?!…]$/.test(a.w) && laGhepChu(a.w, b.w);
const HU = new Set('và là mà thì của những các một cái con cho với để khi như đã đang sẽ rất không chưa bị được ở trong trên dưới từ đến tới về vào ra lên xuống này kia đó ấy nè nha nhé ạ à ơi thôi luôn cũng còn vẫn lại nữa hay hoặc nhưng nên vì tại do nếu tôi mình bạn anh em chị nó họ ta chúng ai gì nào sao đâu bao nhiêu có phải cần hết rồi mới chỉ quá lắm thật ừ ờ vậy thế theo qua cùng bằng mỗi mọi tức kiểu'.split(' '));
const NHAT = new Set(['có thể', 'có lẽ', 'tất cả', 'một số', 'bởi vì', 'cho nên', 'mặc dù', 'ngoài ra', 'ví dụ', 'chẳng hạn', 'tuy nhiên', 'bây giờ', 'thật sự', 'thực sự', 'bắt đầu', 'tiếp theo']); // từ ghép nhưng nhấn vào thì nhạt
export const chuan = (w) => w.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}%]+/gu, '');
export const laHu = (w) => HU.has(chuan(w));
let dem = 0; export const ma = (t = 'x') => t + Date.now().toString(36) + (dem++).toString(36);

/** Chia chuỗi từ thành câu chữ 2–6 từ: ngắt theo dấu câu, chỗ nghỉ, không để từ nối đứng cuối câu. */
export function chiaCau(tu, { toiDa = 6, chu = 26 } = {}) {
  const n = tu.length; const f = Array(n + 1).fill(Infinity), tr = Array(n + 1).fill(0); f[0] = 0; const nghi = (j) => j < n ? tu[j].s - tu[j - 1].e : 9;
  for (let j = 1; j <= n; j++) for (let i = Math.max(0, j - toiDa); i < j; i++) { if (f[i] === Infinity) continue; const m = j - i, dai = tu.slice(i, j).reduce((a, t) => a + t.w.length + 1, 0) - 1; let c = (m - 4.6) ** 2 * .7 + (m === 1 ? 2.5 : 0) + Math.max(0, dai - chu) * .8;
    for (let k = i + 1; k < j; k++) { if (tu[k].dau || /[.?!…]["”]?$/.test(tu[k - 1].w)) c += 14; else if (/[,;:]$/.test(tu[k - 1].w)) c += 5; if (nghi(k) > .35) c += 5 + nghi(k) * 8; if (nghi(k) > 1) c += 60; }
    if (j < n) { const cuoi = tu[j - 1].w; if (tu[j].dau || /[.?!…]["”]?$/.test(cuoi)) c -= 4; else if (/[,;:]$/.test(cuoi)) c -= 2.5; else { const k = dinh(cuoi, tu[j].w, j + 1 === n || /[.,;:?!…]$/.test(tu[j].w), tu[j - 2]?.w); c += k >= 4 ? 12 : k * 2.6 - 1.6; if (/^(và|hoặc)$/i.test(tu[j - 2]?.w || '') || /^(và|hoặc)$/i.test(tu[j - 3]?.w || '')) c += 2.2; if (nghi(j) > .3) c -= 2; } }
    if (f[i] + c < f[j]) { f[j] = f[i] + c; tr[j] = i; } }
  const ra = []; for (let j = n; j > 0; j = tr[j]) ra.unshift(tu.slice(tr[j], j)); return ra;
}
/** Chọn 1–2 từ đáng nhấn nhất của câu: số, tên riêng, cụm hai tiếng có nghĩa. Câu toàn từ nối thì không nhấn. */
export function nhanTu(ds, dau = false) {
  let tot = null; const d1 = (t, i) => { const c = chuan(t.w); if (!c) return -9; if (HU.has(c)) return -2; let x = 1 + Math.min(c.length, 7) * .22 + i * .12; if (/\d/.test(c)) x += 2.2; if (/^\p{Lu}/u.test(t.w) && i > 0) x += 1.2; if (/^\p{Lu}{2,}$/u.test(t.w)) x += 1; return x; };
  const D = ds.map(d1); ds.forEach((t, i) => { const n = ds[i + 1]; if (n && NHAT.has(chuan(t.w) + ' ' + chuan(n.w))) D[i] = D[i + 1] = -3; }); ds.forEach((t, i) => { if (laGhep(t, ds[i + 1])) for (const k of [i, i + 1]) if (D[k] < 0 && D[k] > -3) D[k] = .4; }); for (let i = 0; i < ds.length; i++) { if (D[i] > 0 && (!tot || D[i] > tot.d)) tot = { d: D[i], a: i, b: i }; if (i + 1 < ds.length && D[i] > 0 && D[i + 1] > 0 && !/[,.;:?!]$/.test(ds[i].w)) { const d = laGhep(ds[i], ds[i + 1]) ? (D[i] + D[i + 1]) * .95 : laGhep(ds[i - 1], ds[i]) || laGhep(ds[i + 1], ds[i + 2]) ? -1 : (D[i] + D[i + 1]) * .6; if (!tot || d > tot.d) tot = { d, a: i, b: i + 1 }; } }
  return ds.map((t, i) => ({ ...t, nhan: tot && i >= tot.a && i <= tot.b && (ds.length > 1 || dau) ? 1 : 0 }));
}
export function taoCau(tu) { return chiaCau(tu).map((ds) => ({ id: ma('c'), tu: nhanTu(ds.map(({ w, s, e, p, dau }) => ({ w, s, e, p, ...(dau ? { dau } : {}) })), true) })); }

/** Khoảng lặng (từ `tu` giây trở lên, chừa `chua` giây mỗi đầu) và chỗ nói lặp liền nhau. */
export function timCat(langs, tu, dai, { nguong = .6, chua = .15, giuSau = true } = {}) {
  const ra = []; for (const [a, b] of langs) { if (b - a < nguong) continue; const dau = a <= .05, cuoi = b >= dai - .05; const s = dau ? 0 : a + chua, e = cuoi ? dai : b - chua; if (e - s < .12) continue; const biChu = tu.some((t) => { const m = (t.s + t.e) / 2; return m > s && m < e; }); ra.push({ id: ma('l'), loai: 'lang', s: +s.toFixed(3), e: +e.toFixed(3), on: !biChu, chu: 'Không có giọng nói' }); }
  const c = tu.map((t) => chuan(t.w)); let i = 0;
  while (i < c.length) { let n0 = 0; for (let n = Math.min(25, Math.floor((c.length - i) / 2)); n >= 1; n--) { let khac = 0; for (let k = 0; k < n; k++) if (!c[i + k] || c[i + k] !== c[i + n + k]) khac++; if (khac === 0 || (n >= 5 && khac <= 1 && c[i] === c[i + n] && c[i + n - 1] === c[i + 2 * n - 1])) { n0 = n; break; } }
    if (!n0 || tu[i + n0].s - tu[i + n0 - 1].e > 4) { i++; continue; } const A = tu[i], B = tu[i + n0], C = tu[i + 2 * n0]; const s = giuSau ? A.s : B.s, e = giuSau ? B.s : (C ? C.s : tu[i + 2 * n0 - 1].e);
    ra.push({ id: ma('r'), loai: 'lap', s: +s.toFixed(3), e: +e.toFixed(3), on: n0 >= 3, chu: tu.slice(giuSau ? i : i + n0, (giuSau ? i : i + n0) + n0).map((t) => t.w).join(' ') }); i += n0; } // 1–2 tiếng có thể là từ láy ("xinh xinh"): chỉ gợi ý
  return ra.sort((a, b) => a.s - b.s);
}
/** Mỗi câu một tiếng tại từ nhấn (hoặc từ đầu). moi = cứ mấy câu một tiếng. Tránh lặp cùng tiếng hai lần liền. */
export function raiTieng(cau, ds, { moi = 1 } = {}) { if (!ds.length) return []; const ra = []; let k = 0, cuoi = -9; cau.filter((c) => !c.tat && c.tu.length).forEach((c, i) => { if (i % moi) return; const t = (c.tu.find((x) => x.nhan) || c.tu[0]).s; if (t - cuoi < .35) return; cuoi = t; ra.push({ id: ma('s'), tieng: ds[k++ % ds.length], s: t, cau: c.id, tu: 1 }); }); return ra; }
/** Mỗi từ một tiếng, đúng lúc từ hiện ra. ds = kết quả soanCau; goc = đổi giờ đã cắt về giờ gốc; to = tiếng cho từ nhấn (xoay vòng); nhe = tiếng gõ nhẹ cho từ thường ('' = chỉ từ nhấn).
 *  Hai tiếng cách nhau tối thiểu .07 giây; chỗ sát quá thì ưu tiên giữ tiếng của từ nhấn. */
export function raiTungChu(ds, to, nhe, goc) {
  const V = []; let k = 0; for (const c of ds) c.tu.forEach((t, i) => { const nhan = !!t.nhan && !c.tu[i - 1]?.nhan; if (nhan && to.length) V.push({ t: t.s, tieng: to[k++ % to.length], vol: 1, nhan, cau: c.id }); else if (nhe) V.push({ t: t.s, tieng: nhe, vol: [.7, .56, .63][i % 3], cau: c.id }); });
  V.sort((a, b) => a.t - b.t); const ra = []; for (const v of V) { const c = ra[ra.length - 1]; if (c && v.t - c.t < .07) { if (v.nhan && !c.nhan) ra[ra.length - 1] = v; continue; } ra.push(v); }
  return ra.map((v) => ({ id: ma('s'), tieng: v.tieng, s: goc(v.t + .001), vol: v.vol, cau: v.cau, tu: 1 }));
}
/** Những chỗ nên nghe lại: từ có độ chắc thấp, gộp các từ gần nhau. */
export function choNghi(tu) { const ra = []; tu.forEach((t, i) => { if (t.p >= .55) return; const c = ra[ra.length - 1]; if (c && i - c.b <= 2) { c.b = i; return; } ra.push({ a: i, b: i }); }); return ra.map(({ a, b }) => ({ s: tu[Math.max(0, a - 2)].s, e: tu[Math.min(tu.length - 1, b + 2)].e, tu: tu.slice(Math.max(0, a - 2), b + 3).map((t) => ({ w: t.w, nghi: t.p < .55 })), giua: tu[a].s })); }
