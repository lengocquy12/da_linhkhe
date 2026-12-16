# Cốc Lam Vụ · Đổi mục tiêu khi người khác hạ quái

## Nghiệm thu bổ sung sau review 17958ca

**16/12/2026 · Mã đã kiểm `35bceb9218d16b28bf63a152e6f2a47b73904694`** · [Review](../game-design/Linh_Khe_Review_17958ca.md) · [Bản vá](../game-design/Linh_Khe_17958ca.patch) · [Tổng hợp ID, lệnh và XP](../hinh-anh/quest-race/review-17958ca/summary.csv)

Đã kiểm tra `git apply --check` và áp dụng cả hai phần của bản vá trên `17958ca`. Chỉ [game.js](../../public/game.js) đổi hành vi khi chơi. Hai tệp còn lại là [kiểm thử rơi đồ](../../tests/loot-world.mjs) và [kiểm thử Chrome](../../tools/quest-race-browser.mjs). Máy chủ, công thức chiến đấu, XP và phần thưởng giữ nguyên.

**Trạng thái Git khác lúc viết review.** `main` và `origin/main` ở `6a31d0c`, cùng commit với tag `v0.2.0-alpha`. Đã hoàn tác lần fast-forward cục bộ tới `17958ca` khi có yêu cầu hoãn tích hợp, trước khi push main. Nhánh thử tiếp tục trên `17958ca`. Chờ nghiệm thu trước khi fast-forward một lần từ main đến đầu nhánh thử.

### Giữ nút khi A hạ mục tiêu

B ghim Tế Dược Tuần Canh. A hạ Mộc Ảnh `m5` tại bãi tự nhiên, HUD của B chỉ tới Lang Sương `m8`. B giữ nút tới khi thấy Tự đi với ID mới rồi mới nhả. Cột thời gian tính từ nhấn xuống tới lúc máy chủ ghi nhận A hạ quái, vượt khoảng chặn bấm lại 350 ms. Cột lệnh ghi số thứ tự gói cuối của B ở lúc click cũ và sau 390 ms quan sát. Số tăng khi B phát lệnh mới.

| Bản và thiết bị | Nút giữ | Giữ tới lúc hạ | Lệnh khi nhả → sau khi nhả | Bấm lại có chủ ý |
|---|---|---:|---|---|
| [Trước · chuột](../hinh-anh/quest-race/review-17958ca/before-held-stop.json) | Dừng | 421 ms | 3 → 4, đi nhầm | Dừng bài thử ở lỗi |
| [Trước · chuột](../hinh-anh/quest-race/review-17958ca/before-held-walk.json) | Tự đi | 426 ms | 1 → 2, đi nhầm | Dừng bài thử ở lỗi |
| [Sau · chuột](../hinh-anh/quest-race/review-17958ca/desktop-held-stop.json) | Dừng | 415 ms | 3 → 3 | Lệnh 4 tới m8 |
| [Sau · chạm](../hinh-anh/quest-race/review-17958ca/touch-held-stop.json) | Dừng | 406 ms | 3 → 3 | Lệnh 4 tới m8 |
| [Sau · chuột](../hinh-anh/quest-race/review-17958ca/desktop-held-walk.json) | Tự đi | 406 ms | 1 → 1 | Lệnh 2 tới m8 |
| [Sau · chạm](../hinh-anh/quest-race/review-17958ca/touch-held-walk.json) | Tự đi | 408 ms | 1 → 1 | Lệnh 2 tới m8 |
| [Sau · chuột](../hinh-anh/quest-race/review-17958ca/desktop-pressed.json) | Chọn quái | 407 ms | 1 → 1 | Không tự chọn hoặc đánh |
| [Sau · chạm](../hinh-anh/quest-race/review-17958ca/touch-pressed.json) | Chọn quái | 400 ms | 1 → 1 | Không tự chọn hoặc đánh |

Trong ca Dừng, lệnh 1 đưa B đến điểm bắt đầu, lệnh 2 bắt đầu đi tới m5. Lệnh 3 hủy tuyến tại đúng vị trí B ở snapshot báo m5 chết, trước khi nhả nút. Sau vá vị trí này là (296, 821) trên desktop và (299, 817) trên chạm. B đứng yên tới lần bấm mới. Cả sáu ca giữ nút sau vá đều ghi được click thật, B không chọn, không đánh, không nhận XP và vẫn 0/4. A nhận 33 XP.

