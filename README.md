# Linh Khê Online

**Chơi thử UI-03, GFX-01 và P0b.1** trên nhánh `codex/playtest-ui03-p0b1`. Chạy `npm.cmd run playtest:p0b1` trong thư mục nhánh rồi mở [127.0.0.1:4178/?gfx=c](http://127.0.0.1:4178/?gfx=c). Tạo nhân vật thử riêng. Cảnh B và chiêu C xuất hiện ở Cốc Lam Vụ. Sau nhiệm vụ 03, có thể đổi công pháp ở Luyện Khí ngoài giao tranh. [Báo cáo tích hợp, ảnh và video](docs/ba/PLAYTEST-UI03-P0B1.md).

Giữ [P0b.1 riêng](docs/ba/P0B1-NGHIEM-THU.md) ở nhánh `codex/p0b-1-balance`. Hai worktree có thư mục lưu riêng và cùng dùng cổng 4178, chỉ chạy một bản trên cổng đó. Lệnh `npm.cmd run playtest:p0b` vẫn mở đối chứng trên 4175. `npm start` giữ cấu hình chính.

Game nhập vai tu tiên pixel 2D nhiều người chơi. Tuyến Phàm giới đi qua 11 vùng săn rộng 2.304 × 1.536 và hai bản đồ khu dân cư, với 24 nhiệm vụ chính và chín lượt thử thách cảnh giới. Bắt đầu tại Lam Vụ Thôn và đi tới Kiếp Phi Thăng.

**Hướng phát triển** theo [thiết kế Tu Tiên 2D](docs/Tu_Tien_2D_Agent.md). Xem [mốc hiện tại và tiêu chí nghiệm thu](docs/ba/LO-TRINH-PHAT-TRIEN.md) trước khi nhận việc. [Bảng kế hoạch dự án](KE-HOACH.md) ghi các chức năng đã có và phạm vi dài hạn.

[Cốt truyện chính · Dòng Nước Không Tên](COT-TRUYEN.md) ghi lại năm hồi và cách mở tuyến truyện tại Cốc Lam Vụ.

## Mở game

**GFX-01 tùy chọn.** Sau khi chạy máy chủ, mở [bản so sánh](http://127.0.0.1:4173/?gfx=compare) và tới thềm cống Cốc Lam Vụ. Nhấn **F8** để đổi Gốc → B → B + C. Trên cảm ứng, mở Đường tu và chọn ở cuối bảng. Dùng nhân vật Luyện Khí còn ba chiêu nhập môn. [Hướng dẫn, phim và kết quả đo](docs/ba/GFX-01.md) · [PixelFX và nguồn Three.js](docs/hinh-anh/GFX-01-PIXELFX.md). Truy cập đường dẫn thường để tắt thử nghiệm.

Chạy lệnh sau trong PowerShell rồi mở [Linh Khê](http://localhost:4173). Dự án dùng các module có sẵn trong Node.js 16.20 trở lên.

```powershell
Set-Location -LiteralPath 'D:\Linh-Khe-Online'
npm.cmd start
```

Nút **Thêm người chơi** mở một tab mới. Nhập hai đạo danh để thử hai nhân vật. Chọn **Tiếp tục** trên trình duyệt cũ để vào lại nhân vật đã lưu. Danh sách tiếp tục gắn với trình duyệt. Máy chủ lưu hồ sơ trong thư mục `.linh-khe` theo mặc định và đọc lại sau khi khởi động. Đặt `LINH_KHE_SAVE_DIR` khi cần dùng một thư mục dữ liệu khác.

Nếu cổng 4173 đang được dùng, chạy bản trên ổ D bằng cổng 4174 rồi mở [Linh Khê ở cổng 4174](http://localhost:4174).

```powershell
Set-Location -LiteralPath 'D:\Linh-Khe-Online'
$env:LINH_KHE_PORT = '4174'
npm.cmd start
```

Để chơi bằng hai máy cùng mạng nội bộ, chạy đoạn dưới thay cho lệnh trên. Trình duyệt của người thứ hai mở địa chỉ `LAN` mà máy chủ in ra. Dừng máy chủ bằng `Ctrl+C`.

```powershell
Set-Location -LiteralPath 'D:\Linh-Khe-Online'
$env:LINH_KHE_HOST = '0.0.0.0'
npm.cmd start
```

## Mở trong Codex

Chọn thư mục `D:\Linh-Khe-Online` làm thư mục gốc của project Local. [AGENTS.md](AGENTS.md) là điểm bắt đầu cho các lượt làm việc tiếp theo. Xem [kiến trúc](KIEN-TRUC.md) để tìm lớp code và [kiểm thử](KIEM-THU.md) để chạy kiểm tra trước khi bàn giao.

## Điều khiển

- `W A S D`, phím mũi tên hoặc chạm đất để di chuyển. Bấm vào quái để chọn mục tiêu.
- Mở **Nhiệm vụ** từ mục tiêu ghim dưới ảnh nhân vật hoặc từ biểu tượng cuộn giấy phía trên. Ghim mục tiêu để xem trên bản đồ. Nút **Chỉ đường** đưa nhân vật tới gần đích. Đến nơi, nhấn `E` hoặc bấm vào NPC, vật thể để làm bước tiếp theo. Nói chuyện với Mộc Tầm để bắt đầu.
- Đặt chuột trên bản đồ chiến đấu, lăn lên để phóng to hoặc lăn xuống để thu nhỏ. Các nút **−** và **+** dưới bản đồ nhỏ dùng chung bốn mức Rất rộng, Rộng, Vừa và Gần. Bấm tên mức để về **Rộng**. Trình duyệt nhớ góc nhìn đã chọn.
- Cột bên phải có bốn ô **Alt+1** đến **Alt+4**. Mặc định, ba ô đầu dùng chiêu ở phím `1`, `2`, `3` và ô cuối dùng Hộ Mạch Đan. Bấm nút chỉnh phía trên cột để chọn ô kỹ năng hoặc chức năng khác, rồi bấm **Lưu phím tắt**. Cấu hình lưu theo nhân vật trên trình duyệt này. Phím tắt theo đúng vị trí trên thanh dưới và dùng chung thời gian hồi. Rê chuột lên biểu tượng ở thanh dưới để xem tên chiêu.
- Dưới chân dung, viền xanh báo hiệu ứng có lợi, viền đỏ báo hiệu ứng bất lợi. Rê chuột hoặc chạm biểu tượng để xem chi tiết. Hộ thuẫn hiện lượng HP còn đỡ được và thời gian còn lại. Chọn quái để xem hiệu ứng của nó bên dưới thanh máu mục tiêu. Nút **Hồi máu** ở góc phải dưới dùng một Hộ Mạch Đan khi mất HP.
- Luyện Khí dùng bộ **Nhập Môn** gồm Lạc Diệp, Tụ Khí Chưởng và Dưỡng Tức. Khi mất máu, nhấn `3` để hồi ngay 50% HP tối đa với 20 linh lực, hồi chiêu 6 giây. Số xanh cho biết lượng HP thực nhận. Bấm **Đánh thường** hoặc giữ `Space` để đánh liên tiếp. Rời vòng nghỉ để chiến đấu.
- Sau Thử Mạch, dùng **Chọn đường tu** để xem biểu tượng và bộ chiêu của sáu phái. Xác nhận một lần ở Trúc Cơ để học ba chiêu riêng trên `1`, `2`, `3` và theo phái đó đến hết Phàm giới. [Bộ chiêu sau Trúc Cơ](docs/chien-dau/KY-NANG-SAU-TRUC-CO.md)
- **Nhân vật** (`C`) hiển thị trang bị, tu vi, sinh lực và linh lực. Chọn **Chiến đấu** hoặc **Tu luyện**, rê chuột hoặc chạm vào một dòng để xem chi tiết. Chọn ô trang bị để so sánh, thay, tháo hoặc **Nâng món này** trong Túi đồ. Khi đủ điều kiện, **Đột phá** mở hướng dẫn trong Nhiệm vụ. Đến bia và nhấn `E` để vào ải.
- **Túi đồ** (`I`) có tìm kiếm, bộ lọc, so sánh trang bị và dùng đan. Gặp thương nhân ở Lam Vụ Thôn hoặc Thành Vọng Tinh để mở mục **Giao dịch** và mua đan hay bán vật liệu.
- **Kỹ năng** (`K`) hiển thị tầm, linh lực tiêu hao, hồi chiêu và sức mạnh hiện tại theo chỉ số nhân vật. Có thể thi triển ngay từ bảng.
- **Bách khoa Quái** (`B`) lọc theo vùng và loại quái, tìm theo tên quái hoặc vật phẩm. Chọn quái để xem tỉ lệ, số lượng, điều kiện nhận thưởng và đường đến bãi săn.
- Bấm bản đồ nhỏ ở góc phải trên để mở **Bản đồ vùng**. Dãy biểu tượng bên cạnh mở **Chế tác**, **Đường tu**, **Bách khoa**, **Đạo hữu** và phiên chơi mới. Trên màn hẹp, bấm **Thêm** để mở dãy này. Bấm nút đóng hoặc `Esc` để quay lại điều khiển nhân vật. Nếu đang bị quái truy đuổi, rời giao tranh hoặc quay về vòng nghỉ rồi chuyển vùng. [Các bãi săn Phàm giới](docs/ban-do/PHAM-GIOI-MO-RONG.md)
- **Lam Vụ Thôn** và **Thành Vọng Tinh** là bản đồ an toàn riêng. Đi vào tâm cổng hoặc chạm cổng để nhân vật đi tới và tự sang bản đồ bên kia. Lam Vụ Thôn nối Cốc Lam Vụ. Thành Vọng Tinh mở ở Trúc Cơ và nối Trạm Tinh Môn.
- **Truyền Tống Trận** có dấu riêng trên bản đồ nhỏ. Đến gần và nhấn `E` hoặc chạm trận để mở bản đồ Phàm giới. Bấm trực tiếp lên dấu thành hoặc bãi săn đã từng ghé để dịch chuyển tới điểm nghỉ của vùng đó sau khi hết giao tranh. Vùng chưa khám phá hiện mờ và bị khóa theo từng nhân vật.
- Khung chat góc trái dưới có kênh **Vùng** để nhắn với người đang ở cùng bản đồ và kênh **Hệ thống** để đọc thông báo chơi. Bấm `Enter` trong ô nhập để gửi. Trên màn hẹp, bấm biểu tượng trò chuyện để mở khung.
- Quái rơi nguyên liệu, đan hoặc trang bị trên mặt đất. Bấm túi đồ rơi hoặc đứng gần và nhấn `E`. Mỗi người có đóng góp thấy phần của mình.

Tại **Lam Vụ Thôn** hoặc **Thành Vọng Tinh**, mở **Hành trình → Chế tác** hoặc bấm `E` tại lò để vào **Linh Lô**. Chọn Luyện đan, Rèn pháp khí hoặc Cường hóa, xem trước công dụng và chỉ số rồi mới xác nhận. Bấm **Tìm nguồn** để tìm đường từ thành tới điểm thu thập hoặc bãi quái. Sau Trấn cốc, Thợ Nêm mở **Khế Thử Lò** và có thể bù vật tư còn thiếu một lần. NPC có **!** khi có việc để nhận và **?** khi đã tới bước trả. Tề An ở Thành Vọng Tinh giao phụ tuyến **Tinh Sa Ký**.
- **Bạch Cốt Huyền Giao** canh Huyền Trì ở đông nam Cốc Lam Vụ. Rủ đạo hữu, quan sát ba pha và đánh khi giao hạ giáp. [Huyền Giao và tinh anh](docs/chien-dau/HUYEN-GIAO-VA-TINH-ANH.md)
- Mỗi vùng có một boss săn riêng, với cảnh giới đề xuất, hai pha và hai phần thưởng đặc trưng. Tại Cốc Lam Vụ, mở Bách khoa rồi tìm **Lam Giác Trạch Thú** để đi tới **Lam Trạch Đài**. [Boss từng vùng](docs/chien-dau/BOSS-TUNG-VUNG.md)
- 11 boss vùng có sprite pixel, tư thế giao tranh và hiệu ứng riêng. Khi qua pha hai, hình dạng boss đổi theo cơ chế của trận. [Hồ sơ sprite boss](docs/hinh-anh/SPRITE-BOSS-VUNG.md)
- Tại boss, quan sát hình báo trước khi đòn chạm. Với hình vành, đứng ở khe trong hoặc lùi hẳn ra ngoài. Với cú lao, bước ngang vệt rồi đánh trong nhịp sơ hở. [Nhiệm vụ và cơ chế từng đối thủ](docs/chien-dau/PHAM-GIOI-GIAO-TRAN.md)
- Khi viên mãn và hoàn tất chuỗi chính tuyến, tới đài của cảnh giới. Trong lượt đột phá cá nhân, rời vùng báo trước khi kiếp lực đánh xuống. Thất bại được thử lại và giữ tiến độ. [Tuyến cảnh giới Phàm giới](CANH-GIOI-PHAM-GIOI.md)

## Hồi I · Dòng suối chảy ngược

Dò tiếng gõ ở Bia Thử Mạch, tìm Thợ Nêm và chọn men bờ lau hoặc qua lối ngắn bờ đá. Ở van dưới, gài nêm, chờ gợn qua rồi thông mương theo hai nhịp. Khi Hàm Tỏa Sương Lang lao hụt và vòng đồng mắc, mở van giảm áp rồi phản công. Đọc thẻ ở cửa xả, vượt ba đợt Thử Mạch và trao thẻ cho Lam Độ ở Trạm Tinh Môn. [Hồ sơ Hồi I](docs/ba/HOI-I-VA-VONG-CHOI.md)

Sau Thử Mạch, mở **Nhiệm vụ** và chọn **Hộ Tống Dược Thuyền** khi ở Cốc Lam Vụ. Nhận Lệnh điều bến ở phía đông cổng về Lam Vụ Thôn, chọn bến cần cứu trước và lấy nêm, dây từ Thợ Nêm. Trong **Dưới cửa xả**, chọn né nước bên trái hoặc đánh Mộc Ảnh bên phải. Một người có thể giữ hai chốt lần lượt. Kéo thuyền ra khỏi dòng xiết, vượt hai pha của **Áp Lưu Thú** và bàn giao thuốc tại **Trạm Tế Dược**. Trạm mở việc **Tế Dược Tuần Canh** để săn quái thường và lấy nguyên liệu theo lượt. [Hồ sơ nhiệm vụ](docs/ba/PHAM-GIOI-MOT-NAM.md#gói-đầu-tiên-để-đo)

## Hồi II · Tọa độ bị xóa

Ở Trúc Cơ, gặp Lam Độ tại Trạm Tinh Môn. Đọc ba bia, nối lại tuyến qua bãi đá, hạ Thủ Lục Thạch Khôi và lấy sổ xả. Tại Bàn phân dòng, chọn đánh tín hiệu cho thuyền hoặc gia cố bến sơ tán. Cả hai cách đều chơi solo được. Sau khi báo lại Lam Độ, vượt ba nhịp Thiên Kiếp Kim Đan tại Đài Quan Lôi để mở Thôn Phàm Đăng. [Cốt truyện Phàm giới](COT-TRUYEN.md)

Sau khi chọn phái ở Trúc Cơ, về vòng nghỉ, mở **Kỹ năng** (`K`) và chọn số dưới chiêu đã học để gán vào phím `1`–`8`. Có thể mang tối đa **8 chiêu chủ động**. Đánh thường và nội tại có ô riêng. Ba ô đầu luôn có chiêu. Bấm ô trống để mở bảng gán, hoặc đổi chỗ hai chiêu đã mang. Mỗi phái có bốn chiêu chủ động ở Trúc Cơ. Kim Đan thêm một chiêu và mở nội tại. Kiếm Tu, Pháp Tu và Thể Tu có thể lấy Bí tịch từ bài tập solo tại Trạm rồi học ở Kim Đan. Trang Bí tịch ghi cách lấy và chiêu cần trang bị để dùng bản biến đổi. [Cây kỹ năng các phái](docs/chien-dau/VO-HOC-PHAM-GIOI/CAY-KY-NANG.md)

## Hồi III · Những người ngoài sổ

Từ Kim Đan, gặp Mộc Tầm ở Thôn Phàm Đăng. Lấy ba mẫu ở giếng, nhà bệnh và bến xóm. Ghìm lần lượt hai cọc đo ở Tam Lũng Điền, mở cửa thử xả rồi đánh Đăng Tâm Mộc Ảnh trong lượt cá nhân. Ghi tên Mộc Tầm vào sổ dân sinh trước khi mang kết quả tới Tạ Vọng.

Theo Nhiệm vụ sang Vực Cửu Triều và Hải Trạm. Ba chặng cấp đủ 1.160 tu vi. Đài Kết Anh dùng ba nhịp Giếng, Hiên, Thuyền và mở Ngoại Hải Thạch Than sau khi vượt ải. Toàn tuyến có thể chơi một mình. [Cốt truyện Phàm giới](COT-TRUYEN.md)

Mỗi phái học thêm một chủ động và một nội tại ở Nguyên Anh. Đến **Bia Truyền Thừa** ở Thôn Phàm Đăng để thử Thần thông. Trong bài tập, phím `5` tạm dùng Thần thông. Thực hiện đúng điều kiện và đánh trúng Ảnh Truyền Thừa để học vĩnh viễn. Sau đó, để trống ô `5` để dùng Thần thông hoặc gán chiêu khác vào ô này. **Kỹ năng** (`K`) chỉ đường đến bài tập và ba Bí tịch mới của Phù Tu, Trận Tu và Ngự Thú. [Hồ sơ Bí tịch và Thần thông](docs/chien-dau/VO-HOC-PHAM-GIOI/BI-TICH-VA-THAN-THONG.md)

## Hồi IV · Dấu chân trong sương

Ở Nguyên Anh, gặp Độ Phù tại Ngoại Hải Thạch Than. Ghim điểm Nguyên Anh ở Cọc đo rìa rạn và nối tới Mốc Thủ Ảnh. Lần hai dấu còn tiếng vọng sau khi sóng lặng. Phụ Miêu Hải Ảnh và Thạch Than Hải Vệ trong chính tuyến có lượt đánh cá nhân. Hai nhiệm vụ cấp đủ 1.210 tu vi để thí luyện tại Đài Thần Thức và mở Ẩn Vụ Linh Khê khi lên Hóa Thần. [Cốt truyện](COT-TRUYEN.md)

Mỗi phái học thêm một chiêu chủ động và một nội tại ở Hóa Thần. **Kỹ năng** (`K`) chỉ đường đến **Phản Ảnh Kiếm** ở Huyễn Ảnh Đài hoặc **Lạc Lôi Phân Giới** tại bài Hộ Đăng nâng cao ở Hải Trạm. Sau khi đã học truyền thừa và đạt Hóa Thần, đổi dị bản tại vòng nghỉ. Hai bản dùng chung ô `5` và thời gian hồi. [Võ học Phàm giới](docs/chien-dau/VO-HOC-PHAM-GIOI/BI-TICH-VA-THAN-THONG.md)

## Từ Ẩn Vụ Linh Khê đến hết Độ Kiếp

Dùng nhân vật Hóa Thần, mở **Nhiệm vụ** và gặp Thanh Khê tại Ẩn Vụ Linh Khê. Những dấu mạch tìm được ở Ngoại Hải dẫn qua năm vùng. Từng vùng cấp đủ tu vi để vượt ải bằng chính tuyến. Boss nhiệm vụ và các lượt đột phá có thể chơi một mình.

| Cảnh giới | Vùng | Công việc chính | Tu vi viên mãn |
| --- | --- | --- | ---: |
| Hóa Thần | Ẩn Vụ Linh Khê | Soi dấu mạch qua ảnh phản chiếu rồi mở đường tới Vô Khích. | 1.280 |
| Luyện Hư | Vô Khích Sơn | Đọc nhịp hai cửa, canh đúng thứ tự và giữ đường qua vách. | 1.380 |
| Hợp Thể | Hợp Lưu Sơn | Ghép các trận nhãn, chia linh áp và ổn định lối nước. | 1.480 |
| Đại Thừa | Thiên Môn Đài | Đọc nền đàn, gia cố trụ và chuẩn bị đường lui trước lôi kiếp. | 1.560 |
| Độ Kiếp | Lôi Tế Phong | Nối hai Trụ Hộ Lôi, giữ lối lên đàn và vượt Kiếp Phi Thăng. | 1.660 |

Mỗi phái học thêm một chủ động và một nội tại khi lên Luyện Hư, Hợp Thể, Đại Thừa và Độ Kiếp. Bốn dị bản **Hậu Thổ Trấn Mạch**, **Hồi Quang Phù Ấn**, **Lưỡng Nghi Hoán Vị** và **Thiên Phong Hồi Điêu** có nguồn solo trong bảng Kỹ năng. Đổi dị bản ở vòng nghỉ, giữ một ô `5` và dùng chung hồi chiêu với bản truyền thừa. [Hồ sơ võ học](docs/chien-dau/VO-HOC-PHAM-GIOI/BI-TICH-VA-THAN-THONG.md)

Qua Kiếp Phi Thăng, nhật ký ghi hoàn thành Phàm giới. Phi Thăng Điện và Thần Phần Vực hiện như dấu vết cho phần sau. [Cảnh giới Phàm giới](CANH-GIOI-PHAM-GIOI.md)

## Mã nguồn

Trong **Nhân vật → Thuộc tính**, **Chiến đấu** cho xem tỷ lệ bạo kích, chính xác, né và tốc đánh. **Ngũ hành** cho xem hệ bị khắc và kháng từng hệ. [Quy tắc PvE, tác dụng của cường hóa và kết quả thử sáu phái](docs/ba/THUOC-TINH-PVE.md).

`server.mjs` phục vụ giao diện, nhận thao tác và phát trạng thái qua SSE. `world.mjs` xử lý vị trí, chiến đấu và hồi sinh. `encounters.mjs` định nghĩa hình báo, nhịp ra đòn và sơ hở của boss. `campaign.mjs` điều khiển nhiệm vụ, trang bị và độ kiếp từ dữ liệu trong `campaign-data.mjs`. `saves.mjs` ghi hồ sơ nhân vật theo từng mã lưu.

**Vãn Triều** là người giữ thủy mạch của Linh Khê. Dáng nhận diện có nón mây gấp lệch như cánh diều, vai choàng hổ phách, áo chàm tím, ống đồng đo mực nước và đoản kiếm ngọc chẻ mũi.

Vãn Triều là hình nhập môn. Khi chọn đường tu, hình dáng, vũ khí và động tác đổi theo phái. Sprite và dữ liệu kết xuất nằm trong `public/art/` và `public/actor-art.mjs`. Quái dùng các họ tạo hình riêng của Linh Khê, với đặc trưng hình dáng, màu và chuyển động theo họ. [Hồ sơ tạo hình và prompt](docs/hinh-anh/SPRITE-PHAM-GIOI.md)

Nền Cốc Lam Vụ giữ vòng đá, suối và phế tích từ tranh gốc `public/valley-pixel.png` của Linh Khê. Phần mở rộng dùng cỏ, cây và đá lát từ cùng bức tranh để nối đường đến Gò Lân Giáp, Huyền Trì và Lam Trạch Đài. `public/terrain.mjs` dựng nền bằng Canvas 2D cho cả Cốc Lam Vụ và các vùng còn lại. Khung chơi và bản đồ nhỏ dùng chung nền đã dựng.

Chín NPC đầu có sprite pixel theo dáng và đạo cụ nghề. Atlas dùng chung khi họ xuất hiện ở nhiều bản đồ. [Hồ sơ NPC và câu lệnh tạo hình](docs/hinh-anh/SPRITE-NPC-KHU-DAN-CU.md)

Atlas `public/art/skill-icons.png` gồm 22 biểu tượng pixel tạo riêng bằng ImageGen, dùng chung giữa thanh chiêu, xem trước đường tu và bảng Kỹ năng. `public/pixel-effects.mjs` vẽ hiệu ứng theo chiêu và dữ liệu vùng trúng từ sự kiện chiến đấu.

Chọn **Tiết kiệm**, **Cân bằng** hoặc **Sắc nét** ở cuối bảng mở từ bản đồ nhỏ. Địa hình pixel được giữ trong bộ đệm giới hạn kích thước. Trình kết xuất cắt theo vùng camera và giảm hạt hiệu ứng ở chế độ Tiết kiệm.

**Nguồn bố cục màn chơi.** Ảnh tham khảo do người chơi cung cấp ngày 14/12/2026 gợi ý góc rộng, thông tin ở các góc và dải kỹ năng ở giữa cạnh dưới. Giữ nguyên địa danh, cảnh giới, chân dung, quái và bản đồ của Linh Khê. [Các biểu tượng pixel](public/hud-art.mjs) được vẽ riêng cho chức năng và trạng thái có thật trong game.

## Hiệu ứng chiến đấu PixelFX

Linh Khê dùng 58 hiệu ứng gốc PixelFX, gồm 61 đoạn hoạt ảnh khi tính cả các biến thể màu. Bộ này phủ kỹ năng Nhập Môn, sáu phái, võ học nâng cao, đòn quái thường, tinh anh và boss. Quái tan biến khi bị hạ. Quái và nhân vật có hiệu ứng riêng khi hồi sinh. Ánh sáng nhặt đồ theo độ hiếm chỉ hiện với người nhận. [Hồ sơ hiệu ứng và cách tạo lại atlas](docs/hinh-anh/PIXELFX-CHIEN-DAU.md) · [Giấy phép MIT](public/art/pixelfx-LICENSE.txt)

Đồ họa **Cân bằng** và **Sắc nét** dùng các atlas PixelFX. **Tiết kiệm** và cài đặt giảm chuyển động dùng hiệu ứng Canvas đơn giản.

**Trạng thái chiến đấu.** Phù Tu dùng Ly Hỏa Phù để Thiêu Đốt. Pháp Tu dùng Hàn Tinh Chỉ rồi Toái Tinh Lôi trên cùng mục tiêu để kích Hàn Ấn. Quái thường bị Băng Phong, tinh anh bị làm chậm, boss giữ nhịp ra đòn. Kiến Tâm Dược Trùng ở Đông Dược Điền báo trước vùng phun độc. Từ Kim Đan, mua **Giải Độc Đan** ở lò hoặc thương nhân và dùng trong Túi đồ. Ngự Thú có thể học **Độc Linh Ấn** từ nhiệm vụ **Dược Ấn Thử Độc** tại Bàn Đối Dược ở Thôn Phàm Đăng. Biểu tượng cạnh thanh máu hiện thời gian và số tầng. [Hồ sơ BA](docs/ba/TRANG-THAI-CHIEN-DAU.md)

<details>
<summary>Prompt của Cốc Lam Vụ, Vãn Triều và bộ sprite thử nghiệm ban đầu</summary>

**Vãn Triều.** Create a brand-new game character for the original 2D Vietnamese-inspired fantasy game Linh Khê. Deliver ONLY a transparent pixel art sprite atlas, 4 equal columns by 3 equal rows, exactly 12 sprites in strictly aligned cells, on a landscape 3:2 canvas. Facing RIGHT, seen from a top-down 3/4 gameplay camera with visible face. The character is a distinctive lean adult waterway keeper with pale cropped hair, a low asymmetrical woven reed cap folded into a sharp kite-wing rising on one side, a plum-ink indigo short coat with a single ochre amber half-cape fastened over ONE shoulder, a brass rain-gauge vial with bright aqua water clipped to the hip, thick ink-blue trousers, and a short jade water blade with two prongs and a clearly perforated droplet-shaped opening near its tip. The unique readable silhouette is the off-center folded reed hat, one angular yellow shoulder, and forked jade blade. Large readable pixel clusters and flat hand-placed pixel shading, crisp stepped edges, tightly controlled palette, sprite proportions adult, no ponytail, no scarf. Same costume and silhouette in every frame. Top row 4 subtle idle breath poses with planted feet. Middle row 4 clearly distinct walk poses with alternate leg extension and cloth bounce, foot level aligned. Bottom row 4 sword combat poses: lowered wind-up, sharp forward strike at full extension, cross-body follow-through, recovery back to guard. No slash effects that extend beyond the cell. Give every frame generous transparent gutters around blade and hat; fit the complete sprite inside its own cell, align feet along the same visual baseline and keep the body centered at the same ground point. No grids, dividers, lettering, borders, scenery, monsters, shadows, existing characters, or imitation of a known franchise.

**Bản đồ.** Original pixel art 2D wuxia multiplayer RPG overworld background, wide landscape 3:2. A distinctive bright midday jade terraced forest glade with a shallow turquoise stream only along the far-left edge, warm pale sandstone ruins and clusters of garnet-leaf plum trees on the far right, a subtle medallion of pale stone at the center on a mostly OPEN AND WALKABLE broad meadow. Near-top-down three-quarter game tile perspective, no horizon. Authentic handcrafted detailed 16-bit pixel art, deliberately crisp visible square pixel clusters, tight palette, opaque pixel edges, light golden bouncing sunlight, many small hand-placed leafy textures but large clean quiet green clearings in the inner 85%. Path crossing from lower center toward the upper right; connect top and bottom edges naturally. Elegant fairy fantasy tone. Game asset only; no characters, no enemies, no interfaces, no lettering, no borders, no gradients, no blurred painting or realistic rendering. Entire frame is an actual top-down game map.

**Sprite.** A transparent PNG sprite sheet for an original bright 16-bit pixel art 2D wuxia RPG. Exactly 4 equal columns and 4 equal rows across the square canvas, 16 individual sprites. Do not draw dividers, gridlines, labels, numerals, background or a floor. Each sprite fully isolated within its cell, vertically centered with plenty of clearance, feet aligned consistently in each row. Crisp visible pixel blocks, overhead three-quarter JRPG viewpoint, characters face to the right, strongly readable silhouettes. The same original hero in every cell of rows 1 to 3: young swordsman with dark high tied hair, cream tunic with red diagonal sash, deep jade/teal long jacket and silver straight sword. Row 1 four idle animation frames, breathing with small flutter of scarf and jacket. Row 2 four walk cycle frames with clearly alternating front and rear legs and bob, identical clothing and scale. Row 3 four fast sword swing poses from draw-back to extension to follow-through to recovery, NO attached spell trails. Row 4 monsters: first two cells the same silvery mist wolf with reddish tuft and alternate quadruped gait, last two cells the same green leaf spirit with two glowing eyes and alternating hover poses. No shadows outside subjects. No existing game characters, no text.

</details>
