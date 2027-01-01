// KHỐI BỐ CỤC: 12 kiểu dàn chữ lồng nhau (số khổng lồ, dải nhãn, viết tay tràn mép…). typo.js gọi danKhoi() rồi co vừa khung.
// Đơn vị: em = 100. Các dòng được đẩy sát nhau theo NÉT MỰC thật của từng cột, nên dấu và đuôi chữ lách vào chỗ trống mà không đè.
export const KHOI = { G: 'Số khổng lồ', H: 'Dải nhãn', I: 'Viết tay tràn mép', J: 'Xen kẽ hoa – viết tay', K: 'Chữ cái lớn', L: 'Kẻ ngang', M: 'Viền rỗng', N: 'Khối vuông', O: 'Kẹp hai hàng', P: 'Nhãn giữa', Q: 'Khung mở', R: 'Bóng lặp', Y: 'Dẫn + ý chính' };
const EM = 100, B2 = 2, N0 = 400, NN = 2400; // hồ sơ mực: ô rộng 2 đơn vị, gốc ở ô 400
const dai = (w) => w.reduce((a, t) => a + t.chu.length + 1, -1);
const kho = (t) => /\d/.test(t.chu) || /^\p{Lu}{2,}$/u.test(t.chu); // không hợp chữ viết tay
const viet = (w) => w.length > 0 && !w.some(kho);
const NOI = /^(là|mà|thì|và|của|những|các|cái|cho|với|để|khi|như|đã|đang|sẽ|bị|được|ở|trong|từ|đến|tới|về|này|kia|đó|nhưng|nên|vì|do|nếu|tôi|mình|bạn|anh|em|chị|nó|có|phải|cần|rồi|tự|theo|bằng|mỗi|hay|hoặc|cũng|vẫn|gì|sao|chứ|xem)$/iu;
const laSo = (t) => /^[+x]?\d[\d.,]*(%|k|tr|h|m|cm|kg|\+)?$/iu.test(t.chu) && t.chu.length <= 4;

/** Các kiểu khối hợp với câu này (chỉ nhìn chữ, chưa đo). */
export function khoiHop(ds, c) {
  const { truoc: A, nhan: N, sau: S } = c, n = ds.length, ra = []; const nho = [...A, ...S];
  if (n >= 2 && ds.some(laSo)) ra.push('G');
  if (n < 3 && !(n === 2 && N.length === 1)) return ra;
  if (N.length && nho.length) {
    if (dai(A) >= 4 || (!A.length && dai(S) >= 4)) ra.push('H');
    if ((viet(A) && dai(A) <= 18) || (viet(S) && dai(S) <= 18)) ra.push('I');
    if (dai(N) <= 14) ra.push('M'); if (dai(N) <= 11) ra.push('R');
    ra.push('L'); if (nho.length >= 2 && dai(N) <= 10) ra.push('O');
    if (A.length && dai(A) >= 4 && dai(N) >= 4) ra.push('P');
    if (viet(A) && dai(A) <= 14 && dai(S) >= 5 && dai(N) <= 14) ra.push('Q');
  }
  if (n >= 3) ra.push('N'); if (n >= 4 && !ds.some(kho)) ra.push('J'); if (n >= 3 && /^\p{L}{3,}$/u.test(ds[0].chu)) ra.push('K');
  return ra;
}

