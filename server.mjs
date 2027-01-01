// MRT AutoSub — máy chủ chạy trên máy (chỉ 127.0.0.1). Không cần cài gói npm nào: node server.mjs
import http from 'node:http'; import fs from 'node:fs'; import fsp from 'node:fs/promises'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawn } from 'node:child_process'; import { pipeline } from 'node:stream/promises';
import { taoCau, timCat, raiTieng, raiTungChu, choNghi, ma } from './lib/cau.mjs'; import { soanCau } from './public/typo.js'; import { bangGio, FPS } from './public/gio.js'; import { probe, chay, cat, tronTieng, moXuat, chrome } from './lib/xuat.mjs'; import { ghiCapcut } from './lib/capcut.mjs'; import { chonY } from './lib/ychinh.mjs'; import { catThu } from './lib/thu.mjs';
const GOC = path.dirname(fileURLToPath(import.meta.url)); const CONG = +(process.env.AUTOSUB_PORT || 5800); const DA = process.env.AUTOSUB_PROJECTS || path.join(GOC, 'projects');
const PY = [process.env.AUTOSUB_PYTHON, path.join(GOC, '.venv', 'Scripts', 'python.exe'), path.join(GOC, '..', 'training edit video', 'tools', '.venv', 'Scripts', 'python.exe')].find((f) => f && fs.existsSync(f)) || 'python';
fs.mkdirSync(DA, { recursive: true });
const LOCAL = (process.env.LOCALAPPDATA || 'C:/Users/Pc/AppData/Local').replace(/\\/g, '/'); // danh sách font ghi theo máy gốc, đổi sang máy đang chạy
const FONT = new Map(fs.readFileSync(path.join(GOC, 'data/font-index.tsv'), 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map((l) => { const [ten, vai, , , f] = l.split('\t'); return [ten, { ten, vai, f: f.replace('C:/Users/Pc/AppData/Local', LOCAL) }]; }).filter(([, x]) => fs.existsSync(x.f)));
const SFX = JSON.parse(fs.readFileSync(path.join(GOC, 'sfx/danh-sach.json'), 'utf8'));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.mp4': 'video/mp4', '.mov': 'video/quicktime', '.webm': 'video/webm', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.ttf': 'font/ttf', '.otf': 'font/otf' };
const VIDEO = ['.mp4', '.mov', '.mkv', '.webm', '.m4v', '.avi', '.mts'], ANH = ['.png', '.jpg', '.jpeg', '.webp'], TIENG = ['.mp3', '.wav', '.m4a', '.aac', '.ogg', '.flac'];
class Loi extends Error { constructor(m, ma = 400) { super(m); this.ma = ma; } }

