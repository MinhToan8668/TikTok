# Dựng căn bản phần 3: Fairlight, Fusion, xuất file và quản lý media

Nguồn: *The Beginner's Guide to DaVinci Resolve 20* (Blackmagic Design), PDF trang 450–643: bài 8, phần dẫn nhập VFX, bài 9, bài 10, index.
Ghi chú viết lại bằng lời riêng. Số trang là số trang PDF; số in dưới chân trang sách = số PDF trừ 25.
Phím ghi dạng macOS / Windows. Mục nào có chữ "(xem ảnh)" là giá trị đọc từ ảnh chụp giao diện trong sách, không nằm trong lời văn.

## Bài 8: Fairlight, trang chỉnh âm thanh

### Fairlight khác trang Edit ở đâu
- Cùng MỘT timeline với trang Edit. Fade, transition, keyframe, tên track, màu, marker làm bên này hiện ngay bên kia, không cần xuất hay gửi qua lại.
- Mở bằng nút **Fairlight** dưới đáy màn hình hoặc `Shift-7`.
- Fairlight mạnh hơn ở: mixer đầy đủ, Track FX, EQ theo track, cắt tới từng sample, nhìn rõ từng kênh audio, scroller để khớp tiếng với hình.
- Fairlight thiếu so với Edit:
  - không có Trim Edit Mode, không roll / slip / slide được; trim ở đây không làm đổi tổng độ dài timeline;
  - không có các kiểu edit Insert, Overwrite, Append, Place on Top; đưa tiếng vào bằng kéo thả;
  - không có cặp nút Full Extent Zoom / Detail Zoom.
- Cần các thao tác thiếu đó thì nhảy về Edit làm rồi quay lại, lúc nào cũng được. (tr. PDF 451, 457–459, 467, 484)

### Dọn timeline trước khi mix
- Đặt tên track theo vai trò: thoại phỏng vấn, lời bình (VO), tiếng gốc trong cảnh (SOT), không khí (ambience), nhạc. Bấm vào tên track để sửa.
- Đổi màu: chuột phải vùng điều khiển track > **Change Track Color**. Clip đã gắn màu riêng thì màu clip đè lên màu track.
- Đặt marker ở những chỗ định thêm tiếng động: bỏ chọn hết clip trước (`Shift-Command-A` / `Shift-Ctrl-A`), bấm `M` để đặt, bấm `M` lần nữa ngay trên marker (hoặc double-click) để đặt tên. Bấm `M` hai lần liền là vừa đặt vừa mở cửa sổ.
- Danh sách marker nằm ở **Index > Markers**; bấm vào là nhảy tới. `Shift-Up` / `Shift-Down` nhảy qua lại giữa các marker trên timeline Fairlight.
- Lý do: mix là việc nghe đi nghe lại nhiều track; tên, màu và marker rõ thì đỡ mất công tìm. (tr. PDF 453–457, 461–462)

### Bố cục Fairlight cần biết
- Meter của từng track hiện ở 3 nơi (đầu track, dải meter phía trên, mixer), cùng một thông tin.
- **Bus 1** ở cuối timeline là ngõ ra của timeline (mặc định stereo). Đổi số kênh: **Fairlight > Bus Format**.
- Nút **Mixer** phía trên viewer để ẩn/hiện mixer. Kéo cạnh trái mixer để thấy đủ các channel strip.
- Muốn thấy cả hình trên timeline: menu **Timeline View Options** > **Display Video Tracks**. Sợ lỡ tay sửa track hình thì khoá track đó ở trang Edit.
- Viewer nhỏ có thể tách thành cửa sổ nổi bằng nút **Floating Window** góc dưới phải viewer.
- Media pool ở Fairlight mặc định chỉ hiện clip có tiếng. Muốn thấy hết: menu Options (…) của media pool > **Show All Clips**.
- Có card xuất hình Blackmagic (UltraStudio, DeckLink) thì hình cũng ra màn hình ngoài.
- Giao diện rối thì **Workspace > Reset UI Layout**. (tr. PDF 458–461, 482, 486, 498)

### Mono hay stereo: giọng nói chỉ nghe một bên tai
- Triệu chứng: thoại chỉ ra loa trái. Nguyên nhân: clip có 1 kênh mono nằm trong track stereo, kênh thứ hai bị trống.
- Cách sửa: chuột phải đầu track > **Change Track Type To > Mono**. Tiếng sẽ ra đều hai loa; nhãn track đổi từ 2.0 sang 1.0.
- Nguyên tắc sách nêu: thoại vốn là mono nên để trong track mono.
- Bẫy: track mono chỉ phát kênh ĐẦU của clip, kể cả clip stereo. Cần chọn kênh khác thì chuột phải clip > **Clip Attributes**.
- Xem số kênh ngay ở Edit: chọn clip, chuột phải > **Display Individual Audio Channels**.
- Thấy 2 dải sóng chưa đủ kết luận clip là stereo; kiểm tra bằng Audio Configuration trong Inspector hoặc Clip Attributes.
- Vì Edit thường giấu chuyện này, nên ghé Fairlight nhìn qua ít nhất một lần trước khi xuất. (tr. PDF 462–465, 483, 493)

### Trim tới từng sample
- Hình chỉ cắt được theo khung. Tiếng video thường ghi 48 kHz, tức 48.000 sample mỗi giây, khoảng 2.000 sample cho mỗi khung ở 24 fps. Fairlight cắt được tới mức sample.
- Cách làm: phóng to vào mép clip, tắt snapping (`N`), rồi kéo mép. Trong lúc giữ chuột, sóng âm của phần handle bị giấu hiện ra nên biết mình đang cắt vào đâu.
- Phóng tới khi thấy các chấm trên sóng âm là đã thấy từng sample.
- Hay dùng để gọt phần cuối câu chỉ còn tiếng ồn phòng.
- Ở trang Edit cũng trim được mức subframe (mịn hơn khung, thô hơn sample): tắt Snapping, tắt Linked Selection, phóng thật to.

| Nơi trim | Độ mịn |
|---|---|
| Hình | 1 khung |
| Tiếng ở Edit (tắt snapping + linked selection, phóng to) | subframe |
| Tiếng ở Fairlight | 1 sample |

(tr. PDF 465–467)

