# UI-03 · Đi theo thẻ nhiệm vụ

15/12/2026 · P0 trải nghiệm người mới · [Yêu cầu của chủ dự án](../game-design/UI-03_Huong_dan_nhiem_vu.md) · [So sánh ảnh](../hinh-anh/ui-03/index.html) · [Video 40,12 giây](../hinh-anh/ui-03/ui03.webm)

**Đã qua kiểm thử kỹ thuật, chờ quan sát người mới.** Ba nhân vật mới đi hết Gõ nhịp qua cống trên Chrome. Cả ba đều mở nhật ký **0 lần** trong hành trình. Việc chọn tuyến, chế tác và đánh quái do kịch bản kiểm thử bấm các nút giao diện. Không có lệnh tự đánh hay giải phù văn trong game. Chưa có số liệu từ người thật.

Nhánh `codex/ui-03-quest-guide` xuất phát từ GFX-01 `be0397acf3c1d6242d88443a85478705d9424dd6`, đã chứa P0b từ `ae49bd9`. Commit mã và công cụ thử là `c669d7311981fcba28df7e8985ad106d8e453930`. P0b.1 tại `ce00882` vẫn ở worktree riêng. Không gộp các nhánh và không thay đổi main.

## Cách dùng

- Nhấn thân thẻ hoặc nhãn vàng **Tự đi**. Cuộn thư bên phải và mục Nhiệm vụ trong menu vẫn mở nhật ký. Khi đi có thể bấm **Dừng** hoặc điều khiển tay.
- Khi đến nơi, đọc nhãn mới rồi nhấn để tương tác. Trên PC có thể dùng E. Tự đi dừng ở khoảng cách phù hợp, riêng cổng đi bộ dùng cơ chế qua cổng của máy chủ. Sau mỗi bước chờ thao tác mới. Khi người chơi đang giao tranh, máy chủ có thể từ chối về thôn. Đi vào vòng nghỉ và thử lại khi hết giao tranh.
- Khi gặp quái, nhấn **Chọn quái** rồi tự tung chiêu. Dấu thoi vàng, vòng chân và dấu trên bản đồ nhỏ chỉ đích cùng bản đồ. Mũi tên ở mép chỉ dùng cho đích ngoài khung cùng vùng. Khi khác bản đồ, thẻ cho biết tên vùng.
- Trong nhật ký, hành động nằm ngay dưới nhiệm vụ ghim. Gỡ ghim được giữ trong phiên. Mở Việc phụ để ghim mục khác, dùng Theo chính tuyến để quay về. Mô tả, manh mối, gợi ý và lịch sử mở theo yêu cầu.

## Hành trình không mở nhật ký

[Thôn](../hinh-anh/ui-03/1366-village.png) → [Hủy](../hinh-anh/ui-03/1366-cancel.png) → [Đến Thềm cống](../hinh-anh/ui-03/1366-arrived.png) → [Chọn Bàn Căn Mộc Ảnh](../hinh-anh/ui-03/1366-elite.png) → [Gạt Van phụ trên](../hinh-anh/ui-03/1366-valve.png) → [Máy chủ chuyển sang nhiệm vụ 05](../hinh-anh/ui-03/1366-completed.png).

| Khung nhìn và log | Xong 01 | Xong 02 | Chế tác 03 | Kiểm tra Thềm cống | Gạt van | Xác nhận đã sang 05 | Mở nhật ký |
|---|---:|---:|---:|---:|---:|---:|---:|
| [1366×768](../hinh-anh/ui-03/1366-journey.json) | 4,814 s | 13,012 s | 26,408 s | 32,119 s | 36,088 s | 37,113 s | 0 |
| [360×740](../hinh-anh/ui-03/360-journey.json) | 4,500 s | 12,143 s | 25,026 s | 30,074 s | 33,478 s | 34,228 s | 0 |
| [390×844](../hinh-anh/ui-03/390-journey.json) | 4,452 s | 12,195 s | 25,210 s | 30,278 s | 33,650 s | 34,437 s | 0 |

Thời gian cộng dồn từ khi HUD nhân vật mới đã hiện. Các cột thao tác ghi thời điểm gửi lệnh cuối của từng bước. Cột xác nhận gồm thời gian chờ, chụp ảnh sau khi nhận nhiệm vụ mới. Kịch bản có chủ đích dừng, quay lại thôn và thử thêm một lượt liền mạch. Đồng hồ video bắt đầu trước lúc tạo nhân vật. Không dùng thời lượng này để suy ra tốc độ học của người mới.

