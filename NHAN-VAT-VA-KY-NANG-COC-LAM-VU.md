                # Cốc Lam Vụ · Hồ sơ nhân vật và kỹ năng

**Mốc 4B · Từ vòng nghỉ đến Trúc Cơ sơ kỳ.** Hồ sơ này dùng để vẽ sprite, làm hoạt ảnh và bàn giao nhịp giao tranh. Diễn biến, thoại, điều kiện boss, Ấn Thử Mạch và **1.240 tu vi** theo [hồ sơ nhiệm vụ](NHIEM-VU-COC-LAM-VU.md) và [hệ thống tu luyện](HE-THONG-TU-LUYEN.md). Bậc quái, mã nhân vật và vai trò kế thừa [hồ sơ dàn nhân vật](THIET-KE-NHAN-VAT.md).

Vãn Triều và hai quái thường đã có sprite. Bản demo có ba chiêu và dùng chuyển động áp sát chung cho hai quái. Các khung mới, bảng màu, nhịp đánh theo pha và động tác nghề bên dưới là giá trị thử cho mốc 4B.

## Người chơi và NPC

Bảng màu là các màu chủ đạo để vẽ thêm khung. Phần còn lại lấy sắc độ trung gian từ cùng chất liệu. Mỗi người giữ đạo cụ ở cùng một vị trí trong chuỗi khung, nhìn được ngay cả khi tên hiện ngoài màn hình.

| Mẫu và chặng | Silhouette, đạo cụ và bảng màu | Chuyển động nhận diện và sprite ưu tiên |
| --- | --- | --- |
| **Vãn Triều** · `van_trieu` · toàn hồi | Mũ nan một chóp vút về sau, áo choàng vàng chỉ che một vai, ủng thợ nước. Ống đồng đeo hông có mặt kính xanh, đoản kiếm chẻ mũi. Vàng vai `#CE8C35`, chàm áo `#30344F`, đồng `#B28245`, xanh kính `#5CC7B7`. | Giữ dáng và vòng đứng/đi hiện có. Mốc 4B thêm tư thế áp ống vào bia, chém cận bằng thân thấp, giơ mũi kiếm dẫn Tinh Xuyên và úp tay lên ống khi Dưỡng Tức. Chuẩn bị, phát lực và thu tay khác nhau ngay từ dáng, trước khi thêm VFX. |
| **Mộc Tầm** · `moc_tam` · 01, 02, 04–06, Thử Mạch | Dáng nhỏ và vạt áo ngắn. Hai phao gỗ cuộn chéo trên lưng tạo rìa tròn, dây đo có vạch trắng ở bàn tay. Chàm non `#465F70`, bấc phao `#BF9967`, chỉ trắng `#E5D7AA`, xanh nước `#4B9A94`. | Muốn biết ai còn mắc dưới cống. Duỗi dây, đứng im nghe ba nhịp rồi chỉ về mép bờ. Ưu tiên đứng 2 khung, đi 4, đo/chỉ 3. Động tác đo trỏ đúng hướng gợn mà hệ thống nhiệm vụ đã chốt. |
| **Thợ Nêm** · `tho_nem` · 02, 03, 06 | Vai rộng, hông có hộp nêm chìa vuông, tạp dề vải có hai dải đai. Búa đầu vuông để tại cầu lúc đang mắc kẹt, xuất hiện lại ở bàn rèn. Màu đất nung `#95604D`, da tạp dề `#614439`, bạc xỉ `#8E9CA4`, đồng sẫm `#A87944`. | Muốn đưa cửa xả về trạng thái vận hành. Trên đường hộ tống đặt bước rộng, nấp ở cọc gần nhất khi quái phát hiện. Ở bàn rèn đóng nêm bằng hai nhịp gọn. Ưu tiên đứng 2, đi 4, nép cọc 2, đóng nêm 3. |
| **Bà Liên** · `ba_lien` · 03, 05, nhiệm vụ phụ | Lưng hơi cúi, giỏ thuốc thấp bè, tay áo xắn cao và băng vải sạch. Lòng giỏ có luống lá ngang. Nâu giỏ `#A7835A`, xanh bạc hà `#73A48C`, mận đất `#74596C`, vải `#DCCBB0`. | Muốn giữ giống thuốc qua vụ nước ngược. Gạt lá đục sang một bên, buộc bó mẫu rồi trao người chơi. Ưu tiên đứng 2, cúi chọn lá 3, đưa bó 2. Đi ở bản đồ sau khi cần dời quầy. |

