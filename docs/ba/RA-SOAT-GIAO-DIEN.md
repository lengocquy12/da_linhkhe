# Rà soát giao diện trong game Linh Khê Online

Hai việc đáng làm trước là đưa hành động kế tiếp và manh mối lên HUD, rồi đưa quyết định trang bị lên đầu bảng Nhân vật. Cốc Lam Vụ đã có thoại, dò dấu, hộ tống, lựa chọn chế tác và giao tranh theo dấu báo. Với nhiệm vụ đầu, ba nút trong nhật ký đủ để nhân vật tự đi và tương tác hết ba bước. Người chơi tìm được đường, nhưng có thể hoàn thành mà gần như chỉ bấm bảng.

## Kết quả trên bản đang chạy

Chrome 158, 1280 × 800, 390 × 844 và 390 × 667 CSS px. Máy chủ thử ở `127.0.0.1:51755` dùng thư mục lưu tạm. Hai đạo danh mới thấy nhau trong cùng vùng. Trên hồ sơ A, dùng nút trong Nhiệm vụ đi hết **Ba tiếng từ khe đá**, đóng riêng thoại Mộc Tầm ở bước 2, mở lịch sử sau khi trả nhiệm vụ, rồi mở Nhân vật ở cả ba kích thước. `npm.cmd test` chạy qua 23 tệp, mã thoát 0. Số đo và văn bản Chrome (tệp cục bộ) · [Lệnh kiểm thử](../../package.json)

| Ưu tiên | Bước thử và điều người chơi cần | Kết quả quan sát |
| --- | --- | --- |
| Cao | Vào cốc, nói với Mộc Tầm, đóng thoại, mở Nhiệm vụ, đo bia rồi báo lại. Người chơi cần xem lại vì sao phải đo và dấu vừa tìm được để hiểu vì sao nên tìm Thợ Nêm. | Thoại đầu có ba tiếng và cách dùng ống đồng. Sau khi đóng, nhật ký bước 2 chỉ còn “Đo dòng nước ở bia đá.” Khi xong, mục **Đã hoàn thành** chỉ giữ tựa và nhãn “Chính tuyến”. Không có thao tác đọc lại từ các màn đã thử. Thoại (tệp cục bộ) · Nhật ký sau khi đóng thoại (tệp cục bộ) |
| Cao | Ở 390 × 844, sau khi trả **Ba tiếng từ khe đá**, mở Nhiệm vụ trong lúc thoại cuối còn hiện. Người chơi cần đọc manh mối và thấy việc kế tiếp mà vẫn định hướng được trên bản đồ. | Bảng rộng 344 px trên canvas 368 px, tức 93% bề ngang, che ô thoại đang mở. Phần đầu, hàng tab và chân bảng chiếm 133 px. Nút **Nhiệm vụ** cao 28 px, nút **Đến Thợ Nêm** cao 29 px. Mở và đóng bảng vẫn được, không tràn ngang. Khi đóng bảng, bốn nút chiêu đều nằm trong viewport ở cả 390 × 844 và 390 × 667. Nhiệm vụ 390 px (tệp cục bộ) |
| Trung bình | Mở Nhân vật sau nhiệm vụ đầu ở Tầng 2. Người chơi cần biết còn bao nhiêu tu vi để lên tầng, đồ nào giúp mạnh hơn và vào thẳng món cần đổi. | HUD ghi `100 / 190 tu vi`, bảng ghi `100 / 1.240` dưới “Tu vi cảnh giới”. Hai giá trị dùng hai mốc thật, nhưng thiếu cách nói ngắn giúp phân biệt lên tầng và viên mãn. Nút nổi bật duy nhất trong hồ sơ mới là **Xem đường tu**. Bốn ô trống và ô khóa chỉ hiện văn bản, không mở được đồ theo ô. Ở 390 × 667, tiêu đề **Trang bị đang dùng** bắt đầu tại y623, danh sách nằm dưới mép bảng và nội dung có thêm 306 px cuộn. Nhân vật desktop (tệp cục bộ) · Nhân vật 390 × 667 (tệp cục bộ) |

Các phát hiện trên là điểm vướng sử dụng và trình bày. Luồng nhập môn đã thử vẫn tiến và trả thưởng. Lượt này không đo trên điện thoại thật, không thử lại ải, ngắt mạng, nâng cảnh giới hoặc giao tranh hai tab. Công thức thuộc tính và đổi trang bị được xác nhận bằng test hiện có. [Kiểm thử thuộc tính](../../tests/character-stats.mjs) · [Kiểm thử cơ chế nhiệm vụ](../../tests/quest-mechanics.mjs)

