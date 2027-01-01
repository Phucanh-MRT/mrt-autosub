---
name: mrt-autosub
description: >
  MRT AutoSub: tự làm phụ đề typography cho video người nói. Nghe lời, chia câu theo cụm có nghĩa, dàn chữ theo 240 mẫu ở 15 chủ đề
  (làm đẹp, thời trang, đồ ăn, đám cưới, xe hơi, bất động sản, du lịch, giáo dục, công nghệ, kinh doanh, sức khoẻ, khuyến mãi, cảm hứng, mẹ và bé, lễ Tết), trộn ngẫu nhiên theo số mẫu đã chọn, tiếng động theo từng chữ, chỉ nhấn ý chính, tự đặt chữ tránh mặt, đổi màu chữ theo nền, nhãn phần và nhãn số liệu, bản thử 10 giây, cắt lặng và nói lặp,
  xuất CapCut / MP4 / MOV nền trong suốt / SRT. Kèm sửa nhanh bằng FFmpeg: lấy một đoạn, đổi khung dọc bám mặt, lọc ồn, chuẩn âm lượng, ép dung lượng, kiểm file. Dùng khi người dùng nói: /mrt-autosub, AutoSub, làm phụ đề typography, chữ chạy theo lời,
  phụ đề kiểu reel AutoSub Typo, trộn mẫu chữ, mở app 5800, đổi video ngang thành dọc, chuẩn âm lượng -14, nén video dưới mấy MB, kiểm file trước khi đăng. Không dùng để dựng motion graphic hay viết kịch bản.
---

# MRT AutoSub

App ở `D:/AI/Skill Edit video/MRT AutoSub`, mở tại http://localhost:5800. Trả lời tiếng Việt. Chi tiết mã: `README.md` trong thư mục app.

## 1. Bật app
Kiểm tra `curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:5800/`. Chưa phải 200 thì chạy nền: `cd "D:/AI/Skill Edit video/MRT AutoSub" && node server.mjs`. Đang chạy rồi thì dùng luôn, không tắt bản của người dùng. Đưa link, không tự mở tab.

## 2. Hai cách làm
- **Gọi không kèm video:** bật app, gửi link, nhắc một dòng: thả video vào, chọn mẫu hoặc bấm Trộn mẫu, rồi Xuất.
- **Có kèm video:** chạy
  `node tools/lam.mjs "<video>" --tron 5 --tu "tên riêng, từ tiếng Anh" --xuat mp4`
  - Ngành: `lam-dep`, `thoi-trang`, `do-an`, `cuoi`, `xe`, `bat-dong-san`, `du-lich`, `giao-duc`, `cong-nghe`, `kinh-doanh`, `suc-khoe`, `khuyen-mai`, `cam-hung`, `me-be`, `le-tet`. `--nganh` lấy mẫu đầu của ngành cho cả video.
  - `--tron 5` bốc ngẫu nhiên 5 mẫu trong cả 240 mẫu rồi rải ngẫu nhiên cho các câu, không theo ngành hay quy tắc nào; `--tron het` mỗi câu một mẫu. `--mau tt5` cả video một mẫu. Người dùng chưa nói số mẫu thì dùng `het`.
  - `--giu-tieng` khi giọng là ElevenLabs hoặc người dùng bảo không cắt.
  - `--xuat` nhận `mp4`, `mov`, `capcut`, nối bằng dấu phẩy. Chỉ xuất `capcut` khi người dùng yêu cầu, vì nó tạo dự án mới trong CapCut của họ.

  - Sửa nguồn trước khi làm chữ: `--doan 0:10-0:40`, `--khung 9:16` (bám mặt người nói), `--sach` (lọc ồn nền; không dùng cho giọng ElevenLabs). File gốc giữ nguyên, bản sửa nằm trong dự án.
  - Hoàn thiện MP4: `--lufs -14` (mức chung của mạng xã hội, nên dùng khi xuất để đăng), `--max-mb 50`. `--srt` ghi thêm phụ đề rời.
- **Chỉ cần sửa video, không làm chữ** (không cần bật app):
  `node tools/ffmpeg.mjs "<video>" --ra "<file mới>" --khung 9:16 --lufs -14`, cùng các cờ trên. Chỉ kiểm: `node tools/ffmpeg.mjs "<video>" --kiem`. Lệnh không ghi đè file đã có.
  Việc khác (ghép clip, đổi tốc độ, GIF, tách phông xanh) chưa có cờ riêng: viết lệnh ffmpeg, ghi ra file mới rồi chạy `--kiem`.

