# Cân bằng và nghiệm thu võ học Phàm giới

## Đường cơ sở

**Đã quan sát trong mô phỏng máy chủ.** 36 trận ở Trúc Cơ tầng 1 với cùng bộ đồ 195 HP, 26 công kích và 3 phòng ngự. Sáu phái đều qua hai pha và hạ được Lam Giác và Vọng Tinh. Lam Giác thuộc Luyện Khí và chỉ có 540 HP, nên trận quá ngắn để đo đầy đủ thủ, tài nguyên hoặc khống chế. Vọng Tinh thuộc Trúc Cơ, có 810 HP và hộ giáp lúc tụ tia, thích hợp hơn để so nhịp phản công. Cách chạy và kết quả đối chứng (tệp cục bộ) · [Dữ liệu hai boss](../../../campaign-data.mjs#L143) · [Mẫu đòn và pha](../../../encounters.mjs#L162)

| Phái | Lam Giác / Vọng Tinh (giây, trung vị mô phỏng) | Nhận xét hiện tại |
| --- | ---: | --- |
| Kiếm Tu | 2,45 / 4,95 | Dẫn nhóm đơn mục tiêu cùng Thể, vùng phi kiếm chạm một con trong bài quái rải. |
| Pháp Tu | 4,55 / 6,05 | Chạm cả ba con rải ở cự ly kiểm tra, hồi 92 HP khi đủ máu thiếu. |
| Thể Tu | 2,45 / 4,85 | DPS áp sát lý thuyết 176,8, cao hơn Kiếm 174,1. Khiên 38 của chiêu 3 hấp thụ toàn bộ 31 sát thương sau phòng ngự ở đòn Dựng Kính. |
| Phù Tu | 3,40 / 5,80 | Xóa chậm bùn 1.250 ms bằng Thanh Tâm Phù. |
| Trận Tu | 4,55 / 6,05 | Chạm cả ba con rải, chiêu 3 tốn ròng 7 linh lực. |
| Ngự Thú | 3,00 / 5,30 | Chạm tối đa ba mục tiêu với chiêu 2. Khiên chiêu 3 hấp thụ 29/31 sát thương ở Dựng Kính. |

Phù và Trận đều giảm quãng đường Lam Giác đuổi từ 40 xuống 20 đơn vị trong 500 ms. Dấu báo Vũng Níu Chân giữ nguyên 1.120 ms. Các lượt solo mô phỏng né chính xác và linh lực thấp nhất vẫn 75–81, nên chỉ ra chênh lệch tầm đánh và tốc độ hạ trong điều kiện này. Chi phí đủ chiêu 2 và 3 khoảng 5,38–8,39 linh lực/giây, thấp hơn tốc độ hồi máy chủ 11/giây. Sát thương thực là thành phần duy nhất của ngưỡng thưởng hiện tại. Với Lam Giác, 4% của 540 được làm tròn lên 22. [Bước đuổi và đòn đang báo](../../../world.mjs#L472) · [Hồi linh lực](../../../world.mjs#L601) · [Ngưỡng thưởng](../../../world.mjs#L239)

## Số ô và ngân sách theo mốc

| Mốc | Học | Trang bị trong trận | Mục đích cân bằng |
| --- | --- | --- | --- |
| Luyện Khí | Bộ Nhập Môn chung | Bộ ô hiện hành và đánh thường | Tập nhịp đánh, né và hồi. Chốt trần sức mạnh tân thủ theo boss Lam Giác. |
| Trúc Cơ | Khóa một trong sáu phái. Ba chiêu cũ và một chiêu mới | **Ba ô thường** và đánh thường | Dùng 1 lựa chọn ngoài thanh để tạo đánh đổi ngay khi học phái. Trong số bốn chiêu, tối thiểu một bộ ba đủ đánh đơn, ứng phó và qua chính tuyến. |
| Kim Đan | Thêm hai đầu mục võ học, trong đó có một nội tại | **Bốn ô thường**, một nội tại và đánh thường | Nội tại thay quy tắc ra quyết định hoặc điều kiện phản đòn. Giá trị xuất hiện ở nhịp thực hiện điều kiện, tách khỏi một hệ số sát thương luôn bật. |
| Nguyên Anh | Thêm hai kỹ năng cây phái, mở Thần thông qua truyền thừa | Bốn ô thường, một nội tại, **một ô Thần thông** và đánh thường | Thần thông cạnh tranh cùng ô theo dạng khống chế, bộc phát hoặc bảo vệ. Các Thần thông dùng chung thời gian hồi và chỉ vào ô sau bài truyền thừa. |
| Hóa Thần đến Độ Kiếp | Hai kỹ năng mỗi cảnh giới. Cuối tuyến có 18 kỹ năng cây phái gồm nội tại, cộng Thần thông và Bí tịch ở hồ sơ riêng | Giữ cùng số ô | Mở phương án mới cho lối cũ. Giá trị phụ thuộc tình huống và chi phí cơ hội, thắng lợi đến từ chọn bộ phù hợp với boss. |

Giữ bộ đã chốt từ lúc vào đến khi trận kết thúc hoặc cả đội rời giao tranh. Đổi ô khi chuẩn bị hoặc ở vòng nghỉ. Cùng mã kỹ năng có cùng hồi chiêu bất kể ô, lần tái kết nối và Bí tịch đang dùng. Đổi bộ tắt vùng và triệu hồi của bộ trước. Đổi sang Thần thông khác giữ thời gian hồi chung. Mỗi nhân vật gán **một Bí tịch**, vào đúng một chiêu hoặc nội tại. Bí tịch đổi công dụng với giá trả hữu hình, thí dụ mở rộng vùng thì giảm sát thương mỗi địch, rút lấy đà thì tăng linh lực, giữ lối lâu thì không bám theo mục tiêu. Thời điểm chọn bộ, đổi trạng thái và loại hiệu ứng cần hiển thị trên HUD và được máy chủ kiểm tra.

## Vai trò từng phái

| Phái | Năng lực dẫn vai trò | Thứ phải đánh đổi | Chỉ số nên đo |
| --- | --- | --- | --- |
| **Kiếm Tu** | Đọc sơ hở, mở một nhịp phi kiếm rồi dồn đơn. Thần thông nâng giá trị của cửa sổ đã nhìn thấy hoặc đã dựng, giữ cảm giác chốt đòn. | Độ linh hoạt dọn quái rải và khả năng chịu đòn. Chọn sai lúc giáp đóng thì mất phần lợi thế. | Sát thương thực trong bốn giây sau cơ hội sơ hở, tỷ lệ kiếm ảnh hội tụ đúng điểm và tỷ lệ lỡ cửa sổ. |
| **Pháp Tu** | Giữ tầm rồi phủ nhóm địch đứng rải. Nhịp nạp dài dẫn tới đòn phủ có dấu tâm rõ. | Dồn một mục tiêu, khả năng xoay người khi bị ép gần và chi phí đòn phủ. | Tổng sát thương **thực** ba quái rải, số địch chạm, số lần phải hủy vì boss khống chế hoặc áp sát. |
| **Thể Tu** | Đứng tuyến trước, chặn đòn đúng lúc để mua một cơ hội phản kích. Lượng bị chắn thực cấp quyền phản đòn trong một cửa sổ. | Cự ly ngắn và sát thương khi đánh đều ngoài nhịp phản đòn. Khiên và sát thương lớn tranh cùng quyết định sử dụng. | HP còn lại sau bài đứng chặn cùng đòn, sát thương phản kích sau khi chặn thành công và DPS khi không kích hoạt. |
| **Phù Tu** | Gỡ một bất lợi có thật đúng lúc hoặc đánh dấu một địch ưu tiên. Phát lực nhanh và đi theo đối tượng có dấu. | Vùng nhỏ, giới hạn mục tiêu và cửa sổ xử lý ngắn. | Số lần thật sự rút chậm hoặc khống chế cho người chơi, thời gian người được cứu trở lại điều khiển và giá trị từ phù áp lên đúng đích. |
| **Trận Tu** | Dựng trận theo điểm cố định, giữ đường đi và chia thời điểm rút vào trận an toàn. | Tốn thời gian đặt, giá trị giảm khi đổi pha hoặc chiến trường dịch chuyển. | Số địch khác nhau bước qua trận, thời gian đội giữ được vị trí, hiệu quả khi buộc bỏ trận vì di chuyển. |
| **Ngự Thú** | Chọn lệnh và đích cho Linh Điêu. Dồn địch chính rồi hợp kích nhóm nhỏ hoặc kéo thú về hộ chủ. | Lệnh hộ chủ và hợp kích cùng dùng cơ hội điều phối. Đổi đích chậm thì hụt hiệu lực, giữ vùng ảnh hưởng nhỏ hơn Pháp. | Tỷ lệ Linh Điêu đến đúng mục tiêu, đòn hợp kích lên nhiều nhất ba địch và phần sát thương mất khi chuyển lệnh sai nhịp. |

Chiêu Kim Đan và nội tại gia tăng dấu ấn vận hành của phái. Từ Nguyên Anh, Thần thông cho một cao trào quan sát được. Đến các mốc sau, đổi cách tiếp cận thay vì cấp một chuỗi hệ số cộng dồn. Bí tịch quý ưu tiên mở nhịp khác như đặt trận chờ hoặc đổi mục tiêu cho thú. Bộ kỹ năng thường vẫn vượt mọi cơ chế chính tuyến.

## Thuộc tính, hồi tài nguyên và đòn tức thời

**Dùng cùng ngân sách hiệu lực để so lựa chọn.** Quy đổi tác dụng vào năm nhóm là sát thương, thời gian có quyền gây sát thương, sinh tồn, điều khiển và hỗ trợ. Đòn sát thương tức thời dùng hệ số công kích đã khai báo cùng hệ số nội tại hợp lệ. Hiệu ứng tăng vùng, số mục tiêu, tốc độ hồi, lấy đà, tầm hoặc khả năng giảm sát thương cũng tiêu ngân sách. Mỗi tác dụng ghi rõ đầu vào, cap, cách chồng và chủ sở hữu sự kiện. Với phái có khiên hoặc thú, bảng thử ghi cả giá trị thực nhận, sát thương ngăn được, sát thương riêng từng hành động và nguồn đóng góp. Đồng bộ công thức giữa máy chủ và phần xem trước icon.

**Điểm thuộc tính đề xuất.** Phân vào Thể Phách, Kình Lực, Linh Tức, Tâm Định hoặc Ngộ Tính. Có 8 điểm khi chọn phái ở Trúc Cơ và thêm 2 điểm mỗi đại cảnh giới, đạt 22 điểm ở Độ Kiếp. Mỗi thuộc tính hưởng đủ hiệu lực đến ⌈tổng điểm/3⌉ điểm đầu tư, phần vượt ngưỡng hưởng 50% và giới hạn đầu tư là ⌈tổng điểm/2⌉. Ví dụ Trúc Cơ cho dồn 4 điểm vào một thuộc tính và nhận 3,5 điểm hiệu dụng. Ở Độ Kiếp, 11 điểm dồn vào một thuộc tính cho 9,5 điểm hiệu dụng. Điểm hiệu dụng được quy đổi một lần qua công thức thuộc tính. Chuyên Tu có trần riêng và chỉ ưu tiên đúng một hành vi nhận diện cho mỗi phái. Kiểm tra cả đòn tức thời, hồi tài nguyên và hiệu ứng kèm trong cùng bộ để thấy khi một chỉ số làm tăng nhiều đầu ra. Sát thương của lệnh thú do máy chủ ghi vào chủ nhân một lần, dùng bộ thuộc tính đã chốt tại thời điểm ra lệnh.

**Linh lực phải còn là quyết định.** Mốc ban đầu cho bài kéo dài là có lúc chạm vùng 20–35% linh lực nếu dùng mọi chiêu tốn tài nguyên ngay khi sẵn, sau đó có nhịp hồi rõ ràng bằng đòn nhẹ hoặc bỏ một lượt bộc phát. Mục tiêu này áp cho trận tài nguyên 45–75 giây có cửa sổ áp lực, dùng một mốc linh lực chuẩn. Hai ca boss cũ giữ nguyên để so hồi quy. Nếu bản đề xuất vẫn thừa linh lực như đường cơ sở, tăng hiệu lực lựa chọn giữa nhịp rút–hồi hoặc dùng cơ chế thiết kế riêng cho trận thử trước khi đổi hồi ngoài giao tranh.

Mỗi lần thi triển hợp lệ trừ chi phí và chốt hồi chiêu trước khi hưởng hoàn trả. Một sự kiện thực cấp hoàn trả một lần cho mã lần tung. Các điểm hoàn không nhân theo số mục tiêu, tick trận, nhịp thú, hiệu ứng đồng minh hay vào lại. Đề xuất mức thử cho cụm mới là hoàn tối đa 75% chi phí đã trừ của lần tung, sau mọi giảm giá và tổng hoàn tối đa 40% linh lực đã tốn trong cửa sổ trượt 30 giây. Giảm chi như Hồi Bộ Giấu Kiếm và hoàn như Dẫn Mạch hay Hợp Mạch Hồi Khí áp theo thứ tự này. Nếu chuyển phép hoàn cố định như Hồi Linh Trận sang cơ chế mới, đo riêng hồ sơ cũ trước khi chốt các cap. Chiêu hồi tài nguyên vẫn tốn ròng và chạy đủ hồi chiêu. Hiệu ứng hoàn tài nguyên không khởi động lại một hiệu ứng hoàn tài nguyên khác. Kịch bản thử 120 giây luân phiên hai người Trận, một hoạt động thú và nhiều đích cần chứng minh tồn lượng linh lực từ tổng chi, hoàn và hồi theo thời gian. Sau hồi kết, kiểm việc đổi thanh và kết nối lại giữ được các khóa tài nguyên.

## Đội hình, chồng hiệu ứng và nhận thưởng

**Đội hình linh hoạt.** Mỗi đòn bắt buộc của boss có cách né, dùng địa hình, thao tác hoặc phản công mà mọi phái học được. Hỗ trợ gỡ bất lợi, vùng giữ lối và hộ thể cung cấp đường chơi tốt hơn trong tình huống phù hợp. Cặp hai người cùng phái vẫn có thể qua. Bài test phối hợp có thêm ca đổi thứ tự thu hút mục tiêu, một người mất kết nối và một người kết liễu vào đúng cửa sổ. Định tuyến hình học báo đòn luôn theo dữ liệu máy chủ. Ghi riêng thay đổi hiệu lực trên bước đuổi, đòn lấy đà và mục tiêu boss đã khóa.

**Chồng hiệu ứng có quy tắc theo họ.** Khiên cùng họ lấy phần chắn còn lại cao nhất. Áp khiên nhỏ giữ nguyên khiên lớn và thời điểm hết hạn của nó. Nếu mở nhiều họ khiên, tổng lá chắn của cụm mới thử ở trần 25% HP tối đa trong một cửa sổ bảo vệ. Dữ liệu khiên hiện tại là đường đối chiếu, chỉ dùng số 25% trong prototype. Dấu tăng sát thương cùng chức năng giữ hiệu lực tốt nhất và tính một lượt. Mốc thử ban đầu trên boss là thêm tối đa 15% sát thương từ hiệu ứng của cả đội ngoài cơ chế sơ hở của boss. Đo riêng sát thương cơ bản và phần thêm. Linh Điêu hoặc trận nhiều tick dùng giới hạn theo chủ nhân, theo vùng và họ hiệu ứng tương ứng.

**Khống chế boss.** Giảm bước đuổi lấy một hiệu lực mạnh nhất theo cửa sổ và có trần thời lượng riêng. Đòn đã báo có thời điểm giải quyết ổn định. Hiệu ứng phá nhịp nếu được thiết kế riêng cần cửa sổ do boss công bố, miễn nhiễm sau khi phản ứng và log rõ nguồn. Mốc thử trên boss: hiệu quả khống chế trong từng cửa sổ tùy định tính, tổng thời gian boss mất quyền hoạt động ≤15% thời gian trận ngoài các nhịp cơ chế có sẵn, và ít nhất 4 giây chống lặp sau một lần phá nhịp thành công. Quái thường và tinh anh có budget riêng, tránh cho sáu bản sao cùng chiêu kéo dài liên tục. Với giảm tốc bước đuổi, theo dõi thêm thời lượng hiệu lực và có ca xác nhận vượt pha không giật mục tiêu giữa nhịp đã báo.

**Thưởng có ghi công hỗ trợ.** Giữ số sát thương thật cho bài benchmark. Khi có kỹ năng hỗ trợ đồng đội thực tế, đề xuất thêm điểm quy đổi trên cùng boss theo đơn vị HP. Ví dụ thử nghiệm: 0,5 điểm trên mỗi HP hồi cho đồng đội khi HP đã mất do trận boss, 0,75 điểm trên mỗi HP khiên thực sự hấp thụ từ boss và điểm cơ chế từ hành động hợp lệ đã cấu hình cho trận, thí dụ thanh tẩy bất lợi đang hoạt động hoặc điều khiển đúng mục tiêu phụ. Trần hỗ trợ mỗi người là ngưỡng xét thưởng của trận, hiện là 4% HP boss săn. Khi dùng cách tính mới, xét `sát thương thực + hỗ trợ đủ điều kiện` với đúng ngưỡng và phạm vi. Ví dụ Vọng Tinh ngưỡng 33 điểm; chắn 40 HP, hồi thật 10 HP cho đồng đội sẽ có 35 điểm trước khi áp trần. Mỗi trận dùng một sổ điểm theo mã nhân vật và mã lượt boss, áp một lần khi chốt thưởng. Ghi công thanh tẩy theo ID trạng thái bị xóa và người thực hiện. Công chặn dựa trên lượng HP hấp thụ thực được gắn với ID đòn và từng người nhận.

| Trường hợp cần kiểm tra | Phán định |
| --- | --- |
| Đứng gần boss, chỉ tự hồi, tạo khiên và khiên hết hạn, tấn công địch ngoài trận | 0 điểm hỗ trợ. Sát thương vào boss vẫn ghi đúng khi có. |
| Hai người đặt khiên lên cùng mục tiêu | Phần hấp thụ thực thuộc đúng người cung cấp theo quy tắc hiệu lực. Tổng điểm chắn toàn đội không vượt sát thương đã bị ngăn. |
| Tự làm mất máu, hồi dư HP hoặc nhiều lượt hồi cùng một món nợ HP do boss | Chỉ phần hồi thực khớp món nợ HP đang còn. Ghi một lượt, không nhân theo nguồn. |
| Hai phái giữ chậm boss khi nó đang đứng tung đòn, rồi phủ chậm lên cùng đích | Thời gian tượng trưng có hiệu lực hiển thị tách khỏi tác dụng thật. Điểm cơ chế chỉ phát từ thay đổi được boss xác nhận. |
| Rời vùng, rớt mạng trong cửa sổ kết nối lại, tải lại trong cùng lượt, boss hồi sinh | Dùng điều kiện phạm vi, cùng trận và grace hiện hành. Cùng nhân vật tối đa một quyền thưởng/lượt, lượt mới dùng mã thực thể mới. |

**Nguồn Bí tịch hiếm.** Mỗi bản ghi boss với điều kiện hoàn thành hợp lệ cho một phần bảo đảm lần đầu hoặc một mảnh xác định cho đường đổi bảo hiểm. Mô tả rõ món, mốc đổi và tiến độ trong Bách khoa trước khi vào. Bản đầu theo truyền thừa hoặc nhiệm vụ đạt đủ điều kiện được bảo đảm. Với dị bản có nhiều nguồn, tối đa ba lượt đủ điều kiện để đổi. Bản diễn tập, sự kiện hoặc nhiệm vụ thay thế cho cùng loại dấu, không buộc đăng nhập theo ngày. Tỷ lệ rơi giúp lấy sớm. Bộ kỹ năng thường và các ải chính tuyến vẫn hoàn thành với nguồn chắc chắn. Không tính lại lần hạ khi mở lại bảng đồ rơi, nhặt lại hoặc kết nối lại. Giữ riêng quyền sở hữu bản ghi/lộ trình từng nhân vật để không biến farm bằng alt thành mốc bắt buộc của nhân vật chính.

## Ma trận nghiệm thu và ngưỡng đề xuất

| Bài kiểm | Dữ liệu cần lấy | Ngưỡng thử trước chỉnh số |
| --- | --- | --- |
| **Lam Giác** và **Vọng Tinh** | Chọn phái ở Trúc Cơ, cùng bộ đồ, cùng hạt giống và nhịp input gốc. Ghi TTK, sát thương, số trúng, số lần gục, thời gian hồi/né, số lần mở đòn đúng sơ hở. | Cả sáu qua hai pha. Trên Vọng Tinh đồng cấp, dùng cổng so TTK trung vị của phái chậm nhất ≤1,25× phái nhanh nhất khi áp dụng build solo đã thiết kế. Chênh lệch lớn hơn cần lặp ca trước quyết định. Lam Giác là bài hồi quy. |
| **Ba quái tụ và ba quái rải** | Tổng HP mất thật trên từng địch trong một lượt, số đích hợp lệ, thời gian dọn nhóm, phần khống chế. | Pháp dẫn quần thể rải và thông qua điều kiện rõ hơn trong kỹ năng. Trận thắng ở thời gian giữ lối khi có địch đi qua, Phù thắng ở tốc độ xử lý một bất lợi đúng lúc. Cả ba đều cần bài thực nghiệm riêng. |
| **Boss dài có áp lực linh lực** | Khoảng 45–75 giây ở trang bị chuẩn. Ghi biểu đồ linh lực, chi phí thực, hoàn trả, lượt phải hoãn, cửa sổ bộc phát, chặn thật và hồi thật. | Tối thiểu hai cửa sổ mỗi phút khiến người chơi phải quyết giữ hay dồn chiêu. Cơ chế hoàn trả và phép hồi cùng đội giữ trần đã đặt. Chạy thêm 120 giây để bắt vòng lặp và tải lại giữa chừng để bắt hoàn trùng. |
| **Tổ đội hai người** | Tự động hóa 15 cặp khác phái và 6 cặp trùng, mỗi cặp qua hai vị trí mở, giữ cùng bộ đồ. Lượt người thật thử ít nhất ba cặp khác phái, một cặp trùng và một lần một người rớt. | Quy trình chuẩn qua được mọi cặp. Cặp trùng không tạo khóa boss bất tận. Sau chuẩn hóa, lấy mốc cảnh báo một cặp dẫn trung vị quá 15% trong ít nhất 2 mẫu thì xem lại tương tác cộng dồn. |
| **Hỗ trợ và quyền thưởng** | Điểm tính trên log sát thương, hấp thụ, hồi thật, cơ chế, mã lượt, phạm vi và trạng thái chống lặp. | Ca sát thương đúng ngưỡng, ca hỗ trợ thật đủ điểm, ca AFK, ca spam và ca nối lại cho kết quả xác định. Cùng đầu vào luôn cho cùng một phần thưởng. |
| **Thanh chiêu và Bí tịch** | Bộ học trước/sau cảnh giới, số ô, lịch sử đổi, khóa hồi chiêu, điều kiện Thần thông, trần đầu tư và hiệu lực biên. | Trúc Cơ có 8 ô chủ động và 4 chiêu đã học. Kim Đan thêm nội tại riêng. Nguyên Anh kiểm tra Thần thông và chiêu thường dùng luân phiên trên phím 5. Xác nhận cả sáu phái mang đủ 8 chiêu khác nhau khi đã học đủ. Một Bí tịch gán được, cùng mã giữ hồi chiêu khi đổi ô hoặc vào lại. Thử ngay dưới, đúng và ngay trên điểm gãy của tổng 8 và 22. Kiểm tra máy chủ từ chối mức vượt trần đầu tư và dùng cùng cách quy đổi với bảng thuộc tính. |
| **Đồng bộ hai tab và đọc hiệu ứng** | Làm một người đánh, một người quan sát, đổi vai. Ghi mã lần tung, vị trí/tâm, đích, số mục tiêu, vùng đang báo, pha, HP và quyền ghi công. | Cùng máy chủ, hai tab thấy cùng chuỗi nghiệp vụ và vùng nguy hiểm không bị hiệu ứng mới che mép. Có ca đồng thời dùng hai Thần thông, tab Tiết kiệm và tab kích thước hẹp, gồm hủy đòn theo lỗi mạng. |

**Mẫu dữ liệu nghiệm thu.** Lưu mỗi lần chạy cùng phiên bản mã, phái, cảnh giới, XP, đồ, bộ đang gán, hạt giống, cách điều khiển, boss, nền tảng, cấu hình màn hình, thời gian trận, số lần trúng, số lượt gục, DPS thực, hồi/khiên hữu dụng, điểm thưởng và ID trận. So từng phái bằng trung vị cùng độ trải, tối thiểu 5 lượt trong cùng điều kiện robot và 3 lượt người thật khi có thể. Đặt số liệu solo và đội cạnh nhau trong hai cột riêng. Với vai trò đặc thù, đo thêm đúng chiều lợi thế trước khi chỉnh TTK toàn bộ. Mọi con số ở ma trận là mốc thăm dò dành cho duyệt thiết kế và chưa qua playtest của hệ mở rộng.

## Giao điểm với cây kỹ năng và Thần thông

- **Nhất Kiếm Đoạn Không và Hồi Ảnh Kiếm.** Bài thử đề xuất yêu cầu hai lượt tung kiếm riêng trong cùng một cửa sổ sơ hở. Hai nhịp Hồi Ảnh Kiếm từ cùng lượt chỉ ghi một bước mở thế. Kiểm tra đánh thường và Ngự Kiếm Quyết cũng tạo đủ thế khi cả hai chạm mục tiêu hợp lệ.
- **Giảm chi, hoàn linh lực và Chuyên Tu.** Hồi Bộ Giấu Kiếm thay chi phí chốt trước khi tung. Dẫn Mạch và Hợp Mạch Hồi Khí trả sau khi máy chủ xác nhận điều kiện. Dùng đúng khoản đã trừ làm cơ sở hoàn và chạy cả bộ có Bí tịch, thuộc tính và Chuyên Tu trong vòng thử 120 giây.
- **Gỡ bất lợi và bảo hộ cùng trận.** Tịnh Hồn Giải Ấn dùng ID trạng thái để ghi lần gỡ thật. Khi nguồn khác xóa trạng thái trước lúc Hồi Quang Phù Ấn có tác dụng, điểm thuộc nguồn đã gỡ. Hồi Quang chờ lần phát động hợp lệ hoặc tự hết hạn. Bảo hộ Kim Cang Phản Chấn và Tam Kỳ Định Nhạc cần xác định họ hiệu ứng và thử trên cùng một đòn, giữ điểm ghi công theo lượng tác dụng thật của từng người. Ghi cả trường hợp boss tiếp tục đòn đã báo khi người chơi đặt Lôi Võng hoặc Tam Kỳ.

Đối chiếu theo [Cây kỹ năng](CAY-KY-NANG.md) và [Bí tịch và Thần thông](BI-TICH-VA-THAN-THONG.md).

## Chốt thứ tự thực hiện

1. Chuẩn hóa bốn lựa chọn Trúc Cơ trong ba ô và chốt vai trò dẫn từng phái. Xử lý ưu thế kép Thể và chồng vai giữa Phù và Trận trước khi mở hệ số lớn theo cảnh giới.
2. Dựng bài boss kéo dài và ma trận tổ đội trước khi mở hoàn tài nguyên, bảo hộ đồng đội hoặc khóa hiệu ứng cấp cao. Một lớp nội tại mới cần chứng minh vòng chơi đổi theo hành động có chủ đích.
3. Gắn đường chắc chắn của Bí tịch và sổ điểm hỗ trợ khi đã có tác dụng thật để thu thập. Rà cộng dồn đội, kết nối lại, lịch sử thưởng và bộ chiêu chính tuyến qua đủ mốc.
