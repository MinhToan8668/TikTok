# Màu sắc và cài đặt dự án (Beginner's Guide, DaVinci Resolve 20 — bài 4 đến 7)

Nguồn: The Beginner's Guide to DaVinci Resolve 20, PDF tr. 214–449. Số trang là số trang của tệp PDF (số in dưới trang sách = trang PDF trừ 25).
Các con số trong bài tập (Gain 1.11, Contrast 1.200...) chỉ hợp với clip mẫu của sách: dùng để biết mức chỉnh cỡ nào, không phải công thức.
Chỗ nào sách tự mâu thuẫn thì có ghi chú ngay tại đó.

## Quy trình màu gọn trong một hình

1. Đặt Color Management trước khi chỉnh, nếu có clip log hoặc nhiều máy quay (tr. PDF 243–249).
2. Cân bằng sáng và màu toàn khung: primary (tr. PDF 218–240).
3. Khớp các cảnh với nhau (tr. PDF 249–252, 339–342).
4. Chỉnh riêng từng vùng: secondary, thường là window, qualifier, tracker (tr. PDF 273–317).
5. Thêm hiệu ứng, look; lưu bằng still hoặc LUT (tr. PDF 321–356).
6. Lọc clip chưa chỉnh để khỏi sót (tr. PDF 325–328).

Mỗi việc một node, đặt tên node, để sau này sửa một bước mà không đụng bước khác.

## Bài 4 — Primary: chỉnh toàn khung hình

### Bố cục trang Color
- Vào bằng nút Color dưới đáy cửa sổ hoặc Shift-6. Trang này dùng chung timeline với trang Edit, không đổi điểm cắt hay chuyển cảnh.
- Các vùng:

| Vùng | Có gì |
|---|---|
| Trái trên | Gallery (still đã lưu), LUTs browser |
| Giữa trên | Viewer |
| Phải trên | Node Editor, Effects |
| Trái dưới | Bảng primary, HDR wheels, chỉnh RAW |
| Giữa dưới | Curves, Color Warper, Qualifier, Window, Tracker, Blur... |
| Phải dưới | Keyframes, Scopes hoặc thông tin clip |
| Dải giữa | Thumbnail từng clip và mini-timeline |

- Clip đang chọn có viền cam; phát timeline thì viền cam chạy theo. Bấm một thumbnail là playhead nhảy về khung đầu clip đó.
- Nhấp đúp tên codec dưới thumbnail để đổi sang xem tên clip.
- Giao diện khác hình trong sách: Workspace > Reset UI Layout. Màn hình nhỏ hơn 1920 x 1080 thì bảng trái và giữa bị gộp, một số bảng phải bấm nút mới hiện.
- Track bị tắt ở trang Edit sẽ mờ trên mini-timeline.
- Mỗi clip có lịch sử undo/redo riêng: Edit > Undo tác động lên clip đang chọn. (tr. PDF 215–217, 257, 363)

### Primaries wheels: Lift, Gamma, Gain, Offset
- Là bộ điều khiển dùng nhiều nhất để cân bằng clip. Mỗi vùng có hai phần: color wheel (kéo chấm giữa để đổi màu) và master wheel nằm dưới (kéo trái tối đi, kéo phải sáng lên).

| Vùng | Tác động chính | Dùng để |
|---|---|---|
| Lift | Vùng tối | Đặt điểm đen, khử ám màu trong bóng |
| Gamma | Vùng trung | Sáng/tối và nóng/lạnh theo gu, giữ điểm đen và trắng |
| Gain | Vùng sáng | Đặt điểm trắng, khử ám màu ở vùng sáng |
| Offset | Toàn khung | Kéo cả hình sáng/tối hoặc đổi màu cùng lúc |

- Thứ tự sách hay làm: Gain đặt điểm trắng → màu Gain → Lift đặt điểm đen và màu → Gamma chỉnh cảm giác.
- Ba vùng Lift/Gamma/Gain chồng lên nhau khá nhiều để chuyển mượt. Vì vậy chỉnh cái này sẽ kéo theo cái kia, phải đi qua lại vài vòng.
- Offset hợp khi cả clip lệch đều. Nếu ám màu chỉ nằm ở bóng hoặc vùng sáng thì dùng Lift/Gain, đừng dùng Offset.
- Reset từng vùng: nút Reset ở góc phải trên vùng đó. Reset một thông số: nhấp đúp vào nhãn. Nhập số chính xác: nhấp đúp vào ô giá trị rồi gõ. (tr. PDF 218–219, 223–229, 232–233)

### Khử ám màu
- Nguyên tắc: xác định hình đang ám màu gì, rồi kéo chấm về phía màu đối diện trên vòng màu. Ám xanh dương thì kéo về vàng, ám đỏ thì kéo về cyan, ám xanh lá thì kéo về magenta.
- Chỉ cần nhích rất ít, thường vài pixel.
- Trắng chuẩn là ba kênh R, G, B bằng nhau; đen cũng vậy. Do đó đỉnh ba kênh trên Parade ngang nhau thì vùng sáng trung tính, đáy ngang nhau thì bóng trung tính.
- Ngoại lệ: cảnh hoàng hôn có kênh đỏ cao tự nhiên; da người cũng nghiêng đỏ–vàng. Không ép ba kênh bằng nhau trong các trường hợp này. (tr. PDF 219–220, 225–226, 229)

### Video scopes và cách đọc Parade
- Mở: nút Scopes ở cửa sổ phải dưới. Có Waveform, Parade, Vectorscope, Histogram, CIE chart. Độ sáng vạch chỉnh ở nút Settings của scope.
- Parade tách ba kênh R, G, B. Dưới cùng là 0 (đen tuyệt đối), trên cùng là 1023 (trắng tuyệt đối). Sách có lúc viết "vạch 1024", cùng chỉ mép trên.
- Chiều ngang của mỗi kênh ứng với chiều ngang khung hình, nên nhìn là biết vùng nào của hình đang lệch.
- Cách đọc nhanh:

| Thấy trên Parade | Nghĩa là | Chỉnh |
|---|---|---|
| Đỉnh nằm thấp hơn mép trên nhiều | Vùng sáng thiếu sáng, hình xỉn | Tăng Gain |
| Đáy lơ lửng trên 0 | Bóng bị xám | Hạ Lift |
| Cả vệt co cụm ở giữa | Tương phản thấp | Hạ Lift, tăng Gain, hoặc dùng curve |
| Đỉnh một kênh cao hơn | Vùng sáng ám màu đó | Color wheel của Gain |
| Đáy một kênh cao hơn | Bóng ám màu đó | Color wheel của Lift |
| Vệt dẹt ở 0 hoặc 1023 | Bị clip, mất chi tiết | Kéo ngược lại |

- Clip vùng sáng lộ rõ hơn clip vùng tối. Dìm bóng xuống 0 đôi khi được dùng có chủ ý để giấu noise.
- Vectorscope hữu ích khi chỉnh màu da (sách này chỉ nhắc, không dạy).
- Scope tốn GPU: chuyển sang Keyframes để ẩn scope thì phát mượt hơn.
- Scope là để kiểm tra, mắt là để quyết định. Chỉnh thuần theo scope dễ đẩy màu quá tay. (tr. PDF 220–229, 312)

### Viewer có tin được không
- Viewer trong Resolve chỉ là bản xem trước. Theo sách, làm cho web/mạng xã hội thì tạm đủ dùng.
- Làm cho truyền hình hoặc rạp thì cần card UltraStudio/DeckLink và màn hình đã cân chuẩn. (tr. PDF 228)

