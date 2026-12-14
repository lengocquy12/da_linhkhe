# Boss săn từng vùng

Mỗi vùng có một boss săn và một đấu trường riêng. Mở **Bản đồ vùng**, tìm tên đấu trường rồi đi tới bia dẫn. Bia đứng ngoài tầm phát hiện ban đầu của boss. Đọc bia để xem cách né trước khi vào giao tranh. Bạch Cốt Huyền Giao vẫn là boss thế giới tại Huyền Trì.

## Nguồn, chi tiết giữ và chuyển thể

**Nguồn.** [Cảnh giới Phàm giới](../../CANH-GIOI-PHAM-GIOI.md), [bản đồ Phàm giới mở rộng](../ban-do/PHAM-GIOI-MO-RONG.md) và [đối chiếu võ học nguyên tác](../../DOI-CHIEU-VO-HOC-NGUYEN-TAC.md) xác định thứ tự tiến triển, vai trò từng vùng và các chất liệu đã đối chiếu.

**Chi tiết giữ.** Cảnh giới đề xuất theo tuyến Phàm giới. Các vùng giữ mạch nước, vận phù, trận kỳ và lôi tuyến từ thiết kế đã chuyển thể của Linh Khê. Bia, mốc chỉ đường và tuyến nhiệm vụ tiếp tục vận hành theo từng vùng.

**Chuyển thể Linh Khê.** Tên, đấu trường, sức mạnh, cách ra đòn và vật phẩm trong bảng dưới đây do dự án sáng tác. Mỗi boss vùng có một bộ sprite pixel với hai hình thái và tư thế riêng cho đòn đánh. Pha sau bắt đầu khi sinh lực chạm ngưỡng và được giữ đến khi boss trở về điểm xuất hiện để lập lại trận. [Hồ sơ sprite boss](../hinh-anh/SPRITE-BOSS-VUNG.md)

## Đấu trường và chiến lợi phẩm

Phần thưởng tính riêng theo nhân vật đủ điều kiện tham chiến. Mỗi vật phẩm hiện với tỉ lệ thực tế trong **Bách khoa Quái**. Trang bị của boss dùng từ cảnh giới đề xuất của vùng.

| Vùng và boss | Cảnh giới đề xuất | Cách giao tranh | Chiến lợi phẩm riêng |
| --- | --- | --- | --- |
| **Cốc Lam Vụ · Lam Giác Trạch Thú** ở Lam Trạch Đài | Luyện Khí | **Dò Vũng → Vỡ Bùn** ở 56% HP. Bùn dưới chân làm chậm. Pha sau có cú lao dọc rãnh và vành bùn đánh văng. Lách ngang, rồi phản công từ sườn. | **Lưu Bùn Ngoa** 100% · **Lam Giác Liên Bội** 24% |
| **Trạm Tinh Môn · Vọng Tinh Kính Khôi** ở Phản Tinh Đài | Trúc Cơ | **Buộc Tinh → Phản Quang** ở 63% HP. Giáp kính giảm sát thương khi tụ tia. Sau khi kính nứt, hai tia xiên để một khe giữa. | **Vọng Tinh Kính Bội** 100% · **Quang Kính Pháp Y** 26% |
| **Thôn Phàm Đăng · Huyết Miêu Dược Mộc** ở Huyết Miêu Viên | Kim Đan | **Gieo Dược → Hoàn Mộc** ở 53% HP. Né các cụm bào tử. Ở pha sau, né đòn Hoàn Sinh và Huyết Phấn để boss không hồi máu. | **Hoàn Mộc Hộ Y** 100% · **Huyết Miêu Linh Bội** 28% |
| **Vực Cửu Triều · Cửu Triều Đoạn Giao** ở Trấn Triều Hạp | Kim Đan | **Trấn Triều → Phá Khóa** ở 58% HP. Làn sóng đẩy khỏi vị trí, với khe giữa ở Song Triều. Pha hai đổi sang dải ngang và vệt chéo. | **Cửu Triều Trấn Ấn** 100% · **Đoạn Lưu Ngoa** 25% |
| **Hải Trạm · Minh Đăng Hải Tước** ở Minh Đăng Cảng | Kim Đan | **Phục Đăng → Tắt Đăng** ở 61% HP. Các điểm tụ đèn và quạt biển rút linh lực khi trúng. Rời tâm đèn trước rồi giữ linh lực cho nhịp hở. | **Minh Đăng Hải Bội** 100% · **Hải Tước Linh Binh** 31% |
| **Ngoại Hải Thạch Than · Huyền San Thạch Giáp** ở San Giáp Đài | Nguyên Anh | **Đóng Mai → Vỡ San** ở 52% HP. Mai làm nhẹ sát thương lúc tụ. Vành san hô có khe sát thân, pha sau thêm điểm nện ở mép khe. | **Huyền San Pháp Y** 100% · **Vỡ San Lệnh** 26% |
| **Ẩn Vụ Linh Khê · Ẩn Vụ Song Diện** ở Huyễn Ảnh Đài | Hóa Thần | **Hiện Ảnh → Hoán Ảnh** ở 57% HP. Vệt giả khóa hai hướng. Thân thật dời sang sườn theo nhịp đòn, tạo điểm phản công mới. | **Song Diện Ẩn Bội** 100% · **Hoán Ảnh Linh Binh** 29% |
| **Vô Khích Sơn · Vô Khích Hắc Hạt** ở Hắc Khích Đài | Luyện Hư | **Găm Khích → Xuyên Khích** ở 60% HP. Vệt độc làm chậm. Pha sau đổi giữa hai vết xiên và cú đâm theo dấu chân có báo trước. | **Khích Nhai Linh Binh** 100% · **Hắc Hạt Pháp Y** 27% |
| **Hợp Lưu Sơn · Hợp Lưu Tam Kỳ Khôi** ở Hợp Kỳ Trận | Hợp Thể | **Đặt Kỳ → Hợp Kỳ** ở 55% HP. Di chuyển giữa ba điểm nổ. Pha hai đổi sang hai trục giao nhau, khôi dựng giáp lúc ráp trận. | **Tam Kỳ Hợp Lưu Ấn** 100% · **Lưu Kỳ Hộ Y** 30% |
| **Thiên Môn Đài · Thiên Môn Vân Lang** ở Phong Nha Đài | Đại Thừa | **Dồn Phong → Lật Mây** ở 59% HP. Quạt gió và hai làn hẹp đánh văng. Đòn Lật Vân đổi hướng quét về phía sau. | **Vân Lang Phong Ngoa** 100% · **Thiên Phong Linh Binh** 32% |
| **Lôi Tế Phong · Tịch Lôi Cốt Lộc** ở Tịch Lôi Đàn | Độ Kiếp | **Tụ Lôi → Vỡ Lôi** ở 55% HP. Sét rút linh lực dưới chân. Pha sau hai vệt sét nối với điểm tụ, đổi nhịp để buộc ngắt dồn chiêu. | **Tịch Lôi Cốt Ấn** 100% · **Vỡ Lôi Pháp Y** 34% |

## Kiểm thử

`tests/regional-encounters.mjs` đối chiếu 11 đấu trường, khoảng cách bia dẫn tới boss và bãi xung quanh, 44 đòn gọi tên, vùng né trong tầm phản công và tính duy nhất của chiến lợi phẩm. Thử trong game từ bia ngoài đấu trường, đánh tới pha sau, tách người khi có đòn đánh văng và dành chiêu cho lúc hạ giáp.