### Mức thoại chuẩn để nhắm
- Thoại nên nằm trong vùng vàng của meter mixer: khoảng **-18 đến -9 dBFS**.
- Thoại bình thường quanh **-12 dBFS**; nói nhỏ nằm gần -18, la lớn gần -9.
- Khoảng chênh giữa chỗ to nhất và nhỏ nhất gọi là dynamic range. Với thoại thường cần thu hẹp lại để người xem khỏi chỉnh volume liên tục. (tr. PDF 469)

### AI Dialogue Leveler: cân thoại không cần keyframe
- Là Track FX trong mixer, tự nâng chỗ nhỏ và hạ chỗ to theo thời gian thực. Thay cho cách normalize từng clip rồi vẽ keyframe.
- Bật: trong mixer, hàng **Track FX**, rê chuột vào **Dial Lev** của track > bật; rê lại > nút **Controls** để mở bảng.
- Menu chế độ ban đầu là "Allow wider dynamics" (xem ảnh). Sách đổi sang **Optimize moderate levels**: vừa hạ clip to vừa nâng clip nhỏ, đều hơn.
- Trong bảng còn 3 công tắc Reduce loud dialogue, Lift soft dialogue, Background reduction và núm Output Gain từ 0 đến +6 dB (xem ảnh).
- Đường trắng trên đồ thị là lượng đang bù.
- Vì áp ở cấp track, clip thêm vào sau trên cùng track tự được xử lý. Nên áp cho cả track VO dù chỉ có 1 clip. (tr. PDF 467–473)

### Dynamics: khi muốn tự chỉnh tay
- Double-click ô **Dynamics** trong mixer để mở Expander/Gate, Compressor, Limiter.
- Sách này chỉ giới thiệu, chỉ sang The Fairlight Audio Guide cho phần chi tiết. (tr. PDF 473)

### EQ cho giọng nói
- Double-click ô **EQ** của track trong mixer để mở EQ 6 band. Áp cho cả track.
- Khi phát, đồ thị hiện phổ thật của giọng; nét mờ viền trắng là tín hiệu gốc trước EQ. Bật/tắt EQ trong lúc đang phát để so.
- Điểm khởi đầu tốt là preset, rồi mới tinh chỉnh:

| Preset | Tác dụng |
|---|---|
| Dialog – Male lav finisher | bỏ phần trầm sâu, tăng quanh 250 Hz và quanh 4 kHz; giọng nam mic cài áo ấm hơn |
| Dialog – Female lav mic fixer | làm ấm giọng nữ thu mic cài áo |
| General – Telephone effect | chỉ giữ khoảng 300 Hz–3 kHz, hạ nhẹ quanh 1 kHz; giả tiếng điện thoại |

- Danh sách preset trong ảnh còn có: Dialog – Clean add hi end, Dialog – Male, Music Master – Top end Boost (xem ảnh).
- Giọng nam trầm trong ví dụ dồn năng lượng ở vùng thấp, tới khoảng 500 Hz.
- Nút **Reset** góc trên phải cửa sổ EQ để làm lại từ đầu. (tr. PDF 474–479)

### Thêm track đúng loại
- **Add Track > Mono/Stereo...** (chuột phải vùng điều khiển track): thêm 1 track ngay DƯỚI track vừa bấm.
- **Add Tracks**: hộp thoại cho chọn số lượng, vị trí chèn (Insert Position) và loại track (Audio Track Type).
- Nhìn loại clip trước rồi tạo track cùng loại: tiếng bước chân mono thì track mono, whoosh stereo thì track stereo.
- Đổi thứ tự track: dùng Track Index.
- Chọn nhiều track: `Command-click` / `Ctrl-click` đầu track, sau đó đổi màu hay nhóm một lần. (tr. PDF 483–484, 494)

### Khớp tiếng động với hành động bằng scroller
- Dùng khi thêm foley (tiếng giả lập động tác: bước chân, vải sột soạt, cửa...) hay whoosh.
- Mở ở menu **Timeline View Options**:
  - **Display Video Scroller**: dải từng khung hình, vạch đỏ giữa là khung tại playhead; bấm vào khung bên cạnh để đi từng khung.
  - **Show Audio Scroller 1**: sóng âm phóng to của một track; chọn track ở menu Display của scroller.
  - Tối đa cùng lúc 1 video scroller và 2 audio scroller.
- Thứ tự làm:
  1. Nghe thử clip trong preview player; đặt In/Out bằng `I` / `O` nếu chỉ cần một đoạn.
  2. Kéo clip từ preview player xuống track, chưa cần chính xác.
  3. Dùng video scroller tìm khung chạm (chân chạm đất, tay chạm móc...).
  4. Kéo clip để đỉnh sóng trùng vạch playhead.
  5. Nhịp sau lệch thì cắt clip (nút Razor, hoặc `Command-B` / `Ctrl-B`) và dời riêng phần sau.
  6. Gọt phần dư.
- Không thấy rõ điểm chạm trong hình thì đoán, nghe lại rồi dời.
- Tiếng không cần đúng nguồn thật: sách dùng tiếng bấm bút cho cảnh móc áo.
- Tiếng nhỏ, tưởng không đáng kể vẫn làm cảnh thật hơn. (tr. PDF 480–492, 517)

### Copy tiếng động rải theo playhead
- Whoosh: đặt GIỮA sóng âm vào khung vật thể ở gần camera nhất.
- Muốn lặp: bấm đầu track để chọn, clip nằm dưới playhead tự được chọn > `Command-C` / `Ctrl-C` > bấm đầu track đích. Một bóng mờ của clip đi theo playhead; tìm khung mới bằng video scroller rồi `Command-V` / `Ctrl-V`.
- Dùng 2 track luân phiên (SFX1, SFX2) để các tiếng gối lên nhau được (lý do gối nhau: ngoài sách). (tr. PDF 492–497)

### Quy trình mix cả bài
Nguyên tắc: chỉnh ở fader track thay vì từng clip; solo thoại trước rồi thêm dần từng lớp.

1. Thoại và VO: đã cân bằng Dialogue Leveler, dùng làm mốc.
2. Thêm tiếng gốc trong cảnh, nghe có hợp thoại không.
3. Thêm ambience: chọn hết clip > chuột phải > **Clip Operations > Normalize Audio Levels**, normalize độc lập từng clip, rồi hạ fader cả track.
4. Thêm foley: normalize rồi hạ fader.
5. Thêm SFX: nhóm track rồi hạ chung.
6. Nhạc: ducking hoặc keyframe.

