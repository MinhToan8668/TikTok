# Màu 1: cân bằng, khớp cảnh, chỉnh cục bộ, conform (Resolve 20)
Ghi chú học từ *The Colorist Guide to DaVinci Resolve 20* (Daria Fissoun, Blackmagic Design), PDF tr. 1–206.
Viết lại bằng lời riêng. Số trang là **trang của tệp PDF** (số in trên giấy ở phần bài học = số PDF − 26).

Cách hiểu các con số: mức trên scope tính theo thang 10-bit, 0–1023. Các trị số kiểu "Contrast 1.1" là ví dụ sách dùng
cho một cảnh cụ thể, lấy làm điểm xuất phát chứ không phải công thức.

## Mở đầu: cài đặt và giao diện trang Color
### Bản miễn phí và bản Studio
- Hầu hết nội dung sách làm được bằng bản miễn phí. Tính năng chỉ có ở Studio vẫn thử được trên bản miễn phí nhưng hình bị đóng watermark; bấm bỏ hộp cảnh báo là làm tiếp được.
- Những thứ sách ghi rõ cần Studio trong phần này:

| Tính năng | Dùng để | Trang PDF |
|---|---|---|
| AI Depth Map | tách tiền cảnh / hậu cảnh | 64–67 |
| Magic Mask | tự nhận và bám người, vật | 25 |
| Tilt-Shift Blur | giả xoá phông | 105–106 |
| Sky Replacement | thay trời | 128–134 |
| AI Face Refinement | làm đẹp, chỉnh da mặt | 145–154 |

- Trên Mac, sách khuyên tải từ web Blackmagic thay vì Mac App Store, vì bản App Store để tệp ở vị trí khác.
(tr. PDF 13, 25, 27, 64, 66, 105, 128, 145–146)

### Quick Setup lần đầu mở máy
- Các bước hỏi: ngôn ngữ, kiểm tra hệ điều hành và card đồ hoạ, độ phân giải dự án (mặc định 1080 HD), nơi lưu tệp phụ, kiểu phím tắt.
- "Nơi lưu" ở đây là scratch disk cho tệp Resolve tự sinh ra, không phải chỗ để footage. Mặc định là thư mục Movies (macOS) hoặc Videos (Windows).
- Giữ bộ phím **DaVinci Resolve** nếu muốn học theo sách; đổi sang bộ phím phần mềm khác thì nhiều phím tắt dưới đây không còn đúng.
- Người đã quen có thể bấm bỏ qua Quick Setup.
(tr. PDF 14–20)

### Các khu trên trang Color

| Khu | Việc |
|---|---|
| Gallery | giữ still để so sánh hoặc chép grade; still có thể nhập từ ngoài, xếp theo album |
| Viewer | xem khung hình, wipe, split screen, Highlight, bypass grade |
| Node Editor | sắp thứ tự các bước chỉnh |
| Thumbnail timeline | mỗi clip một ảnh nhỏ, bấm để nhảy tới clip |
| Mini-timeline | giống cấu trúc track ở trang Edit |
| Left palettes | Camera Raw, Color Match, Primaries, High Dynamic Range, RGB Mixer, Motion Effects |
| Central palettes | Curves, ColorSlice, Color Warper, Qualifier, Window, Tracker, Magic Mask, Blur, Key, Sizing, 3D |
| Góc phải dưới | Keyframes, Scopes, Info |

- Nút trên interface toolbar ở đầu trang bật/tắt từng khu; ẩn Gallery hoặc Mini-timeline để viewer rộng hơn.
- Rê chuột lên nút bất kỳ để xem tên.
- Màn hình nhỏ hơn 1920×1080: palette trái và giữa bị gộp thành một danh sách, vài palette tách thành hai trang (ví dụ Matte Finesse). Chức năng vẫn đủ.
- Giao diện bị rối: **Workspace > Reset UI Layout**. Cửa sổ chưa vừa màn hình: **Workspace > Full Screen Window**.
- Menu ở góc trái dưới viewer (onscreen control menu) chọn loại điều khiển hiện trên hình: Qualifier, Power Window, Off... Không thấy đường viền window thì kiểm tra chỗ này trước.
(tr. PDF 21–25, 37, 44, 107–108)

### Blackmagic Cloud
- Trả phí theo tháng cho một project library trên mạng; mở từ tab **Cloud** trong Project Manager.
- Mời thêm được tối đa 10 người vào một dự án; mỗi người tự relink về footage nằm trên máy mình. Bật Multiple User Collaboration để cùng làm một lúc.
(tr. PDF 26)

## Bài 1 – Balancing Footage (cân bằng footage)
### Ba loại tệp để chia sẻ hoặc lưu dự án

| Đuôi | Chứa gì | Xuất từ đâu |
|---|---|---|
| `.drt` | một timeline, không có media | Media Pool |
| `.drp` | cả dự án: bin, timeline, metadata; không có media | Project Manager |
| `.dra` | cả dự án kèm toàn bộ media (là một thư mục) | Project Manager |

- Tạo `.dra`: Project Manager > chuột phải thumbnail dự án > **Export Project Archive**.
- Mở `.dra`: Project Manager > chuột phải vùng trống > **Restore Project Archive**.
- Nhập `.drp`: Project Manager > chuột phải vùng trống > **Import Project**.
- Chuyển máy hoặc cất dự án đã xong thì `.dra` chắc nhất vì không phải đi tìm lại footage.
(tr. PDF 30–31, 170, 190)

### Tự lưu và sao lưu dự án
- Ở **DaVinci Resolve > Preferences > User > Project Save and Load**.
- **Live Save**: bật sẵn, ghi đè dự án sau mỗi thay đổi. Chống mất việc khi treo máy, nhưng không giúp quay về bản cũ.
- **Project backups**: phải tự tick. Tạo bản `.drp` riêng theo phút / giờ / ngày. Mức sách gợi ý:
  - phút: giữ mặc định 10 phút một bản (6 bản mỗi giờ)
  - giờ: 24
  - ngày: 180 (khoảng 6 tháng)
- **Timeline backups**: tick thêm để có bản `.drt` của timeline đang làm. Nhẹ hơn nhiều, dùng khi chỉ cần lấy lại một bản dựng.
- Bấm **Browse** chọn nơi lưu, có thể là ổ ngoài.
- Chỉ sinh bản sao khi có thao tác, và chỉ cho timeline vừa động tới.
- Lấy lại bản cũ: Project Manager > chuột phải dự án > **Project Backups**, hoặc mở thẳng tệp `.drp` trong thư mục sao lưu.
(tr. PDF 32–33)

### Quy trình chỉnh màu tổng quát

| Giai đoạn | Mục tiêu | Công cụ |
|---|---|---|
| Normalization + balancing | trải đủ dải sáng, khử ám màu | Primaries wheels/bars, Curves |
| Shot matching | các cảnh cạnh nhau giống nhau | scopes, still, Shot Match |
| Secondary | chỉ sửa một phần khung hình | Qualifier, Window, HSL curves, Color Warper, Magic Mask |
| Creative grade (look) | tạo cảm xúc, thời gian, địa điểm | cả primary lẫn secondary |

