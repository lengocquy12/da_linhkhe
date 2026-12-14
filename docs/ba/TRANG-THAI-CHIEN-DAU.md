# Linh Khê Online · Buff, debuff và hiệu ứng trúng đòn

Hồ sơ BA · Nguyên mẫu PvE. Hướng ưu tiên là cho người chơi đọc được đòn vừa trúng, tác dụng còn lại và cách đối phó. Dùng các chiêu, bãi săn và nhân vật hiện có để thử trước.

Bản thử đã đưa Thiêu Đốt vào Ly Hỏa Phù, Hàn Ấn và Băng Phong vào bộ Pháp Tu, Trúng Độc vào đòn phun của Kiến Tâm Dược Trùng và Bí tịch Độc Linh Ấn của Ngự Thú. Tinh anh nhận 0,85 giây làm chậm khi kích Hàn Ấn. Boss hiện Kháng Băng Phong và giữ cơ chế trận. Ở Kim Đan, Giải Độc Đan mua với giá 6 linh thạch hoặc nhận từ nhiệm vụ Dược ấn thôn Phàm Đăng. Các đề xuất mở rộng ở mục sau dành cho lượt thiết kế tiếp theo. [Cách thử](../../KIEM-THU.md) · [Nghiên cứu mở rộng](MO-RONG-CHIEN-DAU.md)

## Hiện trạng trước nguyên mẫu

| Nhóm | Đã có trong bản hiện tại | Khoảng trống |
| --- | --- | --- |
| Buff phòng thủ và hỗ trợ | Hộ thuẫn của Kiếm, Thể, Ngự Thú. Hồi sinh lực, hồi linh lực, các cơ chế hộ thể và giải chậm theo chiêu. Máy chủ đã gửi danh sách trạng thái của chính nhân vật trong snapshot. | HUD cần hiển thị trạng thái còn hiệu lực, thời gian và tín hiệu vừa giải trừ. |
| Debuff và nhịp boss | Tỏa Hồn Phù và Tam Tài Trấn Mạch làm chậm. Có xuyên giáp theo người đánh, giáp theo pha và cửa phản công của boss. Thanh Tâm Phù đang gỡ chậm. | Cần thống nhất cách hiện nhãn, thời gian, nguồn áp và cách chậm từ nhiều nguồn chồng lên nhau. |
| Lửa, băng và độc | Ly Hỏa Phù nổ trúng. Hàn Tinh Chỉ đánh trực tiếp, Hàn Tinh Vũ gây sát thương theo các vùng giáng đã định. Vệt độc của Vô Khích Hắc Hạt gây đòn trực tiếp và làm chậm. PixelFX có sẵn hình lửa, băng và độc cho đòn. | Chưa có Thiêu Đốt và Trúng Độc bám mục tiêu rồi trừ HP định kỳ. Chưa có cơ chế Băng Phong áp lên quái khi đánh. |