### Contrast và Pivot
- Contrast kéo giãn sáng–tối quanh điểm Pivot mà vẫn tôn trọng điểm đen, điểm trắng đã đặt. Đổi Pivot thì hình sáng lên hoặc tối đi tổng thể.
- Dùng sau khi đã cân bằng, nên đặt ở node riêng. Ví dụ của sách: Contrast khoảng 1.200, Pivot khoảng 0.851 để tăng tương phản và hạ sáng nhẹ.
- Muốn chỉnh riêng độ tối của bóng và độ sáng của vùng sáng thì dùng custom curve sẽ kiểm soát tốt hơn. (tr. PDF 232, 260)

### Các thanh nhanh khác trong bảng primary
- Temp: kéo phải làm hình ấm hơn (ví dụ khoảng 1000). (tr. PDF 233)
- Color Boost: chỉ tăng bão hoà ở chỗ đang nhạt, không đẩy thêm chỗ vốn đã đậm. Thường an toàn hơn Saturation. (tr. PDF 341, 350)
- Mid/Detail (midtone detail): tăng tương phản ở vùng trung, tạo cảm giác nét hơn. Đây không phải sharpening. (tr. PDF 313, 319)
- Hue: xoay toàn bộ màu; dùng sau khi đã tách vùng để đổi màu đồ vật. (tr. PDF 304)
- Sat: tăng/giảm độ bão hoà. (tr. PDF 304, 312)

### Làm nét clip hơi mềm
- Bảng giữa > công cụ Blur > kéo Radius xuống (ví dụ khoảng 0.40) là làm nét.
- Làm nét cũng làm rõ noise, nên chỉnh rất nhẹ và để ở node riêng để bật/tắt so sánh. (tr. PDF 233–234)

### Node là gì và vì sao nên tách
- Node là các bước chỉnh nối tiếp từ trái (clip gốc) sang phải (kết quả). Khác trang Fusion: mỗi node ở trang Color là một bộ chỉnh màu đầy đủ, không phải một hiệu ứng đơn lẻ.
- Clip nào cũng có sẵn node 01. Node đang chọn có viền cam.

| Loại node | Cách thêm | Công dụng |
|---|---|---|
| Serial | Chuột phải node > Add Node > Add Serial, hoặc Option-S / Alt-S | Bước chỉnh kế tiếp |
| Serial Before | Chuột phải node > Add Node > Add Serial Before | Chèn bước trước node hiện tại, hay dùng trước LUT |
| Outside | Chuột phải node > Add Node > Add Outside, hoặc Option-O / Alt-O | Chỉnh phần nằm ngoài vùng chọn của node trước |

- Bố trí sách dùng cho một cảnh: BALANCE → CONTRAST → TINT → SHARPEN.
- Đặt tên: chuột phải node > Node Label, gõ tên, Enter.
- Bật/tắt node đang chọn: bấm số ở góc trái dưới node, hoặc Command-D / Ctrl-D. Node tắt thì xám.
- Kéo cây node: giữ chuột giữa rồi rê trong Node Editor.
- Xoá hết để làm lại: chuột phải trong Node Editor > Reset All Grades and Nodes.
- Chỉ reset màu của một node mà giữ window: Reset All ở góc phải trên bảng Primary Color Wheels. (tr. PDF 229–235, 278–279, 322, 343, 349, 354)

### So sánh trước và sau
- Toàn bộ grade: nút Bypass ở góc phải trên viewer, hoặc Shift-D, hoặc View > Bypass All Grades. Lệnh này tắt màu của MỌI clip; quên bật lại sẽ tưởng mất hết grade.
- Grade của clip hiện tại: Option-D / Alt-D.
- Một node: Command-D / Ctrl-D.
- Xem toàn màn hình: Command-F / Ctrl-F, kết hợp bật tắt node để xem mắt bị hút về đâu. (tr. PDF 220, 227, 232, 237, 252, 260, 265, 287, 436)

### Chỉnh tự động: khi nào dùng, dùng cái nào

| Công cụ | Vị trí | Làm gì | Lưu ý |
|---|---|---|---|
| Auto Balance (chữ A trong vòng tròn) | Góc trái trên bảng trái | Tự cân sáng và màu | Clip tối dễ bị kéo sáng quá |
| White Balance | Góc trái trên bảng trái | Bấm vào chỗ đáng ra là trắng, máy khử ám | Bấm nhầm thì Esc để thoát |
| Pick Black Point | Cạnh vòng Lift | Bấm chỗ tối nhất để làm điểm đen | Chọn điểm RGB gần 0 nhưng không phải cả ba đều 0 |
| Pick White Point | Phía trên vòng Gain | Bấm chỗ trắng nhạt để làm điểm trắng | Chọn áo trắng, xe trắng; đừng chọn mặt trời |
| Shot Match | Chuột phải thumbnail | Khớp clip đang chọn theo clip mẫu | Xem mục Khớp hai máy quay |

- Khi rê picker, ô RGB hiện giá trị 0 (đen) đến 255 (trắng). Điểm đen/trắng còn khử luôn ám màu ở vùng đó.
- Công cụ tự động chỉ cho điểm xuất phát. Nên thêm một node serial sau đó để tinh chỉnh.
- Khác đoạn của cùng một clip gốc vẫn được coi là các clip riêng trên trang Color, phải chỉnh hoặc chép grade cho từng đoạn. (tr. PDF 236–242)

### Phóng to, di chuyển trong viewer
- Lăn chuột giữa hoặc Command -/+ (Ctrl -/+) để zoom; phím Z để vừa khung; giữ chuột giữa để rê hình.
- Sách coi chuột ba nút là bắt buộc trên thực tế: xoá điểm, chép grade, kéo node đều dùng nút giữa.
- Muốn mã thời gian giống trang Edit: menu cạnh timecode trên viewer > Timeline Timecode. (tr. PDF 240–242)

### Chỉnh từng kênh bằng ô số Y, R, G, B
- Dưới mỗi vòng Lift/Gamma/Gain có bốn ô: Y (độ sáng), R, G, B. Dùng khi cần nhích riêng một kênh ở một vùng.
- Y đổi độ sáng mà không đổi độ bão hoà, khác với master wheel.
- Thứ tự: Lift Y đặt điểm đen → cân đáy ba kênh bằng ô màu của Lift → Gain Y đặt điểm trắng → cân đỉnh bằng ô màu của Gain → Gamma Y theo mắt.
- Không nhất thiết kéo đỉnh chạm mép trên: trong ví dụ, sách dừng đỉnh ngay trên vạch 896. (tr. PDF 253–256)

### Custom curves để cân bằng
- Trục ngang là độ sáng gốc (trái tối, phải sáng), trục dọc là kết quả (thấp tối đi, cao sáng lên). Nền có histogram để biết pixel dồn ở đâu.
- Điểm góc trái dưới = điểm đen (như Lift): kéo sang phải để bóng đậm hơn. Điểm góc phải trên = điểm trắng (như Gain): kéo sang trái để vùng sáng sáng hơn.
- Tăng tương phản bằng đường chữ S: thêm một điểm ở khoảng 1/4 dưới rồi kéo xuống, thêm một điểm ở khoảng 1/3 trên rồi kéo lên. Dừng trước khi bóng bệt hoặc vùng sáng cháy.
- Ưu điểm so với Contrast/Pivot: chỉnh bóng và vùng sáng độc lập.
- Chuột phải lên điểm để xoá điểm. (tr. PDF 256–260)

