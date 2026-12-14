# Tu Tiên 2D Online • Thiết kế nhân vật và vòng chơi Cốc Lam Vụ

Bản 1.0 • 14/12/2026 • Tài liệu cho người phát triển và coding agent

## 1. Giao việc cho agent

Đọc toàn bộ tài liệu trước khi sửa. Nếu có gói ảnh, xem cả hai ảnh trong thư mục images. Tuân theo yêu cầu hiện tại của chủ dự án và hướng dẫn của repo. Tài liệu gồm một việc có thể triển khai riêng (UI-01) và các đề xuất gameplay cho những đợt sau. Nếu chỉ được yêu cầu phân tích, hãy báo kết quả khảo sát và chưa sửa mã.

**Lệnh mẫu để triển khai UI-01**

> Khảo sát repo và chạy phiên bản hiện tại. Tìm component bảng Nhân vật, nguồn chỉ số, trang bị, Đường tu và luồng đột phá. Triển khai UI-01 theo mục 2–5, dùng ảnh mới làm mẫu thị giác. Tận dụng dữ liệu, sprite, component và công nghệ hiện có. Chỉ hiển thị dữ liệu thật. Giữ nguyên cơ chế chiến đấu, hợp đồng API và dữ liệu lưu. Kiểm tra tương tác, responsive, chạy build và test phù hợp. Báo các file đã sửa, kết quả kiểm tra, ảnh trước/sau nếu chụp được và các chỉ số còn thiếu nguồn dữ liệu. Các mục 6–17 dùng cho kế hoạch gameplay về sau.

**Lệnh mẫu để lập kế hoạch gameplay**

> Đối chiếu mục 6–17 với repo. Lập bảng đã có, có một phần, chưa có, kèm vị trí mã nguồn và phụ thuộc. Chọn một vòng chơi ngắn khả thi nhất cho Cốc Lam Vụ, chia thành các việc có tiêu chí kiểm thử. Chưa triển khai hàng loạt tính năng.

Theo mô tả của chủ dự án, game hiện có cấp bậc, quái và bản đồ cơ bản. Ảnh chỉ xác nhận những gì nhìn thấy trên màn hình. Chưa khảo sát repo, chưa xác minh backend, công thức, multiplayer hay trạng thái lưu. Toàn bộ thông số đề xuất bên dưới là giả thuyết cân bằng, cần chơi thử trước khi áp dụng.

## 2. UI-01 • Những gì cần sửa

Ảnh trong bản ZIP dùng đường dẫn tương đối. Nếu chỉ nhận tệp Markdown, có thể triển khai dựa vào đặc tả dưới đây.

![Bảng cũ ở trạng thái đã cuộn](images/hien-trang.webp)

Trong ảnh 770 × 803, thanh điều hướng nằm trên vùng cuộn, phần đầu nhân vật và tên bị khuất ở vị trí chụp. Trang bị trống lặp lại “Ô trống / Xem món”. Bốn chỉ số tóm tắt xuất hiện lần nữa trong phần chi tiết. Mỗi dòng giải thích chiếm gần bằng một thuộc tính mới. Tu vi đã đầy nhưng hành động tiếp theo khó thấy.

![Bố cục mục tiêu cho máy tính](images/thiet-ke.png)

Mục tiêu khi mở bảng là nhận ra ngay người chơi đang ở cảnh giới nào, mặc gì, mạnh ở đâu và còn thiếu gì để đột phá. Ảnh mới minh họa trạng thái có trang bị, trong khi ảnh gốc có ô trống. Giữ trạng thái thật khi chạy game. Không dùng cả ảnh làm nền rồi đặt vùng bấm giả lên trên.

## 3. Bố cục và hành vi