1. Gặp Mộc Tầm, kiểm tra Bia đá rồi quay lại báo. Tìm Thợ Nêm, [chọn Men bờ lau](../hinh-anh/ui-03/1366-choice.png), đưa qua Cọc trắng, đi qua cổng và gặp Mộc Tầm. Vị trí đón lại khi hộ tống gián đoạn lấy từ snapshot.
2. Gặp Bà Liên, hái lá, lấy Thanh Thiết rồi về bàn rèn. [Chọn rèn Phân Lưu Đoản Kiếm và xác nhận](../hinh-anh/ui-03/1366-forge.png). Đã thử riêng nhiệm vụ [Phù tín bờ lau](../hinh-anh/ui-03/390-runes.png), [mở gợi ý](../hinh-anh/ui-03/390-rune-hint.png) và trả ghim về chính tuyến, không gửi lệnh chạm một trong ba phù văn.
3. Từ thôn bấm đi, hủy ngay sau chuyển vùng rồi quay về thôn. Trên lượt đi liền mạch, một lần bấm thẻ phát đúng một lệnh chuyển vùng. Sau khi máy chủ xác nhận Cốc Lam Vụ, trình duyệt gửi đúng một đích đi bộ, dừng trong tầm và chờ bấm **Kiểm tra**. Chỉ có một lệnh tương tác với `them-cong`. Hai dấu gõ là lời kể, không có bước tìm hai vật.
4. Chọn mục tiêu cá nhân đúng ID. Trước khi kịch bản bấm kỹ năng, nhật ký lệnh ghi 0 chiêu. Lượt thành công có Dưỡng Tức, Tụ Khí Chưởng, Lạc Diệp và đánh thường. Sau khi hạ quái mới xuất hiện bước 3. Nhấn Gạt van một lần. Kiểm thẻ của nhiệm vụ 05. Cửa sổ nhật ký chỉ được kiểm riêng ngoài các lượt đo trên.

## Ma trận kiểm thử

| Ca kiểm | Kết quả | Bằng chứng và giới hạn |
|---|---|---|
| Hồi quy trước và sau | Đạt 72/72 tệp ở cả hai lần | [Log sau](../hinh-anh/ui-03/regression.txt), gồm P0b, Playtest, GFX-01, ải, chiến đấu, lưu, hộ tống, Linh Lô và kết truyện |
| Trạng thái thẻ và tuyến | Đạt | [Kiểm thử hàm](../../tests/quest-guide.mjs) cho vùng khóa, sai bước, đổi ID, chết, thử thách, chờ hồi, ảo ảnh, hết hạn và đứng yên. Không đuổi theo vô hạn |
| Nút, bàn phím và bố trí | Đạt trên ba khung | Vùng bấm thân thẻ rộng 193 px trên desktop, 164 px trên mobile. Nhật ký rộng 49 px, cả hai cao ít nhất 44 px. Đo khung giao nhau với bản đồ, Công pháp, so trang bị, chat, thanh kỹ năng, phím bên phải và thông báo tại 4 thời điểm. Kiểm Tab/Enter và E trên desktop, không hiển thị E trên cảm ứng. Bản hiện hành không có joystick riêng |
| Bấm liên tiếp, đổi ghim khi đang đi và điều khiển tay | Đạt | [Biên bản hai tab](../hinh-anh/ui-03/ui-checks3.txt). Giữ tạm yêu cầu đến máy chủ rồi gỡ ghim. Bấm di chuyển tay hủy đích cũ. Chạm lặp không gửi thêm tương tác hay chuyển vùng |
| Hủy xuyên bản đồ | Đạt | Cả trường hợp bấm Dừng khi lệnh chuyển vùng chưa tới máy chủ và sau khi đã sang vùng. Trường hợp đầu có 0 lệnh đi tiếp sau xác nhận |
| Hai tab cùng phòng và đồ họa | Đạt | Cả hai tab nhận cùng hai ID Chưởng tại mỗi kích thước. Tab phụ dùng Nhẹ, tab chính kiểm chuyển B, B+C, Gốc. Cùng lớp chỉ dẫn Canvas. Chưa đo lại hiệu năng GPU |
| Hộ tống, chế tác, quái và gợi ý | Đạt trong phạm vi đã chơi | [Việc phụ và phù tín](../hinh-anh/ui-03/ui-side-final.txt). Chạy bằng UI với lối bờ lau và rèn kiếm. Đường bờ đá và luyện đan không được quay lại trong đợt này |
| Video | Đạt | [Chrome đọc được 1366×768, 40,12 giây và tua được ở bốn mốc](../hinh-anh/ui-03/video-check.txt) |
| Điện thoại thật và 5 người chưa được hướng dẫn | Chưa đo | Hai kích thước dọc mô phỏng cảm ứng bằng Playwright trên Chrome 158.0.8127.108, không thay thế thử thiết bị hay quan sát người thật |

