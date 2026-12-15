# Kế hoạch phát triển Linh Khê Online

## Thứ tự phát triển từ 14/12/2026

Giữ các mốc của [thiết kế Tu Tiên 2D, mục 16](docs/Tu_Tien_2D_Agent.md). Sau UI-01, tích hợp GD-05A vào P0a, làm GD-01A rồi đo GD-02A trước P0b và P0c. Tiếp theo là P1, P2, P3. Xem [lộ trình, phân công và tiêu chí chuyển mốc](docs/ba/LO-TRINH-PHAT-TRIEN.md) trước khi đổi luật.

Các mốc 1–5 dưới đây ghi lịch sử và phạm vi dự án. Giữ nội dung đang chơi được, mục tiêu 260 giờ chủ động solo và kế hoạch kiểm tải 1.000 người. Khả năng khôi phục tài khoản và kiểm soát tương tác xã hội vẫn cần được kiểm trước khi mở Alpha công khai.

**15/12/2026.** Giữ P0a, 05-A, 01-A và số đo đối chứng 02-A ở `f4c58ce`. [Playtest nội bộ và P0b / 02-C](docs/ba/P0B-PLAYTEST.md) đã có bản chạy riêng với hồ sơ tách biệt. Ưu tiên quan sát người mới ở nhóm đối chứng trước khi đánh giá công pháp. Giữ nguyên bản mặc định. Chưa làm 01-B, 02-B hoặc đổi cấu trúc đồ.

## Các mốc của bản demo và Phàm giới

