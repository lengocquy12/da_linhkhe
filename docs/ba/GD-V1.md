# Đối chiếu thiết kế v1.0 và bàn giao ngày 14/12/2026

Đối chiếu main `0ca06946` với thư mục đang phát triển `codex/p0a-first-gear`, gồm cả phần P0a chưa commit. Các tệp GD mô tả bản gốc. Ưu tiên kết quả từ lệnh máy chủ, hồ sơ và giao diện đang chạy khi xác định việc đã có.

## P0a · Đạt kỹ thuật

Chạy lại `npm.cmd test` trước khi sửa GD, đạt 67/67. Kế thừa [phiếu kiểm P0a](P0A-TRANG-BI-DAU-TIEN.md) cho bốn tổ hợp đường gửi lệnh và món, ngắt phản hồi, gửi lại, khởi động lại, ảnh, thời gian, đan và áo. Kết quả tự động chưa trả lời được người mới có tự tìm ra cách dùng món hay không. Cần 5–8 người và máy cảm ứng thật. Không đặt giới hạn thời gian vào nhiệm vụ.

## Khác biệt cần giữ trong kế hoạch

| Đối chiếu | Kết luận và cách xử lý |
| --- | --- |
| AGENTS và KE-HOACH | Mốc 1–5 là lịch sử. Ưu tiên máy chủ quyết định, một đường solo, kiểm hai phiên. Chưa có số đo 260 giờ chủ động mỗi nhân vật hoặc bảo đảm 1.000 người ổn định lâu dài. |
| Tu Tiên 2D và UI-01 | Ảnh là định hướng. Dùng năm ô thật, chưa có nhẫn, sáu phái kể cả Trận Tu, tám ô kỹ năng. Giữ Lạc Diệp, Tụ Khí Chưởng, Dưỡng Tức và thuộc tính PvE hiện hành. Không thay bằng chỉ số minh họa, công thức K hay phí Trúc Cơ Đan. |
| Nhịp chơi | Mục tiêu cũ có đồ phút 5–8 và boss phút 25–30 khác các khoảng GD-01 chế đồ 10–25, sử dụng 25–45 và thử thách 45–65. Đo cùng định nghĩa mốc trên người mới trước khi chọn. |
| [GD-01](../game-design/GD-01.md) | Chín bậc, 24 nhiệm vụ chính, 26 phụ, 13 bản đồ. Tổng thưởng chính từng bậc bằng trần. Kim Đan dùng mã thon-pham-dang, tên bản đồ Thôn Phàm Đăng, tài liệu ghi Hải Trạm. Trúc Cơ có báo cáo cuối thưởng 0 XP vẫn bắt buộc. |
| [GD-02](../game-design/GD-02.md) | Khớp từng dòng của 71/71 mẫu quái với MONSTERS và MONSTER_ELEMENT. Không dùng XP danh mục thay số thực nhận của trận truyện. Chỉ thử A rồi B tách biệt. |
| [GD-05](../game-design/GD-05.md) | Khớp 76/76 dòng trang bị với ITEMS, phí RECIPES. 100 mẫu, 52 công thức. Đồ mặc vẫn ở kho, cấp nâng chung theo mẫu. Cần UID trước khi có dòng riêng. |

## GD-05A · Món đầu, đạt kỹ thuật

Giữ chi phí rèn 2 Thanh Thiết, 1 Lang Nha, 12 linh thạch hoặc 2 Lam Diệp Thảo, 8 linh thạch. Tinh luyện mỗi cấp chỉ cộng 6 HP, 3 công, 2 thủ trên thuộc tính gốc khác 0, phí 15 + 7 × bậc + 12 × cấp hiện tại. Lệnh refine đã tính PvE nhưng loRefine chặn vũ khí nhập phái. Đồng bộ xem trước và nâng tại Linh Lô. Phân Thủy Kiếm +1 tốn 15 đúng một lần khi gửi lại, bạo kích 5% → 6%, công giữ nguyên. Thay bằng đoản kiếm vẫn giữ món cũ.

Ở 470 XP, kiểm HP mất thật trên Lang Sương bằng đánh thường và Lạc Diệp. Công / thường / chiêu lần lượt là 24/37/58 khi tay trống, 33/44/67 khi +0, 36/46/70 khi +1 và 42/51/76 khi +3. Hai cấp nâng là đối chứng riêng. Hai bản sao từ cùng hồ sơ sau chế kiếm đánh Bàn Căn Mộc Ảnh bằng Lạc Diệp, mất 58+58+58+42 và 67+67+67+15 HP. Cả hai đều bốn đòn. Đích 216 HP giới hạn đòn cuối, hệ Thủy đánh Mộc không thuận khắc, không bạo kích, không cộng sơ hở. Xem `tests/first-equipment.mjs`, `tests/character-stats.mjs`, `tests/linh-lo.mjs`, `campaign.mjs` và `public/linh-lo-panel.mjs`.