| Lớp | Normalize (sách dùng) | Fader track (sách dùng) |
|---|---|---|
| Ambience | -18 dBFS, độc lập từng clip | khoảng -10 dB |
| Foley | -9 dB | khoảng -12 dB |
| Whoosh/SFX | không cần, vì là bản sao của cùng clip | khoảng -3 dB |
| Nhạc dưới thoại | – | giảm 12 dB khi có lời |

- Vì sao normalize rồi còn hạ fader: normalize làm các clip đều nhau, fader đặt cả lớp vào đúng chỗ trong bản mix. Hai việc khác nhau.
- Con số chỉ là gợi ý theo clip mẫu; quyết định bằng tai.
- Solo nhiều track nhanh: kéo chuột dọc qua các nút Solo ở đầu track. (tr. PDF 498–500, 503–504)

### Nhóm track (Group)
- Chọn các track > chuột phải > **Create Group**, đặt tên, tick thuộc tính cần liên kết: ví dụ **Fader, Solo, Mute**. Chỉnh một track là cả nhóm theo.
- Sửa nhóm: bảng **Groups** > nút Settings. Xoá nhóm thì mức đã chỉnh trên track vẫn giữ nguyên. (tr. PDF 500–504)

### Ducker: nhạc tự nhỏ khi có người nói
- Là Track FX đặt trên track NHẠC, nghe track thoại để biết lúc nào giảm. Không cần keyframe.
- Nếu chưa thấy trong mixer: menu Options (…) của mixer > **Visible Track FX > Ducker**.
- Bật Ducker trên track nhạc > mở Controls > **Source** chọn track thoại; `Command-click` / `Ctrl-click` để thêm VO.

| Núm | Ý nghĩa | Ban đầu (xem ảnh) | Sách chỉnh |
|---|---|---|---|
| Duck Level | giảm nhạc bao nhiêu dB | 2.7 | 12 |
| Lookahead | nhìn trước; tăng để nhạc không nhấp nhô ở các quãng nghỉ ngắn | 15 ms | khoảng 400 ms |
| Rise Time | thời gian đi vào đoạn giảm; ngắn quá nghe giật | 10 ms | 500 ms |
| Hold | (sách không giải thích) | 150 ms | giữ nguyên |
| Recovery | thời gian nhạc trở lại sau lời nói | 750 ms | giữ nguyên |

- Bẫy: đặt nhầm trên track thoại thì sai hoàn toàn. Hiệu ứng nằm ở track cần bị giảm, Source là track điều khiển. (tr. PDF 504–508)

### Keyframe âm lượng: khi cần kiểm soát từng chỗ
- Dùng khi Ducker không cho đúng ý, ví dụ muốn nhạc dâng lên ở vài quãng nghỉ cụ thể. Nên nhân đôi timeline trước để giữ bản cũ, và tắt Ducker trên bản làm keyframe.
- `Option-click` / `Alt-click` lên đường gain của clip để thêm keyframe.
- Mỗi đoạn nói cần 4 keyframe: 2 quanh đầu câu, 2 quanh cuối câu. Kéo đoạn đường ở giữa xuống khoảng **-12 dB**.
- Tooltip hiện mức tuyệt đối; số có dấu Δ là mức thay đổi.
- Lặp lại cho từng quãng nghỉ, vừa làm vừa nghe, đừng chép cùng một con số.

| | Ducker | Keyframe |
|---|---|---|
| Công sức | bật và chỉnh vài núm | vẽ tay từng đoạn |
| Dời thoại sau đó | tự theo | phải sửa lại (ngoài sách) |
| Kiểm soát | theo quy luật chung | từng điểm |

(tr. PDF 509–514)

### Thu gọn timeline khi vẽ keyframe
- **Index > Tracks**: bấm nút con mắt (kéo qua nhiều nút một lượt) để ẩn track khỏi timeline và mixer. Track bị ẩn VẪN phát tiếng, khác với mute.
- Track nằm chen giữa mà vẫn cần thấy: chuột phải > **Lock Track Height > Mini**; trả lại bằng **None**. (tr. PDF 510–514)

### Những thứ sách chỉ nhắc tên
Fairlight FX, thu ADR, automation, chi tiết bus, Fairlight Sound Library: xem The Fairlight Audio Guide to DaVinci Resolve 20. (tr. PDF 459, 482, 515)

## Dẫn nhập: ghép hình VFX là gì

### Compositing và các việc thường gặp
- Compositing là ghép từ 2 hình trở lên thành một hình mới. Nguyên liệu có thể là video, chữ, đồ hoạ, matte, particle.
- Phần lớn VFX là sửa lỗi hay thêm thứ khán giả không nhận ra, không phải cháy nổ.
- Trang Fusion nằm sẵn trong Resolve, có không gian 3D và hơn 250 công cụ. Hiệu ứng đơn giản làm ở Edit là đủ.

| Việc | Ý chính | Công cụ Fusion sách nhắc |
|---|---|---|
| Thêm mưa, tuyết, sương, khói | thêm sau khi quay, an toàn hơn trên phim trường | particle system |
| Trẻ em, động vật | quay riêng từng phần khung rồi ghép split-screen | ghép lớp |
| Thay bầu trời | cứu trời xám hoặc cháy sáng; thêm mây | keyer, roto, tracking, 3D, Fast Noise |
| Sửa diễn xuất, xoá sẹo hay hình xăm | mượn một khung tốt đắp lên cả cảnh | planar tracker, paint, roto |
| Đổi bối cảnh | thay cảnh ngoài cửa sổ, ngoài xe | tracking, ghép lớp |
| Xoá dây, chân đèn, ăng-ten | nhân bản vùng sạch bên cạnh | clone, tracking |
| Mở rộng bối cảnh | dựng một mảng thật, phần còn lại phông xanh | tracking camera, 3D |
| Motion graphics | hoạt hình chữ, hình để truyền thông tin | Text 2D/3D, paint, shape Bézier, spline |

(tr. PDF 518–522)

### Điều làm hình ghép trông thật
- Các lớp ở cùng một nơi thì phải cùng hướng sáng, đúng tỉ lệ, đúng parallax và độ sâu.
- Tập quan sát ánh sáng, phối cảnh, chiều sâu ngoài đời. Bắt đầu từ việc nhỏ; ghép hình là phối nhiều công cụ, không phải một bộ lọc. (tr. PDF 523)

## Bài 9: Fusion căn bản

