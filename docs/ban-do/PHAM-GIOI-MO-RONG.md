# Phàm giới mở rộng

## Nguồn, chi tiết giữ và chuyển thể

**Nguồn.** [Hồ sơ bản đồ Cốc Lam Vụ](COC-LAM-VU.md), [tuyến bản đồ từ Luyện Khí đến Nguyên Anh](LUYEN-KHI-DEN-NGUYEN-ANH.md) và [hồ sơ giao tranh](../chien-dau/PHAM-GIOI-GIAO-TRAN.md) ghi xuất xứ của các địa danh, nhịp giao tranh và cơ chế đã chuyển thể. Hệ cảnh giới theo [hồ sơ Phàm giới](../../CANH-GIOI-PHAM-GIOI.md).

**Chi tiết giữ.** Đường chính vẫn đi từ Vòng nghỉ, hai van phụ và cửa xả của Cốc Lam Vụ tới các mốc của từng vùng. Điểm bắt đầu, bia nhiệm vụ, tài nguyên cũ và điểm xuất hiện cũ dùng cùng tọa độ. Những bãi mới nối ra ngoài đường chính và dùng vật liệu tu luyện tương ứng với từng vùng.

**Chuyển thể Linh Khê.** Mỗi vùng rộng 2304 × 1536 đơn vị bản đồ, diện tích gấp 2,56 lần trước đây. Có thêm 22 địa điểm ở rìa các vùng, gồm bãi săn, mốc địa danh, điểm lấy tài nguyên và một đấu trường ngoài trời. Tên, lời kể tại mốc, bãi săn và Bạch Cốt Huyền Giao là nội dung của Linh Khê.

**Bản đồ Truyền Tống Trận.** Địa hình toàn cảnh là hình pixel tạo mới bằng ImageGen cho Linh Khê. Nền nối cụm Lam Vụ ở tây nam với hành lang qua Thành Vọng Tinh, vùng triều và rạn đá phía đông, rồi lên dãy núi sương và Lôi Tế Phong ở phía bắc. Tỷ lệ và phương vị toàn cảnh được bố trí cho giao diện. Hai thành trấn và 11 vùng săn giữ tên, liên kết và tiến độ khám phá trong dữ liệu game. [Tài nguyên nền](../../public/art/pham-gioi-atlas.webp) · [Tuyến bản đồ](LUYEN-KHI-DEN-NGUYEN-ANH.md)

## Địa hình trong vùng chơi

Nguồn bố cục là [hồ sơ tuyến bản đồ](LUYEN-KHI-DEN-NGUYEN-ANH.md), [hồ sơ giao tranh](../chien-dau/PHAM-GIOI-GIAO-TRAN.md) và tọa độ trong [dữ liệu vùng](../../campaign-data.mjs). Linh Khê giữ các địa danh, vị trí vòng nghỉ, bia dẫn, trận dịch chuyển và tâm bãi săn. Hình dáng công trình, mặt sân, cầu và các đường vòng dưới đây là phần chuyển thể do Linh Khê vẽ bằng [Canvas 2D](../../public/terrain.mjs). Các chi tiết nền không thêm vật cản hay thay đổi phạm vi đòn đánh.

| Vùng | Dấu hiệu nhận biết khi đi từ vòng nghỉ |
| --- | --- |
| Trạm Tinh Môn | Thềm quan tinh, thiên cầu và chòm sao chạy dọc vách đá |
| Thôn Phàm Đăng | Giếng xóm, luống dược thảo, cầu gỗ qua mương và vườn hoa ở Huyết Miêu Viên |
| Vực Cửu Triều | Đập xả phía bắc, hai kênh dọc và cầu đá qua từng nhánh |
| Hải Trạm | Dãy kho dọc cầu tàu, thuyền buồm, hải đăng và sàn gỗ Minh Đăng Cảng |
| Ngoại Hải Thạch Than | Vịnh cát, rạn đá nhô khỏi mặt nước, dừa và đầm triều |
| Ẩn Vụ Linh Khê | Rừng hoa, cổng trăng, hồ sen và lối vòng qua dòng suối |
| Vô Khích Sơn | Vách đá kết tinh, khe sâu chẻ dọc núi và cầu gỗ ngang khe |
| Hợp Lưu Sơn | Ba trận nhãn nối theo thế tam giác, cờ và các dòng hợp lưu |
| Thiên Môn Đài | Bậc đá trên tầng mây, trụ trắng và cổng mái cong |
| Lôi Tế Phong | Hố sét, mạch điện tỏa nhánh, trụ thu lôi và sân lục giác |

