// SỬA NGUỒN trước khi làm chữ, HOÀN THIỆN và KIỂM file sau khi xuất. Chỉ dùng FFmpeg có sẵn trên máy.
// Danh sách việc rút ý từ kajisho5/ffmpeg-skill (MIT); mã tự viết, không kèm chương trình của họ.
import fs from 'node:fs'; import fsp from 'node:fs/promises'; import path from 'node:path'; import { chay, cat, probe } from './xuat.mjs';
const GOC = path.join(import.meta.dirname, '..');
const python = () => { const f = [process.env.AUTOSUB_PYTHON, path.join(GOC, '.venv/Scripts/python.exe'), path.join(GOC, '../training edit video/tools/.venv/Scripts/python.exe')].find((x) => x && fs.existsSync(x)); if (!f) throw new Error('Không thấy Python của app để tìm mặt.'); return f; };

export function giay(s) { const t = String(s).trim(); if (!/^(\d+:){0,2}\d+(\.\d+)?$/.test(t)) throw new Error('giờ không đúng: ' + s + ' (ví dụ 75 hoặc 1:15)'); return t.split(':').reduce((a, b) => a * 60 + +b, 0); }
export function doan(s) { const [a, b, ...du] = String(s).split('-'); if (b === undefined || du.length) throw new Error('đoạn cần dạng 0:10-0:40'); const r = [giay(a), giay(b)]; if (r[1] - r[0] < .5) throw new Error('đoạn quá ngắn hoặc ngược'); return r; }

/** Khung cắt lớn nhất đúng tỉ lệ nằm trong w × h, cạnh chẵn. */
export function khungCat(w, h, tiLe) { const m = /^(\d+):(\d+)$/.exec(tiLe); if (!m || !+m[1] || !+m[2]) throw new Error('khung cần dạng 9:16'); const k = m[1] / m[2]; const c = (x) => Math.floor(x / 2) * 2; return w / h > k ? { w: c(h * k), h: c(h) } : { w: c(w), h: c(w / k) }; }
/** Đường đi của khung theo tâm mặt: đứng yên khi mặt còn gần giữa; mặt rời hẳn sang chỗ khác thì khung dời cùng lúc, cùng quãng thời gian. Trả về [[lúc bắt đầu, từ, đến, số giây dời]]. */
export function duongDi(mat, truc, toan, khung) {
  const het = toan - khung; const kep = (x) => Math.round(Math.max(0, Math.min(het, x))); if (!mat.length) return [[0, kep(het / 2), kep(het / 2), 0]];
  const giua = (a) => [...a].sort((x, y) => x - y)[a.length >> 1]; const v = mat.map((m, i) => giua(mat.slice(Math.max(0, i - 1), i + 2).map((x) => x[truc])) * toan), t = mat.map((m) => m[0]);
  let c = giua(v.slice(0, 4)), lech = -1; const ra = [[0, kep(c - khung / 2), kep(c - khung / 2), 0]];
  for (let i = 0; i < v.length; i++) {
    if (Math.abs(v[i] - c) < khung * .15) { lech = -1; continue; } if (lech < 0) lech = i; if (t[i] - t[lech] < 1) continue;
    let k = i; while (k > lech && Math.abs(v[k - 1] - v[i]) < khung * .1) k--; const yen = t[i] - t[k] >= 1; if (!yen && t[i] - t[lech] < 2) continue; // chờ người đứng lại; đi mãi thì bám theo từng chặng
    const moi = yen ? giua(v.slice(k, i + 1)) : v[i], [t0, , cu, d0] = ra.at(-1), den = kep(moi - khung / 2), a = Math.max(t0 + d0, t[lech] - .4, 0), b = Math.max(a + .8, yen ? t[k] : t[i]); c = moi; lech = -1; if (Math.abs(den - cu) > 2) ra.push([+a.toFixed(2), cu, den, +(b - a).toFixed(2)]);
  }
  if (lech >= 0 && t.at(-1) - t[lech] >= .5) { const [t0, , cu, d0] = ra.at(-1), den = kep(v.at(-1) - khung / 2), a = Math.max(t0 + d0, t[lech] - .4, 0); if (Math.abs(den - cu) > 2) ra.push([+a.toFixed(2), cu, den, +Math.max(.8, t.at(-1) - a).toFixed(2)]); } // hết video khi người vẫn đang đi
  return ra;
}
/** Biểu thức crop: mỗi lần dời đều vào êm, ra êm. */
export const bieuThuc = (d) => d.slice(1).reduce((a, [t, x, y, T]) => { const u = `clip((t-${t})/${T}\\,0\\,1)`; return `${a}+(${y - x})*${u}*${u}*(3-2*${u})`; }, String(d[0][2]));

