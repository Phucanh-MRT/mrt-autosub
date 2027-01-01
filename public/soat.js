// SOÁT CHỮ: báo chỗ chữ quá nhỏ, quá dày, hiện quá nhanh, đè mặt hoặc lọt vào vùng bị mạng xã hội che. Dùng ở giao diện và khi xuất.
import { nguoiTrong, phanDe, vungChe } from './soi.js';
const lam = (x) => x.toFixed(1).replace('.', ',');
/** ds = soanCau(...), dan = hàm danCau. Trả [{id, loai, s, chu, loi}]. */
export function soatChu(ds, p, gio, dan, soi = p.soi) {
  const ra = [], { W, H } = p, nho = Math.min(W, H), che = vungChe(W, H);
  for (const c of ds) { const D = dan(c.tu, c.o); if (!D.hop) continue; const chu = c.tu.map((t) => t.chu).join(' '), bao = (loai, loi) => ra.push({ id: c.id, loai, s: +c.s.toFixed(2), chu, loi });
    if (D.be < nho * .026) bao('nho', `Chữ nhỏ nhất chỉ ${Math.round(D.be)} điểm ảnh, xem trên điện thoại khó đọc. Tăng cỡ chữ hoặc tách câu.`);
    const n = c.tu.length, dai = c.het - c.s, giu = c.het - c.tu[n - 1].s; const noi = c.tu.filter((t) => !t.dan).length; if (noi > 8 || n > 13) bao('day', `${n} từ trong một lượt hiện. Nên tách đôi.`);
    if (dai < .16 * n + .2) bao('nhanh', `${n} từ hiện trong ${lam(dai)} giây, chưa kịp đọc. Gộp với câu sau hoặc ẩn bớt.`); else if (giu < .3) bao('nhanh', `Từ cuối chỉ đứng ${lam(giu)} giây rồi mất.`);
    const ng = nguoiTrong(soi, gio.goc(c.s), gio.goc(Math.max(c.s, c.het - .05)), W, H); if (ng) { const dau = { x: ng.dau.x, y: ng.dau.y, w: ng.dau.w, h: ng.dau.h }; if (D.manh.some((q) => phanDe({ x: q.x - q.l, y: q.y - q.a, w: q.l + q.r, h: q.a + q.d }, dau) > .25)) bao('mat', 'Chữ đè lên mặt. Bật tự đặt chữ hoặc kéo chữ ra chỗ khác.'); }
    const dn = (ds.nhan || []).find((n) => n.s < c.het && n.het > c.s && phanDe(D.hop, n.hop) > 0); if (dn) bao('nhan', `Chữ chạm nhãn “${dn.chu}”. Kéo một trong hai ra chỗ khác.`);
    const lot = Math.max(0, ...che.map((v) => phanDe(D.hop, v))); if (lot > .12) bao('che', 'Một phần chữ nằm trong vùng nút và chú thích của TikTok, Reels.');
  }
  for (const n of ds.nhan || []) { const d = n.het - n.s, tu = n.chu.split(/\s+/).length; if (n.loai === 'tin' && d < .25 * tu + .6) ra.push({ id: n.id, nhan: 1, loai: 'nhanh', s: +n.s.toFixed(2), chu: n.chu, loi: `Nhãn ${tu} từ chỉ hiện ${lam(d)} giây.` }); }
  return ra.sort((a, b) => a.s - b.s);
}
/** Lời khuyên cho cả video (không phải lỗi). */
export const khuyenChu = (ds, p, gio) => !p.kieu.chiY && gio.tong > 60 && ds.length / gio.tong > .4 ? `Video dài ${Math.round(gio.tong)} giây đang có ${ds.length} lượt chữ. Với video dài, bật "Chỉ nhấn ý chính" sẽ đỡ rối mắt.` : '';
