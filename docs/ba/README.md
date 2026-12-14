# Đánh giá sản phẩm Linh Khê Online

**Cập nhật ngày 14/12/2026.** Khi giao việc, xem [lộ trình của đội](LO-TRINH-PHAT-TRIEN.md) và [thiết kế gốc](../Tu_Tien_2D_Agent.md). Các ưu tiên và số đo trong hồ sơ ngày 09/12 bên dưới dùng để tra cứu bối cảnh. Mã ưu tiên cục bộ của từng hồ sơ BA không thay đổi thứ tự mốc ở mục 16 của thiết kế mới.

Hồ sơ BA · 09/12/2026. Mục tiêu của bản Alpha là một người mới hiểu mình đang giúp ai, chơi trọn chặng Cốc Lam Vụ, chọn phái sau Trúc Cơ và có một hoạt động đáng làm cùng người khác. Bản Alpha công khai còn cần người chơi lấy lại được nhân vật, kiểm soát tương tác xã hội và báo lỗi.

[Vai trò Content kiêm BA của dự án](../../.codex/agents/linh-khe-content-designer.toml)

## Chơi một mình và chơi cùng

Chính tuyến, mọi ải đột phá, quyền mở kỹ năng/phái và các vật phẩm thiết yếu đều có đường hoàn thành một mình. Trận và cơ quan cần kiểm ở cấu hình một người. Bí cảnh hoặc sự kiện có cơ chế chia vai phải có phương án solo như làm từng nhịp, dùng nêm hoặc đổi vị trí. Kỹ năng và vật phẩm cần cho tiến độ luôn có đường nhận solo bảo đảm với giá trị công dụng tương đương. Hoạt động nhóm có thể ghi thành tích phối hợp riêng. Chơi cùng là một lựa chọn cho người muốn phối hợp, không phải điều kiện mở đường tu.

## Hồ sơ bàn giao

| Hồ sơ | Dùng để quyết định |
| --- | --- |
| [Lộ trình phát triển](LO-TRINH-PHAT-TRIEN.md) | Mốc đang làm, phân công, đối chiếu mã, cách kiểm chứng UI-01 và vòng chơi đầu. |
| [Hồi I và vòng chơi](HOI-I-VA-VONG-CHOI.md) | Nhịp truyện, cảnh chơi, nhiệm vụ phụ, hoạt động nhóm và lý do quay lại. |
| [Phàm giới một năm](PHAM-GIOI-MOT-NAM.md) | 52 gói nội dung solo, mốc 260 giờ, gói đầu và cách QA đo. |
| [Rà soát giao diện](RA-SOAT-GIAO-DIEN.md) | Quan sát bảng Nhiệm vụ, Nhân vật và thao tác trong game. Luồng, wireframe và ca nghiệm thu. |
| [Linh Lô và Sự kiện](LINH-LO-VA-SU-KIEN.md) | Trạng thái chế tác hiện tại, vòng nâng nhân vật, bố cục bảng và đặc tả sự kiện tuần, tháng, nhiều tuần. |
| [Buff, debuff và hiệu ứng trúng đòn](TRANG-THAI-CHIEN-DAU.md) | Hiện trạng, hướng thử Thiêu Đốt, Trúng Độc, Băng Phong, vai trò sáu phái và điều kiện nghiệm thu solo, hai tab, bãi đông. |
| [Mở rộng chiều sâu chiến đấu](MO-RONG-CHIEN-DAU.md) | Đối chiếu nguồn game và ưu tiên Phá Thế, đội hình quái, kèo theo địa hình và Bí tịch đổi cách chơi. |
| [Chí mạng và tốc độ](CHI-MANG-VA-TOC-DO.md) | Hiện trạng trong game, bộ chỉ số phụ, dòng đồ và phép đo theo sáu phái. |
| [Đối chiếu game](DOI-CHIEU-GAME.md) | Nguồn chính thức và cách chọn từng cơ chế phù hợp với quy mô phát triển. |
| [Võ học và thuộc tính Phàm giới](../chien-dau/VO-HOC-PHAM-GIOI/README.md) | Cây đã thiết kế và công thức thử. Dùng làm nguồn cho những kỹ năng và chỉ số đưa vào từng đợt. |

## Một người mới thực sự làm được gì

