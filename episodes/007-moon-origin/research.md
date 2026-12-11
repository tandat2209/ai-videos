# Tập 007 — Ai đẩy Mặt Trăng quay quanh Trái Đất?

Tiếp nối tập 001, theo yêu cầu người dùng ngày 11-12-2026. Đây là bản nháp; ba cổng human approval đều pending.

## Luận điểm và nguồn đã đọc

- `origin`: NASA Moon Formation, How did the Moon form?, Written in Stone, Model Behavior: nguồn gốc va chạm khoảng 4,5 tỉ năm trước được ủng hộ bởi mẫu đá và mô hình; còn nhiều biến thể, gồm tạo vệ tinh trực tiếp. Video minh họa một kịch bản đĩa/bồi tụ, không tuyên bố đây là diễn biến duy nhất.
- `inheritance`: NASA poster p. 1, How did our Moon form?: vật chất được tung lên quỹ đạo rồi tụ lại, va chạm xiên bổ sung mômen động lượng. Không dùng thuật ngữ mômen động lượng trong lời dẫn cho THCS. Không gán sự quay quanh Trái Đất cho tự quay của Trái Đất kéo lê Mặt Trăng.
- `inertia`: OpenStax 5.2: không có hợp lực thì thẳng đều; phản thực tế bỏ tất cả lực trong mô hình quán tính.
- `orbit`: ESA What is an orbit?/Reaching orbit: lực hút uốn cong chuyển động thành quỹ đạo; rơi tự do không đồng nghĩa khoảng cách tới mặt đất luôn giảm.
- `evidence`: NASA Written in Stone: thành phần đá/đồng vị giống nhau là nhóm bằng chứng; không tự nó chứng minh duy nhất một va chạm.
- `evolution`: NASA Lunar Archaeology: quỹ đạo đã tiến hóa do tương tác thủy triều. Không nói vận tốc hay bán kính bây giờ được giữ nguyên từ va chạm.

## Giới hạn hoạt họa

Mô hình Trái Đất cố định, quỹ đạo tròn ở các cảnh cơ học; không theo tỉ lệ kích thước/khoảng cách/thời gian. Cảnh va chạm và bồi tụ là sơ đồ kể cơ chế có nhãn, không giải phương trình N-body/SPH và không suy ra thời lượng bồi tụ. Vật chất không dừng khi tụ lại; giữ một cụm có chuyển động liên tục xuyên qua chuyển cảnh. Không vẽ tất cả vật chất đĩa thành Trăng. Các vector tiếp tuyến và hướng tâm phải vuông góc trong mô hình tròn. Mũi tên vận tốc không phải một lực. Phản thực tế và thực tế có cùng điểm đầu, vận tốc đầu và thời gian minh họa.

## Liên hệ học sinh THCS

Dùng lực, chuyển động và hấp dẫn ở mức nền tảng; nguồn gốc Mặt Trăng và quỹ đạo là mở rộng. Không thêm curriculum mapping theo trang/ấn bản vì chưa đọc xác minh SGK cho tập này.

## Agent fact-check

Đã đối chiếu từng luận điểm với các mục nguồn trên ngày 11-12-2026; không còn central claim unresolved. Đây là kiểm tra agent, không phải duyệt của chuyên gia hay người dùng. Đo thời lượng, kiểm tra vector, preview và encoded evidence được bổ sung sau khi render.

Đối chiếu bổ sung `inheritance`: AMNH Cosmic Collisions Educator’s Guide, PDF p. 5, What’s the evidence?: một phần vật chất rơi lại Trái Đất; không tất cả vật chất tung ra đều tạo thành Mặt Trăng. Đã đọc mục này ngày 11-12-2026.

## Revision 2 — phản hồi người dùng

Bổ sung phản thực tế lực hút với các mảnh vật chất đang bay ra. Bỏ lực hút của Trái Đất và các thiên thể khác trong mô hình, chúng đi thẳng và xa dần; không tuyên bố mọi trạng thái đầu đều lập tức xa dần.

Đã đọc OpenStax 13.4 Circular Orbits, equations 13.7–13.8: tốc độ góc trước bồi tụ tỉ lệ r^(-3/2), cùng chiều, có mảnh nhanh/chậm do bán kính. Phần gom cụm dùng đường cực liên tục: bán kính luôn ngoài Trái Đất, góc tiến cùng chiều đến cụm đang chuyển động; đây là sơ đồ bồi tụ có nén thời gian, không nghiệm N-body hoặc mô hình bảo toàn từng vận tốc va chạm.

Bỏ render phụ đề lời nói theo yêu cầu; vẫn giữ subtitleText, measured phrase cues và SRT để bảo toàn pipeline/tùy chọn dùng sau. Xóa câu hiển thị “Đã bay từ đầu · Vẫn bị hút” ở phần kết.