/** Sửa nguồn trong MỘT lần mã hoá: lấy đoạn, đổi khung bám mặt, lọc ồn. */
export async function suaNguon(f, ra, { lay, khung, sach } = {}) {
  const i = await probe(f); if (!i.w) throw new Error('file không có hình'); if (i.hdr) throw new Error('video HDR: đưa thẳng vào app, app tự đổi màu; chưa hỗ trợ sửa nguồn trước'); if (lay && lay[0] >= i.dai) throw new Error('đoạn nằm ngoài video'); const vao = lay ? ['-ss', String(lay[0]), '-t', String(Math.min(lay[1], i.dai) - lay[0])] : []; const lv = [], bao = [];
  if (lay) bao.push(`lấy ${lay[0]}–${Math.min(lay[1], i.dai).toFixed(1)} s`);
  if (khung) {
    const k = khungCat(i.w, i.h, khung); if (k.w >= i.w - 2 && k.h >= i.h - 2) bao.push('đã đúng khung ' + khung); else {
      const m = JSON.parse((await cat(python(), [path.join(GOC, 'py/mat.py'), f, String(i.w), String(i.h)])).toString()); let mat = m.mat, soi = m.soi; if (lay) { mat = mat.filter((x) => x[0] >= lay[0] && x[0] < lay[1]).map((x) => [x[0] - lay[0], ...x.slice(1)]); soi = Math.round((Math.min(lay[1], i.dai) - lay[0]) * 2); }
      const ngang = k.w < i.w - 2, d = duongDi(mat, ngang ? 1 : 2, ngang ? i.w : i.h, ngang ? k.w : k.h), b = bieuThuc(d);
      lv.push(ngang ? `crop=${k.w}:${k.h}:${b}:0` : `crop=${k.w}:${k.h}:0:${b}`); if (Math.min(k.w, k.h) < 1080) { const [a, b] = khung.split(':').map(Number), z = 1080 / Math.min(a, b); lv.push(`scale=${Math.round(a * z / 2) * 2}:${Math.round(b * z / 2) * 2}:flags=lanczos`); }
      bao.push(`khung ${khung}, ${mat.length ? `thấy mặt ${mat.length}/${soi} lần soi, dời khung ${d.length - 1} lần` : 'KHÔNG thấy mặt nên cắt giữa'}`); if (Math.min(k.w, k.h) < 900) bao.push(`phóng từ ${k.w}x${k.h} nên hình sẽ mềm hơn bản gốc`);
    }
  }
  const la = sach && i.tieng ? ['-af', 'highpass=f=70,afftdn=nr=12:nf=-45:tn=1'] : []; if (la.length) bao.push('lọc ồn nền');
  const ma = (nv) => nv ? ['-c:v', 'h264_nvenc', '-preset', 'p5', '-rc', 'vbr', '-cq', '17', '-b:v', '0'] : ['-c:v', 'libx264', '-preset', 'fast', '-crf', '16']; const lenh = (nv) => ['-y', ...vao, '-i', f, '-map', '0:v:0', '-map', '0:a:0?', ...(lv.length ? ['-vf', lv.join(',') + ',setsar=1'] : []), ...la, ...ma(nv), '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', ra];
  try { await chay('ffmpeg', lenh(true)); } catch { await chay('ffmpeg', lenh(false)); } return bao;
}

