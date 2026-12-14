# Linh Khê Online · Thiết kế nhân vật và sinh vật

Trong bản hoàn thiện Phàm giới, các họ quái có sprite và chuyển động riêng. Hồ sơ dưới đây giữ phần vai trò, dấu hiệu và đặc điểm dùng để đối chiếu. Xem [giao tranh thực tế](docs/chien-dau/PHAM-GIOI-GIAO-TRAN.md) để tra đòn boss và nguyên liệu chuyển thể.

Bộ đầu tiên phục vụ [sáu nhiệm vụ Cốc Lam Vụ](HE-THONG-TU-LUYEN.md#vòng-chơi-đầu-tiên-ở-cốc-lam-vụ). Tạo hình dựa trên nghề giữ mạch, đồ nghề bằng đồng, cấu trúc cửa nước và đời sống ở bãi thuốc. Mỗi nhân vật cần đọc được nghề, hành vi và hướng nhìn từ góc camera của game. Trạng thái đang dùng và trạng thái thiết kế được ghi riêng ở từng mẫu.

## Người chơi và NPC

Khi làm [UI-01](docs/ba/LO-TRINH-PHAT-TRIEN.md), đối chiếu [ảnh mẫu](docs/images/thiet-ke.png) với Vãn Triều và sáu đường tu của Linh Khê. Dùng [mã NPC trong atlas](public/actor-art.mjs) và [dữ liệu nhiệm vụ](campaign-data.mjs) để nối đúng nhân vật.

| Mẫu | Hình dáng và chi tiết nhận diện | Vai trò trong game | Trạng thái |
| --- | --- | --- | --- |
| **Vãn Triều** · `van_trieu` | Ống đồng bên hông, kiếm chẻ mũi, ủng thợ nước. Khi đo mạch, dừng chân và đưa ống đồng ngang ngực. | Mẫu người giữ mạch tập sự. Chiêu thức hiện tại là Lạc Diệp, Tụ Khí Chưởng và Dưỡng Tức. | Sprite và ba chiêu đã có. Động tác đo mạch là đề xuất. |
| **Mộc Tầm** · `moc-tam` | Dáng nhỏ, áo vạt ngắn, bó phao gỗ nhẹ trên lưng và dây đo mực nước ở tay. | NPC mở hồi I ở Lam Vụ Thôn. Giao việc đo bia, nhận báo cáo và chỉ đường cứu thợ. | Đã có. Khi xuất hiện ở Thôn Phàm Đăng, `moc-tam-pham-dang` dùng cùng hàng sprite. |
| **Thợ Nêm** · `tho-nem` | Tạp dề vải dày, hộp nêm ở hông, búa đầu vuông. Dáng đứng nghiêng về bên mang búa. | Người cần cứu ở chặng Trấn cốc. Sau khi về thôn, để lại nguyên liệu thử lò. | Đã có trong nhiệm vụ hộ tống. |
| **Bà Liên** · `ba-lien` | Giỏ thuốc rộng chiếm phần dưới dáng người, tay áo cuốn cao để cấy mầm. | Chỉ nơi hái Lam Diệp Thảo và hướng dẫn người chơi thử chế tác. | Đã có trong Dược mầm mùa ngược. |

Nhân vật và quái mở rộng cần có địa điểm, một mục đích tại đó, một tín hiệu nhìn được khi thu nhỏ và ít nhất một tác động đến nhiệm vụ hoặc giao tranh. Tái sử dụng một họ quái khi tổ hợp đòn hay vai trò trong đội thay đổi rõ.

## Bậc nguy hiểm và quái Cốc Lam Vụ

| Bậc | Người chơi cần đọc gì | Ví dụ |
| --- | --- | --- |
| **Thường** | Một hành vi chính và một nhịp phản công. Vai trò phân biệt bằng dáng và tín hiệu đòn. | Lang Sương áp sát. Mộc Ảnh giữ vùng. |
| **Tinh anh** | Một cơ chế tác động lên đường đi hoặc mục tiêu. Tín hiệu hiện đủ lâu để người mới nhận ra và phản ứng. | Bàn Căn Mộc Ảnh khóa lối đến van. |
| **Thủ lĩnh** | Một đòn chỉ huy tương tác với quái trong nhóm, có cách phá nhịp của cả nhóm. | Đề xuất Khiếu Nguyệt Lang gọi bầy bằng tiếng hú ngắn. Người chơi có thể ngắt hú hoặc tách đàn. Dành cho sự kiện bờ sau bản Trúc Cơ. |
| **Boss** | Nhiều nhịp tấn công, một chuyển pha thấy rõ và một hành động do người chơi thực hiện để tạo thời cơ. Có thiết kế solo và nhóm. | Hàm Tỏa Sương Lang trong lượt nhiệm vụ riêng. |

Bậc dùng ký hiệu và tên ở thanh mục tiêu. Cảnh giới đề xuất hiển thị riêng. Cài đặt giảm hiệu ứng giữ hình báo đòn và ranh giới tác động.

| Mẫu | Vai trò và tín hiệu | Đối phó và phần thưởng |
| --- | --- | --- |
| **Lang Sương** · `wolf`, thường, Luyện Khí sơ kỳ | Đi thấp, hạ vai và cào thành hai vệt song song. Khóa hướng rồi vồ thẳng. Có nhịp chống chân sau khi lao. | Né ngang khi hướng đã khóa, quay lại đánh trong nhịp hồi. Rơi Lang Nha và Tinh Phách. |
| **Mộc Ảnh** · `spirit`, thường, Luyện Khí sơ kỳ | Chậm, bám khu vực. Rễ phồng và vẽ vòng răng cưa ở vị trí người chơi lúc bắt đầu đòn, sau đó cắm xuống vòng. | Rời vòng khi thấy rễ phồng hoặc giữ khoảng cách bằng Tụ Khí Chưởng. Rơi nguyên liệu thảo mộc và Tinh Phách. |
| **Bàn Căn Mộc Ảnh** · `moc_anh_ben_re`, tinh anh, Luyện Khí trung kỳ | Vành rễ như nơm úp. Hai nút rễ nối về chốt van, đường nối hiện trên đất. Ra đòn trói với tín hiệu đã xuất hiện ở Mộc Ảnh thường. | Phá một nút để mở lối hoặc dụ Lang Sương vồ trúng. Nhận dấu kiểm mục tiêu van khi hoàn tất. Vật liệu phù là thưởng thêm. |
| **Hàm Tỏa Sương Lang** · `suong_lang_ngoam_khoa`, boss, Luyện Khí hậu kỳ | Sói đầu đàn kéo lê một chân, vòng khóa đồng kẹt ở vai. Cú lao có vệt dài, pha hai có gợn chéo từ hai cửa nước. | Đổi bờ qua phần còn khô, mở van để giảm áp và tạo lúc đánh trả. Nhận Ấn Thử Mạch từ nhiệm vụ. |

Hai quái thường đã có mẫu hình và hành vi áp sát trong bản demo. Các kiểu ra đòn riêng, ký hiệu bậc và những mẫu còn lại là thiết kế mới.

## Hàm Tỏa Sương Lang

1. **Dụ cú lao.** Boss cào đất thành vệt dài. Sau khi khóa hướng, người chơi né sang bên. Boss hụt đòn và lộ sườn trong nhịp hồi.
2. **Hạ áp cửa xả.** Khi chuyển pha, nước từ hai cửa rung thành gợn chéo. Người chơi chạy sang bờ khô, vận hành van và mở một nhịp đánh trả. Solo có chốt giữ tạm tại van. Duo có thể chia một người dẫn cú lao và một người thao tác, rồi đổi vai. Chốt thao tác lại được nếu chạy hụt nhịp.
3. **Nhận kết quả.** Máy chủ tính đóng góp ở sát thương, hồi phục có hiệu quả, dẫn đòn theo mục tiêu hoặc mở van. Người đủ điều kiện và đang ở đúng bước nhiệm vụ nhận tiến độ của mình. Người chơi đã qua có thể giúp mà không nhận lại thưởng chính tuyến. Thất bại được vào lại từ đầu lượt.

## Quy chuẩn bàn giao sprite và hành vi

- Hồ sơ có tên và mã ổn định, loại, vùng, chặng nhiệm vụ, silhouette, dáng nghỉ, chi tiết nhận diện, vai trò, hành vi thường, tín hiệu, cách đối phó và phần thưởng. Ghi trạng thái rõ theo từng mẫu gồm ý tưởng, sprite, tích hợp và đã chơi thử.
- Xuất PNG nền trong suốt, kèm chú giải atlas cho hàng cột, kích thước khung, hướng, thời lượng và neo chân. Xem [kết xuất và chuyển động của game](KIEN-TRUC.md) trước khi chốt bố cục. So dáng với bản đồ và Vãn Triều ở tỷ lệ camera thật. Nhân vật có mặt trước và sau, trường hợp đồ nghề lệch vai cần hình đúng hai phía.
- NPC cần đứng, đi khi hộ tống và thao tác công cụ. Quái cần đứng, đi, chuẩn bị đòn, ra đòn, hồi đòn, trúng và gục. Boss có hình riêng cho chuyển pha. Cử chỉ, khung thân và điểm đặt chân giữ được khi đổi hiệu ứng.
- Mỗi đòn có vùng tác động, thời điểm báo, lúc chốt hướng, lúc áp sát thương, nhịp hồi và điều kiện hủy rõ ràng. Dải, vòng răng cưa và gợn chéo phân biệt được cả khi giảm hiệu ứng. Máy chủ quyết định thời điểm và phạm vi gây sát thương. Hai máy khách dựng hiệu ứng từ cùng một sự kiện và cùng điểm chốt.
- Thử ở map thật với cả solo và hai người. So vùng nguy hiểm hiển thị với vùng trúng đòn, hành vi quay về khi ra khỏi bãi, mất kết nối giữa lượt và hồi sinh quái bằng ID mới. Bản thử cần cho thấy người chơi né được sau khi quan sát dấu hiệu, dùng được đòn đánh trả và hoàn thành nhiệm vụ ngay cả khi loot ngẫu nhiên không rơi.

## Agent thiết kế nhân vật

Cấu hình dự án nằm tại [cấu hình agent Linh Khê](.codex/agents/linh-khe-character-designer.toml). Mở chat trong project Linh Khê rồi yêu cầu, chẳng hạn, “Dùng agent `linh_khe_character_designer` để thiết kế ba NPC ở Trạm Tinh Môn theo quy chuẩn của dự án.”
