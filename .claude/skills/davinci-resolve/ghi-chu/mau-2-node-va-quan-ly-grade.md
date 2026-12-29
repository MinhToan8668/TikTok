# Màu 2: Node, quản lý grade, làm việc theo nhóm

Nguồn: The Colorist Guide to DaVinci Resolve 20, bài 5–7 (tr. PDF 207–368). Ghi chú viết lại bằng lời riêng; số trang là số trang PDF.
Mọi thao tác ở **Color page** trừ khi ghi khác. Chỗ sách ghi cần Studio có đánh dấu **[Studio]**.

Tra nhanh theo việc:

| Muốn làm | Xem mục |
|---|---|
| Tách da khỏi look lạnh mà da vẫn tự nhiên | Parallel Mixer |
| Tô riêng một món đồ, phần còn lại nhạt đi | Layer Mixer + 3D Qualifier |
| Lưu 3–4 phương án màu cho khách chọn | Versions |
| Chép look sang clip khác mà không mất phần cân màu | Append Node Graph, chép node lẻ |
| Sửa một chỗ, cả loạt clip đổi theo | Ripple Node Changes, Shared Node, Groups |
| Chép màu sang bản dựng khác (teaser, bản 30 giây) | ColorTrace, Timelines album |
| Chỉ có file đã render, cần cắt lại từng cảnh | Scene Cut Detection |
| Tự khoanh người, mặt, xe | AI Magic Mask 2 |
| Dùng, tạo, xuất LUT | Lookup Tables |
| Đóng timecode, chữ chìm lên bản duyệt | Data Burn-In |

---

## Bài 5: Làm chủ cây node

### Node hoạt động thế nào
- Khác hệ layer (xếp chồng hình lên nhau): node xử lý **một luồng RGB duy nhất**, qua mỗi node lại biến đổi thêm.
- Đọc từ trái sang phải: nút xanh lá ngoài cùng bên trái (source input) → các corrector node → node tree output bên phải. Dây RGB đứt ở đâu thì grade không ra được hình.
- Node sau dùng lại được dữ liệu của node trước (nhất là key từ qualifier, Power Window), nên đỡ tốn máy.
- Node nằm sau node đang chọn gọi là **downstream**, nằm trước gọi là **upstream**.

| Ký hiệu trên node | Là gì | Số lượng ở corrector node |
|---|---|---|
| Tam giác xanh lá (trái) / ô vuông xanh lá (phải) | RGB input / output: dữ liệu điểm ảnh | Chỉ nhận **1** RGB input; output nối ra bao nhiêu node cũng được |
| Tam giác xanh dương / ô vuông xanh dương | Key input / output: dữ liệu vùng chọn (matte) | Dùng để chuyển vùng chọn sang node khác |

- Output (RGB hay key) nối được vào input của node downstream, và cả node khác trong cùng một chồng parallel/layer. (tr. PDF 208–209, 249–250)

### Thứ tự node quyết định kết quả
- Mỗi node nhận hình **đã bị node trước sửa**. Ví dụ: node 1 chuyển đen trắng, node 2 ám nâu → ra hình ám nâu. Đảo lại thì ra đen trắng, dù node ám nâu vẫn chạy ngầm và vẫn làm đổi độ sáng của ảnh đen trắng phía sau.
- Đảo node: chọn node, bấm `E` để rút ra khỏi cây, kéo thả lên dây nối khác khi dây đổi vàng và hiện dấu +. Nhanh hơn: giữ `Command`/`Ctrl` rồi kéo node này đè lên node kia để hoán vị.
- Vị trí node đặt cao thấp trong khung Node Editor không ảnh hưởng hình; chỉ dây nối mới ảnh hưởng.
- Tắt/bật node đang chọn bằng `Command-D` / `Ctrl-D` để xem nó đang làm gì. (tr. PDF 209–211, 215, 231)

### Đen trắng bằng RGB Mixer
- Palette RGB Mixer > tick **Monochrome** ở cuối palette. Hình thành đen trắng nhưng vẫn chỉnh được tỉ lệ từng kênh.
- Tăng thanh R của Red Output thường làm da mặt sáng lên, một số quần áo tối đi, tạo tương phản đẹp. Dùng để cân da, trời, cây trong ảnh đen trắng thay vì chỉ kéo Saturation về 0. (tr. PDF 210)

### Thứ tự xử lý bên trong một node
Trong cùng một node, Resolve luôn chạy theo thứ tự cố định, **không theo thứ tự bạn bấm**:

1. Motion Blur → Noise Reduction → Resolve FX/Open FX → Advanced Auto Color *hoặc* Advanced Shot Match
2. Chart Color Match → Stereo Color Match → Shot Match (Legacy) → Shadow and Highlight Recovery → Midtone Detail
3. Color Boost → Temperature/Tint → HDR Palette → Lift/Gamma/Gain → Contrast/Pivot
4. Custom Curves → Log Controls → Hue/Saturation → 1D hoặc 3D LUT → HSL Curves
5. Color Warper → Channel Mix (RGB Mixer) → Soft Clip → Defocus → Node Sizing

- Hệ quả hay gặp: trong cùng node, LUT chạy **sau** wheels/contrast/custom curves nhưng **trước** HSL Curves và Color Warper.
- Sách khuyên tách mỗi công đoạn ra một node: cây dễ đọc, dễ sửa, chép được riêng từng phần. (tr. PDF 212)

### Hue curves đọc màu đầu vào của node, không đọc màu đang thấy
- Đổi vàng thành xanh bằng Hue Vs Hue, rồi trong cùng node bấm vào chỗ đó để chỉnh Hue Vs Lum: điểm vẫn rơi vào **vàng**, vì node vẫn xử lý tín hiệu gốc đi vào.
- Muốn công cụ coi màu đó là xanh thì phải làm ở **node mới**.
- Cách tự thử: Edit page > Effects Library > Toolbox > Generators > EBU Color Bar, thả xuống timeline, chuột phải > **New Compound Clip** (generator phải thành compound clip mới chỉnh được ở Color page).
- Qualifier cũng vậy: vùng chọn tốt hay xấu tuỳ hình đi vào node.
- Khi bật trong Project Settings, qualifier trở thành "color space aware": trong dự án có quản lý màu, footage log được hiểu gần như Rec.709, không cần xử lý trước khi key. (tr. PDF 213–216)

### Đọc histogram trong Curves
- Mặc định histogram nền của Curves hiện tín hiệu **đi vào** node. Dùng nó để biết nên bấm điểm nào trên đường cong.
- Muốn xem tín hiệu **đi ra**: menu tuỳ chọn của Curves > **Histograms > Output**. Tiện khi match clip, nhưng nặng máy, và không còn cho thấy tín hiệu gốc sau khi bạn bắt đầu chỉnh. (tr. PDF 217–218)

### Grade "phá hình": bóp rồi kéo lại không giống ban đầu
- Ví dụ sách: node 1 kéo Lift xuống -0.20 làm bết vùng tối; node 2 cứu bằng điểm đen của Curves → vùng tối phẳng, da loang lổ, quá bão hoà.
- Lý do: mỗi palette phân bố tông khác nhau, nên lấy công cụ B sửa hậu quả của công cụ A không khớp. Cứu đúng nhất là dùng **cùng công cụ** (Lift kéo ngược lại); con số ở hai node sẽ không bằng nhau.
- Dữ liệu RGB không thật sự mất trong pipeline, nhưng chất lượng chỉnh ở node sau bị ảnh hưởng.
- Tuỳ chọn **Use color space aware grading tools** (mặc định bật khi dùng color management) khiến Curves và Color Wheels hiểu độ sáng khác nhau. Tắt đi thì điểm đen Curves lại hoạt động như Lift. Sách khuyên **để bật** vì key tốt hơn và hợp với footage dải động cao.
- Quy tắc: **cân màu → match → secondary → rồi mới contrast mạnh và look**. Bóp mạnh ở node cuối thì chấp nhận được vì không còn node nào cần dữ liệu phía sau. (tr. PDF 217–219)

