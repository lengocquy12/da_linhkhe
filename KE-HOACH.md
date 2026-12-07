# Kế hoạch phát triển Linh Khê Online

Mục tiêu của bản demo là cho hai người vào cùng một bãi săn tu tiên 2D, đọc được chuyển động của nhau, phân biệt ba kỹ năng và thấy nhất quán kết quả đánh quái. Hướng hình ảnh là pixel art nhìn từ trên xuống. Linh Khê có bản đồ, nhân vật, quái và kỹ năng riêng. [Tham khảo cách đọc màn hình và tín hiệu chiến đấu của Bát Hoang Lục](https://bathoangluc.online/huong-dan/co-ban.html)

| Mốc | Phạm vi | Tiêu chí nghiệm thu | Trạng thái |
| --- | --- | --- | --- |
| 1. Chơi chung | Máy chủ, phòng chung, di chuyển, đánh quái, kinh nghiệm và hồi sinh | Hai trình duyệt thấy cùng vị trí và HP quái. Hai người góp sát thương đều nhận kinh nghiệm. | Đã có |
| 2. Bản nhìn 2D | Vẽ lại Cốc Lam Vụ và bộ sprite. Thêm camera theo nhân vật, bản đồ nhỏ và các khung đứng, đi, đánh. | Nhân vật đủ lớn để thấy bước chân. Bấm đất và chọn quái vẫn đúng khi camera cuộn. | Đã chạy thử |
| 3. Cảm giác chiến đấu | Vệt kiếm Lạc Diệp, đạn và vụ nổ Tinh Xuyên, vòng hồi phục Dưỡng Tức. Thêm lóe trúng đòn, số sát thương và hiệu ứng hồi sinh. | Ba chiêu nhìn khác nhau và cả hai máy khách nhận hiệu ứng từ cùng sự kiện máy chủ. | Đã chạy thử |
| 4A. Lưu nhân vật | Lưu cảnh giới, tu vi, cờ nhiệm vụ, tiền, túi đồ và trang bị. | Vào lại sau khi khởi động lại máy chủ vẫn giữ tiến độ. | Dự kiến |
| 4B. Cốc Lam Vụ đến Trúc Cơ | Sáu nhiệm vụ chính, hai nhiệm vụ phụ, sáu đường tu, chế tác, quái thường theo vai trò, tinh anh, boss và ải Thử Mạch. | Mỗi đường solo chỉ làm chính tuyến vẫn lên Trúc Cơ. Hai người cùng giữ van hoặc đánh boss thấy cùng tín hiệu và nhận đúng tiến độ cá nhân. | Dự kiến |
| 5. Mở phòng | Nhiều phòng và gói triển khai máy chủ. | Hai phòng chơi vận hành độc lập. | Dự kiến |

Kiểm tra của bản hiện tại gồm tọa độ nhấp chuột khi camera cuộn, chuyển khung đứng–đi–đánh, hai máy khách nhận cùng sự kiện sát thương, và quái hồi sinh với ID mới. Lượt thử trong trình duyệt đã xác nhận sprite, bản đồ nhỏ và hiệu ứng Tinh Xuyên hiển thị khi tung chiêu.

Mốc tiếp theo là lưu tiến độ cơ bản rồi làm trọn vòng tân thủ. Trang bị ngẫu nhiên và săn lặp là nội dung tự chọn. Chính tuyến cấp đủ tu vi và vật tư thiết yếu đến Thử Mạch.

- [Quy tắc bám nguyên tác](QUY-TAC-NGUYEN-TAC.md) áp dụng cho nội dung, kỹ năng, bản đồ và định hướng hình ảnh.
- [Hồi I của cốt truyện](COT-TRUYEN.md#hồi-i-đưa-vào-bản-game-hiện-tại) mô tả ba chặng từ khe đá đến cửa xả.
- [Hệ thống tu luyện](HE-THONG-TU-LUYEN.md) ghi sáu nhiệm vụ chính, tu vi từng nhiệm vụ, chức trách, chế tác và tiến trình đến Kim Đan.
- [Thiết kế nhân vật](THIET-KE-NHAN-VAT.md) ghi dàn nhân vật, cấp bậc quái, hành vi chiến đấu và quy chuẩn sprite.
- [Agent thiết kế nội dung](.codex/agents/linh-khe-content-designer.toml) phụ trách nhiệm vụ, sự kiện và tiến trình tu luyện.
- [Hồ sơ nhiệm vụ Cốc Lam Vụ](NHIEM-VU-COC-LAM-VU.md) ghi mục tiêu nhật ký, lời thoại, thưởng và điều kiện nghiệm thu từ vòng nghỉ đến Thử Mạch.
- [Thiết kế bản đồ Cốc Lam Vụ](docs/ban-do/COC-LAM-VU.md) có ảnh concept, sơ đồ đường đi và vị trí cho NPC, hai van phụ, cửa xả và Thử Mạch.
- [Bản đồ từ Luyện Khí đến Nguyên Anh](docs/ban-do/LUYEN-KHI-DEN-NGUYEN-ANH.md) nối Cốc Lam Vụ với bốn vùng sau, gồm thành trì, thôn, bãi săn và nơi đột phá theo từng cảnh giới.
- [Bản đồ lấy bối cảnh từ năm bộ truyện](docs/ban-do/LUYEN-KHI-DEN-NGUYEN-ANH.md#địa-danh-nguyên-tác-nối-vào-tuyến-chơi) có hồ sơ theo chương, luồng nhiệm vụ và concept từng cảnh.
- [Nhân vật và chiến đấu theo bản đồ nguyên tác](docs/chien-dau/README.md) dẫn tới hồ sơ Đại An Sâm Lâm, Nhiêu Châu, Yến Đại Võ Học Viện, Lạc Nguyệt Thành và Địa Cầu thời nguyên khí khôi phục.
- [Nhân vật và kỹ năng Cốc Lam Vụ](NHAN-VAT-VA-KY-NANG-COC-LAM-VU.md) mô tả tạo hình và nhịp giao tranh đến Thử Mạch. Xem [sáu đường tu khởi đầu và sáu đường mở theo vùng](NHAN-VAT-VA-KY-NANG-COC-LAM-VU.md#đường-tu-cốc-lam-vụ).
- [Thiết kế chi tiết sáu class Cốc Lam Vụ](THIET-KE-SAU-LOP-COC-LAM-VU.md) bàn giao tạo hình, vũ khí, kỹ năng, hoạt ảnh và lộ trình Ma Tu.
- [Đối chiếu võ học với nguyên tác](DOI-CHIEU-VO-HOC-NGUYEN-TAC.md) nối nguồn truyện với chiêu, vũ khí và nhánh công pháp của Linh Khê.