- Giữ bốn tab Nhân vật, Túi đồ, Kỹ năng, Bách khoa và nút đóng. Làm nổi tab đang chọn bằng chữ, gạch chân và màu. Khi mở mới, đảm bảo tên nhân vật hiện trọn.
- Màn hình rộng chia khoảng 48% cho nhân vật và 52% cho thuộc tính. Dùng nền xanh thông đậm, nét đồng mảnh, màu ngọc cho tiến trình, vàng ấm cho hành động chính. Dùng font có đủ dấu tiếng Việt. Giữ phong cách pixel của sprite gốc và phóng theo bội số nguyên nếu có thể.
- Cột trái đặt đạo hiệu, cảnh giới, tầng ở trên. Giữa là nhân vật toàn thân trên trận pháp, cảnh núi sương giảm tương phản ở phía sau. Hai bên là các ô trang bị. Trái gồm vũ khí, pháp y, linh hài. Phải gồm ngọc bội, nhẫn nếu có và pháp bảo bản mệnh. Nếu chỉ có 5 ô, căn giữa cụm bên phải. Không thêm slot vào dữ liệu chỉ để đối xứng.
- Dưới nhân vật là thanh tu vi, số hiện tại/tối đa, trạng thái và hành động Đường tu. Nút “Đột phá” mở luồng kiểm tra điều kiện sẵn có. Nếu chưa có hành động thật, chỉ dùng “Xem đường tu” khi có đích đến.
- Cột phải giữ hai thanh Sinh lực và Linh lực với số hiện tại/tối đa khi có đủ dữ liệu. Tách màu đỏ và lam, kèm tên và biểu tượng. Chỉ có tối đa thì ghi rõ “tối đa”, tránh tự suy ra thanh đang đầy.
- Các nhóm Chiến đấu, Tu luyện, Ngũ hành hiển thị khi có dữ liệu. Mỗi dòng có icon, nhãn trái và giá trị phải. Nhấn, rê chuột hoặc focus để xem mô tả, nguồn cộng và giới hạn. Trên cảm ứng mở bảng chi tiết đóng được.
- Ở bề rộng khoảng 770 px như ảnh gốc, ưu tiên khối nhân vật gọn phía trên, chỉ số bên dưới. Nếu thiếu chiều cao, chỉ cuộn vùng nội dung, chừa khoảng cho tiêu đề. Trên điện thoại giảm kích thước cảnh nền, giữ nhân vật và trang bị dễ chạm. Có thể chuyển giữa Trang bị và Thuộc tính. Tránh cuộn ngang toàn trang.
- Không để phím điều khiển nhân vật kích hoạt khi thao tác trong bảng. Giữ phím đóng và điều hướng hiện có, trả focus về nút mở. Nếu có hiệu ứng sáng, hỗ trợ tắt chuyển động.

### Tương tác theo trạng thái

| Trạng thái | Hành vi mong muốn |
|---|---|
| Ô trống | Hiện bóng biểu tượng, chọn để xem đồ tương thích trong túi nếu đã hỗ trợ |
| Đã mặc | Xem tên, phẩm chất, chỉ số và nút thay/tháo theo quyền hiện có |
| Đang khóa | Hiện ổ khóa và điều kiện, ví dụ mở ở Kim Đan |
| Đổi đồ | So sánh chênh lệch trước khi thay, cập nhật một lần khi thành công |
| Tu vi chưa đủ | Hiện lượng còn thiếu, cho xem đường tu |
| Tu vi đầy nhưng thiếu vật liệu | Hiện “Xem điều kiện” và số đang có/cần |
| Đã đủ điều kiện | Cho mở xác nhận đột phá, nêu chi phí trước khi tiêu hao |
| Đang gửi yêu cầu | Khóa thao tác lặp, xử lý lỗi và đồng bộ lại theo luồng hiện có |
| Chưa có dữ liệu | Phân biệt đang tải, lỗi, thiếu dữ liệu và giá trị 0 |

## 4. Ánh xạ chỉ số và sai khác giữa hai ảnh

| Dữ liệu | Quan sát ban đầu | Cách xử lý |
|---|---|---|
| Cảnh giới | Luyện Khí • Tầng 9 | Lấy từ nhân vật đang chọn |
| Tu vi | 1.240 / 1.240, đã viên mãn | Đầy tu vi chưa chứng minh đã đủ điều kiện |
| Sinh lực tối đa | 240 | Lấy HP hiện tại từ cùng nguồn với HUD |
| Công kích thêm | 48 | Giữ đúng nghĩa cộng thêm. Chỉ đổi thành Công kích nếu có tổng thực |
| Phòng ngự | 0 | Số 0 hợp lệ, không thay bằng dấu gạch |
| Linh lực tối đa | 100 | Không giả định hiện tại là 100 |
| Hồi linh lực | 11 linh lực/giây | Có thể rút gọn 11/s khi đã có nhãn |
| Tốc độ di chuyển | 234 đơn vị/giây | Không tự chuyển sang phần trăm |
| Bạo kích, sát thương bạo kích, chính xác, né, tốc đánh | 5%, 150%, 95%, 3%, 1,0 lần/s trên ảnh mẫu | Chỉ minh họa, không ghi vào nhân vật |
| Nhẫn và vật phẩm minh họa | Có trong mẫu mới | Kiểm tra slot và vật phẩm thực tế |

Đọc cách game lưu tỷ lệ trước khi định dạng, tránh nhân 100 hai lần. Nếu không có phân rã nguồn cộng, chỉ hiển thị tổng có thật. Ví dụ tooltip cho ảnh cũ có thể ghi “Công kích thêm +48 • Cảnh giới +48 • Trang bị +0”. Không tự cộng các nguồn lần nữa nếu server đã trả tổng.

