# Soi hình 2 lần mỗi giây: chỗ có mặt người và độ sáng từng ô 12×12 của khung. Ghi JSON cho public/soi.js.
# python py/soi.py <video> <rộng> <cao> <file ra>
import json
import subprocess
import sys

import cv2
import numpy as np

nguon, w, h, ra = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
O, FPS = 12, 2
k = 640 / max(w, h)
W, H = max(2, round(w * k / 2) * 2), max(2, round(h * k / 2) * 2)
doc = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', nguon, '-map', '0:v:0', '-vf', f'fps={FPS}:start_time=0,scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], stdout=subprocess.PIPE)
nhan = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
mat, sang, soi, truoc = [], [], 0, None
while True:
    b = doc.stdout.read(W * H)
    if len(b) < W * H:
        break
    anh = np.frombuffer(b, np.uint8).reshape(H, W)
    sang.append(cv2.resize(anh, (O, O), interpolation=cv2.INTER_AREA).tobytes().hex())
    ds = nhan.detectMultiScale(anh, 1.1, 6, minSize=(max(24, min(W, H) // 12),) * 2)
    if len(ds):
        x, y, a, c = max(ds, key=lambda d: d[2] * (1 - min(.8, 0 if truoc is None else abs(d[0] + d[2] / 2 - truoc) / W * 1.5)))
        truoc = x + a / 2
        mat.append([soi / FPS, round((x + a / 2) / W, 4), round((y + c / 2) / H, 4), round(a / W, 4)])
    soi += 1
    if soi % 40 == 0:
        print('P', soi / FPS, flush=True)
if doc.wait() != 0 or not soi:
    sys.exit('không đọc được hình')
# bỏ "mặt" lạc loài: chỉ thấy một lần, xa hẳn các lần trước sau
sach = [m for i, m in enumerate(mat) if any(abs(n[0] - m[0]) <= 2 and abs(n[1] - m[1]) < .12 and abs(n[2] - m[2]) < .12 and .6 < n[3] / m[3] < 1.7 for j, n in enumerate(mat) if j != i)] if len(mat) > 2 else mat
with open(ra, 'w', encoding='utf8') as f:
    json.dump({'fps': FPS, 'o': O, 'mat': sach, 'sang': sang}, f)
