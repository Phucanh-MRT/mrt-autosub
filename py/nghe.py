"""Nghe lời 2 lần. python nghe.py <file> <ra.json> [--tu "từ riêng, tên riêng"]
Lần 1: cả bài. Lần 2: chỉ nghe lại các đoạn chưa chắc / bị bỏ trống, thay khi chắc hơn. Tìm khoảng không có giọng bằng Silero VAD (nói nhỏ vẫn giữ)."""
import argparse, json, os, re, subprocess, sys, unicodedata
import numpy as np
sys.stdout.reconfigure(encoding="utf-8", errors="replace"); sys.stderr.reconfigure(encoding="utf-8", errors="replace")
try:
    import torch
    if hasattr(os, "add_dll_directory"): os.add_dll_directory(os.path.join(os.path.dirname(torch.__file__), "lib"))
    CUDA = torch.cuda.is_available()
except Exception: CUDA = False
from faster_whisper import WhisperModel
from faster_whisper.vad import VadOptions, get_speech_timestamps
ap = argparse.ArgumentParser(); ap.add_argument("vao"); ap.add_argument("ra"); ap.add_argument("--tu", default=""); ap.add_argument("--tieng", default="vi"); z = ap.parse_args()
SR = 16000
def bao(p, s): print(f"P {p:.3f} {s}", flush=True)
bao(.02, "Đọc tiếng")
r = subprocess.run(["ffmpeg", "-v", "error", "-i", z.vao, "-map", "0:a:0", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True)
if r.returncode or not r.stdout: sys.exit("Video không có tiếng, không nghe được lời.")
au = np.frombuffer(r.stdout, np.float32).copy(); dai = len(au) / SR
noi = [(s["start"] / SR, s["end"] / SR) for s in get_speech_timestamps(au, VadOptions(threshold=.35, min_silence_duration_ms=120, speech_pad_ms=40, min_speech_duration_ms=80))]
trong_noi = lambda a, b: sum(max(0, min(b, y) - max(a, x)) for x, y in noi)
bao(.08, "Nạp bộ nhận diện")
ten = os.environ.get("AUTOSUB_WHISPER", "large-v3")
model = WhisperModel(ten, device="cuda", compute_type="float16") if CUDA else WhisperModel(ten, device="cpu", compute_type="int8")
RAC = re.compile(r"(hãy (đăng ký|subscribe)|subscribe cho kênh|ghiền mì gõ|đừng quên (like|đăng ký)|cảm ơn (các bạn )?đã (theo dõi|xem)|để không bỏ lỡ những video|hẹn gặp lại các bạn trong)", re.I)
def nghe(a, b, **k):
    seg, _ = model.transcribe(au[int(a * SR):int(b * SR)], language=z.tieng or None, word_timestamps=True, condition_on_previous_text=False, hotwords=z.tu or None, **k); ra = []
    for s in seg:
        w = [dict(w=unicodedata.normalize("NFC", x.word.strip()), s=round(float(a + x.start), 3), e=round(float(a + x.end), 3), p=round(float(x.probability), 3)) for x in s.words or [] if x.word.strip()]
        if not w: continue
        if w[0]["w"][:1].isupper(): w[0]["dau"] = 1   # đầu một đoạn nói: Whisper viết hoa nhưng hay quên dấu chấm ở câu trước
        d = max(.01, w[-1]["e"] - w[0]["s"]); pb = np.mean([x["p"] for x in w])
        if RAC.search(s.text) and (trong_noi(w[0]["s"], w[-1]["e"]) / d < .5 or s.no_speech_prob > .5 or pb < .45): continue   # câu Whisper hay tự bịa khi chỉ có nhạc / im lặng
        if trong_noi(w[0]["s"], w[-1]["e"]) < .08: continue
        ra += w
        if b - a > dai * .9: bao(.12 + .6 * min(1, s.end / dai), "Lần 1: nghe cả bài")
    return ra
T = nghe(0, dai, beam_size=5, vad_filter=False)
# lần 2
nghi = []; ep = []
for x in T:
    if x["e"] - x["s"] > .9 and trong_noi(x["s"], x["e"]) > .8: nghi.append((x["s"] - .05, x["e"] + .05)); ep.append((x["s"], x["e"]))   # một chữ mà kéo dài: thường là Whisper nuốt mất câu nói lặp
    elif x["p"] < .5: nghi.append((x["s"] - .9, x["e"] + .9))
bien = [0.] + [v for x in T for v in (x["s"], x["e"])] + [dai]
for a, b in zip(bien[::2], bien[1::2]):
    if b - a > .8 and trong_noi(a, b) > .5: nghi.append((a - .4, b + .4))      # có giọng mà không ra chữ
nghi = sorted((max(0, a), min(dai, b)) for a, b in nghi); gop = []
for a, b in nghi:
    if gop and a < gop[-1][1] and b - gop[-1][0] < 25: gop[-1] = (gop[-1][0], max(b, gop[-1][1]))
    else: gop.append((a, b))
thay = 0
for i, (a, b) in enumerate(gop):
    bao(.74 + .2 * i / max(1, len(gop)), f"Lần 2: dò lại chỗ chưa chắc {i + 1}/{len(gop)}")
    if b - a < .4: continue
    lo = max([x["e"] for x in T if x["e"] <= a + .25] + [a]); hi = min([x["s"] for x in T if x["s"] >= b - .25] + [b])   # mép nằm giữa hai từ, không xẻ đôi từ
    if hi - lo < .3: continue
    cu = [x for x in T if x["s"] >= lo - .01 and x["e"] <= hi + .01]; moi = [x for x in nghe(lo, hi, beam_size=8, vad_filter=False) if x["e"] <= hi + .3]
    if not moi: continue
    pc = np.mean([x["p"] for x in cu]) if cu else 0; pm = np.mean([x["p"] for x in moi])
    nuot = any(a <= u and v <= b for u, v in ep) and len(moi) > len(cu) and pm > .6
    if nuot or pm > pc + .04 and len(moi) >= len(cu) * .7: T = sorted([x for x in T if x not in cu] + moi, key=lambda x: x["s"]); thay += 1
# Whisper hay kéo dài từ cuối câu qua khoảng lặng: kẹp mép từ vào vùng có giọng
for i, x in enumerate(T):
    v = [(max(x["s"], a), min(x["e"], b)) for a, b in noi if min(x["e"], b) - max(x["s"], a) > .04]
    if v: v0 = max(v, key=lambda q: q[1] - q[0]) if v[-1][0] - v[0][1] > .5 else (v[0][0], v[-1][1]); x["s"], x["e"] = round(v0[0], 3), round(v0[1], 3)
    if i and x["s"] < T[i - 1]["e"]: T[i - 1]["e"] = max(T[i - 1]["s"] + .02, x["s"])
    if x["e"] <= x["s"]: x["e"] = round(x["s"] + .06, 3)
diem = round(100 * float(np.mean([min(1, x["p"] * 1.02) for x in T]))) if T else 0
lang = []; m = 0.
for a, b in noi + [(dai, dai)]:
    if a - m > .2: lang.append([round(m, 3), round(a, 3)])
    m = max(m, b)
json.dump(dict(tu=T, dai=round(dai, 3), diem=diem, langs=lang, noiLai=len(gop), thay=thay), open(z.ra, "w", encoding="utf-8"), ensure_ascii=False); bao(1, "Xong")