### Vào Fusion bằng cách nào
- Từ đầu: ở Edit, **Effects > Toolbox > Effects > Fusion Composition**, kéo vào timeline (mặc định dài 5 giây), đặt playhead lên đó rồi `Shift-5`.
- Từ clip có sẵn: đặt playhead lên clip rồi `Shift-5`. Fusion tự tạo comp với clip là node **MediaIn1**, theo độ phân giải của CLIP, không phải của timeline. (tr. PDF 526, 553–554)

### Giao diện
- Trên: viewer 1 (trái) và viewer 2 (phải). Dưới: **Node Editor**. Phải: **Inspector**. Trái: Media Pool và Effects (mở bằng nút góc trên trái).
- **Spline Editor** và **Keyframes Editor**: nút góc trên phải.
- Giữa màn hình: render range bên trái, khung hiện tại bên phải, toolbar công cụ hay dùng ở dưới.
- `V` bật Navigator, bản đồ thu nhỏ của cây node.
- Nút viewer góc trên phải viewer đổi giữa một viewer lớn và hai viewer.
- Fusion đếm theo khung chứ không theo timecode. Muốn timecode: **Fusion > Fusion Settings > Defaults > Show Timecode**.
- Clip 5 giây ở 24 fps có 120 khung, đánh số từ 0 đến 119. (tr. PDF 527–528, 541, 554, 557)

### Node, dây nối và MediaOut
- Mỗi node làm một việc. Ô vuông xám là đầu ra, tam giác màu là đầu vào.
- **MediaOut1** là node cuối, trả hình về Edit và Color. Không nối gì vào MediaOut thì về Edit không thấy hình.
- Chọn node trước rồi bấm công cụ trên toolbar: node mới tự nối ngay sau node đang chọn. Không muốn tự nối thì bỏ chọn hết (`Command-Shift-A` / `Ctrl-Shift-A`).
- Ngắt dây: rê lên dây, double-click ở nửa xanh hoặc click ở nửa vàng; hoặc giữ `Shift` rồi kéo node ra.
- Vị trí node không ảnh hưởng hình, chỉ kết nối mới quan trọng. MÀU đầu vào mới là cái cần nhìn, vì Fusion có thể dời đầu vào quanh node.
- Đổi tên: `F2`. Tên không được có dấu cách; viết kiểu `NenTrang` hoặc dùng dấu chấm.
- Tắt tạm node: `Command-P` / `Ctrl-P`, hoặc nút Enable trong Inspector.
- Tìm công cụ theo tên: `Shift-Spacebar` mở hộp **Select Tool**, gõ vài chữ rồi Add.
- Cho gọn: chuột phải nền Node Editor > **Options > Orthogonal Pipes** (dây vuông góc), **Line Up All Tools to Grid**, **Force Source Tile Pictures** (ảnh nhỏ cho node nguồn). Ảnh nhỏ chưa hiện thì đưa node lên viewer rồi dời playhead. (tr. PDF 528–535, 537–538, 555–557, 567)