[Đối chứng chuột](../hinh-anh/quest-race/review-17958ca/desktop-controls.json) và [đối chứng chạm](../hinh-anh/quest-race/review-17958ca/touch-controls.json) xác nhận Dừng khi quái sống, Enter bắt đầu đi và Space dừng khi nút có tiêu điểm. Hủy thao tác không gửi lệnh. Desktop phát sự kiện `pointercancel` bằng kịch bản rồi nhả ngoài thẻ. Cảm ứng dùng `touchCancel` của Chrome. [Kiểm riêng hàm xử lý](../hinh-anh/quest-race/review-17958ca/handler.txt) dùng `questPlan` và trình xử lý thật trong Node, thay đổi kế hoạch giữa nhấn và nhả. Dừng vẫn dùng được khi chỉ đổi ID gần nhất trên cùng bước và cùng bản đồ. Đổi tiến độ hoặc bản đồ làm lần nhấn cũ mất hiệu lực.

### Rơi đồ và hồi quy

- [Tái hiện trước vá](../hinh-anh/quest-race/review-17958ca/before-loot.txt) bằng cách cấp giá trị cố định cho `combatRandom` trong bản thử trên bộ nhớ. Với 0, hai quái m1 và m2 chết, mỗi người đóng góp thấy hai túi. Với 0,5 chỉ m1 chết. Nguyên nhân là bài cũ chỉ cố định nguồn ngẫu nhiên rơi đồ, còn bạo kích có thể đổi số quái chết.
- [100 lần chạy sau vá](../hinh-anh/quest-race/review-17958ca/loot.txt) đều đạt cả hai tình huống. Giữ điều kiện chính xác một túi ở ca thường. Ca bạo kích kiểm hai ID quái, bốn ID túi riêng, nhặt lặp không cộng thêm, mỗi người đóng góp nhận đúng hai Lang Nha. Người đứng ngoài tới tận vị trí từng túi vẫn không nhìn thấy hoặc nhặt được.
- [npm.cmd test](../hinh-anh/quest-race/review-17958ca/npm.txt) đạt 73/73 tệp. [Mô phỏng](../hinh-anh/quest-race/review-17958ca/simulation.txt) đạt 4.800 lượt bầy dựng sẵn và 1.200 lượt điểm sinh gốc. [Đối chiếu](../hinh-anh/quest-race/review-17958ca/simulation-check.txt) khớp đủ 60 dòng tổng hợp và từng bản ghi của [6.000 seed theo tổ hợp](../hinh-anh/quest-race/logs/seeds.jsonl), gồm XP hai người, số hạ và số đòn trúng của B.
- [Chrome desktop](../hinh-anh/quest-race/review-17958ca/desktop.txt) và [Chrome cảm ứng giả lập](../hinh-anh/quest-race/review-17958ca/touch.txt) đều đạt 9/9 ca. Các lệnh chạy trong phần hồi quy bên dưới bao gồm ba ca mới `held-stop`, `held-walk` và `controls`. [UI-03 --combined --checks 1366](../hinh-anh/quest-race/review-17958ca/ui03.txt) đạt với hai phiên thấy cùng đòn đánh. Đây là kiểm thử tự động, mỗi ca một lượt trên mỗi cấu hình. Chưa đo điện thoại thật, mạng xa hoặc hành vi người chơi mới.

## Kết quả gốc tại 17958ca trước bản vá bổ sung

**16/12/2026 · Nhánh thử `codex/quest-target-race`** · [Yêu cầu và báo cáo gốc](../game-design/Linh_Khe_Review_6a31d0c.md) · [Bảng đo trình duyệt](../hinh-anh/quest-race/logs/browser.csv) · [60 nhóm mô phỏng](../hinh-anh/quest-race/logs/summary.csv)

