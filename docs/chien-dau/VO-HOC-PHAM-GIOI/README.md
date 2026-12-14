# Võ học và thuộc tính Phàm giới

Hồ sơ thiết kế mở rộng cho Linh Khê Online. Game có một bộ Nhập Môn chung ở Luyện Khí. Khi lên Trúc Cơ, nhân vật chọn một trong sáu phái và đi theo phái đó đến Độ Kiếp. Đổi bộ kỹ năng và hoàn điểm thuộc tính ở vòng nghỉ để thử lối chơi khác của cùng một phái.

| Hồ sơ | Quyết định và dữ liệu tra cứu |
| --- | --- |
| [Cây kỹ năng sáu phái](CAY-KY-NANG.md) | Kỹ năng mở ở từng cảnh giới, điều kiện phát lực, cách đọc icon và chuyển động pixel. |
| [Bí tịch và Thần thông](BI-TICH-VA-THAN-THONG.md) | Ô kỹ năng, nguồn học, truyền thừa, cơ chế bảo đảm, 6 Thần thông nhập truyền thừa, 6 dị bản và 6 Bí tịch mẫu. |
| [Hệ chỉ số và thuộc tính](HE-CHI-SO-VA-THUOC-TINH.md) | 5 thuộc tính chi điểm, các chỉ số chiến đấu, công thức thử và 2 lối nâng cho mỗi phái. |
| [Cân bằng và nghiệm thu](CAN-BANG-VA-NGHIEM-THU.md) | Vai trò của từng phái, ngưỡng thử, số liệu đối chiếu và kiểm thử tổ đội. |

## Nhịp học từ Nhập Môn đến Độ Kiếp

- **Luyện Khí** chơi bộ chung và xem trước sáu phái. **Trúc Cơ** khóa phái một lần, nhận bốn kỹ năng phái và chọn ba kỹ năng cho thanh chiêu.
- **Kim Đan** mở ô chiêu thứ tư, một ô nội tại và quyền vận dụng một Bí tịch trong bộ chiêu. **Nguyên Anh** mở một ô Thần thông sau bài truyền thừa. Số ô này giữ đến Độ Kiếp.
- Mỗi cảnh giới từ **Kim Đan đến Độ Kiếp** cấp hai kỹ năng cây phái. Mỗi phái có **18 kỹ năng**, gồm 3 kỹ năng đang chơi và 15 thiết kế mới. Tổng cộng **108 kỹ năng phái**, ngoài Nhập Môn, Thần thông, dị bản và Bí tịch.
- Điểm thuộc tính có từ lúc chọn phái, tăng theo **đại cảnh giới**. Rèn đồ, công pháp và hoạt động vùng tạo thêm lựa chọn chỉ số. Bí tịch dùng để đổi công dụng hoặc cách ra chiêu. Chính tuyến cấp đường học cho bộ chiêu đủ đánh qua cảnh giới.

## Đợt triển khai đề xuất

| Đợt | Phạm vi | Kiểm chứng trong game |
| --- | --- | --- |
| Trúc Cơ và Kim Đan | Giữ hồ sơ và kỹ năng cũ, cấp chiêu thứ tư ở Trúc Cơ, mở cặp Kim Đan, cho gán chiêu và hoàn điểm tại vòng nghỉ. Chạy một tuyến Bí tịch có bản đầu bảo đảm. | Hồ sơ mới và hồ sơ cũ đều vào được. Thử sáu phái đánh Vọng Tinh Kính Khôi và Minh Đăng Hải Tước. Hai tab đọc cùng tác dụng, tầm chiêu và trạng thái hồi. |
| Nguyên Anh | Mở khảo nghiệm Thần thông theo phái, cùng một nguồn boss, một nguồn sự kiện có diễn tập và một nguồn khám phá. | Một người hoặc nhóm ít người đều có đường học. Tải lại và nối lại giữa hoạt động giữ tiến độ. Một phần thưởng chỉ cấp một lần vào hồ sơ đủ điều kiện. |
| Hóa Thần đến Độ Kiếp | Mở dần 5 mốc kỹ năng còn lại, dị bản, vùng và chỉ số theo boss. Dùng số liệu từ đợt trước để chỉnh chiêu chủ lực, khiên, linh lực và đóng góp. | Kiểm tra sát thương đơn, dọn nhóm, đỡ đòn, giải hiệu ứng, giữ vùng và lệnh linh thú. Đánh đối chứng hai tab ở cảnh giới đề xuất và chế độ Tiết kiệm. |

Các công thức, khoản cấp điểm, mốc đổi thưởng và ngưỡng cân bằng trong bộ hồ sơ là giá trị thiết kế để mô phỏng và thử trong game. Kiểm lại cơ chế chiến đấu khi có bản triển khai.

[Quy tắc bám nguyên tác](../../../QUY-TAC-NGUYEN-TAC.md) · [Cảnh giới Phàm giới](../../../CANH-GIOI-PHAM-GIOI.md) · [Bộ chiêu đang chơi](../KY-NANG-SAU-TRUC-CO.md)