| Nhu cầu | Bằng chứng hiện tại | Khoảng trống ảnh hưởng đến lượt chơi |
| --- | --- | --- |
| Bắt đầu và trở lại nhân vật | Nhập đạo danh, vào vùng, Tiếp tục bằng hồ sơ đã lưu ở trình duyệt. Máy chủ lưu hồ sơ theo khóa. | Cần điểm vào rõ ràng, thông tin phiên và con đường khôi phục nhân vật khi đổi thiết bị. Khôi phục hồ sơ hiện hành là một phần yêu cầu ra mắt công khai. |
| Hiểu chuyện gì đang xảy ra | Cốt truyện *Dòng Nước Không Tên* có 24 nhiệm vụ chính qua 11 vùng, từ Cốc Lam Vụ đến Kiếp Phi Thăng. Trúc Cơ mở sáu phái. Sau Thử Mạch có Hộ Tống Dược Thuyền và vòng săn Tế Dược Tuần Canh. | Cần thêm nội dung có mục tiêu dọc đường tu và sau khi kết thúc Phàm giới. Mốc thời lượng được theo dõi trong hồ sơ Phàm giới một năm. |
| Biết làm gì ngay bây giờ | Nút Nhiệm vụ, bảng mục tiêu, chỉ đường và các thao tác NPC/vật thể đã có. | Các hành động như nhận, theo dõi, trả, chờ đủ điều kiện cần ngôn ngữ và tín hiệu riêng. Khi tải lại phải chỉ đúng NPC và vị trí hiện tại. Cần giữ bối cảnh phân biệt nhiệm vụ chính, phụ, mục tiêu sự kiện và đường tu. |
| Biết nhân vật mạnh lên thế nào | Có chỉ số chiến đấu, ô trang bị, túi đồ, xem chiêu, chế tác và luyện đan. Có khóa một phái ở Trúc Cơ. | Cần xem thay đổi ngay trước khi mặc, giải thích tác dụng trong trận và chỉ đường tăng. Cây kỹ năng, phân điểm và các nguồn sưu tầm võ học đã thiết kế cần được mở theo chặng. |
| Rủ người vào làm việc cùng | Hai phiên thấy nhau cùng vùng, đánh cùng quái/boss và nhận thưởng riêng theo đóng góp sát thương. Có danh sách đạo hữu trong vùng; Thử Mạch là ải cá nhân. | Cần mời, nhận lời, biết ai đang ở đâu, vào cùng một lượt và có việc để hỗ trợ nhau. Trạng thái đã xong/chưa xong và vào lại giữa lượt phải được giải thích. |
| Có mục tiêu sau khi hết chính tuyến đang làm | Boss vùng, tinh anh, thu nhặt, chế tác, chiến lợi phẩm và Bách khoa đã có. | Cần nhịp khám phá, thử thách kỹ năng có mục tiêu, sự kiện vùng có diễn biến và bí cảnh nhỏ. Thưởng lần đầu và nâng build cần có hướng chắc chắn để săn lặp là lựa chọn. |

[Bản đang chạy và cách vào](../../README.md) · [Vòng máy chủ](../../KIEN-TRUC.md) · [Dữ liệu tiến trình và kỹ năng](../../campaign-data.mjs) · [Các màn hình hiện tại](../../public/index.html)

## Ba vòng chơi nên nối thành một

| Thời lượng thiết kế | Việc người chơi thực hiện | Kết quả nhìn thấy |
| --- | --- | --- |
| 2–8 phút | Nghe một vấn đề, chọn mục tiêu, xem nơi đến, thực hiện một loại hành động rồi báo kết quả. | NPC đổi vị trí hoặc lời nói, bia cập nhật, luồng nước, đèn hoặc dấu đường trên màn chơi thay đổi theo tiến độ cá nhân. |
| 30–45 phút đầu | Theo Hồi I từ sự cố cống đến Thử Mạch. Có một lựa chọn chuẩn bị dễ hiểu, một trận cần đọc dấu và một đoạn kết mở tuyến sau. | Đủ 1.240 tu vi và Ấn Thử Mạch theo chính tuyến. Qua ải mới gặp quyết định chọn phái. Thời lượng cần xác nhận bằng lượt chơi mới. |
| Sau khi quay lại | Chọn tiếp chính tuyến, đi bí cảnh cùng người khác hoặc hoàn một mục tiêu vùng/bản võ học còn thiếu. | Nhật ký nhắc một việc có tiến độ, một việc có thể mời người khác và một phần thưởng biết trước. Có cách tự mở bài diễn tập với nội dung có giới hạn giờ hoặc người. |

