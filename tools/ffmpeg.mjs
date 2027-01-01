// Sửa nhanh một video, không cần máy chủ. Luôn ghi ra file mới, không đè file gốc.
// node tools/ffmpeg.mjs "<video>" --ra "<file mới>" [--doan 0:10-0:40] [--khung 9:16] [--sach] [--lufs -14] [--max-mb 50]
// node tools/ffmpeg.mjs "<video>" --kiem
import fs from 'node:fs'; import fsp from 'node:fs/promises'; import path from 'node:path'; import { parseArgs } from 'node:util'; import { suaNguon, chuanAm, epNho, kiem, doan, khungCat } from '../lib/ffmpeg.mjs';
const hong = (s) => { console.error('LỖI: ' + s); process.exit(1); };
try {
  const gop = process.argv.slice(2).flatMap((x, i, a) => a[i - 1] === '--lufs' ? [] : x === '--lufs' ? ['--lufs=' + a[i + 1]] : [x]); // số âm cần dấu =
  const { values: v, positionals: d } = parseArgs({ args: gop, allowPositionals: true, options: { ra: { type: 'string' }, doan: { type: 'string' }, khung: { type: 'string' }, sach: { type: 'boolean' }, lufs: { type: 'string' }, 'max-mb': { type: 'string' }, kiem: { type: 'boolean' } } });
  if (d.length !== 1 || !fs.existsSync(d[0])) hong('cần đúng một file video có thật'); const lufs = v.lufs === undefined ? undefined : +v.lufs, mb = v['max-mb'] === undefined ? undefined : +v['max-mb']; if (lufs !== undefined && !(lufs <= -5 && lufs >= -40)) hong('--lufs trong khoảng -40 đến -5'); if (mb !== undefined && !(mb > 0)) hong('--max-mb cần số dương');
  let f = d[0]; const viec = []; if (!v.kiem) {
    if (!v.ra) hong('cần --ra "<file mới>"'); if (fs.existsSync(v.ra)) hong('file đích đã có, chọn tên khác: ' + v.ra); if (!/\.(mp4|mov)$/i.test(v.ra)) hong('file đích cần đuôi .mp4 hoặc .mov'); const lay = v.doan && doan(v.doan); if (v.khung) khungCat(100, 100, v.khung); if (!lay && !v.khung && !v.sach && lufs === undefined && !mb) hong('chưa nói cần sửa gì');
    try { if (lay || v.khung || v.sach) viec.push(...await suaNguon(f, v.ra, { lay, khung: v.khung, sach: v.sach })); else await fsp.copyFile(f, v.ra); f = v.ra; if (lufs !== undefined) viec.push(await chuanAm(f, lufs)); if (mb) viec.push(await epNho(f, mb)); } catch (e) { await fsp.rm(v.ra, { force: true }); throw e; }
  }
  const k = await kiem(f, { lufs, mb }); console.log(JSON.stringify({ file: path.resolve(f), viec, kiem: k }, null, 1)); if (!k.dat) process.exitCode = 2;
} catch (e) { hong(e.message); }