| Nhóm | Nội dung mở rộng khi có dữ liệu |
|---|---|
| Chiến đấu | Công, thủ, bạo kích, sát thương bạo kích, chính xác, né, tốc đánh, xuyên giáp, kháng bạo, hút máu, hồi phục, di chuyển |
| Tu luyện | Cảnh giới, tu vi còn thiếu, công pháp đang vận hành, tốc độ tu luyện, ngộ tính, hiệu quả tọa thiền, điều kiện đột phá |
| Ngũ hành | Linh căn chính, sát thương và kháng từng hệ Kim, Mộc, Thủy, Hỏa, Thổ. Tách tấn công và kháng thành hai cột |

## 5. Nghiệm thu UI-01

- Kiểm tra ở 1366 × 768, 1024 × 768, 770 × 803 và 390 × 844 nếu nền tảng hỗ trợ. Tên dài, số lớn và tiếng Việt đủ dấu không đè nút đóng.
- Mở bảng, đổi bốn tab, mở chi tiết, đóng và mở lại. Nhân vật và tên không bị che. Có thể xem đủ mọi dòng bằng chuột và cảm ứng.
- So trực tiếp sáu chỉ số gốc với dữ liệu thực. Thử phòng ngự 0, HP bị thương, MP cạn và dữ liệu đang tải. Không lấy số trong ảnh làm mặc định.
- Kiểm tra ô trống, đang mặc, bị khóa, túi không có đồ phù hợp và đổi trang bị nếu luồng đã có. Đổi qua lại không cộng dồn sai.
- Kiểm tra đủ tu vi nhưng thiếu vật liệu, đủ mọi điều kiện, nhấn liên tục, lỗi mạng và vào lại. Không phát sinh thêm lần tiêu hao do bản UI.
- Không đưa dữ liệu giả vào bản chạy thật. Ghi rõ bước chưa test được và nguyên nhân. Chụp cùng một nhân vật trước và sau để so sánh.

## 6. Vòng chơi cốt lõi

Cày một bản đồ có ý nghĩa khi người chơi có thể chọn mục tiêu và thay đổi cách đánh. Ưu tiên một khu vực hoàn chỉnh trước khi nhân rộng. Hai nhân vật cùng cảnh giới có thể khác nhau ở kỹ năng, trang bị và vai trò.

Chọn mục tiêu → săn quái, khám phá hoặc thu thập → nhận nguyên liệu → chế tác hoặc thay đồ → thử lối đánh mới → vượt thử thách → đột phá → mở cơ hội mới.

| Thời lượng dự kiến | Ví dụ mục tiêu |
|---|---|
| 5–15 phút | Kiếm đủ vật liệu rèn kiếm, tìm tinh anh |
| 30–60 phút | Vượt bí cảnh, hoàn thiện một lần nâng cấp |
| 1–3 ngày | Ghép bộ đồ, học công pháp |
| 1 tuần | Thử đột phá lớn hoặc cùng tông môn săn thủ lĩnh |
| Dài hạn | Hoàn thiện lối chơi, sưu tầm pháp bảo, theo nghề hoặc quản lý tông môn |

Các mốc là mục tiêu thử nghiệm. Không ép chờ đủ ngày mới được tiến bộ.

## 7. Mô hình chỉ số đề xuất

| Thuộc tính gốc | Vai trò |
|---|---|
| Thể chất | Sinh lực và hồi phục |
| Căn cốt | Chịu đòn và hiệu quả luyện thể |
| Lực đạo | Công vật lý |
| Linh căn | Hệ tu luyện và hiệu quả pháp thuật |
| Thân pháp | Di chuyển và né tránh |
| Thần thức | Chính xác và điều khiển pháp bảo |
| Ngộ tính | Tốc độ lĩnh ngộ công pháp, kỹ năng |
| Phúc duyên | Một số sự kiện kỳ ngộ |

Chỉ tách Thể chất và Căn cốt khi tạo được hai lựa chọn khác nhau. Tránh cho cộng tự do Ngộ tính và Phúc duyên lúc đầu vì lợi ích tích lũy có thể khiến mọi người chọn cùng một hướng.

Bộ số giả lập từng đề xuất cho nhân vật thử cân bằng riêng gồm HP 500, MP 200, công vật lý/pháp thuật 50 mỗi loại, thủ vật lý/pháp thuật 20 mỗi loại, bạo kích 5%, sát thương bạo kích tổng 150%, chính xác 100%, né 3%, đánh 1 lần/s, di chuyển 100% tốc độ cơ sở, hồi 2 HP và 3 MP mỗi giây. Bộ này khác ảnh gốc và cả mẫu UI. Không dùng để ghi đè dữ liệu hiện tại. Chỉ tách công/thủ vật lý và pháp thuật khi có hai nguồn sát thương tương ứng.