- Nền tích hợp `6a31d0c32146398ead620f0c9bbecda49161aa30`. Mã và kiểm thử `835f8d34e6b18579138bebc67245bd8d7c4062d3`. Worktree riêng, không gộp vào main. Bản chơi 4178 vẫn ở `6a31d0c`, cùng PID 11812 trước và sau kiểm tra. Bản sửa chỉ có trên nhánh thử.
- **12/12 lượt Chrome tự động đạt.** Khi còn mục tiêu hợp lệ, cả 8 lượt đều đổi dấu chỉ và nút trong lần cập nhật đầu báo ID cũ biến mất. B phải bấm lại để đi hoặc chọn, tự bấm kỹ năng để đánh. Giữ nguyên máy chủ, sát thương, tầm đánh, luật công nhận đóng góp, XP, rơi đồ và hồ sơ nhân vật.
- Hai phép mô phỏng khớp các số đã công bố. Rủi ro B không nhận XP khi A mạnh hơn và ra tay trước vẫn còn. Chưa có kết quả quan sát người mới.

## Tái hiện rồi sửa

| Tình huống | Bằng chứng trước sửa | Thay đổi và kiểm lại |
|---|---|---|
| Ghim **Tế Dược Tuần Canh** | Tại đúng `6a31d0c`, thẻ chỉ có “Chi tiết”, ID rỗng dù 9 quái hợp lệ còn sống. [Ảnh](../hinh-anh/quest-race/no-target.png) · [Log](../hinh-anh/quest-race/logs/no-target.json) | [quest-guide.mjs](../../public/quest-guide.mjs) chấp nhận nhiệm vụ hạ quái có danh sách `huntTargets` do máy chủ gửi chứa đúng mục tiêu, dù không có `stepNumber`. [Ảnh sau](../hinh-anh/quest-race/desktop-walk-pinned.png) |
| A hạ quái khi B đang Tự đi | Sau khi mở được thẻ, dấu đổi ở 40 ms nhưng nút vẫn là “Dừng” tới 500 ms. B đi tiếp đến (521, 584) của tuyến cũ, chậm 6 tick. [Log lỗi](../hinh-anh/quest-race/logs/repro-walk.json) | [game.js](../../public/game.js) lưu ID quái lúc bấm đi. Khi ID mất hoặc HP về 0, kiểm tra tuyến hủy đích cũ một lần tại vị trí hiện tại. Nút đổi ở 41 ms, B dừng tại (594, 550) trên desktop. [Log sau](../hinh-anh/quest-race/logs/desktop-walk.json) |
| A hạ quái giữa nhấn và thả “Chọn quái” | Lúc thả, nút đã đổi thành “Tự đi”. B tự chạy sang con khác. [Ảnh lỗi](../hinh-anh/quest-race/repro-pressed-after.png) · [Log lỗi](../hinh-anh/quest-race/logs/repro-pressed.json) | Ghi thao tác chọn lúc nhấn. Bỏ lần nhả khi nhiệm vụ, bản đồ, hành động hoặc ID đã đổi. Chuột và chạm đều không gửi thêm lệnh di chuyển, chọn hay đánh. [Ảnh sau](../hinh-anh/quest-race/desktop-pressed-after.png) |

Hai lỗi cuối chỉ tái hiện được sau khi sửa điều kiện hiện thẻ. Vì vậy số 500 ms thuộc bản thử trung gian. Ba log trước sửa giữ nguyên lỗi kiểm thử để truy vết. [Kiểm thử hồi quy](../../tests/quest-guide.mjs) bao gồm thẻ thiếu số bước, quái sai loại, quái riêng, bãi trống, HP 0 và hồi sinh với ID khác.

## Hai người trong trình duyệt

[Chương trình đo](../../tools/quest-race-browser.mjs) mở hai phiên Chrome 159.0.8154.59 độc lập. Mỗi ca có máy chủ P0b.1 mới trên loopback cổng ngẫu nhiên, `?gfx=c` và thư mục lưu tạm. A dùng desktop. B dùng desktop 1366×768 hoặc cảm ứng giả lập 390×844. Đối chiếu vị trí sinh ban đầu với `MAPS` đủ 6 Lang Sương và 3 Mộc Ảnh thường. Không dựng bầy, sửa HP, ép hồi sinh hoặc dịch chuyển tức thời trong Chrome.