## 3. Cách hiện chữ (tắt sẵn, chỉ bật khi hợp)
| Cờ | Dùng khi |
|---|---|
| `--y-chinh 8` | Video dài trên 1 phút, video dạy học, video nhiều hình: chỉ hiện khoảng một ý mỗi 8 giây. Máy chọn |
| `--y "3,7,12"` | AI tự chọn câu. **Nên dùng**, vì hiểu nội dung hơn máy chọn |
| `--dan "3=Khâu tốn công nhất;7=Nói thật là"` | Dòng dẫn nhỏ trên ý chính, chỉ chạy với mẫu `yc1`–`yc8` |
| `--tranh-mat` | Khung ngang đặt chữ bên cạnh người; khung dọc đặt dưới mặt |
| `--mau-theo-nen` | Nền lúc sáng lúc tối: chữ tự đổi màu sẫm trên nền sáng |
| `--bo-mau goi-y` hoặc `--bo-mau <mã>` | Một bộ màu chung cho chữ cả video (144 bộ, mã ở `public/bomau.js`). `goi-y` chọn theo lời nói. Chỉ dùng khi người dùng muốn đồng bộ màu hoặc nêu màu; mặc định giữ màu gốc của mẫu |
| `--som 0.3` | Chữ vào trước lời 0,3 giây |
| `--nhan nhan.json` | `[{"loai":"phan","chu":"Bài thử 1","cau":1},{"loai":"tin","chu":"Nguồn: …","giay":12,"d":3}]` |

- Ngành `y-chinh` (mẫu `yc1`–`yc8`): dòng dẫn nhỏ, ý chính to, căn trái. Hợp nhất với ý chính. Trộn mẫu không bốc nhóm này.
- **Quy trình chọn ý:** chạy lần đầu với `--y-chinh 8 --thu 10`, đọc danh sách câu đánh số (★ là câu máy chọn), chọn lại bằng `--id <mã> --y "…"`. Ý chính phải tự đứng được khi không nghe tiếng. Câu nghe chưa trọn nghĩa thì bỏ, hoặc thêm dòng dẫn.
- Nhãn số liệu chỉ ghi ngày, giá, nguồn có trong lời nói hoặc người dùng đưa. Không tự bịa nguồn.

## 4. Duyệt bằng bản thử 10 giây
- Video dài trên 1 phút, hoặc lần đầu dùng một kiểu chữ: làm `--thu 10` (hoặc `--thu 10@0:30`) trước, gửi người dùng xem, được duyệt mới xuất cả video: `node tools/lam.mjs --id <mã> --xuat mp4`. Người dùng bảo "cứ làm" thì bỏ qua bước này.
- Chọn đoạn thử có người nói, có câu dài và có đổi cảnh, không lấy đoạn dễ nhất.
- Người dùng chê chung chung ("chưa đẹp", "sai rồi") thì hỏi lại một lần theo ba phần:
  1. **Giữ gì:** phần nào đang ổn, đừng đụng vào.
  2. **Sửa gì:** câu nào hoặc giây nào, sửa thành thế nào.
  3. **Vì sao:** khó đọc, che mặt, sai nhịp, không hợp thương hiệu…
  Người dùng đã nói rõ thì làm luôn, không bắt điền mẫu. Sửa đúng phần được nêu, giữ nguyên phần "giữ".

## 5. Trước khi báo xong
0. Đọc mục `viec` và `kiem` lệnh in ra. `dat: false` thì nói rõ từng dòng trong `loi`. Thấy "KHÔNG thấy mặt" hoặc "hình sẽ mềm" thì báo người dùng.
0b. Mục `soat` là các chỗ chữ quá nhỏ, quá dày, quá nhanh, đè mặt, chạm nhãn hoặc nằm trong vùng nút TikTok. Sửa hết chỗ sửa được, chỗ còn lại thì báo. Máy chỉ tìm được mặt nhìn thẳng, nên vẫn phải xem khung.
1. Đọc danh sách câu lệnh in ra. Câu nào nghe sai thì nói rõ câu nào, đề nghị chữ đúng.
2. Trích vài khung của MP4 bằng ffmpeg rồi xem: chữ không đè mặt, không tràn khung, đọc được.
3. Báo link sửa tiếp và đường dẫn file xuất.

## 6. Luật
- Không xoá, không sửa dự án trong `projects/` mà mình không tạo.
- Không làm tối, làm mờ video để chữ nổi lên.
- Câu nào cũng giữ nét riêng của mẫu, mỗi dòng chữ phải có nghĩa. Sửa cách dàn chữ xong thì chạy `node --test test/*.test.mjs` và mở `/cau.html?cau=tat` bằng Chrome không cửa sổ để soát cả 240 mẫu.
- Sửa `public/` thì tải lại trang là thấy; sửa `server.mjs` hoặc `lib/` phải bật lại máy chủ khi không có việc đang chạy.