Chỉ số mở rộng gồm xuyên giáp, kháng bạo, hút máu, phản sát thương, giảm hồi chiêu, kháng khống chế, sát thương lên boss/yêu thú, giảm sát thương, hiệu quả trị liệu, phạm vi và thời lượng hiệu ứng. Nhóm nghề gồm tăng tu vi, hiệu suất khai khoáng/hái dược, tỷ lệ luyện đan, phẩm chất chế tạo và tiết kiệm nguyên liệu.

### Công thức thử nghiệm độc lập

Sát thương trước bạo kích = Công × Hệ số chiêu × K / (K + Phòng thủ hiệu dụng). Giả sử K > 0, phòng thủ hiệu dụng tối thiểu 0. Công ở đây là tổng đầu vào của mô hình thử nghiệm. Không thay trực tiếp bằng “Công kích thêm” trên ảnh.

| Công | Hệ số chiêu | K | Thủ | Sát thương |
|---:|---:|---:|---:|---:|
| 100 | 1,5 | 200 | 0 | 150 |
| 100 | 1,5 | 200 | 50 | 120 |
| 100 | 1,5 | 200 | 100 | 100 |
| 100 | 1,5 | 200 | 200 | 75 |
| 100 | 1,5 | 200 | 400 | 50 |

Ví dụ với thủ 100, bạo kích tổng 150% gây 150 sát thương thay vì 100. Nếu xác suất bạo kích 5% và mọi đòn đều trúng, sát thương kỳ vọng là 102,5. Đo thời gian diệt quái và lượng máu mất ở từng tầng trước khi chọn K. Kiểm tra riêng tương tác giữa chính xác và né tránh để không trừ hai lần.

Ngũ hành khắc theo vòng Kim → Mộc → Thổ → Thủy → Hỏa → Kim. Thử tăng 15% sát thương khi thuận khắc, trung tính giữ nguyên. Kim thiên xuyên giáp, Mộc hồi phục và độc, Thổ tạo khiên, Thủy làm chậm, Hỏa thiêu đốt. Lôi, Phong, Băng, Ám dành cho giai đoạn sau. Ghi rõ quy tắc với kỹ năng nhiều hệ trước khi mở rộng.

## 8. Cảnh giới và đột phá

| Cảnh giới | Cơ chế có thể mở |
|---|---|
| Phàm Nhân | Nhập môn, trang bị cơ bản |
| Luyện Khí | Linh căn, kỹ năng, công pháp |
| Trúc Cơ | Tinh Xuyên, ngự kiếm, bí cảnh |
| Kim Đan | Pháp bảo bản mệnh, phẩm chất Kim Đan |
| Nguyên Anh | Thần thức nâng cao |
| Hóa Thần | Lĩnh vực |
| Luyện Hư | Không gian cá nhân |
| Hợp Thể | Hợp thể linh thú hoặc pháp thân |
| Đại Thừa | Lĩnh ngộ pháp tắc |
| Độ Kiếp | Thử thách thiên kiếp |
| Chân Tiên | Tiên giới và tiên lực |

Đề xuất 9 tầng rồi viên mãn nếu phù hợp với dữ liệu hiện có. Với Cốc Lam Vụ, mở luyện đan cơ bản trước Trúc Cơ để người chơi tự chế được đan cần thiết. Luyện đan nâng cao có thể mở sau. Tránh yêu cầu vật liệu chỉ rơi ở vùng bị khóa sau chính lần đột phá đó.

Ví dụ ban đầu từng đặt 100.000 tu vi, 2.000 linh thạch, 1 Trúc Cơ Đan, 10 yêu đan, 20 linh thảo và thử thách Bia Thử Mạch. Đây là ví dụ quy mô khác với mốc 1.240 trên ảnh. Dùng ngưỡng hiện có khi xử lý UI. Khi làm gameplay, quyết định rõ vật liệu dùng chế đan và chi phí đột phá, tránh thu hai lần ngoài ý muốn. Đột phá đầu thành công khi vượt thử thách. Nếu về sau có thất bại, giữ tiến độ và đặt giới hạn số lần thất bại.

## 9. Công pháp, kỹ năng và lối chơi

Bắt đầu với Kiếm Tu. Các hướng sau gồm Thể Tu chịu đòn, Pháp Tu diện rộng, Độc Tu sát thương kéo dài, Phù Tu trận pháp, Ngự Thú triệu hồi, Y Tu hỗ trợ, Ma Tu đổi máu lấy sức mạnh. Công pháp tạo hiệu ứng vận hành, kỹ năng là chiêu sử dụng, cảnh giới quyết định mốc mở.