### Đưa node lên viewer
- Chọn node rồi bấm `1` (trái) hoặc `2` (phải); hoặc bấm chấm nhỏ dưới node; hoặc kéo node thả vào viewer; hoặc chuột phải > **View On**.
- Bấm lại `1` / `2` để xoá viewer đó; phím `` ` `` xoá cả hai.
- Cách hay dùng: MediaOut ở viewer 2 để thấy kết quả cuối, node đang sửa ở viewer 1. (tr. PDF 531–532, 535, 567)

### Di chuyển và phóng to
Phím và chuột tác dụng theo nơi con trỏ đang đứng. Sách khuyên dùng chuột 3 nút. Các lệnh dưới dùng cho Node Editor, viewer, Spline Editor, Keyframes Editor.

| Việc | macOS | Windows |
|---|---|---|
| Kéo khung nhìn | giữ nút giữa, hoặc `Command-Shift` + chuột trái | giữ nút giữa, hoặc `Ctrl-Shift` + chuột trái |
| Zoom | `Command` + cuộn, hoặc giữ nút trái + giữa rồi kéo | `Ctrl` + cuộn, hoặc giữ nút trái + giữa rồi kéo |
| Zoom từng nấc | `+` / `–` | `+` / `–` |
| Vừa khung viewer | `Command-F` | `Ctrl-F` |
| 100% / 200% | `Command-1` / `Command-2` | `Ctrl-1` / `Ctrl-2` |

(tr. PDF 536)

### Merge: chồng hình này lên hình kia

| Đầu vào | Màu | Vai trò |
|---|---|---|
| Background | cam | hình nằm dưới; quyết định độ phân giải đầu ra |
| Foreground | xanh lá | hình nằm trên |
| Effect Mask | xanh dương | tuỳ chọn, giới hạn vùng tác dụng |

- Nối ngược nền và hình trên: chọn Merge rồi `Command-T` / `Ctrl-T` để đổi chỗ.
- Trong Inspector: **Apply Mode** giống Composite Mode ở Edit, **Blend** là độ đậm. (tr. PDF 534–535, 558)

### Mask bằng Rectangle, Ellipse
- Chọn node cần giới hạn rồi bấm Rectangle hoặc Ellipse trên toolbar: shape tự nối vào đầu vào xanh dương của node đó.
- Nối vào Background thì cắt hình dạng của màu nền; nối vào Blur thì giới hạn vùng mờ; nối vào Merge thì giới hạn vùng hiện lớp trên.
- Thông số chính: Width, Height, Center, Angle, **Soft Edge** (viền mềm), **Invert** (đảo vùng).
- Width = 1 là rộng hết khung. (tr. PDF 531–533, 546–547, 559–560, 565–566)

### Dựng tiêu đề động: khung mẫu dùng lại được
Cấu trúc: Background trắng → Merge1 (lớp trên: Background đen có mask Rectangle) → Merge2 (Text+ tiêu đề) → Merge3 (Text+ phụ đề) → MediaOut.

- **Background**: chỉnh màu trong Inspector; trắng là R, G, B đều 1.0.
- **Text+**: công cụ chữ 2D chính, dùng được cả ở Edit. Chọn Merge trước khi thêm Text+ thì Fusion tự thêm một Merge mới với chữ ở lớp trên.
- Dời chữ có nhiều cách: node Transform, Center ở tab Layout, Offset ở tab Transform của Text+, hoặc Center của Merge. Transform đặt sau node nào thì tác động lên mọi thứ đi vào nó.
- Giá trị tham khảo của sách:

| Thành phần | Giá trị |
|---|---|
| Dải đen | Width 1, Height 0.35 |
| Tiêu đề | Size 0.18, Center Y 0.54 |
| Phụ đề | Courier New Regular, Size 0.085, Center Y 0.41 |

(tr. PDF 528–540)

### Keyframe trong Fusion
- Thêm keyframe: bấm nút hình thoi xám bên phải thông số, đổi sang đỏ. Sau đó tới khung khác và đổi giá trị thì keyframe mới tự tạo.
- Mẹo của sách: đặt keyframe ở tư thế ĐÚNG trước, rồi lùi về đầu và đổi thành tư thế xuất phát. Đỡ phải nhớ giá trị cuối.
- Nhảy tới khung: gõ số vào ô Current Time.
- Center X tính theo tỉ lệ khung: 0.5 là giữa; dải rộng hết khung thì -0.5 là nằm ngoài bên trái, 1.5 là ngoài bên phải.
- Làm mượt: mở **Keyframes** (góc trên phải) > **Zoom To Fit** > mở mũi tên của node > chọn keyframe ở điểm dừng (đổi sang vàng) > bấm `F` để làm phẳng đường cong. Chuyển động sẽ chậm dần khi tới và tăng dần khi rời. (tr. PDF 542–544, 547)

### Chữ viết ra, đổi kiểu, trượt từ sau
Nhịp mẫu của sách, comp 120 khung ở 24 fps:

| Khung | Việc |
|---|---|
| 0 → 24 | dải đen trượt từ trái vào giữa |
| 24 → 36 | tiêu đề viết ra: Write On **End** 0 → 1 |
| 43 → 44 | tab Shading, **Appearance** đổi Text Outline → chữ đặc |
| 48 → 60 | phụ đề trượt xuống: Center Y 0.52 → 0.41 |
| 84 → 107 | chữ biến mất: Write On **Start** 0 → 1 |
| 107 → 119 | dải đen trượt ra bên phải |

- **Write On** nằm cuối tab Text của Text+. End điều khiển lúc chữ hiện ra, Start điều khiển lúc chữ biến mất.
- Hai keyframe sát nhau một khung thì thuộc tính đổi tức thì, không chuyển dần.
- Chữ "chui ra" từ sau: mask Rectangle vào Merge của lớp chữ đó để chỉ hiện ở vùng đích (mẫu: Width 1.0, Center Y 0.21). Mask ở Merge thì đứng yên trong khi chữ di chuyển. (tr. PDF 544–547)

### Time Ruler và phím di chuyển
- Render range là đoạn được phát, cache và preview. Khung ngoài range không render, nhưng vẫn kéo playhead tới xem được.
- `JKL`, mũi tên trái/phải, Spacebar dùng như ở Edit.
- `Shift-Left` / `Shift-Right`: tới đầu / cuối clip (Global Start / End).
- `Command` + mũi tên / `Ctrl` + mũi tên: tới đầu / cuối render range. (tr. PDF 541, 543)

### Biến tấu comp ngay ở Edit
- Nhân bản: copy/paste, hoặc giữ `Option` / `Alt` rồi kéo.
- Đổi màu nhanh: kéo **Invert Color** (Open FX > Filters > Resolve FX > Resolve FX Color) lên bản sao.
- Dùng tiêu đề đen trắng làm khuôn cho video: đặt comp trên clip, Inspector > **Composite Mode**. **Screen** hoặc **Multiply** cho hai kiểu khác nhau: Screen thì video hiện ở phần đen, Multiply thì hiện ở phần trắng (cách giải thích này ngoài sách). (tr. PDF 548–551)

### Thay nội dung màn hình (screen replacement)
Dùng khi cần thay hình trên laptop, điện thoại, TV trong cảnh. Bài này canh góc bằng tay, sách không dạy tracking ở đây.

Chuỗi node: hình thay thế → **Corner Positioner** → **Blur** (mask Ellipse) → **Color Corrector** → **Grain** → đầu vào xanh lá của **Merge** (mask Ellipse). Cảnh gốc (plate) → đầu vào cam. Merge → MediaOut.

1. Plate là lớp nền gốc. Đổi tên MediaIn cho dễ nhìn; kéo clip thay thế từ Media Pool vào Node Editor.
2. **Corner Positioner**: tìm bằng `Shift-Spacebar`, kéo 4 góc khớp màn hình. Phóng viewer lên cho chính xác.
3. Lấy lại phản chiếu thật trên mặt kính: Merge > **Apply Mode = Screen**, **Blend = 0.6**.
4. Khớp độ nét: **Blur Size 2.0**, mask Ellipse để giữa nét, rìa mờ. Mask mặc định cho blur ở BÊN TRONG, nên tick **Invert**; Soft Edge 0.2.
5. Khớp màu: Color Corrector, giảm Saturation (mẫu 0.92), nghiêng nhẹ sang màu của cảnh (mẫu: xanh lá), chỉnh Gain (1.32) và Lift (0.03).
6. Khớp nhiễu: **Grain**, mẫu Power 1.4, Grain Softness 3.0. Phóng to để so hạt với plate.
7. Thêm Ellipse vào Merge, Soft Edge 0.2, để góc màn hình nhạt dần như LCD cũ. (tr. PDF 552–566)

### Bẫy khi ghép màn hình
- **Đặt Blur trước Corner Positioner**: mép do bóp méo tạo ra sẽ không được làm mờ, vẫn sắc. Blur phải đứng sau.
- **Chỉnh Lift làm sáng cả nền**: do hình đã nhân sẵn alpha (premultiplied). Vào tab **Options** của Color Corrector, tick **Pre-Divide / Post-Multiply**.
- **Đánh giá vùng tối bằng mắt**: menu Options (…) của viewer > **Gain/Gamma**, kéo Gain lên để so vùng đen hai lớp. Chỉ ảnh hưởng hiển thị, không vào bản render. Xong thì tắt.
- **Waveform trong viewer**: icon **SubView** góc trên trái > Waveform.
- Ở bước này chỉ cần các lớp khớp NHAU; màu tổng thể để cho trang Color.
- Nhiễu khác nhau theo cảm biến, ISO, mức tối, cả nhiệt độ ngày quay, nên phải khớp riêng từng cảnh. (tr. PDF 558–565)

## Bài 10: Xuất file và quản lý media

### Bản dọc 9:16 từ timeline ngang
1. **Timeline > Find Current Timeline in Media Pool**, chuột phải > **Duplicate Timeline**, đổi tên. Luôn làm trên bản sao.
2. (Nên làm) ở menu **Guides** của viewer, tắt Default, bật **9:16 Social Media** để xem trước cái gì sẽ bị cắt. Đánh marker một màu cho cảnh cần dời khung, màu khác cho cảnh cần lia.
3. Mở menu **Timeline Settings** ở viewer > **Custom Timeline Settings**.
4. Bỏ tick **Use Project Settings**. Chưa bỏ thì mọi ô bị khoá.
5. Tick **Use vertical resolution**. Ô này đổi luôn hai thứ: độ phân giải thành **1080 x 1920 HD**, và **Mismatched Resolution** thành **Scale full frame with crop**.
6. OK, rồi rà từng cảnh.

- Vì sao cần "Scale full frame with crop": hình lấp đầy khung dọc thay vì để viền đen trên dưới, đổi lại mất phần hai bên. Phần bị cắt vẫn còn, dời khung lúc nào cũng được.
- Timeline có cài đặt riêng mang icon khác trong Media Pool; đổi Project Settings không ảnh hưởng nó nữa.
- Muốn đổi mọi timeline đang theo project thì sửa Timeline Format trong Project Settings.
- Sách nêu các tỉ lệ: 16:9 truyền thống, 1:1 vuông (Instagram), 9:16 dọc (TikTok, YouTube Shorts). (tr. PDF 570–581)

### Marker để rà cảnh
- Chọn màu ở menu cạnh nút Marker trên thanh công cụ timeline. Đổi lại được trong cửa sổ Marker.
- **View > Show Markers > [màu]**: ẩn/hiện từng màu trên timeline.
- **Index > Markers**: bấm tiêu đề cột Color để xếp theo màu; menu Options (…) để chỉ hiện một số màu. (tr. PDF 572–577, 581–582)

### Dời khung từng cảnh
- Logo, đồ hoạ bị cắt: Inspector > **Retime and Scaling > Scaling > Fit** để vừa khung mới.
- Nhân vật lệch ra ngoài: bật khung Transform bằng ``Shift-` `` hoặc **View > Viewer Overlay > Transform**; giữ `Shift` khi kéo để chỉ đi theo một trục. Hoặc sửa **Position X** trong Inspector. (tr. PDF 583–584)

