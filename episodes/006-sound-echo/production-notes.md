# Tập 006 — Ghi chú sản xuất

Bản nháp được người dùng yêu cầu triển khai ngày 10/12/2026. Đây là quyền tạo bản nháp, không phải duyệt kịch bản/storyboard/video đã hoàn thành. approvals.json vẫn trống.

- 10 cảnh SVG nguyên bản, 36 câu Việt với display/narration/subtitle riêng.
- Trúc Ly, VieNeu v3 Turbo ONNX CPU/fp32 theo config/voice.json và model lock hiện có; giữ source clips, cache và provider settings.
- Hook h01 đo 1,182 giây trước assembly; timeline 2916 frame, 97,2 giây ở 30 FPS sau audio thực đo và khoảng dừng có chủ đích.
- Hình hạt khí và đường truyền là mô hình làm chậm, phóng đại. Hạt dao động quanh vị trí cân bằng; các tia dùng cùng tốc độ minh họa nên đường dài đến muộn hơn. Không khẳng định ngưỡng tiếng vang phổ quát.
- Mẫu xung nhiễu tổng hợp v0 bị người dùng nhận xét không phải tiếng vỗ tay. Đã thay bằng bản thu Single Clap, G.M_Isaac, Freesound 860150, CC0; giữ public HQ preview và bản WAV chuyển đổi. Toàn bộ nguồn/giấy phép/checksum ở source-audio.json. Đây là bản preview công khai, không phải original WAV yêu cầu đăng nhập.
- Tiếng vỗ thật giống nhau trong mọi điều kiện. Chỉ phản xạ phòng được xử lý bằng mô hình multi-tap minh họa. Không phải bản thu trước/sau trong một phòng thật; không phải hệ số hấp thụ hoặc RT60 đo đạc. Giữ cùng gain, không normalize A/B riêng.
- Tên file recorded-*.wav tránh browser dùng lại mẫu tổng hợp từ cache. V0 giữ dưới out/006-sound-echo/synthetic-demo-v0.
- 6 đoạn demo không chồng lời dẫn; biểu đồ đỉnh sóng lấy từ chính các mẫu WAV. Phụ đề chỉ phủ khoảng lời nói thực đo.

## Tái tạo

1. `npm run episode:voice -- --id 006-sound-echo --draft`
2. `npm run episode:timeline -- --id 006-sound-echo`
3. Nếu thiếu nguồn, tải public HQ MP3 theo URL và checksum trong source-audio.json; FFmpeg chuyển sang 48 kHz mono WAV. Không thay nguồn âm ngầm định.
4. `services/tts/.venv/bin/python scripts/sound-demos.py` (bước timeline ghi lại assets.json, nên luôn tạo demo sau timeline).
5. `npm run episode:validate -- --id 006-sound-echo`
6. `npm run episode:preview -- --id 006-sound-echo`
7. `npm run episode:render -- --id 006-sound-echo --draft`
8. `npm run episode:review -- --id 006-sound-echo`

Xem bằng Remotion Studio: http://localhost:3000/SoundEchoVertical. Timeline, captions và đám hạt được điều khiển bởi file/mô hình; tiêu đề có Interactive.Div. Chỉnh câu chữ trong file script/storyboard rồi tạo lại audio/timeline tương ứng.

Kiểm tra trước export: typecheck/lint/existing checks đạt; focused smoke checks xác nhận hạt không đổi thứ tự, độ lệch bị chặn, đường phản xạ dài hơn, nguồn/asset checksum hợp lệ, không ghi duyệt giả, A/B cùng mẫu trực tiếp, phần đuôi âm của B nhỏ hơn A. 78 preview frames có 61 caption layout records, không overflow; frame 0 khớp khi render lại sau các frame không tuần tự. Các kiểm tra này không thay thế nghe/xem đầy đủ hoặc duyệt con người.

## Revision 2 — Three.js

Người dùng yêu cầu thử mô hình 3D. Thay 10 cảnh bằng ThreeCanvas/React Three Fiber: phòng cắt mở có hai tường, loa và người nghe; rèm có nếp gấp, thảm dệt có tua và sofa bọc mềm; khối phần tử khí với một hạt vàng; cấu trúc sợi phóng đại. Phòng là mô hình minh họa, không phải nghiệm âm học toàn phòng.

Các tia phản xạ một/hai lần dùng phương pháp ảnh gương qua mặt phẳng. Đã kiểm tra góc tới/góc phản xạ và các điểm nằm trong phòng. Vị trí, biên độ và camera lấy trực tiếp từ frame; không dùng useFrame để tích lũy trạng thái. Góc camera A/B trong cảnh nghe lại giữ cố định.

Giữ nguyên checksum lời đọc, 36 khoảng phụ đề thực đo và nguồn tiếng vỗ tay so với bản SVG v1. Tốc độ trên hình được làm chậm; không suy độ trễ audio hoặc RT60 từ chuyển động của tia trên hình. Độ đậm tia và độ giảm biên độ là minh họa định tính, không phải hệ số vật liệu đã đo.

Editorial v1 và mã composition cũ lưu dưới revisions/v1-svg; bằng chứng cũ dưới out/006-sound-echo/svg-v1-evidence. Renderer giữ MP4 cũ theo checksum trước khi thay bản nháp. Các mốc duyệt con người vẫn pending.

Kiểm tra frame 782 trước/sau khi tua sang frame 2005 ban đầu phát hiện ba điểm ảnh nền lệch một mức màu, hai điểm nằm ngoài ThreeCanvas. Render liên tiếp cùng frame không lệch. Thay riêng nền CSS radial-gradient bằng nền màu cố định loại bỏ sai khác; frame 782 sau khi tua cảnh trùng byte hoàn toàn. Bằng chứng đối chứng và checksum ở out/006-sound-echo/3d-order/result.json.