## GD-01A · Đạt kỹ thuật

- Trước đây nhật ký cộng số danh nghĩa cả khi đã đầy. Máy chủ nay trả requested, credited = min(requested, cap − xp), overflow = requested − credited. Từ 1.228 hạ Lang Sương được 12/24, vượt 12, báo viên mãn một lần. Hai lần sau vẫn nhận tiền. Thưởng trong danh mục, trần, ngưỡng và điều kiện ải giữ nguyên. Từ chối hồ sơ sai miền, giữ tệp gốc để khôi phục.
- Máy chủ gửi trạng thái theo ưu tiên kết truyện, trong ải, thiếu phái, thiếu nhiệm vụ, thiếu tu vi, đến bia, tại bia. Bảng nhân vật, hướng dẫn và nhật ký dùng cùng trạng thái. Chỉ tương tác riêng ở bia mới vào ải. Khi rớt luồng, khóa thao tác và bỏ hàng đợi cũ đến khi có bản đầy đủ mới.
- `campaign.mjs`, `saves.mjs`, `world.mjs`, `server.mjs`, `public/game.js`, `public/quest-guide.mjs`, `public/profile-panels.mjs`, `public/character-panel.css`, `package.json`, `tests/campaign.mjs`, `tests/gd01.mjs`, `tests/gd01-matrix.mjs`. Hàm nhận sự kiện onEvent tùy chọn cho tu vi, ải và các thao tác món đầu. Mã hồ sơ ẩn danh theo vòng đời thế giới, không ghi khóa hay mở dịch vụ thu thập. Chưa có dữ liệu hành vi dài hạn.
- `npm.cmd test` đạt 68/68 (GD-05A trước đó 67/67). 81 ngưỡng, từ chối dữ liệu sai, thay phiên đang thi, chủ động rời, thắng rồi kết nối lại, gửi lại lựa chọn phái. Đúng một lần lên Trúc Cơ, một binh khí nhập phái, giữ ấn và kiếm cũ. Ca ngắt HTTP thực hiện ở ải đầu. Chín ải có kiểm vòng chơi tự động.
- `node tests/gd01-matrix.mjs` đạt 24/24 từ mới tạo, 216 lần thắng ải, luồng ngẫu nhiên chiến đấu cố định 0,5. Trong 12 lượt tuyến lau, Luyện Khí nhận 1.240/1.354. Trong 12 lượt tuyến đá nhận 1.240/1.378. Độ Kiếp nhận 1.660/1.738 ở cả 24 lượt. Bảy bậc giữa không dư. Không tiêm XP. Không suy ra thời gian thiếu tu vi hay tỷ lệ rời của người thật.
- Chrome tự động kiểm bốn trạng thái trên [1366×768](../hinh-anh/gd01/1366-quest.png) và [360×740](../hinh-anh/gd01/360-quest.png), [nguồn bù 60 tu vi](../hinh-anh/gd01/360-xp-action.png), [ngắt và nối lại SSE](../hinh-anh/gd01/1366-quest-offline.png). Hai tab 1366×768 và 390×844 thấy cùng một đòn 67, HP 106 → 39, đan hồi đúng 25 còn thiếu, mở lại giữ kiếm và áo.

## GD-02A · Đã đo, giữ cấu hình gốc

Chỉ `tests/gd02-config.mjs` chứa luật thử. `tests/gd02-balance.mjs` tạo từng world riêng, truyền hàm tính vào `world.mjs` và `campaign.mjs`. Máy chủ HTTP không chọn được A/B qua lệnh, hồ sơ hay địa chỉ truy cập. Không sửa MONSTERS, luật vật phẩm, đường tu vi, tỷ lệ rơi, tốc độ đánh hoặc ngưỡng vào ải. Dừng bài đo là trở về gốc, không có dữ liệu cần chuyển đổi. `tests/gd02.mjs` khởi tạo thêm một thế giới mặc định để kiểm.