### Lia khung bằng keyframe
Dùng khi cảnh quá rộng, không vị trí đứng yên nào đủ.

1. Playhead gần đầu clip, canh khung vào người thứ nhất, bấm nút keyframe của **Position** trong Inspector.
2. Playhead gần cuối clip, canh vào điểm đến. Keyframe thứ hai tự tạo. Đường đỏ trong viewer là đường chuyển động.
3. Chỉnh thời điểm: nút **Show Keyframe Tray** góc trên trái timeline, kéo keyframe.
4. Làm mượt: mở bảng **Keyframes** > nút **Keyframe Curves** > chọn hai keyframe trên đường Position X (`Command-click` / `Ctrl-click`) > **Ease In and Out** > kéo tay cầm Bézier.
- `[` và `]`: nhảy về keyframe trước / sau của clip đang chọn.
- Clip có keyframe mang icon hình thoi cạnh tên. Clip trên cùng dưới playhead được coi như đang chọn dù chưa bấm vào. (tr. PDF 585–590, 594–595)

### Dùng lại chuyển động cho cảnh khác
- Copy clip mẫu, chọn clip đích, `Option-V` / `Alt-V` (**Edit > Paste Attributes**).
- Chỉ tick thuộc tính cần (Position), bỏ Color Correction kẻo đè màu của clip đích.
- KeyFrames: **Stretch to Fit** co giãn nhịp theo độ dài clip mới; lựa chọn còn lại là Maintain Timing.
- Dán xong gần như luôn phải sửa điểm cuối: nhảy tới keyframe sau rồi chỉnh. Đừng sửa khi playhead đang nằm giữa hai keyframe (sẽ sinh thêm keyframe: ngoài sách). (tr. PDF 591–595)

### Smart Reframe (chỉ bản Studio)
**DaVinci Resolve Studio** có **Smart Reframe** tự làm việc dời khung bằng keyframe. Sách chỉ nhắc, không hướng dẫn. (tr. PDF 595)

### Quick Export hay trang Deliver

| | Quick Export | Deliver (`Shift-8`) |
|---|---|---|
| Hợp với | gửi nháp, xuất 1 file nhanh | bản cuối, nhiều file, cần chỉnh kỹ |
| Bắt đầu render | ngay lập tức | khi bấm Render |
| Hàng đợi | không | có, nhiều timeline, nhiều định dạng |
| Chuẩn hoá loudness | không có trong quy trình | có |

- Thêm vào hàng đợi mà không rời Edit: chuột phải timeline > **Timelines > Add to Render Queue Using > [preset]**. (tr. PDF 568, 595–596, 604)

### Quy trình ở Deliver
1. Chọn timeline ở menu viewer.
2. **Render Settings** (trái): chọn preset, tên file, Location.
3. Soát Resolution, Frame Rate, Codec, Audio.
4. **Add to Render Queue**. Lúc này CHƯA có file nào.
5. Lặp lại cho các bản khác; xuất nhiều bản từ cùng một timeline cũng được.
6. Soát hàng đợi (phải) rồi **Render All**, hoặc chọn riêng vài job để render.
7. Chuột phải job > **Reveal in Finder** / **Open File Location**, mở file ra xem lại. (tr. PDF 596–599, 604–610)

### Hai luật khi đặt thông số xuất
- Độ phân giải xuất chỉ nên BẰNG hoặc THẤP hơn timeline. Cao hơn là phóng to từ timeline nên hình có thể kém; Resolve cảnh báo khi thêm vào hàng đợi.
- Không đổi frame rate so với timeline. (tr. PDF 598)

### Preset: thông số

| Preset | Hình | Tiếng | Ghi chú |
|---|---|---|---|
| YouTube 1080p | 1920 x 1080, MP4, H.264, profile High (xem ảnh) | AAC, Bus 1 stereo (xem ảnh) | menu cạnh icon có các mức tới 2160p; có Normalize Audio |
| TikTok 1080p | 1080 x 1920, tick Use vertical resolution; MP4, H.264, profile Auto (xem ảnh) | AAC, Bus 1 stereo (xem ảnh) | có ô Upload directly to TikTok (xem ảnh) |
| Master của sách | QuickTime (.mov), Apple ProRes, Type **ProRes 422** | Linear PCM 24 bit (xem ảnh) | dùng được trên Mac, Windows, Linux bản Resolve 20 |

