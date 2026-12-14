# Hồ sơ nhiệm vụ Cốc Lam Vụ

**Hồi I · Dòng suối chảy ngược.** Nội dung bàn giao cho mốc 4B, từ vòng nghỉ đến Trúc Cơ sơ kỳ. Bản chơi thử triển khai sáu nhiệm vụ chính, hai nhiệm vụ phụ, các NPC và ải Thử Mạch. Hồ sơ này giữ các nhịp mở rộng cho lần tinh chỉnh tiếp theo. Mức tu vi chính tuyến theo [thiết kế hệ thống](HE-THONG-TU-LUYEN.md#vòng-chơi-đầu-tiên-ở-cốc-lam-vụ). Bối cảnh và hành vi quái theo [cốt truyện](COT-TRUYEN.md#hồi-i-đưa-vào-bản-game-hiện-tại) và [thiết kế nhân vật](THIET-KE-NHAN-VAT.md).

## Nhịp chơi và phần thưởng chính

| Mã | Nhiệm vụ | Tu vi thưởng | Tổng chỉ từ chính tuyến | Tầng sau nhiệm vụ |
| --- | --- | ---: | ---: | ---: |
| `clv_main_01` | Ba tiếng từ khe đá | 100 | 100 | 2 |
| `clv_main_02` | Trấn cốc · Vết nanh dưới bờ | 150 | 250 | 3 |
| `clv_main_03` | Dược mầm mùa ngược | 220 | 470 | 5 |
| `clv_main_04` | Gõ nhịp qua cống | 210 | 680 | 6 |
| `clv_main_05` | Giữ cửa cứu bãi thuốc | 270 | 950 | 7 |
| `clv_main_06` | Vòng khóa ở cửa xả | 290 | 1.240 | 9 |

Vòng nghỉ, bia đá và bờ cạn thuộc nửa trên bản đồ. Bãi thuốc nằm dưới hai van phụ, gần khe quặng. Cửa xả ở cuối dòng. Đánh dấu các điểm theo thứ tự xuất hiện trong nhật ký. Mỗi mốc hoàn thành có phản hồi tại chỗ như tiếng gõ trả lời, thợ trở về, nước vào luống hoặc đèn sáng trên bờ. Số nhịp, thời lượng và phí chế tạo bên dưới là giá trị thử để dùng cho lượt chơi đầu.

## Nhiệm vụ chính

### 1. Ba tiếng từ khe đá

**Mở nhận** khi nhân vật giữ mạch lần đầu tới vòng nghỉ. **NPC** Mộc Tầm đứng bên cọc phao. **Địa điểm** vòng nghỉ và bia đá bên khe.

**Nhật ký**

1. Nói chuyện với Mộc Tầm ở vòng nghỉ.
2. Đến bia đá bên khe và chọn **Đo dòng nước**.
3. Trở về báo cho Mộc Tầm.

**Thoại mở · Mộc Tầm** “Ba tiếng. Thợ cống gõ vậy để báo dưới đó còn người. Anh áp ống đồng vào bia xem tiếng vọng đổi hướng ở đâu.”

**Tín hiệu ở bia** Một vệt gợn chạy ngược lên đá. Ống đồng trên tay bật lại ba tiếng.

**Thoại trả · Mộc Tầm** “Tiếng vọng chạy về bờ sương. Bác Nêm ra thay chốt từ chiều. Mình qua đó tìm bác.”

**Hoàn thành** sau khi đo bia và báo lại. **Thưởng** 100 tu vi, lưu đường đi tới bờ sương trên bản đồ. Mở chỗ thử sáu đường tu. Người chơi chọn đường tại đây để nhận Trấn cốc · Vết nanh dưới bờ. Có thể chọn ngay hoặc thử bộ chiêu trước. [Các bộ chiêu nhập môn](NHAN-VAT-VA-KY-NANG-COC-LAM-VU.md#đường-tu-cốc-lam-vụ) được cấp đồ nghề miễn phí. Chỉ dấu đo lưu ngay khi tương tác hoàn tất. Vào lại sau khi đã đo thì nhật ký hiện bước báo cho Mộc Tầm.

### 2. Trấn cốc · Vết nanh dưới bờ

**Mở nhận** sau nhiệm vụ 1. **NPC** Mộc Tầm giao đường đi, Thợ Nêm mắc kẹt sau ổ Lang Sương. **Địa điểm** bờ sương và vòng nghỉ.

**Nhật ký**

1. Lần theo vết búa đến chỗ Thợ Nêm.
2. Dẫn bác Nêm qua bờ lau hoặc dọn lối có Lang Sương rồi ra hiệu cho bác đi theo.
3. Đưa bác Nêm chạm cọc phao ở vòng nghỉ.

**Thoại mở · Thợ Nêm** “Cái búa mắc dưới chân cầu. Để đấy. Qua bờ lau thì đi chậm, men theo cọc trắng. Muốn đi đường này thì chờ con sói lao hụt hẵng gọi ta.”

**Nhịp chơi** Lối lau có hai cọc trắng dẫn qua ngoài vùng phát hiện. Lối ngắn có một Lang Sương cảnh giới sơ kỳ, báo cú vồ bằng hai vệt thẳng. Quái chỉ chặn lối ngắn. Khi bị phát hiện trên lối lau, bác Nêm đợi sau cọc gần nhất và người chơi có thể đổi lối. Quái bị kéo xa quay về bãi khi chạm ranh vòng nghỉ.

**Thoại kết · Thợ Nêm** “Đến nơi rồi. Đường vào bãi thuốc còn tắc. Qua chỗ bà Liên trước, tôi thu dọn bàn rèn.”

**Hoàn thành** khi Thợ Nêm về vòng nghỉ. Hai lối nhận cùng 150 tu vi. Mở bãi thuốc, khe quặng và nhiệm vụ Dược mầm mùa ngược. Khi người chơi gục hoặc mất lượt, bác Nêm đợi tại chỗ tìm thấy hoặc cọc trú gần nhất đã lưu. Người đã hộ tống xong tiếp tục từ vòng nghỉ.

### 3. Dược mầm mùa ngược

**Mở nhận** sau khi đưa Thợ Nêm về vòng nghỉ. **NPC** Bà Liên nhận ở đầu luống, Thợ Nêm hướng dẫn bên bàn rèn. **Địa điểm** bãi thuốc, khe quặng và hai bàn chế tác ở vòng nghỉ.

**Nhật ký**

1. Hái **2 Lam Diệp Thảo** ở luống cao.
2. Đào **2 Thanh Thiết** tại vỉa đá có vạch sơn.
3. Nhận hai công thức ở bàn chế tác. Hoàn thành một lần **luyện Hộ Mạch Đan** hoặc **rèn Phân Lưu Đoản Kiếm**.

**Thoại mở · Bà Liên** “Lấy hai lá ở luống cao. Lá phía dưới ngậm nước đục rồi. Bác Nêm cần thêm quặng để làm đồ xuống van.”

**Thoại ở bàn rèn · Thợ Nêm** “Nanh này tôi nhặt ngay ở cầu, cứ dùng. Chọn rèn kiếm hoặc luyện đan trước. Cả hai bàn đều mở cho anh rồi.”

| Công thức | Nguyên liệu | Phí thử |
| --- | --- | ---: |
| Hộ Mạch Đan ×1 | 2 Lam Diệp Thảo | 8 linh thạch |
| Phân Lưu Đoản Kiếm ×1 | 2 Thanh Thiết và 1 Lang Nha | 12 linh thạch |

Hai điểm mẫu cấp đủ dược và quặng, theo từng người. Bàn rèn cấp 1 Lang Nha và 20 linh thạch tiền công ứng trước một lần. Vật tư hướng dẫn nằm trong túi nhiệm vụ cho tới khi chế, tránh bán hoặc dùng nhầm. Sau khi hoàn thành lần chế đầu, có thể quay về dùng phần còn lại cho công thức kia, hoặc trả vật tư về túi thường nếu bỏ qua.

**Hoàn thành** khi máy chủ xác nhận một trong hai công thức thành công và nhận một thành phẩm. **Thưởng** 220 tu vi, quyền chế cả hai công thức, mở Gõ nhịp qua cống và nhiệm vụ phụ Thuốc qua bờ cạn. Hái, nhận gói và chế thành công lưu theo từng bước. Nếu ngắt mạng đúng lúc chế, nhật ký đọc lại kết quả và thành phẩm đã nhận, người chơi không phải trả phí lần nữa.

### 4. Gõ nhịp qua cống

**Mở nhận** sau nhiệm vụ 3. **NPC** Mộc Tầm đợi ở thềm cống. **Địa điểm** bờ đá, cửa van phụ trên.

**Nhật ký**

1. Kiểm tra hai dấu gõ ở thềm cống cùng Mộc Tầm.
2. Phá một nút rễ của **Bàn Căn Mộc Ảnh** đang giữ chốt van.
3. Gạt van phụ trên theo hướng gợn mà Mộc Tầm chỉ.

**Thoại mở · Mộc Tầm** “Gợn chéo chạy qua bậc nào thì rút khỏi bậc đó. Thấy dây rễ đập xuống chưa? Chém một nút là tới được chốt.”

**Nhịp chơi** Tinh anh tạo vòng rễ răng cưa dưới chân. Chờ vòng hiện rồi đổi chỗ để có nhịp phá một nút. Người chơi cũng có thể dẫn cú vồ của Lang Sương qua nút nếu nó ở bãi gần đó. Mở van dùng dấu mũi tên và gợn chéo, cùng kiểu báo với nhiệm vụ kế tiếp.

**Hoàn thành** khi van phụ trên được mở. **Thưởng** 210 tu vi và mở Giữ cửa cứu bãi thuốc. Khi lượt chốt thất bại, nút rễ xuất hiện lại cùng tinh anh ở trạng thái đầu. Nhật ký giữ các dấu gõ đã kiểm tra để người chơi trở lại thẳng thềm cống.

### 5. Giữ cửa cứu bãi thuốc

**Mở nhận** sau van phụ trên. **NPC** Mộc Tầm giao lượt tại van dưới, Bà Liên đợi ở bãi thuốc. **Địa điểm** van phụ dưới và miệng mương luống.

**Nhật ký**

1. Gặp Mộc Tầm tại van dưới và chọn **Dẫn nước về bãi thuốc**.
2. Trong hai nhịp, gài hoặc giữ van rồi thông miệng mương khi có vùng bờ khô.
3. Báo bà Liên khi nước chảy vào luống.

**Thoại mở · Mộc Tầm** “Khi gợn chạy sang bờ trái, bên phải còn khô. Gài nêm rồi chạy qua thông mương. Đi hai người thì một người giữ tay van.”

**Solo** Có chốt tạm giữ van trong 8 giây thử nghiệm. Đường chạy từ chốt tới mương cần đi được trong khoảng 5 giây ở tốc độ thường. Người chơi có thể dọn quái ở đoạn chạy trước khi gài chốt. Thông mương kịp thì tính một nhịp, trễ thì van trở về và cho gài lại ngay.

**Duo** Một người giữ van, người kia thông mương hoặc chặn quái đang lao về chỗ người giữ. Đổi vai giữa hai nhịp. Nếu một người ngắt kết nối, người còn lại có thể dùng chốt tạm từ nhịp kế tiếp. Cả hai hình thức dùng cùng hai nhịp và cùng điểm thưởng theo người.

**Thoại kết · Bà Liên** “Nước tới chân luống rồi. Con đầu đàn vừa vọt xuống cửa xả. Cái vòng đồng bên vai nó kéo cạ vào cả bờ đá.”

**Hoàn thành** khi đủ hai nhịp và báo bà Liên. **Thưởng** 270 tu vi và mở Vòng khóa ở cửa xả. Mỗi nhịp xác nhận được giữ trong lượt. Nếu lượt hết hiệu lực trước khi đủ hai nhịp, có thể mở lượt mới ngay. Khi đã dẫn nước thành công, người quay lại chỉ cần báo bà Liên.

### 6. Vòng khóa ở cửa xả

**Mở nhận** sau khi cứu bãi thuốc. **NPC** Thợ Nêm và Mộc Tầm ở lối cửa xả. **Địa điểm** sân cửa xả có hai bờ và một van giảm áp. Khởi động lượt riêng ngay tại lối vào, trong đó mỗi người thấy cùng vùng báo đòn.

**Nhật ký**

1. Vào cửa xả và dụ **Hàm Tỏa Sương Lang** lao hụt.
2. Khi hai cửa rung, chạy sang bờ khô và dùng van giảm áp.
3. Hạ sói đầu đàn, nhặt thẻ đồng và nghe Mộc Tầm đọc dấu khắc.

**Thoại mở · Thợ Nêm** “Đứng lệch vệt cào. Nó lao qua rồi mới có khoảng đánh. Khi cửa rung, tìm bờ khô và mở van, vòng đồng sẽ kéo nó khựng lại.”

**Pha đầu** Boss cào thành vệt dài, chốt hướng rồi lao. Né ngang để nó lao hụt, dùng thời gian hồi để đánh sườn.

**Pha cửa xả** Hai cửa rung và gợn chéo lan qua một bờ. Chuyển sang bờ khô rồi mở van để tạo nhịp đánh trả. Solo dùng chốt giữ tạm và được thao tác lại ở vòng báo tiếp theo. Duo có thể chia người dụ đòn với người mở van rồi đổi vai. Nếu còn một người sau khi đồng đội rớt mạng, chốt tạm sẵn dùng từ nhịp tiếp theo.

**Thoại kết · Mộc Tầm** “Trên thẻ ghi số dân là không. Em đứng trên đê đếm được mười hai ngọn đèn. Còn dấu này chỉ về Trạm Tinh Môn.”

**Hoàn thành** khi ghi kết quả hạ boss theo từng người đủ điều kiện và đọc thẻ. Nếu đã hạ boss đủ điều kiện, tương tác đọc thẻ tiếp tục ở lối vào dù lượt cũ đã đóng. **Thưởng** 290 tu vi, thẻ đồng ghi tọa độ Trạm Tinh Môn và Ấn Thử Mạch. Mở ải Thử Mạch khi nhân vật đạt Luyện Khí viên mãn. Khi cả đội gục hoặc lượt hết hiệu lực trước lúc hạ boss, có thể vào lại từ đầu.

## Nhiệm vụ phụ

### Đèn dẫn bờ · `clv_side_lanterns`

**Mở nhận** sau khi cứu Thợ Nêm. **NPC** Mộc Tầm ở cọc phao. **Địa điểm** bờ cạn, bậu đá và cầu gỗ.

**Nhật ký** Nhận ba đèn → treo lại tại ba cọc có vạch sáng → về cọc phao xác nhận đường đã sáng. **Thoại · Mộc Tầm** “Qua sương cứ thấy đèn này thì biết chân còn ở bờ khô. Treo cao hơn vạch nước một gang.”

**Hoàn thành** khi đủ ba đèn và báo Mộc Tầm. **Thưởng** mẫu đèn đeo hông và 40 tu vi trong giới hạn cảnh giới hiện tại. Các cọc đã sáng lưu theo người. Đèn đang cầm được cấp lại nếu vào lại mà còn cọc chưa sáng. Mở đường dẫn bằng ánh đèn cho người đã làm nhiệm vụ.

### Thuốc qua bờ cạn · `clv_side_medicine`

**Mở nhận** sau lần chế thử. **NPC** Bà Liên giao bó thuốc, Thợ Nêm nhận ở vòng nghỉ. **Địa điểm** lối ven bờ hoặc cầu gỗ.

**Nhật ký** Nhận bó thuốc → giao qua bờ cạn bằng vùng khô giữa hai nhịp nước hoặc vòng đường cầu gỗ → giao Thợ Nêm. **Thoại · Bà Liên** “Đưa bó này cho bác Nêm thay băng. Qua cầu thì lâu thêm một đoạn. Nếu đi dưới bờ, nhớ nhấc bó thuốc khỏi nước.”

**Hoàn thành** khi Thợ Nêm nhận bó còn nguyên. **Thưởng** 2 Lam Diệp Thảo và 1 điểm ghi nhận đóng góp Giữ Mạch. Mở lời thoại cảm ơn ở vòng nghỉ. Nếu bó bị ướt, rơi hoặc lượt vận chuyển bị mất, bà Liên đổi bó và cho chọn lại đường. Bó thuốc nhiệm vụ dùng riêng cho việc giao.

## Ải Thử Mạch · `clv_trial_foundation`

**Điều kiện mở** Có Ấn Thử Mạch từ nhiệm vụ 6 và đạt Luyện Khí viên mãn. **NPC** Mộc Tầm chỉ vị trí bia đá thuở đầu. **Lượt cá nhân** mở tại bia vào bất kỳ lúc nào sau khi hội đủ điều kiện.

**Nhật ký**

1. Đặt Ấn Thử Mạch lên bia.
2. Qua hai đợt nước ngược bằng cách đổi sang bờ khô khi hình gợn hiện.
3. Trở lại tâm bia và giữ tới khi thanh ổn mạch đầy.

**Thoại · Mộc Tầm** “Nhịp ở bia giống lúc mình cứu luống thuốc. Nước qua thì tránh, nước xuống thì về giữ tâm. Anh thấy vạch sáng đủ vòng là mạch đã yên.”

**Luật thử** Đợt đầu và đợt hai dùng lại gợn ở van. Mỗi nhịp có đường khô tới điểm tập kết. Ở đoạn giữ tâm, thanh tiến độ chỉ tăng khi đứng tại bia và dừng khi người chơi rời vòng. Trong bộ cân thử, cần đủ 12 giây giữ tâm cộng dồn. Có thể hồi bằng Dưỡng Tức hoặc dùng Hộ Mạch Đan nếu đã chế. Người chỉ rèn kiếm vẫn có đường hoàn thành bằng cách đọc báo hiệu và dùng chiêu sẵn có.

**Hoàn thành** khi qua đủ hai đợt và ổn định tâm bia. Máy chủ chuyển sang Trúc Cơ sơ kỳ một lần và mở công pháp cùng đường tới Trạm Tinh Môn khi vùng ra mắt. Khi thất bại hoặc hết lượt, nhân vật quay lại điểm chuẩn bị với tu vi, ấn và trang bị nguyên vẹn. Có thể thử lại ngay. Nếu vào lại và lượt vẫn còn, khôi phục đợt đang chạy cùng tiến độ đã xác nhận.

## Tiến độ khi chơi chung

- **Lượt nhiệm vụ.** Người mở và bạn cùng nhóm đang ở đúng bước được ghi đủ điều kiện từ khi bắt đầu. Bạn đã qua bước có thể vào hỗ trợ. Người chưa tới bước có thể hỗ trợ với vai trò khách và tự mở lượt của mình sau khi đã tới bước đó.
- **Đóng góp theo người.** Ở van, ghi nhận giữ van, thông mương, đánh trúng hoặc hỗ trợ có hiệu quả trong pha bảo vệ van. Hỗ trợ có thể là hồi HP, hấp thụ sát thương, ngắt đòn đang chuẩn bị hoặc làm chậm quái đang tiến về người giữ van. Ở boss, ghi nhận sát thương, hồi phục có hiệu lực, dụ cú lao hụt theo mục tiêu hoặc mở van giảm áp. Đứng trong lượt giúp theo dõi sự kiện, tiến độ yêu cầu ít nhất một đóng góp hợp lệ trước khi thành công. Nhật ký hiện dấu đã góp và người chơi vẫn cần kết đoạn thoại nếu nhiệm vụ có đoạn trả.
- **Khôi phục lượt.** Người quay lại đúng lượt đang chạy giữ phần đóng góp và các bước đã xác nhận. Nếu sự kiện đã thành công trong lúc mất mạng, người đủ điều kiện trước khi rớt mạng nhận lại cùng kết quả lúc đăng nhập. Khi lần thử thất bại hoặc đã hết hiệu lực, cho mở lại từ cột mốc nhiệm vụ gần nhất.
- **Trao thưởng.** Máy chủ lưu kết quả nhận thưởng chính tuyến theo nhân vật và mã nhiệm vụ. Cập nhật vật phẩm, tu vi và tiến độ trong một giao dịch. Gửi lặp, vào lại hoặc hỗ trợ lượt khác đọc kết quả đã lưu. Tiền ứng chế tác, phần thưởng phụ và đột phá dùng cùng nguyên tắc.

## Ca nghiệm thu nội dung

1. Nhân vật mới làm đúng sáu nhiệm vụ và chọn lối lau ở Trấn cốc, chỉ chế kiếm ở nhiệm vụ 3. Đạt đúng 1.240 tu vi và có ấn để thử lên Trúc Cơ, kể cả khi loot ngẫu nhiên không rơi.
2. Cùng một nhiệm vụ van, A giữ van và B thông mương. Cả hai đang đúng bước và mỗi người nhận đúng 270 tu vi khi trả nhiệm vụ. Thử lại với B đã qua, B giữ nguyên phần thưởng đã nhận trước đó. Thử B chưa tới bước, nhiệm vụ của B đứng tại bước cũ.
3. Trong boss, A chỉ mở van và B gây sát thương. Có thể lặp ca này với bất kỳ cặp đường tu nào. Cả hai đủ điều kiện và có dấu đóng góp riêng. Ngắt mạng A sau khi ghi đóng góp, hạ boss với B rồi cho A đăng nhập. A đọc thẻ ở cửa xả và nhận đúng thưởng.
4. Ngắt mạng ngay sau khi chế đan hoặc nhận thưởng. Đồng bộ lại vẫn thấy đúng vật phẩm và cờ nhiệm vụ, phí và phần thưởng chỉ ghi một lần. Thử Mạch thất bại vẫn còn ấn, tu vi và trang bị. Vượt lại chỉ mở Trúc Cơ một lần.