| Cấu hình | HP nền | Công nền | HP quái |
| --- | --- | --- | --- |
| Gốc, r là bậc 0–8, t là tầng 1–9 | 128 + 14(t−1) + 38r | 6(t−1) + 17r | Gốc |
| A, chỉ r ≥ 1 | 246 + 38(r−1) + 4(t−1) | 49 + 17(r−1) + 2(t−1) | Gốc |
| B, chỉ r ≥ 1 cho nhân vật | Như A | Như A | Làm tròn HP × 1,55 đúng sáu mã của GD-02 mục 4, thành 307, 360, 276, 380, 468, 1.256. Cùng HP cho mọi người trong world. |

Tám lần từ tầng 9 sang tầng 1 đổi từ −74 HP, −31 công thành +6 HP, +1 công ở A và B. Mọi tầng 9 giữ nguyên. Đã qua 9 ải mỗi cấu hình trong ca tách riêng, kiểm HP hiện tại sau dịch chuyển, mặc và tháo áo không hồi miễn phí. Đòn 67 thuận khắc bạo kích thành 116, trừ đúng 40 khi chỉ còn 40. Đòn 28 gặp thủ 4, kháng 5% còn 23. Khiên 10 để lọt 13, khiên 30 còn 7 và chặn hết. Với Vọng Tinh Kính Khôi, ngưỡng thưởng 4% tăng từ 33 lên 51 ở B. Người góp 34 rồi mất mạng còn trong hạn được thưởng ở gốc/A, không đủ ở B. Đã kiểm hai phía, pha, độc/đốt, nhặt và chống thưởng lặp qua bộ hồi quy boss và vật phẩm.

### Kết quả có thể tái lập

```sh
npm.cmd test
node tests/gd01-matrix.mjs
node tests/pve-balance.mjs
node tests/pve-balance.mjs --boss
node tests/gd02-balance.mjs --raw
node tests/gd02-balance.mjs --confirm --raw
node tests/gd02-balance.mjs --farm
```

Mã nền 0ca06946 cùng thay đổi chưa commit trên nhánh P0a. Bài mới xuất JSON từng dòng. Thử nhanh và xác nhận dùng cùng 20 hạt giống đầu cho từng trường hợp. Mỗi lượt bắt đầu Trúc Cơ tầng 1, không đồ, một người, xếp cách đích 48, bước 65 ms, gọi pulse, strike, basic khi hết hồi chiêu, đứng yên, không tự né hay dùng hồi máu. Năm mục tiêu đơn, một boss vùng và một bầy năm Đinh Nham Thú đặt thành cụm trong thế giới riêng. Giới hạn 35 giây. Hai đích ở Thôn Phàm Đăng vẫn dùng nhân vật Trúc Cơ để so được với báo cáo. Luồng chiến đấu độc lập với rơi đồ.

- Hồi quy cuối **69/69**. Bộ đo gốc 600/600 đơn và 120/120 boss. Cả 18 ô trung bình đơn và 18 ô trung vị boss của lượt nhanh khớp GD-02 sau làm tròn.
- Lượt xác nhận có 12.600 trận, trong đó 2.520 trận đầu tương ứng trùng kết quả của lượt nhanh theo từng hạt giống. Không cộng hai bộ vào nhau. Đơn thắng 9.000/9.000, boss 1.800/1.800, bầy 1.773/1.800. Có 27 tử vong, 0 hết giờ, 0 lỗi mô phỏng. Chỉ tính phân vị trên lượt thắng.
- [Bảng đo theo phái, cấu hình và từng đích](GD-02A-do-luong.csv) · [27 trường hợp tử vong và seed](GD-02A-that-bai.csv) · [18 lượt săn 10 phút](GD-02A-san.csv). Trong CSV, solo gộp năm hàng single, ms là trung bình, p50 và p90 là phân vị theo ms. lost = HP đầu trừ HP cuối, có thể âm. taken là lượng thực mất, absorbed là khiên, healed loại phần lên tầng tierHp và hồi sinh reviveHp. deferred là phần hoãn dự kiến, dot là lượng đã gây, overkill và blocked lần lượt là phần vượt HP và bị sàn chặn. exposed đếm cú trúng lúc sơ hở. Bài đứng cạnh mục tiêu có approach bằng 0.

Bảng dưới ghi gốc / A / B. Thời gian tính bằng ms.

