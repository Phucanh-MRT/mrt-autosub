# MRT AutoSub (bản 1)

Thả video người nói vào, máy tự nghe lời, tìm đoạn lặng và đoạn nói lặp, dàn chữ theo từng câu, rải tiếng động, rồi xuất ra CapCut, MP4 hoặc MOV chữ nền trong suốt. Mọi thứ chạy trên máy này.

## Chạy
Bấm đúp `Chay.cmd`, mở http://localhost:5800. Đóng cửa sổ đen là tắt.

## Có gì
- 240 mẫu chữ ở 15 chủ đề. 100 mẫu ở 10 chủ đề sau dùng lại khuôn của 140 mẫu gốc với chữ và màu riêng: soạn ở `data/chu-de-moi.txt`, chạy `node tools/tao-chu-de.mjs` để cập nhật. 140 mẫu gốc: làm đẹp 30, thời trang 30, đồ ăn 30, đám cưới 30, xe hơi 20. Font từng mẫu và mức giống mẫu gốc: `FONT-CUA-MAU.md`. Ảnh các mẫu: `anh-mau/`.
- Tiếng động theo từng chữ (mặc định) hoặc theo câu: từ thường một tiếng nhẹ, từ nhấn một tiếng rõ.
- 6 nền chữ. Trộn mẫu: nhập số mẫu, app bốc ngẫu nhiên đúng số đó trong cả kho rồi rải ngẫu nhiên cho các câu; bấm một thẻ mẫu thì cả video về một mẫu (`public/tron.js`).
- Khuôn mẫu nằm ở `public/khuon.js`, cách dàn câu nói vào khuôn ở `public/theomau.js`. Sửa xong mở `/cau.html?cau=0` (đổi 0 thành 1–6 hoặc `demo`) để máy tự soát chữ đè, tràn khung, sai thứ tự đọc; `/bang.html` để xem thẻ mẫu.
- Chữ sẫm được làm sáng lên khi đặt trên video. Tích "Giữ màu gốc của mẫu" để tắt.

## Cần biết
- Bản CapCut luôn là dự án mới tên "<tên video> - AutoSub", không ghi đè dự án cũ.
- CapCut chỉ nhận chữ một màu, nên chữ chuyển sắc thành màu ở giữa dải. Nền kính không làm mờ phía sau. Nhạc không tự nhỏ lại khi có tiếng nói.
- Cỡ chữ CapCut đo thật trên bản 10.1 cho 54 font; các font còn lại tính từ số đo trong file font (`_uoc`), chưa soi trên CapCut thật. Dải nhãn, vạch, sao gửi sang CapCut dưới dạng ảnh.
- Giọng ElevenLabs: vào mục Cắt lặng, bấm "Không cắt gì" để giữ nguyên giọng.
- Dự án nằm trong `projects/`, bản xuất ở `projects/<dự án>/xuat/`.
- Kiểm tra: `node --test test/*.test.mjs`.

## Cụm có nghĩa và nét riêng của mẫu (2026-12-30)
- `public/cum.js`: độ dính giữa hai từ, dùng chung cho ngắt câu (`lib/cau.mjs`) và chia câu vào khuôn (`public/theomau.js`). Từ ghép lấy ở `public/tughep.js`, gộp từ `data/tu-ghep.txt` và `data/tu-ghep-them.txt`.
- `netRieng()` trong `theomau.js`: chữ to nhất, dòng viết tay, số khổng lồ, dải nhãn. Câu nào cũng phải giữ; câu không có số thì chữ đầu vào chỗ con số.
- `public/hinh.js`: các hình nhỏ (nhẫn, cân, đồng hồ, máy bay giấy…). Khi chèn vào câu nói, hình chạm chữ thì tự bỏ.
- Tự soát: `cau.html?cau=tat` báo đè chữ, tràn khung, ngược thứ tự, xẻ từ, mất nét mẫu.