Trong thử nghiệm đầu, sói cắn lúc lấy Thanh Thiết làm máy chủ từ chối chuyển vùng. Đã đổi cách đi về thôn từ bãi săn qua cổng thật khi có cổng phù hợp, dọn hàng đợi khi bị từ chối và cho người chơi thử lại. Đã sửa trùng dấu chọn, vị trí cảnh báo và chiều cao thông báo khi có Công pháp cùng nút so sánh đồ. Một lượt quay thử không hồi máu bị hạ trước khi bấm van. Lượt quay bàn giao chủ động dùng Dưỡng Tức. Không thay HP, cân bằng hoặc hành vi quái. Các kiểm tra cuối bổ sung sau lượt quay gồm hủy khi bấm mục tiêu khác và xử lý đích đấu trường ẩn. Đã chạy hồi quy trên mã cuối.

## Nguồn và tệp

Tên, thứ tự bước, hội thoại và mục tiêu giữ từ [dữ liệu gốc Linh Khê](../../campaign-data.mjs) và [trạng thái máy chủ](../../campaign.mjs). Thẻ rút gọn dùng ID, số bước, loại và đích thực tế. Dấu thoi, mũi tên và nhãn là chỉ dẫn giao diện của Linh Khê theo UI-03. Không thêm tình tiết, nhân vật hoặc nội dung nhận là nguyên tác. Không sửa API, máy chủ, hồ sơ lưu, thưởng hay cơ chế chiến đấu.

- [quest-guide.mjs](../../public/quest-guide.mjs) tính hành động, đích, khóa bước và tình trạng tuyến. [game.js](../../public/game.js) kiểm lại trước thao tác, quản lý dừng, chuyển vùng và xác nhận.
- [index.html](../../public/index.html), [field-hud.css](../../public/field-hud.css), [quests.css](../../public/quests.css), [style.css](../../public/style.css) tách hai nút cùng cấp, sắp xếp nhật ký và HUD. [render.mjs](../../public/render.mjs) vẽ bằng camera hiện hữu.
- [tests/quest-guide.mjs](../../tests/quest-guide.mjs), [tools/ui03-browser.mjs](../../tools/ui03-browser.mjs), [yêu cầu UI-03](../game-design/UI-03_Huong_dan_nhiem_vu.md), [lộ trình](LO-TRINH-PHAT-TRIEN.md), báo cáo này và [ảnh, phim, dữ liệu quan sát](../hinh-anh/ui-03/index.html).

## Tái lập

Dùng thư mục gốc nhánh UI-03. `npm.cmd test` dùng Node 16.20.2. Bộ chạy trình duyệt dùng Node 24.22.1 với module Playwright, trình duyệt Chrome và FFmpeg của Playwright đã có sẵn. Mỗi lượt tạo máy chủ tạm qua loopback với P0b để kiểm bố trí nút Công pháp. Kết quả ghi dưới `.linh-khe/ui03`. Không chèn tiến độ vào hồ sơ. Ảnh trước chụp bằng `node tools/ui03-browser.mjs --before` với mã game ở be0397a và riêng tệp công cụ.

```powershell
git log -2 --oneline
git status --short
npm.cmd test
node tests/quest-guide.mjs
node tools/ui03-browser.mjs --video 1366
node tools/ui03-browser.mjs 360 390
node tools/ui03-browser.mjs --checks 1366 360 390
node tools/ui03-browser.mjs --side 390
```

Bản chơi thử cục bộ ở [127.0.0.1:4179](http://127.0.0.1:4179/) dùng cấu hình gameplay mặc định. Khi cần khởi động lại, dùng PowerShell trong worktree UI-03.

```powershell
$env:LINH_KHE_HOST='127.0.0.1'
$env:LINH_KHE_PORT='4179'
$env:LINH_KHE_SAVE_DIR=Join-Path (Get-Location) '.linh-khe/ui03-live'
node server.mjs
```

## Nghiệm thu người chơi thật

Chờ năm người mới chơi độc lập. Không hướng dẫn trước. Mỗi lượt ghi thời điểm từ khi hiện thẻ đến lúc tự bấm Tự đi, vị trí dừng, thao tác đầu tại Thềm cống, số lần mở nhật ký chỉ để tìm đường và số chạm nhầm. Ngưỡng đề xuất là ít nhất 4/5 tự tìm được Tự đi trong 10 giây và hiểu phải kiểm tra Thềm cống. Chưa có mẫu, chưa kết luận đạt ngưỡng.
