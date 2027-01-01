// QUY ĐỔI GIỜ: video gốc ↔ video sau khi cắt. Mọi mép cắt nằm đúng lưới khung hình để hình, tiếng, chữ không lệch nhau.
export const FPS = 30;
export function bangGio(p) {
  const q = (t) => Math.round(t * FPS) / FPS; const T = Math.floor(p.dai * FPS) / FPS; const cat = p.cat.filter((c) => c.on).map((c) => [q(Math.max(0, c.s)), q(Math.min(T, c.e))]).filter(([a, b]) => b > a).sort((a, b) => a[0] - b[0]);
  const giu = []; let x = 0; for (const [a, b] of cat) { if (a > x + 1e-6) giu.push([x, a]); x = Math.max(x, b); } if (T > x + 1e-6) giu.push([x, T]); if (!giu.length) giu.push([0, T]);
  let o = 0; const doan = giu.map(([a, b]) => { const d = { s: a, e: b, o }; o += b - a; return d; }); const tong = o;
  return { doan, tong, con: (t) => doan.some((d) => t >= d.s - 1e-6 && t < d.e + 1e-6),
    ra: (t) => { for (const d of doan) { if (t < d.s) return d.o; if (t <= d.e) return d.o + t - d.s; } return tong; },
    goc: (t) => { for (const d of doan) if (t < d.o + d.e - d.s - 1e-6) return d.s + Math.max(0, t - d.o); const c = doan[doan.length - 1]; return c.e; } };
}