| Phái | Đơn trung bình 20 lượt × 5 | Boss p50 ở 100 lượt | Bầy thắng trên 100 |
| --- | --- | --- | --- |
| Kiếm | 755 / 220 / 772 | 5330 / 3965 / 5330 | 100 / 100 / 100 |
| Pháp | 963 / 194 / 968 | 6435 / 4550 / 5980 | 100 / 100 / 100 |
| Thể | 942 / 280 / 987 | 5200 / 3770 / 5200 | 100 / 100 / 100 |
| Phù | 1097 / 296 / 1097 | 6435 / 4485 / 5915 | 86 / 100 / 100 |
| Trận | 1187 / 373 / 1188 | 5980 / 4550 / 5980 | 87 / 100 / 100 |
| Ngự Thú | 950 / 288 / 963 | 5200 / 3770 / 5200 | 100 / 100 / 100 |

**Khuyến nghị.** A rút ngắn trận quá mạnh. B giữ p50 boss ở mẫu 20 nhưng ở mẫu 100, Pháp và Phù thay đổi. Cả hai mất ròng trung bình 53 → 63 HP khi đánh boss. Thể Tu ở gốc thực mất trung bình 1 HP, khiên hấp thụ 37,51 và lên tầng được 14. HP sau trận cao hơn trước. Chưa có phái vừa đứng đầu cả ba bài vừa chịu ít sát thương nhất. Chênh thời gian trung bình đánh đơn lớn hơn 25% giữa hai đầu ở cả ba cấu hình. Không suy ra chênh thu nhập tương ứng.

Bài săn chủ động di chuyển theo quái thường gần nhất tại Trạm Tinh Môn, nhặt đồ, có hồi sinh và đổi mục tiêu. Một seed −2119232319 mỗi phái mỗi cấu hình, tổng 180 phút mô phỏng. Gốc đạt 188–204 mạng, 188–203 nguyên liệu, 376–408 linh thạch mỗi 10 phút. A đạt 193–206 mạng, B đạt 184–200. Ở gốc, 433–479 giây dành cho lệnh tiếp cận và đi nhặt. Mọi lượt đều đạt trần trong khoảng 83–97 giây, không báo XP/phút khi đã đầy. Cần thêm seed, người chơi tự điều khiển và đo từng bậc trước khi quy kết nguyên nhân hay chỉnh cân bằng.

## Phạm vi tệp bàn giao

| Nhóm | Tệp và trách nhiệm |
| --- | --- |
| Máy chủ | `campaign.mjs` cấp thưởng, lý do, xem trước và biên nhận. `world.mjs` đo theo phiên và mô phỏng. `server.mjs` điểm nhận sự kiện tùy chọn. `saves.mjs` kiểm tra khi đọc, phiên bản ghi vẫn là 1. |
| Giao diện | Trong `public/`, các tệp `index.html`, `game.js`, `field-hud.css`, `linh-lo-panel.mjs`, `linh-lo.css`, `profile-panels.mjs`, `character-panel.css`, `quest-guide.mjs` phụ trách lời nhắc, túi, lò, hồ sơ và chỉ đường. |
| Hồi quy | `package.json` và các tệp trong `tests/` gồm `http-player.mjs`, `first-item-route.mjs`, `escort-reconnect.mjs`, `first-equipment.mjs`, `character-stats.mjs`, `linh-lo.mjs`, `campaign.mjs`, `gd01.mjs`, `gd02.mjs`. Bộ gốc `pve-balance.mjs` giữ nguyên. |
| Đo riêng | `tests/gd01-matrix.mjs`, `tests/gd02-config.mjs` và `tests/gd02-balance.mjs`. Kết quả ở ba CSV GD-02A trong thư mục này. |
| Hướng dẫn và bằng chứng | `KE-HOACH.md`, `KIEM-THU.md`, `docs/ba/LO-TRINH-PHAT-TRIEN.md`, `GD-V1.md`, phiếu P0a cùng các trang đối chiếu và Phàm giới của đợt trước. Ảnh trong `docs/hinh-anh/p0a/` và `docs/hinh-anh/gd01/`. Tài liệu nguồn GD giữ nguyên. |

Lượt Chrome đổi vai ở 1024×768 và 360×740 tiếp tục thấy 106 → 39 ở cả hai phía, dùng đan hồi đúng 35 HP còn thiếu và vào lại giữ trang bị. Các số hồi 25 và 35 là hai tình huống khác nhau. Trần hồi vẫn là 56.

## Danh sách công việc và điều kiện tiếp tục