- Các preset khác thấy trên thanh: H.264 Master, HyperDeck, H.265 Master, ProRes 422 HQ, Vimeo, Presentations, Dropbox (xem ảnh).
- Trong ảnh, bảng TikTok KHÔNG có ô Normalize Audio như YouTube. Muốn chuẩn hoá loudness cho bản TikTok thì dùng **Custom Export** (suy ra từ ảnh; sách không nói thẳng).
- Timeline mẫu là 23.976 fps, không phải khuyến nghị cho mọi video.
- Tab Video > Additional Settings có tuỳ chọn sâu hơn. (tr. PDF 597–601, 605)

### Chuẩn loudness khi xuất
- Loudness đo trên cả bài, khác mức đỉnh. Mục đích là để video của mình không to hay nhỏ hơn hẳn nội dung bên cạnh.
- Bật: **Normalize Audio** > **Optimize to Standard**. Ở Custom Export thì vào tab **Audio > Audio Normalization**.

| Chuẩn | Dùng cho |
|---|---|
| YouTube | đỉnh **-1 dBTP**, loudness **-14 LKFS**; preset khoá, không sửa được |
| ITU-R BS.1770-4 | chuẩn chung, cho sửa Target Level và Target Loudness; ban đầu -2.0 dBTP và -23 LKFS (xem ảnh) |
| ATSC A/85 | truyền hình Mỹ |
| EBU R128 | truyền hình châu Âu |
| OP-59 | Úc, New Zealand |
| TR-B32 | Nhật |
| AGCOM 219 | Ý |
| Netflix, YouTube, Disney | có preset riêng |

- Sách không nêu số cho TikTok. LKFS và LUFS là cùng một thang đo (ngoài sách).
- Đăng mạng mà để nguyên -23 LKFS của ITU thì sẽ nhỏ hơn mức -14 nhiều; nhớ kiểm ô này (nhận xét ngoài sách, suy từ hai con số trên).
- **Output Track** ở tab Audio: chọn xuất bus hay track cụ thể. (tr. PDF 596–598, 601–602)

### Tên file bằng biến, lưu preset riêng
- Trong ô File Name gõ `%` và vài chữ, ví dụ `%Time`, chọn **Timeline Name**, rồi gõ thêm hậu tố. Đổi timeline thì tên tự đổi theo.
- Chọn **Custom Export** sau một preset thì thông số của preset đó được giữ lại làm điểm xuất phát. Nhớ soát lại, kể cả hậu tố cũ trong tên file.
- **Render: Single Clip** cho ra một file cả bài; **Individual Clips** là lựa chọn còn lại.
- Lưu: menu Options (…) của Render Settings > **Save As New Preset**, đặt tên, chọn icon, tick **Add to Quick Export**. Cũng menu này để cập nhật, sửa tên, xuất, xoá, gỡ khỏi Quick Export. (tr. PDF 599–600, 602–605)

### Quản lý Render Queue
- Options (…) của Render Queue > **Show Job Details** để thấy độ phân giải, codec, fps từng job.
- Sửa job: bấm bút chì > đổi thông số > **Update Job**.
- Bấm tên job để đổi tên; kéo tay nắm góc trên trái để đổi thứ tự.
- Render tất cả: không chọn job nào (hoặc chọn hết) rồi bấm **Render All**. Xong thì job hiện nhãn xanh Completed.
- Windows không mở được file .mov master thì import lại vào một project Resolve để xem. (tr. PDF 606–610)

### Đuôi file project và khi nào dùng

| Đuôi | Là gì | Có media không | Làm ở đâu |
|---|---|---|---|
| .drt | một timeline | không | **File > Export > Timeline**; nhập: **File > Import > Timeline** |
| .drp | cả project | không | **File > Export Project** (`Command-E` / `Ctrl-E`), hoặc nút Export ở Project Manager |
| .dra | thư mục project + media | CÓ | Project Manager, chuột phải > **Export Project Archive** |
| .diskdb | bản sao lưu cả project library | không | Project Manager > Details > Back Up |
| EDL, XML, AAF | trao đổi với phần mềm khác | không | **File > Export > Timeline**, đổi loại file |

- EDL/XML/AAF không chuyển được chính xác 100% giữa các hệ. Gửi cho người cũng dùng Resolve thì dùng .drt.
- File từ bản cũ mở được ở bản 20, nhưng project/timeline của bản 20 KHÔNG mở được ở bản cũ hơn. Cân nhắc trước khi nâng cấp nếu làm chung. (tr. PDF 611–612, 617–618, 624–625)

### Media Management: gom hoặc gọt file nguồn
- Xuất .drt/.drp không đụng gì tới footage. Footage phải lo riêng ở **File > Media Management**.
- Hai hướng: **gom** (copy mọi file rải rác về một chỗ) và **gọt** (chỉ copy đoạn có dùng, nhẹ hơn nhiều). Cả hai đều tạo bản sao, file gốc không bị đụng.
- Tab chọn phạm vi: **Entire Project / Timelines / Clips**. Kiểu: **Copy** hoặc **Transcode** (đổi định dạng, sách không dạy).
- **Used media and trim keeping [24] frame handles**: chừa thêm 24 khung mỗi đầu, tức 1 giây ở 24 fps, để sau này còn nới được.
- Góc dưới có Current Size và New Size để so trước khi chạy (ví dụ trong ảnh: 2.48 GB còn 591 MB).
- Bấm **Start**. Thư mục kết quả có cả media đã gọt và file .drt của timeline. Mở lại: tạo project mới > import các .drt đó > bấm **Change** nếu được hỏi đổi frame rate.
- Media Management quản lý media theo project, timeline hoặc clip, không quản lý bin.
- Kiểm bản copy mở được rồi hãy xoá bản gốc. (tr. PDF 612–616, 624–625)

### Lưu trữ project (.dra)
- Copy TẤT CẢ media dù nằm ở ổ nào, cộng file .drp, vào một thư mục đuôi .dra. Đem sang máy khác mở được.
- Không gọt media. Muốn nhẹ: chạy Media Management trước, tạo project mới từ .drt, rồi archive project đó.
- Hộp Archive có Media Files, Render Cache, Proxy Media. Bỏ **Render Cache** vì tạo lại được.
- Phục hồi: xem bài 4 của sách (Restore Project Archive). (tr. PDF 617–618)