### Khi nào nên phá quy tắc
- Không phải cảnh nào cũng cần kéo waveform đầy từ đáy lên đỉnh, hay cân trắng. Cảnh hang tối, quán bar ánh đỏ mà "chuẩn hoá" sẽ mất không khí, da bạc, nền phẳng.
- Cảnh có ánh sáng sáng tạo: ưu tiên màu, bão hoà, tách chủ thể khỏi nền. (tr. PDF 220)

### Tách màu da với nền (color separation)
- Mục tiêu: vết trên vectorscope rơi vào hai góc khác nhau, thường đối nhau (ví dụ nền xanh, da cam). Làm được từ bối cảnh, ánh sáng, hoặc grade.
- Cách tuần tự: Balance → **Skin** → Blue look. Đặt node Skin **trước** node look để qualifier lấy mẫu trên hình đã cân màu, sạch, chưa bị ám. Key da sau look xanh thì vùng chọn rất xấu.
- Hạn chế: look nằm cuối nên da vẫn luôn bị phủ xanh, dù chỉnh node Skin thế nào. Muốn khỏi, dùng parallel mixer.
- Giá trị tham khảo trong bài: Saturation look 30; Sat của node da 60, Offset nghiêng nhẹ về cam. (tr. PDF 220–224)

### Parallel Mixer
- Hai nhánh cùng lấy hình từ một điểm trong cây, rồi mixer **trộn đều** hai kết quả. Kết quả gần giống cây tuần tự nhưng mỗi nhánh đều có đầu vào tốt.
- Tạo: chuột phải node > **Add Node > Add Parallel**, hoặc `Option-P` / `Alt-P`. Resolve sinh thêm một corrector node và node mixer.
- Cấu trúc hay dùng: Balance → (Look // Skin) → Parallel Mixer → output. Chuyển node Skin có sẵn sang nhánh mới bằng `Command-C/V` / `Ctrl-C/V`, rồi xoá node cũ.
- Da sau đó thường đậm hơn trước vì không còn phải chống lại look: giảm lại chút (bài giảm Sat từ 60 xuống 55).
- Hợp với: da, đẩy màu nhẹ theo vùng sáng tối (bóng ấm, highlight tím), chỉnh tự nhiên. (tr. PDF 224–226)

### Layer Mixer
- Trộn theo kiểu **chồng lớp**, mặc định các node đục 100% cho đến khi có window, qualifier... tạo trong suốt.
- **Ngược trực giác**: input trên cùng của mixer là lớp **dưới cùng**; input càng thấp thì lớp càng nằm trên.
- Tạo: `Option-L` / `Alt-L`, hoặc chuột phải > **Add Node > Add Layer**.
- Đổi thứ tự lớp: kéo dây RGB sang input khác của mixer. Dời node lên xuống trong khung không có tác dụng.
- Đổi qua lại: chuột phải mixer > **Morph into Layer Mixer Node** / **Morph into Parallel Node**.
- Đổi parallel sang layer thì vùng da thành miếng dán cứng. Chữa bằng palette **Key > Key Output Gain** (ví dụ 0.300) để giảm độ đục của node đó. Kết quả không y hệt parallel: contrast thấp hơn, bóng trên mặt sáng hơn.
- Mẹo: để một node trống ở đầu cây, trước chồng layer, để sau dễ chèn thêm node phía trước.

| | Parallel Mixer | Layer Mixer |
|---|---|---|
| Cách trộn | Hoà đều các nhánh | Xếp chồng: node ở input thấp hơn đè lên node ở input cao hơn |
| Hợp với | Chỉnh hoà quyện, tự nhiên | Xử lý từng vùng riêng biệt, composite |
| Composite Mode | Sách không nêu | Có |
| Phím tắt | `Option-P` / `Alt-P` | `Option-L` / `Alt-L` |

(tr. PDF 226–231, 233)

### Composite Mode (chế độ hoà trộn)
- Chuột phải Layer Mixer > **Composite Mode**. Giữ `Option` / `Alt` khi rê chuột qua danh sách để xem thử trực tiếp. Về mặc định: Normal.
- Corrector node thường cũng có composite mode trong menu chuột phải: khi đó hình ra của node trộn với hình vào của chính nó.
- Dùng để nhấn vùng, giả ánh sáng/bóng đổ, ghép đồ hoạ. Ví dụ look bleach bypass của sách dùng layer mixer + Overlay (xem Versions). (tr. PDF 230–231, 256)

### Làm nổi một món màu, dìm phần còn lại
Cấu trúc: node trống → **BG** (chỉnh cả phòng) → layer mixer có thêm node **vật nhấn** đã key.

1. Kéo Saturation của BG về 0 tạm thời cho dễ nhìn vùng key.
2. `Option-L` / `Alt-L` thêm node vật nhấn, key màu bằng 3D Qualifier.
3. Quay lại BG đặt lại màu nền (bài: Sat 35, Temp -100 cho nền lạnh); tăng Sat vật nhấn (55), hạ Gamma nhẹ (-0.02) cho màu đặc hơn.
4. Loại vật cùng màu mà không muốn: vẽ window quanh nó trong node vật nhấn, bấm **Invert** ở palette Window.
5. Muốn giảm riêng các vật đỏ ở nền: thêm layer mới, **nối key output (ô vuông xanh dương) của node vật nhấn vào key input của node mới** để dùng lại matte, rồi giới hạn bằng gradient window; hạ Sat (35) và Gamma (-0.03). (tr. PDF 232–233, 238–241)

### So với bản tham khảo của khách
- Menu tuỳ chọn viewer > **Reference Wipe mode > Offline**, rồi bấm icon **Image Wipe** góc trên trái viewer. Khi đó wipe so với clip tham chiếu gắn với timeline, không phải still trong gallery. (tr. PDF 232–233)

### 3D Qualifier
- Mở palette Qualifier, đổi HSL thành **3D** ở góc trên phải. Phân bố màu dạng toả tròn nên hợp với vùng màu phức tạp; vốn làm cho phông xanh, có thanh **Despill** khử ám xanh trên người.
- Cách làm: quét một nét qua vùng cần, **lấy cả chỗ sáng lẫn chỗ tối** → bật Highlight, chuyển B/W để xem matte → **Picker Add / Picker Subtract** quét thêm/bớt → tinh chỉnh → **Matte Finesse** lấp chỗ hở. Mỗi nét lưu một ô màu trong danh sách stroke.
- Nhớ tua cả clip, thêm nét ở khung đầu và khung cuối. Khung hình đang chuyển động thì viền hơi xấu vẫn được, khung đứng yên phải sạch.
- Xong thì tắt Highlight, bỏ tick **Show Paths**.

| Tham số | Lựa chọn |
|---|---|
| Color Space | YUV (mặc định, thường tốt nhất), HSL, HSP, LAB. LAB giúp tách đỏ nhạt của gỗ với đỏ tươi của áo trong bài |
| Mode dung sai | **Soft**: rộng, mềm · **Flat** (mặc định): chọn trọn hue, cho lệch nhẹ · **Tight**: chỉ đúng màu đã bấm · **Luma**: chặt như Tight nhưng bỏ qua màu, hợp với chọn vùng trắng/cháy sáng |
| Chroma / Luma Adjustments | Dung sai màu, độ mềm, dời mẫu (X, Y, Angle), Low/High/Low Soft/High Soft theo độ sáng |
| Adaptive Chroma Softness | Giữ vùng chọn đều dù độ bão hoà thay đổi |

(tr. PDF 233–237)

### Keyframe window bằng tay khi không track được
- Dùng khi có vật che phía trước hoặc vật ra khỏi khung.
- Palette Tracker > đổi sang chế độ **Frame** > bấm hình thoi ở giữa cụm điều khiển keyframe để đặt keyframe → tới khung khác, dời/xoay window (có thể đặt ra ngoài khung hình) → tua kiểm tra.
- Mẹo: đặt keyframe đầu tiên tại khung thấy vật rõ nhất, rồi đi ngược lại. (tr. PDF 239–241)

### Compound Node: gom cây cho gọn
- Quét chọn các node > chuột phải > **Create Compound Node**. Tắt/bật cả cụm bằng một lần bấm.
- Vào trong: nhấp đúp hoặc chuột phải > **Show Compound Node**. Ra ngoài: nhấp đúp tên ở thanh đường dẫn cuối Node Editor. Tách lại: **Decompose Compound Node**.
- Cây quá rối: menu (…) của Node Editor > bỏ **Show Thumbnails**, node thu lại còn nhãn, số và icon palette. (tr. PDF 241–242)

### Dùng matte ngoài (ảnh đen trắng)
- Bất kỳ ảnh/video đen trắng hay thang xám nào cũng làm matte được. Hay nhận từ đội VFX.
- Nhập vào media pool. Nếu matte làm trong môi trường sRGB: chuột phải > **Input Color Space > sRGB > sRGB**.
- Ở Color page, mở Media Pool và **kéo ảnh thẳng vào Node Editor** → thành node External Matte (không có input). Các đầu ra từ trên xuống: 1 ô xanh dương = luminance/alpha, 3 ô xanh dương = kênh R, G, B, ô xanh lá cuối = RGB.
- Nối ô xanh dương trên cùng vào key input của node cần giới hạn, rồi chỉnh node đó. (tr. PDF 242–244)

### Matte động (chuỗi ảnh) và chỉnh lệch thời gian
- Chuỗi ảnh đánh số: ở Media Storage (Media page) > menu (…) > **Frame Display Mode > Sequence** để nhập thành một clip. Nếu là các ảnh rời chỉ trùng kiểu đặt tên thì không dùng chế độ này.
- Matte lệch với hình: chọn node matte > palette **Key** (tự chuyển sang External Matte) > bỏ tick **Loop**, chỉnh **Offset**. Lý do thường gặp: matte khớp theo khung đầu của **file gốc**, còn clip trên timeline đã cắt bớt đầu. Bài: clip có handle 12 khung → Offset **-12**. (tr. PDF 244–247)

### Object Removal: xoá người/vật khỏi cảnh **[Studio]**
- Effects > Resolve FX Revival > **Object Removal**, kéo lên node. Nguồn vùng xoá là Power Window đã track, hoặc matte ngoài nối vào key input.
- Thứ tự: **Show Mask Overlay** để kiểm vùng → tắt overlay → **Scene Analysis** (vùng tạm thành xám) → cảnh máy đứng yên thì tick **Assume No Motion** (nhẹ hơn, sạch hơn) → **Build Clean Plate** → tua kiểm tra. Còn vết lỗi thì tăng **Search Range**. (tr. PDF 244–247)

---

## Bài 6: Quản lý grade giữa các clip và timeline

### Chọn cách chép màu nào

| Cách | Phạm vi | Dùng khi |
|---|---|---|
| Apply Grade / nhấp chuột giữa vào still | Ghi đè toàn bộ cây node | Clip chưa chỉnh gì, hoặc muốn thay hẳn |
| Append Node Graph | Nối thêm cả cây vào sau grade hiện có | Clip đã match, cần thêm look |
| Display Node Graph rồi kéo node | Một node | Chỉ cần look, bỏ balance/contrast của clip gốc |
| Ripple Node Changes to Selected Clips | Node **cùng số** ở các clip đang chọn | Các clip dùng chung template |
| Shared Node | Một node liên kết khắp dự án | Look dùng chung còn sửa nhiều lần |
| Apply Active Layer | Một layer của node stack | Dùng node stack |
| Group pre/post-clip | Cả nhóm clip | Dự án chia theo cảnh (bài 7) |
| Remote version | Mọi clip cùng nguồn, trong mọi timeline của dự án | Chấm màu ở timeline tổng trước khi dựng |
| PowerGrade album / Memories | Mọi dự án cùng project library / phím tắt trong dự án | Look quen, template |
| Export DPX + DRX | Máy khác | Gửi grade cho người khác |
| ColorTrace | Cả timeline sang timeline khác | Bản dựng đổi, làm trailer/teaser |
| Timelines album | Từng clip giữa các timeline | Chép lẻ rất nhanh |

(tr. PDF 251, 260–284; phần group tr. PDF 302–303)

### Versions: nhiều phương án màu trên một clip
- Mỗi clip bắt đầu ở Local Version 1. Tạo mới: chuột phải clip > **Local Versions > Create New Version**, hoặc `Command-Y` / `Ctrl-Y`. Đổi tên: Local Versions > (version) > **Rename**.
- Version mới **giữ nguyên grade cũ**. Muốn bắt đầu trắng thì reset: **Color > Reset > All Grades and Nodes** hoặc `Command-Home` / `Ctrl-Home`.
- Chuyển version: `Command-B` hoặc `Command-N` / `Ctrl-B` hoặc `Ctrl-N`.
- So sánh cạnh nhau: nút **Split Screen** góc trên trái viewer > chọn **Version**. Phóng to: Workspace > Viewer Mode > **Cinema Viewer** (`Command-F` / `Ctrl-F`), thoát bằng `Esc`. Nhấp đúp vào ô để chọn version đó.
- Bỏ viền trắng quanh version đang chọn: menu viewer > **Split Screen > Show Outline**.
- Nhấp đúp nhiều lần dưới thumbnail clip để đổi thông tin hiển thị (codec, tên clip, tên version; Version 1 để trống).
- Mẹo: khung đầu đang dính dissolve với clip trước thì bấm nút **Unmix** góc dưới trái viewer để tắt chuyển cảnh/hiệu ứng. (tr. PDF 252, 255–256, 259–260)

### Local và Remote
- **Local**: grade gắn với từng clip. **Remote**: grade gắn với file nguồn, mọi clip cắt từ file đó đều đổi theo, ở mọi timeline trong dự án (với điều kiện các clip đó cũng đặt remote).
- Cách dùng hay: đưa hết footage lên một timeline tổng, chấm màu sơ bộ bằng remote. Khi dựng hoặc nhập timeline mới, màu tự theo sang. Sau đó **Copy Remote Grades to Local** (menu chuột phải) để chỉnh riêng mà không đụng bản tổng. (tr. PDF 260)

### Công thức vài look trong bài
- **Split tone (phim cũ)**: Curves, tách khoá YRGB. Kênh xanh dương: điểm đen lên (bóng xanh), điểm trắng xuống (highlight vàng). Kênh đỏ: thêm điểm ở lower midtones, kéo nhẹ lên.
- **Bleach bypass**: tương phản cao, bão hoà thấp, mô phỏng bỏ bể tẩy khi tráng phim. Sách dựng bằng layer mixer + Composite Mode **Overlay** + hai node riêng cho màu và contrast.
- **Sitcom**: sáng, màu tươi, ánh ấm từ trên. Hợp nội dung vui, hài, tình cảm nhẹ nhàng.
- Tăng nét, khối: Midtone Detail (25) và Highlights (25) ở Primaries. Highlights/Shadows trong adjustment controls có dải tông riêng, dùng để lấy lại chi tiết.
- **RGB Mixer** với **Auto Normalize** cạnh Red Output: giữ độ sáng không đổi khi trộn kênh. Kéo R của Red Output lên 1.5: đỏ sáng hơn, xanh đặc và ngả cyan. (tr. PDF 253–256, 266–267)

### ColorSlice
- Bảng chỉnh theo các vector màu định sẵn, mô phỏng tính chất phim; các dải hoà vào nhau nên thường mượt hơn Qualifier.
- Nút Highlight cạnh tên vector để xem vùng ảnh hưởng; chưa đúng thì chỉnh **Center**.
- **Density** tăng = màu tối và đặc hơn. **Saturation** dùng mô hình trừ (subtractive), tác động midtone và bóng nhiều hơn highlight nên màu đậm không bị chói.
- **Hue** đổi màu cả vùng, ví dụ nền hồng thành tím; canh Center để không dính vật khác cùng tông. Có Density tổng cho cả ảnh. (tr. PDF 254, 282–283, 357)

### Film Look Creator **[Studio]**
Effects Library > Resolve FX Film Emulation > **Film Look Creator**, kéo lên node. Áp vào là hình đổi tông ngay.

| Phần | Tác dụng |
|---|---|
| Presets | Điểm bắt đầu (bài dùng Default 65mm) |
| Blend (Color / Effects) | Độ mạnh riêng của nhóm màu (Color Settings, Split Tone) và nhóm hiệu ứng (phần còn lại) |
| Core Look, Film Look Blend, Skin Bias | Kiểu nền phim, độ mạnh, chỉnh riêng da |
| Color Settings | Exposure, Highlights, White Balance, Tint... phản ứng giống chỉnh trên máy quay. Hạ White Balance (ví dụ 5500) làm cảnh lạnh nhưng da đổi chậm hơn, khác Temp ở Primaries vốn phủ xanh đều |
| Split Tone | Ám màu sáng/tối kiểu phim; đã làm bằng curves thì bỏ qua |
| Vignette | Tối viền nhẹ |
| Halation / Bloom | Halation: quầng mềm thường đỏ quanh chỗ rất sáng. Bloom: ánh sáng loang làm sáng vùng lân cận |
| Grain | Khổ phim **nhỏ hơn** → hạt **to hơn** (vì phải phóng lớn nhiều hơn) |
| Flicker / Gate Weave / Film Gate | Nhấp nháy, khung hình xê dịch, viền khung phim |

- Tick **3D LUT Compatible** ở đầu bảng để ẩn các tham số không lưu được vào LUT, khi muốn xuất look thành LUT. (tr. PDF 257–258, 357)

### Apply, Append và chép node lẻ
- **Chép look mà clip chưa match thì vẫn lệch như cũ**: chênh lệch giữa các clip vẫn còn nguyên. Match trước, look sau.
- Apply Grade: chuột phải still > **Apply Grade**, hoặc nhấp chuột giữa. Ghi đè hết.
- Append: chuột phải still > **Append Node Graph**, hoặc kéo still vào dây nối. Nhớ **xoá node Balance của clip gốc** đi kèm, vì nó chỉ đúng cho clip gốc.
- Lấy một node: chuột phải still > **Display Node Graph** > kéo node sang dây nối ở Node Editor, thả khi thấy dấu +. Cửa sổ này cũng cho chọn chỉ lấy màu hoặc chỉ sizing (PTZR: pan, tilt, zoom, rotation).
- Track của window: **bị reset** khi apply still, **được giữ** khi append node. (tr. PDF 261–264)

### Shared Node
- Chuột phải node > **Save as Shared Node**. Nhãn hiện hai mũi tên xanh, góc có khoá. Từ đó nằm ở cuối danh sách **Add Node** của mọi clip trong dự án.
- Sửa: chuột phải, bỏ **Lock Node**, chỉnh, mọi clip dùng node đó đổi theo.
- Bẫy: thay đổi ở shared node **không Undo được** vì Undo ở Color page tính theo từng clip. (tr. PDF 265)

### Node template và Ripple
- Dựng sẵn cây node **có nhãn nhưng chưa chỉnh gì** > Grab Still > đặt tên TEMPLATE > áp cho cả loạt clip.
- Thứ tự gợi ý: sáng tối, cân màu, bão hoà → secondary (da, trời, cỏ bằng parallel; các key; các window) → Look → Contrast → Vignette.
- **Ripple**: chỉnh ở một clip, chọn tất cả clip trong loạt, menu **Color > Ripple Node Changes to Selected Clips**. Lệnh dựa vào **số node**, không dựa vào vị trí hay nhãn. Clip không có node mang số đó thì không bị gì.
- Chèn node giữa cây làm các số phía sau nhảy → ripple sai. Khắc phục ở **DaVinci Resolve > Preferences > User > Color**:
  - tick **Preserve node numbers when adding nodes**;
  - **Switching clips: Selects same node**, để đi qua từng clip luôn đứng ở cùng một node khi làm từng lượt.
- Ripple secondary (ví dụ đổi màu áo bằng Color Warper) xong vẫn phải đi từng clip chỉnh lại theo ánh sáng.
- Gán phím cho ripple trong Keyboard Customization. (tr. PDF 265–268)

### Node Stack Layers
- Chia cây node thành nhiều tầng nối tiếp: đầu ra tầng trước là đầu vào tầng sau. Bật ở **Project Settings > General Options > Color > Node Stack Layers**, tối đa **4** tầng, đặt tên được (ví dụ PRIMARY, SECONDARY, LOOK).
- Chuyển tầng ở menu thả góc trên phải Node Editor hoặc các chấm phía trên.
- Áp still: chuột phải > Apply Grade chép **mọi** tầng; nhấp chuột giữa chỉ chép tầng **đang mở**. Chép tầng đang mở từ clip khác: chuột phải clip đó > **Apply Active Layer**.
- Quy trình: lượt primary cả loạt → lượt secondary (da, trời) → làm look ở clip hero → chép riêng tầng LOOK → kiểm tra lại, vì look thường phóng to chỗ lệch giữa các clip. Có người làm look trước rồi mới primary, cũng được.
- Còn dùng để dành tầng riêng cho color management, hay đổi nhanh đầu ra SDR/HDR.
- Hiệu ứng **Halation** rời cho nhiều điều khiển hơn bản trong Film Look Creator. Bài giảm Dye Layer Reflections: Strength 0.200, Saturation 0.500. (tr. PDF 269–272, 286)

### PowerGrade album: look dùng cho mọi dự án
- Still thường chỉ có trong dự án hiện tại. Still trong **PowerGrade album** dùng được ở mọi dự án **cùng project library**.
- Chép vào: giữ `Command` / `Ctrl` và kéo still xuống album PowerGrade 1. Nhấp đúp = append; nhấp chuột giữa = apply.
- Hợp để cất template và look của một series. (tr. PDF 272, 274)

### Memories: gán look vào phím tắt
- Nút **Memories** ở góc trên trái Gallery, kéo still vào ô A, B, C...
- DaVinci Resolve > **Keyboard Customization** > tìm "memory" > Color > Memories > gán phím cho **Load Memory A**. Sách gợi ý `Command-Option-Shift-1` / `Ctrl-Alt-Shift-1` cho A, số 2 cho B...
- **Gallery View** (nút góc trên phải Gallery): cửa sổ lớn, xem được look có sẵn của Resolve và still từ dự án, project library khác. (tr. PDF 272–274, 286)

### Xuất, nhập still sang máy khác
- Chuột phải still > **Export** → 2 file: **DPX** (ảnh) và **DRX** (cây node + màu). Phải gửi **cả hai và để chung thư mục**.
- Nhập: chuột phải Gallery > **Import**, chỉ chọn file DPX, DRX tự theo.
- **Export With Display LUT**: xuất sau khi đã qua LUT màn hình (nếu có đặt ở Color Management).
- **Grab All Stills** (chuột phải viewer): mỗi clip một still, từ khung đầu hoặc khung giữa. Tiện lưu mốc tiến độ theo ngày hoặc theo lượt.
- **One Still Per Scene** (chuột phải Gallery): mỗi clip chỉ giữ một still, đỡ rối. (tr. PDF 275–277)

### ColorTrace: chép màu cả timeline
- Dùng khi bản dựng bị sửa sau khi đã chỉnh màu, hoặc nhiều bản (phim, trailer, teaser) chung footage. Key và track được **giữ nguyên**.
- Chuẩn bị: nhập timeline mới bằng File > Import > Timeline. Nếu media đã có sẵn trong dự án, bỏ tick **Automatically import source clips into media pool**, rồi chỉ định bin chứa media.
- Làm:
  1. Mở timeline đích ở Edit page (phải là timeline đang mở thì menu mới hiện ColorTrace).
  2. Media pool, chuột phải timeline đích > **Timelines > ColorTrace > ColorTrace from Timeline**.
  3. Chọn dự án và timeline nguồn đã có màu > **Continue**.
  4. Tab **Automatic**: xem viền màu, clip xanh dương thì nhấp đúp vào clip nguồn đúng để duyệt (viền thành magenta) > **Copy Grade**.
  5. Tab **Manual**: clip đỏ thì tự chọn clip nguồn gần giống > **Paste** > **Done**.

| Viền ở Target Timeline | Nghĩa |
|---|---|
| Xanh lá | Khớp chính xác |
| Xanh dương | Có nhiều clip nguồn khả dĩ, cần chọn |
| Đỏ | Không tìm thấy |
| Magenta | Bạn đã duyệt |

- Automatic so theo tên nguồn, timecode, metadata; đổi vị trí hay cắt lại không sao.
- File đổi tên (VFX trả về `car_vfx.mov`): điền `*_vfx` vào **Effects and Definitions** để bỏ qua hậu tố.
- **Hide Matching Clips** ẩn clip đã khớp. **Set As New Shot** đánh dấu clip mới hoàn toàn, để không có màu. Thumbnail trống: mở timeline đó ở Color page lướt qua một lượt.
- Xong vẫn nên rà tay lại. (tr. PDF 277–282)

### Timelines album: chép lẻ giữa hai timeline
- Gallery > danh sách album > **Timelines** > chọn timeline ở menu thả phía trên. Album hiện trạng thái màu hiện tại của **mọi clip** (kể cả chưa chỉnh) mà không cần grab still. Chọn clip đích, nhấp chuột giữa vào clip trong album. (tr. PDF 282–284)

---

## Bài 7: Làm việc theo nhóm (Groups)

### Scene Cut Detection: cắt lại file đã render
Dùng khi chỉ có một file video liền (bản master cũ, khách gửi file render). Không cắt ra thì cả file là một clip, chỉnh đâu ăn cả bài đó.

1. Media page > Media Storage, chuột phải file > **Scene Cut Detection** > **Auto Scene Detect**.
2. Ba khung xem: khung trước, khung hiện tại, khung sau. Vết cắt đúng: khung trước khác hẳn, khung hiện tại và khung sau giống nhau.
3. Vạch xanh càng cao thì Resolve càng chắc. Vạch xám nằm dưới **đường magenta** (confidence line) thì không tính. Video nhiều jump cut, whip pan: kéo đường này xuống để lấy thêm.
4. Duyệt: mũi tên lên/xuống trong Cut List, hoặc `P` / `N`. Mũi tên trái/phải đi từng khung.
5. Sửa: **Delete** xoá vết sai (hay do loé đèn, flare); **Add** thêm vết thiếu. Dissolve hay sinh cả chùm vết giả: đặt `I` và `O` hai đầu rồi bấm **Prune** xoá cả chùm.
6. **Add Cuts to Media Pool** → các subclip.
- Lưu dở: Options > **Save SceneCut** (file .sc), mở lại bằng Load SceneCut.
- Hộp hỏi đổi frame rate dự án: bấm **Change** cho khớp footage, trừ khi dự án đã định sẵn fps giao hàng; khi đó để nguyên, media tự retime.
- **[Studio]** Clip đã nằm trên timeline: Edit page, chọn clip hoặc đặt In/Out > **Timeline > Detect Scene Cuts**. Chỉnh vết bằng trim, xoá bằng Delete/Backspace.
- Khi xin file render từ người khác: codec tốt nhất có thể, **không** chữ, hiệu ứng, chuyển cảnh dính cứng; nên có handles. (tr. PDF 290–295, 297)

### Từ subclip ra timeline, và lỗi không gắn được transition
- Media pool > List View > bấm cột **Start TC** để xếp đúng thứ tự > Edit page, `Command-A` / `Ctrl-A` > chuột phải > **Create New Timeline Using Selected Clips**.
- Subclip **không có handle** nên không gắn được dissolve (điểm cắt hiện vạch đỏ). Cách chữa bằng **Pre-conformed EDL**:
  1. Trong Scene Cut Detection: Options > **Save EDL** > OK.
  2. Xoá timeline và subclip cũ, kéo **file video gốc** vào media pool.
  3. Chọn bin timeline > **File > Import > Pre-conformed EDL** > OK > chỉ bin chứa media.
  4. Điểm cắt giờ hiện xanh lá, gắn transition được, và clip nhận riêng metadata, cờ, input color space.
- Cảnh cuối mờ sang trắng: dùng **Dip to Color Dissolve**, Inspector đổi Color sang trắng, Alignment = Right. Nhờ vậy màu grade tan dần vào trắng thay vì nhảy đột ngột.
- EDL ít metadata hơn XML nhiều, chỉ hợp khi cần mỗi điểm cắt của một file liền. (tr. PDF 295–299)

### Smart cache
- **Playback > Render Cache > Smart**: Resolve tự quyết clip/node nào nặng để render sẵn, giúp phát mượt. Bật trước khi dùng các công cụ nặng (chi tiết ở bài 8). (tr. PDF 299)

### Tạo và quản lý nhóm
- Chọn tiêu chí: máy quay, địa điểm, cảnh, tông màu. Nên tách nhóm theo **nguồn sáng** (trong nhà, ngoài trời).
- Chọn clip > chuột phải > **Add into a New Group** (hoặc Add into Current Group). Đổi tên: **Groups > (tên) > Rename**. Bỏ ra: **Remove from Group**.
- Clip cùng nhóm hiện biểu tượng mắt xích xanh lá; chỉ hiện với nhóm đang chọn.
- Một clip chỉ thuộc **một** nhóm; thêm vào nhóm mới thì tự rời nhóm cũ.
- Lọc timeline: thanh công cụ > **Clips > Grouped > (tên nhóm)**; bỏ lọc: **All Clips**. Hai clip xa nhau được đưa cạnh nhau, dùng mũi tên lên/xuống để so.
- **Collapse Group Grades**: rút clip khỏi nhóm nhưng gộp node pre/post-clip vào cây riêng của clip, đúng thứ tự. (tr. PDF 299–301, 310, 368)

### Bốn tầng trong Node Editor
Chuyển ở menu thả góc trên phải Node Editor. Tín hiệu đi: Pre-Clip → Clip → Post-Clip → Timeline.

| Tầng | Ảnh hưởng | Nên làm ở đây |
|---|---|---|
| Group Pre-Clip | Cả nhóm | CST đầu vào, gamut/gamma mapping, LUT chuyển đổi, cân bằng color chart. Không kỳ vọng cân màu hoàn hảo ở đây |
| Clip | Một clip | Cân màu, match, secondary |
| Group Post-Clip | Cả nhóm | Look theo cảnh, giả phim, CST đầu ra |
| Timeline | Mọi clip | Hạt phim, vignette (video ngắn), analog, đổi color space đầu ra. Không nên correction hay look ở đây |

- Đây là thứ tự **tín hiệu**, không phải thứ tự bắt buộc khi làm; nhảy qua lại thoải mái.
- Dấu hiệu nhận biết: node tầng nhóm viền vàng, node tầng Timeline viền xanh dương.
- Tắt cả cây của **riêng tầng đang mở**: `Option-D` / `Alt-D`.
- Sửa một chỗ đổi cả cảnh, không phải chép still đi khắp nơi. (tr. PDF 302–303, 308, 343, 360)

### Quản lý màu bằng node: Color Space Transform (CST)
Thay cho quản lý màu cấp dự án: gắn hiệu ứng **Color Space Transform** lên node. Lợi thế: tự chọn điểm chuyển màu trong chuỗi, và **thêm được vignette, halation, grain sau khi chuyển**, điều mà project color management không cho vì output là bước cuối cùng.

| Kiểu | Đặt ở đâu | Ghi chú |
|---|---|---|
| 1 CST: camera → output | Gần cuối cây; theo nhóm thì ở Post-Clip hoặc Timeline | Mọi chỉnh sửa đặt trước nó |
| 2 CST: camera → working, working → output | Đầu và cuối; theo nhóm thì Pre-Clip và Post-Clip | Phần lớn chỉnh sửa ở giữa. Sách chọn cách này |

Cách làm 2 CST:
1. Node **INPUT CST**: Input Color Space + Input Gamma đúng theo máy quay (bài: Blackmagic Design 4K Film Gen 1 / Blackmagic Design 4K Film); Output Color Space = **DaVinci Wide Gamut**, Output Gamma = **DaVinci Intermediate**.
2. Chép node đó thành **OUTPUT CST**, bấm **Swap** để đảo vào/ra, đặt Output Color Space và Output Gamma = **Rec.709**.
3. Project Settings > Color Management: Color science **DaVinci YRGB**, Timeline color space **DaVinci WG/Intermediate** (ảnh hưởng cách công cụ và hiệu ứng tính toán), Output color space **Rec.709 (Scene)**, khớp chuẩn giao file vì nó là metadata ghi vào file xuất. Trong chế độ này đổi Output color space không làm viewer thay đổi.

- Gamma Rec.709 trong CST tương đương Rec.709 (Scene) ở Project Settings, nhìn như Gamma 2.4, nhưng OOTF được **nướng vào hình** thay vì ghi metadata, để lên web giống trong viewer.
- **DaVinci Wide Gamut/Intermediate**: không gian làm việc nội bộ rộng hơn BT.2020, ARRI Wide Gamut, ACES AP-1; trộn nhiều máy quay vẫn cho phản ứng chỉnh màu nhất quán; dùng cho cả SDR lẫn HDR. (tr. PDF 303–308)

### Áp CST cho nhiều nhóm một lúc
- Dán INPUT CST vào Pre-Clip của nhóm, OUTPUT CST vào Post-Clip. Mỗi loại máy quay phải sửa lại Input cho đúng.
- Grab Still ở từng tầng (thành still PRE và POST) → đứng ở một clip có nhóm, `Command-A` / `Ctrl-A` → mở đúng tầng Pre-Clip rồi apply PRE; chuyển Post-Clip rồi apply POST. Clip không có nhóm bị bỏ qua.
- Clip lẻ: làm still có cả hai CST, lọc **Ungraded Clips**, áp một lượt. Ảnh nhỏ chưa đổi: chuột phải > **Update All Thumbnails**.
- CST cũng để được trong node stack, versions, shared node. (tr. PDF 308–310)

### Cân màu bằng color chart
- Cần quay bảng màu ở đầu **mỗi** cảnh, mỗi lần đổi sáng hoặc đổi chỗ. Chính xác hơn cân trắng thường vì có nhiều ô màu.
- Làm ở Pre-Clip, node sau INPUT CST: viewer onscreen control > **Color Chart**, kéo 4 góc khớp bảng (ô mẫu không dính viền đen hay ngón tay) → palette **Color Match**, chọn đúng loại chart (bài: X-Rite ColorChecker Classic - Legacy) → **Match**.
- Source Gamma: chưa quản lý màu thì đặt theo gamma gốc của footage; đã quản lý màu (project hoặc node) thì đặt theo gamma của tín hiệu tại điểm đó. Với 2 CST ở trên: Source và Target Gamma = DaVinci Intermediate, Target Color Space = DaVinci Wide Gamut. Color Temp mặc định 6500K cho kết quả trung tính.
- Số % dưới các ô màu là mức phải sửa; **dưới 10%** là tốt. (tr. PDF 311–313)

### Match clip trong nhóm (tầng Clip)
- Look chung chỉ đẹp khi các clip trong nhóm đã đồng đều.
- Đừng tin khung đầu: xem hết clip. Kéo ngang trong thumbnail để đổi khung đại diện.
- Quy trình: lọc nhóm → chọn clip lệch → chuột phải clip chuẩn > **Wipe Timeline Clip** → (nếu cỡ cảnh khác nhau) palette Sizing > **Reference Sizing** phóng/dời hình tham chiếu → phóng viewer `Option-F` / `Alt-F` → waveform RGB bật Colorize.
- Thứ tự chỉnh: Gain master theo đỉnh nguồn sáng chung → Lift master theo vùng tối → Gamma master theo khối lower midtones (lấy kênh green làm mốc) → còn ám màu thì sang **color bars** chỉnh từng kênh. Clip chỉ sáng/tối đều: dùng Offset master.
- **Waveform không cần giống hệt nhau**: cỡ cảnh khác thì hình dạng khác. So độ trải tổng thể, độ cao điểm sáng nhất, độ sâu bóng.
- Xong nhớ reset Reference Sizing. (tr. PDF 314–318)

### Chuyển dần giữa hai cảnh lệch màu
- Chọn các clip liên quan > Split Screen > **Selected Clips**. Match clip lệch theo clip hai bên, chép node Match sang clip đứng trước, rồi giảm **Key Output Gain** (bài: 0.600) để màu đổi dần, không giật.
- Xem cả nhóm một lúc: Split Screen > **Current Group**. (tr. PDF 319–320)

### AI Magic Mask 2 **[Studio]**
Bấm vào hình, AI tự khoanh và track người, bộ phận, đồ vật, bề mặt.

Cách làm:
1. Node mới > mở palette **AI Magic Mask 2** (onscreen control phải ở **Qualifier** mới thấy chấm xanh).
2. Bấm vào vùng cần. **Một chấm** = phần nhỏ (tóc, bánh xe). Muốn cả người/cả vật thì bấm thêm chấm ở **đầu kia** (tóc + quần; bánh sau + nắp ca-pô).
3. **Toggle Mask Overlay** xem vùng → **Subtract Click** bỏ phần thừa (chấm đỏ).
4. **Track Forward**; vạch xanh dương là track xong. Muốn chỉnh nền thì **Invert Mask**.
5. Tắt overlay rồi mới chỉnh màu.

| Gặp vấn đề | Dùng |
|---|---|
| Viền cứng, cần chính xác (tóc, mi) | Quality: **Better** (chậm, nặng hơn) |
| Chỉ cần gần đúng, hoặc máy yếu | **Faster**, rồi Matte Finesse: Blur Radius (10), In/Out Ratio (20, nở ra), Post Filter (5, lấy lại chi tiết viền) |
| Mask lấn sang vùng khác | **Smart Refine** giảm (bài: 15) rồi track lại; co nới vùng "kém chắc" mà giữ viền chắc |
| Viền rung (tóc xoăn, áo bay) | Tăng **Smoothing** |
| Thiếu vài khung | **Add Paint Stroke**, tô từng khung; đổi cỡ cọ bằng `Command`/`Ctrl` + kéo; mũi tên trái/phải để đổi khung |
| Bấm sai | Icon thùng rác trong Click List |

- Mask **không phụ thuộc** node trước hay color management: sửa node upstream không cần track lại. Vì vậy hình trông nhạt đi khi bật overlay, là bình thường.
- Chịu được thay đổi ánh sáng, bóng, motion blur. Nhiều người: thêm chấm, hoặc mỗi người một node.
- Tắt chấm trên viewer: onscreen > Off, hoặc `Shift-~`, hoặc mở palette khác.
- Bản cũ dùng nét vẽ: Options > **Legacy Object Mask**.
- Ví dụ mức chỉnh: sáng mặt chỉ cần Gamma +0.02; xe nổi khối với Contrast 1.100, Pivot 0.100, Midtone Detail 50; nền biển sắc với Midtone Detail 100. (tr. PDF 321–334, 335–338)

### Làm mờ nền: Defocus Background
- Effects > Resolve FX Stylize > **Defocus Background**: mờ kiểu ống kính, đẹp hơn blur thường.
- Từ node đã mask chủ thể, `Option-O` / `Alt-O` tạo **Outside node** rồi thả hiệu ứng vào. Hiệu ứng coi trắng = tiền cảnh, đen = nền, nên phải tick **Adjust Mask > Mask Invert**. Bài dùng Blur 0.400.
- Chỉ mờ một phần nền: thêm window Linear, keyframe theo cảnh. (tr. PDF 334–335)

### Tạo look ở Post-Clip theo ảnh tham khảo
- Nhập ảnh: chuột phải Gallery > **Import** (không thấy ảnh thì đổi bộ lọc file từ .dpx sang tất cả). Nhấp đúp still để wipe so sánh.
- Chọn một clip **hero**, đặt node look **trước OUTPUT CST**.
- Trình tự trong bài (tối, xanh, tương phản cao):
  1. Curves: điểm đen dời ngang vào cho bóng gần đen, nâng upper midtones. Kéo **Low Soft** để đáy waveform hở nhẹ, không bết hẳn.
  2. Gamma về cyan-xanh.
  3. **Lum Vs Sat**: hạ điểm ngoài cùng bên phải để vùng sáng chói bớt đậm màu.
  4. Node sau: **Hue Vs Sat** đỏ +50%, **Hue Vs Lum** đỏ -50% → đỏ đậm và đặc.
  5. Node Vignette.
- Ở đây key **sau** look lại lợi: look lạnh làm màu đỏ tách rõ khỏi tường và da. Secondary ở Post-Clip chỉ hợp khi cả cảnh cùng tông hoặc cùng bố cục.
- Làm look thì được phép chỉnh mạnh, không còn phải giữ nguyên tín hiệu.
- Look xong lộ clip lệch: quay về **Clip** mà sửa. Bài: Primaries > **Log Wheels**, nâng Shadow và đẩy về cam để bớt xanh.
- Xuất một khung gửi khách: **File > Export > Current Frame as Still** (PNG...). (tr. PDF 339–346)

### Aperture Diffraction: đèn toả tia
- Resolve FX Light > **Aperture Diffraction**. Iris Shape đổi hình tia; Brightness (0.600), Colorize (0.200), **Global Blend** (0.700) giảm độ mạnh.
- Khi chỉnh nên xem riêng tia: Output > Select Output > **Diffraction Patterns Alone**, xong trả về Final Composite. (tr. PDF 344–345)

### LUT: khái niệm
- File chứa bảng số tính sẵn: màu vào → màu ra. Phần mềm và phần cứng nào cũng đọc được nên phổ biến, nhưng **chỉ đúng khi tín hiệu vào đúng loại LUT chờ đợi**.
- Biết LUT cần gì: xem tên file (ví dụ `DWGtoDWG`, `4.6K Film to Rec709`) hoặc mở bằng trình soạn văn bản.
- **1D** (thường .lut): chủ yếu đổi gamma. **3D** (thường .cube): cả hue, sat, sáng. Cỡ 17³ cho giám sát, hiệu chuẩn màn hình; **33³ hoặc 65³** cho grading.
- **Show LUT** = LUT chứa look của dự án, dùng làm dailies hoặc điểm bắt đầu. (tr. PDF 347–350, 368)

### Cài và áp LUT
1. Project Settings > Color Management > Lookup Tables > **Open LUT Folder**, chép file vào (nên tạo thư mục con).
2. **Update Lists** > Save.
3. **3D lookup table interpolation = Tetrahedral** để chuyển sắc mượt, đỡ sọc màu (banding) khi LUT bit thấp gặp footage bit cao.
4. Áp: panel **LUTs** kéo lên node (rê chuột xem thử nếu bật Live Preview), hoặc chuột phải node > **LUT**. Áp được cả cho clip trong media pool.
- Thêm thư mục LUT riêng: Preferences > System > General > **LUT Locations** > Add.
- LUT kiểu DWG→DWG đặt **trước OUTPUT CST**. (tr. PDF 348–350, 359)

### Tự tạo LUT
- Quyết trước LUT đi từ không gian màu nào tới đâu. INPUT/OUTPUT CST đang bật sẽ **nướng luôn vào LUT**: hợp khi làm LUT giám sát cho đúng một loại máy quay, nhưng LUT chỉ dùng cho footage đó. Muốn dùng rộng hơn thì đổi input của CST (ví dụ Cineon Film Log, ARRI Wide Gamut).
- Chuột phải clip > **Generate LUT > 33 Point Cube**. Đặt tên ghi rõ vào/ra, kiểu `BMDtoRec709`.
- Chỉ **primary** được gộp vào LUT. Qualifier, Power Window, tracker, Magic Mask, keyframe **bị bỏ qua**.
- Dùng LUT đã có CST bên trong thì phải **tắt hai CST** ở clip đích, không là chuyển màu hai lần.
- Look làm bằng Film Look Creator: bật **3D LUT Compatible** trước khi xuất. (tr. PDF 351, 356–358)

### Middle gray: tăng contrast mà chủ thể không đổi sáng
- Middle gray là mức quay phim hay dùng để phơi sáng chủ thể, thường là người. Xoay contrast quanh điểm này thì chủ thể vẫn ổn dù look gắt.
- Mỗi không gian màu một giá trị; **DaVinci Intermediate ≈ 0.336**. Biết số thì nhập thẳng vào **Pivot** ở Primaries rồi kéo Contrast.
- Tìm bằng HDR palette (High Dynamic Range Color Wheels): Global Sat = 0, Contrast = 0 → hình thành xám phẳng → Curves bật Histograms > Output → `Shift` + bấm đặt điểm ngay gai histogram → **Reset All** HDR palette. Đổi chuẩn khác: Options của HDR palette > Gamma (ví dụ ARRI LogC4).
- Cách khác: Fusion, Background RGB 0.18 + CST từ linear rồi đọc số; hoặc ô xám trên color chart.
- Dựng **S-curve**: Options của Curves > **Editable Splines**, dùng tay Bézier; chỉ xoay, **không dời** điểm middle gray. Highlight gắt thì hạ điểm trắng. Cảnh sáng/tối đều thì chỉnh thêm Offset.
- Đặt node Look **trước** node Contrast thì bóng ít bão hoà hơn.
- Look ví dụ: Gain về đỏ, Lift về cyan, tăng Density tổng ở ColorSlice. (tr. PDF 352–357)

### Tầng Timeline và LUT giả phim
- Tầng Timeline có sẵn dù không dùng nhóm. Mặc định **không có node nào** để nhắc bạn đây là tầng ảnh hưởng toàn bài. Thêm node: `Option-S` / `Alt-S`.
- LUT phim có sẵn: panel LUTs > **Film Looks**. Tên cho biết output, loại phim, điểm trắng: `Rec709 Kodak 2383 D65`. **Tất cả chờ đầu vào Cineon Film Log**.
- Vì vậy phải có CST đứng trước: Input Gamma = gamma hiện tại (bài: Rec.709), Output Gamma = **Cineon Film Log**, rồi tới node LUT. Gom cả hai vào compound node để tắt/bật.
- Chuyển gamma qua lại nhiều lần chỉ để minh hoạ. Làm thật nên tính LUT từ đầu: đặt trong vùng working space, hoặc dùng một OUTPUT CST duy nhất ở Timeline và để LUT ngay trước.
- LUT sẽ giữ trong bản cuối thì nên áp **trước** khi làm primary, để chỉnh dưới LUT. Áp sau thì clip đẹp clip không.
- Thêm hạt: Resolve FX Film Emulation > **Film Grain** (preset 8/16/35 mm). Advanced Controls > **Animate on Every Refresh** để hạt chạy khi đang chỉnh. (tr. PDF 359–361)

### Giả băng VHS, TV cũ: Analog Damage **[Studio]**
- Resolve FX Texture > **Analog Damage**, đặt ở tầng Timeline cho cả bài. Có preset TV đen trắng/màu các thời, VHS...
- Bài: preset Old VHS, Detail Loss = 0 cho đỡ nhoè, bỏ **Adjust CRT Framing** để mất viền khung.
- Rất nặng máy: tắt node khi làm việc, bật lại trước khi xuất.
- Phóng viewer mà vẫn thấy bảng hiệu ứng: `Shift-F`. (tr. PDF 362–363)

### Data Burn-In: đóng thông tin lên bản duyệt
- **Workspace > Data Burn-In**. Độc lập với Node Editor; hiện cả ở viewer lẫn file render. **Nhớ tắt trước khi xuất bản đăng** (ngoài sách). Xoá nhanh: icon **Reset All** góc trên phải cửa sổ.
- Chọn **Project** (cả timeline) hoặc **Clip** (từng clip, tiện ghi chú cho âm thanh/VFX).
- Hay dùng: **Record Timecode**, **Source Clip Name**, **Custom Text**, **Logo** (watermark ảnh). Trong Custom Text gõ `%` để chèn metadata (ví dụ Video Codec).
- Chữ chìm chống phát tán: bỏ **Gang Render Text Styles** để chỉnh riêng → Background Opacity 0, Text Size 140, Text Opacity 0.20, dời Position Y ra giữa.
- Timecode đóng sẵn giúp khách góp ý đúng khung, vì trình phát video thường không hiện số khung. Lưu bố cục thành preset trong menu tuỳ chọn. (tr. PDF 364–366)

---

## Phím tắt gặp trong phần này

| Việc | macOS | Windows | Tr. PDF |
|---|---|---|---|
| Rút node khỏi cây | `E` | `E` | 211, 222 |
| Hoán vị hai node | `Command` + kéo node đè lên node | `Ctrl` + kéo | 211 |
| Tắt/bật node | `Command-D` | `Ctrl-D` | 215 |
| Tắt/bật cả cây ở tầng đang mở | `Option-D` | `Alt-D` | 343 |
| Reset toàn bộ grade và node | `Command-Home` | `Ctrl-Home` | 217, 256 |
| Thêm serial node trước | `Shift-S` | `Shift-S` | 243 |
| Thêm serial node (sách dùng ở tầng Timeline) | `Option-S` | `Alt-S` | 360 |
| Thêm Parallel Mixer | `Option-P` | `Alt-P` | 225 |
| Thêm Layer Mixer | `Option-L` | `Alt-L` | 228 |
| Thêm Outside node | `Option-O` | `Alt-O` | 335 |
| Chép / dán node | `Command-C` / `Command-V` | `Ctrl-C` / `Ctrl-V` | 225, 307 |
| Xem thử Composite Mode khi rê chuột | giữ `Option` | giữ `Alt` | 230 |
| Tạo version mới | `Command-Y` | `Ctrl-Y` | 256 |
| Chuyển version | `Command-B` / `Command-N` | `Ctrl-B` / `Ctrl-N` | 260 |
| Cinema Viewer (thoát bằng `Esc`) | `Command-F` | `Ctrl-F` | 259 |
| Enhanced Viewer | `Option-F` | `Alt-F` | 316 |
| Viewer toàn màn hình, còn bảng hiệu ứng | `Shift-F` | `Shift-F` | 362 |
| Áp grade từ still/clip | nhấp chuột giữa | nhấp chuột giữa | 253 |
| Chép still vào PowerGrade | `Command` + kéo | `Ctrl` + kéo | 272 |
| Load Memory A (tự gán) | `Command-Option-Shift-1` | `Ctrl-Alt-Shift-1` | 274 |
| Chọn hết clip | `Command-A` | `Ctrl-A` | 296, 309 |
| Scene Cut: vết trước / sau | `P` / `N` | `P` / `N` | 292 |
| Scene Cut: đặt In / Out | `I` / `O` | `I` / `O` | 293 |
| Đặt điểm trên curve (cách bài dùng để đánh dấu middle gray) | `Shift` + bấm | `Shift` + bấm | 355 |
| Đổi cỡ cọ Magic Mask | `Command` + kéo | `Ctrl` + kéo | 338 |
| Ẩn onscreen control | `Shift-~` | `Shift-~` | 330 |

## Từ khoá tra nhanh

Số sau mũi tên là trang PDF.

- **3**: 3D Qualifier, Despill, LAB/YUV/HSP → 233–237
- **A**: Analog Damage (VHS) [Studio] → 362–363 · Aperture Diffraction → 344–345 · Append Node Graph → 262 · Apply Active Layer → 271 · Auto Normalize (RGB Mixer) → 266–267
- **B**: Bleach bypass → 256
- **C**: Cineon Film Log → 351, 360–361 · Collapse Group Grades → 310 · Color chart, Color Match → 311–313 · Color separation → 222 · Color space aware → 216, 219 · ColorSlice (Density, Center) → 254, 282–283, 357 · ColorTrace → 277–282 · Composite Mode → 230–231 · Compound Node → 241–242 · CST (Color Space Transform) → 303–310, 360
- **D**: Data Burn-In → 364–366 · DaVinci Wide Gamut / Intermediate → 305–307 · Defocus Background → 334–335 · Display Node Graph → 264 · DPX + DRX → 275–276
- **E**: External matte, Key Offset → 242–247
- **F**: Film Grain → 361 · Film Look Creator [Studio] → 257–258
- **G**: Gallery View → 273, 286 · Generate LUT → 357 · Grab All Stills, One Still Per Scene → 277 · Groups (tạo, lọc, bỏ) → 299–301, 368 · Group Pre-Clip / Post-Clip → 302–303
- **H**: Halation (hiệu ứng rời) → 270–271 · Histograms > Output → 218, 354
- **K**: Key Output Gain → 227, 250, 320
- **L**: Layer Mixer → 226–231 · Low Soft → 341 · LUT (1D/3D, cài, interpolation) → 347–350
- **M**: Magic Mask 2 [Studio] → 321–338 · Memories → 272–274 · Middle gray, Pivot → 352–356
- **N**: Node Stack Layers → 269–272
- **O**: Object Removal [Studio] → 245–247 · Offline reference (Reference Wipe) → 232 · Outside node → 335
- **P**: Parallel Mixer → 224–226 · PowerGrade → 272 · Pre-conformed EDL → 297–298 · Preserve node numbers → 268
- **R**: Reference Sizing → 316–317 · Remote version → 260 · Ripple Node Changes → 268
- **S**: S-curve, Editable Splines → 355–356 · Scene Cut Detection → 290–294 · Shared Node → 265 · Smart cache → 299 · Smart Refine, Smoothing → 329–330 · Split Screen (Version, Selected Clips, Current Group) → 259, 319–320 · Split tone → 253
- **T**: Thứ tự xử lý trong một node → 212 · Timelines album → 282–284
- **U**: Unmix → 252
- **V**: Versions → 252, 255–256
- **W**: Wipe Timeline Clip → 315, 346
