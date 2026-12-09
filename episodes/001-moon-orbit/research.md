# Tập 01 — ghi chú khoa học

Đã đối chiếu nguồn bởi agent. Các quyết định duyệt của người dùng được lưu tại `approvals.json`; không suy ra từ trạng thái render.

## Luận điểm và giới hạn

- Táo và Mặt Trăng đều chịu lực hấp dẫn của Trái Đất: NASA Space Place và ESA (xem `sources.json`, claim `gravity`).
- Thí nghiệm ném bóng dùng cùng độ cao, bỏ lực cản. Khi chuyển sang Trái Đất cong phải đổi sang trường hấp dẫn hướng tâm; không kéo dài parabol gần mặt đất thành quỹ đạo (`projectile`, `orbit`).
- Mũi tên xanh là vận tốc, mũi tên vàng là lực. Không có lực đẩy liên tục theo tiếp tuyến; không cần lực ly tâm cân bằng trong hệ quy chiếu minh họa (`vectors`).
- Cảnh bay thẳng là giả sử không có hợp lực, bỏ cả lực từ thiên thể khác; không phải dự báo điều gì xảy ra khi chỉ tắt lực hút của Trái Đất (`inertia`).
- Quỹ đạo thật không tròn cố định. Mô hình tâm Trái Đất cố định, phóng to Mặt Trăng và nén khoảng cách/thời gian để giảng giải. Không mô tả tương tác nhiều vật hoặc độ nghiêng quỹ đạo.

## Liên hệ chương trình

Đã đọc mục lục và phần lực trong sách trên thư viện số NXB Giáo dục Việt Nam: KHTN 6, bài 40 (Lực), 41 (Biểu diễn lực), 43 (Trọng lượng, lực hấp dẫn), 53 (Mặt Trăng). Năm/ấn bản in chưa được xác nhận. Chuyển động quỹ đạo và thuật ngữ tiếp tuyến là phần mở rộng, không tuyên bố là chuẩn đầu ra bắt buộc lớp 6. Không sao chép tranh hay lời sách.

## Những cách diễn đạt tránh dùng

“Không có trọng lực ngoài vũ trụ”; “vận tốc là lực đẩy”; “hai lực cân bằng khiến Mặt Trăng đứng yên”; “Mặt Trăng có quỹ đạo tròn hoàn hảo”. Câu mở đầu là câu hỏi được giải đáp trong video.

## Nguồn

Các URL, tổ chức, ngày truy cập và mục tham khảo cụ thể nằm trong `sources.json`. NASA/ESA được dùng để kiểm tra lời giải phổ thông; OpenStax dùng để kiểm tra phương trình và hướng vector.