// ---------- dự án ----------
const thuMuc = (id) => { if (!/^[a-z0-9-]{4,60}$/.test(id)) throw new Loi('Mã dự án sai', 404); const d = path.join(DA, id); if (!fs.existsSync(path.join(d, 'project.json'))) throw new Loi('Không thấy dự án', 404); return d; };
const doc = async (id) => JSON.parse(await fsp.readFile(path.join(thuMuc(id), 'project.json'), 'utf8'));
const hangGhi = new Map(); const ghi = (p) => { const f = path.join(DA, p.id, 'project.json'); const v = (hangGhi.get(p.id) || Promise.resolve()).catch(() => { }).then(async () => { p.sua = Date.now(); await fsp.writeFile(f + '.tam', JSON.stringify(p)); await fsp.rename(f + '.tam', f); }); hangGhi.set(p.id, v); return v; };
/** Đọc bản mới nhất, sửa, ghi. Việc nền chỉ đổi phần của nó, không đè chỉnh sửa người dùng vừa lưu. */
const suaDa = async (id, f) => { await hangGhi.get(id)?.catch(() => { }); const p = await doc(id); f(p); await ghi(p); return p; };
const anToan = (s) => path.basename(String(s || 'video')).replace(/[<>:"/\\|?*\x00-\x1f]+/g, ' ').trim().slice(-120) || 'video';
const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'video';

// ---------- việc nền: mỗi dự án một việc ----------
const viec = new Map();
function giaoViec(id, ten, f) { if (viec.get(id)?.tt === 'chay') throw new Loi('Dự án đang bận: ' + viec.get(id).ten, 409); const v = { ten, buoc: 'Bắt đầu', pct: 0, tt: 'chay', huy: new AbortController() }; viec.set(id, v); const bao = (buoc, pct) => { v.buoc = buoc; if (pct !== undefined) v.pct = Math.max(0, Math.min(1, pct)); };
  Promise.resolve().then(() => f(bao, v.huy.signal)).then((kq) => Object.assign(v, { tt: 'xong', pct: 1, kq })).catch((e) => { Object.assign(v, { tt: v.huy.signal.aborted ? 'huy' : 'loi', loi: v.huy.signal.aborted ? 'Đã huỷ' : e.message }); if (!v.huy.signal.aborted) console.error(`[${ten}]`, e); }); return v; }
const hienViec = (v) => v ? { ten: v.ten, buoc: v.buoc, pct: v.pct, tt: v.tt, loi: v.loi, kq: v.kq } : null;

async function nhapVideo(id, bao, tin) {
  const p = await doc(id), d = thuMuc(id); bao('Làm bản xem trước', .02); const i = p.tin; const s = Math.min(1, 720 / Math.min(i.w, i.h)); const w = Math.round(i.w * s / 2) * 2, h = Math.round(i.h * s / 2) * 2; const ra = path.join(d, 'xem.mp4');
  const lenh = (nv) => ['-y', '-i', p.nguon, '-map', '0:v:0', '-map', '0:a:0?', '-vf', `${i.hdr ? HDR + ',' : ''}fps=${FPS},scale=${w}:${h},format=yuv420p`, ...(nv ? ['-c:v', 'h264_nvenc', '-preset', 'p4', '-cq', '24', '-b:v', '0'] : ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22']), '-g', '15', '-c:a', 'aac', '-b:a', '160k', '-ac', '2', '-movflags', '+faststart', ra];
  const tien = (t) => bao('Làm bản xem trước', .02 + .28 * t / p.dai); try { await chay('ffmpeg', lenh(true), { tin, tien }); } catch (e) { if (tin.aborted) throw e; await chay('ffmpeg', lenh(false), { tin, tien }); }
  await chay('ffmpeg', ['-y', '-ss', String(Math.min(1, p.dai / 3)), '-i', ra, '-frames:v', '1', '-vf', 'scale=-2:240', path.join(d, 'bia.jpg')], { tin });
  if (i.tieng) { const pcm = await cat('ffmpeg', ['-v', 'error', '-i', ra, '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], tin); const n = Math.ceil(pcm.length / 2 / 160), o = Buffer.alloc(n); for (let k = 0; k < n; k++) { let m = 0; const z = Math.min(pcm.length / 2, (k + 1) * 160); for (let j = k * 160; j < z; j++) { const v = Math.abs(pcm.readInt16LE(j * 2)); if (v > m) m = v; } o[k] = Math.min(255, Math.round(Math.sqrt(m / 32768) * 255)); } await fsp.writeFile(path.join(d, 'song.bin'), o); }
  await suaDa(id, (q) => { q.sanSang = true; });
}
const HDR = 'zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=mobius:desat=0,zscale=t=bt709:m=bt709:r=tv';
/** Soi mặt người và độ sáng nền trên bản xem trước, ghi soi.json. Làm một lần cho mỗi video. */
const docSoi = async (id) => JSON.parse(await fsp.readFile(path.join(DA, id, 'soi.json'), 'utf8').catch(() => 'null'));
async function soiHinh(id, bao, tin) { const d = thuMuc(id), p = await doc(id), ra = path.join(d, 'soi.json'); bao('Tìm mặt và đo nền', .05); await chay(PY, [path.join(GOC, 'py/soi.py'), path.join(d, 'xem.mp4'), String(p.W), String(p.H), ra + '.tam'], { tin, dong: (l) => { const m = /^P ([\d.]+)/.exec(l); if (m) bao('Tìm mặt và đo nền', .05 + .9 * m[1] / p.dai); } }); await fsp.rename(ra + '.tam', ra); return { mat: (await docSoi(id)).mat.length }; }
/** Rải tiếng động: 'chu' = mỗi từ một tiếng (từ nhấn dùng tiếng đã tích), 'cau' = mỗi câu một tiếng. */
function rai(p) { const g = bangGio(p), to = p.tiengChon.filter((k) => fileTieng(p, k)), nhe = p.tiengNhe ?? 'keyboard-letter-soft'; if ((p.tiengKieu || 'chu') === 'chu') return raiTungChu(soanCau(p, g, { dan: false }), to, nhe && fileTieng(p, nhe) ? nhe : '', g.goc); return raiTieng(p.cau.filter((c) => !p.kieu.chiY || c.chinh).map((c) => ({ ...c, tu: c.tu.filter((t) => g.con((t.s + t.e) / 2)) })), to, { moi: p.tiengMoi || 1 }); }
async function ngheLoi(id, bao, tin, tuRieng) {
  const p = await doc(id), d = thuMuc(id); if (!p.tin.tieng) throw new Loi('Video không có tiếng, không nghe được lời.'); const ra = path.join(d, 'nghe.json');
  await chay(PY, [path.join(GOC, 'py/nghe.py'), p.nguon, ra, '--tu', tuRieng || ''], { tin, dong: (l) => { const m = /^P ([\d.]+) (.*)/.exec(l); if (m) bao(m[2], .3 + .68 * +m[1]); } }); const k = JSON.parse(await fsp.readFile(ra, 'utf8')); if (!k.tu.length) throw new Loi('Không nghe thấy lời nói nào trong video.');
  await suaDa(id, (q) => { q.cau = taoCau(k.tu); q.diem = k.diem; q.noiLai = k.noiLai; q.nghi = choNghi(k.tu); q.langs = k.langs; q.cat = timCat(k.langs, k.tu, q.dai, q.catDat); q.tieng = rai(q); q.tuRieng = tuRieng || ''; }); return { tu: k.tu.length };
}
async function taoDuAn(nguon, ten) {
  const t = await probe(nguon); if (!t.w) throw new Loi('File này không có hình. Hãy chọn file video.'); if (t.dai < .5) throw new Loi('Video quá ngắn.');
  const id = `${slug(ten.replace(/\.[^.]+$/, ''))}-${Date.now().toString(36)}`; const g = Math.min(t.w, t.h), z = 1080 / g; const W = Math.round(t.w * z / 2) * 2, H = Math.round(t.h * z / 2) * 2; await fsp.mkdir(path.join(DA, id, 'kho'), { recursive: true });
  if (nguon.startsWith(path.join(DA, '_nhan'))) { const m = path.join(DA, id, 'goc' + path.extname(ten).toLowerCase()); await fsp.rename(nguon, m); nguon = m; }
  const p = { id, ten: ten.replace(/\.[^.]+$/, ''), nguon, tao: Date.now(), dai: t.dai, W, H, tin: t, sanSang: false, cau: [], cat: [], catDat: { nguong: .6, chua: .15, giuSau: true }, tieng: [], tiengChon: SFX.filter((s) => s.chon).map((s) => s.id), tiengVol: .35, tiengMoi: 1, tiengKieu: 'chu', tiengNhe: 'keyboard-letter-soft', kho: [], phu: [], nhac: [], kieu: { mau: 'tt1', hat: 0, co: 1, y: .72, kim: true, sang: false, nen: '', mauNen: '#2F7CF6', vao: '', font: {}, mauChu: {}, phuDe: false } }; await ghi(p); return p;
}
const fileTieng = (p, k) => { const s = SFX.find((x) => x.id === k); if (s) return { f: path.join(GOC, 'sfx', k + '.wav'), khop: s.khop }; const r = p.kho.find((x) => x.id === k); return r ? { f: path.join(DA, p.id, 'kho', r.file), khop: 0 } : null; };

// ---------- xuất ----------
const phienXuat = new Map();
async function xuat(id, loai, bao, tin, tuyChon) {
  let p = await doc(id); if (!p.cau.length) throw new Loi('Chưa có câu chữ nào. Hãy nghe lời trước khi xuất.'); if (p.kieu.chiY && !p.cau.some((c) => c.chinh && !c.tat) && !p.nhan?.length) throw new Loi('Đang bật Chỉ nhấn ý chính nhưng chưa có câu nào được nhấn.'); const thu = loai === 'mp4' && tuyChon?.thu; if (thu) p = catThu(p, bangGio(p), +thu.tu || 0, Math.max(3, Math.min(30, +thu.dai || 10))).p; p.soi = await docSoi(id); const g = bangGio(p); const raDir = path.join(DA, id, 'xuat'); await fsp.mkdir(raDir, { recursive: true }); const goi = { p, g, dir: path.join(DA, id), raDir, fileTieng: (k) => fileTieng(p, k), HDR };
  const nen = anToan(p.ten); const dat = (d) => { let f = path.join(raDir, `${nen}${d}`), n = 2; while (fs.existsSync(f)) f = path.join(raDir, `${nen} (${n++})${d}`); return f; };
  const phien = ma('p'); let dongPhien; const cho = new Promise((ok, hong) => { dongPhien = { ok, hong }; }); cho.catch(() => { }); let mo = null, tr = null;
  try {
    if (loai !== 'capcut') { bao('Trộn tiếng', .02); const wav = loai === 'mp4' ? await tronTieng(goi, tin) : null; const ra = dat(thu ? ' - ban thu.mp4' : loai === 'mp4' ? ' - AutoSub.mp4' : ' - chu nen trong suot.mov'); mo = await moXuat(goi, loai, wav, ra, tin); mo.ra = ra; mo.wav = wav; }
    phienXuat.set(phien, { p, loai, mo, bao, dongPhien, nhan: {}, tong: Math.round(g.tong * FPS) }); bao('Mở bộ vẽ chữ', .05); tr = chrome(`http://127.0.0.1:${CONG}/ve.html?phien=${phien}`); const huy = () => dongPhien.hong(new Error('huỷ')); tin.addEventListener('abort', huy); tr.on('exit', (c) => dongPhien.hong(new Error('Bộ vẽ chữ dừng giữa chừng (mã ' + c + ')')));
    let im = Date.now(); const S = phienXuat.get(phien); S.dong = () => { im = Date.now(); }; const canh = setInterval(() => { if (Date.now() - im > 60000) dongPhien.hong(new Error('Bộ vẽ chữ không phản hồi trong 60 giây')); }, 3000);
    let kq; try { kq = await cho; } finally { clearInterval(canh); tin.removeEventListener('abort', huy); }
    if (loai === 'capcut') { bao('Ghi bản nháp CapCut', .8); return { ...await ghiCapcut({ ...goi, manh: kq.manh, nen: kq.nen, tuyChon, FONT, tin }), soat: kq.soat }; }
    bao('Đóng gói file', .97); await mo.xong(); const st = await fsp.stat(mo.ra); return { file: mo.ra, mb: +(st.size / 1e6).toFixed(1), dai: g.tong, soat: kq.soat };
  } catch (e) { mo?.bo(); if (mo) await fsp.rm(mo.ra, { recursive: true, force: true, maxRetries: 12, retryDelay: 200 }).catch(() => { }); throw e; } finally { phienXuat.delete(phien); if (tr && tr.exitCode === null) tr.dung(); if (mo?.wav) fsp.rm(mo.wav, { force: true }).catch(() => { }); }
}

// ---------- http ----------
const json = (r, o, m = 200) => { r.writeHead(m, { 'content-type': MIME['.json'], 'cache-control': 'no-store' }); r.end(JSON.stringify(o)); };
async function than(q, toiDa = 30e6) { const c = []; let n = 0; for await (const b of q) { n += b.length; if (n > toiDa) throw new Loi('Dữ liệu quá lớn', 413); c.push(b); } return Buffer.concat(c); }
const thanJson = async (q) => { try { return JSON.parse((await than(q)).toString() || '{}'); } catch (e) { if (e instanceof Loi) throw e; throw new Loi('Dữ liệu gửi lên không đọc được'); } };
async function guiFile(q, r, f, luu = 'no-cache') {
  let st; try { st = await fsp.stat(f); } catch { throw new Loi('Không thấy file', 404); } if (!st.isFile()) throw new Loi('Không thấy file', 404); const h = { 'content-type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream', 'accept-ranges': 'bytes', 'cache-control': luu, 'last-modified': st.mtime.toUTCString() };
  const m = /^bytes=(\d*)-(\d*)$/.exec(q.headers.range || ''); let a = 0, b = st.size - 1; if (m && (m[1] || m[2])) { if (m[1]) { a = +m[1]; if (m[2]) b = Math.min(b, +m[2]); } else a = Math.max(0, st.size - +m[2]); if (a > b) { r.writeHead(416, { 'content-range': `bytes */${st.size}` }); return r.end(); } h['content-range'] = `bytes ${a}-${b}/${st.size}`; } h['content-length'] = st.size ? b - a + 1 : 0; r.writeHead(h['content-range'] ? 206 : 200, h); if (q.method === 'HEAD' || !st.size) return r.end(); await pipeline(fs.createReadStream(f, { start: a, end: b }), r).catch(() => { });
}
async function xuLy(q, r) {
  const u = new URL(q.url, 'http://x'); const L = decodeURIComponent(u.pathname); const P = L.split('/').filter(Boolean); const S = u.searchParams;
  // Trang web khác không được điều khiển app: chỉ nhận đúng tên máy này và đúng nguồn gốc
  if (![`127.0.0.1:${CONG}`, `localhost:${CONG}`].includes(q.headers.host)) throw new Loi('Không cho phép', 403); if (q.method !== 'GET' && q.method !== 'HEAD' && q.headers.origin && ![`http://127.0.0.1:${CONG}`, `http://localhost:${CONG}`].includes(q.headers.origin)) throw new Loi('Không cho phép', 403); if (q.headers['sec-fetch-site'] === 'cross-site' && P[0] === 'api') throw new Loi('Không cho phép', 403);
  if (L === '/font') { const f = FONT.get(S.get('ten')); if (!f) throw new Loi('Không có font này', 404); return guiFile(q, r, f.f, 'max-age=86400'); }
  if (P[0] === 'sfx' && SFX.some((s) => s.id + '.wav' === P[1])) return guiFile(q, r, path.join(GOC, 'sfx', P[1]));
  if (P[0] === 'media') { const d = thuMuc(P[1]); const con = P.slice(2); if (con.some((x) => x === '..' || /[\\:]/.test(x))) throw new Loi('Không cho phép', 403); return guiFile(q, r, path.join(d, ...con)); }
  if (P[0] === 'xuat' && phienXuat.has(P[1])) { const x = phienXuat.get(P[1]); x.dong?.(); if (P[2] === 'du-lieu') return json(r, { p: x.p, loai: x.loai, tong: x.tong });
    if (P[2] === 'khung') { const lap = +S.get('lap') || 1; const b = await than(q, 80e6); if (b.length) x.dem = b; if (!x.dem || x.dem.length !== x.p.W * x.p.H * 4) throw new Loi('Khung hình sai cỡ'); for (let i = 0; i < lap; i++) await x.mo.ghi(x.dem); x.xong = (x.xong || 0) + lap; x.bao('Vẽ chữ và ghép hình', .06 + .9 * x.xong / x.tong); return json(r, { ok: 1 }); }
    if (P[2] === 'nen') { const f = path.join(DA, x.p.id, 'xuat', 'nen-chu'); await fsp.mkdir(f, { recursive: true }); const t = path.join(f, `${P[1]}-${anToan(S.get('id'))}.png`); await fsp.writeFile(t, await than(q)); x.nhan[S.get('id')] = t; return json(r, { ok: 1 }); }
    if (P[2] === 'xong') { const b = await thanJson(q); if (b.loi) x.dongPhien.hong(new Error(b.loi)); else if (x.mo && x.xong !== x.tong) x.dongPhien.hong(new Error(`Thiếu khung hình: ${x.xong}/${x.tong}`)); else x.dongPhien.ok({ manh: b.manh, nen: x.nhan, soat: b.soat }); return json(r, { ok: 1 }); } }
  if (P[0] !== 'api') { if (q.method !== 'GET' && q.method !== 'HEAD') throw new Loi('Không hỗ trợ', 405); const f = path.join(GOC, 'public', L === '/' ? 'index.html' : path.normalize(L)); if (!f.startsWith(path.join(GOC, 'public'))) throw new Loi('Không cho phép', 403); return guiFile(q, r, f); }
  const [, A, id, B] = P;
  if (A === 'phien-ban') { const t = await Promise.all((await fsp.readdir(path.join(GOC, 'public'))).map(async (n) => (await fsp.stat(path.join(GOC, 'public', n))).mtimeMs)); return json(r, { ban: Math.max(...t) }); }
  if (A === 'he-thong') return json(r, { fonts: [...FONT.values()].map(({ ten, vai }) => ({ ten, vai })), sfx: SFX });
  if (A === 'du-an' && !id && q.method === 'GET') { const o = []; for (const n of await fsp.readdir(DA)) { try { const p = await doc(n); o.push({ id: p.id, ten: p.ten, dai: p.dai, sua: p.sua, soCau: p.cau.length }); } catch { /* thư mục lạ */ } } return json(r, o.sort((a, b) => b.sua - a.sua)); }
  if (A === 'du-an' && !id && q.method === 'POST') { let f, ten; const tuRieng = S.get('tu') || ''; if (S.get('ten')) { ten = anToan(S.get('ten')); if (!VIDEO.includes(path.extname(ten).toLowerCase())) throw new Loi('Hãy chọn file video (mp4, mov, mkv, webm…).'); const n = path.join(DA, '_nhan'); await fsp.mkdir(n, { recursive: true }); f = path.join(n, ma('n') + path.extname(ten)); try { await pipeline(q, fs.createWriteStream(f)); } catch (e) { await fsp.rm(f, { force: true }); throw e; } } else { const b = await thanJson(q); f = path.normalize(String(b.duongDan || '').trim().replace(/^["']|["']$/g, '')); ten = path.basename(f); if (!path.isAbsolute(f) || !VIDEO.includes(path.extname(f).toLowerCase()) || !fs.existsSync(f)) throw new Loi('Không thấy video ở đường dẫn này.'); }
    let p; try { p = await taoDuAn(f, ten); } catch (e) { if (f.startsWith(path.join(DA, '_nhan'))) await fsp.rm(f, { force: true }); throw e; } giaoViec(p.id, 'Nghe lời', async (bao, tin) => { await nhapVideo(p.id, bao, tin); return ngheLoi(p.id, bao, tin, tuRieng); }); return json(r, p); }
  if (A !== 'du-an') throw new Loi('Không có đường này', 404); thuMuc(id);
  if (!B && q.method === 'GET') return json(r, await doc(id));
  if (!B && q.method === 'PUT') { if (viec.get(id)?.tt === 'chay' && viec.get(id).ten === 'Nghe lời') throw new Loi('Đang nghe lời, chưa lưu được', 409); const m = await thanJson(q); const CHO = ['ten', 'cau', 'cat', 'catDat', 'tieng', 'tiengChon', 'tiengVol', 'tiengMoi', 'tiengKieu', 'tiengNhe', 'phu', 'nhac', 'kieu', 'nghi', 'tatTieng', 'nhan']; await suaDa(id, (p) => { for (const k of CHO) if (k in m) p[k] = m[k]; }); return json(r, { ok: 1 }); }
  if (B === 'viec') return json(r, hienViec(viec.get(id)));
  if (q.method !== 'POST') throw new Loi('Không hỗ trợ', 405);
  if (B === 'nghe') { const b = await thanJson(q); return json(r, hienViec(giaoViec(id, 'Nghe lời', async (bao, tin) => { if (!(await doc(id)).sanSang) await nhapVideo(id, bao, tin); return ngheLoi(id, bao, tin, String(b.tu || '').slice(0, 600)); }))); }
  if (B === 'huy') { viec.get(id)?.huy.abort(); return json(r, { ok: 1 }); }
  if (B === 'do-cat') { const b = await thanJson(q); const p = await suaDa(id, (p) => { p.catDat = { nguong: Math.max(.25, Math.min(5, +b.nguong || .6)), chua: Math.max(0, Math.min(1, +b.chua || 0)), giuSau: b.giuSau !== false }; p.cat = timCat(p.langs || [], p.cau.flatMap((c) => c.tu), p.dai, p.catDat); }); return json(r, { cat: p.cat, catDat: p.catDat }); }
  if (B === 'soi') return json(r, hienViec(giaoViec(id, 'Soi hình', (bao, tin) => soiHinh(id, bao, tin))));
  if (B === 'chon-y') { const b = await thanJson(q), p = await doc(id); return json(r, { chon: chonY(p.cau, bangGio(p), { moi: Math.max(2, Math.min(60, +b.moi || 8)) }) }); }
  if (B === 'rai-tieng') { const p = await doc(id); return json(r, { tieng: [...p.tieng.filter((t) => !t.tu), ...rai(p)].sort((a, b) => a.s - b.s) }); }
  if (B === 'them') { const ten = anToan(S.get('ten')), d = path.extname(ten).toLowerCase(); const loai = VIDEO.includes(d) ? 'video' : ANH.includes(d) ? 'anh' : TIENG.includes(d) ? (S.get('loai') === 'sfx' ? 'sfx' : 'nhac') : null; if (!loai) throw new Loi('Chỉ nhận video, ảnh (png, jpg, webp) và nhạc.'); const k = ma('k'), file = k + d, f = path.join(thuMuc(id), 'kho', file); try { await pipeline(q, fs.createWriteStream(f)); } catch (e) { await fsp.rm(f, { force: true }); throw e; } let t; try { t = await probe(f); if (loai === 'video' || loai === 'anh' ? !t.w : !t.tieng) throw 0; } catch { await fsp.rm(f, { force: true }); throw new Loi('File hỏng hoặc không đọc được: ' + ten); }
    if (loai === 'video') { const x = path.join(thuMuc(id), 'kho', k + '-xem.mp4'); await chay('ffmpeg', ['-y', '-i', f, '-map', '0:v:0', '-an', '-vf', `fps=${FPS},scale='min(720,iw)':-2,format=yuv420p`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-g', '15', '-movflags', '+faststart', x]); } const m = { id: k, ten: ten.replace(/\.[^.]+$/, ''), loai, file, xem: loai === 'video' ? k + '-xem.mp4' : file, dai: t.dai || 0, w: t.w, h: t.h }; await suaDa(id, (p) => { p.kho.push(m); }); return json(r, m); }
  if (B === 'xuat') { const b = await thanJson(q); if (!['mp4', 'mov', 'capcut'].includes(b.loai)) throw new Loi('Kiểu xuất không đúng'); return json(r, hienViec(giaoViec(id, { mp4: 'Xuất MP4', mov: 'Xuất chữ MOV', capcut: 'Ghi vào CapCut' }[b.loai], (bao, tin) => xuat(id, b.loai, bao, tin, b)))); }
  if (B === 'mo-thu-muc') { const kq = viec.get(id)?.kq; const f = kq?.file || kq?.thuMuc; if (!f || !fs.existsSync(f)) throw new Loi('Chưa có file xuất'); spawn('explorer.exe', [kq.file ? `/select,${path.normalize(f)}` : path.normalize(f)], { detached: true, stdio: 'ignore', windowsVerbatimArguments: false }).unref(); return json(r, { ok: 1 }); }
  throw new Loi('Không có đường này', 404);
}
const sv = http.createServer((q, r) => { xuLy(q, r).catch((e) => { if (!(e instanceof Loi)) console.error(q.method, q.url, e); if (r.headersSent) return r.destroy(); json(r, { loi: e instanceof Loi ? e.message : 'Lỗi máy chủ: ' + e.message }, e.ma || 500); }); }); sv.requestTimeout = 0;
sv.on('error', (e) => { console.error(e.code === 'EADDRINUSE' ? `Cổng ${CONG} đang có chương trình khác dùng. AutoSub có thể đã mở sẵn: http://localhost:${CONG}` : e); process.exit(1); });
sv.listen(CONG, '127.0.0.1', () => console.log(`MRT AutoSub: http://localhost:${CONG} · ${FONT.size} font`));