Mục tiêu dài hạn có 1 công pháp chính, 2 phụ, 4 chiêu chủ động, 2 bị động, 1 thân pháp, 1 tuyệt kỹ và 1 pháp bảo chủ động. Mở dần để không làm quá tải thanh kỹ năng.

| Hướng Kiếm Tu | Mấu chốt |
|---|---|
| Bạo Kích Kiếm | Bạo kích giảm thời gian hồi chiêu |
| Vạn Kiếm | Tích và phóng phi kiếm |
| Huyết Kiếm | Đổi máu lấy sát thương, hồi qua hút máu |
| Băng Kiếm | Tích hàn khí để đóng băng |
| Lôi Kiếm | Sét lan qua nhóm quái |
| Kiếm Khí | Tập trung tầm xa |
| Phản Kiếm | Đỡ đúng thời điểm để phản công |

Công pháp mẫu gồm Thanh Vân Kiếm Quyết tạo kiếm khí mỗi 5 đòn, Huyết Ma Tâm Kinh tăng hút máu dưới 40% HP, Trường Sinh Quyết hồi phục, Cửu Chuyển Kim Thân tích phòng thủ khi bị đánh, Lôi Đình Chân Quyết gọi sét khi bạo kích, Vạn Kiếm Quy Tông tích phi kiếm, Hàn Băng Tâm Pháp tích hàn khí và Phệ Linh Đại Pháp hồi linh lực khi hạ quái.

Giữ Lạc Diệp, Tinh Xuyên và Dưỡng Tức nếu đã có. Ở cấp 5, thử cho Lạc Diệp chọn một nhánh gồm Phân Quang phóng ba đường kiếm khí, Huyết Ảnh hút máu hoặc Lôi Minh truyền sét sang ba mục tiêu. Kiểm tra chiêu lan không tự kích hoạt vô hạn. Thử trên bãi đông và boss đơn để từng nhánh có đất dụng võ.

Độ thuần thục đề xuất từ Nhập môn đến Tiểu thành 100 điểm, Đại thành 500, Viên mãn 2.000 và Hóa cảnh qua thử thách. Chỉ cộng khi chiêu có hiệu quả hợp lệ, kể cả hồi máu cho đồng đội bị thương.

## 10. Trang bị và săn đồ

Ưu tiên các ô đang có. Về sau cân nhắc mũ, quần, hộ thủ, nhẫn, dây chuyền. Mỗi ô cần vai trò riêng. Cho xem trước chênh lệch và hiệu ứng mất đi khi phá bộ.

| Phẩm chất | Màu | Dòng phụ |
|---|---|---|
| Phàm | Trắng | 0 |
| Hạ | Xanh lá | 1 |
| Trung | Xanh dương | 2 |
| Thượng | Tím | 3 |
| Cực | Cam | 4 |
| Tuyệt | Đỏ | 4 và hiệu ứng riêng |
| Tiên | Vàng kim | Cơ chế riêng |

Ví dụ hai thanh Thanh Vân Kiếm cùng loại. Thanh A có công 120, bạo kích 8%, tốc đánh 5%, xuyên giáp 10%. Thanh B có công 115, bạo kích 2%, tốc đánh 12%, hút máu 4%, sát thương boss 15%. Khi so sánh, hiển thị cả lợi ích theo tình huống. Mỗi món lưu giá trị đã sinh để đăng nhập lại không đổi thuộc tính.

Bộ Huyết Lang thử mốc 2 món tăng 8% tốc đánh, 3 món thêm 4% hút máu, 5 món kích Cuồng Huyết khi dưới 30% HP trong 8 giây, hồi 60 giây. Chỉ bật mốc 5 khi có đủ 5 ô mặc hợp lệ cùng lúc. Bản đầu nên thử mốc 2 và 3. Đồ thừa phân giải lấy nguyên liệu. Sau đó mới cân nhắc cường hóa, khảm, tẩy luyện, tinh luyện và kế thừa.

## 11. Cốc Lam Vụ • Vùng chơi đầu tiên

| Khu vực | Hoạt động |
|---|---|
| Thôn Thanh Trúc | Mộc Tâm, trả nhiệm vụ, cửa hàng, bàn rèn và lò đan |
| Rừng Lam Vụ | Săn sói, linh hồ, hái dược |
| Bãi Đá Cổ | Thạch yêu, khoáng sản |
| Đầm Độc Vụ | Độc chu, vùng độc |
| Kiếm Trủng | Kiếm pháp, boss ẩn |
| Bia Thử Mạch | Thử thách đột phá, bảo vệ bia |