export function danKhoi(dang, ds, c, V, cx) {
  const { do1, coChuan, vien, chiaHang, hoaDau } = cx; const { truoc: A, nhan: N, sau: S, chinh } = c; const DAI = c.dai;
  const st = (r, o) => ({ ...V[r], ...o }); const TR = V.t.mau;
  const cap = (s, k) => do1(s.font, s.hoa ? 'H' : 'x').a * EM * k * coChuan(s);
  /** Một hàng chữ trên cùng đường chân. o: {k cỡ, hoa, mau, vien, can, deu, lo, hi, ke, dai, dx, khe} */
  const hang = (w, r, o = {}) => {
    const s = st(r, { ...(o.hoa !== undefined ? { hoa: o.hoa } : {}), ...(o.mau ? { mau: o.mau } : {}) }), k = o.k || 1; let x = 0; const m = [];
    w.forEach((t, i) => { let chu = s.hoa ? t.chu.toUpperCase() : t.chu; if (r === 'v' && i === 0 && /^\p{L}+$/u.test(chu)) chu = hoaDau(chu); const px = EM * k * coChuan(s), d = do1(s.font, chu, s.ls); x += (i ? EM * .27 * k : 0) + d.l * px;
      m.push({ chu, vai: r, font: s.font, mau: s.mau, ls: s.ls, px, c: k, x, y: 0, l: d.l * px, r: d.r * px, a: d.a * px, d: d.d * px, w: d.w * px, s: t.s, e: t.e, i: t.i, ...(o.vien ? { vien: 1 } : {}) }); x += d.r * px; });
    return { m, tri: [], w: x, cao: cap(s, k), viet: r === 'v', o };
  };
  const phong = (h, z) => { for (const q of h.m) for (const k of ['px', 'x', 'y', 'l', 'r', 'a', 'd', 'w', 'c']) q[k] *= z; for (const q of h.tri) for (const k of ['x', 'y', 'w', 'h', 'bo', 'px', 'net', 'goc']) if (q[k] !== undefined) q[k] *= z; h.w *= z; h.cao *= z; return h; };
  const doi = (h, dx, dy) => { for (const q of [...h.m, ...h.tri]) { q.x += dx; q.y += dy; } };
  const hop = (h) => { const X = [...h.m.map((q) => [q.x - q.l, q.x + q.r, q.y - q.a, q.y + q.d]), ...h.tri.map((q) => [q.x, q.x + q.w, q.y, q.y + q.h])]; return { x0: Math.min(...X.map((a) => a[0])), x1: Math.max(...X.map((a) => a[1])), y0: Math.min(...X.map((a) => a[2])), y1: Math.max(...X.map((a) => a[3])) }; };
  const DEM = { x: 26, y: 15 }; // lề trong của dải nhãn
  const datDai = (h, mau = DAI) => { const b = hop(h), z = Math.min(1.25, Math.max(.8, h.m[0].c)); for (const q of h.m) { q.mau = mau[1]; q.trenDai = 1; } h.tri.unshift({ loai: 'dai', x: b.x0 - DEM.x * z, y: b.y0 - DEM.y * z, w: b.x1 - b.x0 + 2 * DEM.x * z, h: b.y1 - b.y0 + 2 * DEM.y * z, mau: mau[0], bo: c.bo * z, s: h.m[0].s }); const n = hop(h); doi(h, -n.x0, 0); h.w = n.x1 - n.x0; h.coDai = 1; return h; };
  const hoSo = (h, tren) => { const f = new Float32Array(NN).fill(tren ? 1e9 : -1e9); const ghi = (x0, x1, y) => { const a = Math.max(0, Math.floor(x0 / B2) + N0 - 4), b = Math.min(NN - 1, Math.ceil(x1 / B2) + N0 + 4); for (let i = a; i <= b; i++) f[i] = tren ? Math.min(f[i], y) : Math.max(f[i], y); };
    for (const q of h.m) { const v = vien(q.font, q.chu, q.ls); for (let i = 0; i < v.n; i++) { const y = tren ? v.tren[i] : v.duoi[i]; if (y === null) continue; const x = q.x - q.l + i * v.b * q.px; ghi(x, x + v.b * q.px, q.y + y * q.px); } } for (const q of h.tri) ghi(q.x, q.x + q.w, tren ? q.y : q.y + q.h); return f; };
  /** Chồng các hàng thành một khối. Hàng `deu` được giãn cho bằng bề ngang hàng chính; thiếu thì kẻ vạch lấp chỗ trống nếu có `ke`. */
  const chong = (hs, o = {}) => {
    hs = hs.filter(Boolean); const hc = hs.find((h) => h.o.chinh) || hs.reduce((a, b) => (b.w > a.w ? b : a)); const B = o.B || hc.w; const kc = hc.cao;
    for (const h of hs) { if (h === hc && !o.B) continue; if (h.o.deu) { const z = B / h.w; phong(h, Math.min((h.o.hi || 1) * kc / h.cao, Math.max((h.o.lo || .5) * kc / h.cao, z))); } }
    const R = Math.max(...hs.map((h) => h.w)); const ra = { m: [], tri: [], cao: hc.cao, o: {} }; let duoi = null, tr = null;
    for (const h of hs) {
      const can = h.o.can ?? o.can ?? 0; doi(h, (can < 0 ? 0 : can > 0 ? R - h.w : (R - h.w) / 2) + (h.o.dx || 0) * EM, 0);
      if (h.o.ke && R - h.w > 70) { const y = -h.cao * .42, day = Math.max(3, h.cao * .055), kh = EM * .16, b = hop(h), s = h.m[0].s; if (can <= 0 && R - b.x1 > 40) h.tri.push({ loai: 'ke', x: b.x1 + kh, y, w: R - b.x1 - kh, h: day, mau: TR, s: h.m[h.m.length - 1].s }); if (can >= 0 && b.x0 > 40) h.tri.push({ loai: 'ke', x: 0, y, w: b.x0 - kh, h: day, mau: TR, s }); h.keThem = 1; }
      if (!duoi) { doi(h, 0, 0); } else {
        const t = hoSo(h, true); let y = -1e9; const vt = h.viet || tr.viet; let khe = h.o.khe ?? (vt ? -EM * .07 : EM * .13); if (h.coDai || tr.coDai) khe = Math.max(khe, EM * .10); if (tr.m.some((q) => q.vien) || h.m.some((q) => q.vien)) khe = Math.max(khe, EM * .06);
        for (let i = 0; i < NN; i++) if (duoi[i] > -1e8 && t[i] < 1e8) y = Math.max(y, duoi[i] - t[i] + khe);
        const nen = tr.yc + (h.viet ? h.cao * 1.15 : h.cao * (tr.viet ? 1.0 : 1.14)); y = Math.max(y, nen); doi(h, 0, y); h.yc = y;
      }
      h.yc ??= 0; const f = hoSo(h, false); if (duoi) for (let i = 0; i < NN; i++) f[i] = Math.max(f[i], duoi[i]); duoi = f; tr = h; ra.m.push(...h.m); ra.tri.push(...h.tri);
    }
    const b = hop(ra); doi(ra, -b.x0, 0); ra.w = b.x1 - b.x0; ra.hs = hs; return ra;
  };
  const chia = (w, max = 15, toi = 3) => !w.length ? [] : dai(w) <= max || w.length < 2 ? [w] : chiaHang(w, Math.min(toi, w.length, Math.ceil(dai(w) / max)));
  const nh = dai(N), KN = nh <= 5 ? 2.3 : nh <= 9 ? 1.9 : nh <= 14 ? 1.6 : 1.3; // cỡ cụm nhấn: càng ngắn càng to
  const vt = chinh === 'v'; const nhanTo = (o = {}) => { const L = chia(N, 13, 2); return L.map((w, i) => hang(w, o.dam ? 'd' : chinh, { k: vt && !o.dam ? KN * 1.02 : KN, chinh: i === 0, deu: i > 0, hi: 1.25, lo: .8, ...o })); };
  /** Hàng phụ: câu dài tự chẻ đôi, hàng nào ngắn quá thì có vạch kẻ. */
  const phu = (w, r, o = {}) => chia(w, o.max || 17, 2).map((x) => hang(x, r, { k: .95, deu: true, hi: .72, lo: .40, ...o }));
  const mem = (w, o = {}) => hang(w, 'v', { k: 1.42, mau: vt ? undefined : TR, ...o }); // viết tay phụ, màu chữ thường cho khỏi tranh với cụm nhấn
  let kq = null;

  if (dang === 'G') {
    const i = ds.findIndex(laSo), so = ds[i], L = ds.slice(0, i), P = ds.slice(i + 1); const laN = (w) => w.some((t) => t.nhan && t !== so);
    const cot = (w, can) => { const H = chiaHang(w, w.length >= 5 && dai(w) > 18 ? 3 : w.length >= 2 ? 2 : 1); const kN = H.some(laN); const r = H.map((x, j) => hang(x, (kN ? laN(x) : j === H.length - 1) ? 'd' : 'm', { k: (kN ? laN(x) : j === H.length - 1) ? 1.12 : .92, mau: TR, can, deu: H.length > 1, lo: .62, hi: 1.25, chinh: kN ? laN(x) : j === H.length - 1 })); return chong(r, { can }); };
    const giua = L.length && P.length; let duoiThem = null, PP = P; if (P.length > 4 || (giua && P.length > 3)) { const n = giua ? 2 : 3; PP = P.slice(0, n); duoiThem = P.slice(n); }
    const T = L.length ? cot(L, giua ? 1 : 1) : null, R = PP.length ? cot(PP, -1) : null; const hT = T && hop(T), hR = R && hop(R); const caoB = Math.max(hT ? hT.y1 - hT.y0 : 0, hR ? hR.y1 - hR.y0 : 0);
    const X = hang([so], 'd', { k: 2, mau: V.d.mau }); const cs = Math.max(EM * 1.35, Math.min(EM * 2.5, caoB * (giua ? 1.12 : 1.0))); phong(X, cs / hop(X).y1 === 0 ? 1 : cs / (hop(X).y1 - hop(X).y0)); const hX = hop(X); doi(X, -hX.x0, -(hX.y0 + hX.y1) / 2); const wX = hX.x1 - hX.x0;
    const ra = { m: [...X.m], tri: [], cao: EM * 1.1, o: { chinh: true } }; const kh = EM * .17;
    if (T) { doi(T, -kh - T.w, -(hT.y0 + hT.y1) / 2); ra.m.push(...T.m); ra.tri.push(...T.tri); } if (R) { doi(R, wX + kh, -(hR.y0 + hR.y1) / 2); ra.m.push(...R.m); ra.tri.push(...R.tri); }
    const b = hop(ra); doi(ra, -b.x0, 0); ra.w = b.x1 - b.x0; ra.yDay = b.y1;
    if (duoiThem) { const f = duoiThem; const h = viet(f) && dai(f) <= 16 && !laN(f) ? mem(f, { k: 1.35 }) : laN(f) ? hang(f, 'd', { k: 1.2, deu: true, hi: 1.3, lo: .8, mau: V.d.mau }) : datDai(hang(f, 't', { k: .9 })); kq = chong([ra, h]); } else kq = ra;
  } else if (dang === 'H') {
    const T = chia(A, 20, 2); const tren = T.map((w, i) => (i === T.length - 1 ? datDai(hang(w, 't', { k: .82, can: 0 })) : hang(w, 't', { k: .82 }))); const cuoi = !S.length ? [] : !A.length ? [datDai(hang(S, 't', { k: .82 }))] : viet(S) && dai(S) <= 18 && !vt ? [mem(S)] : phu(S, 't', { hoa: V.d.hoa }); kq = chong([...tren, ...nhanTo(), ...cuoi]);
  } else if (dang === 'I') {
    const tr = viet(A) && dai(A) <= 18; const L = nhanTo({ dam: 1 }); if (tr) { const h = mem(A, { k: 1.55, can: -1, dx: -.22 }); kq = chong([h, ...L, ...phu(S, 't')]); } else kq = chong([...phu(A, 't'), ...L, mem(S, { k: 1.55, can: 1, dx: .22 })]);
  } else if (dang === 'J') {
    const n = Math.min(4, Math.max(2, Math.round(ds.length / 2))); let H = chiaHang(ds, n); const iN = H.findIndex((w) => w.some((t) => t.nhan)); const le = iN < 0 ? 0 : iN % 2; const rong = Math.max(...H.map(dai)); kq = chong(H.map((w, i) => (i % 2 === le ? hang(w, 'd', { k: rong > 12 ? 1.25 : 1.45, chinh: i === iN, deu: i !== iN, hi: 1.1, lo: .86, mau: TR }) : hang(w, 'v', { k: 1.5, mau: V.v.mau }))));
  } else if (dang === 'K') {
    const f = ds[0], con = { ...f, chu: f.chu.slice(1).toUpperCase() }; const n = dai(ds) > 22 ? 3 : 2; const H = chiaHang(ds, n); const hoa = true; const r1 = hang([con, ...H[0].slice(1)], 'm', { k: 1.1, hoa, mau: TR, can: -1 }), nN = (w) => w.some((t) => t.nhan); const r2 = hang(H[1], 'd', { k: 1.1, hoa, can: -1, mau: nN(H[1]) || !nN(ds) ? V.d.mau : TR }); // hai hàng đầu nằm bên phải chữ cái
    const w = Math.max(r1.w, r2.w); for (const h of [r1, r2]) phong(h, Math.min(1.35, w / h.w)); const khoi = chong([r1, r2], { can: -1 }); const y2 = r2.m[0].y; const X = hang([{ ...f, chu: f.chu[0].toUpperCase() }], 'd', { k: 2, hoa, mau: nN(H[0]) ? V.d.mau : TR }); const capX = do1(X.m[0].font, 'H').a * X.m[0].px, capT = do1(r1.m[0].font, 'H').a * r1.m[0].px; phong(X, (y2 + capT) / capX); X.m[0].x = X.m[0].l; X.m[0].y = y2; X.m[0].giua = 1; const wX = hop(X).x1; doi(khoi, wX + EM * .12, 0);
    const ra = { m: [...X.m, ...khoi.m], tri: [], cao: r2.cao, o: { chinh: true } }; ra.w = hop(ra).x1; kq = H[2] ? (() => { const h = hang(H[2], 'd', { k: 1.1, hoa, deu: true, hi: 1.5, lo: .8, can: -1, mau: nN(H[2]) ? V.d.mau : TR }); doi(ra, 0, -y2); ra.cao = r2.cao; return chong([ra, h], { can: -1 }); })() : ra;
  } else if (dang === 'L') {
    kq = chong([...phu(A, 't', { ke: 1, hi: .58 }), ...nhanTo(), ...(viet(S) && dai(S) <= 14 && !vt ? [mem(S, { k: 1.3, ke: 1 })] : phu(S, 't', { ke: 1, hi: .58 }))]);
  } else if (dang === 'M') {
    const L = nhanTo({ dam: 1, vien: 1 }); kq = chong([...(viet(A) && dai(A) <= 16 ? [mem(A)] : phu(A, 't', { hoa: V.d.hoa })), ...L, ...phu(S, 'd', { mau: TR, hi: .62 })]);
  } else if (dang === 'N') {
    const H = [...chia(A, 14, 2), ...chia(N, 13, 2), ...chia(S, 14, 2)]; const nN = (w) => w.some((t) => t.nhan); const co = H.some(nN); let k = 0; kq = chong(H.map((w, i) => { const to = co ? nN(w) : i === Math.min(1, H.length - 1); return hang(w, to ? 'd' : k++ % 2 ? 'd' : 'm', { k: to ? KN * .92 : 1, chinh: to && !H.slice(0, i).some(nN), deu: true, hi: to ? 1.2 : .98, lo: .46, mau: to ? V.d.mau : TR, can: -1, ke: !to && dai(w) <= 5 }); }), { can: -1 });
  } else if (dang === 'O') {
    const ben = A.length >= S.length ? A : S, kia = ben === A ? S : A; const X = hang(N, vt ? 'v' : 'd', { k: KN * 1.05 }); const H = chiaHang(ben, 2); const Cot = chong(H.map((w) => hang(w, 't', { k: 1, deu: true, lo: .8, hi: 1.25, can: ben === A ? 1 : -1 })), { can: ben === A ? 1 : -1 }); const hC = hop(Cot); const capX = do1(X.m[0].font, 'H').a * X.m[0].px; phong(Cot, Math.max(.72, Math.min(1.1, capX * 1.06 / (hC.y1 - hC.y0)))); const c2 = hop(Cot), x2 = hop(X); doi(Cot, ben === A ? -EM * .2 - Cot.w : x2.x1 + EM * .2, -capX / 2 - (c2.y0 + c2.y1) / 2);
    const ra = { m: [...X.m, ...Cot.m], tri: [...Cot.tri], cao: X.cao, viet: vt, o: { chinh: true } }; const b = hop(ra); doi(ra, -b.x0, 0); ra.w = b.x1 - b.x0; const them = !kia.length ? null : viet(kia) && dai(kia) <= 16 && !vt ? mem(kia, { k: 1.35 }) : datDai(hang(kia, 't', { k: .8 })); kq = them ? (kia === A ? chong([them, ra]) : chong([ra, them])) : ra;
  } else if (dang === 'P') {
    const L = chia(N, 15, 2).map((w, i) => datDai(hang(w, 'd', { k: Math.min(1.55, KN * .85), chinh: i === 0 }))); kq = chong([...phu(A, 't', { hoa: V.d.hoa, hi: .8 }), ...L, ...(viet(S) && dai(S) <= 18 ? [mem(S)] : phu(S, 't', { hi: .7 }))]);
  } else if (dang === 'Q') {
    const h1 = mem(A, { k: 1.6, can: -1, dx: -.18, mau: V.v.mau }), h2 = nhanTo({ dam: 1, mau: TR }), h3 = datDai(hang(S, 't', { k: .8, can: 0 })); const wN = h2[0].w; phong(h3, Math.max(.8, Math.min(1.25, (wN + 60) / h3.w))); kq = chong([h1, ...h2, h3]); const d = h3.tri[0], b1 = hop({ m: h1.m, tri: [] }), b2 = hop({ m: h2.flatMap((h) => h.m), tri: [] }); const net = 5, X1 = Math.max(d.x + d.w, b2.x1 + 26); const y0 = Math.min(b2.y0 - 20, h1.m[0].y - EM * .16); if (X1 - b1.x1 > 50) { d.w = X1 - d.x; kq.tri.push({ loai: 'ke', x: b1.x1 + 14, y: y0, w: X1 - b1.x1 - 14, h: net, mau: TR, s: h1.m[h1.m.length - 1].s }, { loai: 'ke', x: X1 - net, y: y0, w: net, h: d.y - y0 + 2, mau: TR, s: h2[0].m[0].s }); }
  } else if (dang === 'R') {
    const L = nhanTo({ dam: 1 }); const g = L[L.length - 1], cao = do1(g.m[0].font, 'H').a * g.m[0].px, day = Math.max(0, ...g.m.map((q) => q.d)); let y = day; for (let i = 0; i < 2; i++) { const h = cao * (i ? .26 : .36); y += EM * .09; for (const q of g.m) g.tri.push({ loai: 'bong', chu: q.chu, font: q.font, ls: q.ls, px: q.px, x: q.x - q.l, w: q.l + q.r, y, h, net: Math.max(1.6, q.px * .013), mau: q.mau, s: q.s, goc: q.l }); y += h; }
    kq = chong([...phu(A, 't', { hoa: V.d.hoa }), ...L, ...phu(S, 't', { hoa: V.d.hoa })]);
  }
  else if (dang === 'Y') { // dòng dẫn nhỏ, dưới là ý chính to một cỡ, một nét; căn trái. Câu có dòng dẫn riêng thì cả câu là ý chính.
    const rieng = ds.filter((t) => t.dan), con = ds.filter((t) => !t.dan); let a0 = A.length, b0 = 0; while (a0 > 0 && N.length + A.length - a0 < 5 && !NOI.test(A[a0 - 1].chu)) a0--; while (b0 < S.length && N.length + A.length - a0 + b0 < 5 && !NOI.test(S[b0].chu)) b0++; if (S.length - b0 === 1) b0++; // không bỏ rơi một từ cuối câu; ôm trọn cụm nghĩa: "khâu tốn công nhất", không cắt thành "khâu tốn" và "công nhất"
    const dau = rieng.length ? rieng : N.length ? A.slice(0, a0) : [], to = rieng.length || !N.length ? con : [...A.slice(a0), ...N, ...S.slice(0, b0)], cuoi = rieng.length || !N.length ? [] : S.slice(b0); const phu2 = (w) => chia(w, 26, 2).map((x) => hang(x, 't', { k: .78, can: -1, khe: EM * .2 }));
    const so = dai(to) <= 11 ? 1 : dai(to) <= 24 ? 2 : 3, L = (to.length < 2 ? [to] : chiaHang(to.map((t) => ({ ...t, nhan: 0 })), Math.min(so, to.length))).map((w, i) => hang(w, 'd', { k: 1.7, can: -1, chinh: i === 0, khe: EM * (i ? .16 : .2) })); if (c.nhanDai) L.forEach((h) => datDai(h)); kq = chong([...phu2(dau), ...L, ...phu2(cuoi)], { can: -1 });
  }
  return kq && kq.m.length ? { manh: kq.m, tri: kq.tri || [] } : null;
}
