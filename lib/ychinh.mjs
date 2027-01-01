// CHỌN Ý CHÍNH: bốc những câu đáng nhấn nhất, rải đều theo thời gian. Người dùng hoặc AI sửa lại được từng câu (c.chinh).
import { chuan, laHu } from './cau.mjs';
const DAT = /(quan trọng|bí quyết|sai lầm|nói thật|sự thật|miễn phí|kết quả|lý do|đầu tiên|cuối cùng|duy nhất|không nên|đừng|cảnh báo|lưu ý|tiết kiệm|gấp|nhanh hơn|rẻ hơn|tốt nhất|đẹp nhất|nhất|chưa|chi phí|bảo hành|mới ra)/iu;
/** Điểm đáng nhấn của một câu: có số, tên riêng, cụm nhấn có nghĩa, từ báo ý chính; trừ câu toàn từ đệm hoặc dở dang. */
export function diemY(c, sau) { // sau = câu kế tiếp, để biết câu này đã trọn ý chưa
  const t = c.tu, chu = t.map((x) => x.w).join(' '); let d = 0; for (const x of t) { const w = chuan(x.w); if (/\d/.test(w)) d += 2.4; if (x.nhan) d += .5 + Math.min(7, w.length) * .18; if (/^\p{Lu}{2,}$/u.test(x.w.replace(/[^\p{L}]/gu, ''))) d += .8; }
  if (DAT.test(chu)) d += 1.8; const hu = t.filter((x) => laHu(x.w)).length / t.length; d -= hu * 2.2; if (t.length >= 2 && t.length <= 5) d += .8; if (t.length === 1) d -= 1; const het = !sau || sau.tu[0].dau || /[.?!…]$/.test(t[t.length - 1].w) || sau.tu[0].s - t[t.length - 1].e > .35; if (het) d += 1.3; else if (!/[,;:]$/.test(t[t.length - 1].w)) d -= 1; if (laHu(t[t.length - 1].w)) d -= 1.2; if (/^(và|mà|thì|của|là|nên|hay|hoặc|rồi|để)$/iu.test(chuan(t[0].w))) d -= .7; return d;
}
/** Trả mã các câu được chọn, khoảng một ý mỗi `moi` giây. */
export function chonY(cau, gio, { moi = 8 } = {}) {
  const L = cau.filter((c) => !c.tat && c.tu.some((t) => gio.con((t.s + t.e) / 2))).map((c, i, a) => ({ id: c.id, t: gio.ra(c.tu[0].s), d: diemY(c, a[i + 1]) + (i === 0 ? .8 : 0) })); if (!L.length) return [];
  const so = Math.max(1, Math.round(gio.tong / moi)), ra = []; for (const c of [...L].sort((a, b) => b.d - a.d || a.t - b.t)) { if (ra.length >= so) break; if (ra.every((x) => Math.abs(x.t - c.t) >= moi * .55)) ra.push(c); } return ra.sort((a, b) => a.t - b.t).map((c) => c.id);
}