**Lượt chơi kiểm chứng đầu tiên.** Mộc Tâm giao “Ba tiếng từ khe đá”. Đến Bia Thử Mạch đo dòng nước, hạ yêu thú, nhặt nguyên liệu, về nhận đồ rồi mở túi để so sánh. Sau khi đổi đồ, quay lại thử một tinh anh. Hái linh thảo, luyện Trúc Cơ Đan, xem điều kiện trong Đường tu và hoàn thành thử thách. Sau Trúc Cơ mở Tinh Xuyên và lối sang khu tiếp theo nếu đã sẵn sàng.

| Nguồn | Vật phẩm | Nơi dùng |
|---|---|---|
| Thanh Trúc Yêu | Trúc tâm | Luyện đan |
| Hắc Lang | Nanh sói | Rèn vũ khí |
| Thạch Yêu | Huyền thiết | Cường hóa |
| Độc Chu | Túi độc | Độc dược |
| Linh Hồ | Hồ hồn | Pháp bảo |
| Mộc Linh | Mộc tinh | Công pháp Mộc |
| Huyết Lang Vương | Đồ Huyết Lang | Ghép bộ |

Quái thường cung cấp vật liệu, tinh anh có chiêu riêng, biến dị thay đổi cách đối phó, quái hiếm có vật phẩm đặc trưng, thủ lĩnh bảo vệ khu vực. Boss khu vực, boss ẩn và boss thế giới có quy tắc tham gia riêng. Chỉ thêm nguyên liệu khi đã có nơi tiêu thụ.

Biến dị gợi ý gồm Cuồng bạo tăng tốc khi thấp máu, Thiết giáp tăng thủ, Hấp huyết hồi khi đánh, Phân thân ở 50% HP, Băng sương làm chậm, Độc thể để lại vùng độc và Linh hóa tăng vật liệu. Cho người chơi nhận ra biến dị bằng biểu tượng và tên trước khi giao chiến.

Ví dụ boss thử nghiệm Huyết Lang Vương báo vệt lao trước khi tấn công. Dưới nửa máu gọi sói nhỏ. Người chơi chọn dọn đàn hoặc tập trung vào boss. Đảm bảo vùng báo đòn khớp vùng gây sát thương, có lối né và không nhân đôi thưởng khi kết nối lại.

## 12. Bí cảnh và cơ duyên

| Bí cảnh | Thử thách | Thưởng |
|---|---|---|
| Vạn Yêu Tháp | Vượt tầng | Vật liệu cường hóa |
| Động Phủ Cổ Tu | Giải đố | Công pháp |
| Huyết Lang Động | Đánh boss | Trang bị bộ |
| Linh Dược Cốc | Thu thập | Dược liệu |
| Tâm Ma Cảnh | Đấu bản sao | Vật liệu đột phá |
| Thiên Lôi Trận | Né đòn, sinh tồn | Vật liệu luyện thể |
| Kiếm Trủng | Thử kiếm | Kiếm pháp |
| Vô Tận Bí Cảnh | Chống nhiều đợt | Xếp hạng và vật phẩm hiếm |

Trong bí cảnh ngẫu nhiên, sau tầng 3 thử cho chọn Thiên Lôi gọi sét mỗi 5 đòn, Huyết Tế giảm 20% máu tối đa đổi 40% sát thương hoặc Kiếm Trận tạo 2 phi kiếm. Hiệu ứng chỉ tồn tại trong lượt. Kiểm tra kết thúc, bỏ cuộc, mất kết nối và vào lại để không rò hiệu ứng sang thế giới thường.

Cơ duyên mẫu “Khe đá phía Đông” bắt đầu bằng dấu hiệu linh khí bất thường. Phá ấn có thể đánh thức yêu thú, quan sát giúp học trận pháp, dùng thần thức tìm đường ẩn, mời bạn mở thử thách nhóm hoặc ghi dấu quay lại. Lưu lựa chọn và trạng thái đã nhận thưởng.

Kho ý tưởng gồm lão giả truyền công, nhẫn chứa tàn hồn, động phủ cổ, linh thú bị thương, thiên thạch, linh dược nghìn năm, phong ấn, bái sư, đường hầm, bản đồ kho báu, thương nhân, hai cường giả giao chiến, truyền thừa kiếm tiên, bí cảnh trăng tròn và cứu NPC. Có manh mối hoặc cách tích lũy tiến độ cho phần thưởng quan trọng.

## 13. Nghề nghiệp và kinh tế

