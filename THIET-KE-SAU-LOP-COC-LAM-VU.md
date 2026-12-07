# Linh Khê Online · Sáu lớp nhập môn Cốc Lam Vụ

Hồ sơ sản xuất cho mốc 4B. Sau **Ba tiếng từ khe đá**, người chơi thử miễn phí sáu bộ tại bãi tập, chọn đường tu và nhận đồ nghề trước **Trấn cốc**. Phím 1–2 thuộc lớp, **3 · Dưỡng Tức** thuộc mọi lớp. Phím 4 dành cho lượt thử công pháp sau Trúc Cơ. Lộ trình giữ sáu lớp nhập môn và sáu đường mở sau theo [hồ sơ đường tu](NHAN-VAT-VA-KY-NANG-COC-LAM-VU.md#đường-tu-cốc-lam-vụ).

**Vãn Triều là một mẫu ngoại hình.** Mũ nan chóp lệch, choàng vàng một vai, ống đồng kính xanh và ủng giữ nguyên. Khi chọn lớp khác, đổi đồ nghề cầm tay và thế tung chiêu. Sáu dáng dưới đây là mẫu thiết kế dành cho từng bộ nghề, có thể áp dụng lên nhiều kiểu tóc, vóc dáng và khuôn mặt. Tạo hình dựa trên thợ nước, đồ đồng và công việc ở Cốc Lam Vụ.

[Đối chiếu võ học với nguyên tác](DOI-CHIEU-VO-HOC-NGUYEN-TAC.md) ghi nguồn từng đoạn truyện và cách chuyển thành thao tác chơi. Cốc Lam Vụ dùng sơ thức, còn những bài truyền thừa chuyên sâu mở theo nhiệm vụ và cảnh giới.

Dùng tên Hán Việt cho tên riêng của binh khí, pháp khí, võ học và yêu thú. Khi đặt tên món mới, ưu tiên cụm ngắn, dễ đọc, gợi được công dụng hoặc nguồn gốc. Tên truyền thừa trích từ truyện dùng cách gọi đã đối chiếu trong hồ sơ nguyên tác.

## Mốc số liệu và luật chung

| Chiêu đã có trong demo | Tầm hoặc vùng | Sát thương hay hồi HP | Linh lực · hồi chiêu |
| --- | --- | --- | --- |
| **1 · Lạc Diệp** · Kiếm Tu | Chọn một mục tiêu trong 112 | 34 sát thương gốc | 0 · 680 ms |
| **2 · Tinh Xuyên** · Pháp Tu | Chọn trong 300, nổ bán kính 84 quanh mục tiêu | 63 sát thương gốc mỗi mục tiêu | 20 · 4.600 ms |
| **3 · Dưỡng Tức** · mọi lớp | Bản thân | Hồi tối đa 54 HP đang thiếu | 25 · 7.600 ms |

Demo áp HP khi máy chủ nhận thao tác hợp lệ, cộng 6 vào sát thương gốc mỗi tầng sau tầng 1 và hồi 11 linh lực mỗi giây, tối đa 100. Hồ sơ giữ các mốc gốc khi ráp 4B, lấy sát thương gốc của chiêu mới bên dưới làm bộ đo đầu. Số mới, độ rộng, thời điểm áp đòn và hiệu ứng trạng thái là thông số thử. Tọa độ và khoảng cách dùng đơn vị bản đồ, nhịp tính từ tick máy chủ chấp nhận. Đối chiếu [world.mjs](world.mjs), [phím demo](public/game.js) và [bộ chiêu đã chốt](NHAN-VAT-VA-KY-NANG-COC-LAM-VU.md#ba-chiêu-dùng-lại-từ-demo).

- **3 · Dưỡng Tức.** Tự hồi, dùng cả lúc di chuyển và giữ tâm bia. Nhịp thử 0–130 ms chạm ống đồng, +130 ms hồi, thu tay tới +325 ms. Vòng đơn và dấu cộng giữ khi giảm hiệu ứng. Từ chối khi đầy HP lúc nhận. Ở boss, dùng từ bờ khô hoặc lúc boss hồi đòn.
- **Thực thi.** Máy chủ nhận lệnh hợp lệ rồi chốt mục tiêu hoặc hướng/điểm đất, tính phí và hồi. Tới tick trúng mới xét vị trí, bậc mục tiêu, còn sống và cùng lượt. Vùng đất cố định sau chốt. Chiêu chốt ID có thể báo hụt nếu địch không còn hợp lệ tại tick áp dụng. Phím 1 chọn trực tiếp được nút rễ ở mọi lớp. Chiêu cần nút thì chọn nút trên bản đồ, không tự đổi sang quái khác giữa chừng. Trả kết quả chung theo mã lần tung và mã thực thể. Khi hủy hoặc hụt sau khi đã nhận, phí và hồi vẫn tính.
- **Chính tuyến.** Dụ lao và mở van là thao tác chung. Luyện đan/rèn ở nhiệm vụ 03 giữ nguyên. Mọi lớp nhận bộ nhập môn và đường nhận vật phẩm cốt truyện cố định. Sáu nhiệm vụ vẫn thưởng 1.240 tu vi và cấp Ấn Thử Mạch theo kết quả nhiệm vụ. Có thể đổi đường miễn phí tại vòng nghỉ ngoài giao tranh và ngoài lượt, mang theo thời gian hồi còn lại của ô 1–2. [Điều kiện nhiệm vụ và Thử Mạch](NHIEM-VU-COC-LAM-VU.md).
- **Khống chế và hỗ trợ.** Boss giữ miễn ngắt đòn, đẩy, trói và làm chậm chuyển động. Lớp chắn nhập môn chỉ hấp thụ loại đòn được đánh dấu là đòn thường, các vùng nước và pha bắt buộc vẫn cần đọc dấu. Mỗi mục tiêu chỉ chịu trạng thái chậm mạnh nhất tại một thời điểm. Khi hai khiên cùng nhóm chồng lên nhau, giữ khiên có dung lượng còn lại lớn hơn. Bằng nhau thì giữ khiên cũ cùng thời hạn của nó. Ghi hỗ trợ theo hiệu quả thực tế ở pha hợp lệ, mỗi kết quả sử dụng ghi một lần.

## Kiếm Tu · `kiem_tu`

**Dáng thợ nạy chốt.** Silhouette mảnh, một vai thấp và đường kiếm chẻ mũi chĩa về trước. Áo chàm cài chéo, đai da có nút tháo nhanh, quấn cẳng chân để lội bờ. Đoản kiếm có hai nhánh mũi ngắn đủ thấy ở góc chéo. Đứng nghiêng lườn, bước nhẹ gối, kéo bàn tay cầm kiếm về hông rồi vặn hông phát lực. Màu chàm `#30344F`, vàng áo `#CE8C35`, đồng `#B28245`, xanh lưỡi `#5CC7B7`.

| Phím và chiêu | Ngắm, nhịp và dấu tối thiểu | Bộ thử và cách dùng ở boss |
| --- | --- | --- |
| **1 · Lạc Diệp** | Chốt ID trong 112, kiểm tra lại tầm ở +130 ms. Hạ vai 0–130, chém +130, thu tới +325 ms. Dấu lưỡi liềm mảnh và chấm trúng. | Giữ 34 gốc, 0 linh lực, 680 ms. Chém sườn trong cửa sổ boss chống chân. |
| **2 · Phân Lãng Trảm** | Chốt hướng lúc nhận. Chuẩn bị 130 ms, bước tối đa 55 tới +260 ms rồi phát một luồng kiếm mang thẳng từ vị trí dừng trong dải 120 × 44. Đường kiếm mang tách khỏi lưỡi khi phát lực. Thu tới +455 ms. Hai nét ngắn ở chân báo bước, viền dải giữ tới lúc xét trúng. | 48 gốc, 16 linh lực, 3.900 ms. Bước theo mặt đất, dừng trước vật cản, vẫn chịu đòn. Ưu tiên né ngang trước, dùng chiêu để áp vào sườn đã an toàn. |
| **4 · Phân Mang Trảm** · sau Trúc Cơ | Chọn một mục tiêu trong 120 và chốt hướng. Vận kiếm 195 ms rồi phát luồng giữa ở +195. Hai nhánh xòe từ điểm cách chân 64 ở +325, lệch mỗi bên 18° và dài 80. Thu kiếm tới +520 ms. Dấu trên đất từ một đường thành chữ Y. | 52 gốc, 22 linh lực, 6.500 ms. Lần tung tính tối đa một hit mỗi mục tiêu trên cả ba nhánh. Dùng ở lúc boss lộ sườn, rồi tự lùi khỏi cú cắn nối tiếp. |

**Solo** chủ động né rồi đánh một nhịp. **Duo** có thể làm người dẫn cú lao, đổi sang sườn vừa nhường cho đồng đội vận hành van.

## Pháp Tu · `phap_tu`

**Dáng thợ nghe ống nước.** Silhouette cao, trượng rỗng có đầu chúc hình máng. Áo hai vạt rủ dọc thân, cổ quấn vải khô, đai vai hẹp để nâng ống. Đứng hơi ngả sau, đi bước trung bình với ống chếch vai. Khi ra đòn đặt ống ngang ngực, tay kia ghim hướng như đo dòng. Màu xám lam `#415E7B`, ngọc nước `#62C1CB`, thiếc `#A7B5BC`, vải sáng `#E6D5AF`.

| Phím và chiêu | Ngắm, nhịp và dấu tối thiểu | Bộ thử và cách dùng ở boss |
| --- | --- | --- |
| **1 · Điểm Mạch** | Chọn một ID trong 230, kiểm tra lại tầm khi tới. Kết thủ ấn và dẫn linh lực qua tay trong 130 ms, phát xung từ đầu trượng ở +130, trúng +260, thu tới +325 ms. Chấm sáng trong ba vạch như đầu ống. | 29 gốc, 0 linh lực, 910 ms. Đánh đều từ bờ khô, chọn nút rễ từ ngoài vòng. |
| **2 · Tinh Xuyên** | Chốt tâm đất dưới mục tiêu trong 300 ở tick nhận. Rời ống +130, nổ +325 ms trong bán kính 84, thân thu tới +260 ms. Vòng chuẩn và một tâm chấm. | Giữ 63 gốc, 20 linh lực, 4.600 ms. Đặt vào chỗ boss đã dừng, tránh chốt tâm giữa cú lao. |
| **4 · Tụ Lôi Võng** · sau Trúc Cơ | Chọn tâm đất trong 250, chốt hai điểm hai bên tâm cách nhau 110. Kết thủ ấn 260 ms, hai điểm tích điện, nối thành lưới ở +390 ms. Hai vòng bán kính 34 và dải nối rộng 26 là vùng trúng. Thu tay tới +520 ms. Giữ hai đầu sáng và đường zíc zắc ở chế độ giảm hiệu ứng. | 46 gốc mỗi mục tiêu, 26 linh lực, 6.500 ms. Máy chủ xét hợp vùng tại nhịp nối, mỗi mục tiêu trúng tối đa một lần. Đây là xung sát thương một nhịp, không giữ boss trong lưới. |

**Solo** dùng Điểm Mạch khi boss đứng yên rồi giữ Tinh Xuyên cho nhịp rõ. **Duo** người còn lại dẫn boss vào bờ an toàn để Pháp Tu đặt tâm nổ, hoặc đổi vai khi tới van.

## Thể Tu · `the_tu`

**Dáng thợ tì cửa.** Thân dạng thang, hai hộ oản đồng bản vuông làm rộng ngang khuỷu. Áo vải dày cụt tay, vai lót đệm vải, thắt lưng mảnh neo thấp, giày mũi tròn. Đứng tách gót, đi bước chắc với hộ oản thu trước ngực. Trước đòn xoay hông, chân sau hãm, đẩy quyền theo vòng ngắn. Màu đồng xỉ `#A96B47`, đỏ đất `#845143`, đen chàm `#303C46`, vải `#D6C2A5`.

| Phím và chiêu | Ngắm, nhịp và dấu tối thiểu | Bộ thử và cách dùng ở boss |
| --- | --- | --- |
| **1 · Chấn Địa Quyền** | Chốt hướng, ưu tiên hướng tới nút rễ nếu đã chọn. Dồn chân 195 ms, nện +195, thu tới +390 ms. Quạt 80°, bán kính 96, tối đa ba mục tiêu. Ba gạch ngắn dạng quạt. | 31 gốc, 0 linh lực, 845 ms. Nện ở sườn sau khi boss vượt qua. |
| **2 · Trụ Mạch** | Tự tung. Chọn tối đa một đồng đội gần nhất trong 115 khi phát. Vận khí từ gối qua hông tới vai trong 195 ms, khép hai oản và dựng chắn ở +195, giữ tối đa 1.560 ms. Thân thu tới +390 ms. Viền vuông thấp và thanh chắn riêng. | 21 linh lực, 5.200 ms. Luyện thể cho 24 chắn bản thân, hộ oản che 16 cho đồng đội, chỉ với đòn thường. Bản thân giữ được trụ chân nếu lớp chắn hấp thụ toàn bộ một đòn thường có hiệu ứng đẩy. Dùng lúc lui khỏi vùng cắn hoặc đỡ quái tới van. Gợn nước và cú lao theo pha vẫn cần né. |
| **4 · Khai Sơn Quyền** · sau Trúc Cơ | Chốt hướng, hạ trọng tâm 260 ms, vung hộ oản +260 rồi về trụ tới +520 ms. Dải 128 × 58 từ chân, dấu hai góc vuông. | 46 gốc, 19 linh lực, 5.850 ms. Đẩy quái thường tối đa 28 một lần, boss chỉ nhận sát thương khi hợp lệ. Canh dải qua vai boss lúc khuỵu. |

**Solo** dùng bước chân né trước khi tì khiên để đỡ đòn thường. **Duo** đứng cạnh người giữ van tới lúc chuẩn bị chặn quái, rồi nhường khoảng trống để người kia đổi bờ.

## Phù Tu · `phu_tu`

**Dáng thợ ghi mức lũ.** Tay áo phải gọn để quét bút, tay trái có tấm ép giấy chữ nhật, cặp phù ngang đai lộ ba mép nghiêng. Đứng chân chụm hơn Kiếm Tu, bước ngắn giữ cặp phù khỏi nảy. Khi phát đòn, bật cổ tay để một lá rời mép bút. Phù bút cán gỗ sậm, mực có ánh đồng. Màu nâu mực `#4B424A`, giấy ngà `#E5D2A6`, cam son `#B76352`, vải lục xám `#55756A`.

| Phím và chiêu | Ngắm, nhịp và dấu tối thiểu | Bộ thử và cách dùng ở boss |
| --- | --- | --- |
| **1 · Phù Châm** | Chọn một ID trong 245, khép nét cuối lên giấy rồi phóng ở +130, trúng +260, thu tới +325 ms. Đòn trúng gắn một lá dấu theo người tung trong 3.250 ms, có thể làm mới. Hình giấy gấp và một góc chỉ chủ dấu. | 30 gốc, 0 linh lực, 910 ms. Chuẩn bị dấu khi boss đã dừng để bắt nhịp lộ sườn. Nút rễ nhận sát thương, phần dấu chỉ gắn lên địch. |
| **2 · Tỏa Ấn** | Chọn mục tiêu đang có dấu của mình trong 245. Khép dấu 195 ms, phát +195, thu tới +390 ms. Hai ngoặc khép vào góc giấy rồi dấu biến mất. | 47 gốc, 18 linh lực, 5.200 ms. Ngắt một lần nếu đòn thường được gắn cờ có thể ngắt và còn chuẩn bị lúc phát. Mục tiêu vừa bị ngắt miễn ngắt thêm 2.600 ms. Boss nhận sát thương trong khoảng lộ sườn, không bị ngắt hoặc kéo dài pha. |
| **4 · Tiểu Truyền Tống Phù** · sau Trúc Cơ | Chọn một điểm đất có thể đứng trong 120. Vẽ phù 260 ms, dấu giấy hiện ở chân người tung và tại đích. Ở +260, máy chủ kiểm tra lại đích và đường đi qua các phần mặt đất cho phép rồi chuyển vị trí. Thu bút ở đích tới +455 ms. | 24 linh lực, 6.500 ms. Rút sang bờ khô nếu điểm đến hợp lệ. Tuân thủ ranh giới lượt, cửa khóa và địa hình. Người chơi vẫn có thể bị đánh trong lúc vẽ phù. Phần thưởng nhiệm vụ ghi cùng các bước đã có. |

**Solo** dùng Phù Châm rồi canh khung chuẩn bị của quái. **Duo** có thể ngắt quái cản người giữ van rồi đổi bờ cùng đồng đội. Dấu mỗi người độc lập, nhật ký chỉ ghi khi hiệu quả xảy ra.

## Trận Tu · `tran_tu`

**Dáng thợ đo đường nước.** Bó ba cọc đồng nổi cao sau lưng, địa bàn dẹt đeo trước, cuộn dây sơn vạch ở hông. Áo có vạt gọn, tay ghim dây lệch. Nếu bỏ đồ trang trí vẫn thấy đường thẳng của bó cọc. Đứng hơi cúi nhìn nền, đi bước dài có nhịp ngắt ở gót. Khi ra đòn xoay thân về dự kiến đặt điểm, đẩy một cọc theo đường ngắn. Màu xám đá `#525D64`, đồng già `#A4724A`, lục ôxy hóa `#54847A`, vạch sơn `#D7C692`.

| Phím và chiêu | Ngắm, nhịp và dấu tối thiểu | Bộ thử và cách dùng ở boss |
| --- | --- | --- |
| **1 · Đinh Mạch** | Chọn ID trong 230, giương cọc 195 ms, phát +195, trúng +325, thu tới +390 ms. Dựng một trận kỳ có dấu thoi dưới chân mục tiêu lúc trúng, tồn tại 5.200 ms. Một điểm neo mỗi người. | 28 gốc, 0 linh lực, 975 ms. Phá nút và đánh boss ở bờ khô. Neo là điểm cố định, không bám theo boss. |
| **2 · Tỏa Triều Trận** | Chọn điểm đất cách neo tối đa 140 và trong 300 kể từ người tung. Máy chủ chốt hai đầu, kéo dây 260 ms rồi mở đoạn rộng 28 ở +260, thu tay +455 ms. Hai chốt vuông và đường thẳng bậc ngắn. | 18 linh lực, 4.550 ms. Tồn tại 1.950 ms. Quái thường qua đoạn chịu chậm thử 30% trong 780 ms, một lần mỗi đoạn, lấy mức mạnh hơn nếu hai đoạn trùng. Boss không chậm. Dành neo cho đường quái tới van ở nhiệm vụ 05. Tại boss dùng Đinh Mạch và thao tác van. |
| **4 · Tam Kỳ Trận** · sau Trúc Cơ | Chọn điểm đất trong 210. Giơ địa bàn 260 ms, dựng lần lượt ba trận kỳ quanh tam giác cạnh 80 ở +260, +325 và +390 ms. Kiểm tra đủ ba kỳ và phát lực vùng trong tam giác ở +455, thu tới +585 ms. Ba góc hiện trước khi trận khép. | 49 gốc, 25 linh lực, 7.150 ms. Đặt tam giác cạnh chỗ boss khuỵu. Gây một hit mỗi mục tiêu và giữ nguyên nhịp chuyển pha. |

Neo của người tung độc lập. Đinh Mạch mới thay điểm để nối tiếp, đường Tỏa Triều Trận đang chạy giữ hai đầu cũ tới hết. **Solo** đặt điểm theo lối định chạy. **Duo** đặt ngang đường quái đi đến người giữ van, chừa bờ an toàn cho người thứ hai.

## Ngự Thú · `ngu_thu`

**Dáng người tuần bờ.** Áo vạt ngắn lượn nhiều lớp để leo đá, găng cuộn dây, lệnh bài lỗ tròn ở cổ tay. Dáng người ngả ra trước, Lam Vụ Linh Điêu ở cạnh gót tạo silhouette kép. Linh điêu có chân ngắn, mõm sẫm, đuôi bè hình mái chèo và nút dây nhỏ ở gáy. Chủ bước đều, chồn lướt sát nền và ngẩng đầu khi nghe lệnh. Tay giơ thẻ hướng ra trước khi sai vồ, quay lòng tay vào khi gọi về. Màu nâu áo `#826653`, xanh rêu `#536C58`, đồng thẻ `#BA8954`, kem mõm chồn `#DCC1A0`.

| Phím và chiêu | Ngắm, nhịp và dấu tối thiểu | Bộ thử và cách dùng ở boss |
| --- | --- | --- |
| **1 · Bôn Tập Lệnh** | Chọn một ID trong 220 từ chủ, gồm nút rễ. Linh điêu dồn chân và hạ đuôi khi chủ nâng thẻ trong 130 ms, rồi lao khi thấy hiệu lệnh ở +130. Chủ thu tay tới +260. Chồn lao theo đường hợp lệ, chạm ở +520 ms, hồi bên chủ tới +780 ms. Mũi tên thấp có hai dấu chân. | 34 gốc, 0 linh lực, 1.040 ms. Phát vào lúc boss gần cuối cú lao, để chồn tới sườn khi mục tiêu dừng. Nếu thú bị đánh lui hoặc đường bị chặn, đòn hụt và thú về lại chủ. |
| **2 · Hộ Chủ** | Tự tung, lật thẻ 195 ms rồi gọi chồn về +195. Thu tay tới +390 ms. Nếu chồn đang đang vồ theo Bôn Tập Lệnh, việc gọi về hủy lần vồ đó. Vòng hở như đuôi chồn quanh chân chủ. | 18 linh lực, 5.200 ms. Chặn tối đa 30 sát thương từ một đòn thường trong 1.300 ms cho chủ. Dùng khi chuyển từ đánh sang lui bờ. Cú lao theo pha và nước xả vẫn cần né. |
| **4 · Trục Lãng Lệnh** · sau Trúc Cơ | Chọn điểm đất trong 200 rồi chốt dải từ vị trí chồn tới điểm. Chủ vung dây 195 ms, thú chạy qua dải rộng 48 từ +195 đến +520, chủ thu tới +390, thú về tới +780 ms. Hai dấu chân và mũi tên cong. | 46 gốc, 22 linh lực, 6.500 ms. Quét một lần mỗi địch trên đường, dừng trước vật cản. Căn khi boss vừa khuỵu để thú đừng chạy xuyên vùng nước đang báo. |

Chồn cấp theo đường tu. Chỉ thực thi đòn khi nhận lệnh hợp lệ và không hút mục tiêu của boss thay chủ. Khi bị đánh lui, chồn về cạnh chủ sau 1.300 ms với trạng thái mới. Một lần đánh được ghi cho chủ. **Solo** phân nhịp sai vồ và gọi về. **Duo** có thể gửi thú đánh trong lúc chính người chơi đổi bờ, buông tay van trước khi phát lệnh công.

## Lộ trình vũ khí sau bộ nhập môn

Mỗi món mới thay cách quyết định khoảng cách, thời điểm hoặc hình đánh. Bộ nghề nhập môn vẫn đủ qua Cốc Lam Vụ. Nhánh mới cấp món mẫu bằng nhiệm vụ hướng dẫn, không cần vật phẩm rơi ngẫu nhiên. Thẻ đồng, Ấn Thử Mạch và vật phẩm cốt truyện giữ đường nhận cố định.

| Vũ khí hoặc pháp cụ | Đường hoặc nhánh dùng | Mốc đề xuất và cách đổi nhịp |
| --- | --- | --- |
| **Đoạn Lưu Đao** | Kiếm Tu · biến thể Lưu Nhận | Vực Cửu Triều mở bài Địch Thị Thất Đao. Đòn đầu dựng thế và chốt hướng, đòn sau quét một quạt đao mang rộng. Đây là bài học hai nhịp từ hai đao đầu ở nguyên tác. |
| **Thám Mạch Thương** | Thương Tu | Khảo sát dấu thương của Ninh Thành ở Trạm Tinh Môn. Khi mở Thương Tu tại Hải Trạm, thử sơ thức dựa trên Huyền Băng Tam Thập Lục Thương, với một mũi thật, hai dư ảnh và khe né. Điểm lực ở đầu thương. |
| **Dẫn Tinh Cung** | Khí Tu · biến thể điều tầm | Sau khi học Khí Tu tại Trạm Tinh Môn. Tận dụng khí cụ đặt trước làm tiêu dẫn một đường bắn tích lực, cần chọn nơi bám từ trước. Cung Tu riêng thuộc mở rộng sau 12 đường. |
| **Hồi Phong Phiến** | Pháp Tu · biến thể dùng phiến | Sau Trúc Cơ ở Trạm Tinh Môn. Đổi xung nổ xa thành quạt gợn phía trước ngắn hơn, đẩy nhẹ quái thường. Boss chỉ nhận sát thương hợp lệ. |
| **Triều Âm Chung** | Âm Tu | Nhạc khí đầu tiên khi mở Âm Tu ở Hải Trạm. Âm rung theo phách, chọn phách kế định vùng hồi, tiếp sức hoặc đẩy quái thường. |
| **Huyết Ấn Ma Liêm** | Kiếm Tu · công pháp Huyết Khế | Sau Trúc Cơ, qua nhiệm vụ công pháp tại Trạm Tinh Môn. Thế vòng thu lưỡi chậm, đổi một phần HP dự trữ lấy dải đòn dài hơn. |
| **Nhiếp Hồn Phiên** | Hồn Tu | Khi mở Hồn Tu ở Vực Cửu Triều. Cắm hoặc giơ phiên theo vị trí, đọc dấu thần thức rồi khai đúng lúc địch dồn lực. Việc dùng hồn phiên độc lập với Huyết Khế. |

## Ma Tu · công pháp Huyết Khế sau Trúc Cơ

**Định vị.** Ma Tu là tên gọi người dùng một hướng công pháp có giá phải trả. Bản thử đầu là nhánh Huyết Khế cho Kiếm Tu cầm ma liêm. Tông môn và phe xã hội là hệ quan hệ và nhiệm vụ riêng. Hồn Tu là đường chiến đấu đọc thần thức đã có trong sáu đường mở sau. Huyết Khế giữ nguyên số 6 lớp nhập môn và 12 đường chiến đấu của kế hoạch. Tham khảo dạng nội dung nhập ma trong wiki, còn nhịp, hình dáng và luật ở đây viết riêng cho Linh Khê. [Binh khí](https://bathoangluc.online/wiki/binh-khi.html) · [Ma Vực](https://bathoangluc.online/wiki/ma-vuc.html).

**Mở bằng nhiệm vụ thử Nhịp dưới niêm.** Sau khi lên Trúc Cơ và tới Trạm Tinh Môn, đọc một niêm điều áp cũ, cứu hộ một điểm mạch rồi thử dùng ma liêm trên bia tập. Hoàn thành là nhận bộ mượn và chọn có học hay không. Có thể quay lại lựa chọn tại vòng nghỉ ngoài giao tranh. Mốc truyện, trang bị và Ấn Thử Mạch giữ nguyên.

**Dáng thợ tháo niêm.** Ma liêm có lưỡi móc cửa xả và dải chì niêm chạy dưới tay cầm. Một dải giáp vải chéo thân, tay cầm thấp. Chân xoay vào trước, lưỡi kéo theo chậm và hãm lại bằng gót, phân biệt với nhịp kiếm phát lực ngay. Màu mực `#343741`, đồng đỏ `#98594C`, miếng chì `#A4AAA9`, son dấu `#C27677`. Dấu chiêu là móc kép hoặc một vết niêm nứt. Đường báo địch vẫn nằm trên lớp này.

**Cái giá trong bản thử.** Mỗi chiêu Huyết Khế trả 6% HP tối đa, làm tròn lên, cộng phí linh lực riêng. Máy chủ từ chối nếu sau trả còn dưới 35% HP tối đa. Khiên không hấp thụ giá HP, tự trả HP không tính là bị địch đánh và không tạo điểm hỗ trợ. Dưỡng Tức chỉ được tính đóng góp đến mức HP mất từ chiến đấu hợp lệ chưa được hồi trong pha đó. Huyết Khế không trả giá khi lệnh bị từ chối và không hạ gục người dùng lúc trả. Ghi mức còn dự trữ cạnh thanh HP để người dùng biết trước khi bấm.

| Chiêu công pháp thử | Hành vi | Thông số thử và nhịp góp ở boss |
| --- | --- | --- |
| **Huyết Câu Trảm** | Chốt hướng. Kéo gót 260 ms, quét liềm quạt 75°, bán kính 120 ở +260, thu tới +520 ms. Viền móc đôi, tâm thoáng. | 51 gốc, 10 linh lực, giá HP 6%, hồi 3.250 ms. Dùng một nhịp bên cạnh vai đã dừng. |
| **Liệt Ấn** | Chọn tâm đất trong 180. +325 ms gõ niêm nứt thành đường chữ V rộng 84, dài 120. Hai cạnh giữ dấu tới lúc nổ, thu tới +585 ms. | 59 gốc, 20 linh lực, giá HP 6%, hồi 6.500 ms. Chọn bờ còn khô, bung dấu khi boss khuỵu, một hit mỗi lần. Boss miễn khống chế như các công pháp khác. |

Hai chiêu là gói công pháp thử với ma liêm sau mốc 4B, tách khỏi bộ Kiếm Tu nhập môn và lựa chọn phím 4 của nó. Mọi lớp qua hồi I bằng hai chiêu lớp và Dưỡng Tức.

## Sản xuất và ráp sprite

| Thứ tự | Gói | Khung và đầu ra |
| --- | --- | --- |
| **1** | Sáu dáng nghỉ và đồ nghề | Vẽ bóng đen và bảng màu ở zoom thật. Đặt cạnh Vãn Triều và nền bờ đá. Chốt neo chân, tay cầm và hướng đồ nghề, kiểm cả hai bên khi có chi tiết lệch. |
| **2** | Đứng, đi, trúng, gục | Đứng 2 khung, đi 4, trúng 1–2, gục 2–3 cho mỗi mẫu. Dùng chung nhịp hệ thống, giữ thế chân riêng như hồ sơ lớp. Vãn Triều dùng lại khung đứng/đi có sẵn nếu khớp neo và đạo cụ. |
| **3** | Chuẩn bị, phát và hồi cho 1/2/3 | Tối thiểu hai khung thân chuẩn bị, một khung phát lực đọc được và hai khung hồi. Chia lần tung theo tick server ở bảng chiêu. Dưỡng Tức dùng một động tác chạm ống chung với bộ đệm cho dáng, giữ đủ dấu cộng và vòng chân. |
| **4** | Chồn, trạng thái hỗ trợ và dấu trên đất | Chồn có đứng 2, chạy 4, nhận lệnh 1, vồ 2, hộ chủ 2, đánh lui/về 2. Phù có dấu riêng theo chủ, Trận có neo và đoạn nối, Thể có lớp chắn. Làm vệt yếu trước khi thêm đốm, glow và rung. |
| **Sau 4B** | Sáu chiêu 4 và gói Ma Tu | Ráp một chiêu phím 4 mỗi lớp. Ma liêm có dáng nghỉ, đi, kéo lưỡi, quét và hãm riêng. Làm sau khi cả sáu lớp đã qua nghiệm thu nhập môn. |

**Đóng gói.** PNG alpha, ô thử 128 × 128 cho người, neo chân (64, 112). Chồn dùng ô thử 96 × 80, neo (48, 66). Atlas ghi hàng, cột, hướng, khung, thời lượng, neo và điểm phát VFX. Dáng giương trượng, kéo liêm và bước dài cần lề để không cắt đạo cụ. Lớp hiệu ứng dài tách riêng khỏi ô cơ thể. Bố trí trước/sau cho hình nghề dễ thấy và hai hướng riêng với trang bị bất đối xứng. Kích thước nguồn có thể tăng, dùng cùng mốc chân ở mọi khung. Mốc hiển thị đối chiếu Vãn Triều cao 87 đơn vị trong [renderer demo](public/render.mjs). Bộ mới dùng neo tường minh khi nền trong suốt làm đáy bounding box thay đổi.

**Độ đọc.** Ở zoom chơi thực, vệt lưỡi liềm, tâm chấm, viền vuông, giấy gấp, đoạn dây hai chốt và cặp dấu chân là sáu dấu khác nhau. Khi giảm hiệu ứng, giữ lại biên vùng thật, điểm chốt, nhịp phát, nét nhận diện, phản hồi trúng. Dấu nguy hiểm của quái và gợn nước nằm trên lớp hình dành cho dấu chiêu người chơi. Khi trùng, chiêu thân thiện giảm độ sáng, viền boss giữ nguyên. Tránh dựa vào màu đỏ hoặc xanh để phân biệt. Thử trên cả bờ đá sáng và nước tối. Dùng nhịp và hình gốc của hồ sơ này khi dựng tài nguyên.

## Nghiệm thu trước khi mở mốc 4B

| Ca | Chạy thử và điều kiện đạt |
| --- | --- |
| **Solo · đủ sáu lớp** | Tạo sáu nhân vật, mỗi lớp hoàn thành 01–06 bằng bộ nhập môn. Có lượt chọn đường lau ở 02, lượt chọn chế kiếm ở 03 và không dùng vật phẩm rơi ngẫu nhiên. Dùng phím 1 phá nút, thao tác van, qua boss bằng cơ chế và dùng 3 trong ải. Đạt bằng mốc 1.240 tu vi, Ấn Thử Mạch và Trúc Cơ sơ kỳ. Phím 4 và Huyết Khế chưa xuất hiện. |
| **Duo · cùng lớp** | Chạy đủ sáu cặp cùng lớp ở van và boss. Dấu, neo, thú, chiêu và hồi chiêu tách theo người. Hai lần Tỏa Ấn không ngắt chồng. Hai Trụ Mạch không cộng khiên. Đổi vai đứng bờ và mở van ở mỗi lượt. |
| **Duo · khác lớp** | Kiếm + Pháp kiểm tra dẫn cú lao và đặt xung. Thể + Phù kiểm tra chắn và ngắt đúng nhịp quái. Trận + Ngự kiểm tra chậm đường quái và lệnh thú, chồn chỉ góp cho chủ. Người giữ van đủ điều kiện dù không đánh nhiều. Cho một người rớt mạng, người còn lại có chốt tạm theo nhịp kế và người quay lại giữ phần đã góp. |
| **Cùng kết quả qua hai máy khách** | Gửi lại lệnh cùng mã, đảo thời điểm nhận kết quả bằng độ trễ giả lập, kiểm tra mục tiêu đang chết hoặc hồi sinh đổi ID. Hai máy thấy cùng tâm, hướng và tick giải quyết. Một kết quả HP, phí, vật phẩm và tiến độ cho mỗi hành động hợp lệ. Phần thưởng nhiệm vụ và đột phá chỉ ghi một lần khi đăng nhập lại. |
| **Dấu và tỷ lệ** | Thử cả hai hướng, camera mức chơi thật, giảm hiệu ứng một máy. Người thử chỉ được dấu nào của boss, bờ nào khô, đâu là dấu lớp, không cần nhìn tên hoặc màu. Viền không chồng mất đòn địch, thân người không trượt neo giữa khung. |
| **Sau Trúc Cơ** | Thử riêng sáu phím 4 rồi đổi lại bộ gốc. Phân Mang Trảm và Tụ Lôi Võng phải tính tối đa một hit mỗi mục tiêu. Tiểu Truyền Tống Phù phải tôn trọng cửa khóa, biên đấu trường và đích có thể đứng. Thử từ chối Huyết Khế trước ngưỡng HP, chặn cộng điểm hồi từ HP tự trả và xác nhận mọi mở khóa công pháp là tùy chọn. |

Chạy thêm quy trình hiện có khi ráp gameplay và hiệu ứng. [Kiểm thử hai tab của Linh Khê](KIEM-THU.md).