const thay = async (tam, f) => { try { await fsp.rename(tam, f); } catch (e) { await fsp.rm(tam, { force: true }); throw e; } }; const tamCua = (f) => f.replace(/(\.[^.]+)$/, `.tam-${process.pid}$1`);
const doLoud = async (f, I, loc = '') => { const e = await chay('ffmpeg', ['-i', f, '-map', '0:a:0', '-af', `${loc}loudnorm=I=${I}:TP=-1.5:LRA=11:print_format=json`, '-f', 'null', '-']); return JSON.parse(e.slice(e.lastIndexOf('{'), e.lastIndexOf('}') + 1)); };
/** Đưa âm lượng về mức chung. Hình chép nguyên; tăng giảm đều cả bài rồi chặn đỉnh, không bóp nhỏ to. */
export async function chuanAm(f, I = -14) {
  const m = await doLoud(f, I), cu = +m.input_i; if (!Number.isFinite(cu)) return 'không có tiếng để chỉnh'; const g = I - cu; if (Math.abs(g) < .5 && +m.input_tp <= -1) return `âm lượng đã đúng ${cu} LUFS`; const t = tamCua(f);
  // chặn đỉnh làm nhỏ đi một chút nên đo lại rồi bù, tối đa 3 lần
  let them = g, sau; for (let k = 0; k < 3; k++) { const loc = `volume=${them.toFixed(2)}dB,aresample=192000,alimiter=limit=0.82:attack=4:release=60:level=0,aresample=48000`; sau = await doLoud(f, I, loc + ','); const thieu = I - +sau.input_i; if (Math.abs(thieu) < .3 || k === 2) { await chay('ffmpeg', ['-y', '-i', f, '-map', '0', '-c', 'copy', '-af', loc, '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', t]); break; } them += thieu; }
  await thay(t, f); return `âm lượng ${cu} → ${sau.input_i} LUFS`;
}
/** Ép dung lượng xuống dưới mức cần, giữ nguyên kích thước khung. */
export async function epNho(f, mb) {
  const cu = (await fsp.stat(f)).size / 1e6; if (cu <= mb) return `đã dưới ${mb} MB (${cu.toFixed(1)} MB)`; const i = await probe(f), t = tamCua(f); const at = 128; let v = mb * 8000 / i.dai * .95 - at; if (v < 500) throw new Error(`${mb} MB quá nhỏ cho ${i.dai.toFixed(0)} giây, hình sẽ vỡ; cần ít nhất ${Math.ceil((500 + at) * i.dai / 7600)} MB`);
  for (let k = 0; k < 3; k++) { const b = Math.round(v) + 'k'; const nen = (c) => chay('ffmpeg', ['-y', '-i', f, '-map', '0', ...c, '-b:v', b, '-maxrate', Math.round(v * 1.4) + 'k', '-bufsize', Math.round(v * 2) + 'k', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', at + 'k', '-movflags', '+faststart', t]); try { await nen(['-c:v', 'h264_nvenc', '-preset', 'p7', '-multipass', 'fullres', '-rc', 'vbr']); } catch { await nen(['-c:v', 'libx264', '-preset', 'medium']); } const moi = (await fsp.stat(t)).size / 1e6; if (moi <= mb) { await thay(t, f); return `dung lượng ${cu.toFixed(1)} → ${moi.toFixed(1)} MB`; } v *= mb / moi * .96; }
  await fsp.rm(t, { force: true }); throw new Error(`không ép được xuống ${mb} MB`);
}

/** Kiểm file giao: giải mã trọn file, đo thật. Trả về { dat, dong, loi }. */
export async function kiem(f, { lufs, mb, dai } = {}) {
  const j = JSON.parse((await cat('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', f])).toString()), v = j.streams.find((s) => s.codec_type === 'video'), a = j.streams.find((s) => s.codec_type === 'audio'), loi = [], T = +j.format.duration, co = (await fsp.stat(f)).size / 1e6; if (!v) return { dat: false, dong: [], loi: ['không có hình'] };
  const e = await new Promise((ok, hong) => { const d = []; chay('ffmpeg', ['-v', 'info', '-nostats', '-i', f, '-map', '0:v:0', '-vf', 'scale=320:-2,blackdetect=d=0.4:pix_th=0.06,freezedetect=n=-60dB:d=2,metadata=mode=print:file=-', '-an', '-f', 'null', '-'], { dong: (l) => { if (/black_start|freeze_start/.test(l)) d.push(l); } }).then(() => ok(d), hong); });
  const den = e.filter((l) => l.includes('black_start')).map((l) => +l.split('=').pop()), dung = e.filter((l) => l.includes('freeze_start')).map((l) => +l.split('=').pop()); const lau = (x) => x.map((t) => t.toFixed(1) + 's').join(', ');
  const dong = [`${v.width}x${v.height}, ${T.toFixed(1)} s, ${co.toFixed(1)} MB, ${v.codec_name} ${v.pix_fmt}`]; if (den.length) loi.push('khung đen ở ' + lau(den)); if (dung.length) loi.push('hình đứng yên từ 2 giây ở ' + lau(dung)); if (v.width % 2 || v.height % 2) loi.push('cạnh khung lẻ');
  if (!a) loi.push('không có tiếng'); else { const l = Math.abs(+v.duration - +a.duration); if (l > .12) loi.push(`hình và tiếng dài lệch ${l.toFixed(2)} s`); const m = await doLoud(f, lufs ?? -14); dong.push(`âm lượng ${m.input_i} LUFS, đỉnh ${m.input_tp} dBTP`); if (lufs !== undefined && !(Math.abs(+m.input_i - lufs) <= 1)) loi.push(`âm lượng lệch mức ${lufs} LUFS`); if (+m.input_tp > -.5) loi.push('đỉnh tiếng sát mức vỡ'); }
  if (mb && co > mb) loi.push(`quá ${mb} MB`); if (dai && Math.abs(T - dai) > .15) loi.push(`dài ${T.toFixed(2)} s, đáng lẽ ${dai.toFixed(2)} s`); return { dat: !loi.length, dong, loi };
}

/** Phụ đề rời SRT theo giờ của video sau khi cắt. */
export function srt(p, g) { const z = (t) => { const m = Math.round(t * 1000), n = (x, k = 2) => String(x).padStart(k, '0'); return `${n(Math.floor(m / 3600000))}:${n(Math.floor(m / 60000) % 60)}:${n(Math.floor(m / 1000) % 60)},${n(m % 1000, 3)}`; }; const L = p.cau.filter((c) => !c.tat).map((c) => c.tu.filter((t) => g.con((t.s + t.e) / 2))).filter((t) => t.length).map((t) => ({ a: g.ra(t[0].s), b: g.ra(t.at(-1).e), w: t.map((x) => x.w).join(' ') })).sort((x, y) => x.a - y.a); return L.map((x, i) => { const b = Math.min(Math.max(x.b, x.a + .5), L[i + 1]?.a ?? g.tong, g.tong); return `${i + 1}\n${z(x.a)} --> ${z(Math.max(b, x.a + .05))}\n${x.w}\n`; }).join('\n'); }