### Project Library: project nằm ở đâu
- Project không phải file tự do trên ổ đĩa mà nằm trong một project library. Lần mở đầu Resolve tự tạo library **Local Database** (bản cũ gọi là "database").
- Xem danh sách: Project Manager (`Shift-1`) > nút góc trên trái.
- Tạo mới: **Add Project Library** > **Create**, đặt tên, chọn thư mục. Thư mục phải TRỐNG; được để trên ổ ngoài. **Connect** là nối tới library có sẵn.
- Nên đặt tên thư mục trùng tên library cho dễ tìm.
- Gợi ý chia: mỗi khách hàng một library. Library ít project, project nhỏ thì lưu và chạy nhanh hơn.
- Chuyển project: chọn (`Command-click` / `Ctrl-click` để chọn nhiều) > **Copy Project To** > chọn library đích. (tr. PDF 618–622)

### Sao lưu cả library
- Project Manager > **Details** của library > **Back Up** > chọn ổ ngoài hoặc thư mục cloud. Ra file .diskdb chứa mọi project, không có media.
- Thường từ vài trăm MB đến vài GB nên để cloud được.
- Đổi máy: copy file này sang, bấm **Restore**.
- Không nhớ library nằm đâu: Details > **Reveal in Finder**. (tr. PDF 623–624)

## Phụ lục và phần cuối sách
- Index của sách ở tr. PDF 626–641; tr. 642 để trống; tr. 643 là bìa sau. Số trong index là số trang in, cộng 25 ra trang PDF.
- Có bài thi online lấy chứng chỉ, link ở trang training của Blackmagic Design. (tr. PDF 625)

## Phím tắt gặp trong phần này

| Phím (macOS / Windows) | Việc | tr. PDF |
|---|---|---|
| `Shift-1` | Project Manager | 616–617 |
| `Shift-4` | trang Edit | 451, 525 |
| `Shift-5` | trang Fusion | 526, 553 |
| `Shift-7` | trang Fairlight | 457 |
| `Shift-8` | trang Deliver | 596 |
| `Shift-Z` | vừa cả timeline (Fairlight) | 458 |
| `Option` / `Alt` + cuộn | zoom ngang timeline | 459 |
| `Shift` + cuộn | chiều cao track | 459 |
| `M`, `M` lần hai | đặt marker, mở marker | 456–457 |
| `Shift-Up` / `Shift-Down` | nhảy giữa marker (Fairlight) | 461 |
| `Shift-Command-A` / `Shift-Ctrl-A` | bỏ chọn hết | 455, 531 |
| `N` | bật/tắt snapping | 466 |
| `I` | đặt In ở preview player | 491 |
| `Command-B` / `Ctrl-B` | cắt clip | 489 |
| `Command-C`, `-V` / `Ctrl-C`, `-V` | copy, paste | 496–497 |
| `Option-click` / `Alt-click` đường gain | thêm keyframe âm lượng | 513 |
| ``Shift-` `` | khung Transform trên viewer | 584 |
| `Option-V` / `Alt-V` | Paste Attributes | 591 |
| `[` / `]` | keyframe trước / sau | 594 |
| `Command-E` / `Ctrl-E` | Export Project | 611 |
| Fusion: `1` / `2` | node lên viewer trái / phải | 532 |
| Fusion: `` ` `` | xoá cả hai viewer | 532 |
| Fusion: `F2` | đổi tên node | 530 |
| Fusion: `V` | Navigator | 527 |
| Fusion: `Command-T` / `Ctrl-T` | đổi chỗ hai đầu vào Merge | 535 |
| Fusion: `Command-P` / `Ctrl-P` | tắt/bật node | 538 |
| Fusion: `Shift-Spacebar` | Select Tool | 556 |
| Fusion: `Command-F` / `Ctrl-F` | vừa khung viewer | 536 |
| Fusion: `Command-1`, `-2` / `Ctrl-1`, `-2` | zoom 100%, 200% | 536 |
| Fusion: `F` trong Keyframes Editor | làm phẳng đường cong | 544 |
| Fusion: `Shift-Left` / `Shift-Right` | đầu / cuối clip | 541 |
| Fusion: `Command` / `Ctrl` + mũi tên | đầu / cuối render range | 541 |

## Từ khoá tra nhanh

| Từ khoá | tr. PDF | Từ khoá | tr. PDF |
|---|---|---|---|
| 9:16, timeline dọc, TikTok | 570–581, 605 | Keyframe Curves, Ease In and Out | 588–590 |
| AI Dialogue Leveler | 467–473 | Keyframe Tray | 587–588 |
| Ambience, normalize | 499–500 | Keyframes Editor (Fusion) | 543–544, 547 |
| Archive .dra | 617–618 | Media Management, frame handles | 612–616 |
| Audio Normalization, loudness | 596–598, 601–602 | MediaIn, MediaOut | 528–529, 554, 567 |
| Background (Fusion) | 528–531 | Merge | 534–535 |
| Blur, Soft Edge, Invert | 558–560 | Paste Attributes, Stretch to Fit | 591–592 |
| Bus Format | 459 | Pre-Divide / Post-Multiply | 563–564 |
| Change Track Type, mono/stereo | 462–465 | Project library, backup | 618–624 |
| Color Corrector (Fusion) | 562–564 | ProRes 422 master | 600 |
| Composite Mode Screen/Multiply | 551 | Quick Export | 568, 595, 603–604 |
| Corner Positioner, screen replacement | 556–557 | Rectangle, Ellipse mask | 531–533, 546–547, 559–560 |
| Ducker | 504–508 | Reframing | 581–595 |
| Dynamics | 473 | Render Queue | 598–599, 606–610 |
| EDL, XML, AAF, DRT, DRP | 611–612 | Save As New Preset | 602–604 |
| EQ, preset giọng nói | 474–479 | Scale full frame with crop | 579 |
| Foley, sound effects | 480–492 | Scroller | 485–492 |
| Fusion Composition | 526 | Smart Reframe (Studio) | 595 |
| Gain/Gamma của viewer | 561–562 | Text+, Write On, Appearance | 537–540, 544–546 |
| Grain, noise | 564–565 | Trim sample, subframe | 465–467 |
| Group track | 500–504 | VFX compositing (khái niệm) | 518–523 |
| ITU-R BS.1770-4 | 601 | Whoosh, copy tiếng động | 492–497 |
| Keyframe âm lượng | 509–514 | YouTube preset, -14 LKFS | 597–598 |