Dùng hồ sơ kiểm thử dựng sẵn để chủ động tạo thời điểm mất mục tiêu. A là Pháp Tu Độ Kiếp để kết liễu trong một đòn. B là Kiếm Tu Trúc Cơ đã mở tuần canh, riêng ca tinh anh dùng B Luyện Khí 470 tu vi. Thiết lập vị trí qua lệnh di chuyển và cho A ra đòn qua API của phiên A. B bấm thẻ và phím kỹ năng trên giao diện. Bộ đo đánh số lại lệnh theo thứ tự gửi để xen lệnh chuẩn bị với lệnh giao diện. Không dùng dữ liệu người chơi.

**Cách đọc số đo.** Mốc 0 là lúc máy chủ phát `xp_granted` cho A trong xử lý hạ quái. Đối chiếu ID B đang được chỉ tới với đích A đánh và hiệu ứng `vanish` của cùng ID ở cả hai phiên đối với quái chung. Đo theo đồng hồ của cùng máy. Ba số mỗi ô là thời gian tới khi nhận snapshot, tới khi dấu và nút HUD đã cập nhật, tới callback `requestAnimationFrame` kế tiếp, đơn vị ms. Callback chỉ ước lượng nhịp vẽ tiếp theo. Mỗi ô là **một lần đo**, chưa đo thời gian màn hình thực sự phát sáng hoặc phân vị khi mạng chậm.

| Trạng thái B lúc A đánh | ID cũ → mới | Desktop (ms) | Cảm ứng mô phỏng (ms) | Hành vi sau cập nhật |
|---|---|---|---|---|
| Tự đi | m5 → m9 | [40 / 41 / 92](../hinh-anh/quest-race/logs/desktop-walk.json) | [12 / 14 / 31](../hinh-anh/quest-race/logs/touch-walk.json) | Dừng tuyến cũ, mời bấm Tự đi |
| Đang hiện Chọn quái | m4 → m8 | [20 / 20 / 85](../hinh-anh/quest-race/logs/desktop-select.json) | [65 / 67 / 162](../hinh-anh/quest-race/logs/touch-select.json) | Đổi dấu sang Lang Sương còn sống trong tầm, nút vẫn là Chọn quái |
| Đang giữ Chọn quái | m5 → m8 | [17 / 18 / 97](../hinh-anh/quest-race/logs/desktop-pressed.json) | [90 / 92 / 115](../hinh-anh/quest-race/logs/touch-pressed.json) | Nhả nút cũ không điều khiển mục tiêu mới |
| Đã chọn, chưa ra đòn | m5 → m8 | [26 / 27 / 87](../hinh-anh/quest-race/logs/desktop-chosen.json) | [49 / 51 / 60](../hinh-anh/quest-race/logs/touch-chosen.json) | Xóa chọn cũ, đề xuất con mới, không tự khóa |
| Hết quái hợp lệ | m7 → trống | [48 / 49 / 59](../hinh-anh/quest-race/logs/desktop-empty.json) | [5 / 6 / 13](../hinh-anh/quest-race/logs/touch-empty.json) | Thời gian tới trạng thái hết mục tiêu, còn chỉ đường tới bãi |
| Tinh anh riêng | m109 giữ nguyên | [Không đổi](../hinh-anh/quest-race/logs/desktop-elite.json) | [Không đổi](../hinh-anh/quest-race/logs/touch-elite.json) | A chỉ thấy và hạ được tinh anh chung m10 |

### Ảnh chụp từ phiên B