[Dữ liệu chiêu](../../campaign-data.mjs#L813) · [Đòn Vô Khích Hắc Hạt](../../encounters.mjs#L340) · [Luật trúng đòn](../../world.mjs#L523) · [Hồ sơ PixelFX](../hinh-anh/PIXELFX-CHIEN-DAU.md)

## Gói thử đầu tiên

Các số dưới đây là mốc thử để so với bản hiện tại. Chốt lại sau khi đo solo và đánh chung. Sát thương gốc dùng trong thử nghiệm là ngân sách của một đòn trước Hội tâm và các hiệu ứng kích hoạt phụ.

| Hiệu ứng | Cách dùng và thông số thử | Phản hồi khi chạm và khi còn hiệu lực |
| --- | --- | --- |
| **Thiêu Đốt** | **Phù Tu** dùng Ly Hỏa Phù. Đòn trúng đầu tiên trong cửa sổ 3 giây của cùng người và đích chuyển khoảng 15% ngân sách của đòn đó thành 3 nhịp lửa cách nhau 1 giây. Những lần trúng tiếp theo vẫn gây đòn trực tiếp, đồng thời không chen thêm nhịp vào cửa sổ cháy đang chạy. Dùng trên quái thường, tinh anh và boss khi boss nhận sát thương. | Phù cháy bung ngắn ở điểm chạm. Một tàn lửa nhỏ bám dưới chân mục tiêu đang cháy. Mỗi nhịp hiện số sát thương cạnh biểu tượng tàn lửa. |
| **Trúng Độc** | **Kiến Tâm Dược Trùng** ở Đông Dược Điền thử đòn phun báo trước. Trúng thì nhận tối đa 2 tầng, mỗi tầng có 4 nhịp trong 4 giây. Thử chuyển khoảng 20% sát thương của đòn phun sang phần độc. Dùng Giải Độc Đan để gỡ độc, có nguồn mua hoặc chế tác chắc chắn. Chiều người chơi đánh quái thử qua một Bí tịch dược của **Ngự Thú** ở Kim Đan. Bí tịch phủ độc lên một lượt Điêu Ảnh Lệnh đủ điều kiện. Người chơi nhận qua nhiệm vụ solo, Linh Điêu vẫn giữ bộ chiêu hiện tại khi không lắp Bí tịch. | Đòn phun có dải chấm và tia hẹp. Khi chịu độc, giọt độc hiện cạnh HP, số tầng tăng cùng dấu ngắn trên mục tiêu. Đan giải làm dấu độc vỡ ngay. |
| **Hàn Ấn → Băng Phong** | **Pháp Tu** đặt Hàn Ấn bằng Hàn Tinh Chỉ. Dấu giữ 4 giây, thử giảm 15% tốc độ di chuyển nếu chưa có hiệu ứng chậm mạnh hơn. Toái Tinh Lôi của chính người đặt dấu tiêu ấn trên mục tiêu chính, đóng băng quái thường khoảng 0,6 giây. Sau khi tan băng, đích có 5 giây miễn Băng Phong từ mọi người chơi. Tinh anh nhận chậm ngắn. Boss giữ nhịp và có thông báo **Kháng Băng Phong**. | Điểm hàn có cạnh tinh thể. Khi Băng Phong, tinh thể khóa ở chân quái và vỡ lúc quái đi lại được. Dùng hình tinh thể để phân biệt với Tỏa Hồn dù không đọc màu. |
| **Hộ Thuẫn và Giải Trừ** | Hiển thị Hộ Thuẫn đang có và phần hấp thụ còn lại. Giữ quy tắc một lớp hiệu lực theo cơ chế chiêu. Đợt đầu giữ công dụng gỡ chậm của Thanh Tâm Phù và dùng Đan giải cùng cơ chế độc. Thử cho Thanh Tâm Phù chọn gỡ một loại bất lợi ở đợt mở rộng. | Viền hộ thuẫn mỏng, vỡ khi cạn. Gỡ hiệu ứng có một nét sáng ngắn và làm biểu tượng biến mất. Hồi máu, hấp thụ và giải trừ có tín hiệu riêng. |

**Lộ trình chơi.** Trúc Cơ thử lửa, hàn và hộ thuẫn tại **Bia Thử Phái** ở Thành Vọng Tinh, sau đó đánh **Định Nham Thú**, **Thiên Tinh Thạch Vệ** và **Vọng Tinh Kính Khôi** tại Phản Tinh Đài để thấy ba cấp kháng. Kim Đan thử đòn độc và đường kiếm Đan giải tại **Đông Dược Điền**. Sau khi người chơi đọc được độc ở đó, dùng lại cơ chế ở **Vô Khích Hắc Hạt** của Luyện Hư. Mọi phái vẫn có lối né, hồi phục và chuẩn bị đan bằng đường solo. [Bộ chiêu Trúc Cơ](../chien-dau/KY-NANG-SAU-TRUC-CO.md) · [Boss và bãi thử](../chien-dau/BOSS-TUNG-VUNG.md)

## Mở rộng theo phái

| Phái | Nét riêng để thử tiếp |
| --- | --- |
| Kiếm Tu | **Kiếm Ngân** đánh dấu cơ hội dồn sát thương. Đòn kiếm kế của chính người đặt dấu tiêu ấn. Có thể bắt đầu bằng việc hiện rõ nhịp Kiếm Ý đã có. |
| Pháp Tu | **Hàn Ấn** tạo nhịp giữ chân. Một nhánh Hỏa muộn có thể đổi tầm hoặc ngân sách nổ để lấy cháy, giữ lựa chọn giữa khống chế và dồn sát thương. |
| Thể Tu | **Hộ Thể, Phá Giáp** cho người chịu đòn một cửa đánh trả. Thử hiện dấu phá giáp đang có theo người đánh rồi mới cân nhắc hiệu ứng dùng chung. |
| Phù Tu | **Thiêu Đốt, Tịnh Hóa**. Chọn giữ lá phù cho nhịp gỡ bất lợi hoặc dùng hỏa ấn để gây áp lực. |
| Trận Tu | **Trấn Mạch** làm chậm khi địch vào biên trận. Bản đồ hiển thị biên và nguồn trận, cho người chơi biết bước nào làm địch chịu tác dụng. |
| Ngự Thú | **Truy Dấu** giúp Linh Điêu tập trung vào đích đã chọn. Bí tịch dược cho phép đổi sang Độc ở một phần bộ chiêu, có đánh đổi sức dồn đòn. |

Các tên và công dụng đề xuất ở trên thuộc phần chuyển thể Linh Khê. Dáng phát lực và khí cụ kế thừa hồ sơ sáu đường tu. [Quy tắc nguồn](../../QUY-TAC-NGUYEN-TAC.md) · [Võ học và thuộc tính](../chien-dau/VO-HOC-PHAM-GIOI/README.md)

## Quy tắc chung và giao diện

- **Tái áp có giới hạn.** Chậm lấy mức mạnh nhất còn hạn. Tầng Độc tính riêng theo nguồn và đích, tái áp ở mức trần chỉ làm mới tầng sắp hết mà giữ lịch trừ HP. Mỗi nguồn lưu lượng sát thương còn lại. Ba đợt VFX chạm vẫn dùng một lần áp nếu chỉ có một lần trúng được máy chủ xác nhận.
- **Kháng theo loại quái.** Quái thường chịu Hàn và Băng Phong đầy đủ. Tinh anh chịu chậm ngắn, tiếp tục đòn đã báo. Boss giữ pha, đòn báo và cửa phản công. Cháy và Độc chỉ trừ HP ở nhịp boss có thể nhận sát thương. Việc đổi pha đi qua luật HP hiện có.
- **Ghi công theo HP thật.** Giữ chủ gây hiệu ứng theo danh tính phiên/hồ sơ đã có trong luật thưởng. Sát thương vượt HP còn lại, hình ảnh và hiệu ứng hỗ trợ không tính vào sát thương đóng góp. Nhịp DoT đi cùng luật thưởng, kết liễu và chuyển pha, đồng thời tách khỏi phần kích Hội tâm, nội tại theo đòn và phản công. Kiểm riêng chết, hồi sinh, đổi vùng và mất kết nối theo thời hạn giữ phiên.
- **Trạng thái đọc được ở 390 px.** Hiện các biểu tượng ngắn cạnh HP của mình và mục tiêu đang chọn. Chạm hoặc rê vào biểu tượng để xem tên, tầng, thời gian và cách gỡ. Ghi cách né đòn và các trạng thái quái kháng được trong Bách khoa Quái. Ghi cách áp và giải trong bảng Kỹ năng. Đòn lớn có báo đòn, chạm, trạng thái còn lại và hết tác dụng. Cảnh báo nguy hiểm của boss luôn ở lớp dễ thấy. Chế độ Tiết kiệm giữ biểu tượng, đồng hồ và số sát thương dù giảm hạt.
- **Khi bãi đông.** Máy chủ xử lý đúng nhịp và giữ sổ theo nguồn. Client nhận bản tóm tắt trạng thái cần thiết theo mục tiêu và gộp số/hạt theo đích ở cùng nhịp. Đo CPU máy chủ, độ trễ snapshot và phần thưởng ở 2, 100 rồi 1.000 người cùng bãi hoặc boss. Nếu cần trần DoT chung trên boss, chia sát thương thực được tính theo tỷ lệ các nguồn còn hợp lệ.

## Nghiệm thu trước khi nhân rộng

1. Quái bị Thiêu Đốt chịu đúng 3 nhịp sau khi người chơi ngừng đánh. Quái có Độc dừng trừ HP khi bị gỡ hoặc chết. Hồi sinh với ID mới và trạng thái sạch.
2. Hai người cùng áp Độc có thể đối chiếu HP và phần đóng góp của từng người. Đòn đã báo của tinh anh và boss vẫn phát đúng nhịp khi nhiều người dồn Hàn. Nhân vật solo thực hiện được cách đối phó ở đường thường.
3. Kiểm hai tab ở desktop và 390 px, bật Tiết kiệm ở một tab. Hai bên thấy cùng lượng HP, số tầng và thời điểm tan trạng thái. Thử cả đòn kết liễu bằng tick, mất kết nối, giới hạn tầng, đòn bị chặn và boss chuyển pha.
4. So với bản gốc bằng cùng phái, đồ và cảnh giới. Đo thời gian hạ trung vị, HP mất, số bình dùng và thời gian bị khóa chân. Mốc cân bằng thử là thời gian hạ boss solo sai khác trong ±10% so với bản gốc, DoT chiếm tối đa khoảng 15% DPS ở nhóm thử chuẩn. Chạy mỗi phái với đồ chính tuyến. Ghi riêng khả năng đọc dấu khi dồn đông. Chỉ chốt số sau khi có lượt đo.

[Hồ sơ cân bằng và phép đo](../chien-dau/VO-HOC-PHAM-GIOI/CAN-BANG-VA-NGHIEM-THU.md) · [Kiểm thử dự án](../../KIEM-THU.md)