Khung nghề khóa theo tương tác có kết quả từ nhiệm vụ. Xong động tác mới về dáng nghỉ. Ba NPC dùng thao tác nghề, giữ van và dẫn đường như chức năng chính trong hồi I.

## Đường tu Cốc Lam Vụ

[Hồ sơ sản xuất sáu class Cốc Lam Vụ](THIET-KE-SAU-LOP-COC-LAM-VU.md) ghi bộ tạo hình, vũ khí, chiêu và hiệu ứng theo từng đường, cùng lộ trình vũ khí bổ sung và nhánh Ma Tu sau Trúc Cơ.

**Lộ trình có 12 đường tu chiến đấu.** Sáu đường đầu chọn được ở Cốc Lam Vụ. Sáu đường còn lại mở cùng các vùng sau. Mỗi đường có một quyết định riêng trong giao tranh, hai chiêu đầu và cách nhận diện trên bản đồ.

**Đường tu** xác định bộ chiêu. **Hệ** là thuộc tính của chiêu hoặc công pháp. **Tông môn** là nơi bái sư, làm nhiệm vụ và học truyền thừa. Các nhánh ngũ hành có thể thêm biến thể cho cùng một đường tu. Luyện đan và rèn khí là nghề chung. Về sau Đan Tu và Khí Tu là hai cách đưa y thuật hoặc pháp khí vào giao tranh. Tuyến khai mạch của người phàm được quyền chọn đường chiến đấu.