Khi bản đồ là vùng dùng chung, một người đã thấy đoạn cứu bãi thuốc vẫn có thể giúp người mới. Dùng trạng thái riêng theo tiến độ để hiển thị cảnh tượng cá nhân. Dùng trạng thái chung cho một sự kiện vùng đang diễn ra. Người chơi xem được kết quả nhiệm vụ của mình sau khi tải lại và chỉ nhận thưởng một lần. Buộc người đến sau phải bắt đầu lại chỉ khi lượt chơi chung đã kết thúc theo luật công bố của lượt.

## Luồng giao diện theo thời điểm sử dụng

| Thời điểm | Thành phần và quyết định cần hỗ trợ |
| --- | --- |
| Trong giao tranh | Thấy HP, linh lực, mục tiêu, kỹ năng đang hồi và hình báo boss. Khi có nhóm, thấy người gục, người rời vùng hoặc đang nối lại. Bảng phụ thu gọn hoặc đóng được ngay. |
| Đi theo nhiệm vụ | Ghim một bước lên HUD. Mở bảng để xem ai giao, vì sao làm, bước hiện tại, phần thưởng và nút đúng trạng thái. Xem bản đồ nếu cần tự đi. Đánh dấu nơi thật sự có thể tương tác. |
| Tương tác NPC | Một lời thoại dễ hiểu và hành động có ý nghĩa như nhận việc, hỏi thêm, giao vật phẩm hoặc thử lại. Phân biệt người giao nhiệm vụ với vật trang trí. Kết quả phải phản hồi ngay khi bấm. |
| Chuẩn bị nhân vật | Nhìn cảnh giới và pháp khí đang dùng. Mở đủ ô trang bị; xem chỉ số sẽ thay đổi trước khi mặc. Hiển thị thuộc tính theo tác dụng kèm nguồn tăng. Chi tiết công thức nằm sau tooltip hoặc mục mở rộng. |
| Học võ và chế tác | Thấy mình đã học gì, thiếu yêu cầu nào, mang được chiêu nào và nguyên liệu kiếm ở đâu. Giữ một nơi nhất quán để kiểm tra nguồn vật phẩm, boss và bí tịch. |
| Chơi với đạo hữu | Mời tại danh sách người trong vùng hoặc qua lời mời trực tiếp, rồi thấy trạng thái sẵn sàng, mục tiêu nhóm và thưởng. Bản đầu cần ping và thông báo trạng thái. Chat giới hạn phạm vi có thể thêm cùng kiểm soát chặn, tắt tiếng và báo cáo. |
| Vào game hoặc gặp sự cố | Có thao tác Tiếp tục và lựa chọn máy chủ khi cần, chỉ rõ mất kết nối và kết quả gửi lệnh, có nút thử lại. HUD tự trở về trạng thái chơi sau phục hồi được xác nhận. |

## Backlog theo giá trị và phụ thuộc

P0 là cửa vào Alpha chơi thử có hướng dẫn. P1 hoàn thành vòng chơi có nhóm. P2 là cửa ra Alpha công khai. P3 mở thêm chiều sâu sau khi đã thấy người chơi quay lại vì các hoạt động lõi.

