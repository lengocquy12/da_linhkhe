# Linh Khê Online · Hệ thống tu luyện và nội dung online

Thiết kế tiến trình dành cho Linh Khê, bắt đầu từ Cốc Lam Vụ trong [hồi I của cốt truyện](COT-TRUYEN.md#hồi-i-đưa-vào-bản-game-hiện-tại). Chính tuyến cấp đủ tu vi và vật tư thiết yếu để lên Trúc Cơ. Săn thêm, nhiệm vụ phụ, luyện nghề và sự kiện chung cho người chơi chọn cách chuẩn bị và chọn phần thưởng. Kim Đan là mốc Thiên Kiếp đầu tiên ở phần mở rộng. [Cảnh giới Phàm giới](CANH-GIOI-PHAM-GIOI.md) ghi tuyến chín bậc của Linh Khê từ Luyện Khí đến Độ Kiếp.

## Hiện trạng

Bản chơi thử có chín cảnh giới, 11 vùng, sáu đường tu, nhiệm vụ chính và phụ, thu thập, túi đồ, trang bị, rèn khí, luyện đan, tinh luyện và trao đổi tại bàn chế tác. Máy chủ cấp tu vi và điều khiển từng lượt đột phá, đồng thời lưu tiến độ theo nhân vật. Xem [dữ liệu chiến dịch](campaign-data.mjs), [luật thế giới](world.mjs) và [giao diện game](public/game.js).

## Những phần cần bổ sung từ đối chiếu wiki

Wiki giúp đối chiếu cách tổ chức hệ thống chơi. Tên và thứ tự cảnh giới của Linh Khê được ghi trong [hồ sơ Phàm giới](CANH-GIOI-PHAM-GIOI.md#chín-cảnh-giới-phàm-giới).

| Hệ thống | Mục tham khảo | Đưa vào Linh Khê |
| --- | --- | --- |
| **Cảnh giới, căn cơ và đột phá** | Wiki tách tích lũy tu vi, điều kiện đột phá và Thiên Kiếp. Trúc Cơ chưa có Thiên Kiếp trong Bát Hoang Lục. [Cảnh giới](https://bathoangluc.online/wiki/canh-gioi.html) | Tự lên các tầng trong Luyện Khí. Khi viên mãn, luyện tập ở mạch nước và vượt ải Thử Mạch để vào Trúc Cơ. Độ Thiên Kiếp lần đầu khi kết Kim Đan. |
| **Trang bị và rèn khí** | Trang bị có phẩm chất và các thao tác chế tác, nâng cấp, tháo đồ. [Trang bị](https://bathoangluc.online/wiki/trang-bi.html) | Bốn ô đầu gồm binh khí, áo, giày và bội. Làm một món từ công thức, đổi đồ ngay trên nhân vật và xem chỉ số thay đổi. Nâng cấp và tháo đồ vào đợt tiếp theo. |
| **Công pháp, binh khí và chiêu thức** | Wiki dành hệ thống riêng cho binh khí, chiêu thức và công pháp. [Binh khí](https://bathoangluc.online/wiki/binh-khi.html) · [Công pháp](https://bathoangluc.online/wiki/cong-phap.html) | Luyện Khí dùng bộ Nhập Môn. Lên Trúc Cơ chọn một đường trong Kiếm Tu, Pháp Tu, Thể Tu, Phù Tu, Trận Tu và Ngự Thú. Mỗi đường mở ba chiêu riêng và giữ lựa chọn đến hết Phàm giới. [Lộ trình đường tu](docs/chien-dau/KY-NANG-SAU-TRUC-CO.md) |
| **Thu thập, luyện đan và bế quan** | Wiki có thu thập ngoài bản đồ, bế quan và nhiều nguồn vật phẩm. [Hệ thống](https://bathoangluc.online/wiki/he-thong.html) · [Rơi đồ](https://bathoangluc.online/wiki/roi-do.html) | Hái thuốc tại bãi nước, đào quặng ở khe đá, săn quái lấy nguyên liệu. Dùng nguyên liệu cho đan, rèn đồ và chuẩn bị vượt ải. Thiền là cách hồi phục tại vòng nghỉ. Chính tuyến cấp tu vi theo cột mốc. Quái thường ưu tiên rơi vật liệu. |
| **Tổ đội, boss và bí cảnh** | Wiki có lập đội, giao dịch và hoạt động theo nhóm. [Giao lưu](https://bathoangluc.online/wiki/giao-luu.html) · [Hoạt động](https://bathoangluc.online/wiki/hoat-dong.html) | Khởi đầu bằng sự kiện giữ van ở bản đồ chung. Thêm lập đội 2–4 người, boss có cơ chế phối hợp, bí cảnh và rơi đồ riêng khi vòng tân thủ đã chạy trọn. |
| **Pháp bảo và hệ thống dài hạn** | Wiki tách pháp bảo bản mệnh, Khí Kiếp, động phủ, linh thú và bang hội. [Pháp bảo](https://bathoangluc.online/wiki/phap-bao.html) · [Động phủ](https://bathoangluc.online/wiki/dong-phu.html) · [Mục lục wiki](https://bathoangluc.online/wiki/) | Ô pháp bảo bản mệnh mở từ Kim Đan. Khí Kiếp nâng phẩm pháp bảo. Sau đó mở dần động phủ trồng dược, linh thú hỗ trợ, tông môn, bang hội, chợ và PvP. |

Trong giao diện dùng **Luyện Khí** cho cảnh giới và **Rèn khí** cho nghề chế tác khí cụ. **Luyện đan** có bàn chế tác riêng. **Thiên Kiếp** của nhân vật và **Khí Kiếp** của pháp bảo có phần hướng dẫn và điều kiện riêng.

## Vòng chơi đầu tiên ở Cốc Lam Vụ

Trong bản chơi thử, **Trấn cốc** là chặng mở đường bằng nhiệm vụ đưa Thợ Nêm về vòng nghỉ. Tiến độ đến từ việc hoàn thành mục tiêu có tác động lên câu chuyện. Nhật ký nhiệm vụ ghi hành động tiếp theo, NPC liên quan, nơi cần đến và phần thưởng.

| Nhiệm vụ chính | Việc người chơi làm | Mở khóa hoặc phần thưởng cố định | Tu vi thử nghiệm |
| --- | --- | --- | ---: |
| **1. Ba tiếng từ khe đá** | Gặp Mộc Tầm tại vòng nghỉ, dùng ống đồng đọc dấu nước ở bia đá. | Bản đồ dẫn đường và dấu vết về người dưới cống. | 100 |
| **2. Trấn cốc · Vết nanh dưới bờ** | Tìm thợ kẹt sau bãi sương, đưa họ về vòng nghỉ. Có thể dẫn họ qua bờ an toàn hoặc xua quái chắn đường. | Mở đường vào bãi thuốc và nguồn quặng. Hai cách cứu cùng nhận thưởng. | 150 |
| **3. Dược mầm mùa ngược** | Thu mẫu dược và quặng ở hai điểm có chỉ dấu. Dùng công thức để chế thử Hộ Mạch Đan hoặc Phân Lưu Đoản Kiếm. | Mở cả hai công thức. Chuỗi hướng dẫn cấp đủ vật liệu và phí cho một lần chế mỗi món. | 220 |
| **4. Gõ nhịp qua cống** | Lần theo các dấu gõ, giải phóng chốt nước bị rễ cuốn. Học cơ chế trên tinh anh Bàn Căn Mộc Ảnh. | Mở van phụ và học cách nhận biết hình gợn báo đảo dòng. | 210 |
| **5. Giữ cửa cứu bãi thuốc** | Giữ van trong lúc nước trở về luống thuốc. Hai người có thể chia vai. Solo có chốt tạm để chạy giữa hai điểm. | Bãi thuốc được cứu. Sói đầu đàn lộ diện ở cửa xả. | 270 |
| **6. Vòng khóa ở cửa xả** | Hạ Hàm Tỏa Sương Lang bằng nhịp dụ lao và giảm áp cửa nước đã được tập. Vào trận trực tiếp từ nhiệm vụ. | Thẻ đồng dẫn đến Trạm Tinh Môn và Ấn Thử Mạch. | 290 |

Sáu nhiệm vụ cấp đúng **1.240 tu vi**, đạt Luyện Khí viên mãn với toàn bộ phần thưởng tính một lần. Dựa trên bộ ngưỡng bên dưới, người chỉ làm chính tuyến lần lượt đạt tầng **2 → 3 → 5 → 6 → 7 → 9**. Người chơi có thể lên sớm nhờ nhiệm vụ phụ và hoạt động tùy chọn. Tiến độ truyện và Ấn Thử Mạch vẫn lấy từ nhiệm vụ. Các con số là bộ cân bằng thử nghiệm, cần đo lại khi chơi.

### Nhiệm vụ phụ và chơi tiếp sau chính tuyến

- **Đèn dẫn bờ** cho người chơi đặt lại đèn theo dấu nước để nối đường về vòng nghỉ. Thưởng một mẫu đèn đeo hông và tu vi phụ.
- **Thuốc qua bờ cạn** cho người chơi đưa bó thuốc về làng qua lối ngắn có dòng ngược hoặc lối dài bằng cầu gỗ. Thưởng vật tư đan và tiến độ chức trách.
- Mở dần sự kiện giữ cửa và thám sát bờ khi có người muốn chơi tiếp. Mỗi sự kiện chọn một mục tiêu như giữ van, dẫn người hoặc hạ tinh anh. Cho vào lượt mới theo nhu cầu. Phần thưởng chính tuyến luôn có lượt riêng, kể cả khi sự kiện chung đang đóng.
- Vật liệu nâng cấp có thể kiếm từ săn, thu thập hoặc nhiệm vụ phụ theo từng công thức. Dùng một đường nhận cố định cho mọi vật phẩm khóa tiến độ. Thưởng lặp tập trung vào vật liệu, ngoại hình và lựa chọn xây dựng nhân vật.

| Tài nguyên | Nguồn chính | Công dụng |
| --- | --- | --- |
| **Tu vi** | Chính tuyến, thêm từ nhiệm vụ phụ và hoạt động tùy chọn | Lên tầng và đủ điều kiện đột phá. Dừng ở viên mãn của cảnh giới hiện tại. |
| **Linh lực** | Hồi theo thời gian và ở vòng nghỉ | Dùng chiêu. Kế thừa vai trò thanh năng lượng hiện tại. |
| **Linh thạch** | Thưởng nhiệm vụ và hoạt động | Phí chế tác và vật tư cơ bản. Chuỗi hướng dẫn cấp đủ phí cho hai công thức đầu. |
| **Tinh Phách** | Quái thường, một số mục tiêu phụ | Vật liệu lặp lại cho phù và nâng đồ. |
| **Dược liệu, quặng, vật liệu quái** | Bãi thu thập, nhiệm vụ hướng dẫn, loot cá nhân | Đầu vào cho đan, trang bị và phù. Túi đồ hiển thị nguồn của từng món. |

## Cấp bậc và độ nguy hiểm

**Cảnh giới và tầng** là trục tiến triển tu luyện. Mốc tầng cho thấy còn bao nhiêu tu vi, còn đột phá yêu cầu sự kiện trong game. **Chức trách Giữ Mạch** là trục tùy chọn theo đóng góp ở từng vùng. Đề xuất Tập Sự → Trấn Cốc → Hộ Mạch, mở nhiệm vụ nghề, công thức tùy chọn và ngoại hình. Chức trách không cộng chỉ số đánh và không nằm trong điều kiện đổi cảnh giới.

Quái có hai thông tin hiển thị. **Bậc nguy hiểm** là Thường, Tinh anh, Thủ lĩnh hoặc Boss, dùng biểu tượng và hình dáng để phân biệt. **Cảnh giới đề xuất** cho biết sức mạnh phù hợp. Nhật ký ghi rõ vai trò như áp sát, giữ vùng, bảo vệ mục tiêu. Mỗi bậc tăng mức phối hợp và số cơ chế cần đọc. Xem bộ quái và boss đầu tiên trong [thiết kế nhân vật](THIET-KE-NHAN-VAT.md).

## Cảnh giới và độ kiếp

| Mốc | Tiến triển và phần mở khóa |
| --- | --- |
| **Luyện Khí** | Chín tầng. Sơ kỳ 1–3, trung kỳ 4–6, hậu kỳ 7–8, viên mãn 9. Tu vi tích lũy tới từng tầng trong bản thử là 0, 90, 190, 320, 470, 640, 820, 1.020 và 1.240. Dùng bộ Nhập Môn, thu thập và chế tác. |
| **Trúc Cơ** | Luyện Khí viên mãn và có Ấn Thử Mạch để vào ải. Đọc hướng nước, sang bờ an toàn và giữ tâm bia hết lượt. Hộ Mạch Đan hỗ trợ hồi HP theo lựa chọn. Thất bại được thử lại với nguyên tu vi, ấn và trang bị. Thành công mở công pháp và đường tới Trạm Tinh Môn khi vùng ra mắt. |
| **Kim Đan** | Chuẩn bị ở tuyến Trạm Tinh Môn và vượt Thiên Kiếp. Mở ô pháp bảo bản mệnh. |
| **Nguyên Anh** | Sau kỳ đại triều ở Hải Trạm, đạt Kim Đan viên mãn và qua Đài Kết Anh để mở Ngoại Hải Thạch Than. |
| **Hóa Thần đến Độ Kiếp** | Hóa Thần → Luyện Hư → Hợp Thể → Đại Thừa → Độ Kiếp. Khi Độ Kiếp viên mãn, Kiếp Phi Thăng khép lại [tuyến Phàm giới](CANH-GIOI-PHAM-GIOI.md#chín-cảnh-giới-phàm-giới). |

Thiên Kiếp Kim Đan đề xuất có ba đợt. Hai đợt đầu đọc báo hiệu trên đất để tránh sét và tìm đường qua dòng nước ngược. Đợt cuối giữ một cột ổn mạch sống tới hết thời gian bằng cách đổi vị trí, diệt linh thể hoặc dùng phù hộ mạch đã chuẩn bị. Tổ đội có thể giúp kiếm vật tư trước ải. Bản thân người đột phá thực hiện bài thử trong lượt riêng. Máy chủ lưu kết quả, cấp quyền mở cảnh giới một lần và cho phép thử lại sau khi hồi phục. Các ngưỡng tu vi, nhịp hồi và thời gian báo hiệu sẽ cân sau khi chơi thử.

## Thứ tự triển khai

| Mốc | Phạm vi | Điều kiện nghiệm thu |
| --- | --- | --- |
| **1 · Lưu nhân vật** | Tách ID nhân vật khỏi phiên kết nối. Lưu cảnh giới, tu vi, cờ nhiệm vụ, túi đồ, trang bị và tiền. Chuyển thưởng hiện có về hồ sơ nhân vật. | Khởi động lại máy chủ và vào lại bằng cùng nhân vật vẫn thấy tiến độ. Gửi lại một thao tác đã xử lý chỉ trả kết quả cũ. |
| **2 · Từ Luyện Khí tới Trúc Cơ** | Bảng Nhiệm vụ, sáu nhiệm vụ chính, ba nhiệm vụ phụ, bộ Nhập Môn, thu thập, chế tác, tinh anh, boss và Thử Mạch. | Bộ Nhập Môn đủ vượt Thử Mạch và lên Trúc Cơ theo chính tuyến. Đến Trúc Cơ chọn được một đường tu. Vào lại thấy đúng lựa chọn và bộ chiêu riêng. |
| **3 · Tổ đội và Kim Đan** | Lập đội, công pháp, một bí cảnh và Thiên Kiếp đầu tiên. Mở ô pháp bảo. | Thành viên góp sát thương, hỗ trợ hợp lệ hoặc giữ van theo mục tiêu đều đủ điều kiện nhận phần thưởng cá nhân. Vượt kiếp chỉ cấp quyền mở Kim Đan một lần. |
| **4 · Hoạt động dài hạn** | Công thức nâng đồ, Khí Kiếp, động phủ, linh thú, tông môn và bang hội, boss thế giới. Chợ và PvP sau khi cân được nguồn thu, chi phí và sức mạnh. | Mỗi hệ thống có mục tiêu chơi, nguồn và chỗ tiêu rõ ràng. Phần thưởng của bản đồ và bí cảnh giữ được giá trị sau khi mở thêm hoạt động. |

Máy chủ giữ cờ hoàn thành theo từng nhân vật, cả khi nhiều người dự cùng sự kiện. Nhật ký phục hồi đúng mục tiêu sau khi vào lại. Boss nhiệm vụ có lượt riêng theo người hoặc nhóm cùng bước truyện. Máy chủ xác nhận việc nhận thưởng, trừ nguyên liệu, trang bị và đột phá. Mỗi thao tác chế tác ghi phần trừ và món nhận trong cùng một giao dịch. Thưởng dùng mã sự kiện và ID nhân vật để có thể phát lại thông báo mà chỉ cộng một lần. Nếu rớt mạng giữa ải, cho vào lại lượt đang còn thời gian. Lượt hết hạn khi chưa thành công có thể mở lại từ đầu. Kiểm tra các thay đổi gameplay bằng hai máy khách và [quy trình kiểm thử của dự án](KIEM-THU.md).
