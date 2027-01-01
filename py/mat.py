# Tìm tâm mặt lớn nhất theo thời gian (2 hình/giây). In JSON: {"w","h","mat":[[giây, x, y, cỡ]], "soi"}; x, y tính theo tỉ lệ khung.
import json
import subprocess
import sys

import cv2
import numpy as np

nguon, w, h = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
W = 640
H = round(h * W / w / 2) * 2
if h > w:
    H = 640
    W = round(w * H / h / 2) * 2
doc = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', nguon, '-map', '0:v:0', '-vf', f'fps=2,scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], stdout=subprocess.PIPE)
nhan = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
ra, soi, truoc = [], 0, None
while True:
    b = doc.stdout.read(W * H)
    if len(b) < W * H:
        break
    anh = np.frombuffer(b, np.uint8).reshape(H, W)
    ds = nhan.detectMultiScale(anh, 1.1, 6, minSize=(max(24, H // 14),) * 2)
    if len(ds):
        # ưu tiên mặt lớn, gần chỗ vừa thấy, để không nhảy sang mảng nền giống mặt
        def diem(d):
            xa = 0 if truoc is None else abs(d[0] + d[2] / 2 - truoc) / W
            return d[2] * (1 - min(.8, xa * 1.5))
        x, y, a, c = max(ds, key=diem)
        truoc = x + a / 2
        ra.append([soi / 2, round((x + a / 2) / W, 4), round((y + c / 2) / H, 4), round(a / W, 4)])
    soi += 1
doc.wait()
print(json.dumps({'mat': ra, 'soi': soi}))