### Vì sao hai bảng có cảm giác như giao diện mẫu

- **Nhiệm vụ.** Tên chức năng lặp ở nút mở, tiêu đề, tab. Mỗi thẻ đọc theo thứ tự “Có thể nhận → Chính tuyến → Bước 1/3 → Tên → Việc phải làm”. Loại và số bước có ích, nhưng đứng trước mục tiêu dù chúng không giúp chọn hành động. Tiền, tinh phách và chỉnh đồ họa chiếm chân bảng ngay cả khi đang tìm NPC. Tiến trình và thưởng đã có, nhưng thưởng là một chuỗi dài, còn nhật ký hoàn thành thiếu kết quả kể chuyện. [Khung và chân bảng](../../public/index.html#L37) · [Thẻ, tiến trình và lịch sử](../../public/game.js#L625)
- **Nhân vật.** Tiêu đề và tab lặp, ba thanh lặp HUD, rồi người chơi gặp bảng bốn cột và năm thẻ cùng kiểu. Các dòng `0`, ký hiệu dùng chung cho cả loại trang bị và bốn lần `Trống` có cùng trọng lượng thị giác với thay đổi thực. Sprite hiện có tạo được bản sắc. Tên `Công kích thêm` và đơn vị `234 đv/giây` vẫn đòi người mới tự suy ra ý nghĩa khi chơi. Chênh lệch đồ đang dùng đã tính ở Túi đồ, nhưng chỉ sau khi chủ động sang tab và chọn món. [Nhân vật](../../public/profile-panels.mjs#L130) · [So sánh trong Túi đồ](../../public/profile-panels.mjs#L255) · [Bố cục hẹp](../../public/style.css#L454)
- **Màn chơi.** Thanh chiêu đã có biểu tượng riêng, hồi chiêu, linh lực, chọn mục tiêu và dấu báo; NPC và vật thể đã có nhãn tương tác tại hiện trường. Nút **Đến…** trong nhật ký hiện cũng gửi tương tác khi vào tầm, nên cùng một mẫu nút có thể vừa dắt đường, vừa nói/đo, thậm chí vào ải nếu đủ điều kiện. Khi bảng và HUD cạnh tranh chỗ, giữa màn hình vẫn cần ưu tiên dấu nguy hiểm, đích nhìn và thao tác bấm được. [Điều khiển ở hiện trường](../../public/game.js#L229) · [Thanh chiêu và mục tiêu](../../public/game.js#L413)

## Luồng đề xuất cho lát cắt Cốc Lam Vụ

### Nhiệm vụ và HUD

Mặc định ghim việc chính gần nhất. Cho ghim một nhiệm vụ phụ thay thế và gỡ ghim, ưu tiên hiển thị boss, nguy hiểm và tương tác ngay bên nhân vật khi đang đánh. Dùng cùng một đích cho HUD, chỉ đường và nhật ký. Việc như đo bia, gạt van hoặc bắt đầu Thử Mạch có lệnh tương tác riêng khi đến nơi. Chỉ đường đưa đến gần và trả lại điều khiển. Giữ tùy chọn tự đi cho đoạn di chuyển, cùng nút hủy hoặc hủy khi người chơi đi hướng khác. Đổi “Đến…” thành “Nói với…”, “Đo dòng nước”, “Vào Thử Mạch” khi nút thực sự gửi thao tác đó.

Trên desktop, nhật ký mở ở cạnh bản đồ. Mở bằng tên mục tiêu đang ghim. Ở 390 px, dùng một bảng cuộn dọc kéo từ dưới, có đầu bảng và nút hành động cố định, với 1 thao tác đóng về game. Tách lối vào Bản đồ, Chế tác, Đường tu và Đạo hữu ra khỏi nội dung nhật ký, vẫn có đường vào từ HUD hoặc menu. Đưa chất lượng đồ họa vào cài đặt, tiền vào Túi đồ. Khi NPC đang nói, ưu tiên thoại đọc được hoặc hiện cùng nội dung ở mục **Manh mối** nếu nhật ký đang mở.

```text
HUD 390                 Cốc Lam Vụ           [Bản đồ]
Ghim                    Đo dòng nước ở Bia Thử Mạch  [Mở]
                        … nhân vật / đích / dấu nguy hiểm …
Trong tầm               [E · Đo dòng nước]
                        Sinh lực / Linh lực   [Đánh] [1] [2] [3]

NHIỆM VỤ                                          [Đóng]
[Đang làm]              [Có thể nhận]          [Đã xong]
Ba tiếng từ khe đá                       Chính tuyến · 2/3
Đo dòng nước ở Bia Thử Mạch
Mộc Tầm nghe ba tiếng từ khe đá. Dùng ống đồng để dò hướng.
[Xem lời Mộc Tầm]                               [Gỡ ghim]
Thưởng khi xong   +100 tu vi   +15 linh thạch
[Chỉ đường đến Bia Thử Mạch]
```

Khi bước tiến, phản hồi ngắn và ghi vào manh mối có thể đọc lại. Sau đo bia, ví dụ “Tiếng vọng dội về bờ lau.” để hiểu hành động tiếp theo là **Báo Mộc Tầm**. Lịch sử chỉ mở manh mối đã gặp, như “Tiếng vọng hướng về bờ lau. Thợ Nêm ra thay chốt từ chiều.” Đây là cách diễn đạt lại tình tiết Linh Khê đang có. Với nhiệm vụ đếm, hiện động từ và danh từ bên cạnh số, ví dụ “Dấu đã tìm 1/3”. Với hộ tống, hiện đích đúng trạng thái máy chủ, ví dụ “Thợ Nêm đang đợi ở Cọc trắng” và nút **Đón Thợ Nêm**. Thưởng xem trước ở một hàng gọn, số lượng đi với tên món, thông báo đã nhận chỉ xuất hiện sau xác nhận máy chủ. [Tình tiết hiện tại](../../campaign-data.mjs#L766) · [Snapshot mục tiêu, phần thưởng, hộ tống](../../campaign.mjs#L610) · [Quy tắc nội dung](../../QUY-TAC-NGUYEN-TAC.md)

| Tình huống | Phản hồi tại nơi người chơi bấm |
| --- | --- |
| NPC hoặc bia ngoài tầm | “Đến gần Bia Thử Mạch để đo.” Giữ nút chỉ đường. Đến nơi hiện nút điều khiển tương tác, giữ manh mối đang xem. |
| Hộ tống đang đợi sau tải lại | “Thợ Nêm đang đợi ở Cọc trắng.” Ghim theo điểm đón do máy chủ trả về. Chỉ đổi sang vòng nghỉ khi bác đi cùng. |
| Quái mục tiêu vừa bị hạ | “Bàn Căn Mộc Ảnh chưa xuất hiện lại.” Có thể chỉ đường đến bãi săn nếu dữ liệu có điểm hợp lệ. Tiến độ giữ theo máy chủ. |
| Thử Mạch chưa đủ điều kiện | Nêu điều kiện còn thiếu, ví dụ “Còn thiếu 90 tu vi” hoặc “Hoàn thành Vòng khóa ở cửa xả”. Chỉ hiện **Vào Thử Mạch** khi đủ cả tiến độ, tu vi và ở trong tầm. |
| Mất kết nối khi tương tác | “Chưa nhận được phản hồi.” Hiện lại trạng thái theo snapshot. Nếu bước đã đi qua, hiện kết quả đã lưu. Nếu máy chủ vẫn báo bước cũ, cho thử lại. |

### Nhân vật và Trang bị

Dùng một tiêu đề **Nhân vật**, rồi tên, ảnh, tầng và đường tu. Hai mốc riêng hiện đúng chỗ. HUD hiển thị phần còn lại để lên tầng, hồ sơ ghi cả mốc lên tầng và mốc viên mãn cùng điều kiện đột phá khi người chơi mở. Ở Tầng 2 quan sát được, hiển thị “Còn 90 tu vi đến Tầng 3” và “Luyện Khí viên mãn 100 / 1.240”. Xem trạng thái sinh lực, linh lực trực tiếp trên HUD, có thể đọc số tối đa và công dụng trong mục chi tiết.

Lưới ô trang bị nằm ngay dưới tiến độ, kèm tóm tắt bốn chỉ số cần để quyết định đổi đồ. Chọn ô sẽ mở Túi đồ đã lọc theo ô và giữ thông tin món đang mặc. Hiện tên và số chênh của từng thuộc tính đổi. Sau xác nhận, tổng và xem trước kỹ năng cập nhật từ snapshot. Mở **Chi tiết chỉ số** để xem căn cơ, trang bị, hồi linh lực và tốc độ với giải thích ngắn. Hiện không có điểm tự phân bổ trong hồ sơ và mô hình tính chỉ số. Các chỉ số gốc đến từ tầng/cảnh giới và các món đang mặc. [Công thức thuộc tính](../../campaign.mjs#L48) · [Mốc HUD](../../public/game.js#L389)

```text
NHÂN VẬT                                          [Đóng]
[Vãn Triều]   QA Giao Dien · Luyện Khí 2 · Nhập Môn
              Còn 90 tu vi đến Tầng 3
              Luyện Khí viên mãn 100 / 1.240
Trang bị      [Binh khí +] [Pháp y +] [Linh hài +]
              [Ngọc bội +] [Pháp bảo · Kim Đan]
Thuộc tính    Sinh lực tối đa 142   Công kích thêm 6
              Phòng ngự 0          [Chi tiết chỉ số]

CHỌN BINH KHÍ                                      [Về]
Đang dùng     Ô trống
Trong túi     Phân Lưu Đoản Kiếm
              Công kích thêm 6 → 15 (+9)
              [Trang bị]               [Xem Lạc Diệp]
```

Số minh họa đổi đồ dùng chỉ số hồ sơ mẫu ở Tầng 2 và vũ khí chưa tinh luyện có `power: 9`. Nếu thay món khác, dùng chênh lệch so với món đang dùng. Công kích thêm là phần cộng vào đòn, còn kết quả trúng phụ thuộc chiêu và mục tiêu. Phòng ngự giảm sát thương nhận theo công thức máy chủ. Nếu ô khóa, hiện “Mở ở Kim Đan”. Nếu chưa có đồ phù hợp, hiện “Chưa có binh khí trong túi” và dẫn đến chế tác khi có công thức phù hợp. Nếu nhân vật đang gục, độ kiếp hoặc chưa đủ cảnh giới, nêu lý do cạnh nút đang khóa. Trạng thái trang bị chỉ đổi khi snapshot xác nhận. [Phân Lưu Đoản Kiếm](../../campaign-data.mjs#L578) · [Xem trước sức mạnh chiêu](../../world.mjs#L49) · [Giảm sát thương vào người chơi](../../world.mjs#L456)

## Thứ tự triển khai và kiểm lại

| Ưu tiên | Việc và phụ thuộc | Tiêu chí nghiệm thu |
| --- | --- | --- |
| P1 | Người chơi mất dấu việc kế tiếp và lý do làm. Dùng mục tiêu, số đếm, điểm đến, phần thưởng đã có. Bổ sung bản tóm tắt manh mối gắn với bước/ID đã hoàn thành. | Với 4 người mới, ít nhất 3 người chỉ được đưa tên game, tự tìm Mộc Tầm, đo bia và báo lại trong 5 phút. Sau khi chủ động đóng thoại, họ đọc lại được manh mối trong tối đa 2 thao tác và nói đúng vì sao tìm Thợ Nêm. Tải lại bước 2 còn đúng việc và lời đã gặp. Nhận đúng `100 tu vi` và `15 linh thạch` đúng một lần. |
| P1 | Người chơi bấm nhầm hoặc mất thông tin khi thao tác ở khung hẹp. Cần phối hợp xếp lớp thoại/HUD, điều khiển bản đồ và đích ghim. | Ở 390 × 844 và 390 × 667, không cuộn ngang. Nút chính và nút đóng đo được ít nhất 44 × 44 CSS px. Khi HUD hiện và bảng đóng, cả bốn ô chiêu và nhắc tương tác trong tầm đều bấm được trong viewport. Mở nhật ký khi có thoại cho phép đọc lại nội dung và đóng về màn chơi trong 1 thao tác. Ở một trận đánh thử, hai tab vẫn thấy cùng cảnh báo và sự kiện sát thương sau khi đóng bảng. |
| P2 | Người chơi khó biết mặc gì. Thêm lọc Túi đồ theo ô bằng dữ liệu có sẵn. Dùng lại món đang mặc, hiệu lực tinh luyện và xem trước kỹ năng. | Ở hai kích thước 390 px, ô Binh khí và hành động xem món xuất hiện trước khi cuộn. Từ Nhân vật, tối đa 2 lần bấm để thấy món đang dùng và chênh lệch của món thay. Với hồ sơ giả Tầng 2 chưa mặc vũ khí, mặc Kiếm `+9` đưa tổng `6 → 15`, tháo về `6`. So preview với test sát thương và bước xác nhận từ máy chủ. Tại cảnh giới thiếu hoặc khi đang độ kiếp, nút khóa có lý do và gửi không thành công nếu thử lệnh tương ứng. |

Thực hiện checklist trên một máy chủ QA riêng. Lượt xác nhận đầu ưu tiên kết nối lại ở bước hộ tống, nhận thưởng một lần và điều khiển sau khi đóng bảng. Nhật ký tác vụ, lời thoại được phép xem lại và thao tác đổi đồ dùng chung trạng thái máy chủ để tránh chỉ dẫn sai hoặc phản hồi sớm. [Kiểm thử hộ tống sau tải lại](../../tests/escort-reconnect.mjs) · [Quy trình hai trình duyệt](../../KIEM-THU.md)
