// BẢN THỬ: lấy một đoạn ngắn của dự án để xem kiểu chữ trước khi xuất cả video. Trả bản sao, không đụng dự án.
/** p = dự án, g = bangGio(p), tu = giây bắt đầu (giờ đầu ra), dai = số giây. */
export function catThu(p, g, tu = 0, dai = 10) {
  const A = Math.max(0, Math.min(tu, Math.max(0, g.tong - Math.min(dai, g.tong)))), B = Math.min(g.tong, A + dai), s0 = A < .02 ? 0 : g.goc(A), s1 = B > g.tong - .02 ? p.dai : g.goc(B - .001) + .001; const q = structuredClone(p); q.cat = [...q.cat]; if (s0 > 0) q.cat.push({ id: 'thu-a', on: true, s: 0, e: s0 }); if (s1 < p.dai) q.cat.push({ id: 'thu-b', on: true, s: s1, e: p.dai });
  const dich = (L) => L.map((x) => { let s = x.s - A, d = x.d ?? 1e6, bu = x.bu || 0; if (s < 0) { bu -= s; d += s; s = 0; } return { ...x, s, d, bu }; }).filter((x) => x.d > .05 && x.s < B - A); q.phu = dich(q.phu); q.nhac = dich(q.nhac); q.nhan = (q.nhan || []).filter((n) => n.loai === 'phan' || (n.s >= s0 - .01 && n.s < s1)); return { p: q, tu: A, dai: B - A };
}
