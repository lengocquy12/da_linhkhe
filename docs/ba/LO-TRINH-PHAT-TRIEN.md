# Lộ trình phát triển Linh Khê Online

**16/12/2026 · P0c đã có bản thử riêng.** Từ `main` và `v0.2.1-alpha` tại `267eb13`, chạy `npm.cmd run playtest:p0c` trên nhánh `codex/p0c-thu-mach`. Vào [4179 với B + C](http://127.0.0.1:4179/?gfx=c). [Biên bản P0c](P0C-THU-MACH.md) · [Ảnh trước/sau và video](../hinh-anh/p0c/index.html). Chỉ thử trên hồ sơ riêng, giữ 4178 làm đối chứng. Chờ quan sát người mới, chưa đưa P0c vào main, chưa triển khai P1.

**16/12/2026 · Đã nghiệm thu bản vá sau review 17958ca.** [Kết quả, ID quái và gói lệnh trước/sau](TRANH-MUC-TIEU.md) trên `codex/quest-target-race`. Bản vá đã tích hợp vào `main` tại `267eb13`. Tag `v0.2.0-alpha` giữ tại `6a31d0c`. Các mục dưới đây ghi lại bối cảnh ở từng lần bàn giao.

**16/12/2026 · Kiểm tra tranh quái trên nhánh thử riêng.** Từ `6a31d0c`, nhánh `codex/quest-target-race` đã sửa thẻ tuần canh thiếu mục tiêu, tuyến vẫn đi khi quái chết và thao tác chọn bị đổi khi thả nút. [Biên bản, ảnh, log và SHA](TRANH-MUC-TIEU.md). Máy chủ chơi thử 4178 tiếp tục chạy bản tích hợp cũ. Giữ luật chiến đấu và thưởng, chờ quan sát người thật trước khi quyết định tích hợp.

**15/12/2026 · Bản tích hợp chờ thử với người mới.** Nhánh `codex/playtest-ui03-p0b1` ghép UI-03, GFX-01 và P0b.1. Chạy `npm.cmd run playtest:p0b1` rồi vào [4178 với B + C](http://127.0.0.1:4178/?gfx=c). [Kết quả, giới hạn và phiếu quan sát](PLAYTEST-UI03-P0B1.md) · [Ảnh và video](../hinh-anh/playtest-ui03-p0b1/index.html). Các biên bản dưới đây ghi lại phạm vi từng nhánh trước khi tích hợp. Giữ `main` và cấu hình mặc định.

**15/12/2026 · UI-03, P0 trải nghiệm người mới.** Theo [đề nghị sau chơi thử](../game-design/UI-03_Huong_dan_nhiem_vu.md), ưu tiên đi từ thẻ nhiệm vụ và giữ quyền tương tác, chiến đấu, chọn lối của người chơi. [Biên bản kiểm thử](UI-03-NGHIEM-THU.md) và [so sánh trước/sau](../hinh-anh/ui-03/index.html) đã sẵn sàng trên nhánh riêng. Đang chờ kiểm điện thoại và quan sát 5 người mới. Bản này kế thừa GFX-01 và P0b. Nhánh thử P0b.1 vẫn tách riêng.

**15/12/2026 · GFX-01 trong cấu hình thử.** [Thềm cống Cốc Lam Vụ và ba chiêu nhập môn](GFX-01.md) dùng B cho môi trường và C riêng cho Tụ Khí Chưởng. [So ảnh và xem phim](../hinh-anh/gfx-01/index.html) · [Ứng viên PixelFX](../hinh-anh/GFX-01-PIXELFX.md). Giữ Canvas và PixelFX mặc định. Chưa mở thêm bản đồ, chưa thay đổi thứ tự các mốc gameplay.

**15/12/2026 · P0b.1 chờ nghiệm thu nội bộ.** Theo [mục 4 của review ae49bd9](../game-design/Linh_Khe_Review_ae49bd9.md), đã thử Tụ Phong bám một mục tiêu và Tán Vân có nhịp hai trên `codex/p0b-1-balance`. [Bảng trước/sau và cách chạy ở 4178](P0B1-NGHIEM-THU.md) ghi nhận đạt các ngưỡng mô phỏng mốc 03. Ưu tiên quan sát hai người thật, kiểm tra bất lợi khi đánh bầy của Tụ Phong và lượt đóng góp ở mốc 05–06. Giữ P0b ở 4175 làm đối chứng, chưa gộp vào main, chưa mở GFX-01 hoặc GD-05B trong đợt này.

**15/12/2026 · Playtest nội bộ và P0b / GD-02C.** Theo [review f4c58ce](../game-design/Linh_Khe_Review_f4c58ce.md), P0a, GD-05A và GD-01A đạt kỹ thuật, GD-02A đã đo đối chứng. [Bản thử riêng, số đo và việc tiếp theo](P0B-PLAYTEST.md) đã sẵn sàng cho quan sát. Chưa bật công pháp mặc định hay mở P0c.

Xem [đối chiếu và danh sách việc](GD-V1.md), [thời gian từng bước và ảnh P0a](P0A-TRANG-BI-DAU-TIEN.md), [ảnh UI-01](../hinh-anh/ui-01/README.md) và [thuộc tính PvE](THUOC-TINH-PVE.md).

## Cách dùng tài liệu

- [Thiết kế Tu Tiên 2D v1.0](../Tu_Tien_2D_Agent.md) là nguồn định hướng. Mục 2–5 đặc tả UI-01, mục 6–15 mô tả vòng chơi và hướng mở rộng, mục 16 quy định thứ tự, mục 17 hướng dẫn đo. [Ảnh hiện trạng](../images/hien-trang.webp) và [ảnh mục tiêu](../images/thiet-ke.png) minh họa hai trạng thái trang bị khác nhau. Để cập nhật thiết kế, đối chiếu bản Markdown và ảnh đã giải nén. Tệp ZIP là bản chuyển giao.
- Bảng dưới ghi mức độ đã có trong dự án. Khi giao việc, tra [kiến trúc](../../KIEN-TRUC.md), đối chiếu mã và ca thử rồi tận dụng phần đã chạy. Mốc có sẵn một số tính năng vẫn cần bằng chứng cho cả lượt chơi. Nếu chủ dự án đổi ưu tiên, cập nhật mốc đang làm và căn cứ ở đây.
- Giữ [quy tắc nguyên tác](../../QUY-TAC-NGUYEN-TAC.md), đường solo cho nội dung thiết yếu và quyền quyết định của máy chủ. Số trong ảnh, công thức thử, tên mẫu và quy mô 0.1 là giả thuyết. Mọi thay đổi về luật, giá, API hoặc dữ liệu lưu cần có việc triển khai và phép kiểm riêng.

## Thứ tự và điều kiện chuyển mốc

| Mốc | Đã có | Còn thiếu để nghiệm thu | Phụ trách chính |
| --- | --- | --- | --- |
| **UI-03 · P0** | Tự đi từ HUD, dừng và tiếp tục qua vùng sau xác nhận, đánh dấu mục tiêu, lời ngắn 01–04, nhật ký ghim. Kiểm ba khung, hai tab và hồi quy. | Đo tỷ lệ tự tìm thấy Tự đi trong 10 giây và hiểu thao tác tại Thềm cống. Mục tiêu 4/5 người mới. | Giao diện, QA, BA |
| **UI-01** | Đã triển khai bảng Nhân vật, năm ô đồ, sáu chỉ số cập nhật, Chiến đấu, Tu luyện và điều hướng theo trạng thái. Đã kiểm [sáu nhóm ca](../hinh-anh/ui-01/README.md). | Cảm ứng đã thử trên Chromium mô phỏng. Kiểm thêm trên thiết bị thật khi có. Chi phí vật liệu vào ải chưa áp dụng. | Giao diện, hình ảnh, QA |
| **Mở rộng PvE theo yêu cầu chủ dự án** | Máy chủ tính bạo kích, chính xác, né và Ngũ hành. Bảng có ba nhóm, tốc đánh theo phái và phần xem thêm. | Theo dõi chênh lệch khi săn quái máu thấp, thử thêm trang bị và cảnh giới cao. | Cân bằng, máy chủ, QA |
| **P0a** | [Đã nối hai nhánh kiếm và đan](P0A-TRANG-BI-DAU-TIEN.md), kiểm HP thực, mất phản hồi, gửi lại, khởi động lại và giao diện ở bốn kích thước | Đo với người chơi mới xem có tự mặc, dùng đúng lúc và hiểu tác dụng. Kiểm cảm ứng trên thiết bị thật. | BA, máy khách, máy chủ, QA |
| **GD-05A** | Đạt kỹ thuật, kế thừa P0a. Đã kiểm 05.01, trận Bàn Căn Mộc Ảnh, so sánh và nâng đồ nhập phái. | Đo tỷ lệ người mới dùng đồ. Tách UID và biên nhận dài hạn sang 05-B. | Máy chủ, UI, QA |
| **GD-01A** | Đạt kỹ thuật. Phản hồi tu vi thực nhận, bảy trạng thái chỉ dẫn, 24 tổ hợp qua chín ải, giữ hồ sơ v1. | Quan sát ở cổng, thời gian người thật thiếu tu vi, nguyên nhân bỏ cuộc. | Máy chủ, UI, QA |
| **GD-02A** | Đã đo gốc, A, B với 20 rồi 100 lượt mỗi trường hợp và săn 10 phút. Có 27 lượt thua bầy ở bản gốc. | Kiểm ở đúng bậc, nhiều kiểu di chuyển và trang bị trước khi đề xuất chỉnh luật. Giữ gốc. | Cân bằng, QA |
| **P0b / GD-02C** | [Đã triển khai trong Playtest](P0B-PLAYTEST.md). Nhập Môn, Tụ Phong, Tán Vân, kiểm solo và hai phiên. | Kiểm với người thật sau quan sát đồ đầu, đánh giá ngưỡng hạ cả bầy bằng một chiêu, nhịp đánh và đóng góp trước khi bật chính thức. | Cân bằng, nội dung, hình ảnh, máy chủ, QA |
| **P0c** | [Bản thử từ HUD đến chọn phái](P0C-THU-MACH.md), ba đợt nước, thử lại, 72/72 tuyến solo, hai ca dùng đồ, kiểm mất kết nối và hồ sơ v1. | Quan sát 5 người mới, mục tiêu ít nhất 4/5 tự tới bia, hiểu hai lần trúng và biết chọn phái. Kiểm cảm ứng trên máy thật. | BA, máy chủ, máy khách, QA |
| **P1** | Bách khoa, Linh Lô, nhiệm vụ phụ, Hộ Tống Dược Thuyền | Thử một lý do quay lại vùng cũ, một lựa chọn có hệ quả và một lượt bí cảnh có kết thúc rõ. Thưởng một lần, xóa hiệu ứng tạm khi rời. | Nội dung, cân bằng, máy chủ |
| **P2** | Chơi chung, chat khu, mua bán NPC, chiêu triệu hồi | Thiết kế sở hữu linh thú, tổ đội, giao dịch, tông môn, động phủ. Kiểm quyền, giao dịch đồng thời, khôi phục và tải trước khi mở rộng. | BA, máy chủ, QA |
| **P3** | Có thử tải nội bộ trên một máy | Lãnh địa và liên máy chủ chờ nhu cầu cộng đồng, thử tải dài, chiến lược đồng bộ và phục hồi. | Vận hành, máy chủ, QA |

Dùng mã mốc của bảng này khi giao việc. Chẳng hạn, P0 trong hồ sơ Linh Lô nói về đợt riêng của Linh Lô. Việc Linh Lô đã chạy chưa chứng minh P0a–P0c đã đạt.

### Phụ thuộc và ưu tiên sau đợt A

[Danh sách công việc v1.0](GD-V1.md) liên kết [GD-01](../game-design/GD-01.md), [GD-02](../game-design/GD-02.md) và [GD-05](../game-design/GD-05.md). P0b dùng 02-C để thử lựa chọn đầu game. P0c kế thừa thử ải 01-A. 01-B và 02-B là hai phép thử độc lập. Đánh giá P0b và P0c trước khi chọn luật chính thức. Nhánh đồ đi từ 05-B đến 05-C rồi 05-D, phải kiểm phục hồi trước khi thêm dòng phụ. Mỗi lần chỉ đo một thay đổi trên nền đối chứng đã biết.

## UI-01 · Các quyết định từ mã và hai ảnh

| Phần | Căn cứ | Quy tắc triển khai |
| --- | --- | --- |
| Khung bảng | [HTML](../../public/index.html), [điều khiển](../../public/game.js) với `openProfile`, [CSS](../../public/character-panel.css) | Giữ bốn tab và nút đóng ngoài vùng cuộn. Kiểm vùng cha vì khi chọn tab đã có thao tác đặt lại cuộn. Dùng hai cột 48/52 trên màn rộng, xếp dọc ở khoảng 770 px. |
| Nhân vật và trang bị | [Tên ô và hành vi](../../public/profile-panels.mjs) với `SLOT_NAMES`, `renderCharacter`, `openSlot` và [chân dung](../../public/render.mjs) | Dùng Vãn Triều khi nhập môn, atlas theo phái khi đã chọn. Bên trái là Binh khí, Pháp y, Linh hài. Bên phải căn giữa Ngọc bội và Pháp bảo bản mệnh, khóa pháp bảo trước Kim Đan. Chọn ô để xem đúng món trong Túi đồ và mở Nâng món này. |
| Sinh lực và linh lực | [Người chơi trong snapshot](../../world.mjs) và [thuộc tính](../../campaign.mjs) | Lấy `hp`, `maxHp`, `energy` từ người có ID bằng `scene.self`, `energyMax` từ `campaign.attributes`. `updateVitals` cập nhật riêng hai thanh. Khi thiếu số hiện tại, `vitalReading` chỉ ghi mức tối đa và ẩn thanh. |
| Thuộc tính | [Chỉ số và so sánh đồ](../../public/profile-panels.mjs), [kiểm thử](../../tests/character-stats.mjs) | Sáu trường hiện có là `maxHp`, `energyMax`, `power`, `defense`, `energyRegen`, `moveSpeed`. Giữ “Công kích thêm”, phòng ngự 0 và đơn vị gốc. Tách giải thích khỏi giá trị, dùng `base` và `gear` nếu có. Ẩn nhóm chưa có nguồn. |
| Tu vi và hành động | [Tiến trình](../../campaign.mjs) với `trialReady`, `startTrial`, [điều hướng](../../public/game.js) với `pathsRows`, `trialMarker` | Dùng `xp`, `cap`, `trialLocked`, `trial`, `pathAvailable` và `finished`. Đường tu hiện giúp chọn phái. Điều kiện còn thiếu nằm trong Nhiệm vụ. Dẫn đúng nơi, để tương tác tại bia bắt đầu ải. Không dùng nút xem điều kiện để gửi lệnh tiêu hao. |

Sau UI-01, chủ dự án giao bổ sung [thuộc tính PvE và kiểm cân bằng](THUOC-TINH-PVE.md). Dùng kết quả máy chủ thay cho số minh họa. Ô Nhẫn chưa có trong game. Phần hình ảnh ghi nguồn mẫu, chi tiết nhận diện và phần Linh Khê vẽ thêm trong [hồ sơ sprite](../hinh-anh/SPRITE-PHAM-GIOI.md).

## Vòng chơi thử tại Cốc Lam Vụ

### P0a · Một món đồ có tác dụng

1. Với nhân vật mới, đi từ **Lam Vụ Thôn** gặp **Mộc Tầm** (`moc-tam`), đo Bia Thử Mạch (`bia-da`) rồi về báo. [Ba tiếng từ khe đá](../../campaign-data.mjs) chỉ thưởng 100 tu vi và 15 linh thạch. Ghi thời gian từ lúc vào chơi tới món đầu tiên. Dùng hồ sơ đã qua `clv_main_02` để lặp nhanh ca dưới, ghi tách khỏi lượt người mới.
2. Trong **Dược mầm mùa ngược** (`clv_main_03`), gặp Bà Liên, thu mẫu, về bàn rèn. Rèn Phân Lưu Đoản Kiếm bằng 2 Thanh Thiết, 1 Lang Nha và 12 linh thạch. Xem chênh lệch trong túi. Khi ô binh khí trống, mặc kiếm tăng 9 Công kích thêm. So cùng tầng, cùng chiêu và cùng loại mục tiêu, tháo rồi mặc lại. Ghi riêng phần tăng do lên tầng.
3. Mô phỏng mất phản hồi sau khi rèn, gửi lại cùng mã thao tác, tải lại rồi khởi động lại máy chủ thử. Một giao dịch chỉ trừ tiền và vật tư một lần. Món đang mặc và tổng chỉ số đúng sau khi vào lại. Nếu chọn luyện Hộ Mạch Đan ở bước 2, thử mặc Lam Vụ Y từ thưởng `clv_main_04`.

Đối chiếu [Hồi I](../../tests/act-one.mjs), [Linh Lô](../../tests/linh-lo.mjs), [trang bị](../../tests/character-stats.mjs), [hồ sơ](../../tests/saves.mjs). [Ca P0a](../../tests/first-equipment.mjs) giữ nguyên từng hồ sơ xuyên suốt. [Phiếu bàn giao](P0A-TRANG-BI-DAU-TIEN.md) tách kết quả HTTP, giao tranh mô phỏng và Chrome tự động khỏi lượt người thật.

### P0b · Hai cách đánh có đánh đổi

Dùng **Bàn Căn Mộc Ảnh** và **Hàm Tỏa Sương Lang** để thử đọc đòn, né và phản công. [Định nghĩa giao tranh](../../encounters.mjs) và [thử hai phiên](../../tests/world-encounters.mjs) là điểm bắt đầu. Giữ bộ Nhập Môn gồm Lạc Diệp, Tụ Khí Chưởng và Dưỡng Tức theo [máy chủ](../../world.mjs). Tinh Xuyên là tên ở tài liệu cũ, chưa có trong bộ đang chạy.

- Chạy `npm.cmd run playtest:p0b`. Sau nhiệm vụ 03, mở Công pháp trong Đường tu. Đổi miễn phí ngoài giao tranh và ngoài ải, độc lập với kiếm hoặc đan. Lên Trúc Cơ chỉ xem lịch sử. [So sánh từng cặp cùng seed](P0B-CONG-PHAP.csv) gồm hai mức trang bị, bầy, boss và hai người. Tách khỏi [đo giữ tầm, né và hồi ở sáu phái](P0B-SAN.csv).
- Giữ sáu phái sau Thử Mạch, kể cả Trận Tu, và tối đa tám ô chủ động theo [võ học](../../martial.mjs). Bí tịch về sau chưa thay được hai lựa chọn đầu game. Chốt cách ghi công hồi máu và tạo khiên trước khi dùng chúng để tính thưởng hỗ trợ. Không mặc định người hồi máu đã được tính sát thương.

### P0c · Thử Mạch và mở Trúc Cơ

[Chính tuyến hiện tại](../../campaign-data.mjs) có sáu nhiệm vụ với tổng thưởng 100 + 150 + 220 + 210 + 270 + 290 = **1.240 tu vi**. Kiểm riêng thiếu nhiệm vụ, thiếu tu vi, sai vùng, đứng xa bia, đã sẵn sàng và đang trong ải. Đủ điều kiện thì tới đúng bia, vượt ba đợt, trúng hai đợt thì thử lại. Qua ải đến Thành Vọng Tinh, mở chọn phái. Ngắt trong ải và ngay sau khi thắng để kiểm tiến độ, thưởng và quyền thử lại.

[Quyết định P0c](../game-design/P0c_Thu_Mach_Truc_Co.md) giữ điều kiện trong [máy chủ](../../campaign.mjs). Không thêm Trúc Cơ Đan, không thu phí vào ải hoặc thử lại, không trừ Ấn Thử Mạch. Hộ Mạch Đan hồi tối đa 56 HP theo lượng thiếu. [Ma trận](../../tests/p0c-matrix.mjs) chạy lại toàn bộ đường solo với đồ nhặt ngẫu nhiên tắt. [Ca HTTP](../../tests/p0c-http.mjs) kiểm hội đủ điều kiện, thay phiên, mất kết nối và cấp vũ khí một lần. Mọi thay đổi cân bằng và nội dung quay lại vùng cũ vẫn chờ đánh giá.

## Đối chiếu phần mở rộng ở mục 6–17

| Mục | Tình trạng và bằng chứng | Khoảng trống hoặc quyết định cần thử |
| --- | --- | --- |
| 6, 11 · Vòng chơi và địa danh | **Một phần.** [Nhiệm vụ và điểm đến](../../campaign-data.mjs) đã nối thôn, bãi săn và bia. | Dùng tên và mã hiện có. Thôn Thanh Trúc, Mộc Tâm, Huyết Lang Vương, biến dị và bảng vật phẩm mẫu chưa thay các địa danh, nhân vật, boss trong game. Chỉ thêm vật liệu khi đã có nơi tiêu. |
| 7 · Chỉ số | **Một phần.** [Máy chủ](../../world.mjs) đang dùng phòng ngự trừ trực tiếp. | Mô phỏng riêng công thức K, tám thuộc tính gốc và tương khắc. Kiểm sát thương trực tiếp, định kỳ, chiêu nhiều hệ, hiệu ứng và thời gian hạ trước khi đổi công thức. |
| 8–9 · Tiến trình và công pháp | **Có tuyến chính.** [Chín ải Phàm giới](../../tests/campaign.mjs), [mở và gán chiêu](../../tests/martial-progression.mjs), [P0b thử riêng](P0B-PLAYTEST.md). | Cần đánh giá P0b và bản thử P0c với người mới trước khi xét bật rộng. Hệ thuần thục, nhánh Lạc Diệp, cảnh giới và phái bổ sung vẫn là đề xuất. |
| 10 · Trang bị | **Một phần.** [Đồ rơi](../../ground-loot.mjs), [Linh Lô](../../linh-lo-content.mjs), [lưu tiến độ](../../saves.mjs). | Trước khi thêm dòng ngẫu nhiên hoặc bộ đồ, chốt định danh từng món, cách lưu khi vào lại, đổi đồ cũ, kiểm số ô mặc hợp lệ và so phần hiệu ứng bị mất. |
| 12 · Bí cảnh, cơ duyên | **Có hoạt động riêng** như [Hộ Tống Dược Thuyền](../../tests/duoc-thuyen-quest.mjs). | Chưa có bằng chứng cho chuỗi bí cảnh ngẫu nhiên và cơ duyên nhánh như mẫu. Thử một lượt P1 có lựa chọn, bỏ cuộc, nối lại, chốt thưởng và dọn hiệu ứng tạm. |
| 13 · Nghề và kinh tế | **Một phần.** Đã có nghề chế tác, mua bán NPC và [mã giao dịch Linh Lô](../../linh-lo-ledger.mjs). | Theo dõi phát hành, tiêu hao, chuyển tiền và phí riêng. P2 cần kiểm quyền hai bên, sức chứa, tranh chấp và khôi phục nếu một bên mất mạng. |
| 14 · Cộng đồng | **Một phần.** [Chat khu](../../tests/hud-chat.mjs), [thưởng boss khi nối lại](../../tests/boss-reconnect-reward.mjs), [Bách khoa](../../public/bestiary.mjs). | Còn thiếu quy tắc sở hữu, đội và kho chung. Tách triệu hồi trong trận khỏi nuôi linh thú. Hoạt động nhóm, PK, tự động hóa và lịch sự kiện cần giữ đường solo và vùng an toàn. |
| 15–17 · Nhịp chơi và đo lường | **Chưa đủ dữ liệu.** [Kế hoạch một năm](PHAM-GIOI-MOT-NAM.md) ghi lượt đã biết đường. | Thiếu mẫu người mới và chuỗi đo xuyên hồ sơ. Dùng các mốc 5–8 phút mặc đồ, 25–30 phút gặp boss và tuần đầu để kiểm nhịp. Không áp khóa ngày, không suy thời lượng chơi từ thời gian chạy test. |

## Đo và bàn giao

- **BA và QA** ghi thủ công trước khi có hệ thống đo. Mỗi hàng gồm mã hồ sơ thử, mốc, lần thử, giờ bắt đầu và kết thúc, phút chủ động, thời gian chờ, săn lặp, bước vướng, kết quả và bằng chứng. Tách lượt mới với lượt đã biết đường, chơi đơn với chơi chung. Hỏi người mới chỉ ra món đang mặc, nguồn Công kích thêm và việc cần làm để đột phá.
- **Máy khách và máy chủ** đối chiếu tám sự kiện đề xuất ở mục 17 trước khi cài đo. Hiện chưa thấy đủ chuỗi này. Tách mở bảng, mở chi tiết, mặc đồ, hoàn tất bước, thử boss, hạ boss, thử đột phá và kết quả. Dùng mã lượt và mã thao tác để tránh tính trùng sau khi nối lại. Chỉ tính tỷ lệ mặc đồ trên người có món mặc được, tỷ lệ đánh lại trên người đã hạ lần đầu trong cùng cửa sổ quan sát. D1/D7/D30 chỉ dùng nhóm đủ thời gian theo dõi.
- **Cân bằng và QA** so lựa chọn theo cùng ngân sách, ghi ca thua và trường hợp không có lợi. Đích dài hạn giữ phân vị 25 đạt tối thiểu 260 giờ chủ động trên một nhân vật, một phái, có đường solo. Kiểm tải 1.000 người thực hiện riêng theo [hướng dẫn kiểm thử](../../KIEM-THU.md).
- **Người phụ trách mốc** cập nhật dòng ưu tiên đầu trang và bảng trạng thái khi có kết quả. Bàn giao mục tiêu, tệp thay đổi, cách chạy, bằng chứng trước/sau, kết quả, phần chưa đo và việc tiếp theo. Phân biệt kết quả đọc mã, tự động và chơi trên trình duyệt.

### Sổ bàn giao

| Ngày | Phạm vi | Kết quả | Việc kế tiếp |
| --- | --- | --- | --- |
| 14/12/2026 | BA, hình ảnh, cân bằng và QA rà tài liệu v1.0, hai ảnh, mã và ca thử hiện có | Đã đối chiếu 17 mục. Chưa nghiệm thu UI-01 hay các mốc gameplay theo tài liệu mới. | Giao diện và QA ghi ảnh gốc, trạng thái dữ liệu rồi triển khai UI-01. |
| 14/12/2026 | UI-01 · Giao diện, hình ảnh và QA | [Bốn cặp ảnh cùng nhân vật](../hinh-anh/ui-01/README.md), kiểm số liệu, trang bị, sáu phái, Thử Mạch, mất kết nối và giao tranh hai phiên. Giữ nguyên luật, API chơi và hồ sơ lưu. | P0a kiểm trọn lượt từ nhiệm vụ đến món đồ và sát thương với một nhân vật mới. |
| 14/12/2026 | Chủ dự án mở rộng phạm vi sau UI-01 | [Thêm thuộc tính vào giao tranh, đo 720 lượt trước và 720 lượt sau](THUOC-TINH-PVE.md). Mở rộng dữ liệu gửi cho máy khách. Giữ hồ sơ đã lưu. | P0a so sánh các đòn cùng điều kiện, ghi riêng đòn hụt, bạo kích và thuận khắc. |
| 14/12/2026 | P0a · Món đầu tiên theo [audit](../game-design/Linh_Khe_Audit_2026-12-14.md) | [67/67 tệp, 4 ca mất phản hồi, 2 lượt Chrome hai tab](P0A-TRANG-BI-DAU-TIEN.md). Kiếm đưa đánh thường từ 37 lên 44 và Lạc Diệp từ 58 lên 67 HP thực mất. Đan hồi tối đa 56. Mặc áo giảm sát thương một cú cắn từ 10 còn 8. | Quan sát 5–8 người chưa biết đường, đo thời gian tự mặc hoặc dùng món và thử thiết bị thật. Chưa chuyển mốc. |
| 14/12/2026 | P0a và GD-05A | Kiểm lại 67/67, so sánh Bàn Căn Mộc Ảnh hai trạng thái, xem trước tỷ lệ PvE và nâng vũ khí công 0. | [Đo với người chơi mới](GD-V1.md). |
| 14/12/2026 | GD-01A | 68/68, 24/24 hành trình, 81 mốc tầng, thay phiên và kiểm giao diện. [Kết quả](GD-V1.md). | Đo GD-02A, chưa mở Ôn mạch hoặc giảm thưởng. |
| 14/12/2026 | GD-02A | [69/69 tệp, 12.600 trận xác nhận, 18 lượt săn, 27 tử vong ở bầy gốc](GD-V1.md). Hai lượt Chrome hai tab đối chiếu HP và vào lại. | Giữ gốc, kiểm người thật, xem lại bầy Phù Tu và Trận Tu. Chưa đưa A/B lên máy chủ. |
| 15/12/2026 | Playtest, bổ sung P0a, 02-A và thử P0b / 02-C | [71/71 tệp, 24 hành trình, 27 seed tái hiện, 120 lượt săn và so công pháp](P0B-PLAYTEST.md). Chrome hai tab ở bốn kích thước. Máy chủ chính giữ cấu hình cũ. | Quan sát 5–8 người mới, bổ sung máy cảm ứng thật. Đánh giá giá trị của kiếm khi công pháp cùng mở, rủi ro hạ cả bầy và chia công trước quyết định phát hành. |
| 15/12/2026 | GFX-01 · thử B và B + C | [72/72 tệp, 216 phép đo camera, hai phiên tự động, đo solo và phát lại 12 nhân vật](GFX-01.md). Đã có video và số đo thô. | Giữ công tắc riêng. Thử điện thoại và máy yếu thật, đánh giá độ rõ khi né và bấm van. Chưa xác nhận 60 FPS ổn định. |
| 15/12/2026 | UI-03 · P0 hướng dẫn nhiệm vụ | [72/72 tệp, ba hành trình tự động từ nhân vật mới đến hết Gõ nhịp qua cống, 0 lần mở nhật ký tìm đường](UI-03-NGHIEM-THU.md). [Video](../hinh-anh/ui-03/ui03.webm). | Chờ nghiệm thu người thật và điện thoại thật. Ghi điểm dừng, số lần mở nhật ký và chạm nhầm. Chưa gộp main. |
| 15/12/2026 | P0b.1 · thử riêng ở 4178 | [72/72 tệp, 144.000 trận, 24.000 cặp Nhập Môn giống hệt, Chrome và Edge](P0B1-NGHIEM-THU.md). Mốc 03 đạt ba thứ tự với chênh lệch trắng lượt 0 điểm phần trăm. | Chờ người thật và thiết bị thật. Kiểm mức phạt đánh bầy, tranh bãi mốc 05–06 và khả năng đọc nhịp 390 ms. Giữ nguyên main. |
| 15/12/2026 | UI-03 + GFX-01 + P0b.1 · 4178 | [73/73 tệp, 100/100 seed Kính Khôi, 144.000 trận, ba hành trình tự động không mở nhật ký](PLAYTEST-UI03-P0B1.md). Sửa vòng báo và nhãn công pháp ở B + C. | Quan sát 5 người mới, đặt ngưỡng 4/5 tự tìm Tự đi trong 10 giây và biết bấm Kiểm tra. Ghi riêng chạm nhầm, mở nhật ký, số lần bị hạ và tranh bãi mốc 05–06. Chờ nghiệm thu trước khi gộp. |
| 16/12/2026 | UI-03 · Cốc Lam Vụ, nhánh thử từ 6a31d0c | [73/73 tệp, 12 lượt Chrome hai phiên, 6.000 lượt mô phỏng](TRANH-MUC-TIEU.md). HUD đổi đúng trong bản cập nhật đầu khi có quái thay thế. Đối chiếu XP, tiến độ, bãi trống và tinh anh riêng. | Chưa đưa lên 4178 hoặc main. Quan sát người mới nhận biết mục tiêu khác, thử điện thoại thật và mạng trễ. |
| 16/12/2026 | UI-03 · sửa thao tác giữ nút và kiểm thử rơi đồ | [35bceb9 · 73/73 tệp, 18/18 ca Chrome, 100 lần kiểm hai ca rơi đồ, 6.000 lượt khớp đối chứng](TRANH-MUC-TIEU.md). | Chờ duyệt trước khi fast-forward. Chưa kiểm người chơi và cảm ứng thật. |