| Mức | Hạng mục | Điều thấy được khi bàn giao | Phụ trách và phụ thuộc |
| --- | --- | --- | --- |
| **P0 · 01** | Hồi I được trình diễn trong game | Người mới thấy gợn nước/đèn, hiểu Mộc Tầm cần tìm Thợ Nêm, thấy kết quả cứu bãi thuốc và đọc được mâu thuẫn của thẻ đồng. Đạt Thử Mạch bằng tuyến hiện có. | Content viết cảnh và lời thoại. Character làm biểu cảm/khung chuyển động cần thiết. Máy khách và máy chủ gắn tiến độ theo nhân vật. |
| **P0 · 02** | NPC, bảng Nhiệm vụ và bản đồ | Chỉ dẫn đúng mục tiêu sau nhận việc, đổi bước và tải lại. Trạng thái nhận, đang làm, có thể trả, chưa đủ điều kiện có hành động riêng. Bảng không che dấu boss trên màn nhỏ. | Content sở hữu tên và lời chỉ dẫn. UX và Client thực hiện. Dùng dữ liệu tiến độ từ P0 · 01. |
| **P0 · 03** | Bảng Nhân vật, Túi đồ và chọn phái | Cho thấy thay đổi khi mặc một món, cảnh giới, bộ chiêu và nguồn tăng. Quyết định chọn phái hiển thị cạnh nút xác nhận, tác dụng chiêu và điều kiện thi triển rõ. | UX/Client, Cân bằng và QA. Giữ dữ liệu trang bị và sáu bộ đang chạy. |
| **P0 · 04** | Hồ sơ trong bản chơi thử và trạng thái lỗi | Tải lại giữ đúng bước, trang bị và phái. Ngắt ngắn giữa nhiệm vụ/boss quay lại được khi lượt còn mở. Mỗi lần nhận thưởng chỉ cộng một lần. | Server và QA. Kiểm thử hai tab với dữ liệu QA riêng. |
| **P1 · 01** | Tổ đội nhỏ và ping | Mời/chấp nhận/từ chối, thấy tên và HP, sẵn sàng/rời đội, giúp người chơi khác tìm điểm tập hợp. Có chặn lời mời. | Server + UX/Client. Là nền cho mở bí cảnh nhóm. |
| **P1 · 02** | Một bí cảnh 1–3 người | Một người tự xử lý được đổi vị trí theo nhịp. Nhóm có thao tác phối hợp thật. Hiện mục tiêu, điều kiện tham gia lại và kết quả cá nhân. | Content, Character, Server/Client và QA. Dùng tổ đội nhỏ. |
| **P1 · 03** | Một sự kiện vùng nhiều bước và phần thưởng công bằng | Báo lúc có sự kiện, cho vào giữa sự kiện, biết đang ở giai đoạn nào. Hỗ trợ hiệu quả được ghi công. Có thử lại và đường lấy bản đầu bảo đảm. | Content và Cân bằng đặt mục tiêu/thưởng. Server ghi công và chống nhận trùng. |
| **P1 · 04** | Bộ võ học Trúc Cơ–Kim Đan và vòng chuẩn bị trang bị | Chọn/gán chiêu ở vòng nghỉ, có cấu hình cho boss và dọn quái, học Bí tịch đầu. Xem bộ đồ thay đổi điều gì trong một trận thử. | Character, Cân bằng và Server/Client. Dùng hồ sơ võ học và bố cục P0 · 03. |
| **P2 · 01** | Tài khoản, khôi phục và vận hành | Mở lại cùng nhân vật trên thiết bị thứ hai, có sao lưu đã thử khôi phục và tra được lần nhận thưởng có vấn đề. Theo dõi được giới hạn số người, lỗi và độ trễ. | Server, vận hành, QA. Ưu tiên trước khi mời cộng đồng chơi dài hạn. |
| **P2 · 02** | Giao tiếp, an toàn cộng đồng và trợ giúp | Chat phạm vi hợp lý, tắt tiếng/chặn/báo cáo, trợ giúp trên các màn đang dùng và cách gửi lỗi. | Sản phẩm, UX, Server/Client và QA. Dùng danh tính ổn định và công cụ xử lý báo cáo. |
| **P2 · 03** | Kinh tế cơ bản có đích | Kiếm vật liệu, chế tác nâng đồ, có chỗ tiêu linh thạch như sửa/rèn/đổi dòng nếu đáng đưa vào. Xem nguồn và kết quả trước khi trả phí. | Content, Cân bằng và Server. Mở giao dịch người chơi khi có theo dõi cấp đồ và nhu cầu trao đổi thật. |
| **P3** | Mở rộng sau Alpha | Thêm hồi truyện, vùng, bí cảnh, nghề và tông môn theo nhu cầu người chơi. Chợ, ghép đội tự động, PvP xếp hạng và raid đông người cần lượng người, kinh tế và cân bằng đủ để vận hành. | BA xác minh nhu cầu bằng nhóm người chơi thật trước khi lên lịch. |

## Các hệ thống cần đặc tả sau lát chơi đầu

