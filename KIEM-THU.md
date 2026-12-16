# Kiểm thử Linh Khê Online

## Bản chơi thử chung ở 4178

Chạy từ gốc worktree `codex/playtest-ui03-p0b1`. [Biên bản và log](docs/ba/PLAYTEST-UI03-P0B1.md) phân biệt phiên cục bộ có lưu với những lượt chạy trên cổng tạm. Để thử trực tiếp, chạy `npm.cmd run playtest:p0b1` rồi mở [bản B + C](http://127.0.0.1:4178/?gfx=c). Trình duyệt cần WebGL2 để xác nhận C.

Các lệnh trình duyệt bên dưới cần Node có Playwright, Chrome và Edge. Để ghi video cần FFmpeg của Playwright. Chỉ lệnh `--live` dùng máy chủ 4178 đã mở và tạo hai hồ sơ thử. Những lệnh còn lại dùng máy chủ tạm, lưu bằng chứng ở `.linh-khe/ui03-p0b1/`. Bỏ `--combined` để dùng lại bài thử của từng nhánh gốc.

```powershell
npm.cmd test
node tools/ui03-browser.mjs --live --checks 1366
node tools/ui03-browser.mjs --combined --video
node tools/ui03-browser.mjs --combined --checks
node tools/ui03-browser.mjs --combined --side 390
node tools/p0b1-browser.mjs --combined
node tools/p0b1-browser.mjs --combined --pixel
node tools/gfx-check.mjs
node tools/act-two-seeds.mjs
node tests/p0b1-balance.mjs --confirm
node tests/p0b1-balance.mjs --p0b1 --confirm
node tests/p0b1-acceptance.mjs
```

Để chẩn đoán riêng, chạy `node tests/act-two.mjs --seed=8 --control` ở vị trí cũ rồi bỏ `--control` để so với vị trí mới. `node tools/act-two-seeds.mjs --control` chạy lại đối chứng cũ từ seed 0 đến 99. Hai lệnh đối chứng này chủ đích tái hiện lỗi và trả mã khác 0 khi bắt gặp lỗi, nằm ngoài `npm.cmd test`. Dòng JSON khi hết hạn ghi HP, vùng tia, số đòn trúng và tiến trình.

## Kiểm tra GFX-01

`npm.cmd test` gồm [đối chiếu GFX với cùng seed](tests/gfx-01.mjs). Các lệnh tùy chọn bên dưới cần Chrome và Node có thể nạp Playwright qua `require` (đã thử Node 24.22.1, Playwright 1.62.1). Quay phim cần FFmpeg của Playwright. Mỗi lệnh mở máy chủ loopback cổng tạm. Chạy tuần tự, không đo lúc đang quay phim. Kết quả ở `.linh-khe/gfx/`.

```powershell
node tools/gfx-check.mjs
node tools/gfx-live.mjs
node tools/gfx-bench.mjs
node tools/gfx-bench.mjs --measure
node tools/gfx-bench.mjs --measure --crowd --once
```

Theo thứ tự, các lệnh đo camera và dự phòng, chơi hai phiên có video, chụp cùng góc, đo ba lượt mỗi chế độ, rồi đo thêm một lượt mỗi chế độ với 12 nhân vật. Bỏ `--once` để lặp đủ ba lượt cảnh đông. Chế độ `--quick` chỉ để rà nhanh. [Dữ liệu và quy trình](docs/ba/GFX-01.md).

## Hồi quy chung

**P0b.1** có kiểm thử chức năng trong `npm test`. Xem [lệnh chạy hai ma trận 100 seed, đối chiếu kết quả và kiểm Chrome cùng Edge](docs/ba/P0B1-NGHIEM-THU.md#tái-lập). Chạy riêng các phép đo này trong worktree thử nghiệm.

Chạy từ thư mục dự án bằng Node.js 16.20 trở lên. Bộ kiểm thử dùng thư viện chuẩn Node.js.

```powershell
Set-Location -LiteralPath 'D:\Linh-Khe-Online'
npm.cmd test
```

## Playtest và P0b / GD-02C

Xem [hướng dẫn chạy nhóm đối chứng, dữ liệu cần giữ riêng, kết quả và ảnh](docs/ba/P0B-PLAYTEST.md). Hai bài `tests/p0b.mjs` và `tests/playtest.mjs` nằm trong `npm.cmd test`. Lệnh đo dài chạy riêng ở thư mục gốc.

```powershell
node tests/gd01-matrix.mjs
node tests/pve-balance.mjs
node tests/pve-balance.mjs --boss
node tests/gd02-balance.mjs --confirm --raw
foreach ($policy in 'close','range','dodge','sustain') {
  node tests/gd02-balance.mjs --base --seeds=100 --raw --policy=$policy
  node tests/gd02-balance.mjs --replay --policy=$policy
  node tests/gd02-balance.mjs --base --farm --seeds=5 --policy=$policy
}
foreach ($quest in 3..6) {
  node tests/p0b-balance.mjs --confirm --raw --quest=$quest
}
node tests/p0b-balance.mjs --confirm --raw --quest=3 --conserve
```

Vào thử bằng hai tab với hồ sơ mới, chọn hai công thức khác nhau, so bảng Đường tu khi chưa và đã mặc kiếm. Đổi công pháp, cùng đánh một Lang Sương, so HP theo cùng ID và đăng nhập lại. Kiểm nút bị khóa khi giao tranh, kết thúc ải chỉ còn lịch sử. Lặp lại trên màn hình nhỏ. Trên máy chủ mặc định, xác nhận không có lựa chọn sớm hoặc ghi sự kiện Playtest.

## UI-01

Phiếu nghiệm thu cho [bảng Nhân vật, mục 2–5](docs/Tu_Tien_2D_Agent.md) theo [lộ trình chung](docs/ba/LO-TRINH-PHAT-TRIEN.md). Đây là các ca cần chạy khi triển khai. Dùng máy chủ và hồ sơ thử riêng. Kho hiện có `npm.cmd start` và `npm.cmd test`. Đối chiếu [package.json](package.json) nếu quy trình dựng thay đổi.

| Ca | Thao tác | Đạt khi |
| --- | --- | --- |
| 01 · Bố cục | Chụp trước và sau cùng nhân vật, cùng trang bị và tiến độ tại 1366 × 768, 1024 × 768, 770 × 803 và 390 × 844. Thử đạo hiệu dài có dấu và số lớn. | Tên đủ khi mở. Trên máy tính hai cột, ở 770 px và điện thoại khối nhân vật nằm trên. Không cuộn ngang, tiêu đề và nút đóng luôn dùng được. |
| 02 · Điều khiển | Cuộn tới cuối, chuyển cả bốn tab, đóng, mở lại. Thử chuột, bàn phím, Escape, chạm, mở rồi đóng chi tiết, tắt chuyển động. | Focus về nút mở. Lúc thao tác trong bảng không chạy, đánh hoặc dùng chiêu. Nội dung cuộn độc lập, tên không bị che. |
| 03 · Dữ liệu | Đối chiếu sáu thuộc tính với snapshot. Thử phòng ngự 0, HP bị thương, MP cạn, hồi khi bảng đang mở, thiếu số hiện tại, đang tải và mất mạng. | Hai thanh khớp HUD. Có số tối đa thì ghi rõ tối đa, thiếu số thì không giả đầy. Chi tiết hiện đúng nguồn, không cộng lại tổng, không mất focus khi số đổi. |
| 04 · Hình và trang bị | Kiểm Nhập Môn và sáu phái. Thử ô trống, không có món hợp lệ, đã mặc, khóa pháp bảo trước Kim Đan, so sánh, thay, tháo, nâng tại nơi cho phép. | Đúng nhân vật, chân đứng trên trận pháp, năm ô thật. Trạng thái khóa có lý do. Đổi qua lại và đăng nhập lại không cộng dồn. |
| 05 · Tu vi và ải | Thử chưa đủ tu vi, đủ nhưng còn nhiệm vụ, đã sẵn sàng ở xa và gần bia, đang trong ải, hoàn tất Phàm giới. Mở Đường tu, xem điều kiện và thử nhấn liên tiếp. | Chọn phái và xem điều kiện dẫn đến đúng nơi. Xem điều kiện không tiêu đồ, không tự mở ải. Nếu chưa có chi phí vật liệu thì ghi ca thiếu vật liệu là chưa áp dụng. |
| 06 · Khôi phục | Mô phỏng mất phản hồi, nối lại trong và sau ải. Sau khi đóng bảng, cho hai nhân vật cùng phòng tung chiêu. | Không trừ phí hay cấp thưởng lặp. Giữ quyền thử lại hoặc kết quả đã chốt. Hai tab thấy cùng mục tiêu và kết quả giao tranh. |

Ghi kết quả từng ca và kích thước đã thử, bằng chứng, lỗi tái hiện và phần còn thiếu. `tests/character-stats.mjs` kiểm số liệu. Bố cục, cảm ứng, focus và nhịp cập nhật cần bằng chứng từ trình duyệt. Xem [kết quả UI-01 ngày 14/12/2026](docs/hinh-anh/ui-01/README.md).

## Kiểm thử tự động

Phần [thuộc tính PvE](docs/ba/THUOC-TINH-PVE.md) có ca hồi quy `tests/pve-attributes.mjs` trong `npm.cmd test`. Chạy thêm `node tests/pve-balance.mjs` và `node tests/pve-balance.mjs --boss` để so thời gian hạ mục tiêu và HP mất của sáu phái.

| Tệp | Điều kiện đạt |
| --- | --- |
| `tests/combat-status.mjs` và `tests/status-progression.mjs` | Nhịp Thiêu Đốt, tầng Độc, phản ứng Hàn Ấn theo cấp quái, Giải Độc Đan, nguồn Bí tịch solo và dữ liệu trạng thái trong snapshot nén. |
| `tests/motion.mjs` | Con trỏ đổi đúng tọa độ khi camera bám nhân vật, khung đứng, đi và đánh thay đổi đúng |
| `tests/entrance.mjs` | Đứng trong vòng nghỉ không bị quái gây sát thương |
| `tests/combat.mjs` | Hai người góp sát thương cùng nhận kinh nghiệm, quái hồi sinh với ID mới và đầy HP |
| `tests/basic.mjs` | Đánh thường lấy đà trước khi trừ HP. Hai phiên thấy cùng lần trúng. Giữ phím đánh liên tiếp và dừng đúng lúc. |
| `tests/encounters.mjs` và `tests/boss-world.mjs` | Hình báo, khe né, chuyển pha và cửa sổ phản công của boss. Hai người thấy cùng cảnh báo, người né tránh được sát thương. |
| `tests/loot-world.mjs` | Đồ rơi riêng theo người góp công. Quyền nhặt, khoảng cách, nhặt một lần và hết hạn. |
| `tests/pixelfx.mjs` | Khung ảnh nằm trong atlas. Sáu phái, các loại quái và boss dùng đúng hiệu ứng. Vùng né, hiệu ứng chết, hồi sinh và ba màu nhặt đồ hoạt động kể cả khi cần dùng hình thay thế. |
| `tests/boss-reconnect-reward.mjs` | Người đủ đóng góp nhận phần thưởng boss riêng khi ngắt ngắn lúc boss gục. Đối chiếu người dưới ngưỡng, quyền nhặt và nhận thưởng một lần. |
| `tests/world-encounters.mjs` và `tests/world-boss-live.mjs` | Đòn tinh anh, 3 pha Huyền Giao, hộ giáp và phản công, hai người nhặt thưởng riêng, boss hồi sinh với ID mới. |
| `tests/regional-encounters.mjs` và `tests/regional-world.mjs` | Có đủ 11 boss vùng và 44 đòn. Hai nhân vật ở cảnh giới đề xuất vượt cả hai pha và nhặt được chiến lợi phẩm riêng. |
| `tests/boss-animation.mjs` và `tests/boss-atlases.mjs` | 11 atlas PNG riêng. Khung lấy đà, xuất chiêu, thu thế và đổi pha theo snapshot và sự kiện từ máy chủ. |
| `tests/bestiary.mjs` và `tests/bestiary-ui.mjs` | Bảng rơi khớp với máy chủ, gộp đúng xác suất của các lượt độc lập và tìm theo tên quái hoặc vật phẩm. |
| `tests/character-stats.mjs` | Trang bị và tháo vũ khí cập nhật chỉ số, thông số kỹ năng và sát thương gây ra. |
| `tests/quest-mechanics.mjs` | Giải dấu theo thứ tự, giữ nhịp có thể thử lại và ghi đúng đòn phản công theo nhiệm vụ. |
| `tests/escort-reconnect.mjs` | Tải lại giữa Trấn cốc giữ nguyên bước nhiệm vụ và trả chỉ dẫn đón Thợ Nêm khi ông đang đợi. |
| `tests/duoc-thuyen-world.mjs`, `tests/duoc-thuyen-quest.mjs` và `tests/duoc-thuyen-combat.mjs` | Hồ sơ đã qua Thử Mạch nhận việc, hai nhánh giữ tiến độ riêng và thưởng một lần. Áp Lưu Thú đổi hướng nước ở 55% HP và có cách né solo trong cả hai pha. |
| `tests/online.mjs` | Hai phiên thấy chung vùng, nhìn thấy di chuyển và nhận cùng sự kiện trúng đòn |
| `tests/campaign.mjs` | Nhân vật mới đi hết chính tuyến, chế đan, thử lại ải và vượt cả chín đột phá. Máy chủ giữ khóa vùng và bỏ qua thao tác lặp. |
| `tests/act-three.mjs` | Hai cọc, trận thử xả riêng và ghi tên Mộc Tầm. Đối chiếu hồ sơ cũ, ba nhịp Kết Anh và ba nguồn Bí tịch. |
| `tests/act-three-martial.mjs` và `tests/act-three-visuals.mjs` | Kỹ năng và Bí tịch Nguyên Anh, biên hiệu ứng ở hai phiên và dấu truyện riêng theo vùng. |
| `tests/transmission.mjs` và `tests/transmission-world.mjs` | Sáu điều kiện Thần thông, đòn lấy đà đúng hình và bài học solo từ thao tác thật trên máy chủ cho cả sáu phái. |
| `tests/act-four.mjs` | Neo Nguyên Anh, lựa dấu thật, boss riêng, hồ sơ cũ và thí luyện Hóa Thần. |
| `tests/act-four-martial.mjs`, `tests/act-four-visuals.mjs` và `tests/act-four-transmission.mjs` | Nhận diện thật giả, khớp hiệu ứng hai phiên và Hóa Thần mở võ học. Hai dị bản giữ một ô và chung hồi chiêu. |
| `tests/pham-gioi-endgame.mjs` | Chính tuyến và boss riêng năm vùng cuối, hồ sơ ở các bước cũ và năm lượt thử thách tới hết Kiếp Phi Thăng. |
| `tests/pham-gioi-martial.mjs` | Mốc mở kỹ năng của sáu phái và hành vi theo chiêu ở Luyện Hư, Hợp Thể, Đại Thừa, Độ Kiếp. |
| `tests/final-realms-transmission.mjs` và `tests/final-realms-visuals.mjs` | Bốn dị bản còn lại, hiệu ứng theo tọa độ máy chủ và phần hiển thị hoàn thành Phàm giới. |
| `tests/first-equipment.mjs` | P0a đi từ Lam Vụ Thôn tới lò qua HTTP, cắt phản hồi, khởi động lại, gửi lại hai loại lệnh trên hai nhánh. Kiểm HP thực, tháo mặc, hồi máu, nhận áo và vào lại. Xem [phiếu P0a](docs/ba/P0A-TRANG-BI-DAU-TIEN.md). |
| `tests/gd01.mjs` | Kiểm 81 mốc, tu vi thực, thiếu nhiều điều kiện, hồ sơ v1, hai phiên cùng khóa, ngắt trước và sau đột phá. Chạy riêng `node tests/gd01-matrix.mjs` để kiểm cả 24 tổ hợp. |
| `tests/gd02.mjs` | Đối chứng 8 lần đổi bậc, chín ải, 6 mẫu HP, hai góc nhìn, đóng góp 4%, ngẫu nhiên biên, khiên và giới hạn sát thương. [Lệnh chạy phép đo riêng và cách đọc số](docs/ba/GD-V1.md). |
| `tests/saves.mjs` | Nhân vật khôi phục đúng đường tu và trang bị sau khi máy chủ khởi động lại. |
| `tests/crowd-view.mjs`, `tests/crowd-streams.mjs` | Phiên đông nhận mình và nhóm người gần, boss và túi riêng đúng chủ. Snapshot gọn duy trì cập nhật và thao tác nhiệm vụ vẫn trả khung dữ liệu mới. |
| `tests/crowd-hunting.mjs`, `tests/crowd-saves.mjs` | Mật độ quái và nhịp hồi sinh có giới hạn, boss đông người cấp đúng ngưỡng gốc, và cập nhật hồ sơ trong lúc ghi còn đọc được sau khởi động lại. |

## Kiểm tải vùng đông

Dùng máy chủ loopback và hồ sơ riêng cho QA. Mở dần 24, 100, 250, 500 rồi 1.000 phiên cùng Cốc Lam Vụ. Giữ SSE mở khi phát lệnh di chuyển và chiến đấu, chạy riêng ca bãi săn và ca Lam Trạch Đài. Ghi số phiên hoạt động, lỗi và số lệnh nhận, khoảng snapshot, độ trễ phản hồi và thời gian thiếu quái trong tầm ở nhân vật theo dõi.

Dùng thêm ca mô phỏng máy chủ để kiểm số mục tiêu, hồi sinh, mã quái mới và chính xác từng phần thưởng. Bố trí người đứng xem, người đạt ngưỡng, người dưới ngưỡng và hồ sơ nối lại trước khi boss gục. Nhặt hai lần để kiểm thưởng trùng. Tách kết quả chiến đấu và lưu hồ sơ khỏi số đo độ trễ trên loopback.

## Kiểm tra bằng trình duyệt

1. Chạy `npm.cmd start` rồi mở [Linh Khê](http://127.0.0.1:4173/). Nếu cổng đang được dùng, xem cách chọn cổng khác trong [README](README.md).
2. Vào cốc bằng hai tên khác nhau. Dùng **Mở phiên** trong game hoặc **Thêm người chơi** ở màn vào để mở tab thứ hai.
3. Rời vòng nghỉ bằng `WASD` hoặc bấm đất. Kiểm tra camera bám nhân vật, bản đồ nhỏ và vị trí bên tab còn lại.
4. Dùng hai nhân vật Luyện Khí thử đánh thường và ba chiêu Nhập Môn. Với hai hồ sơ Trúc Cơ chưa chọn, thử xem trước phái, hủy xác nhận rồi chọn hai đường khác nhau. Kiểm tra hình dáng, icon và hiệu ứng khi dùng `1`, `2`, `3`.
5. Cùng đánh Lang Sương rồi xem vết vuốt, khói tan và lần tụ sáng khi nó xuất hiện lại. Nhặt túi ở một tab. Chỉ tab đó thấy ánh sáng nhặt và túi bên kia vẫn còn. Ở Gò Lân Giáp, kiểm tra vành trống của Thiết Lân Giáp Thú lúc tung đòn, hạt vàng khi gục và cổng tím khi trở lại.
6. Mở **Nhiệm vụ**, nói chuyện với Mộc Tầm và đo bia. Trả nhiệm vụ để xem **Ba tiếng từ khe đá** trong **Đã hoàn thành**. Tới bàn chế tác, sau đó thử tiếp tục hồ sơ từ màn vào game.
7. Đi bộ qua cổng thôn hoặc chạm cổng trên màn hình hẹp. Kiểm tra điểm đáp nằm ngoài vòng mở cổng và nhân vật còn lại vẫn ở đúng vùng.
8. Đi ngang qua Truyền Tống Trận ở khu săn, sau đó quay lại nhấn `E` hoặc chạm trận. Trên desktop và màn hình 390 px, kiểm tra nền địa hình và 13 dấu thành, vùng săn. Chạm địa hình giữ nguyên vị trí. Chạm dấu vùng chưa từng tới không gửi lệnh. Chọn dấu vùng đã tới chuyển thẳng đến điểm nghỉ. Thử khi giao tranh và khi rời xa trận.
7. Thử Phù tín bờ lau sau Trấn cốc. Thử nhấn sai dấu rồi đọc lại bia. Tại Hàm Tỏa Sương Lang, cho một người đứng lại trong vệt Đột Lưu và một người lách ngang để đối chiếu kết quả.
8. Mở **Bản đồ vùng** dưới bản đồ nhỏ, chọn **Tiết kiệm** ở cuối bảng rồi đi Huyền Trì. Kiểm tra bảng khép lại, đường báo, kích thước giao long và thanh HP khi tới gần.
9. Trong **Bách khoa Quái** (`B`), tìm Lam Giác Trạch Thú. Xem hai món đặc trưng, tỉ lệ và điều kiện đóng góp. Dùng **Đi tới** để đến Lam Trạch Đài, rồi kiểm tra thanh HP hai pha.
10. Mở **Túi đồ** (`I`), tìm và trang bị một món. Dùng **Nhân vật** (`C`) xem phần chỉ số tăng thêm. Qua **Kỹ năng** (`K`) xem sát thương và thử thi triển vào quái mà cả hai tab đều nhìn thấy.
11. Rủ hai người đánh Lam Giác Trạch Thú. So tư thế đứng, lấy đà và húc giữa hai tab. Ở 56% HP, cả hai cùng thấy mào và mang lam mở. Nhìn phần đánh dấu trên đất để chọn hướng né.
12. Trên màn hình hẹp, mở **Nhiệm vụ**, chuyển sang **Chế tác**, **Đường tu** và **Đạo hữu**. Cuộn nội dung trong bảng và đóng bằng nút ×. Sau đó chạm đất để di chuyển và thử mở **Túi đồ** từ dãy nút trong bản đồ.
13. Qua Cọc trắng trong nhiệm vụ Trấn cốc rồi tải lại và chọn **Tiếp tục**. Bảng Nhiệm vụ phải dẫn tới điểm đón Thợ Nêm khi bác đang đợi. Đưa bác về Mộc Tầm và đối chiếu thưởng chỉ cấp một lần.
14. Chặn một lệnh điều khiển trong khi luồng SSE còn chạy rồi bỏ chặn. Nhãn phải về **Đang chơi** khi nhận lại trạng thái và điều khiển được. Thử ngắt riêng luồng SSE và kiểm tra trạng thái khi luồng thực sự nối lại.
15. Dùng hai hồ sơ vừa qua Thử Mạch ở Cốc Lam Vụ. Mỗi tab nhận **Hộ Tống Dược Thuyền** và đi một nhánh cứu bến, một lối bí cảnh. Tải lại sau chốt Thượng và kiểm chốt còn giữ. Đối chiếu quái, vùng báo và HP của Áp Lưu Thú chỉ hiện ở chủ trận. Sau khi bàn giao, tương tác lại và xác nhận phần thưởng truyện chỉ cấp một lần. Ghi phút chơi chủ động từ Lệnh điều bến tới Trạm Tế Dược. Bỏ thời gian xử lý lỗi kỹ thuật, chuyển tab và chờ đo ngoài game.
16. Nhận **Tế Dược Tuần Canh** ở Trạm Tế Dược. Một tab hạ bốn quái thường tại bãi chung, tab kia ở gần để đối chiếu người đứng xem giữ nguyên tiến độ. Tải lại giữa lượt để kiểm số đã hạ. Trả việc và kiểm thưởng, rồi nhận lượt mới với bộ đếm về 0. Đo vòng săn riêng với phần truyện.
17. Mở **Linh Lô** từ Hành trình ở Cốc Lam Vụ. Ở ngoài trạm, xem được công thức và chọn nguồn nhưng nút chế tạo bị khóa. Từ sau Trấn cốc, thử Khế Thử Lò, nhận vật tư còn thiếu đúng một lần, hoàn tất bước Dược mầm rồi luyện đan, rèn và cường hóa. So bảng xem trước với Nhân vật sau khi trang bị. Gửi lại mã xác nhận sau tải lại và kiểm linh thạch, vật tư, cấp nâng chỉ đổi một lần.
18. Dùng một hồ sơ Trúc Cơ khác tại Trạm Tinh Môn ở 390 px. Từ món cần Vọng Tinh Sa, chọn **Tìm nguồn**, tới Vỉa Vọng Tinh rồi về lò. Rèn món đúng bậc và kiểm chỉ số đầu ra. Đối chiếu hai hồ sơ giữ dữ liệu độc lập, mở đúng món từ Nhân vật và có thể đóng bảng để tiếp tục điều khiển.
19. Đi vào Thành Vọng Tinh, tương tác với Hứa Tân để mua một đan trong **Giao dịch**. Kiểm Tề An có dấu **!** khi nhận **Tinh Sa Ký**, dấu **?** khi đã tới vỉa và dấu biến mất sau khi trả. Giữ bảng Linh Lô, chợ và NPC ở trong khung bản đồ, kể cả trên màn hẹp.
20. Vào Cốc Lam Vụ trên hai tab. Kiểm chân dung, ba thanh nhân vật, bản đồ nhỏ và các nút chức năng ở hai góc phải. Kiểm tra cả bốn mức nhìn, tải lại và bấm vào quái sau khi đổi mức. Trên màn hẹp, mở **Thêm**, kiểm tra hai hàng kỹ năng và thu khung chat. Kiếm Tu dùng Kiếm Cương Hộ Thể, kiểm tra khiên giảm và hết hạn dưới chân dung. Phù Tu dùng Tỏa Hồn Phù lên cùng mục tiêu ở hai tab, kiểm tra thời gian làm chậm và lúc biểu tượng biến mất.
    Cuộn trên sân theo hai chiều, sau đó cuộn trong chat và túi đồ để kiểm tra góc nhìn chỉ đổi trên sân. Gán **Alt+1** cho ô 8 và **Alt+2** cho túi đồ. Kiểm tra một lần bấm chỉ tung một chiêu, đồng đội thấy cùng lần trúng và hai thanh cùng báo hồi chiêu. Tải lại để kiểm tra cấu hình. Màn hẹp dưới 365 px chia thanh chiêu thành hai hàng.
21. Gửi một tin từ mỗi tab trong kênh **Vùng**. Hai tab ở cùng bản đồ thấy cùng đạo danh và nội dung. Khi gõ `W A S D`, số hoặc khoảng trắng trong ô chat, nhân vật đứng yên. Đổi sang **Hệ thống** để đọc thông báo, rồi chuyển vùng và xác nhận tin nhắn cũ đã được dọn. Rời chat và tung chiêu để đối chiếu HP của quái trên cả hai tab.
22. Tạo hai nhân vật mới trong Lam Vụ Thôn. Nhận việc Mộc Tầm, qua cổng Cốc Lam Vụ và kiểm bãi săn không có thương nhân, lò của thôn. Đo ở Bia Thử Mạch và về Lam Vụ Thôn trả việc. Thử thêm nút về thôn cạnh bản đồ nhỏ sau khi hết giao tranh. Với hồ sơ Trúc Cơ, làm tương tự cho cặp Thành Vọng Tinh và Trạm Tinh Môn, gồm nhận Tinh Sa Ký ở thành, thu mẫu ở bãi và về thành giao nộp.

23. Ở Cốc Lam Vụ, đi từ vòng đá về phía Gò Lân Giáp rồi xuống Huyền Trì. Quay lại vòng đá và đi về Lam Trạch Đài. Cuộn qua bốn mức nhìn dọc đường. Kiểm tra lát đá nối qua mép đông và mép nam, suối chảy liên tục ở phía tây và các ngã rẽ trùng vị trí trên bản đồ nhỏ.

24. Với mỗi vùng săn sau Cốc Lam Vụ, lần đường từ vòng nghỉ tới các trận dịch chuyển, bãi săn và bia dẫn boss. Đối chiếu khung chơi với bản đồ nhỏ. Ở các ngã rẽ, viền đất không được cắt ngang đường. Kiểm tra đầu cầu ở Vực Cửu Triều và Ẩn Vụ Linh Khê, sàn bến ở Hải Trạm, lối xuyên Lam Vụ Thôn và cổng nam Thành Vọng Tinh.

### Thiêu Đốt, Trúng Độc và Băng Phong

1. Dùng hai tab ở Trạm Tinh Môn, Phù Tu và Pháp Tu Trúc Cơ. Cùng khóa Định Nham Thú. Dùng Ly Hỏa Phù, dừng đánh và đối chiếu HP ở các nhịp sau đòn. Đặt Hàn Ấn rồi kích Toái Tinh Lôi, kiểm biểu tượng và lúc quái đi lại được.
2. Lặp với Thiên Tinh Thạch Vệ và Vọng Tinh Kính Khôi tại Phản Tinh Đài. Kiểm tinh anh chỉ bị chậm, boss tiếp tục đòn báo. Bật Tiết kiệm ở một tab, đối chiếu HP, số tầng và dấu vùng nguy hiểm.
3. Ở Đông Dược Điền, đứng trong hoặc bước khỏi dải phun của Kiến Tâm Dược Trùng để thử trúng và né Độc. Dùng Giải Độc Đan từ Túi đồ để kiểm tầng mất ngay và lượng đan giảm một. Dùng Ngự Thú Kim Đan nhận, học và lắp Độc Linh Ấn rồi đánh lại bằng Điêu Ảnh Lệnh.
