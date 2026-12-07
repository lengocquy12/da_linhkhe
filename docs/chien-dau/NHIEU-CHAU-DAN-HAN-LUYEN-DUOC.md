# Nhiêu Châu và Đan Hán Luyện Dược · Bài Đan Tu

**Bàn giao thiết kế.** Một lượt dân sự ở Nhiêu Châu và một bài dược ấn tại Thôn Phàm Đăng cho một hoặc hai người. Mốc mở đề xuất là Kim Đan sơ kỳ, sau lần đo ở giếng. Bàn Đan Tu mở bản dược và nhận bản ghi khi quay về. [Hồ sơ bản đồ](../ban-do/NHIEU-CHAU-DAN-HAN-LUYEN-DUOC.md) · [Đường tu mở theo vùng](../../NHAN-VAT-VA-KY-NANG-COC-LAM-VU.md#sáu-đường-tu-mở-sau-cốc-lam-vụ)

## Nguồn, chi tiết giữ và chuyển thể

| Nguồn | Chi tiết giữ | Chuyển thể |
| --- | --- | --- |
| *Bất Hủ Phàm Nhân*, [chương 1](https://www.hongxiu.com/chapter/3926456004550703/12356023692777701) và [chương 6](https://www.hongxiu.com/chapter/3926456004550703/12404952259156254) | Nhiêu Châu (饶州) là quốc đô Thừa Vũ. Mạc Vô Kỵ (莫无忌) gặp Lục Cửu Quân (陆九钧), chủ Đan Hán Luyện Dược (丹汉炼药), trong chặng mở đầu. Hai người trao đổi ở trà thất. | Dẫn lại cuộc gặp ở ghi chép cạnh điểm trú. Người chơi tìm hiểu vai trò của chủ hiệu và người luyện dược qua chú giải. |
| *Bất Hủ Phàm Nhân*, [chương 13](https://www.hongxiu.com/chapter/3926456004550703/12472212248271265) và [chương 14](https://www.hongxiu.com/chapter/3926456004550703/12490112597891540) | Bảng trên phố chính quảng bá **Cửu Mệnh Liệu Thương Dịch** (九命疗伤液). Thương binh tìm tới hiệu. Lục Cửu Quân tổ chức hàng chờ trong ngày bán. Mạc Vô Kỵ phụ trách phần bào chế. | Bản chép dùng bảng và phiếu mẫu ở quầy để dạy đọc nhãn trước khi cấp dược. Bài dùng linh lực tạo dược ấn ở Thôn Phàm Đăng là **Nội dung Linh Khê**. |

## Nhân vật, điểm tương tác và lối đi

| Điểm | Nhân vật và vai trò | Thiết kế tương tác |
| --- | --- | --- |
| Điểm trú đầu phố | **Mạc Vô Kỵ và Lục Cửu Quân** hiện qua ghi chép về trà thất. | Mở bản chép chương 6 để đọc vai trò hai người. Ghi chép và bảng mở bán hiện hai mốc riêng. Có đường về Phàm Đăng ngay tại điểm trú. |
| Bảng mở bán và cửa hiệu | **Lục Cửu Quân** được nhận biết qua tên trong chú giải bảng. **Người trực quầy** và **thương binh chờ nhận dược** là vai dân sự của Linh Khê. | Người trực quầy giơ phiếu vuông trước ngực, thương binh ngồi ở mép nền cạnh cửa. Bảng và phiếu dùng cùng hình nhãn lọ, kèm tên đọc được khi tương tác. Mép hàng chờ nằm ngoài trục phố chính. Nhận phiếu, so với bảng rồi xác nhận ở quầy. Sai thì bảng và quầy vẫn dùng được, phiếu giữ nguyên. |
| Bàn Đan Tu ở Phàm Đăng | **Mộc Tầm**, nhân vật Linh Khê, nghiệm thu bản ghi. | Bàn cấp dược ấn mẫu theo nhiệm vụ và có một vùng tập nhỏ ở phía ngoài lối dẫn lên nhà bệnh. Dùng hình mẫu người bệnh để luyện đặt dược ấn. |

**Mẫu dựng Linh Khê.** Người trực quầy `dan_han_counter_clerk` có tạp dề nâu đỏ `#82564A` và phiếu sáng `#E4D4A7`. Người chờ dược `dan_han_waiting_soldier` có vai áo vuông màu chàm `#405C6F` và khăn sáng buộc cao ở cánh tay. Dựng trước các động tác đứng → giơ phiếu và ngồi → ôm tay. Hai mẫu chờ sprite. Dùng lại mẫu Mộc Tầm tại bàn.

## Bài Dược Ấn

**Nội dung Linh Khê.** Phố dùng lượt dân sự. Các vai thương binh và trực quầy có tương tác qua phiếu. Bài tập không có quái hay boss. Tình huống duy nhất là giữ đúng nhịp để hỗ trợ người bệnh. Các số dưới đây là thông số dựng thử. Một ô quy ước rộng 32 px theo tọa độ thế giới.

| Nhịp | Dấu báo pixel art | Vùng và thời điểm | Di chuyển và đáp lại |
| --- | --- | --- | --- |
| Người bệnh báo cần hồi phục | Người mẫu ôm tay. Một vành rỗng quanh chân co trong 1,50 giây, rồi dấu băng chữ thập hiện ở tâm. Dùng hình dấu băng và đường viền liền để đọc được trên nền sáng. | Một người mẫu cố định trong bài. Cửa sổ hồi kéo dài 1,50 giây sau khi vành chạm chân. | Đứng từ phía bàn, đưa tâm ấn tới gần chân người mẫu rồi thả trong khoảng dấu băng đang hiện. Mỗi lần có kết quả thì dấu băng tắt, chờ 2 giây trước khi bắt đầu báo nhịp mới. |
| Dược Ấn mẫu | Nhân vật khép hai tay làm một khung vuông, sau đó mặt đất hiện vòng viền liền và hình dấu băng ở tâm. | Đặt tâm tối đa 4 ô từ người dùng. Bán kính 1,25 ô. Giữ 0,35 giây để phát một nhịp hồi và ghi một lần thành công khi người mẫu trong vòng đang hiện nhu cầu. | Dùng biên vòng để chỉnh tâm trước khi giữ phím. Nếu hụt, dấu rỗng tắt và hiện vị trí cần phủ. Lần thử kế mở sau 2 giây. Tay ngang, biểu tượng và hiệu ứng vòng thuộc bộ hoạt ảnh Linh Khê. |

**Solo.** Tự đọc bảng và xác nhận phiếu. Tại bàn, hoàn tất hai lần đặt trúng nhịp. Ghi lần đạt và cho thử lại từng lần.

**Tổ đội.** Có thể chia người đọc bảng và người giữ chỗ gần quầy. Sau khi một người đọc, ghi chép mở cho cả hai xem nhưng mỗi người tự đối chiếu và xác nhận phiếu. Tại bàn, người còn lại quan sát và gọi nhịp khi bạn mình đặt ấn, rồi đổi vai. Dùng cùng dấu báo và mục tiêu trên hai máy khách, ghi hai lần đạt riêng cho từng người.

**Khi dùng ngoài lượt tập.** Nhịp hồi của Đan Tu giữ tầm đặt, vòng và thời gian phát như mẫu. Máy chủ hồi một lần tối đa 32 HP đang thiếu cho mỗi thành viên tổ đội có điểm chân trong vòng, gồm người dùng. Giá thử 22 linh lực, hồi chiêu 8 giây. Người chơi solo có thể đặt dưới chân mình. Khi chống quái, đặt ấn trên bờ khô hoặc ở điểm tập kết sau khi né để cả nhóm kịp bước vào trước khi ấn phát.

**Thưởng và mở khóa.** Trả phiếu và bản ghi mở bài thực hành. Hoàn tất mở Đan Tu tại Phàm Đăng và cấp một gói vật tư nhập môn theo thiết kế của thôn. Nhận một lần mỗi nhân vật. Bản chép và bài thử có thể mở lại để tập cùng người mới. Vật tư luyện trong lượt được cấp tại bàn và hoàn lại khi đặt sai. Chính tuyến đo giếng, nhà bệnh và bến vẫn tiến theo điều kiện của Hồi III.

**Chờ đối chiếu.** Tên phố, vị trí công hội so với cửa hiệu, bố trí bên trong, diện mạo người trực quầy và thương binh của từng đoạn truyện. Cảnh giữ phố và cửa hiệu theo bố cục Linh Khê. Công năng Dược Ấn thuộc bộ chiêu game.

**Kiểm khi dựng.** Đi qua phố lúc có đủ hai người tương tác, rồi thử nhận phiếu, đối chiếu sai và nộp đúng. Ở bàn, kiểm dấu băng không lẫn với hiệu ứng hồi, một ấn đặt trượt không trừ vật tư, mỗi người được ghi riêng và thưởng đúng một lần.