## Cài trên máy khác
- Cần Windows, Node.js, ffmpeg (có trong PATH), Chrome hoặc Edge, Python có `faster-whisper`, `torch`, `numpy`. Card NVIDIA giúp nghe lời và xuất nhanh hơn.
- Python: đặt môi trường ở `.venv/` trong thư mục này, hoặc chỉ đường dẫn qua biến `AUTOSUB_PYTHON`.
- Font không kèm trong kho. Cài font vào Windows; app tìm theo tên file trong `data/font-index.tsv` ở thư mục font của người dùng hoặc `C:/Windows/Fonts`. Tên file khác thì sửa dòng tương ứng.
- Biến tuỳ chọn: `AUTOSUB_PORT`, `AUTOSUB_CHROME`, `AUTOSUB_CAPCUT`, `AUTOSUB_PROJECTS`, `AUTOSUB_WHISPER`.

## Dùng như skill Claude Code
Chép `skill/SKILL.md` vào `~/.claude/skills/mrt-autosub/`, sửa lại đường dẫn app trong đó, rồi gõ `/mrt-autosub`. Chạy bằng dòng lệnh: `node tools/lam.mjs "<video>" --tron 5 --xuat mp4`.

## Chữ viết tay của mẫu
Mỗi mẫu là một dãy ô, ô nào viết tay trong ảnh gốc thì chữ rơi vào ô đó là viết tay. Lời nói rót vào các ô theo đúng thứ tự đọc, nên mẫu có viết tay ở ô đầu thì đầu câu viết tay, ở ô cuối thì cuối câu viết tay. Trong 140 mẫu gốc, 130 mẫu có viết tay, 10 mẫu không có (ld1, ld2, ld4, ld25, ld29, tt1, tt17, da1, dc19, dc24), thẻ của các mẫu này ghi "Không có viết tay".

## Sửa nhanh bằng FFmpeg
`lib/ffmpeg.mjs`, dùng qua `tools/lam.mjs` (kèm làm chữ) hoặc `tools/ffmpeg.mjs` (chỉ sửa video): lấy đoạn, đổi khung bám mặt (`py/mat.py`), lọc ồn, chuẩn âm lượng, ép dung lượng, kiểm file, SRT. Danh sách việc rút ý từ [kajisho5/ffmpeg-skill](https://github.com/kajisho5/ffmpeg-skill) (MIT); mã tự viết, không cài chương trình của kho đó.

## Cách hiện chữ học từ video mẫu (2027-01-01)
Tất cả tắt sẵn, dự án cũ giữ nguyên hình.
- **Chỉ nhấn ý chính** (`kieu.chiY`, `cau.chinh`): `lib/ychinh.mjs` chấm điểm từng câu, rải đều theo thời gian; sửa từng câu ở thẻ Lời.
- **Mẫu Dẫn + ý chính** (`yc1`–`yc8`, khối `Y` trong `public/khoi.js`): dòng dẫn nhỏ, ý chính to. `cau.dan` là dòng dẫn riêng.
- **Tránh mặt, đổi màu theo nền** (`kieu.tranhMat`, `kieu.mauTheoNen`): `py/soi.py` soi hình 2 lần mỗi giây, ghi `soi.json`; `public/soi.js` chọn chỗ và đo nền. Câu đã kéo tay thì giữ nguyên chỗ.
- **Chữ vào sớm** (`kieu.som`), **nhãn** (`nhan`: `phan` góc trên, `tin` có hạn giờ), **soát chữ** (`public/soat.js`), **bản thử** (`lib/thu.mjs`, `--thu 10`).

## Bộ màu chữ cả video
Cột phải, mục đầu tiên. 144 bộ: 142 bộ của thư viện màu trong hub MRT Auto Video Editor và 2 bộ Tết, chia nhóm, tìm theo tên, mô tả hoặc mã màu, có gợi ý theo lời nói. Tắt sẵn (Màu gốc của mẫu).
- `public/bomau.js`: kho màu và `vaiBo()` đổi bộ màu thành màu cho chữ thường, chữ đậm, viết tay, dải nhãn, hộp nền; tự nâng sáng hoặc hạ tối cho đủ tương phản. `toBo()` tô câu đã dàn, không đổi cỡ và chỗ đứng.
- Giữ nguyên khi đổi mẫu hoặc trộn mẫu. Chọn bộ màu thì bỏ màu từng vai đã chỉnh tay; chỉnh tay sau đó thì được giữ. Chữ dùng màu phẳng, không chuyển sắc.
- Dòng lệnh: `--bo-mau vq-mrt` hoặc `--bo-mau goi-y`.