- **Primary** tác động toàn khung hình, **secondary** chỉ một phần.
- Vì sao cân bằng trước: cùng một look đặt lên các cảnh đã khớp sẽ cho kết quả đồng đều; đặt lên các cảnh lệch thì vẫn lệch y như cũ.
- Hai cách chọn vùng của secondary: **keying** (chọn theo hue / saturation / luminance) và **masking** (vẽ hình). Dùng chung là mạnh nhất: key lấy viền sạch, window chặn key ăn sang chỗ khác trùng màu.
- Qualifier và window tự nó không đổi hình, chỉ là vùng chọn cho công cụ chỉnh màu.
- Nhiệt màu gợi cảm xúc: ấm nghiêng về tích cực, lạnh nghiêng về tiêu cực.
- Thứ tự không cứng. Có người đặt LUT hoặc node quản lý màu trước rồi mới sửa primaries phía trước nó. Hãy nhìn cây node như dòng tín hiệu từ Input sang Output, không phải lịch làm việc.
- Sơ đồ cổ điển: Normalize/Balance → Match → (Qualifier // Window chạy song song) → Creative Grade.
(tr. PDF 34–36, 165–166)

### Đọc Waveform
- Mở: nút **Scopes** ở góc phải trang Color, chọn **Waveform** trong menu đầu bảng.
- Trục dọc là độ sáng: đáy 0 là đen, đỉnh 1023 là trắng (10-bit). Trục ngang khớp với vị trí trái–phải trong khung hình.
- Ba kênh RGB chồng lên nhau. Chồng khít thì vệt thành trắng: vùng đó trung tính. Một màu trồi lên: hoặc vật có màu đó, hoặc ảnh đang ám màu.
- Vệt vượt dưới 0 hoặc trên 1023 là bị clip, mất chi tiết.
- Nút Settings ở góc phải bảng Scopes:
  - bấm **Y** để chỉ xem độ sáng
  - bỏ **Colorize** cho vệt trắng dễ đọc
  - kéo thanh độ sáng của waveform để thấy phần vệt mờ
- Khi chỉnh sáng thì xem Y; khi chỉnh màu thì bật lại RGB + Colorize.
(tr. PDF 38–39, 42, 47, 50)

### Mức waveform để nhắm tới

| Phần ảnh | Mức gợi ý |
|---|---|
| Vùng tối | nằm trên điểm đen khoảng 5–10% |
| Vùng sáng thông thường | dừng quanh 90% |
| 10% trên cùng | chừa cho đèn, cửa sổ, phản chiếu kim loại |
| Điểm sáng trên da | khoảng 50–75% |

- Đây là mốc bắt đầu, còn phải nhìn ngữ cảnh: cửa sổ rất sáng được phép cao hơn 90%; vùng tối còn chi tiết cần giữ thì để trên 0 nhưng dưới vạch 128.
- Không có mảng trắng chuẩn trong hình thì dùng da người làm mốc.
(tr. PDF 40–41, 49)

### Primaries wheels: Lift, Gamma, Gain, Offset

| Bánh xe | Vùng chính |
|---|---|
| Lift | vùng tối |
| Gamma | vùng trung |
| Gain | vùng sáng |
| Offset | cả ảnh, đều nhau |

- Chấm giữa bánh xe chỉnh **màu**. Thanh ngang bên dưới (**master wheel**) chỉnh **độ sáng** của vùng đó (cả YRGB).
- Mũi tên ở góc mỗi bánh xe để reset riêng; **Reset All** ở góc palette để reset hết.
- Thứ tự nên làm:
  1. Lift master: đặt đáy.
  2. Gain master: đặt đỉnh.
  3. Gamma master: chỉnh độ sáng chung.
  4. Contrast, rồi Pivot.
  5. Cuối cùng mới cân màu.
- Đặt sáng tối trước vì mắt người nhạy nhất với nguồn sáng, bóng và tương phản.
- Các núm ảnh hưởng qua lại (kéo Gain thì vùng trung cũng lên), nên đi lại vài vòng là bình thường.
(tr. PDF 24, 37, 40–42, 45)

### Contrast và Pivot
- **Contrast** đẩy vùng sáng và vùng tối ra xa nhau. Mặc định 1.0, tối đa 2.0.
- **Pivot** là điểm xám giữa để Contrast xoay quanh. Kéo sang trái thì ảnh sáng lên mà vẫn giữ mức tương phản.
- Contrast đang ở 1.0 thì kéo Pivot không có tác dụng gì.
- Tăng Contrast xong thấy ảnh hơi tối: chỉnh Pivot, đừng vội kéo lại các bánh xe.
(tr. PDF 41–42, 60, 70)

### Khử ám màu
- Nguyên tắc: thêm **màu đối** của màu đang thừa. Ám đỏ thì kéo về phía cyan, thiếu blue thì ảnh ngả vàng. Kéo quá tay sẽ lòi ra chính màu đối.
- Chọn bánh xe theo chỗ kênh màu bị trồi: ở nửa trên scope thì dùng Gain, ở vùng tối thì dùng Lift, ở giữa thì dùng Gamma.
- Bẫy: cảnh vốn nhiều gỗ, đất, tường đỏ khiến scope trông như ám đỏ. Đừng cân theo cả khung hình, hãy tìm một mảng đáng lẽ trung tính.
- **Display Qualifier Focus** giúp tìm mảng đó:
  1. Bảng Scopes > menu tuỳ chọn > **Display Qualifier Focus**.
  2. Menu góc trái dưới viewer để **Qualifier**.
  3. Rê chuột trên hình, ba vòng R/G/B trên waveform chỉ đúng giá trị điểm dưới con trỏ.
  4. Kéo chấm màu tới khi ba kênh ở đúng mảng đó chồng nhau thành trắng.
- Ngoại lệ: hoàng hôn, bình minh, đèn màu. Ba kênh lệch nhau là đúng với cảnh, đừng ép về trung tính.
(tr. PDF 42–45, 51, 62, 83)

### Bật/tắt để so trước và sau
- Bật/tắt node đang chọn: Command-D / Ctrl-D, hoặc bấm số của node.
- Bật/tắt cả cây node: Shift-D, hoặc nút Bypass Color Grades and Fusion Effects ở góc phải trên viewer.
- Undo ở trang Color lưu **riêng cho từng clip**: chỉ lùi thao tác của clip đang chọn, dù clip khác vừa được sửa sau.
(tr. PDF 43, 45, 79)

### Custom Curves
- Bánh xe chỉnh theo vùng rộng; curve cho đặt điểm ở đúng mức sáng cần sửa, nên chính xác hơn.
- Trục ngang chọn mức sáng, trục dọc dời mức đó. Điểm trái dưới là điểm đen, điểm phải trên là điểm trắng.
- Mặc định Y dính với R, G, B; sửa cả bốn cùng lúc thì **saturation cũng đổi**. Bấm nút kênh **Y** để tách ra, chỉ đổi độ sáng.
- Chỉnh sáng:
  1. Kéo điểm đen sang phải tới khi đáy vệt vẫn còn trên 0.
  2. Kéo điểm trắng sang trái (chạy dọc cạnh trên) tới khi đỉnh vệt quanh 90%.
  3. Bấm lên đường curve để thêm điểm cho vùng trung, kéo lên/xuống.
- Chỉnh màu: bấm R, G hoặc B để tách kênh, kéo điểm đầu cho vùng sáng, thêm điểm giữa cho vùng trung, tới khi ba kênh trùng.
- Sửa một kênh thường lộ ra lệch ở kênh khác (hạ red xong thấy ngả vàng thì nâng blue). Làm lần lượt.
- **Shift-click** để thêm điểm mà đường curve không bị giật theo con trỏ.
- Nút **Expand** ở góc phải palette biến Curves thành cửa sổ nổi, kéo to để chỉnh tinh; bấm X để thu lại.
- Muốn hình to khi chỉnh: **Workspace > Viewer Mode > Enhanced Viewer**.
(tr. PDF 46–52, 70)

### Log wheels khác Primaries wheels ở đâu

| | Primaries wheels | Log wheels |
|---|---|---|
| Vùng | Lift / Gamma / Gain, chồng lên nhau rất rộng | Shadow / Midtone / Highlight, gần như tách rời |
| Kéo vùng sáng | kéo theo cả vùng trung và một phần vùng tối | gần như chỉ vùng sáng |
| Hợp với | đặt dải sáng ban đầu, chuyển màu mượt kiểu phim | cứu vùng cháy / tối, tinh chỉnh một khoảng hẹp |
| Nhuộm hai màu (tối xanh, sáng đỏ) | hoà vào nhau êm | tách rõ, vùng giữa giữ nguyên |
| Tham số riêng | không | **Low Range**, **High Range** |

- Mở: icon ngoài cùng bên phải trong nhóm chế độ của palette Primaries. Phím Option-Z / Alt-Z đổi qua lại.
- **Low Range** là ranh giới tối–trung, **High Range** là ranh giới trung–sáng. Kéo Low Range sang trái thì vùng tối hẹp lại; kéo High Range sang phải thì vùng sáng hẹp lại.
- Ảnh chụp giao diện trong sách: Pivot 0.435, High Range 0.550.
- **Offset** là một ở cả hai chế độ, đổi bên này bên kia đổi theo.
(tr. PDF 54–60, 68, 70)

### Cứu vùng tối bị bẹt
Dùng khi tiền cảnh ngược sáng, chi tiết tối dồn vào một dải hẹp sát đáy.

1. Nâng **Gamma** master, không dùng Gain để khỏi cháy trời.
2. Thử Lift: nếu cả ảnh tối sầm thì reset, đó là dấu hiệu cần log wheels.
3. Sang log wheels, hạ **Shadow** master tới sát 0 mà chưa clip.
4. Kéo **Low Range** sang trái cho vùng Shadow hẹp lại, hạ Shadow tiếp để giãn chi tiết.
5. Lặp bước 3–4 tới khi thấy rõ chi tiết, rồi quay lại color wheels để khử ám màu vùng tối.
(tr. PDF 61–64, 68)

### Parade: bắt lỗi cháy từng kênh
- Parade vẽ như Waveform nhưng tách ba kênh nằm cạnh nhau.
- Waveform chế độ Y có thể trông vẫn an toàn trong khi riêng kênh red đã cháy, hay gặp với hoàng hôn hoặc vật rất rực. Kiểm Parade trước khi kéo Gain ở cảnh màu gắt.
(tr. PDF 61–62)

### Tách tiền cảnh bằng AI Depth Map (Studio)
- Hiệu ứng phân tích cảnh rồi tạo **matte** theo độ sâu: trắng là được chọn trọn, đen là không, xám là chọn một phần. Hợp với phỏng vấn, cảnh ngoài trời thiếu sáng.
- Cách làm:
  1. Effects > **Resolve FX Refine** > kéo **Depth Map** lên node chứa phần chỉnh; đợi phân tích.
  2. Mở **Resulting Map Adjustment**, tick **Adjust Map Levels**.
  3. Hạ **Near Limit** (ví dụ 0.200) cho tiền cảnh trắng hơn; hạ **Gamma** (ví dụ 0.750) để đẩy lùi hậu cảnh.
  4. Bỏ tick **Depth Map Preview** để xem hình thật.
  5. Mở **Map Finesse**, tick **Postprocessing**: tăng **Blur** (0.750) cho viền mềm, chỉnh **Contract/Expand** (-1.000) để bớt quầng quanh cây.
- Đừng quên tắt Preview, nếu không viewer cứ hiện ảnh đen trắng.
(tr. PDF 64–68)

### Mẹo: thử công cụ trên dải gradient
- Trang Edit > Effects > **Toolbox > Generators**, kéo một generator xuống timeline, chuột phải > **New Compound Clip** thì mới thấy nó ở trang Color. Kéo thử wheels, Contrast và nhìn Waveform để hiểu từng núm.
(tr. PDF 54, 60)

### Mini Panel (bàn điều khiển rời)
- Chỉ có ba trackball: bấm nút **Offset** thì trackball Gain thành Offset, còn Lift và Gamma chuyển sang temperature và tint. Bấm lại để trở về.
- Curves: các núm chỉnh đồng thời các mốc 0, 20, 40, 60, 80, 100%.
- Windows: các núm chỉnh size, pan, tilt, aspect, softness, opacity; phím kiểu **Node + Circle** tạo node mới kèm sẵn window.
- Qualifier, Tracker, HSL curves: bấm mũi tên trái/phải để sang trang điều khiển kế.
(tr. PDF 30, 46, 53, 109, 117, 122, 163)

## Bài 2 – Creating Color Continuity (khớp màu các cảnh)
### Chọn chiến lược khớp

| Tình huống | Cách |
|---|---|
| Nguồn rất tạp, ánh sáng mỗi cảnh một kiểu | cân bằng từng cảnh một (tốn công nhất) |
| Chỉ một hai cảnh lệch (quay bù, stock) | chỉ sửa những cảnh đó cho giống phần còn lại |
| Nhiều nhóm máy hoặc nhiều ngày quay | chọn một **hero shot**, kéo các cảnh khác theo |

- Chọn hero shot theo một trong hai hướng: cảnh khiến các cảnh khác phải đổi ít nhất, hoặc cảnh gần với look cuối nhất (để bước sáng tạo chỉ còn tăng cường chứ không phải đảo ngược).
- Nên lấy cảnh **toàn/rộng** làm hero: có đủ nguồn sáng, bóng, đồ vật, người. Cận cảnh ít dữ liệu để so.
- Cảnh sẽ khớp theo hero thì có thể bỏ qua bước cân bằng riêng.
(tr. PDF 71–74)

### Flag, marker và lọc clip
- Dùng khi timeline dài: đánh dấu clip cần sửa trời, cháy sáng, lộ mic... rồi lọc chỉ còn nhóm đó.
- Gắn flag: chuột phải clip > **Flags** > màu, hoặc phím **G** (mặc định xanh dương). Chọn nhiều clip bằng Command/Ctrl-click hoặc Shift-click rồi bấm G.
- Double-click flag trên thumbnail để đổi màu hoặc viết ghi chú.
- Đổi màu mặc định của phím G: trang Edit > toolbar > mũi tên cạnh icon cờ. Bỏ chọn hết clip trước, nếu không clip đang chọn sẽ bị gắn cờ luôn.
- Lọc: trang Color > mũi tên cạnh nút **Clips** > **Flagged Clips** > màu. Chọn thêm màu để cộng nhóm. Nút Clips có gạch đỏ nghĩa là đang lọc; **All Clips** để bỏ.
- Tưởng mất clip ở trang Color: kiểm tra bộ lọc này trước.

| | Flag | Marker |
|---|---|---|
| Phím | G | M |
| Gắn vào | cả clip nguồn, hiện ở mọi chỗ clip đó xuất hiện trong dự án | một khung hoặc khoảng thời gian của đúng lần dùng đó |

(tr. PDF 74–77, 98)

### Làm việc với node cơ bản
- Thêm node nối tiếp: chuột phải node > **Add Node > Add Serial** (Option-S / Alt-S).
- Mỗi việc một node (Balance, Match, Sky, Vignette...) và đặt tên bằng chuột phải > **Node Label**. Dễ tắt thử, dễ sửa, dễ chép riêng.
- Gán phím cho đặt tên: **DaVinci Resolve > Keyboard Customization**, tìm lệnh **Label Selected Node**. Sách gợi ý phím Tab vì chưa lệnh nào dùng.
- Chép grade của một node: chọn node, Command-C / Ctrl-C, sang clip khác chọn một node, Command-V / Ctrl-V.
- Giữ chuột giữa kéo để di chuyển trong Node Editor; thanh trượt đầu bảng để phóng node.
- Xoá plug-in khỏi node: chuột phải node > **Remove OFX Plugin**, hoặc icon thùng rác trong Effects Settings.
(tr. PDF 78–79, 84, 86–87, 125, 154)

### Shot Match (tự động)
1. Đứng ở clip **cần sửa**, tạo node mới cho phần khớp.
2. Chuột phải clip **mẫu** > **Shot Match to This Clip**.
3. Bật/tắt node để xem, rồi sửa tay bằng Lift / Gamma.

- Không thấy lệnh này: bạn đang chuột phải vào chính clip đang chọn.
- Thuật toán không hiểu ngữ cảnh ánh sáng nên chỉ là bước đầu, hợp với xem nhanh tại trường quay, dailies, hoặc trộn nhiều máy. Vẫn phải biết khớp tay bằng scope.
(tr. PDF 78–80, 97–98)

### Khớp bằng still + wipe
1. Ở clip mẫu: chuột phải viewer > **Grab Still**. Still vào Gallery; double-click bên dưới để đặt tên.
2. Sang clip cần khớp, double-click still để hiện wipe; kéo vạch chia.
3. Scopes để **Parade**: scope cũng chia đôi theo vạch wipe.
4. Chỉnh, rồi bấm nút **Image Wipe** để tắt.

- Đảo hai bên wipe: Option-W / Alt-W. Bật/tắt wipe: Command-W / Ctrl-W. Có người kéo vạch sát mép rồi bật/tắt liên tục để so toàn khung.
- Số dưới still cho biết track, số clip, thứ tự still của clip đó. Still còn mang theo dữ liệu grade của clip gốc, sau này dùng để chép grade.
- Đừng cố làm hai parade giống hệt nhau vì nội dung khung hình khác nhau. Khớp **tương quan** giữa ba kênh: đỉnh, đáy, phần dồn ở vùng trung.
(tr. PDF 80–88)

### Khớp bằng Primaries color bars
- Đổi palette Primaries sang **Color Bars**: cùng dữ liệu với wheels nhưng chỉnh từng kênh Y/R/G/B được riêng. Lăn chuột trên thanh để nhích tinh.
- Thứ tự:
  1. Nhìn kênh green. Dùng **Lift Y**, **Gain Y**, **Gamma Y** cho đáy, đỉnh, giữa khớp với mẫu.
  2. Sau đó chỉnh Red và Blue ở Lift.
  3. Rồi Blue Gain, Red Gain, cuối cùng Red Gamma; quay lại bù nếu lệch.
- Vì sao bắt đầu từ green: theo sách, green góp hơn 70% độ sáng, red khoảng 20%, blue dưới 10%.
- Thanh **Y** chỉ đổi độ sáng; master wheel đổi cả RGB nên động tới saturation.
(tr. PDF 82–87)

### Khớp bằng Curves và wipe trực tiếp từ timeline
- Không cần grab still: chuột phải clip mẫu > **Wipe Timeline Clip**. Clip đang làm mẫu có viền xanh trên timeline.
- Mẫu là cảnh rộng còn clip đang sửa là cận: phóng riêng ảnh mẫu để so cho công bằng.
  1. Palette **Sizing** > góc phải chọn **Reference Sizing**.
  2. Zoom, pan, tilt cho khung gần giống. Thao tác này không đụng tới clip thật.
  3. Xong nhớ **reset** Reference Sizing, nếu không mọi ảnh mẫu sau đó đều bị phóng theo.
- Tắt **Lum Mix** trước khi khớp từng kênh (xem mục dưới).
- Ở mỗi curve R, G, B: kéo điểm đen và điểm trắng cho đáy, đỉnh khớp; rồi thêm điểm giữa để khớp vùng trung.
- Đỉnh và đáy đã khớp mà màu vẫn khác: vùng trung đang lệch.
- Lệch nhỏ về độ nổi khối thì dùng Contrast, đừng cố vặn curve.
- Bỏ qua các phần vệt thuộc về vật chỉ có ở một trong hai khung hình.
(tr. PDF 87–93)

### Lum Mix: vì sao kéo một kênh mà kênh khác cũng nhảy
- Mặc định Resolve giữ độ sáng tổng không đổi: đổi một kênh thì hai kênh còn lại tự bù. Tiện cho tạo look, phiền khi khớp cảnh.
- Tắt: Primaries ở chế độ Color Wheels > hàng điều khiển dưới, bên phải > **Lum Mix = 0**.
- Đặt mặc định cho cả dự án: Project Settings > **General Options > Color** > **Luminance mixer defaults to zero**.
(tr. PDF 91, 98)

### Split Screen: xem nhiều clip một lúc
- Chọn nhiều clip, bấm nút **Split Screen** ở góc trái trên viewer (hoặc menu tuỳ chọn viewer > Split Screen > On), rồi chọn **Selected Clips**.
- Nguồn có thể là clip trong timeline, still, version khác của cùng clip, hoặc clip cùng group.
- Bấm vào ô nào thì chỉnh clip đó (ô được chọn có viền trắng).
- Không thấy nút: viewer đang quá hẹp, bấm mũi tên cạnh Image Wipe để lấy.
(tr. PDF 94–95)

## Bài 3 – Correcting and Enhancing Isolated Areas (chỉnh cục bộ)
### Power Window
- Hình có sẵn: **Linear** (tứ giác), **Circle**, **Polygon**, **Curve** (vẽ tự do), **Gradient**.
- Cách dùng: palette **Window** > bấm hình > đặt tên bên cạnh > kéo các cạnh trong viewer > kéo **điểm đỏ** để làm mềm viền > chỉnh màu trong node đó.
- Curve: bấm để tạo điểm thẳng, kéo để tạo điểm cong; bấm lại điểm đầu để khép kín. Xoá điểm bằng Delete/Backspace hoặc bấm chuột giữa.
- Circle đổi thành đường cong tự do: menu tuỳ chọn palette Window > **Convert to Bezier**.
- Gradient: đặt vạch ở chỗ bắt đầu, kéo mũi tên theo hướng tan; mũi tên càng dài càng mềm.
- Nhiều window trong một node thì **cộng** vào nhau. Muốn **trừ**, bấm nút **Mask** ở hàng của window đó. Muốn đảo vùng chọn, bấm nút **Invert**.
- Softness có ô Inside / Outside để chỉnh viền vào trong hay ra ngoài.
- Lưu hình hay dùng: menu tuỳ chọn > **Save as New Preset**; lần sau lấy ngay trong menu đó.
- Ẩn đường viền: Shift-~, hoặc menu góc trái dưới viewer > Off.
(tr. PDF 35, 101–103, 107–108, 126–128, 149, 165–166)

### Highlight: xem mình đang chọn cái gì
- Nút **Highlight** góc trái trên viewer, hoặc Command-Shift-H / Ctrl-Shift-H.

| Chế độ | Thấy gì | Dùng khi |
|---|---|---|
| Highlight | phần được chọn giữ màu, phần còn lại xám | kiểm window, key |
| Highlight B/W | matte đen trắng | dọn key, tìm lỗ và nhiễu |
| A/B Highlight Difference | chỗ node này đã làm thay đổi | xem sharpen ăn vào đâu |

(tr. PDF 102–103, 111–112, 120–121)

### Dẫn mắt người xem
- Mắt bị hút về vùng sáng, rực, nét. Cách làm nhẹ nhàng:
  1. Node 1: window quanh vùng muốn nhấn, viền mềm, tăng nhẹ Sat (ví dụ 65) và Contrast (1.1).
  2. Chuột phải node đó > **Add Node > Add Outside** (Option-O / Alt-O): node mới nhận vùng ngược lại.
  3. Node Outside: hạ Gamma master (-0.05) và Contrast (0.900) để xung quanh lùi xuống.
- Node Outside dùng chung key với node trước, nên sửa window ở node trước là vùng ngoài tự đổi theo.
- Không cần làm secondary cho mọi cảnh. Làm lộ tay thì người xem nhận ra và mất cảm giác thật.
(tr. PDF 99–104, 108)

### Giả xoá phông bằng Tilt-Shift Blur (Studio)
- Effects > **Resolve FX Stylize > Tilt-Shift Blur**, thả lên node riêng.
- Tick **Depth Map Preview** trong mục Depth of Field để thấy vùng nét, chỉnh rồi bỏ tick:
  - **In-Focus Range**: độ rộng vùng nét (ví dụ 0.330)
  - **Center Y**: vị trí vùng nét theo chiều dọc (0.460)
  - **Near Blur Range** và **Far Blur Range**: hạ bớt (0.590) cho mờ tự nhiên
- Bật/tắt preview liên tục để canh. Có thể xoay góc nét theo bố cục.
(tr. PDF 105–106, 164)

### Vignette
1. Node mới ở cuối, thêm **Circle** phủ gần kín khung, viền thật mềm.
2. Bấm **Invert** để chọn phần rìa.
3. Hạ **Gamma** master (-0.05). Dùng Gamma chứ không dùng Gain để vùng trời sáng ở rìa không bị tối lộ liễu.

- Hình elip khó lộ hơn hình có cạnh thẳng.
- Thử độ đậm bằng cách nhìn **thumbnail** trên timeline: thấy rõ góc tối là đã quá tay.
- Muốn nhanh: hiệu ứng **Vignette** trong Resolve FX Stylize.
(tr. PDF 107–108, 164–166)

### Sharpen (palette Blur)
- Palette **Blur** > icon thứ hai góc phải = chế độ **Sharpen**. Kéo **Radius** xuống để nét, kéo lên sẽ thành mờ. Ba kênh dính nhau sẵn.
- Làm ở cuối cây node và làm ít; quá tay sinh lỗi hình.
- Các núm:

| Núm | Việc | Ví dụ |
|---|---|---|
| Radius | độ nét chính | 0.40 |
| Scaling | nhân kết quả của Radius | 0.5 |
| Level | bỏ qua chi tiết nhỏ, tránh làm nét nhiễu hạt | 10–15 |
| Coring Softness | trả lại êm phần nét bị Level cắt | 5 |

- Xem bằng **A/B Highlight Difference** vì mắt thường khó thấy nhiễu bị đẩy lên.
- Giới hạn vào vật cần nét bằng window (bảng tên, sản phẩm, chữ số). Công cụ khác cùng việc: Sharpen Edge, Soften & Sharpen.
(tr. PDF 110–113, 164)

### Bám window theo chuyển động (Tracker)
- Vẽ window, mở palette **Tracker**, bấm nút track tới và lùi. Nên bắt đầu ở khung thấy vật rõ nhất, thường là giữa hoặc cuối clip, không nhất thiết khung đầu.
- **Clip mode**: dời window áp cho cả clip. **Frame mode**: mỗi lần dời window tạo một keyframe; chấm neo chuyển đỏ để nhắc.
- Chữa khi bị vật che làm lệch:
  1. Trên đồ thị, kéo khung quanh đoạn đường bị nhảy loạn.
  2. Menu **...** > **Clear Selected Track Data**.
  3. Chuyển **Frame** mode, tới khung vật hiện lại, dời window về đúng chỗ. Đoạn giữa được nội suy.
  4. Bấm Track Forward chạy tiếp phần còn lại.
  5. Thêm keyframe ở khung cuối trước khi bị che nếu còn trượt.
- Vật che vẫn dính hiệu ứng khi đi ngang window. Hiệu ứng nhẹ và lướt nhanh thì bỏ qua được. Hiệu ứng mạnh thì animate opacity của window từ 100 xuống 0 bằng hai keyframe rồi hai keyframe trả lại, hoặc dùng window thứ hai để trừ.
- Dữ liệu track chép được sang window hoặc node khác qua menu tuỳ chọn của Tracker.
- Nút Loop ở viewer để xem lặp đoạn đang sửa.
(tr. PDF 113–118, 165–166)

### Qualifier: chọn theo màu
- Palette **Qualifier**, quét con trỏ lên vùng cần chọn trong viewer, bật Highlight.
- Tinh chỉnh theo thứ tự:
  1. Tắt thử từng thanh **Hue / Saturation / Luminance**, giữ những thanh thật sự giúp. Ví dụ trời trắng cháy gần như không có hue nên tắt Hue lại sạch hơn.
  2. Thu/nới biên (Low, High) của thanh còn lại; phóng to viền để nhìn.
  3. Sang **Highlight B/W** rồi dọn bằng Matte Finesse.
  4. Vùng thừa ở xa thì chặn bằng window, đừng cố key cho hết.
- **Matte Finesse** chỉ xử lý matte đen trắng:

| Núm | Việc | Ví dụ |
|---|---|---|
| Pre-Filter | làm sạch ảnh nguồn trước khi key (ô vuông do nén), mềm viền | 1.0 |
| Clean Black | xoá đốm lem trong vùng đen; tăng thêm thì vùng chọn co lại | 5.0, tới 20.0 khi viền bị lem |
| Clean White | lấp lỗ trong vùng trắng | 5.0 |
| Post-Filter | lấy lại chi tiết nhỏ (lá, cành) từ ảnh gốc | 1.0 |
| Blur Radius | làm mềm viền matte | 5.0 |

- Matte nhìn sạch nhưng đổi màu mới lộ viền: quay lại sửa matte là chuyện thường.
- Một key không ăn được cả hai vùng khác độ nét thì tách thành nhiều node rồi gộp bằng **Key Mixer**.
(tr. PDF 35, 119–125, 150)

### Cứu trời trắng, trời âm u
- Cách nhanh: window **Gradient** rồi pha màu vào phần trên khung. Cách chuẩn: key trời bằng Qualifier rồi chỉnh.
- Với cách chuẩn:
  1. Key trời + window chặn phần đất.
  2. **Hạ Gain** trước (0.95): trắng tuyệt đối không nhận màu, phải kéo về xám mới nhuộm được.
  3. Kéo Gain về cyan/blue.
  4. Viền chân trời bị đen: tăng Clean Black, rồi tăng Blur Radius.
- Thêm **atmospheric perspective** cho thật: vật càng xa càng nhạt, ít tương phản và ngả theo màu trời. Tạo node Outside, đặt Gradient từ đỉnh núi xa tan dần xuống, kéo Offset nhẹ về màu trời. Dùng window Curve bật **Mask** để loại tiền cảnh.
- Phòng từ lúc quay: trời và người chênh sáng nhiều nên dễ cháy; footage raw giữ được nhiều hơn.
(tr. PDF 118–128)

### Thay trời: Sky Replacement (Studio)
- Nằm ở **Resolve FX Stylize**. Kéo vào chỗ trống trong Node Editor để thành node riêng.
- Nối dây, với Sky là node đã key trời:
  1. Sky, ô vuông **xanh lá** (RGB) → đầu vào RGB trên cùng của Sky Replacement.
  2. Sky, ô vuông **xanh dương** (key) → đầu vào key trên cùng.
  3. RGB ra của Sky Replacement → node kế tiếp.
- Trời từ ảnh/video của mình: kéo tệp từ Media Pool trang Color vào Node Editor, nối RGB của node Ext. Matte vào đầu vào RGB **thứ hai**.
- Trời tạo sẵn: mục **Artificial Sky**.

| Mục | Núm đáng chú ý |
|---|---|
| Sky Mask Adjustments | Preview Mask; Shift Edge (0.050) lấy lại chi tiết viền khi trời mới gần màu trời cũ |
| Artificial Sky | Sky Opacity 1.000, Sky Color, Horizon, Cloud Opacity, Cloud Scale (nhỏ = mây xa), Cloud Time (đổi hình mây), Hotspot (mặt trời) |
| Sky Position | Track Foreground để trời đi theo máy quay; Auto-Size for Motion để luôn phủ kín |
| Sky Integration | khớp méo ống kính, độ nét |
| Foreground Appearance | chỉnh tiền cảnh theo trời mới |
| Global Blend | giảm bớt cho hoà với trời gốc |

- Trời mới khác xa trời cũ (bão tối, đỏ) thì đừng đụng Shift Edge.
- Cũng dùng được để khớp trời giữa các cảnh quay khác giờ, khác máy.
(tr. PDF 128–134)

### Color Warper: Chroma Warp
- Kéo thẳng trên hình để đổi hue và saturation cùng lúc. Hợp với vật có màu rõ: xe, áo, trời, cỏ.
- Trên biểu đồ: về tâm là nhạt đi, ra ngoài là rực hơn, xoay vòng là đổi màu. Vệt trắng là phân bố màu của khung hình.
- Hai kiểu trong **Tools**:
  - **Normal mode**: ăn một dải màu gần nhau, chuyển êm.
  - **Point-to-point mode**: ăn một màu cụ thể, gọn, gần giống Qualifier.
- Quy trình:
  1. Chọn Add Stroke - Normal Mode, bấm vào màu cần đổi trong viewer và kéo về hướng màu mới.
  2. Lan sang chỗ khác: chọn **Add Pin Point**, bấm vào các màu cần giữ nguyên (mây, da, áo).
  3. Chỉnh lại điểm bằng công cụ Select ngay trên biểu đồ.
  4. Vẫn lan: thêm window.
- Giữ Option / Alt và bấm trong viewer để xem trước vùng sẽ bị ảnh hưởng.
- Đẩy màu quá xa gốc thì lưới tự chồng lên nhau, sinh lỗi hình. Khi đó đổi Point-to-point, HSL curves hoặc Qualifier. Ảnh nhạt màu cũng khó tách vì các màu dồn vào một cụm.
(tr. PDF 134–139)

### Color Warper: Hue-Saturation và Chroma-Luma
- **Hue-Saturation**: như Chroma Warp Normal nhưng trên lưới, đổi được độ mịn của lưới.
- **Chroma-Luma**: đổi màu và **độ sáng** cùng lúc; hai lưới (Grid 1, Grid 2) là hai mặt cắt của cùng một khối. Trục ngang là màu, trục dọc là sáng. Hợp với trời, đèn, cửa sổ.
- Giữ cho sạch:
  1. Tăng resolution (ví dụ 12) để chọn hẹp hơn. Hai chiều dính nhau, bấm icon xích để tách.
  2. Chọn một điểm ở hàng tối > **Select Row** > **Convert Selected to Pin** để khoá vùng tối; làm ở cả hai lưới.
  3. Chỉnh **Axis Angle** (ví dụ 20) để xoay trục tới cặp màu cần thêm.
  4. Kéo trong viewer, biên độ nhỏ. Điểm vừa kéo tự được ghim (viền đen).
- Trời bị sọc (banding): chọn điểm, bấm nút **Smooth** (hình lông vũ) vài lần. Chuột phải điểm để reset.
(tr. PDF 139–144)

### Face Refinement: chỉnh da mặt (Studio)
- **Resolve FX Refine > Face Refinement**, thả lên node riêng, sau node chỉnh sáng.
- Khởi động:
  1. **Detect Faces In Frame**: khung xanh lá là mặt được chọn, đỏ là mặt khác. Nhiều người thì **mỗi người một node**.
  2. **Track Forward Then Reverse**, đợi phân tích.
  3. **Skin Isolation > Show Mask** để kiểm vùng da; tắt **Show Overlay** cho đỡ rối.
  4. Mask lem sang tóc, mũ, áo cùng màu da: thêm window ôm mặt rồi track window đó.
- Mốc chỉnh sách dùng cho một cảnh phỏng vấn (đều rất nhẹ):

| Mục | Núm | Trị số | Tác dụng |
|---|---|---|---|
| Skin Texture | Amount | 0.200 | làm mềm nếp nhăn, không xoá |
| Skin Grading | Midtone | 0.030 | sáng mặt |
| | Color Boost | 0.020 | thêm màu ở chỗ da nhạt |
| | Tint | -0.100 | bớt đỏ/magenta |
| | Contrast | 0.100 | trả lại khối mặt |
| | Shine Removal | 0.600 | bớt bóng dầu, vẫn chừa điểm sáng |
| Skin Isolation | Region Size / Softness | 0.200 / 0.200 | mở rộng và làm mềm mask |
| Eyes | Sharpening | 0.200 | nét mắt |
| | Eye Light | 0.050 | sáng vùng mắt |
| | Eyebag Removal | 0.100 | giảm bọng mắt |
| Lips | Saturation | 0.100 | rõ môi |
| Teeth | Gamma | 1.050 | sáng răng |
| Blush Retouching | Saturation / Size | 0.100 / 0.500 | tạo khối má |

- Thấy tổng thể hơi quá: lên mục **Face Location**, giảm **Effect Strength** thay vì sửa lại từng núm.
- Muốn thêm lựa chọn làm mịn: Skin Texture > Operating Mode > **Smoothing** hoặc **Beauty Advanced**.
- Track mặt bị trượt: tới khung cuối còn đúng, bật **Interpolate (Keyframed)** ở Face Location, sang khung sai, kéo các điểm (đang xanh dương) về chỗ.
- Hợp với phỏng vấn, chân dung, thời trang. Mặt nghiêng hoặc cử động nhiều: dùng hiệu ứng **Beauty** (chế độ Ultra Beauty) hoặc chỉnh tay bằng primary + secondary.
- Kéo trong ô số chính xác hơn kéo thanh trượt. Shift-F mở viewer toàn màn hình mà vẫn giữ bảng Effects.
(tr. PDF 144–154)

### HSL curves: đọc tên là hiểu
- Ở palette Curves, chọn kiểu ở góc phải trên. Từ trước "Vs" là thứ **dùng để chọn**, từ sau là thứ **bị đổi**.

| Curve | Chọn theo | Đổi |
|---|---|---|
| Hue Vs Hue | màu | sang màu khác |
| Hue Vs Sat | màu | độ rực |
| Hue Vs Lum | màu | độ sáng |
| Lum Vs Sat | độ sáng | độ rực |
| Sat Vs Lum | độ rực | độ sáng |

- Bấm màu trong viewer hoặc bấm ô màu dưới đồ thị: hiện ba điểm. Kéo điểm **giữa** để đổi; hai điểm bên giới hạn dải màu, kéo ra để ăn rộng hơn.
- Đỏ nằm ở hai đầu đồ thị nên hai điểm chặn có thể nằm ở hai phía đối diện.
- Nhập số chính xác ở ô **Input Hue** và **Hue Rotate**.
- Nên thử nhóm này đầu tiên khi chỉ cần đổi một thứ của một màu; chưa đủ thì mới sang Qualifier hoặc Magic Mask.
(tr. PDF 155–157, 160, 164, 166)

### Chỉnh da bằng Hue Vs Hue + vectorscope
1. Vẽ tạm một Circle quanh mảng da sáng đều, đặt **Soft 1 = 0**, bật Highlight để scope chỉ đọc da.
2. Scopes > **Vectorscope**. Settings: **Show Skin Tone Indicator**, thêm **Show 2x Zoom** nếu vệt nhỏ.
3. Hue Vs Hue: bấm vào da, kéo nhẹ điểm giữa tới khi vệt da chạy song song với đường chỉ báo.
4. Tắt Highlight và **tắt window tạm**, nếu không chỉnh sửa chỉ nằm trong hình tròn.
5. Node riêng cho độ rực: Hue Vs Sat, lấy mẫu ở chỗ da nhạt, nâng nhẹ.

- Vectorscope: góc là màu, xa tâm là rực. Bật 2x Zoom thì **không còn** đọc đúng saturation, chỉ dùng để xem hue.
- Đường skin tone là tham khảo. Da có undertone lạnh ngả đỏ hơn, undertone ấm ngả vàng hơn. Chỉ lo khi vệt cong hoặc lệch bất thường.
- Da không được vươn xa hơn mọi màu khác trên vectorscope; dù còn trong ngưỡng an toàn thì mắt vẫn thấy quá rực.
- Đèn huỳnh quang văn phòng hay làm da ngả xanh lá hoặc magenta.
(tr. PDF 150, 155–162)

### Nguyên tắc về da và memory colors
- Không có một bộ số chuẩn cho da trong phim: người khác nhau, ánh sáng thay đổi liên tục, đèn màu. Làm đúng quản lý màu hoặc cân bằng, da không cháy trên scope, giữ vùng xám giữa, rồi tin vào màn hình đã chuẩn.
- Look mạnh ở primary (ví dụ làm cảnh lạnh) thường hút hết sức sống của da. Trả lại màu da tạo **color separation**, cảnh sống lại.
- **Memory colors**: trời, cỏ, da. Người xem nhớ rất rõ nên sai là thấy ngay. Đồ nhân tạo như xe, quần áo thì đổi thoải mái hơn.
- Mục tiêu là giảm khuyết điểm chứ không xoá; da như nhựa gây mất tập trung hơn cả khuyết điểm.
- Bí ý thì viết ra kết quả mong muốn rồi lần ngược về công cụ.
(tr. PDF 144–145, 150–151, 161–163)

### Xếp nhiều scope
- Nút **Expand** ở góc phải bảng Scopes mở cửa sổ nổi, xem một, hai hoặc bốn scope. Lưu bố cục: **Workspace > Layout Presets > Save Layout as Preset**.
(tr. PDF 161)

## Bài 4 – Conforming an XML Timeline (nhận timeline từ phần mềm khác)
### Conform là gì
- Khi mang timeline từ phần mềm dựng khác sang, tệp XML thường thiếu hoặc sai: nhầm clip, lệch điểm cắt, mất phóng/dời hình, mất hiệu ứng. **Conform** là so từng nhát cắt với video mẫu rồi sửa tay cho giống.
- Lỗi này bình thường ở mọi cỡ dự án, vì mỗi phần mềm hiểu thẻ XML một kiểu. Dựng và chỉnh màu hết trong Resolve thì khỏi cần bước này.
(tr. PDF 169–170, 189)

### Nhập XML
1. Trang Edit, chọn bin đích, **File > Import > Timeline**, chọn tệp `.xml`.
2. Hộp Load XML: để mặc định là được. Tick **Ignore file extensions when matching** nếu footage đang có khác định dạng với lúc dựng nhưng còn nguyên tên.
3. Resolve hỏi clip thiếu: bấm Yes, chỉ thư mục; lặp lại cho video, audio, đồ hoạ, VFX. Bấm No khi muốn đi tiếp.
4. Đọc bảng log để biết clip nào thiếu, thứ gì không dịch được. Xem lại sau: menu tuỳ chọn Media Pool > **Show Import Log**.

- **Đừng đổi tên tệp gốc của máy quay** trong suốt quá trình; tên là thứ Resolve dùng để nối lại.
- Tệp đã bị đổi tên: chuột phải clip trong Media Pool > **Clip Operations > Replace Selected Clip**.
- Tệp thiếu mà còn đúng tên thì chỉ cần nhập vào Media Pool, timeline tự nhận.
(tr. PDF 170–175, 180, 205–206)

### Dọn dự án trước khi làm
- Chia bin: Video, Audio, Timelines, Graphics, VFX, References. Lọc nhanh bằng kính lúp ở Media Pool nếu tên có hậu tố thống nhất (ví dụ `_vfx`).
- Đặt tên track audio: kéo cao track rồi bấm vào tên. Viết tắt quen dùng: DIA (thoại), SFX, MX (nhạc). Chuột phải đầu track > **Change Track Color**.
(tr. PDF 174–177)

### Video mẫu (offline reference)
1. Trang Media: trong trình duyệt ổ đĩa, chuột phải tệp mẫu > **Add as Offline Reference Clip** (thumbnail có biểu tượng ô cờ).
2. Trang Edit: chuột phải timeline > **Timelines > Link Offline Reference Clip** > chọn tệp.
3. Source viewer: menu góc trái dưới > **Offline**. Cũng có thể kéo thẳng clip vào source viewer khi đang ở chế độ này.
4. Hiện Media Offline đỏ: thường do lệch timecode. Timeline hay bắt đầu ở 01:00:00:00, video xuất ra bắt đầu ở 00:00:00:00. Chuột phải clip mẫu > **Clip Attributes > Timecode**, đổi giờ thành 01.

- Vẫn chưa hiện thì nhích playhead cho hình làm mới. Cột **Start TC** ở List View cho biết timecode bắt đầu.
- Màu video mẫu khác timeline là bình thường khi mẫu đã ở Rec.709 còn footage vẫn là log.
(tr. PDF 177–179, 206)

### So khung hình với video mẫu
- Chuột phải timeline viewer, chọn kiểu chồng:

| Kiểu | Dùng để |
|---|---|
| Horizontal Wipe | phát hiện khung hình lệch |
| Difference | canh khít: trùng hoàn toàn thì đen (nếu màu giống nhau) |
| Mix Wipe | canh thời điểm hành động khi slip |
| No Wipe | trở về bình thường |

- Sửa lệch: chọn clip > **Inspector > Transform** > Zoom, Position X/Y. Kéo **Anchor Point** về một vật rõ trước, zoom sẽ nở từ điểm đó nên dễ canh hơn.
- Bấm mũi tên lên/xuống để nhảy qua từng nhát cắt, trái/phải để đi từng khung. Tắt tiếng (nút Mute ở toolbar) cho đỡ phân tâm.
(tr. PDF 180, 182–185, 187–188)

### Sai clip: Conform Lock
- **Thay một clip**: chọn đúng clip trong Media Pool, chuột phải clip trên timeline > **Conform Lock with Media Pool Clip**. Timecode khớp thì giữ nguyên In/Out; không khớp thì khung đầu của clip mới đặt vào điểm cắt.
- **Để Resolve gợi ý**: chuột phải clip > bỏ **Conform Lock Enabled** > double-click dấu cảnh báo đỏ `<!>` > chọn clip trong **Conflict Resolution** > **Change** > bật lại Conform Lock Enabled.
- Cách thứ hai còn tiện khi nhận bản VFX mới: chọn phiên bản mới nhất thay vì dựng lại tay.
(tr. PDF 180–181, 185–186)

### Lệch điểm cắt, lệch nội dung, mất hiệu ứng
- Lệch điểm cắt: kéo điểm cắt, hoặc chọn nó rồi bấm `,` và `.` để nhích từng khung.
- Cắt đúng chỗ nhưng nội dung sớm/trễ: đổi sang **Trim Edit Mode**, kéo giữa clip để **slip** (giữ vị trí, đổi đoạn footage bên trong). Xong trả về Selection Mode.
- Chuyển cảnh riêng của phần mềm kia thường bị thay bằng Cross Dissolve. Kéo transition của Resolve đè lên, nó giữ thời lượng và căn chỉnh cũ (ví dụ **Brightness Flash** trong Fusion Transitions cho hiệu ứng chớp sáng).
- Một số phần mềm xuất kèm "translation report" liệt kê thứ bị mất: nên xin luôn.
(tr. PDF 181–182, 186–188)

### Thanh đen: Output Blanking
- **Timeline > Output Blanking** > tỉ lệ (ví dụ 2.0) để mọi cảnh cùng tỉ lệ trong khung 16:9.
- Nên dùng blanking thay vì đặt độ phân giải lạ, vì khung không chuẩn có thể bị nơi nhận từ chối hoặc không phát được. Sách nêu các khung chuẩn: HD 1920×1080, 2K DCI Scope 2048×858, 4K DCI Flat 3996×2160.
- Muốn thanh đen tuỳ ý: dùng hai generator Solid Color.
(tr. PDF 188, 206)

### Dặn người dựng trước khi xuất XML
1. Dồn về một track video nếu được, xoá track trống.
2. Bỏ audio lẻ, gửi một bản mix stereo hoặc 5.1.
3. Bung hoặc render compound clip, nested timeline.
4. Bỏ hiệu ứng, grade, plug-in riêng của phần mềm; thứ nào phải giữ thì render dính vào hình.
5. Phim dài chia thành đoạn 20 phút.

- Có **OTIO** (OpenTimelineIO) thì ưu tiên hơn XML/AAF: chuẩn chung, ít phải conform.
- Người nhận cũng dùng Resolve: gửi `.drt`, `.drp` hoặc `.dra`.
(tr. PDF 189–190)

### Offline / online và proxy
- **Offline**: dựng bằng bản nén nhẹ (ProRes, DNxHD/HR) cho mượt. **Online**: nối lại footage gốc để chỉnh màu và xuất.
- Nối lại từ bản chuyển mã nhận từ người khác:
  1. Nhân đôi timeline trước (**Duplicate Timeline**).
  2. Chọn hết clip video, bỏ **Conform Lock Enabled**.
  3. **File > Reconform from Media Storage** (hoặc **Reconform from Bins** nếu đã nhập footage gốc).
  4. Chọn "Attempt to reconform Selected Clips in timeline", chỉ thư mục footage gốc.
  5. Conform Options: bỏ **Timecode** nếu bản nén không giữ timecode gốc; bật **File Name** với **Loose filename match** khi chỉ khác đuôi tệp.
  6. OK, rồi khoá Conform Lock lại.
- Làm hết trong Resolve thì đơn giản hơn: chuột phải clip ở Media Pool > **Generate Proxy Media**. Đã có sẵn proxy: **Relink Proxy Media**. Nơi lưu: Project Settings > Working Folders > "Proxy generation location".
- **Blackmagic Proxy Generator**: ứng dụng kèm theo, theo dõi thư mục (Watch Folders) và tự tạo proxy ở nền.
- **Playback > Proxy Handling** (cũng có nút ở góc phải trên viewer):

| Chế độ | Hiện gì | Dùng khi |
|---|---|---|
| Disable All Proxies | chỉ footage gốc; thiếu thì báo đỏ | chỉnh màu cuối, xuất tệp |
| Prefer Proxies | proxy, không có thì dùng gốc | dựng cho mượt |
| Prefer Camera Originals | gốc, không có thì dùng proxy | tránh Media Offline |

- Bẫy (suy ra từ cách hoạt động trên): hai chế độ "Prefer" không báo khi thiếu, nên có thể xuất nhầm bản nhẹ. Trước khi xuất nên để Disable All Proxies.
(tr. PDF 190–193)

### Footage log và hai cách quản lý màu
- Máy phổ thông ghi SDR với đường gamma nhìn là thấy đẹp ngay. Máy cao cấp ghi **log**: giữ nhiều chi tiết vùng sáng, đổi lại hình ban đầu nhạt và phẳng.

| | Display-referred | Scene-referred |
|---|---|---|
| Cách làm | tự kéo contrast, saturation, hoặc dùng LUT cho tới khi nhìn đúng | khai báo máy quay, Resolve tự quy đổi |
| Dựa vào | mắt và màn hình | hồ sơ màu của cảm biến, đường log |
| Mạnh ở | đơn giản, không cần biết nguồn | chính xác hơn, gom nhiều máy về một chuẩn |

(tr. PDF 194–196)

### Thiết lập DaVinci YRGB Color Managed
1. Project Settings (icon bánh răng) > **Color Management**.
2. **Color science** = DaVinci YRGB Color Managed.
3. Đơn giản: để **Automatic color management**, chỉ chọn SDR hoặc HDR. Muốn kiểm soát: bỏ tick, **Color processing mode** = Custom.
4. Điền:

| Ô | Ý nghĩa | Chọn gì |
|---|---|---|
| Input color space | footage quay bằng gì | theo máy (ví dụ REDWideGamutRGB/Log3G10) |
| Timeline color space | môi trường làm việc, quyết định cảm giác của công cụ màu | gam rộng: DaVinci Wide Gamut, ARRI, RED... |
| Timeline working luminance | cách nén vùng sáng HDR vào không gian làm việc | sách nói HDR 1000 là mặc định; không rõ nguồn sáng tới đâu thì Custom 10000 nits |
| Output color space | chuẩn của màn hình hoặc bản xuất | web: **Rec.709 (Scene)**; màn hình broadcast: Rec.709 Gamma 2.4 |
| Input / Output DRT | cách làm dịu vùng quá sáng, gam quá rộng | mặc định DaVinci; footage RED có RED IPP2 khi output là Rec.709 Gamma 2.4 |

5. **Save**. Giữ Option / Alt khi bấm Save để lưu mà cửa sổ không đóng.
6. Bước hay quên: footage mới nhập được coi là Rec.709 (Scene). Chọn clip trong Media Pool > chuột phải > **Input Color Space** > đúng loại (dòng "Project - ..." để theo cài đặt chung). Chưa làm thì hình chưa đổi gì.

- Clip từ nhiều máy: đặt Input Color Space riêng từng nhóm; smart bin giúp gom nhanh.
- VFX xuất không gamma: chọn **Linear > Linear**. Đồ hoạ Rec.709 / sRGB thì để nguyên.
- Sách khuyên giữ thiết lập Rec.709 cho footage SDR giao lên web; footage log thì mới cần không gian rộng.
- Có quản lý màu rồi **vẫn phải cân bằng và khớp cảnh**: nó không sửa white balance sai, thừa/thiếu sáng hay ánh sáng khác nhau giữa các cảnh.
- Không biết quay bằng máy gì: xem thuộc tính clip, hỏi người quay; bí quá thì bỏ quản lý màu và normalize bằng tay.
- Chưa chắc: ảnh chụp ở tr. 197 cho thấy ô working luminance là SDR 100 khi dự án còn ở Rec.709, nên "mặc định HDR 1000" có lẽ chỉ đúng sau khi đã đổi sang timeline gam rộng.
(tr. PDF 196–202, 206)

### Màn hình và màu lệch giữa các ứng dụng
- Màn hình máy tính thường không bảo đảm màu. Tốt nhất là màn hình ngoài đã chuẩn nối qua thiết bị xuất video; không có thì dùng máy đo tạo LUT hiệu chỉnh.
- macOS dùng ColorSync còn Resolve thì không, nên video xuất ra mở bằng QuickTime hoặc Safari có thể khác. Bật **Preferences > System > General > Use Mac Display Color Profile for Viewers**. Mục này chỉ đổi cách hiện trong viewer.
- Mac màn Display P3: tick **Use separate color space and gamma**, Output = **P3-D65** và **sRGB**.
(tr. PDF 198, 201, 203)

### Xuất nhiều chuẩn từ một bản màu
- Đổi **Output color space** lúc nào cũng được, không phải chỉnh lại từ đầu. Web/TV: Rec.709; UHD: Rec.2020; rạp: DCI-P3.
- Biết trước phải giao nhiều chuẩn: làm bản rộng nhất trước rồi đi xuống. Thứ tự: HDR → nhân đôi dự án, đổi sang DCI-P3, kiểm vùng sáng → web.
- Chọn output HDR trên màn hình thường sẽ thấy hình nhạt phẳng. Đó là do màn hình, không phải hỏng màu; đổi lại Rec.709 (Scene).
(tr. PDF 202–204)

### Định dạng nên dùng khi chỉnh màu
- Dùng footage gốc hoặc bản nén chất lượng cao 10/12-bit như ProRes 4444, DNxHR. Bản nén nhẹ dễ lộ sọc màu và ô vuông khi kéo mạnh. DNxHD 115 1080p hợp để dựng, không hợp để chỉnh màu hay giao bản cuối.
(tr. PDF 190, 202)

## Tra nhanh theo triệu chứng

| Thấy | Kiểm / làm | Trang PDF |
|---|---|---|
| Kéo một kênh màu, kênh khác cũng chạy | Lum Mix về 0 | 91 |
| Clip biến mất ở trang Color | bộ lọc ở nút Clips, chọn All Clips | 76–77 |
| Không có "Shot Match to This Clip" | đang chuột phải vào clip đang chọn | 79, 98 |
| Ảnh mẫu wipe bị phóng to lạ | reset Reference Sizing | 93 |
| Viewer chỉ hiện đen trắng hoặc xám | tắt Highlight, Preview Mask, Depth Map Preview | 67, 103, 130 |
| Không thấy viền window | Shift-~, hoặc menu góc trái dưới viewer = Power Window | 103, 107 |
| Nhuộm trời mà không ăn màu | hạ Gain trước | 124 |
| Viền đen quanh trời | tăng Clean Black, Blur Radius | 125 |
| Trời bị sọc | Color Warper, nút Smooth | 143 |
| Da như nhựa | giảm Skin Texture hoặc Effect Strength | 151, 154 |
| Bật Color Managed mà hình không đổi | đặt Input Color Space cho từng clip | 199–200 |
| Reference báo Media Offline | sửa giờ timecode ở Clip Attributes | 178–179 |
| Màu xuất ra khác khi mở trên Mac | ColorSync, profile màn hình | 201 |

## Phím tắt gặp trong phần này

| Việc | macOS | Windows | Trang PDF |
|---|---|---|---|
| Sang trang Color | Shift-6 | Shift-6 | 31 |
| Thoát Resolve | Command-Q | Ctrl-Q | 20 |
| Undo (theo từng clip ở trang Color) | Command-Z | Ctrl-Z | 43 |
| Bật/tắt node đang chọn | Command-D | Ctrl-D | 45 |
| Bật/tắt cả cây node | Shift-D | Shift-D | 79 |
| Đổi Primaries wheels / log wheels | Option-Z | Alt-Z | 63 |
| Enhanced Viewer | Option-F | Alt-F | 47 |
| Full Screen Viewer | Shift-F | Shift-F | 151 |
| Thêm serial node | Option-S | Alt-S | 78 |
| Thêm outside node | Option-O | Alt-O | 103 |
| Chép / dán node | Command-C / Command-V | Ctrl-C / Ctrl-V | 86–87 |
| Gắn flag | G | G | 75 |
| Gắn marker | M | M | 77 |
| Đảo wipe | Option-W | Alt-W | 83 |
| Bật/tắt wipe | Command-W | Ctrl-W | 88 |
| Highlight | Command-Shift-H | Ctrl-Shift-H | 112 |
| Ẩn/hiện viền window | Shift-~ | Shift-~ | 103 |
| Thu nhỏ hình trong viewer | Command-− | Ctrl-− | 101 |
| Phóng to timeline (trang Edit) | Command-+ | Ctrl-+ | 185 |
| Reset zoom viewer | Z | Z | 101 |
| Kéo hình trong viewer | kéo chuột giữa | kéo chuột giữa | 101 |
| Thêm điểm curve không giật | Shift-click | Shift-click | 49 |
| Xem trước vùng Color Warper | Option-click | Alt-click | 136 |
| Lưu Project Settings mà không đóng | Option + Save | Alt + Save | 199 |
| Chọn hết clip trong bin | Command-A | Ctrl-A | 199 |
| Nhảy tới nhát cắt kế | mũi tên xuống | mũi tên xuống | 180 |
| Đi từng khung | mũi tên trái / phải | mũi tên trái / phải | 187 |
| Nhích điểm cắt một khung | `,` và `.` | `,` và `.` | 187 |

Chưa chắc: tr. 101 còn ghi giữ Ctrl (macOS) / Command (Windows) rồi lăn chuột để dời viewer theo chiều dọc, Shift-Command / Shift-Ctrl để dời ngang.
Vế chiều dọc có vẻ in nhầm vì bàn phím Windows không có Command; thử trên máy trước khi chỉ người khác.

## Từ khoá tra nhanh

| Thuật ngữ | Trang PDF |
|---|---|
| A/B Highlight Difference | 111 |
| Add Outside (outside node) | 103, 125 |
| AI Depth Map | 64–67 |
| AI Face Refinement | 145–154 |
| Artificial Sky | 131–132 |
| Atmospheric perspective | 125–126 |
| Balancing | 34, 42–45 |
| Banding, nút Smooth | 143 |
| Beauty / Ultra Beauty | 154 |
| Blackmagic Proxy Generator | 193 |
| Clean Black / Clean White | 123, 125 |
| Clip Attributes, Timecode | 178–179 |
| Color Bars | 84–87 |
| Color Management, YRGB Color Managed | 196–202 |
| Color Warper: Chroma Warp | 134–139 |
| Color Warper: Chroma-Luma | 139–143 |
| Conflict Resolution | 185–186 |
| Conform Lock | 181, 185–186, 191–192 |
| Contrast / Pivot | 42, 60 |
| Convert to Bezier | 149 |
| Coring Softness, Level (Sharpen) | 112 |
| Curves (Custom) | 46–52 |
| Display P3 | 198 |
| Display Qualifier Focus | 44 |
| Display-referred / scene-referred | 195–196 |
| DRT (Input / Output), RED IPP2 | 199 |
| Enhanced Viewer | 47, 52 |
| Flag / Marker | 74–77 |
| Frame mode / Clip mode (Tracker) | 115–117 |
| Gradient window | 126 |
| Grab Still | 81 |
| Hero shot | 73 |
| Highlight, Highlight B/W | 102, 120–121 |
| HSL curves | 155–162 |
| Input Color Space | 197, 199–200 |
| Key Mixer | 123 |
| Lift / Gamma / Gain / Offset | 24, 40–41, 54–56 |
| Live Save, Project backups | 32–33 |
| Log (đường cong log) | 194–195 |
| Log wheels, Low / High Range | 56–58, 63 |
| Lum Mix | 91 |
| LUT | 36, 195, 203 |
| Mask (trừ window) | 127, 166 |
| Matte Finesse | 122–125 |
| Memory colors | 163 |
| Normalization, mức 5–10% / 90% | 39–40 |
| Offline reference | 177–179 |
| OTIO | 189 |
| Output Blanking | 188 |
| Output color space | 198, 202–203 |
| Parade | 62, 83 |
| Pin Point | 137 |
| Power Window | 35, 101–103 |
| Pre-Filter / Post-Filter | 122–123 |
| Proxy Handling | 193 |
| Qualifier | 119–125 |
| Rec.709 (Scene) / Gamma 2.4 | 198–199 |
| Reconform from Media Storage / Bins | 191–192 |
| Reference Sizing | 89–90, 93 |
| Sharpen | 110–112 |
| Shot Match | 78–80 |
| Skin Tone Indicator | 159–160 |
| Sky Replacement | 128–134 |
| Slip, Trim Edit Mode | 187–188 |
| Split Screen | 94–95 |
| Tilt-Shift Blur | 105–106 |
| Timeline working luminance | 198 |
| Tracker, Clear Selected Track Data | 113–117 |
| Vectorscope | 158–160 |
| Vignette | 107–108 |
| Waveform | 38–39 |
| Wipe Timeline Clip | 88 |
| `.dra` / `.drp` / `.drt` | 30–33, 190 |