| Nhóm | Phạm vi thiết kế | Mốc ra quyết định |
| --- | --- | --- |
| Nội dung Phàm giới | Hồi II–V có cảnh chuyển hồi, mục tiêu chính và nhắc lại manh mối. Mỗi vùng phục vụ một cột mốc truyện hoặc cách chơi. Nhiệm vụ phụ luân phiên điều tra, chế tác, giải cơ quan và cứu người. | Mở tiếp khi lượt thử Hồi I cho thấy người chơi hiểu câu chuyện và tự tìm được mục tiêu kế tiếp. |
| Tích lũy và hành trang | Xếp/lọc túi, nhặt hoặc xem xét đồ mới, so bộ đã mặc, xem nguyên liệu, phản hồi túi đầy. Bước kế tiếp là kho và bộ trang bị theo mục đích. | Sau khi vòng kiếm nguyên liệu, chế tác, mặc và thử đồ hoạt động liền mạch. |
| Xã hội | Bạn bè, mời lại người từng chơi chung, ping mục tiêu, quyền ở trong nhóm, chat, chặn, báo cáo. Tông môn thêm nhiệm vụ cộng đồng, cấp quyền và quy tắc thưởng sau. | Ưu tiên tổ đội nhỏ. Trước Alpha công khai phải có kiểm soát kênh được bật. |
| Kinh tế và trao đổi | Nguồn vào và nơi tiêu linh thạch, giá nguyên liệu, quy tắc ràng buộc vật phẩm. Kho chung, thư, giao dịch, chợ và nhật ký giao dịch là các đặc tả riêng. | Sau khi đo được nhịp rơi, cấp phát, thời gian chế tác và nhu cầu đổi giữa người chơi. |
| Tiếp cận và vận hành | Phím điều khiển, âm lượng, giảm hiệu ứng, cảm ứng, trợ giúp theo ngữ cảnh, lưu và khôi phục, tiếp nhận báo lỗi, theo dõi hiệu năng. | Kiểm tra trong từng đợt thay giao diện. Thử khôi phục và giới hạn tải trước mở cộng đồng. |

## Nghiệm thu theo hành trình

1. Mời người chưa biết game vào chơi với hồ sơ mới. Mục tiêu thử nội bộ là ít nhất 4/5 người tự tìm được NPC đầu và nói đúng vấn đề của cốc trong 5 phút. Ghi phiên bản, đường đi và chỗ cần người hướng dẫn.
2. Sau mỗi bước Tìm Thợ Nêm, giữ van và lấy thẻ, tải lại bằng đúng hồ sơ. Bảng chỉ đúng bước, NPC/địa điểm phục hồi đúng và cờ thưởng không lặp. Sau Hồi I, hỏi người chơi họ cứu ai và vì sao đi Trạm Tinh Môn.
3. Dùng màn 390 px và desktop, gõ hoặc chạm để mở các bảng, so trang bị và đóng trước giao tranh. Cả hai kích thước thấy nút chính và chỉ dẫn quan trọng. Người chơi đọc được phần hơn/kém của một món trong lượt thử, trước khi xác nhận thay đồ.
4. Trên hai máy khách, hai hồ sơ lệch bước, mời nhau vào hoạt động hợp lệ. So mã lượt, tiến độ chung, phần thưởng cá nhân và trường hợp người phụ chỉ thực hiện mục tiêu hỗ trợ. Ghi hình pha boss khi giao diện và hiệu ứng đồng đội cùng hiện.
5. Theo dõi lượt hoàn Thử Mạch, số người tìm được mục tiêu tiếp theo, số lời mời thành công và hoạt động đầu tiên sau khi quay lại. Dùng số liệu để ưu tiên thay đổi sau khi có người chơi thực. Các tỷ lệ ở trên là mục tiêu thử cho Alpha.

## Phạm vi của hồ sơ

Hồ sơ này đưa ra thứ tự thiết kế và bàn giao. Chỉ số, thời lượng, nhóm người, phần thưởng và các màn hình đề xuất cần kiểm chứng trước khi lên bản chơi. Các tài liệu mô tả nguyên tác theo quy tắc dự án. Nội dung kết nối giữa truyện và hệ thống mới được ghi là thiết kế Linh Khê. [Cốt truyện](../../COT-TRUYEN.md) · [Quy tắc bám nguyên tác](../../QUY-TAC-NGUYEN-TAC.md) · [Quy trình QA](../../KIEM-THU.md)