| Ưu tiên | Việc | Phụ thuộc | Trạng thái và tiêu chí kiểm |
| --- | --- | --- | --- |
| P0 | P0a.1–2 nhận, chế, mặc, dùng, mở lại | UI-01 | Đạt tự động. Hai nhánh, hai đường lệnh, không tự thay đồ, giữ nguyên vật tư khi gửi lại. |
| P0 | 05-A.1–2 tác dụng và so sánh | P0a | Đạt 05.01, 20 lần tháo mặc, +0/+1/+3, phản hồi HP thực, đổi vũ khí cũ, xem trước PvE. |
| P0 | 01-A.1–3 ghi XP, điều hướng, khôi phục | P0a | Đạt 01.1–4 và 01.6–8 trong phạm vi cấu hình gốc. 01.5 thuộc 01-B. |
| P0 | 02-A.1–3 đối chứng và đo mở rộng | 05-A, 01-A | Đã đo đủ ba cấu hình. Giữ gốc, điều tra các ca tử vong bầy, đo thêm người thật. |
| P0 | Quan sát 5–8 người mới | Bốn mốc trên | Chờ người thật. Đo thời gian chủ động tới từng bước, tỷ lệ mặc trong 10 phút sau nhận, tự dùng đan đúng lúc, hiểu chênh lệch, thời gian thiếu XP, từ chối và rời ở cổng. Ghi thiết bị thật, mẫu số từng nhánh. |
| P0 | Playtest và bổ sung P0a, 02-A | Review f4c58ce | [Đã triển khai 15/12](P0B-PLAYTEST.md). Thư mục riêng, sự kiện ẩn danh theo world, kiểm nối lại, chuỗi Lang Sương, 27 seed thua và 4 kiểu điều khiển. Chờ người thật. |
| P0 | P0b và 02-C | 02-A và phản hồi đồ đầu trước phát hành | [Có bản thử riêng](P0B-PLAYTEST.md). Đã đo Nhập Môn, Tụ Phong và Tán Vân. Kiểm đổi liên tục, chi phí, hồi chiêu, đăng nhập và Trúc Cơ. Chờ đánh giá nhịp đánh, chia công và khả năng tự lựa chọn. |
| P0 | P0c và 01-B | 01-A, kiểm solo cả hai món và phản hồi P0b | Chưa làm. P0c giữ ải hiện tại, chốt phí riêng. 01-B cô lập hồ sơ và phiên bản. Thử 400 + 428 + 0 = 828 ở Trúc Cơ, bù 92 bằng săn, việc phụ hoặc Ôn mạch. Thử 828/918/920, ngắt và gửi lại, không cấp ấn. Kiểm 24 tổ hợp mỗi cấu hình. |
| P1 | 02-B theo từng cuộc chạm trán | 02-A, tách khỏi 01-B và 05-C | Chưa làm. T1/T5/T9, trống/+0/+3 đúng bậc, solo và đôi. Đo ba đích mẫu, né, vào muộn, đổi vị trí, cửa sổ van và sàn máu. Dò từng ID 1/1,15/1,30/1,55. Đối chiếu lệch thời gian ≤10%, HP ròng tăng ≤5 điểm %, không bỏ pha. |
| P1 | 05-B.1–3 nhận dạng, giao dịch, phục hồi | 05-A | Chưa làm. Rà mọi đường ghi gồm Dược Thuyền, boss và nhặt. Chuyển thử v1 → v2 trên bản sao, UID, revision, khóa, chỉ một bản giữ +n, thử chạy lặp và hoàn nguyên. Kiểm 05.02–06, 05.09, gửi lại sau 16 biên nhận, lỗi ghi đĩa. |
| P1 | 05-C.1–2 dòng phụ và đổi dấu | 05-B đạt trên bản phục hồi, đối chứng 02-A | Chưa làm. Tách quality khỏi rarity, thử năm mẫu, quét 10.000 giá trị, dấu 7/8, thử đồ cực trị, dung lượng 20/100/500 món. Dừng nếu mất/nhân đồ, sai UID hoặc nhanh hơn 15% do dòng phụ. |
| Sau P1 | 05-D, phân giải, kế thừa, bộ đồ | 05-C và kiểm kinh tế | Chưa làm. Bảo vệ đồ mặc, khóa, ngân sách, chống thao tác lặp. Giữ P2, P3 và kế hoạch Phàm giới dài hạn theo lộ trình chung. |

Không có thay đổi cốt truyện, bản đồ hay tài nguyên đồ họa. Tên công pháp và hoạt động dự kiến cần hồ sơ nguồn, phần giữ và phần chuyển thể theo [quy tắc nguyên tác](../../QUY-TAC-NGUYEN-TAC.md) khi triển khai.
