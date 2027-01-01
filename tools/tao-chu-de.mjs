// Đọc data/chu-de-moi.txt, đo chữ bằng Chrome không cửa sổ rồi ghi public/khuon-them.js. Máy chủ phải đang bật.
// Chữ mới đặt vào đúng ô của khuôn gốc: giữ cỡ chữ và chân chữ, dài quá bề ngang ô thì thu nhỏ.
import fs from 'node:fs'; import path from 'node:path'; import { chrome } from '../lib/xuat.mjs'; import { KHUON } from '../public/khuon.js'; import { SAC } from '../public/mau.js';
const GOC = path.join(import.meta.dirname, '..'), goc = new Map(KHUON.map((k) => [k[0], k])), CD = [], M = []; let cd;
for (const [i, d] of fs.readFileSync(path.join(GOC, 'data/chu-de-moi.txt'), 'utf8').split(/\r?\n/).entries()) {
  if (!d.trim() || d[0] === '#') continue; const hong = (s) => { throw new Error(`dòng ${i + 1}: ${s}`); };
  const h = /^\[(\w+)\] (\S+) (.+)$/.exec(d); if (h) { cd = { ma: h[1], id: h[2], ten: h[3], n: 0 }; CD.push([cd.id, cd.ten]); continue; }
  const [g, mau, chu] = d.split(' | '), k = goc.get(g), T = chu?.split(' / '), C = mau?.split(','); if (!k) hong('không có khuôn ' + g); if (T.length !== k[5].length) hong(`cần ${k[5].length} ô, đang có ${T.length}`); for (const c of C) if (!SAC[c]) hong('không có màu ' + c);
  cd.n++; const ten = T.join(' '); M.push([`${cd.ma}${cd.n}`, cd.id, `${cd.n}. ${ten[0]}${ten.slice(1).toLowerCase().replace(/đà nẵng|hội an|đà lạt|bà nà|tết|(?<= )ai(?= |$)/g, (x) => x === 'ai' ? 'AI' : x.replace(/(^| )\p{L}/gu, (c) => c.toUpperCase()))}`, k[3], k[4], k[5].map((q, j) => ({ cu: q, chu: T[j], mau: q[7] ? q[3] : q[1] === 'v' ? C[1] : C[0], dai: q[7] ? (C[2] || C[0]) + q[7].slice(q[7].indexOf(',')) : null }))]);
}
const doChu = async (ds) => { // đo bằng chính bộ đo của app
  const p = chrome(`http://127.0.0.1:${process.env.AUTOSUB_PORT || 5800}/bang.html?den=1`), hs = p.spawnargs.find((x) => x.startsWith('--user-data-dir=')).slice(16);
  try {
    let cong; for (let i = 0; i < 100 && !cong; i++) { await new Promise((r) => setTimeout(r, 100)); try { cong = fs.readFileSync(path.join(hs, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { /* Chrome chưa mở xong */ } } if (!cong) throw new Error('Chrome không mở');
    let t; for (let i = 0; i < 50 && !t; i++) { t = (await (await fetch(`http://127.0.0.1:${cong}/json`)).json()).find((x) => x.type === 'page' && x.url.includes('bang.html')); if (!t) await new Promise((r) => setTimeout(r, 100)); }
    const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
    const hoi = (expression) => new Promise((ok) => { ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id === 2) ok(m.result?.result?.value); }; ws.send(JSON.stringify({ id: 2, method: 'Runtime.evaluate', params: { expression } })); });
    for (let i = 0; i < 100 && await hoi("document.title + location.host") !== `xong127.0.0.1:${process.env.AUTOSUB_PORT || 5800}`; i++) await new Promise((r) => setTimeout(r, 100));
    const kq = await new Promise((ok) => { ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id === 1) ok(m.result); }; ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { awaitPromise: true, returnByValue: true, expression: `(async()=>{const T=await import('/typo.js');const D=${JSON.stringify(ds)};const k=await Promise.all([...new Set(D.map(x=>x[0]))].map(T.napFont));if(k.some(x=>!x))throw new Error('thiếu font');return D.map(([f,c])=>{const d=T.do1(f,c,0);return[d.l,d.r,d.a,d.d]})})()` } })); }); ws.close();
    if (kq.exceptionDetails) throw new Error(kq.exceptionDetails.exception?.description || 'đo lỗi'); return kq.result.value;
  } finally { p.dung(); }
};
const can = []; for (const m of M) for (const q of m[5]) can.push([q.cu[2], q.cu[0]], [q.cu[2], q.chu]); const D = await doChu(can); let k = 0; const tron = (x) => Math.round(x * 10) / 10;
for (const m of M) {
  const L = m[5].map((q) => { const [a, b] = [D[k++], D[k++]], [, vai, font, , x, y, w] = q.cu, p0 = w / (a[0] + a[1]), p = Math.min(p0, w * 1.06 / (b[0] + b[1])); return { q, vai, font, x, y, w, h: (a[2] + a[3]) * p0, w1: (b[0] + b[1]) * p, chan: y + a[2] * p0, a1: b[2] * p }; });
  m[5] = L.map((s, i) => { const hang = L.filter((t, j) => j !== i && Math.min(t.y + t.h, s.y + s.h) - Math.max(t.y, s.y) > .35 * Math.min(t.h, s.h)); const trai = hang.some((t) => t.x + t.w / 2 < s.x + s.w * .3), phai = hang.some((t) => t.x + t.w / 2 > s.x + s.w * .7); const lech = s.w - s.w1; const x = s.x + (trai === phai ? lech / 2 : trai ? 0 : lech); return [s.q.chu, s.vai, s.font, s.q.mau, tron(x), tron(s.chan - s.a1), tron(s.w1), ...(s.q.dai ? [s.q.dai] : [])]; });
}
fs.writeFileSync(path.join(GOC, 'public/khuon-them.js'), `// Tự sinh từ data/chu-de-moi.txt bằng tools/tao-chu-de.mjs, đừng sửa tay\nexport const NGANH2 = ${JSON.stringify(CD)};\nexport const KHUON2 = [\n${M.map((m) => '  ' + JSON.stringify(m)).join(',\n')}\n];\n`); console.log(CD.length, 'chủ đề,', M.length, 'mẫu');