Mục tiêu của bản demo là cho hai người vào cùng một bãi săn tu tiên 2D, đọc được chuyển động của nhau, phân biệt ba kỹ năng và thấy nhất quán kết quả đánh quái. Hướng hình ảnh là pixel art nhìn từ trên xuống. Linh Khê có bản đồ, nhân vật, quái và kỹ năng riêng. [Tham khảo cách đọc màn hình và tín hiệu chiến đấu của Bát Hoang Lục](https://bathoangluc.online/huong-dan/co-ban.html)

| Mốc | Phạm vi | Tiêu chí nghiệm thu | Trạng thái |
| --- | --- | --- | --- |
| 1. Chơi chung | Máy chủ, phòng chung, di chuyển, đánh quái, kinh nghiệm và hồi sinh | Hai trình duyệt thấy cùng vị trí và HP quái. Hai người góp sát thương đều nhận kinh nghiệm. | Đã có |
| 2. Bản nhìn 2D | Vẽ lại Cốc Lam Vụ và bộ sprite. Thêm camera theo nhân vật, bản đồ nhỏ và các khung đứng, đi, đánh. | Nhân vật đủ lớn để thấy bước chân. Bấm đất và chọn quái vẫn đúng khi camera cuộn. | Đã chạy thử |
| 3. Cảm giác chiến đấu | Vệt kiếm Lạc Diệp, đạn và vụ nổ Tinh Xuyên, vòng hồi phục Dưỡng Tức. Thêm lóe trúng đòn, số sát thương và hiệu ứng hồi sinh. | Ba chiêu nhìn khác nhau và cả hai máy khách nhận hiệu ứng từ cùng sự kiện máy chủ. | Đã chạy thử |
| 4A. Lưu nhân vật | Lưu cảnh giới, tu vi, cờ nhiệm vụ, tiền, túi đồ và trang bị. | Vào lại sau khi khởi động lại máy chủ vẫn giữ tiến độ. | Đã triển khai |
| 4B. Cốc Lam Vụ đến Trúc Cơ | Sáu nhiệm vụ chính, ba nhiệm vụ phụ, bộ Nhập Môn, chế tác, quái thường theo vai trò, tinh anh, boss và ải Thử Mạch. | Chính tuyến đủ điều kiện lên Trúc Cơ. Người góp sát thương khi hạ boss nhận tiến độ theo nhiệm vụ cá nhân. | Chơi được |
| 4C. Phàm giới đến Độ Kiếp | 11 vùng chơi nối tới Kiếp Phi Thăng, trang bị, luyện đan, rèn khí và tinh luyện. | Một nhân vật mới có thể qua cả chín lượt đột phá trong chính tuyến. | Chơi được |
| 4D. Hình ảnh và giao tranh Phàm giới | Bộ khung riêng cho sáu đường tu, quái theo họ tạo hình, đánh thường và tám nhiệm vụ bổ sung. | Người chơi nhìn được dấu báo, né theo hình và phản công khi boss hở. Hai máy khách thấy cùng kết quả. | Chơi được |
| 4E. Bãi săn và boss thế giới | 11 vùng rộng hơn, 22 điểm đến, đồ rơi có thể nhặt, tinh anh và Huyền Giao ba pha. | Cùng góp công, né đòn, nhặt thưởng riêng và thấy boss hồi sinh với ID mới. | Chơi được |
| 4F. Boss từng vùng và hồ sơ nhân vật | 11 boss hai pha, phần thưởng riêng, Bách khoa Quái, bảng nhân vật, túi đồ và kỹ năng. | Mỗi vùng có một boss săn riêng. Tỉ lệ hiển thị dùng dữ liệu rơi của máy chủ. Thay trang bị cập nhật thuộc tính và sức mạnh kỹ năng. | Chơi được |
| 4G. Phàm giới đủ một năm chơi | Bốn chặng nội dung từ Cốc Lam Vụ đến sau Kiếp Phi Thăng, có đường solo. | Tối thiểu 260 giờ chơi chủ động trên một nhân vật và một phái ở nhịp 5 giờ mỗi tuần. Hộ Tống Dược Thuyền mở đầu bằng tuyến truyện ngắn và mở việc săn quái lặp. | Đo gói đầu |
| 4H. Sức chứa máy chủ | Mục tiêu 1.000 người chơi đồng thời, gồm ca tập trung đông tại bãi săn và vùng boss. | Đo nhịp máy chủ, thời gian phản hồi lệnh và độ trễ trạng thái. Kiểm việc cùng đánh, cộng đóng góp, lưu hồ sơ và nối lại dưới tải. | Đã đo nội bộ, cập nhật trạng thái còn chậm lúc đông |
| 4I. Linh Lô và nâng nhân vật | Luyện đan, rèn pháp khí và cường hóa tại Lam Vụ Thôn, Thành Vọng Tinh. Hai khu có thương nhân và lò rèn. | Người chơi solo tìm nguyên liệu, xem trước chỉ số, xác nhận nâng và thử lại tại bãi săn. NPC có dấu nhận và trả việc theo tiến độ. | P0 chơi được |
| 4J. Sự kiện và thành tích | Việc theo tuần, thử thách tháng, đợt nhiều tuần, điểm đổi tài nguyên và thưởng thành tích. | Đọc được lịch, mục tiêu và mốc thưởng. Máy chủ giữ tiến độ, chốt xếp hạng và cấp thưởng một lần khi người chơi quay lại. | Đặc tả BA |
| 5. Mở phòng | Nhiều phòng và gói triển khai máy chủ. | Hai phòng chơi vận hành độc lập. | Dự kiến |

Kiểm tra của bản hiện tại gồm tọa độ nhấp chuột khi camera cuộn, chuyển khung đứng–đi–đánh, hai máy khách nhận cùng sự kiện sát thương và quái hồi sinh với ID mới. Tinh Xuyên là tên ở mốc 3 của demo. Khi nghiệm thu bản hiện tại, đối chiếu bộ Nhập Môn gồm Lạc Diệp, Tụ Khí Chưởng và Dưỡng Tức trong [mã máy chủ](world.mjs).

Bản Phàm giới chạy từ Cốc Lam Vụ tới Kiếp Phi Thăng. Năm vùng cuối, từ Ẩn Vụ Linh Khê tới Lôi Tế Phong, có nhiệm vụ và boss riêng, đủ các cặp chiêu chủ động và nội tại cho sáu phái. Chính tuyến cấp tu vi và vật tư cho các điều kiện bắt buộc. Điểm cuối có kết quả Phàm giới và hai dấu vết dành cho các phần sau.

## Đối chiếu chức năng online và Phàm giới

Hồ sơ một năm quy định phạm vi 52 gói, cách đo giờ chơi và phân việc cho lượt triển khai đầu. [Kế hoạch Phàm giới một năm](docs/ba/PHAM-GIOI-MOT-NAM.md)

Hồ sơ Linh Lô nối bãi săn với đường nâng trang bị. Đợt đầu ưu tiên bảng Chế tác và nguyên liệu trong Cốc Lam Vụ, Trạm Tinh Môn. Sự kiện theo lịch dùng lớp mục tiêu và sổ thưởng của máy chủ. [Hồ sơ Linh Lô và Sự kiện](docs/ba/LINH-LO-VA-SU-KIEN.md)

Lam Vụ Thôn và Thành Vọng Tinh là hai bản đồ an toàn riêng. NPC giao việc, thương nhân và Linh Lô tập trung trong khu dân cư. Cổng hai chiều nối thôn với Cốc Lam Vụ và thành với Trạm Tinh Môn. Sau khi săn, người chơi có đường về khu dịch vụ từ bản đồ nhỏ. [Cách di chuyển](README.md)

Ca loopback có ghi hồ sơ giữ đủ 1.000 phiên trong 24 giây săn và 12 giây đánh Lam Giác. P95 phản hồi lệnh là 54 ms và 69 ms. P95 khoảng cách giữa hai snapshot là 657 ms và 561 ms. Khoảng thiếu quái lâu nhất trong tầm nhân vật theo dõi là 1,59 giây. Kết quả đo trên một máy, nên mốc chạy dài với người chơi từ mạng ngoài vẫn cần xác minh. [Luồng máy chủ](KIEN-TRUC.md) · [Điều kiện kiểm thử](KIEM-THU.md)

Đối chiếu với đề bài tham khảo `Prompt_Codex_Game_Tu_Tien_2D_Online.md` ngày 08/12/2026. Cột còn thiếu ghi phần chưa có hoặc khác đề bài để định phạm vi cho các mốc sau.

| Mảng | Đã chơi được | Còn thiếu hoặc cần chốt |
| --- | --- | --- |
| Tài khoản và hồ sơ | Hai phiên chung vùng. Mã lưu trong trình duyệt khôi phục vùng, nhiệm vụ, tu vi và trang bị. | Tài khoản và chọn nhân vật trên nhiều thiết bị, lưu điểm an toàn, kết quả giao dịch có thể tra lại khi gửi lặp qua phiên mới. [Phiên máy chủ](server.mjs) · [Lưu hồ sơ](saves.mjs) |
| Nhiệm vụ và tu luyện | Có nhiệm vụ mở đầu qua Mộc Tầm và Bia Thử Mạch, mục tiêu săn quái ở nhiệm vụ sau, chín lượt đột phá và cổng theo cảnh giới. | Nhật ký xem trước đủ thưởng, đả tọa chủ động. Trúc Cơ hiện qua ải khi viên mãn và xong chính tuyến. Cần chốt cách đưa Trúc Cơ Đan vào chuẩn bị ải. [Điều kiện và phần thưởng](campaign-data.mjs) |
| Kỹ năng và hành trang | Sáu đường tu, tối đa tám ô chủ động, học và gán Bí tịch, so sánh, mặc, tháo và dùng đồ. Boss có Bách khoa và chiến lợi phẩm riêng. | Hai công pháp để thử ở Luyện Khí, giới hạn chồng, sức chứa túi, tách chồng và xử lý túi đầy. [Võ học](martial.mjs) · [Bảng nhân vật](public/profile-panels.mjs) |
| Chơi nhóm | Chat khu, danh sách đạo hữu cùng vùng, cảnh báo boss chung, thưởng riêng theo đóng góp sát thương và ải độ kiếp cá nhân. | Chat đội và riêng, bạn bè, tổ đội, chặn và báo cáo. Bí cảnh chung của đội, thưởng có tính hỗ trợ và sự kiện vùng theo giai đoạn. [Thế giới chung](world.mjs) |
| Kinh tế và tông môn | Mua bán NPC, thu thập, luyện đan, rèn và tinh luyện. | Kho, thư, giao dịch tay đôi, chợ, tông môn và chỗ tiêu tinh phách. [Thao tác kinh tế](campaign.mjs) |
| Chơi dài hạn và vận hành | Pháp Ấn từ Kim Đan, boss thế giới, boss mỗi vùng, đồ họa pixel theo ba mức. Máy chủ thử cục bộ hoặc LAN. | Linh thú sở hữu và nâng cấp, động phủ, tỷ thí, xếp hạng, mùa giải, âm lượng, theo dõi vận hành và sao lưu. [Kiến trúc](KIEN-TRUC.md) |

## Hồ sơ tham chiếu

- [Quy tắc bám nguyên tác](QUY-TAC-NGUYEN-TAC.md) áp dụng cho nội dung, kỹ năng, bản đồ và định hướng hình ảnh.
- [Hồi I của cốt truyện](COT-TRUYEN.md#hồi-i-đưa-vào-bản-game-hiện-tại) mô tả ba chặng từ khe đá đến cửa xả.
- [Hệ thống tu luyện](HE-THONG-TU-LUYEN.md) ghi sáu nhiệm vụ chính, tu vi từng nhiệm vụ, chức trách, chế tác và tiến trình đến Kim Đan.
- [Cảnh giới Phàm giới](CANH-GIOI-PHAM-GIOI.md) ghi tuyến chín bậc từ Luyện Khí đến Độ Kiếp. Mốc 4B làm tới Trúc Cơ. Tuyến bản đồ kế tiếp dẫn tới Nguyên Anh, với khung mở rộng từ Hóa Thần đến Độ Kiếp. Tiên giới và Thần giới xuất hiện qua dấu vết trong truyện.
- [Thiết kế nhân vật](THIET-KE-NHAN-VAT.md) ghi dàn nhân vật, cấp bậc quái, hành vi chiến đấu và quy chuẩn sprite.
- [Agent thiết kế nội dung](.codex/agents/linh-khe-content-designer.toml) phụ trách nhiệm vụ, sự kiện và tiến trình tu luyện.
- [Nhiệm vụ và cơ chế boss Phàm giới](docs/chien-dau/PHAM-GIOI-GIAO-TRAN.md) ghi nguồn từng phần chuyển thể và cách né, phản công.
- [Hồ sơ nhiệm vụ Cốc Lam Vụ](NHIEM-VU-COC-LAM-VU.md) ghi mục tiêu nhật ký, lời thoại, thưởng và điều kiện nghiệm thu từ vòng nghỉ đến Thử Mạch.
- [Thiết kế bản đồ Cốc Lam Vụ](docs/ban-do/COC-LAM-VU.md) có ảnh concept, sơ đồ đường đi và vị trí cho NPC, hai van phụ, cửa xả và Thử Mạch.
- [Bãi săn Phàm giới mở rộng](docs/ban-do/PHAM-GIOI-MO-RONG.md) có điểm đến, tinh anh, Huyền Trì và bảng đồ rơi.
- [Boss từng vùng](docs/chien-dau/BOSS-TUNG-VUNG.md) ghi đấu trường, cảnh giới đề xuất, đòn đánh và chiến lợi phẩm riêng.
- [Bản đồ từ Luyện Khí đến Nguyên Anh](docs/ban-do/LUYEN-KHI-DEN-NGUYEN-ANH.md) nối Cốc Lam Vụ với bốn vùng sau, gồm thành trì, thôn, bãi săn và nơi đột phá theo từng cảnh giới.
- [Bản đồ lấy bối cảnh từ năm bộ truyện](docs/ban-do/LUYEN-KHI-DEN-NGUYEN-ANH.md#địa-danh-nguyên-tác-nối-vào-tuyến-chơi) có hồ sơ theo chương, luồng nhiệm vụ và concept từng cảnh.
- [Nhân vật và chiến đấu theo bản đồ nguyên tác](docs/chien-dau/README.md) dẫn tới hồ sơ Đại An Sâm Lâm, Nhiêu Châu, Yến Đại Võ Học Viện, Lạc Nguyệt Thành và Địa Cầu thời nguyên khí khôi phục.
- [Đường tu và kỹ năng sau Trúc Cơ](docs/chien-dau/KY-NANG-SAU-TRUC-CO.md) ghi luồng chọn phái, kỹ năng và hình ảnh của từng đường. [Hồ sơ nhân vật và kỹ năng Cốc Lam Vụ](NHAN-VAT-VA-KY-NANG-COC-LAM-VU.md) lưu thiết kế tạo hình từ bản đầu.
- [Thiết kế chi tiết sáu class Cốc Lam Vụ](THIET-KE-SAU-LOP-COC-LAM-VU.md) bàn giao tạo hình, vũ khí, kỹ năng, hoạt ảnh và lộ trình Ma Tu.
- [Đối chiếu võ học với nguyên tác](DOI-CHIEU-VO-HOC-NGUYEN-TAC.md) nối nguồn truyện với chiêu, vũ khí và nhánh công pháp của Linh Khê.
