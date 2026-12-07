# Yến Đại Võ Học Viện · Bài Đoạn Lưu Đao

**Bàn giao thiết kế.** Lượt sân tập cho một hoặc hai người, mở từ bản ghi võ học tại nhà giữ sổ Thành Cửu Tỏa khi đến Vực Cửu Triều ở Kim Đan trung kỳ. Đi theo cổng sắt, giảng võ đường, lối qua khu ở, giá đao mẫu rồi mới vào sân. [Hồ sơ bản đồ](../ban-do/YEN-DAI-VO-HOC-VIEN.md)

## Nguồn, chi tiết giữ và chuyển thể

| Nguồn | Chi tiết giữ | Chuyển thể |
| --- | --- | --- |
| *Thiên Hạ Đệ Cửu*, [chương 40](https://www.hongxiu.com/chapter/10407697303975703/29068479925352754) và [chương 41](https://www.hongxiu.com/chapter/10407697303975703/29077371837646714) | Yến Đại Võ Học Viện (燕大武学院) có giảng võ đường, cổng sắt và người bảo vệ. | Tương tác ở cổng nhận bản chỉ dẫn. Đọc giới hạn tập ở giảng võ đường trước khi sang sân. |
| *Thiên Hạ Đệ Cửu*, [chương 12](https://www.hongxiu.com/chapter/10407697303975703/28774135873747341) và [chương 46](https://www.hongxiu.com/chapter/10407697303975703/29125295348354353) | Địch Cửu (狄九) học **Địch Thị Thất Đao** (狄氏七刀) từ đao phổ gia truyền. Ở sân cạnh khu ở, anh dùng đao thép (钢刀) lấy được từ Tang Sát (桑杀) và hạn chế phát đao khí để bảo vệ sân và người xung quanh. | Giữ nguyên tắc thu đao trong ranh tập. Người chơi mượn một đao thép mẫu của Linh Khê tại giá. |
| *Thiên Hạ Đệ Cửu*, [chương 49](https://www.hongxiu.com/chapter/10407697303975703/29163832217573067) | Ở Vong Xuyên Sơn Mạch (忘川山脉), Địch Cửu ôn lại các đao đầu ở nơi có thể thả đao khí. Đao thứ nhất lấy thế để khóa đối thủ. Đao thứ hai dùng đao mang phạm vi rộng. | Sân học viện dùng thế đánh hẹp và hình chiếu quạt bị giới hạn bởi ranh sân. Hai thao tác của **Đoạn Lưu Đao** thuộc Linh Khê. [Đối chiếu võ học](../../DOI-CHIEU-VO-HOC-NGUYEN-TAC.md#vũ-khí-và-truyền-thừa-ở-vùng-sau) |

## Nhân vật và vai trò trên map

| Điểm | Vai trò | Tín hiệu hoặc tương tác |
| --- | --- | --- |
| Cổng sắt và điểm nghỉ | **Bảo vệ cổng**, vai trò nguyên tác. Nhân vật trực cổng trong bản chép do Linh Khê tạo. | Đứng cạnh bàn kiểm tra, chào bằng động tác giơ thẻ ngang. Chỉ lối tới giảng võ đường và giữ nút về Thành Cửu Tỏa. |
| Giảng võ đường | **Địch Cửu** hiện qua chú giải và hai thế đao minh họa. | Dùng một bóng hình đao của Linh Khê trên bảng bài tập. Chú giải nêu nguyên tắc giữ đường đi ngoài vùng đao. |
| Lối qua khu ở, giá đao và sân | **Người coi sân**, vai Linh Khê. **Bia tập có tay gạt**, đạo cụ Linh Khê. | Giá đao nằm ngoài vạch tập, cùng phía lối vào sân. Người coi sân ra hiệu rời lối dân cư trước khi mở bài. Bia có cánh gỗ hình chữ nhật, dựng thẳng lúc chuẩn bị gạt và hạ ngang khi lộ mặt bia. Đây là bài tập đọc đòn trên đạo cụ. |

**Mẫu dựng Linh Khê.** Bảo vệ `yen_dai_gate_guard` có dáng đứng thẳng, áo xanh xám `#425A66` và thẻ màu ngà `#E7D5AE`. Người coi sân `yen_dai_sparring_attendant` có tay áo cuốn và băng tay trắng, khung động tác giơ bàn tay mở rồi chỉ về bia. Bia `yen_dai_sparring_target` có mặt vuông màu đồng `#C39C67` và tay gạt gỗ đậm `#605048`. Các mẫu chờ sprite và ráp cảnh.

## Bài sân tập và cửa phản đòn

**Nội dung Linh Khê.** Bản dựng thử dùng sân luyện 14 × 12 ô, mỗi ô 32 px theo tọa độ thế giới. Đặt bia ở trục giữa, cách mỗi mép sân tối thiểu 5 ô. Hai lối né rộng từ 2 ô trở lên ở hai bên dải gạt, lối qua khu ở nằm ngoài vạch sân. Hình báo nguy dùng nét kép và răng cưa. Hình người chơi chuẩn bị đánh dùng viền đơn, quạt nhạt và đường tâm. Đánh giá phạm vi theo vị trí chân. Tập mở từng nhịp, sau đó ghép thành một lượt.

| Đòn | Dấu báo | Vùng tác động và thời điểm | Nhịp tránh và đánh trả |
| --- | --- | --- | --- |
| Tay gạt của bia | Cánh gỗ dựng đứng, nền hiện dải răng cưa. Hướng khóa khi dải hiện, nhắm vào vị trí người tập đã chọn. | Dải 4 × 1,25 ô từ chân bia, báo 1,00 giây, quét một lần. Mặt bia lộ trong 3,00 giây sau khi tay gạt hạ. | Bước ngang ra mép dải, vòng vào tầm 2,5 ô từ sườn rồi dựng thế. Chạm tay gạt thì hiện dấu chạm và đặt lại nhịp tập. HP giữ nguyên. |
| Dựng thế | Hạ hông, kéo tay cầm về sau, sống đao chớp một nấc. Một vệt liền trên nền đánh dấu trục đã khóa. | Dải 2,5 × 0,90 ô, báo 0,40 giây. Chạm mặt bia đang lộ thì ghi một dấu tại tâm. Hướng giữ tới hết đòn. | Người đối diện có thể bước ngang khỏi dải khi sống đao lóe. Sau dấu chạm, người tập có 1,20 giây để đổi hướng ngắm và kích hoạt nhịp quạt. |
| Quạt đao mang | Nâng mũi đao, chân trụ tách ngang. Trên nền hiện cung viền đơn với hai mép rõ. | Quạt 70°, bán kính 4 ô, báo 0,55 giây rồi ghi một lần chạm bia. Có 0,45 giây thu đao. Chỉ nhận xác nhận hướng khi quạt nằm trọn trong vạch sân, rồi khóa hướng đến lúc phát. | Người đối diện rời cạnh cung sớm hoặc bước ra sau vai người vung. Trong bài, hình quạt cắt vạch hiện gạch chặn để chỉnh hướng. Hết 1,20 giây xác nhận quạt hoặc bia đóng trước lúc phát thì bắt đầu lại từ tay gạt. |

Ở sân học viện, nhịp quạt chỉ hiện quỹ đạo tới bia, giữ cảm giác chủ động thu đao. Người chơi được xem hết hình báo trước khi tung thật. Khi mang biến thể ra ngoài sân, giữ nguyên nguyên tắc chốt hướng, tối đa một lần trúng mỗi mục tiêu trong từng nhịp. Chuyển pha của boss dùng quy tắc của từng trận. [Thiết kế sáu class](../../THIET-KE-SAU-LOP-COC-LAM-VU.md)

**Solo.** Đọc quy tắc, mượn đao mẫu, chọn chốt bắt đầu tại vạch và luyện từng nhịp, sau đó né tay gạt rồi ghi đủ hai dấu trên mặt bia trong cùng cửa mở. Có thể ra khỏi sân về điểm nghỉ giữa các lượt.

**Tổ đội.** Một người ở trong vạch, người còn lại quan sát từ cạnh giá đao và có thể gọi hướng. Đổi vai tại giá đao sau mỗi lượt. Bia dùng chung hướng gạt và trạng thái mở, ghi hoàn thành cho người đã tự thực hiện đủ chuỗi. Nếu người đang tập rời cảnh, bia trở về thế nghỉ và người còn lại được bắt đầu lượt mới.

**Thưởng và mở khóa.** Nộp bản ghi tại nhà giữ sổ để mở **Đoạn Lưu Đao** cho Kiếm Tu · biến thể Lưu Nhận. Các đường tu khác dùng được đao mượn để hoàn thành bài và giữ quyền thử lại hoặc đổi đường tu theo quy tắc hiện hành. Lần đầu nhận bản ghi cá nhân và quyền thử lại tại sân. Bài không dùng quái, boss hoặc nguyên liệu rơi, và là nhánh tự chọn bên cạnh phiên thử Đài Bát Điều. [Lộ trình biến thể](../../THIET-KE-SAU-LOP-COC-LAM-VU.md)

**Chờ đối chiếu.** Bố cục toàn khuôn viên, diện mạo người trực cổng và vị trí công trình theo bản truyện. Phạm vi bài giữ cổng, giảng võ đường, khu ở và sân theo hồ sơ map. Hình mẫu vai phụ, bia, giới hạn sân và tín hiệu đao do Linh Khê dựng.

**Kiểm khi dựng.** Thử né qua cả hai mép dải bằng tốc độ đi thường. Dùng cả hai hướng quay quạt gần vạch sân. Kiểm hai máy khách thấy cùng lúc tay gạt hạ, đúng người nhận dấu bia và tiến độ vẫn đúng khi đổi người tập giữa hai lượt.