Chất liệu tham khảo gồm nghiên cứu khai mạch và vai trò luyện đan trong Bất Hủ Phàm Nhân. Bát Hoang Lục là ví dụ về cách một game tạo nhiều lối đánh bằng các dòng binh khí. Danh sách và bộ chiêu dưới đây thuộc thiết kế Linh Khê. [Bất Hủ Phàm Nhân, chương mở đầu](https://www.webnovel.com/book/immortal-mortal_6838665302001605/the-fallen-prince_18716104394327799) · [Bất Hủ Phàm Nhân, chương về Đan Đế](https://www.webnovel.com/book/immortal-mortal_6838665302001605/tier-7-pill-emperor_23946329340307381) · [Wiki Binh khí Bát Hoang Lục](https://bathoangluc.online/wiki/binh-khi.html)

Sau **Ba tiếng từ khe đá**, Mộc Tầm mở bãi tập cạnh vòng nghỉ. Người chơi có thể thử cả sáu bộ miễn phí rồi chọn một đường trước khi nhận **Trấn cốc**. Phím **1** là đòn chính, phím **2** là chiêu đặc trưng và **3 · Dưỡng Tức** là chiêu tự hồi chung. Vãn Triều là một mẫu ngoại hình người giữ mạch.

| Đường tu | Phím 1 · đòn chính | Phím 2 · chiêu đặc trưng | Dáng trong bản đồ và cách chơi |
| --- | --- | --- | --- |
| **Kiếm Tu** | **Lạc Diệp** chém nhanh một mục tiêu cận chiến. | **Phân Lãng Trảm** tiến ngắn rồi chém dọc dải hẹp. Bước tiến đi theo mặt đất và vẫn chịu đòn trong vùng nguy hiểm. | Kiếm chẻ mũi, dáng hạ vai. Né đòn, áp vào sườn và rút ra trước nhịp kế. |
| **Pháp Tu** | **Điểm Mạch** đánh một mục tiêu tầm trung bằng ống dẫn mạch. | **Tinh Xuyên** chốt tâm đất rồi nổ vùng. | Ống nâng ngang ngực, tay còn lại định hướng. Đoán nơi quái sắp tới và giữ khoảng cách khi chúng phản công. |
| **Thể Tu** | **Chấn Địa Quyền** đánh theo quạt ngắn trước mặt. | **Trụ Mạch** tạo lớp chắn ngắn cho bản thân và tối đa một đồng đội gần. | Hộ oản đồng, chân trụ rộng. Canh lúc dựng chắn để chịu cú đánh thường hoặc che cho người giữ van. |
| **Phù Tu** | **Phù Châm** ném lá phù vào một mục tiêu và đặt một dấu ngắn. | **Tỏa Ấn** kích dấu để ngắt đòn thường còn đang chuẩn bị. Với boss, gây sát thương ở nhịp lộ sườn. | Tay kẹp thẻ giấy, cặp phù treo ở đai. Chọn đúng mục tiêu đang chuẩn bị đòn. Phù chiến đấu dùng linh lực. |
| **Trận Tu** | **Đinh Mạch** phóng một cọc linh lực vào mục tiêu, để lại điểm neo cố định dưới chân mục tiêu. | **Tỏa Triều Trận** nối điểm neo với vị trí chọn thành một đoạn ngắn làm chậm quái thường đi qua. | Bó cọc đồng và thước dây. Dựng tuyến ngang lối quái tới van, rồi đổi vị trí theo hướng nước. |
| **Ngự Thú** | **Bôn Tập Lệnh** sai Lam Vụ Linh Điêu lao vào mục tiêu đã chọn. | **Hộ Chủ** gọi chồn về che một đòn thường cho chủ. | Phù buộc cổ tay, chồn đi cạnh gót. Chọn lúc sai thú tấn công và lúc gọi về. Linh thú xuất phát được cấp theo đường tu, tấn công theo lệnh và trở lại sau nhịp hồi nếu bị đánh lui. |

**Đổi đường** miễn phí ở vòng nghỉ khi đã rời giao tranh và kết thúc lượt nhiệm vụ. Giữ cảnh giới, tu vi, vật phẩm và tiến độ. Hồi chiêu còn lại của ô 1–2 tiếp tục chạy khi đổi. Mỗi đường có đồ nghề hoặc linh thú nhập môn chắc chắn. Nhiệm vụ 03 giữ hai lựa chọn chế kiếm hoặc luyện đan cho mọi đường tu.

**Mục tiêu và đóng góp.** Đòn phím 1 của cả sáu đường phá được nút rễ và đánh được boss. Dụ boss lao hụt và mở van là thao tác chung. Khiên, ấn ngắt đòn và trận làm chậm chỉ ghi đóng góp khi tác động có hiệu quả ở pha nhiệm vụ hợp lệ. Dấu nguy hiểm và chuyển pha bắt buộc của boss dùng chung. Solo có Dưỡng Tức, chốt van tạm và đường an toàn tại Thử Mạch. Mỗi lớp có một lượt solo từ nhiệm vụ 01 đến qua ải khi nghiệm thu, với bộ nhập môn và 1.240 tu vi chính tuyến.

### Sáu đường tu mở sau Cốc Lam Vụ

| Đường tu | Cơ chế tạo lối chơi riêng | Vùng mở dự kiến |
| --- | --- | --- |
| **Khí Tu** | Đặt khí cụ có hướng hoạt động rồi chuyển hướng theo nhịp quay. Chọn vị trí của khí cụ trước khi kéo quái tới. | Trạm Tinh Môn |
| **Đan Tu** | Dùng linh lực tạo dược ấn hồi phục theo nhịp. Luân phiên hồi hoặc tăng cường tùy tình trạng cả nhóm. | Thôn Phàm Đăng |
| **Hồn Tu** | Đánh dấu thần thức rồi khai dấu vào lúc địch dồn linh lực. Ngắt các đòn được đánh dấu có thể ngắt. | Vực Cửu Triều |
| **Âm Tu** | Giữ nhịp để đổi dạng gợn âm giữa hồi phục, tăng tốc ngắn và đẩy lùi quái thường. | Hải Trạm |
| **Thương Tu** | Gây lực mạnh ở đầu tầm thương, dùng thế đứng để giữ hành lang hẹp. | Hải Trạm |
| **Ảnh Tu** | Để dấu nơi xuất phát, vòng ra sườn để đánh rồi trở lại dấu trong thời gian ngắn. | Hải Trạm |

Mỗi vùng có một nhiệm vụ hướng dẫn trước khi mở đường tu tương ứng. Người chơi đổi sang bộ mới với cùng tiến độ tu luyện. Công pháp sau Trúc Cơ tạo biến thể theo hệ. Các đường có thể mở tiếp khi có nội dung phù hợp gồm Đao Tu, Cung Tu và Độc Tu.

## Quái và boss

Các kích thước là đơn vị tọa độ bản đồ. Thời gian bên dưới dùng bộ thử với vòng cập nhật máy chủ hiện tại khoảng 65 ms. Hình báo ở mặt đất bám vùng sẽ trúng theo tâm nhân vật trong 4B. Sau khi khóa, vùng giữ nguyên tới lúc đòn hết. Lúc quái gục hoặc lượt đóng, máy chủ hủy đòn chưa giải quyết.

| Mẫu | Silhouette, bảng màu và đạo cụ | Đòn, đối phó và khung ưu tiên |
| --- | --- | --- |
| **Lang Sương** · `wolf` · thường, sơ kỳ | Thân sát đất, tai nhọn, đuôi sợi sương kéo dài. Dải tinh sương gồ ở gáy, mảnh sạn sáng bám chân. Tím xám `#6F7B9A`, băng `#D6E1EE`, sống lưng đỏ đất `#A65753`. | **Tật Phác.** Sau khi hạ vai, hiện hai vạch song song. Chốt hướng ở +260 ms, lao ở +780 ms trong dải thử rộng 72 và dài 180, quét trúng tối đa một lần. Hồi 520 ms. Tránh ngang rồi chém sườn. Ưu tiên gối gập 2 khung, vồ 2, chống chân 2, cùng trúng và gục. |
| **Mộc Ảnh** · `spirit` · thường, sơ kỳ | Thân lá xuôi nhọn và bạnh hai bên, thắt ở gốc. Mầm ở đỉnh mũ lá giật trước đòn. Ba rễ móc vào bùn. Xanh gốc `#244E42`, lá `#5E8A3D`, vàng mầm `#C9DA7C`. | **Căn Phược.** Chốt tâm tại chân mục tiêu lúc báo đòn. Viền răng cưa bán kính 64 hiện 910 ms, rồi rễ cắm đúng vòng. Hồi 520 ms. Dạt khỏi vòng hoặc đánh xa bằng Tinh Xuyên. Ưu tiên phồng rễ 2, cắm 2, rũ lá 2, trúng và gục. |
| **Bàn Căn Mộc Ảnh** · `moc_anh_ben_re` · tinh anh, trung kỳ · 04 | Vành rễ ngang vai phồng như nơm úp, hai nút mục tiêu kéo dây trên đất về chốt van. Rễ nâu `#604B38`, lá `#456A40`, mắt và vạch nút `#D7BA71`. | Kế thừa vòng răng cưa. Sau khi người chơi né, đánh nút rễ bằng đòn chính của đường tu hoặc bằng Tinh Xuyên khi chơi Pháp Tu. Nếu có Lang Sương gần đó thì cú vồ cắt dây cũng tính. Nút có hình thoi, nứt khi trúng rồi tách khi vỡ. Ưu tiên bộ nút rễ nguyên/nứt/gãy và khung dang rễ riêng. |
| **Hàm Tỏa Sương Lang** · `suong_lang_ngoam_khoa` · boss, hậu kỳ · 06 | Thân thấp lớn hơn Lang Sương, một vai gồ vì vòng khóa đồng mắc lệch. Chân trước bên vòng khóa kéo lê, một tai gập. Sương tối `#4E5C78`, băng `#CBD7E5`, đồng cũ `#AA724E`, sáng khóa `#E0AA69`. | Pha đầu cào vệt rồi lao. Pha cửa xả rúc vai kéo vòng khóa, cửa dội gợn chéo. Giảm áp làm vai khuỵu và mở nhịp đánh trả. Ưu tiên rình 2, đi lệch 4, cào báo 2, lao 2, hồi 2, rung khóa chuyển pha 3, khuỵu 2, trúng và gục. Xem trình tự bên dưới. |

Lang Sương và Mộc Ảnh dùng sprite demo làm dáng gốc. Để triển khai dấu báo, ưu tiên hình khối thân và viền đất trước các lớp sương, bụi, mảnh lá. Giữ vòng răng cưa lớn trong một lớp riêng để tinh anh tái dùng cùng ngôn ngữ với quái thường.

## Ba chiêu dùng lại từ demo

### Bản demo đã kiểm chứng

| Phím, mã và vai trò | Tầm và vùng hiện có | Linh lực và hồi | Kết quả hiện có |
| --- | --- | --- | --- |
| **1 · Lạc Diệp** · `strike` · kiếm cận | Tầm 112, một quái | 0 · 680 ms | 34 sát thương gốc. |
| **2 · Tinh Xuyên** · `pulse` · xung tầm xa lan vùng | Tầm chọn 300. Bán kính 84 quanh quái được chọn, tính cả quái khác trong vùng. | 20 · 4.600 ms | 63 sát thương gốc cho mỗi quái trúng. |
| **3 · Dưỡng Tức** · `heal` · tự hồi HP | Bản thân. Đầy máu thì thoát, không trừ linh lực. | 25 · 7.600 ms | Hồi tối đa 54 HP, giới hạn ở HP tối đa. |

Sát thương demo bằng sát thương gốc cộng 6 mỗi tầng sau tầng 1. Linh lực tối đa 100 và hồi 11 mỗi giây. Máy chủ hiện chốt quái và áp HP ngay khi nhận thao tác hợp lệ. Nếu mã mục tiêu không tồn tại, máy chủ chọn quái gần nhất trong tầm. Đòn công bị chặn ở vòng nghỉ. Khung tung chiêu 384 ms đang dùng chung cho hai đòn công. Đường bay và độ trễ số sát thương của Tinh Xuyên hiện là kết xuất. Đối chiếu [luật máy chủ](world.mjs), [phím bấm](public/game.js), [chuyển động](public/motion.mjs) và [hiệu ứng](public/render.mjs).

### Nhịp thử 4B

Giữ tầm, bán kính, phí, hồi chiêu và trị số gốc ở bảng demo cho các chiêu dùng lại trong lượt cân đầu. Lạc Diệp là đòn chính của Kiếm Tu, Tinh Xuyên là chiêu đặc trưng của Pháp Tu và Dưỡng Tức là hồi phục chung. Chơi thử boss ở tầng 7–8 với bộ nhập môn của từng đường. Thử Mạch dùng bộ cơ bản dù người chơi chọn chế kiếm, dùng hết thuốc hoặc chưa chế trang bị nâng cấp.

| Chiêu | Hoạt ảnh và nhịp áp dụng thử | Chốt mục tiêu và vùng trúng | Dấu hiệu giảm hiệu ứng |
| --- | --- | --- | --- |
| **Lạc Diệp** | 0–130 ms hạ trụ và kéo lưỡi ra sau. +130 ms chém. Khung phát lực 65 ms rồi thu kiếm tới +325 ms. | Chốt mã thực thể khi nhận chiêu. Đến nhịp chém, mục tiêu còn sống, cùng lượt và cách người tung không quá 112 thì nhận sát thương. Chém được nút rễ đang chọn trong ải. | Một vệt chém ngắn và điểm chạm trắng khi trúng. Bỏ đốm sáng phụ. |
| **Tinh Xuyên** | 0–130 ms hướng mũi kiếm. +130 ms phóng xung. +325 ms xung chạm tâm và nổ. Nhân vật thu tay từ +130 đến +260 ms. | Chốt tâm thế giới dưới chân mục tiêu lúc nhận trong tầm 300. Đến lúc nổ, máy chủ xét tâm từng mục tiêu hợp lệ trong 84. Tâm đứng yên nếu quái di chuyển hoặc gục. | Vòng mảnh cố định bán kính thật, một đường chỉ hướng và nháy viền khi nổ. Bỏ rung và hạt. |
| **Dưỡng Tức** | 0–130 ms úp tay lên ống đồng. +130 ms hồi HP. Hạ tay đến +325 ms. | Chốt chính người tung. Hồi tối đa 54 vào HP còn thiếu tại nhịp giải quyết. Có thể dùng khi di chuyển và khi đứng trong tâm bia, không cần chọn mục tiêu. | Vòng đơn dưới chân, dấu cộng và số HP thực hồi. Bỏ vòng dâng, tia và hạt. |

**Luật gửi và xử lý.** Phím 1/2/3 và ba nút đi cùng một đường nhận lệnh. Chiêu công kích cần mục tiêu chọn quái gần nhất trong tầm chỉ khi người chơi chưa chọn mục tiêu. Với chiêu khóa hướng hoặc vùng đất, máy chủ kiểm tra hướng hoặc vùng đã gửi. Mục tiêu được chọn nhưng hết hạn, khác lượt hoặc ngoài tầm phải báo lý do để người chơi đổi mục tiêu. Nút rễ cần được chọn trực tiếp. Máy chủ kiểm tra sống, lượt hoạt động, cấm công trong vòng nghỉ, tầm, linh lực và hồi trước khi nhận. Phí và hồi chiêu tính từ tick nhận hợp lệ. Trong thời gian chuẩn bị một chiêu, lệnh tung chiêu mới báo đang chuẩn bị. Di chuyển vẫn hoạt động. Dưỡng Tức đầy HP bị từ chối trước khi trừ phí. Khi đang giữ tay van, người chơi buông tay trước khi tung đòn công. Chốt tạm cho phép rời van để chiến đấu hoặc chạy tiếp theo luật nhiệm vụ.

**Luật kết quả.** Máy chủ phát mã lần tung, chủ thể, pha, vùng khóa và tick áp dụng. Khi đến tick, máy chủ xét trúng rồi phát kết quả cùng HP. Chiêu được chấp nhận mà sau đó hụt hoặc bị hủy vẫn đã dùng phí và hồi. Hủy hiệu ứng chưa áp dụng khi người tung gục, rời lượt hoặc quay vào vòng nghỉ trong lúc đòn công còn chờ. Chỉ cộng đóng góp hồi khi máy chủ xác nhận HP thực tăng trong pha nhiệm vụ hợp lệ. Tinh Xuyên chỉ xét địch và mục tiêu phá được thuộc lượt. Hai máy khách dùng cùng tick và mã sự kiện để vẽ dấu, bỏ pha trang trí đã qua nếu bản tin đến muộn. HP luôn lấy từ máy chủ.

## Thử chiêu dọc nhiệm vụ

1. **01–02 · Vòng nghỉ và lối bờ sương.** Khi đo bia, người giữ mạch áp ống và nhận ba nhịp. Cuối nhiệm vụ 01, chọn đường tu và có thể thử phím **1/2** ở bãi tập. Lang Sương ở lối ngắn hạ thân và khóa hướng lao. Né ngang rồi dùng đòn chính ở nhịp hồi. Kiếm Tu áp sườn, Pháp Tu đặt xung ở điểm nó dừng, Thể Tu có thể dựng chắn trước nhịp phản công. Phù Tu tập ngắt đòn chuẩn bị, Trận Tu nối một đoạn neo ở bãi trống và Ngự Thú tập gửi lệnh rồi gọi thú về. Khi mất HP, nút **3** hiện gợi ý hồi. Nhánh lau dạy đọc vùng phát hiện và hộ tống, có cùng thưởng.
2. **03–04 · Bãi thuốc và chốt rễ.** Thợ Nêm làm mẫu gài chốt, Bà Liên đưa bó lá. Sau khi né vòng răng cưa, chọn nút nứt rồi dùng đòn chính để phá. Pháp Tu có thể đặt Tinh Xuyên lên nút từ ngoài vùng. Cả hai cách đều mở lối. Mốc 04 cũng chừa cách dẫn cú vồ của Lang Sương như hồ sơ nhiệm vụ.
3. **05 · Van dưới.** Solo dọn lối bằng bộ chiêu đang dùng nếu cần, gài chốt rồi chạy qua. Duo chia người giữ van và người chặn quái. Thể Tu có thể dùng Trụ Mạch, Phù Tu ngắt cú vồ đang chuẩn bị, Trận Tu làm chậm quái đi vào mương và Ngự Thú chặn bằng Bôn Tập Lệnh. Đổi vai ở nhịp tiếp. **3** hồi bản thân sau khi thoát vùng nước.
4. **Thử Mạch.** Gợn chéo dùng lại bài học ở cửa xả. Qua hai đợt rồi trở về giữ tâm đủ thời gian. **3** là cách hồi tự có trong tâm bia nếu cần. Hộ Mạch Đan là lựa chọn thêm. Xử lý hoàn thành theo [hồ sơ nhiệm vụ](NHIEM-VU-COC-LAM-VU.md#ải-thử-mạch--clv_trial_foundation).

### Lượt mẫu · Hàm Tỏa Sương Lang

- **Pha lao.** Lúc 0 ms vòng khóa khựng và boss cào vệt dài. +390 ms đầu dải đóng dấu vạch ngang, hướng khóa. +1.040 ms lao dọc dải thử rộng 104, dài 300 tới +1.300 ms. Máy chủ xét đường quét từng tick, tối đa một lần trúng mỗi nhân vật trong cú lao. +1.300–2.470 ms chống chân hồi đòn. Người chơi bước ngang khỏi dải rồi phản công ở sườn hoặc giữ khoảng cách. Pháp Tu có thể đặt Tinh Xuyên vào điểm boss đã dừng. Khi thử tắt hiệu ứng, viền đôi và vạch chốt vẫn hiện.
- **Pha cửa xả.** Boss rúc vai, vòng khóa rung ba nhịp. Hai cửa rung, gợn chéo chỉ rõ bờ sẽ ngập và được giữ lại tới lúc nước đến. Cửa sổ báo thử 1.300 ms. Bờ an toàn có lối nối tới van. Solo đến đó gài chốt, qua khoảng hở rồi đánh khi boss khuỵu. Duo một người kéo hướng lao ra xa, một người mở van rồi cùng đánh trả bằng chiêu công kích của mình. Khi người mở van làm đúng nhịp, máy chủ phát sự kiện giảm áp cùng tư thế khuỵu và cửa sổ thử 1.560 ms. Nếu hụt nhịp có thể làm lại ở đợt kế.
- **Kết trận.** **3** hữu ích để người dẫn đòn tự hồi khi lui về bờ khô. Người mở van hoặc dẫn đòn hụt theo mục tiêu có thể được tính đóng góp dù đánh ít. Sau khi hạ đầu đàn, thẻ và ấn theo kết quả nhiệm vụ. Cơ chế và mốc mở giữ nguyên theo hồ sơ nhiệm vụ.

### Lựa chọn sau 4B

**Dưỡng Tức · Hồi Lưu** có thể là nhánh công pháp sau Trúc Cơ. Khi có đồng đội bị thương trong vòng gần, chia sức hồi gốc thành 36 cho bản thân và 18 cho một đồng đội hợp lệ. Khi đi một mình giữ cách hồi gốc. Nhánh này chờ cân bằng cùng hệ công pháp. Mỗi bộ chiêu nhập môn đủ cho toàn bộ hồi I.

## Gói sprite và VFX đầu tiên

| Ưu tiên | Gói bàn giao | Khung và lớp cần có |
| --- | --- | --- |
| **1 · Người chơi và tín hiệu nền** | Vãn Triều và bộ đạo cụ của sáu đường tu | Dáng đứng/đi đang dùng, đo bia 3 khung. Thêm dáng chém tiến, nâng ống dẫn mạch, trụ hộ oản, kết phù, cắm neo và ra lệnh cho thú. Tách riêng vệt chém, vòng nổ, dấu lớp chắn, ấn phù, đường neo và vòng hồi. Chồn cần dáng đứng, đi, vồ và trở lui. Dùng chung neo chân giữa các bộ. |
| **2 · Nghề và tương tác** | Mộc Tầm, Thợ Nêm, Bà Liên, chốt gỗ và bia | Khung nghề theo hồ sơ từng người. Dây đo và bó thuốc riêng lớp khi trao. Cọc núp, ký hiệu giữ van, chốt đã gài, bờ khô nhìn rõ. |
| **3 · Quái thường và tinh anh** | Hai quái đang có và Bện Rễ | Thử lần lượt động tác hạ vai, vòng răng cưa và nút rễ nguyên/nứt/gãy. Thêm khung trúng và gục sau khi dấu chính đã khớp vùng. |
| **4 · Boss và nước xả** | Hàm Tỏa Sương Lang và sân cửa xả | Dải vồ đôi, vạch chốt, gợn chéo phía nước, cửa rung, dấu giảm áp. Tách dấu đất khỏi hoạt ảnh thân boss và trang trí nước. Dùng lại gợn chéo cho Thử Mạch. |

Xuất PNG alpha và bảng atlas ghi hàng, cột, trạng thái, hướng, thời lượng từng khung, neo chân và điểm phát hiệu ứng. Ô thử cho bộ mới gồm 128 × 128 với neo (64, 112) cho người, 160 × 128 với neo (80, 112) cho quái nhỏ, 224 × 160 với neo (112, 140) cho boss. Dáng lớn phải chừa lề cho đạo cụ và đòn vươn. Đây là kích thước ô nguồn. Khi vẽ vào map, lấy dáng Vãn Triều demo cao 87 đơn vị, Lang Sương 53 và Mộc Ảnh 66 để so tỷ lệ. NPC thêm dáng trước và sau, ưu tiên đúng hai bên ở khung có đạo cụ lệch người.

Giữ atlas demo hiện có khi ráp các gói mới. Bộ cắt hiện đọc lưới bốn cột và neo theo tâm ô ở chiều ngang, đáy vùng alpha ở chiều dọc. Bộ mới dùng bảng neo để khung khuỵu hoặc nhô đạo cụ không kéo chân. Giữ vùng trúng và lớp viền dưới chân theo tọa độ mặt đất, độc lập với phần ngọn lá, lưỡi kiếm và hạt sáng. Tắt lớp trang trí khi giảm hiệu ứng. Kiểm tra hình báo khi đặt trên cả nền bờ đá sáng và mặt nước tối.

## Ca nghiệm thu để chuyển cho gameplay

1. **Tuyến tân thủ.** Thử đủ sáu đường tu trên nhân vật mới. Sau nhiệm vụ 01 thử rồi chọn bộ chiêu. Chọn lối lau ở nhiệm vụ 02, chỉ chế kiếm ở 03 và giữ bộ nhập môn. Với mỗi bộ, dùng đòn chính phá nút, vượt boss và dùng Dưỡng Tức tại tâm bia. Sáu mốc vẫn thưởng tổng 1.240 tu vi và lên Trúc Cơ sau ải.
2. **Đúng vùng.** Bấm Lạc Diệp sát rìa 112, rồi thử để quái rời tầm giữa lúc chuẩn bị. Tinh Xuyên chốt tâm và đánh mục tiêu còn trong 84 ở nhịp nổ, dù mục tiêu đầu đã chạy. Dưỡng Tức đầy HP giữ nguyên linh lực và hồi chiêu. Thử ra khỏi vòng nghỉ, đổi lượt và quái hồi sinh với ID mới giữa hai nhịp để xác nhận đòn cũ không theo quái mới.
3. **Dấu và khớp mạng.** Hai máy khách vào chung lượt tinh anh rồi vào chung lượt boss, một máy bật giảm hiệu ứng. Đều thấy nút rễ ở lượt đầu, rồi thấy viền chốt cú lao, đường khô và cùng cửa sổ giảm áp ở lượt boss. Người ở ngoài viền không trúng. Người trúng xem cùng kết quả HP từ máy chủ dù một máy nhận snapshot muộn. Gửi lại một thao tác chỉ có một lần tính kết quả.
4. **Solo và duo.** Một người đủ thời gian từ chốt đến điểm đánh. Hai người cùng đường tu vẫn chia được việc dẫn đòn và mở van. Kiểm tra Trụ Mạch, ấn ngắt đòn và đường neo chỉ ghi hỗ trợ khi tác động thực sự. Thử thú bị đánh lui giữa lượt rồi trở lại. Đổi đường ở vòng nghỉ phải giữ tiến độ, đồ và hồi chiêu. Kiểm tra mở lại cửa sổ kế nếu hụt, rớt mạng trước nhịp, rớt mạng sau khi đã góp và nhận thưởng chính tuyến đúng một lần. Xem [quy trình kiểm thử hai tab](KIEM-THU.md).