| Tình huống | Trước khi A hạ | Sau khi A hạ | Diễn biến tiếp |
|---|---|---|---|
| Tự đi | [Desktop](../hinh-anh/quest-race/desktop-walk-before.png) · [Chạm](../hinh-anh/quest-race/touch-walk-before.png) | [Desktop](../hinh-anh/quest-race/desktop-walk-after.png) · [Chạm](../hinh-anh/quest-race/touch-walk-after.png) | Ảnh đầu chụp ngay trước bấm đi. Trạng thái đang đi và tọa độ lúc hạ nằm ở `before` trong log |
| Chọn quái | [m4](../hinh-anh/quest-race/desktop-select-before.png) | [m8](../hinh-anh/quest-race/desktop-select-after.png) | Nút cùng nhãn, đối chiếu dấu và ID |
| Giữ nút | [Trước nhấn](../hinh-anh/quest-race/touch-pressed-before.png) | [Đã nhả](../hinh-anh/quest-race/touch-pressed-after.png) | Đứng yên |
| Đã khóa | [Chọn m5](../hinh-anh/quest-race/touch-chosen-before.png) | [Mất m5](../hinh-anh/quest-race/touch-chosen-after.png) | [B chủ động đánh](../hinh-anh/quest-race/touch-chosen-earned.png) |
| Bãi trống | [Còn một con](../hinh-anh/quest-race/touch-empty-before.png) | [Chờ tại bãi](../hinh-anh/quest-race/touch-empty-after.png) | [Quái hồi sinh](../hinh-anh/quest-race/touch-empty-returned.png) |
| Tinh anh | [Đang ghim](../hinh-anh/quest-race/touch-elite-before.png) | [Giữ đúng mục tiêu](../hinh-anh/quest-race/touch-elite-after.png) | Vẫn ở bước 2/3 |

## Đối chiếu XP và tiến độ

So sánh tổng `xp_granted.credited` với XP trên snapshot và hồ sơ mở lại từ đĩa của cả hai nhân vật. Đối chiếu số quái hạ và bộ đếm riêng của nhiệm vụ. Dữ liệu dùng trong báo cáo chỉ gồm sự kiện chiến đấu, trạng thái HUD, lệnh chơi của B và số liệu tiến độ.

- Khi A hạ Mộc Ảnh m5, A nhận 33 XP. Khi A hạ Lang Sương m4, A nhận 24 XP. B đều nhận **0 XP**, 0 lượt hạ và 0/4. Kiểm tra không có lệnh ra đòn hay sự kiện sát thương của B trước khi bấm kỹ năng.
- Ở ca đã chọn, B bấm Tự đi, Chọn quái rồi Lạc Diệp và Tụ Khí Chưởng vào m8. Khi ấy cả hai lượt B đều được **24 XP**, 1 lượt hạ, tiến độ **1/4**. Giá trị cuối trong CSV tính cả lần B tự ra đòn này.
- Bãi trống được tạo bằng 9 đòn đơn mục tiêu của A. A nhận 6 × 24 + 3 × 33 = **243 XP**. B được 0 và vẫn 0/4. HUD chỉ đến bãi (1000, 651), vô hiệu hóa nút “Chờ” tại nơi, bỏ qua tinh anh còn sống rồi nhận ID mới m109 ngay khi hồi sinh. ID chỉ có nghĩa bên trong một lượt máy chủ.
- Ở nhiệm vụ 04 bước 2, máy chủ tách Bàn Căn Mộc Ảnh của B theo `upper-valve`. A không thấy ID này và B không thấy tinh anh chung. A dùng Chưởng hạ con chung và một Mộc Ảnh thường, nhận **44 + 33 = 77 XP**. Con riêng của B vẫn nguyên 216 HP, B giữ 470 XP và bước 2/3. Không giả lập việc A hạ một thực thể bị máy chủ ẩn.
- Ở nhiệm vụ 02 bước 2, [bài thử máy chủ](../../tests/quest-guide.mjs) xác nhận hạ Lang Sương chung tăng XP từ 100 lên 124 nhưng không hoàn thành hộ tống. Con riêng `escort` vẫn sống, HP không đổi. Hạ đúng loài chưa đủ để kết luận có tiến độ.

## Kiểm chứng hai phép mô phỏng

[Chương trình](../../tests/quest-race-simulation.mjs) · [Đầu ra](../hinh-anh/quest-race/logs/simulation.txt) · [CSV đầy đủ](../hinh-anh/quest-race/logs/summary.csv) · [6.000 bản ghi từng seed](../hinh-anh/quest-race/logs/seeds.jsonl)

Dùng `createWorld` với P0b.1, bước 65 ms, 100 seed mỗi tổ hợp theo `Math.imul(17+j,2654435761)`. Cả hai bắt đầu tại (776, 395). A cầm kiếm +0, dùng Nhập Môn hoặc Tán Vân. B tay trống, Nhập Môn, đã qua mốc 03 với 470 XP, đang ở bước Kiểm tra Thềm cống. Thử Chưởng, Lạc Diệp rồi đánh thường khi sẵn sàng. Đối chiếu XP thực nhận của cả hai với chênh lệch trong hồ sơ máy chủ và kiểm tra bước nhiệm vụ không đổi.