Lam Vụ Thôn có cầu qua suối, đường xuyên xóm và lối xuống đồng. Thành Vọng Tinh có trục lát đá xuyên cổng nam. Mặt đường được vẽ sau khi hoàn tất viền của tất cả các nhánh để giữ liền các giao lộ. Bản đồ nhỏ và khung chơi dùng chung nền.

## Địa điểm và tinh anh mới

| Vùng | Địa điểm mở rộng | Tinh anh hoặc boss |
| --- | --- | --- |
| Cốc Lam Vụ | Gò Lân Giáp, Huyền Trì | Thiết Lân Giáp Thú, Bạch Cốt Huyền Giao |
| Trạm Tinh Môn | Tinh Sa Hào, Tháp Hà Bình | Thiên Tinh Thạch Vệ |
| Thôn Phàm Đăng | Đông Dược Điền, Tích Tường Sa | Đăng Hoang Cổ Ảnh |
| Vực Cửu Triều | Tứ Triều Hạ, Sa Châu Cửu Triều | Tứ Triều Kim Khôi |
| Hải Trạm | Miêu Lô Xuyên, Vũ Châu | Thiết Miêu Hải Vệ |
| Ngoại Hải Thạch Than | Huyền San Trại, Ghềnh Hoàng San | Huyền San Thạch Khôi |
| Ẩn Vụ Linh Khê | Thập Vụ Đăng, Lãng Tà Vụ | Tam Ảnh Vụ Vệ |
| Vô Khích Sơn | Khích Ảnh Nhai, Nam Khích Địa | Khích Ảnh Thạch Vệ |
| Hợp Lưu Sơn | Tam Kỳ Bình, Nam Lưu Vi | Tam Kỳ Linh Khôi |
| Thiên Môn Đài | Vân Trụ Lâm, Kim Đài Hạ | Vân Trụ Hộ Pháp |
| Lôi Tế Phong | Tích Quang Tịch, Nam Lôi Châu | Tích Quang Lôi Vệ |

Bãi ở phía đông thường có một tinh anh riêng. Lối phía nam có quái thường và điểm lấy tài nguyên để bổ sung vật tư. Đọc bia hoặc mốc trên đường để nhận biết vùng nguy hiểm và hoạt động của quái.

## Huyền Trì và đồ rơi

Từ Vòng nghỉ Cốc Lam Vụ, đi về đông nam tới Bia Cảnh Báo Huyền Trì. Bạch Cốt Huyền Giao canh trụ xả cổ cạnh lòng hồ. Trận này là hoạt động tùy chọn dành cho người gần cuối Luyện Khí hoặc ở Trúc Cơ, thuận hơn khi đi cùng đồng đội và tận dụng lúc giao hạ giáp.

Bảng đồ rơi của quái thường có nguyên liệu và cơ hội nhận Ngoa hoặc đan. Tinh anh có thêm cơ hội nhận Pháp Y và một món đặc trưng của vùng. Boss chính tuyến tiếp tục cho những món theo cấp vùng. Bạch Cốt Huyền Giao có **Bạch Cốt Giao Bội** và **Huyền Giao Lân** trong phần thưởng của người có đóng góp. Huyền Giao Lân dùng để rèn **Huyền Giao Lân Y** từ Trúc Cơ.