### Curve theo từng kênh màu, và khử ám ở vùng trung
- Bấm nút R, G hoặc B trong bảng curves để chỉnh riêng kênh, tốt nhất mỗi kênh một node có đặt tên.
- Điểm đen của kênh cân đáy Parade, điểm trắng của kênh cân đỉnh Parade.
- Ám màu ở vùng trung: chọn node kênh cần sửa, ở menu overlay góc trái dưới viewer chọn Qualifier, bấm vào chỗ bị ám trên hình. Máy đặt một điểm đúng vị trí sáng đó trên curve; kéo điểm nhẹ để sửa. Thao tác này chỉ định vị điểm, không cô lập vật thể.
- Trong ví dụ, hạ điểm trên curve Blue làm cây bớt xanh dương và ấm hơn. Câu giải thích của sách ở tr. PDF 265 nói về giảm xanh lá, không khớp với việc đang chỉnh curve Blue; nên tin theo kết quả hình. (tr. PDF 261–265)

### HDR wheels
- Mở bằng nút HDR trong thanh công cụ bảng trái. Thay vì ba vùng, có sáu vùng sáng cộng vòng Global.

| Nhóm | Vùng |
|---|---|
| Tối | Black, Dark, Shadow |
| Sáng | Light, Highlight, Specular |
| Toàn khung | Global (giống Offset, luôn hiện sẵn) |

- Dãy chấm tròn phía trên để chuyển nhóm vòng. Muốn dùng luôn chỗ của Global cho vòng khác: tuỳ chọn Bank Global With Color Wheels trong menu HDR.
- Mỗi vòng có Exp (phơi sáng) và Sat riêng. Đây là lợi thế chính: đổi bão hoà chỉ trong một dải sáng mà không cần công cụ secondary.
- Giữ nút Highlight của từng vòng để xem vòng đó ăn vào đâu; phần xám là không bị tác động.
- Các vùng vẫn chồng lên nhau có chuyển tiếp, nhưng ranh giới vùng chỉnh được.
- Hợp với: trời bị nhạt (Highlight kéo về xanh, tăng Sat, giảm Exp), làm đậm mặt bóng của vật (Shadow giảm Exp), clip từ máy có dải sáng rộng.
- Thêm nhiệt màu bằng HDR wheels tránh nhuộm màu vào chỗ sáng nhất và tối nhất, nên nhìn tự nhiên hơn. (tr. PDF 265–269, 285)

### Tách một timeline khỏi cài đặt dự án
- Dùng khi đã chỉnh màu xong một timeline mà sắp đổi Project Settings, ví dụ bật color management.
- Media pool > bin Timelines > chuột phải timeline > Timelines > Timeline Settings > bỏ chọn Use Project Settings > OK. (tr. PDF 242–243)

### DaVinci Resolve Color Management (RCM)
- Clip log cố ý phẳng và nhạt để giữ nhiều thông tin; màn hình thường không hiểu nên hiện xỉn. Mỗi hãng máy có gamut (dải màu) và gamma (đường sáng) khác nhau.
- RCM quy đổi mọi clip về cùng đầu ra. Quá trình này không phá clip gốc. Nên dùng khi có clip log hoặc trộn nhiều máy; chỉ một loại máy với hình bình thường thì chỉnh tay cũng được.
- Bật: Project Settings (Shift-9 hoặc biểu tượng bánh răng góc phải dưới) > Color Management > Color science: DaVinci YRGB Color Managed.

| Mục | Chọn gì |
|---|---|
| Automatic color management | Mặc định bật; bỏ chọn nếu cần đủ danh sách tuỳ chọn |
| Color processing mode | SDR nếu nguồn toàn SDR; HDR nếu trộn log/HDR với SDR (giữ được vùng rất sáng), dù đầu ra vẫn là SDR |
| Output color space | SDR Rec.709 cho màn hình và TV thông thường; đổi được bất kỳ lúc nào khi xuất cho thiết bị khác |

- Clip RAW, một số QuickTime và MXF có sẵn thông tin màu, RCM tự nhận. Clip không có thông tin thì bị coi là Rec709 Gamma 2.4.
- Clip vẫn phẳng sau khi bật RCM: chuột phải thumbnail > Input Color Space > chọn đúng hãng và profile (ví dụ DJI > D-Gamut/D-Log). Có thể đặt cho cả nhóm clip trong bin.
- Thêm cột Input Color Space trong media pool để kiểm tra clip đang được gán gì.
- Bẫy: chuyển mã clip sang codec khác thường làm mất thông tin màu; nhớ ghi lại máy quay.
- RCM không sửa thiếu sáng, dư sáng hay sai cân bằng trắng. Vẫn phải chỉnh primary sau đó. (tr. PDF 243–249, 372)

### Khớp hai máy quay cùng một cảnh
1. Chỉnh clip máy chính (A camera) trước.
2. Chuột phải viewer > Grab Still để có hình mẫu trong Gallery.
3. Chọn clip máy phụ, bật Image Wipe ở góc trái trên viewer, kéo vạch chia để so.
4. Vẫn chọn clip máy phụ, chuột phải thumbnail clip mẫu > Shot Match to this Clip.
5. Tinh chỉnh tay (thường là Gain và màu Gamma), tắt wipe, phát liền hai clip để xem có bị giật màu không.

- Khác góc máy thì ánh sáng khác, không cần giống tuyệt đối; miễn người xem không để ý. (tr. PDF 249–252)

### Neural Engine
- Bộ AI chạy sẵn trong Resolve, dùng cho khớp màu, Magic Mask (tách chủ thể phức tạp bằng chọn đơn giản) và nhiều thứ khác. Không phải AI tạo sinh, không gọi dịch vụ ngoài.
- Nhiều tính năng Neural Engine chỉ có trong bản Studio. (tr. PDF 253)

### Tắt tiếng khi ngồi chỉnh màu
- Bấm Mute cạnh thanh âm lượng ở trang Edit, hoặc ngay trong trang Color: Fairlight > Monitoring > Mute. (tr. PDF 249)

## Bài 5 — Secondary: chỉnh riêng một vùng hoặc một màu

### Chọn công cụ nào

| Tình huống | Công cụ | Điều chỉnh được | Trang |
|---|---|---|---|
| Vùng có hình dạng rõ (trời, tiền cảnh, mặt) | Power Window | Mọi thứ trong hình vẽ | 274–287 |
| Một màu rõ ràng, chỉnh một thuộc tính | HSL curves | Một thông số mỗi lần | 287–291 |
| Một màu, muốn đổi cả màu lẫn độ đậm | Color Warper | Hue và saturation cùng lúc | 292–295 |
| Đổi nhiều màu, cần khoá vài màu lại | Chroma Warper | Màu trên biểu đồ chromaticity, có ghim | 296–299 |
| Tách vật thể theo màu thật chính xác | Qualifier | Hue + saturation + luminance làm mask | 300–304 |
| Màu cần tách bị lẫn ở chỗ khác trong khung | Qualifier + Window | Mask giao nhau | 305–308 |
| Chủ thể di chuyển | Tracker | Window chạy theo | 309–314 |
| Chỉnh nhanh sáu dải màu và da | Color Slice | Hue, saturation, density từng dải | 314–317 |

- Nguyên tắc chung: mỗi vùng một node. Như vậy không phá primary, dễ đổi thứ tự và bật/tắt. (tr. PDF 272–273)