Vòng kinh tế gồm thu thập → chế tác → trao đổi → tiêu dùng khi thám hiểm → tiếp tục kiếm nguyên liệu. Bản đầu dùng linh thạch. Điểm cống hiến và điểm bí cảnh chỉ mở khi có cửa hàng hoặc phần thưởng tương ứng.

| Nghề | Đầu ra |
|---|---|
| Luyện đan | Đan hồi phục, đan đột phá |
| Luyện khí | Trang bị, pháp bảo |
| Phù sư | Bùa hỗ trợ, dịch chuyển |
| Trận pháp | Trận hỗ trợ và động phủ |
| Dược sư | Linh thảo, hạt giống |
| Khoáng sư | Quặng, huyền thiết |
| Ngự thú | Thức ăn, vật liệu tiến hóa |
| Giám định | Nhận diện vật phẩm cổ |

Thử trước với luyện đan và luyện khí. Chỉ khuyến khích chuyên môn hóa sâu khi lượng người giao dịch đủ lớn. Đảm bảo người chơi đơn vẫn có đường hoàn thành nhiệm vụ chính. Theo dõi linh thạch phát sinh từ quái, nhiệm vụ, bán NPC và lượng bị rút qua chế tác, nâng cấp, dịch chuyển, thuế. Chuyển tiền giữa hai người không làm tăng tổng cung. Lưu riêng giá trị giao dịch và phí.

Khi có server, xử lý giao dịch và tiêu hao tại nguồn dữ liệu có thẩm quyền. Kiểm tra túi đầy, hai thao tác đồng thời, gửi lại yêu cầu, ngắt kết nối trước khi nhận kết quả. Một giao dịch thành công chỉ trao vật phẩm và trừ phí một lần.

## 14. Mục tiêu sưu tầm và cộng đồng

- Linh thú có thể thu phục, ấp trứng, lên cấp, tiến hóa, học kỹ năng. Hỏa Hồ đánh diện rộng, Huyền Quy tạo khiên, Lôi Ưng hỗ trợ bạo kích, Thanh Xà gây độc, Bạch Hổ đánh vật lý, Linh Lộc hồi phục, Tầm Bảo Thử tìm nguyên liệu.
- Pháp bảo thay đổi cách đánh. Trấn Yêu Tháp khống chế, Sơn Hà Đồ tạo vùng tăng sức mạnh, Hấp Linh Châu hấp thụ linh lực, Huyền Thiên Kính tạo phân thân, Vạn Kiếm Hạp phóng kiếm, Càn Khôn Đỉnh hỗ trợ luyện đan, Độn Không Phù dịch chuyển.
- Động phủ có vườn, nơi nuôi thú, lò đan, bàn rèn, tụ linh trận, tọa thiền ngoại tuyến và nơi trưng bày chiến lợi phẩm. Cho phép mời bạn đến xem khi có hệ thống quyền.
- Tông môn có chức vụ, nhiệm vụ, cống hiến, kho, công pháp, công trình, boss chung và tranh linh mạch. Ưu tiên tổ đội nhỏ và bảo vệ Bia Thử Mạch khi máy chủ còn ít người.
- Hoạt động theo nhu cầu gồm bí cảnh tổ đội. Sự kiện ngẫu nhiên gồm yêu thú xâm nhập. Boss thế giới có nhiều khung giờ. Có thể thử thi luyện đan, tông môn chiến hằng tuần, đấu trường theo mùa. Tránh dồn thành danh sách việc bắt buộc mỗi ngày.
- Thành trấn và tân thủ an toàn. Bản đồ thường PK tự nguyện. Vùng tranh chấp báo trước quy tắc và nguy cơ mất vật liệu. Không để một nhóm độc chiếm đường đột phá.
- Có thể tự động hóa đánh quái thường, nhặt đồ và tọa thiền. Giữ quyết định về kỹ năng, cơ duyên, boss khó, bí cảnh đặc biệt và PK cho người chơi.

## 15. Trải nghiệm 30 phút và tuần đầu

| Phút | Trải nghiệm mong đợi |
|---|---|
| 0–3 | Di chuyển và gặp Mộc Tâm |
| 3–5 | Hạ quái đầu tiên |
| 5–8 | Nhặt, so sánh và mặc trang bị |
| 8–12 | Học hoặc thực hành Lạc Diệp |
| 12–15 | Đối đầu tinh anh |
| 15–20 | Chọn công pháp đầu tiên |
| 20–25 | Khám phá cơ duyên |
| 25–30 | Hạ boss và thấy mục tiêu kế tiếp |