**4.800 lượt bầy dựng sẵn.** Năm Lang Sương, khoảng cách theo chiều dọc 35 hoặc 45, mốc A 03–06, hai công pháp, A trước / B trước / B trễ 260 ms. Kết quả dưới đây chỉ xét B trễ. Mỗi ô là số lượt B nhận 0 XP trên 100 và XP trung bình của B, áp dụng riêng từng mốc trong nhóm.

| Mốc A | Sát, Nhập Môn | Sát, Tán Vân | Giãn, Nhập Môn | Giãn, Tán Vân |
|---|---|---|---|---|
| 03 và 04 | 0/100 · 68,64 | 0/100 · 68,64 | 0/100 · 70,56 | 0/100 · 68,64 |
| 05 và 06 | 100/100 · 0 | 100/100 · 0 | 0/100 · 25,2 | 100/100 · 0 |

**1.200 lượt điểm sinh tự nhiên.** Không truyền `simulation.sites`. Xác nhận có 6 Lang Sương chung. A mốc 03, 05 hoặc 06 chỉ đánh con gần nhất tại (824, 395). B trễ 260 ms. Trong cửa sổ 2,6 giây, nếu B chỉ nhắm con đầu thì **600/600 lượt nhận 0 XP**. Nếu B chủ động đổi sang con thứ hai tại (872, 495) sau khi con đầu chết thì **600/600 lượt nhận 24 XP**. Cả hai cách đều giữ bước Kiểm tra Thềm cống. Bài thử dừng phát lệnh tới ID đã mất để tránh cơ chế tìm đích gần nhất của máy chủ. Chưa đo gửi lặp lệnh tới một ID chết hoặc A đuổi sang con thứ hai.

Đây là hai hành vi được lập trình. Kết quả chỉ xác nhận có con thay thế tại vị trí đã thử. Không suy ra tốc độ nhận biết của người chơi hoặc toàn bãi có bị chiếm lâu hay không.

## Hồi quy và cách chạy lại

- `npm.cmd test` trên Node 16.20.2 thành công **73/73 tệp** [trước](../hinh-anh/quest-race/logs/npm-base.txt) và [sau](../hinh-anh/quest-race/logs/npm-final.txt). Đã bổ sung ca vào bộ kiểm tra có sẵn. Mô phỏng và Chrome chạy riêng.
- [Desktop](../hinh-anh/quest-race/logs/desktop.txt) và [cảm ứng giả lập](../hinh-anh/quest-race/logs/touch.txt) đều đạt 6/6. [UI-03 hai phiên](../hinh-anh/quest-race/logs/ui03.txt) kiểm hủy tuyến, đổi vùng, chuyển đồ họa và hai bên cùng thấy đòn đánh. [Hành trình desktop](../hinh-anh/quest-race/logs/journey.txt) từ nhân vật mới hoàn thành Gõ nhịp qua cống, không mở nhật ký, 0 lần chết trước van, 1 lần hồi máu do kịch bản chủ động.
- Trong worktree thử, dùng Node có Playwright và Chrome cho các lệnh trình duyệt. Kết quả mới ở `.linh-khe/quest-race/` và `.linh-khe/ui03-p0b1/`. Các lệnh này không cần chạy bản chơi ở 4178.

```powershell
npm.cmd test
node tests/quest-race-simulation.mjs
node tools/quest-race-browser.mjs
node tools/quest-race-browser.mjs --touch
node tools/ui03-browser.mjs --combined --checks 1366
node tools/ui03-browser.mjs --combined 1366
```

## Chưa kiểm

Chưa quan sát 5 người mới, thiết bị cảm ứng thật, mạng xa có trễ hoặc mất gói, tranh bãi kéo dài hay tải đông người. Việc mở nhật ký để ghim tuần canh là bước chuẩn bị trong bài thử hai người. Hành trình nhân vật mới là bài thử riêng. Tiếp theo cần xem người mới có nhận ra dấu đổi mục tiêu và tự bấm lại hay không, theo phiếu trong báo cáo gốc. Chưa đề xuất thay đổi cân bằng từ các số đo này.