### Power Window
- Bảng giữa > biểu tượng Window. Có hình chữ nhật, tròn, đa giác, Curve (vẽ tự do bằng điểm Bézier), và gradient.
- Làm: thêm node serial → chọn hình → đặt vị trí, cỡ, góc xoay → làm mềm mép → chỉnh màu ở chính node đó.
- Kéo trong hình để di chuyển, kéo điểm trắng để đổi cỡ, kéo điểm neo để xoay; hoặc nhập số ở phần Transform (Size, Rotate) bên phải bảng.
- Mép mềm: Soft 1 làm mềm (với hình tự do hoặc hình tròn); hình chữ nhật có Soft riêng cho từng cạnh (ví dụ Soft 2 cho mép trên). Mép cứng là dấu hiệu lộ chỉnh màu thường gặp nhất.
- Muốn window trùm quá mép khung: zoom viewer nhỏ lại rồi kéo ra ngoài.
- Ẩn viền: menu overlay góc trái dưới viewer > Off, hoặc Shift-` ; chuyển sang bảng khác (trừ Tracker) cũng ẩn. (tr. PDF 274–277, 280–287, 310)

### Vẽ window tự do bằng Curve
- Bấm từng điểm quanh vùng, bấm lại điểm đầu để đóng hình. Không cần chính xác ngay, sửa sau được.

| Việc | Thao tác |
|---|---|
| Thêm điểm | Bấm lên đường viền |
| Xoá điểm | Bấm chuột giữa vào điểm |
| Đổi điểm gãy thành điểm cong | Giữ Command / Ctrl rồi kéo điểm |
| Đổi về điểm gãy | Nhấp đúp vào điểm |

- Khi giả ánh sáng, nên có cạnh cong vì ánh sáng thật hiếm khi thẳng tắp. (tr. PDF 280–284, 307)

### Dùng window để dẫn mắt người xem
- Vẽ hình quanh chủ thể, làm ấm và đẩy tương phản bên trong; thêm Outside node, hạ Exposure của Global (ví dụ khoảng -4.20) và làm ấm nhẹ để bóng không bị xanh. Sau cùng mới tăng Soft 1 cho tự nhiên.
- Kết quả giống tia nắng chiếu vào chủ thể, nền lùi lại. Kiểm tra bằng full screen rồi bật/tắt node. (tr. PDF 280–287)

### Outside node
- Nhận mask (key) từ node trước và tự đảo ngược, nên chỉ vẽ một lần mà chỉnh được cả trong lẫn ngoài.
- Trong Node Editor, đường nối màu xanh lá là hình RGB, tam giác xanh dương là key.
- Mẹo làm da ấm lên mà không đụng vào da: tách mặt ở một node, thêm Outside node, kéo nền lạnh hơn và giảm Sat nền (ví dụ khoảng 40). Mắt sẽ tự thấy da ấm. (tr. PDF 278–279, 312, 319)

### Highlight: xem mask đang ăn vào đâu
- Nút Highlight góc trái trên viewer hoặc Shift-H: vùng được chọn giữ màu, vùng ngoài thành xám.
- Có thêm chế độ đen trắng (Highlight B/W): trắng là được chọn, đen là không. Chế độ này dễ thấy lỗ thủng và noise hơn.
- Color Slice và HDR wheels có nút Highlight riêng cho từng vùng: bấm giữ để xem. (tr. PDF 267, 279, 302–303, 306, 316, 319)

### HSL curves
- Nằm trong bảng Curves, các nút góc phải trên. Tên curve đọc là "chọn theo cái gì vs chỉnh cái gì".
- Hue vs Sat: chọn một màu rồi tăng/giảm độ đậm của nó. Hue vs Hue: chọn một màu rồi đổi sang màu khác một chút.
- Ba cách đặt điểm: bấm màu trên viewer, bấm thẳng lên curve, hoặc bấm nút màu ở góc trái dưới bảng curve. Hai cách qua viewer và nút màu tạo ba điểm: điểm giữa để kéo, hai điểm ngoài giới hạn dải màu bị ảnh hưởng.
- Muốn điểm chỉ đi dọc: kéo ô số (ví dụ ô Saturation) thay vì kéo điểm.
- Bẫy: dải cam chứa cả da người, nên tăng cam của cảnh thì da cũng đậm lên. (tr. PDF 287–291, 319)

### Color Warper (Hue – Saturation)
- Mở biểu tượng Color Warper; nó mặc định ở Chroma Warper nên phải đổi sang Hue – Saturation ở góc phải trên.
- Lưới điểm: kéo điểm ra xa tâm là đậm hơn, kéo sang vùng màu khác là đổi màu. Hai việc trong một động tác.
- Có thể kéo trực tiếp trên hình, hoặc bấm hình để biết điểm nào rồi kéo trên lưới cho chính xác hơn.
- Số múi mặc định 6; tăng lên 8 để tách màu mịn hơn. (tr. PDF 292–295)

### Chroma Warper
- Cùng mục đích nhưng làm việc trên biểu đồ chromaticity bằng các nét kéo (stroke) thay cho lưới.
- Menu (…) > Scope > Output để thấy màu thay đổi trực tiếp trên biểu đồ.
- Eyedropper bấm màu trên hình để đặt điểm, kéo điểm đi; mũi tên cho thấy từ màu gốc tới màu mới.
- Add Pin Point: ghim một màu lại để không bị kéo theo (ví dụ giữ màu váy khi làm ấm nền). Muốn chỉnh tiếp thì chọn lại Add Stroke - Normal Mode.
- Tonal Range Low: giảm để chừa phần tối của màu đó ra, phần sáng vẫn bị chỉnh.
- Xoá điểm bằng chuột phải, phải đang ở đúng công cụ đã tạo điểm.
- Color Warper và Chroma Warper không dùng chung một node; cần cả hai thì tách hai node. (tr. PDF 296–299)

### Qualifier: tách theo màu
- Bản thân qualifier chỉ tạo mask, không chỉnh màu. Phải dùng wheels, Hue, Sat... sau đó mới thấy tác dụng.
- Quy trình với 3D qualifier:
  1. Thêm node serial, bấm biểu tượng Qualifier, chọn kiểu 3D (nút thứ tư góc phải trên bảng).
  2. Kéo một nét trên vật thể trong viewer. Chưa cần đẹp, chỉ cần trúng phần lớn.
  3. Bật Highlight (Shift-H), chuyển đen trắng để soi lỗi.
  4. Dọn mask bằng Matte Finesse, Picker Add, Picker Subtract.
  5. Tắt Highlight, tắt Show Paths cho đỡ rối, rồi chỉnh màu.
- Matte Finesse: Clean White lấp chấm đen trong vùng chọn; Clean Black dọn đốm trắng bên ngoài. Kéo quá tay (kể cả blur) thì vùng chọn lem trở lại chỗ không muốn.
- Mức sách dùng: Clean White 7.0 trong ảnh chụp (phần chữ in 0.7, có vẻ in nhầm), Clean Black khoảng 5; ca khó thì lên tới 40 và 50.
- Picker Add thêm vùng còn thiếu, Picker Subtract bớt vùng thừa (nét đỏ). Tắt Auto Black and White để viewer không tự chuyển đen trắng khi vẽ. Xoá nét sai bằng thùng rác ở phần Strokes.
- Chất lượng phụ thuộc file: H.264 nén mạnh thì ít thông tin màu, mask lem và vỡ ô; ProRes tốt hơn; Blackmagic RAW tốt nhất. (tr. PDF 300–304, 307–308, 311, 317, 337)

### Kết hợp Qualifier và Window
- Khi màu cần tách cũng xuất hiện ở nơi khác, vẽ thêm một window thô quanh vật thể trên CÙNG node. Chỉ phần giao nhau được chỉnh.
- Lợi ích: không phải tinh chỉnh qualifier đến mức hỏng mép, cũng không phải vẽ window tỉ mỉ.
- Còn sót chút noise sát mép thì dùng Picker Subtract quẹt qua. (tr. PDF 305–308)

### Tracker
- Dùng khi vật thể di chuyển mà window đứng yên.
- Đặt playhead ở khung đầu clip, chọn node có window, mở bảng Tracker, bấm Track Forward. Xong thì phát lại kiểm tra.
- Chép grade có window đã track sang clip khác thì phải đặt lại window và track lại. (tr. PDF 309–314, 338)

### Làm mắt nổi hơn trong cảnh phỏng vấn / talking head
- Node mới → window tròn ép thành hình bầu dục ôm hai mắt, tâm ở sống mũi, xoay theo mặt → Soft 1 khoảng 7.5 → track → tăng Mid/Detail khoảng 75. (tr. PDF 312–314)

### Color Slice
- Chia màu thành sáu dải (red, yellow, green, cyan, blue, magenta) và thêm một dải Skin, tổng bảy vùng.
- Mỗi vùng có saturation và density. Nó làm việc theo kiểu trừ màu: tăng saturation không làm màu chói lên bất thường; density dùng để đổi độ sáng của các màu đậm.
- Làm da tươi hơn không cần tách mask: Skin saturation khoảng 1.50, density khoảng -0.50. Da thường lấn sang dải Red, nên giữ nút Highlight để xem rồi chỉnh thêm Red cho đều.
- Cây lá thường nằm ở Yellow; trời ở Blue và Cyan. (tr. PDF 314–317, 319)

## Bài 6 — Hoàn thiện và quản lý grade

### Resolve FX trong trang Color
- Nút Effects góc phải trên. Kéo hiệu ứng thả lên một node; bảng tự chuyển sang tab Settings để chỉnh.
- Mỗi node chỉ chứa một Resolve FX. Gỡ: chuột phải node > Remove OFX Plug-In.
- Giới hạn hiệu ứng vào một vùng: đặt power window trên cùng node (ví dụ gradient để tia sáng chỉ đến từ một phía).
- Light Rays: mặc định rất gắt. Sách chỉnh Source Of Rays = Edges, Source Threshold khoảng 0.073, Ray Directions = At An Angle, Length khoảng 0.165, làm mềm và nhuộm cam.
- Một số Resolve FX chỉ có ở bản Studio; bản miễn phí vẫn áp thử được nhưng dính watermark. (tr. PDF 321–325, 359)

### Tìm clip chưa chỉnh màu
- Mũi tên cạnh nút Clips góc phải trên > Ungraded Clips. Bấm vào chữ Clips (không phải mũi tên) sẽ ẩn luôn dải thumbnail; bấm lại để hiện.
- Menu này còn lọc được theo keyword, cờ, Open FX, Magic Mask, Noise Reduction, khác frame rate...
- Muốn vừa thấy cả timeline vừa biết clip nào sót: lọc Ungraded → chọn hết (Shift-bấm) → chuột phải > Flags > chọn màu → quay lại All Clips. Chỉnh xong thì Flags > Clear All. (tr. PDF 325–330)

### Chép grade giữa các clip

| Cách | Thao tác | Kết quả |
|---|---|---|
| Copy / Paste | Command-C, Command-V (Ctrl trên Windows) | Ghi đè toàn bộ node của clip đích |
| Chuột giữa | Chọn clip đích, bấm chuột giữa lên clip nguồn | Như trên, nhanh nhất |
| Still > Apply Grade | Chuột phải still trong Gallery | Áp grade đã lưu, thay grade cũ |
| Still > Append Node Graph | Chuột phải still | Nối thêm node vào sau grade đang có |

- Muốn chỉ dán node đang chọn: User Preferences, tuỳ chọn "Always perform copy paste on selected nodes".
- Window đi kèm grade, nên luôn kiểm tra lại vị trí window trên clip mới. (tr. PDF 328–329, 333–334, 358–359)

### Still trong Gallery
- Still = ảnh mẫu kèm toàn bộ node của grade. Lưu: chuột phải viewer > Grab Still. Đổi tên: chuột phải still > Change Label.
- Rê chuột qua lại trên still để xem thử grade đó trên clip đang chọn. Tắt tính năng này: menu (…) của Gallery > bỏ Live Preview.
- Nên Grab Still trước khi sửa một grade phức tạp, như một điểm lưu để quay lại.
- Tự đặt tên still: Project Settings > General Options. (tr. PDF 331–333, 340, 345)

### Append rồi thì sửa gì
- Khi nối grade phức tạp từ góc máy khác: xoá node thừa (ví dụ tăng tương phản hai lần), đặt lại window, dọn lại qualifier bằng Picker Add/Subtract và Matte Finesse, track lại từng window. (tr. PDF 333–338)

### Khớp cảnh bằng still
1. Chọn clip cần sửa, nhấp đúp still để bật split screen: trái là clip, phải là still.
2. Kéo vạch chia tới chỗ thấy được da ở cả hai bên.
3. Phóng viewer bằng Option-F / Alt-F (Workspace > Viewer Mode > Enhance Viewer).
4. Chỉnh trên node tách da: Contrast/Pivot, Mid/Detail, màu Gamma, Color Boost.
5. Tắt split, bấm mũi tên lên/xuống để nhảy qua lại hai clip. Không thấy da đổi màu là đạt.

- Mắt có xu hướng tự thấy hai cảnh giống nhau, nên phải kiểm lại bằng scope. (tr. PDF 339–342)

### Xuất và nhập still
- Gallery > chuột phải > Export / Import. Grade giữ nguyên từng node, dùng lại được ở dự án khác. Tệp ảnh trong ví dụ là .dpx.
- Bật "Use labels on still export" để tệp mang tên bạn đặt. Hợp cho làm series nhiều tập cần đồng màu.
- Một look có sẵn là điểm xuất phát tốt: đổi vài node để ra look khác rồi lưu thành still mới. (tr. PDF 342–346)

### LUT
- LUT là bảng quy đổi màu: màu vào ra màu tương ứng. LUT 1D đổi từng kênh riêng; LUT 3D xét kết hợp ba kênh nên chứa nhiều thông tin hơn.

| | Still | LUT |
|---|---|---|
| Thấy và sửa được từng node | Có | Không, là hộp kín |
| Giữ window, qualifier | Có | Không |
| Dùng ngoài Resolve | Không | Có: máy quay, màn hình, phần mềm khác |
| Hợp khi | Tái dùng, sửa tiếp trong Resolve | Gửi người khác, xem trước trên set, giấu cách làm |

(tr. PDF 346, 351)

### Áp LUT chuyển log sang Rec.709
- Nút LUTs góc trái trên > chọn nhóm theo hãng máy > rê chuột để xem thử > chuột phải > Apply LUT to Current Node (hoặc nhấp đúp).
- Clip đang được RCM quản lý thì phải tắt quy đổi trước, nếu không màu bị chuyển hai lần: chuột phải thumbnail > Input Color Space > Project - Rec.709 (Scene).
- LUT không biết đâu là đen, trắng hay cân bằng trắng. Vẫn phải cân hình.
- Chỉnh ở node đặt TRƯỚC LUT (Add Serial Before). Sau LUT, dải màu rộng của máy quay đã bị ép xuống dải hẹp và phần dư bị bỏ. (tr. PDF 347–350, 359)

### Tạo và nạp LUT riêng
- Tạo: chuột phải thumbnail > Generate LUT > 17, 33 hoặc 65 Point Cube. 33 là mức phổ biến, hầu hết thiết bị đọc được; 65 chính xác hơn nhưng kén thiết bị.
- Đổi tên tệp LUT ngoài Finder/Explorer, Resolve tự cập nhật.
- Nạp thư mục LUT: DaVinci Resolve > Preferences > System > General > LUT Locations > Add > Save. Chưa thấy thì chuột phải thư mục trong LUT browser > Refresh. Sách để LUT trong một thư mục con của thư mục được thêm, để thư mục con hiện lên trong browser.
- LUT tải trên mạng có thể ra màu rất khác quảng cáo, vì nó được làm cho điều kiện quay khác. (tr. PDF 350–354)

### So nhiều look cạnh nhau
- Bật Split Screen góc trái trên viewer, chọn kiểu Selected Still Grades, giữ Command / Ctrl chọn vài still trong Gallery. Viewer chia ô, gồm bản gốc và từng look. Nhấp đúp ô ưng ý để áp. (tr. PDF 354–356)

### Làm chung qua Blackmagic Cloud
- Nhiều người chỉnh cùng timeline. Ai đang chọn clip nào thì giữ quyền clip đó, chữ cái tên hiện ở góc thumbnail; chuyển clip khác thì người còn lại bấm biểu tượng làm mới để nhận grade.
- Remote monitoring: tạo stream key, người khác mở ứng dụng trên iOS (hoặc máy có thiết bị Desktop Video) và xem grade theo thời gian thực. (tr. PDF 357)

## Bài 7 — Tạo dự án, media và Preferences

### Tạo dự án mới
- Project Manager (Shift-1, File > Project Manager, hoặc nút góc phải dưới) > New Project. Hoặc File > New Project.
- Phải chọn Media Location: thư mục chứa media do Resolve tự sinh cho dự án, như bản thu Voiceover. Đổi sau được trong Project Settings.
- Lưu bố cục cửa sổ riêng: Workspace > Layout Presets > Save Layout as Preset. Preset lưu bố cục của mọi trang. (tr. PDF 361–362)

### Xem footage trước khi nhập
- Trang Media (Shift-2) > media storage browser góc trái trên. Thấy được file mà chưa cần nhập. Có thể kéo thư mục từ Finder/Explorer thả vào đây để mở nhanh.
- Rê chuột trên clip để xem nhanh; tắt trong menu (…) của viewer. Shift-S bật/tắt nghe tiếng khi rê.
- Nút "i" trên clip xem thời lượng, độ phân giải, frame rate, codec. List View để so nhiều clip; chuột phải tiêu đề cột để thêm cột.
- Lý do nên xem trước: biết độ phân giải, fps và có phải log hay không rồi mới đặt Project Settings. (tr. PDF 363–369)

### Project Settings: đặt trước khi tạo timeline
- Mở: File > Project Settings hoặc Shift-9. Mặc định thường là 1920 x 1080 HD, 24 fps, Color science DaVinci YRGB.
- Bẫy lớn nhất: đã có timeline trong dự án thì KHÔNG đổi được Timeline Frame Rate trong Project Settings nữa. Timeline tạo sau vẫn có thể đặt frame rate riêng lúc tạo. Độ phân giải thì linh hoạt hơn nhiều.
- Gợi ý theo nơi phát:

| Nơi phát | Độ phân giải | fps |
|---|---|---|
| Phim | 3840 x 2160 UHD | 24 |
| Truyền hình | 1920 x 1080 | 29.97 hoặc 25 |
| YouTube, Vimeo | Tuỳ, xét theo footage gốc | Tuỳ |

- Sách không nêu thông số video dọc trong phần này.
- Bản miễn phí: timeline tối đa 3840 x 2160 UHD, tối đa 60 fps.
- Đổi fps thì Playback Frame Rate và định dạng Video Monitoring tự đổi theo; phần monitoring chỉ quan trọng khi có thiết bị I/O của Blackmagic. (tr. PDF 369–371, 374, 376)

### Resolution independence
- Trộn nhiều độ phân giải trong một timeline được, clip tự vừa khung. Xuất ra cỡ khác thì đổi độ phân giải timeline, hoặc chọn cỡ thấp hơn ở trang Deliver; hiệu ứng và transform tự co theo. (tr. PDF 370)

### Lưu bộ cài đặt dùng lại (project preset)
- Project Settings > menu (…) > Save Current Settings as Preset. Đặt tên cho dễ nhớ kiểu "1080HD 23.976 RCM".
- Set as Default Preset để mọi dự án mới trong project library đó dùng luôn. Export/Import Preset (.preset) để mang sang máy khác. (tr. PDF 373–374)

### Nhập media
- Resolve chỉ tạo liên kết tới file gốc, không chép, không di chuyển, không đổi file. Vì vậy xoá hoặc dời file gốc sẽ mất liên kết (vế sau là ngoài sách).
- File > Import > Media, hoặc kéo thả từ Finder/Explorer. Linh hoạt nhất là chuột phải thư mục trong media storage browser:

| Lệnh | Nhập gì |
|---|---|
| Add Folder into Media Pool | Chỉ các file ở ngay trong thư mục |
| Add Folder and SubFolders into Media Pool | Cả thư mục con, gộp chung (giống kéo thả thư mục); hợp thẻ nhớ nhiều tầng |
| Add Folder and SubFolders into Media Pool (Create Bins) | Cả thư mục con, giữ cấu trúc thành bin |

- Hộp hỏi đổi project frame rate chỉ hiện khi clip ĐẦU TIÊN nhập vào khác fps dự án. Đã đặt fps đúng rồi thì bấm Cancel để giữ nguyên. Lỡ đổi thì sửa lại trước khi tạo timeline.
- Sắp xếp bin: chuột phải bin > Sort By.
- Chép thêm file vào thư mục gốc: chuột phải bin > Resync Media Files, hoặc bật Automatically Resync Media Files để tự nhập. (tr. PDF 375–378)

### Đồng bộ tiếng thu rời với video
- Trước hết cấu hình kênh: chọn clip audio > Inspector > tab File > Audio Configuration > Format. Nếu đang là "4 ch - adaptive" (cả file thành một track), đổi sang "4 ch - mono" để mỗi mic một track.
- Chọn cả clip video và audio (có thể chọn cả hai bin) > chuột phải > Auto Sync Audio.

| Tuỳ chọn | Ý nghĩa |
|---|---|
| Timecode | Ưu tiên nếu các máy có timecode khớp: nhanh và chắc hơn |
| Waveform | Khi không có timecode; cần video có tiếng tham chiếu |
| Use channel number | Khi dùng Waveform: chọn kênh rõ nhất để so |
| Retain embedded audio | Giữ tiếng gốc của máy quay cùng tiếng thu rời; không chọn thì tiếng gốc cũng không mất, vẫn lấy lại qua Clip Attributes |
| Retain video metadata | Không để metadata của audio ghi đè lên video |

- Clip nào không khớp được sẽ có cảnh báo. Kiểm tra bằng cột Synced Audio trong List View. (tr. PDF 378–385)

### Chỉ giữ mic cần dùng
- Vẫn trong Audio Configuration: bỏ chọn kênh thừa để timeline đỡ rối.
- Tắt (bỏ chọn) một track: track đó không vào timeline. Mute một track: vẫn vào timeline nhưng ở trạng thái disabled, bật lại bằng D hoặc chuột phải > Enable Clip.
- Cần cấu hình phức tạp: Format > Custom để mở Clip Attributes (mono, stereo, 5.1, adaptive). Thay đổi không ảnh hưởng các đoạn đã nằm trong timeline, nên làm trước khi dựng.
- Bảng hiển thị được tới 36 track mỗi clip. (tr. PDF 380, 385–389)

### Metadata, tìm kiếm và keyword
- Sửa nhanh trong Inspector (Good Take, Comments, Scene, Take...); đầy đủ hơn ở Metadata panel, có menu để chọn nhóm như Shot & Scene.
- Tìm: kính lúp trên media pool > All Bins, chọn Filter By rồi gõ. Trường dạng có/không như Good Take thì gõ 1 (có) hoặc 0 (không).
- Thêm keyword: chọn clip > Metadata panel > Keywords > gõ rồi Enter. Chọn nhiều clip một lúc thì phải bấm Save.
- Keyword mới tự sinh smart bin trong thư mục Keywords. Kéo clip vào smart bin tự động là clip được gán keyword đó.
- Workspace > Keyword Manager lưu 9 keyword hay dùng, gán bằng Option-Shift-1…9 / Alt-Shift-1…9; số 0 để xoá hết keyword. (tr. PDF 390–400)

### Nhập, xuất metadata và bin
- File > Import Metadata To > Media Pool, chọn .csv. Mặc định khớp theo tên file và timecode đầu/cuối, chỉ cập nhật mục có trong tệp.
- File > Export Metadata From > Media Pool (hoặc Selected Media Pool Clips) để xuất .csv.
- File > Export > Export Bin tạo .drb (chỉ có thông tin clip, không có media); nhập bằng File > Import > Import Bin. Media ở chỗ khác thì phải relink. (tr. PDF 400–403)

### Smart bin tự đặt luật
- File > New Smart Bin, hoặc chuột phải vùng Smart Bins > Add Smart Bin. Đặt luật rồi Create.
- Match: "All" là phải đạt mọi luật, "Any" là đạt một luật là đủ. Nút + thêm luật; Option-bấm / Alt-bấm nút này để thêm nhóm luật con.
- Nội dung do luật quyết định, không kéo clip vào hay ra bằng tay. Muốn bớt clip thì sửa luật hoặc sửa metadata.
- Sửa luật: chuột phải > Edit (smart bin tự động không sửa được). Gom nhóm: chuột phải > Add Folder.
- Kết quả chỉ tốt bằng metadata đã nhập, gõ sai chính tả là lọc hụt. (tr. PDF 403–409, 413)

### Đổi tên clip hàng loạt
- Chọn nhiều clip, trong ô Name của Inspector gõ % để hiện danh sách biến, trộn với chữ tự gõ, ví dụ `CL %Keywords Tk%Take`.
- Chỉ đổi tên hiển thị trong dự án, file gốc giữ nguyên; EDL/XML/AAF vẫn dùng tên file gốc.
- Xoá trắng ô Name để về tên gốc. View > Show File Names để chuyển kiểu hiển thị. (tr. PDF 409–413)

### Subclip
- Cắt một clip dài thành nhiều đoạn nhỏ để dễ quản lý câu nói hay. Vẫn trỏ về file gốc nên không tốn ổ cứng; mỗi subclip có metadata và bin riêng.
- Tạo: đặt In/Out trong viewer > Mark > Create Subclip, hoặc Option-B / Alt-B, hoặc kéo từ viewer vào bin.
- Hiện sóng âm trong viewer để tìm câu nói: menu Options của viewer > Show Audio Waveform on Source Clip.
- Subclip bị giới hạn trong In/Out ban đầu, nên lấy dư một chút hai đầu. Cần nới: chuột phải > Edit Subclip, cập nhật cả trong media pool lẫn timeline. (tr. PDF 413–420)

### Preferences: phần System (máy tính)
- Mở: DaVinci Resolve > Preferences, hoặc Command-, / Ctrl-,. Phải bấm Save, một số mục cần khởi động lại.
- Media Storage: vị trí ĐẦU TIÊN trong danh sách là scratch disk, chứa cache và still của Gallery. Mặc định là thư mục Movies của người dùng; nên đổi sang ổ lớn và nhanh nhất.
- "Automatically display attached storage locations": bật để thấy ổ ngoài. Bản tải từ Mac App Store phải bật và cấp quyền, nếu không sẽ không nhập được footage.
- Video and Audio I/O: chọn thiết bị capture/monitor của Blackmagic, không có thì mục này mờ.
- Control Panels: bàn chỉnh màu, Speed Editor. Internet Accounts: đăng nhập dịch vụ video/mạng xã hội để tải lên thẳng từ Quick Export.
- General > LUT Locations: xem mục Tạo và nạp LUT riêng. (tr. PDF 352–353, 421–426, 430–432)

### Preferences: phần User (cách làm việc)
- UI Settings: đổi ngôn ngữ; "Use gray background for user interface" cho nền trung tính khi chỉnh màu.
- Editing: timecode bắt đầu, số track, kiểu track audio khi tạo timeline; bật Automatic smart bins theo keyword, scene, shot...; thời lượng mặc định của transition và ảnh tĩnh. Ảnh chụp trong sách cho thấy: bắt đầu 01:00:00:00, 1 video, 1 audio Stereo, transition 1 giây, ảnh tĩnh 5 giây, generator 5 giây.
- Menu (…): đưa về mặc định; riêng User Preferences lưu được thành preset và xuất tệp .userprefs. (tr. PDF 426, 429–432)

### Tự lưu và backup
- Live Save (User > Project Save and Load) bật sẵn: mọi thao tác lưu ngay, mất điện hay văng máy vẫn còn.
- Timeline backup mặc định: 10 phút một bản, giữ 6 bản của giờ gần nhất, 2 bản theo giờ, 2 bản theo ngày. Dự án dài ngày nên tăng số bản theo ngày.
- Project Backups KHÔNG bật sẵn. Bật nếu muốn sao lưu cả dự án; khôi phục bằng chuột phải dự án trong Project Manager > Project Backups. Resolve mở thành dự án tên mới, không đè bản hiện tại.
- Không tự lấy file trong thư mục backup của timeline; khôi phục qua lệnh trong Resolve. (tr. PDF 427–428)

### Tuỳ biến phím tắt
- DaVinci Resolve > Keyboard Customization, hoặc Option-Command-K / Alt-Ctrl-K.
- Có preset bắt chước phần mềm dựng khác, nhưng không khớp 100% và có thể đè mất phím riêng của Resolve. Sách khuyên nên học bộ mặc định.
- Bấm phím trên bàn phím ảo để xem phím làm gì. Tìm ngược: khung Commands > All Commands > gõ tên lệnh.
- Gán phím: bấm cột Keystroke của lệnh, nhấn tổ hợp phím, Save, đặt tên preset mới (preset gốc không sửa được). Trùng phím thì có cảnh báo; chọn Assign là lệnh cũ mất phím.
- Ví dụ của sách: gán Option-Shift-A / Alt-Shift-A cho Auto Sync Audio, vốn không có phím sẵn. (tr. PDF 432–439)

## Nhập môn hậu kỳ âm thanh (chương dẫn trước bài 8)

### Khi nào bắt đầu làm tiếng
- Quy tắc truyền thống là đợi khoá hình, vì tiếng lệch 1–2 khung đã thấy rõ. Trong Resolve, dựng và làm tiếng cùng một dự án nên sửa hình vẫn cập nhật được ngay.
- Làm nhóm: người dựng sửa trên timeline nhân đôi, rồi so và gộp bằng công cụ so sánh timeline. (tr. PDF 443–444)

### Các bước
1. Spotting: xem lại và ghi chỗ cần nhạc, hiệu ứng, sửa thoại. Dùng marker trên timeline; Index thành danh sách việc bấm được.
2. Sửa thoại: mỗi người nói một track, cắt tiếng thừa, cân âm lượng. Thoại hỏng thì thu lại (ADR).
3. Thiết kế và đặt hiệu ứng tiếng.
4. Nhạc.
5. Làm đẹp từng track (sweetening).
6. Mix và master theo chuẩn loudness của nơi phát. (tr. PDF 444–448)

### Loại âm thanh

| Loại | Là gì |
|---|---|
| Natural / production sound | Tiếng ngoài thoại thu được lúc quay |
| Ambience | Nền không gian của địa điểm |
| Hard sound effects | Tiếng phải khớp hình: đóng cửa, còi xe |
| Foley | Tiếng do nhân vật tạo ra: bước chân, quần áo |
| Diegetic music | Nhạc nhân vật nghe được trong cảnh; phải chỉnh cho hợp không gian |
| Non-diegetic music | Nhạc nền cho người xem; gồm score, stinger (nốt tạo căng thẳng), stab (nhấn nhanh) |

(tr. PDF 445–446)

### Bốn thứ cần chỉnh trên mỗi track, so với màu

| Âm thanh | Tương đương bên màu | Ghi chú |
|---|---|---|
| Volume | Độ sáng | Chỉnh ở clip, track (fader mixer) hoặc đầu ra |
| Dynamics | Tương phản | Khoảng cách giữa to nhất và nhỏ nhất; sách ví mức to nhất là -3 dB |
| Pan | Bố cục khung | Vị trí trái–phải, có cả 3D cho surround |
| EQ | Màu, độ bão hoà | Mixer Fairlight có EQ sáu dải mỗi track |

- Compressor hạ đỉnh to để tiếng đều hơn; Expander làm ngược lại; Limiter chặn không cho vượt mức; Gate cắt tiếng nhỏ dưới ngưỡng. (tr. PDF 447–448)

## Phím tắt gặp trong phần này

| Việc | Mac | Windows | Trang PDF |
|---|---|---|---|
| Project Manager | Shift-1 | Shift-1 | 361 |
| Trang Media / Edit / Fusion | Shift-2 / 4 / 5 | Shift-2 / 4 / 5 | 363 |
| Trang Color / Fairlight / Deliver | Shift-6 / 7 / 8 | Shift-6 / 7 / 8 | 363 |
| Project Settings | Shift-9 | Shift-9 | 371 |
| Preferences | Command-, | Ctrl-, | 430 |
| Keyboard Customization | Option-Command-K | Alt-Ctrl-K | 433 |
| Bypass toàn bộ grade | Shift-D | Shift-D | 227, 436 |
| Bật/tắt grade clip hiện tại | Option-D | Alt-D | 237, 252, 265 |
| Bật/tắt node đang chọn | Command-D | Ctrl-D | 232, 277 |
| Thêm Serial node | Option-S | Alt-S | 232 |
| Thêm Outside node | Option-O | Alt-O | 278 |
| Highlight mask | Shift-H | Shift-H | 302 |
| Ẩn/hiện overlay trên viewer | Shift-` | Shift-` | 310, 314 |
| Thu/phóng viewer | Command -/+ | Ctrl -/+ | 240, 281 |
| Vừa khung viewer | Z | Z | 240, 304 |
| Viewer toàn màn hình | Command-F | Ctrl-F | 287 |
| Enhance Viewer | Option-F | Alt-F | 339 |
| Clip trước / sau (trang Color) | Mũi tên lên / xuống | Mũi tên lên / xuống | 341 |
| Lùi / tới một khung | Mũi tên trái / phải | Mũi tên trái / phải | 241 |
| Copy / paste grade | Command-C / V | Ctrl-C / V | 328 |
| Chép grade bằng chuột | Chuột giữa lên clip nguồn | Chuột giữa lên clip nguồn | 329, 359 |
| Thoát eyedropper | Esc | Esc | 238 |
| Bật/tắt audio scrubbing | Shift-S | Shift-S | 366, 380 |
| Bật/tắt clip trên timeline | D | D | 389, 435 |
| Tạo bin mới | Shift-Command-N | Shift-Ctrl-N | 414 |
| Tạo subclip | Option-B | Alt-B | 416 |
| Gán keyword 1–9 / xoá hết | Option-Shift-1…9 / 0 | Alt-Shift-1…9 / 0 | 400 |
| Chọn hết clip trong bin | Command-A | Ctrl-A | 409 |

## Từ khoá tra nhanh

| Thuật ngữ | Trang PDF |
|---|---|
| Append Node Graph | 333–334 |
| Audio Configuration, Clip Attributes | 379–389 |
| Auto Balance | 236–237 |
| Auto Sync Audio | 383–385 |
| Backup timeline / project | 428 |
| Bản miễn phí, giới hạn UHD 60 fps | 370 |
| Bản Studio, watermark | 253, 321 |
| Blackmagic Cloud, remote monitoring | 357 |
| Black point / white point picker | 240–241 |
| Bypass | 220, 227 |
| Chroma Warper | 296–299 |
| Color Boost | 341, 350 |
| Color Management (RCM) | 243–249, 372 |
| Color Slice | 314–317 |
| Color Warper | 292–295 |
| Contrast, Pivot | 232 |
| Custom curves, chữ S | 256–265 |
| Frame rate dự án, khoá sau khi có timeline | 369–371, 376 |
| Gallery, Grab Still | 250, 331–333 |
| Generate LUT | 350–351 |
| Highlight | 279, 302, 319 |
| HDR wheels | 265–269 |
| HSL curves, Hue vs Sat, Hue vs Hue | 287–291 |
| Image Wipe, split screen | 251, 339, 355–356 |
| Input Color Space | 247–248, 347 |
| Keyword, Keyword Manager | 395–400 |
| Lift, Gamma, Gain, Offset | 218–229 |
| Live Save | 427 |
| LUT, LUT Locations | 346–354 |
| Magic Mask, Neural Engine | 253 |
| Matte Finesse, Clean Black, Clean White | 303, 311, 337 |
| Media Location | 362 |
| Metadata .csv | 400–403 |
| Mid/Detail | 313, 319 |
| Node, Node Label | 229–235 |
| Outside node | 278–279 |
| Parade, scopes | 220–229 |
| Power Window | 274–287 |
| Project preset | 373–374 |
| Qualifier 3D | 300–304 |
| Resolution independence | 370 |
| Resolve FX, Light Rays | 321–325 |
| Resync Media Files | 378 |
| Scratch disk, Media Storage | 422 |
| Shot Match | 251–252 |
| Smart bin | 395–409 |
| Subclip | 413–420 |
| Timeline Settings riêng | 242–243 |
| Tracker | 309–314 |
| Ungraded Clips, Flags | 325–330 |
| Variables đổi tên clip | 409–413 |
| White Balance picker | 238 |
| Âm thanh hậu kỳ, thuật ngữ | 442–448 |