Ngày 1 nhập môn và boss đầu. Ngày 2 thử công pháp, luyện đan và bí cảnh. Ngày 3 hướng đến Trúc Cơ và vùng mới. Ngày 4 ghép bộ hoặc thu phục linh thú. Ngày 5 tổ đội và tông môn. Ngày 6 boss chung và giao dịch. Ngày 7 thử thách khó hơn, chuẩn bị Kim Đan. Chỉ áp dụng các mốc đã có nội dung thực tế. Đây là kịch bản kiểm tra nhịp chơi, không khóa theo lịch.

## 16. Thứ tự triển khai

| Mốc | Phạm vi | Dấu hiệu hoàn thành |
|---|---|---|
| UI-01 | Bảng nhân vật | Qua mục 5, không thay đổi số liệu chiến đấu |
| P0a | Một nhiệm vụ, một bãi quái, một món đồ | Nhận, thay đồ, thấy tác dụng, vào lại còn đúng |
| P0b | Tinh anh, boss có báo đòn, hai công pháp | Cùng cảnh giới có hai lựa chọn hữu ích khi đánh đơn và đánh nhóm |
| P0c | Luyện đan cơ bản, Đường tu, đột phá | Tìm được mọi nguyên liệu trước cổng, phần thưởng không lặp |
| P1 | Bí cảnh, cơ duyên, đồ giám, chế tác sâu hơn | Có lý do quay lại bản đồ cũ và thử cách chơi khác |
| P2 | Linh thú, giao dịch, tông môn, động phủ | Kiểm tra quyền, đồng bộ, kinh tế và tải nhiều người |
| P3 | Lãnh địa và liên máy chủ | Chỉ cân nhắc khi có đủ cộng đồng và hạ tầng |

Quy mô tham khảo cho bản 0.1 mở rộng sau khi thử vòng ngắn gồm một bản đồ, 5 khu nhỏ cùng Bia Thử Mạch, 8 quái thường, 6 đặc tính biến dị, 4 tinh anh, 2 boss vùng, 1 boss ẩn, 8 kỹ năng, 10 công pháp, 25 mẫu trang bị, 15 dòng phụ, 3 bộ, 20 nguyên liệu, 10 công thức, 10 nhiệm vụ chính, 15 nhiệm vụ phụ, 10 cơ duyên, 2 bí cảnh và 20 thành tựu. Đây là kho công việc dự kiến, không phải điều kiện để phát hành thử.

## 17. Kiểm định thiết kế

| Câu hỏi | Cách đo | Hành động nếu kết quả kém |
|---|---|---|
| Người mới hiểu bảng nhân vật không? | Cho người thử tìm vật phẩm đang mặc, nguồn công và điều kiện đột phá mà không hướng dẫn | Quan sát điểm bấm sai rồi sửa nhãn hoặc bố cục |
| Đồ rơi có đáng nhặt? | Số người mặc món đầu / số người đã nhận món mặc được | Xem độ rõ của so sánh, điều kiện mặc, lợi ích thực |
| Boss có giá trị chơi lại? | Số người quay lại đánh lần hai / số đã hạ lần đầu, cùng cửa sổ theo dõi | Xem phần thưởng, đường quay lại và độ đa dạng |
| Có nhiều hướng xây dựng thực sự? | Tỷ lệ chọn công pháp và thời gian thắng theo cùng cảnh giới, trang bị, loại mục tiêu | Kiểm tra chênh lệch sức mạnh và độ khó tiếp cận |
| Người chơi mắc ở đâu? | Thời gian từ nhận đến hoàn thành từng bước, tỷ lệ rời theo bước | Tách lỗi thao tác, thiếu hướng dẫn và thiếu nguyên liệu |
| Kinh tế có ổn định? | Tổng phát hành, tiêu hao, số dư trung vị và giá vật liệu theo ngày | Kiểm tra nguồn phát hành bất thường trước khi tăng phí |
| Người chơi có quay lại? | D1, D7, D30 là tỷ lệ nhóm bắt đầu cùng ngày quay lại đúng ngày tương ứng | Chỉ so nhóm đã đủ thời gian quan sát, tách chủ động và treo máy |

Sự kiện gợi ý cho mốc sau gồm character_open, stat_detail_open, item_equipped, quest_step_completed, boss_attempt, boss_defeated, breakthrough_attempt và breakthrough_result. Nếu đã có hệ thống đo lường, tái sử dụng tên và quy ước sẵn có. Phân biệt lần thử với kết quả, tránh đếm trùng khi kết nối lại.

**Mẫu báo cáo bàn giao mỗi mốc** gồm mục tiêu, hiện trạng đã xác minh, thay đổi theo file, cách chạy, kết quả test, ảnh hoặc bằng chứng, phần chưa kiểm tra và việc tiếp theo có giá trị nhất. Nêu rõ đề xuất nào vẫn chỉ nằm trong tài liệu.
