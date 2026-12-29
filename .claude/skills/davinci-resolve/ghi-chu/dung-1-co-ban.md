# Dựng cơ bản trong DaVinci Resolve 20 (phần 1)

Nguồn: The Beginner's Guide to DaVinci Resolve 20, PDF tr. 1–213 (mở đầu, bài 1–3, phần dẫn nhập màu).
Ghi chú viết lại theo khái niệm. Số trang là trang PDF; số in trên sách = trang PDF trừ 25 (từ bài 1 trở đi).

## Mở đầu: cài đặt và chuẩn bị

### Bản miễn phí và bản cài đặt
- Bản miễn phí đủ để học theo sách. Có cho macOS và Windows.
- Trên Mac nên tải từ website Blackmagic Design, không lấy bản Mac App Store: vị trí tệp và tài nguyên của hai bản khác nhau nên dễ lệch hướng dẫn.
- Gói media của bài học khoảng 5 GB, lấy ở trang training của Blackmagic Design.
- Học xong có thể thi online lấy chứng nhận: 50 câu, 1 giờ. (tr. PDF 14–16, 23–24)

### Quick Setup lần chạy đầu
Thứ tự các màn hình:
1. Chọn ngôn ngữ, bấm Continue (người đã quen có thể bỏ qua bằng Skip and Start Right Now).
2. Resolve kiểm tra hệ điều hành và card đồ hoạ.
3. Chọn độ phân giải dự án hay dùng. Không chắc thì để 1080 HD.
4. Chọn nơi chứa tệp phụ trợ (scratch disk). Đây KHÔNG phải chỗ để footage, mà là chỗ Resolve ghi tệp nó tự sinh ra. Mặc định: thư mục Movies (Mac) hoặc Videos (Windows).
5. Chọn bộ phím tắt. Muốn làm theo sách thì giữ DaVinci Resolve; chọn bộ của phần mềm khác thì phím tắt trong ghi chú này có thể không chạy.

Mọi lựa chọn đều sửa lại được sau. (tr. PDF 17–23)

### Blackmagic Cloud
- Để nhiều người cùng làm một dự án cùng lúc, mỗi người một trang (dựng, màu, âm thanh...).
- Cần Blackmagic Cloud ID, trả phí theo tháng; project library nằm trên máy chủ, mở từ tab Cloud trong Project Manager.
- Mời thêm được tối đa 10 người; mỗi người relink về bản media trên máy mình. (tr. PDF 25)

## Bài 1: Dựng thô (Rough Cut)

### Project Manager và project library
- Project Manager là màn hình mở/quản lý dự án. Dự án nằm trong cơ sở dữ liệu gọi là project library.

| Loại library | Nằm ở đâu | Hợp với |
|---|---|---|
| Local | Máy hoặc ổ gắn trực tiếp | Làm một mình, đơn giản nhất |
| Network | Mạng nội bộ | Nhóm trong cùng cơ sở |
| Cloud | Máy chủ Blackmagic Cloud | Nhóm làm từ xa |

- Network và Cloud cho phép nhiều người làm trên cùng dự án cùng lúc. (tr. PDF 28)

### Tệp .drp: nhập dự án
- `.drp` là tệp dự án: chứa cách tổ chức, timeline, cài đặt, **không chứa video hay âm thanh**.
- Nhập: Project Manager > Import (góc dưới trái) > chọn `.drp` > Open, rồi double-click dự án để mở.
- Bẫy: Resolve chép dự án vào library và làm việc trên bản chép đó. Tệp `.drp` ban đầu không được cập nhật theo. Vì vậy luôn mở dự án từ Project Manager, đừng double-click `.drp`.
- Dự án mở lại ở trang dùng lần cuối; bấm Edit ở đáy giao diện để về trang dựng. (tr. PDF 29–30)

### Đưa giao diện về mặc định
- Workspace > Reset UI Layout: dùng khi lỡ kéo lệch hoặc mất khung.
- Muốn timeline không bị đặt lại khung nhìn: File > Close Current Timeline trước, reset xong mở lại timeline từ danh sách trên timeline viewer. (tr. PDF 31, 168)

### Media offline và relink
- Offline nghĩa là Resolve mất đường dẫn tới tệp gốc, hay gặp nhất do tệp bị di chuyển.
- Cách nối lại:
  1. Trang Edit, bấm nút Relink Media màu đỏ phía trên media pool.
  2. Trong cửa sổ hiện ra, rê chuột vào vị trí cũ để xem đường dẫn trước đây.
  3. Bấm Locate, chỉ tới thư mục chứa media, Open. Resolve tự dò và nối.
  4. Không thấy thì dùng Disk Search: tìm kỹ hơn nhưng chậm, nhất là ổ lớn.
- Nút chỉ đỏ khi có tệp offline ngoài ý muốn; media bạn cố tình unlink không tính.
- Phòng ngừa: đã đưa vào dự án thì đừng dời tệp. Cần chuyển ổ thì dùng Media Management (bài 10).
- Bẫy: đừng đổi tên tệp trên ổ cứng. Muốn đổi tên thì đổi tên clip trong Resolve, tệp gốc giữ nguyên. (tr. PDF 31–34)

### Bin
- Bin là thư mục trong media pool. Mọi bin nằm trong bin gốc Master; bin lồng được trong bin.
- Tạo bin: File > New Bin, hoặc Shift-Command-N (Mac) / Shift-Ctrl-N (Windows). Bin mới nằm trong bin đang chọn.
- Xem nhiều bin cùng lúc: Command-click (Mac) / Ctrl-click (Windows) từng bin.
- Thanh trượt trên đầu media pool đổi cỡ thumbnail; kéo đường ngăn với source viewer để đổi bề rộng.
- Nên để timeline trong một bin riêng cho dễ tìm. (tr. PDF 34–36, 39–40)

### Smart bin
- Smart bin gom clip tự động theo metadata, không phải kéo tay. Hữu ích khi footage quá nhiều.
- Nhóm Keywords tự xuất hiện khi bạn gắn keyword cho clip.
- Có thể tự tạo smart bin theo điều kiện, ví dụ clip đánh dấu good take (cách tạo ở bài 7).
- Kéo đường ngăn phía trên mục Smart Bins để nới khu này. (tr. PDF 37–38, 67–68)

### Xem nhanh clip
- Live Media Preview: rê chuột ngang qua thumbnail là hình chạy ở source viewer. Bật/tắt trong menu Options (…) của source viewer.
- Đây chỉ là xem tạm. Muốn nghe kỹ và chọn đoạn thì double-click clip (hoặc kéo vào source viewer).
- Tắt/bật tiếng khi rê: Timeline > Audio Scrubbing hoặc Shift-S.
- View > Show File Names: đổi giữa tên clip trong dự án và tên tệp thật. (tr. PDF 35–36, 43–44, 55)

### Source Tape
- Xem liền một mạch mọi clip trong bin đang chọn, theo thứ tự sắp xếp hiện tại, khỏi mở từng clip.
- Bấm nút Source Tape trên source viewer; vẫn đặt được In/Out.
- Bật thêm chế độ Timeline để mở cả dải clip đó thành timeline, dễ phóng to và dò chỗ cần.
- Bấm nút Source Clip để về kiểu xem thường. (tr. PDF 83)

### Mở clip dài thành source timeline
- Nút Timeline trên source viewer mở clip hiện tại thành timeline riêng để zoom và dò.
- Timeline này chỉ đọc (tên clip và playhead màu xanh dương): không cắt được, nhưng đặt In/Out và marker được.
- Q chuyển qua lại giữa source timeline và timeline đang dựng. (tr. PDF 54, 83)

### Subclip
- Subclip là một khúc tách ra từ clip dài, vẫn trỏ về tệp gốc nên không tốn thêm dung lượng.
- Dùng cho phỏng vấn hoặc bản quay dài: tách theo ý, đặt tên từng khúc. Cách tạo ở bài 7.
- Shooting ratio là tỉ lệ quay/dùng: tin tức khoảng 3:1, truyền hình thực tế có thể tới 600:1. Quay nhiều hơn dùng là chuyện thường. (tr. PDF 53, 55–56)

### Tạo timeline
- File > New Timeline, hoặc Command-N / Ctrl-N, đặt tên, Create. Timeline vào bin đang chọn.
- Một dự án chứa được nhiều timeline. Mặc định theo Project Settings, nhưng mỗi timeline có thể có cài đặt riêng (bài 7, và bài 10 cho timeline dọc). (tr. PDF 39–41)

### Đặt In/Out để chọn đoạn
1. Mở clip ở source viewer, Home về đầu, Spacebar phát.
2. Tới gần chỗ cần thì dừng, tinh chỉnh bằng jog wheel hoặc phím mũi tên trái/phải (từng khung hình).
3. I đặt In, O đặt Out (hoặc nút Mark In / Mark Out).
4. Nhìn timecode góc trên trái source viewer để biết độ dài đoạn đã chọn.

Lưu ý:
- Options (…) > Show Audio Waveform in Source Clip để thấy khoảng lặng; Show Audio Waveforms Zoomed In để cắt sát giữa hai từ, ví dụ khi người nói lắp.
- Với cảnh nói, đặt Out trước khi người nói chớp mắt hoặc liếc đi, cắt sẽ sạch hơn.
- In tính từ đầu khung hình, Out tính tới cuối khung hình, nên đoạn ngắn nhất là 1 khung. (tr. PDF 45–51, 53, 63–64, 84)

### Xoá In/Out

| Xoá | Menu | Mac | Windows |
|---|---|---|---|
| In | Mark > Clear In | Option-I | Alt-I |
| Out | Mark > Clear Out | Option-O | Alt-O |
| Cả hai | Mark > Clear In and Out | Option-X | Alt-X |

(tr. PDF 85)

### Điều khiển phát lại với J K L

| Phím | Việc |
|---|---|
| Spacebar | Phát / dừng |
| J / K / L | Phát lùi / dừng / phát tới |
| L hoặc J hai lần | Nhanh gấp đôi; bấm tiếp tăng dần, tối đa 64x |
| Giữ K, chạm L hoặc J | Tới / lùi 1 khung |
| Giữ K và giữ L hoặc J | Tới / lùi nửa tốc độ |

(tr. PDF 52)

### Các kiểu đưa clip vào timeline
Kéo clip từ source viewer sang timeline viewer rồi **khoan thả**: hiện bảng overlay gồm Insert, Overwrite, Replace, Fit to Fill, Place on Top, Append at End, Ripple Overwrite. Sách phần này chỉ dạy năm kiểu dưới.

| Kiểu | Kết quả | Dùng khi | Phím |
|---|---|---|---|
| Overwrite (mặc định) | Đè lên đoạn nằm từ playhead | Nối tiếp, thay phần đuôi thừa | F10 |
| Insert | Chèn vào, đẩy các clip sau lùi ra | Thêm cảnh vào đầu/giữa mà không mất gì | sách không nêu ở phần này |
| Append at End | Nối vào cuối timeline | Thêm cảnh kết, bất kể playhead ở đâu | sách không nêu ở phần này |
| Place on Top | Đặt lên track trên, tự tạo track nếu thiếu | B-roll, logo, chữ, nhạc | F12 |
| Replace | Đổi clip đang có, căn theo hai playhead | Đổi take, đổi cảnh | F11 |

- Kéo thẳng xuống timeline cũng được nhưng dễ tạo nhầm track hoặc để hở; sai thì Command-Z / Ctrl-Z.
- Overwrite không làm mất dữ liệu: vẫn trim kéo lại phần đã bị đè. (tr. PDF 51, 59–62, 65, 69–70, 75–77, 114–117)

### Phím F trên máy Mac
- macOS giữ một số phím F cho hệ thống. System Settings > Keyboard > Keyboard Shortcuts > Function Keys: bật dùng F1, F2... như phím chức năng chuẩn.
- Cùng chỗ đó, Mission Control: bỏ chọn Show Desktop vì nó chiếm F11 (phím Replace).
- Không muốn đổi thì giữ thêm fn khi bấm phím F. (tr. PDF 62, 118)

### Đổi thứ tự clip trên timeline
- Tên gọi: Shuffle Insert hoặc Swap Insert. Clip đổi chỗ với clip kế bên, không để lại khoảng hở.
- Edit > Swap Clips Towards Left: Shift-Command-, / Shift-Ctrl-,
- Edit > Swap Clips Towards Right: Shift-Command-. / Shift-Ctrl-.
- Chọn nhiều clip cùng lúc cũng được. (tr. PDF 65–66)

### Zoom timeline

| Chế độ | Hiển thị | Dùng khi |
|---|---|---|
| Full Extent Zoom | Toàn bộ timeline | Nhìn tổng thể, nhảy vị trí |
| Detail Zoom | Cận quanh playhead | Chọn điểm cắt, trim |
| Custom Zoom | Tự chỉnh bằng thanh trượt | Mức zoom riêng |

- Giữ Option (Mac) / Alt (Windows) và cuộn chuột để zoom quanh playhead.
- Command-= / Ctrl-= phóng to, Command-- / Ctrl-- thu nhỏ, Shift-Z bật/tắt vừa khung timeline.
- Chiều cao track: Timeline View Options, hoặc giữ Shift rồi cuộn trên vùng video hay vùng audio. (tr. PDF 58)

### Nhịp lời nói: chừa khoảng thở
- Cắt lời sát nhau nghe gấp và không tự nhiên; người xem cũng cần chút thời gian để hiểu ý vừa nghe.
- Cách tạo khoảng thở chính xác:
  1. Đặt playhead trên clip cần đẩy.
  2. Y chọn mọi clip từ đó về sau trên track (Timeline > Select Clips > Forward on Track). Nhiều track thì Option-Y / Alt-Y.
  3. Gõ `+200` rồi Enter để đẩy 2 giây, `+100` là 1 giây. Số đi theo dạng giây + khung hình (hai chữ số cuối là khung).
  4. Bấm chỗ trống để bỏ chọn.
- Ví dụ trong sách xen kẽ khoảng 1–2 giây, chỉ là số tạm, sau đó tinh chỉnh bằng ripple.
- Khoảng hở nhìn trống lúc này là bình thường, B-roll sẽ che. (tr. PDF 70–73)

### Phủ B-roll lên lời nói (painting)
- B-roll làm hai việc: minh hoạ lời nói và che chỗ nhảy hình (jump cut) cùng khoảng hở.
- Cách làm (3-point edit; tên gọi này là ngoài sách):
  1. Trên **timeline**, đặt In/Out quanh đoạn cần phủ.
  2. Ở source viewer, chỉ đặt In tại lúc hành động bắt đầu.
  3. F12 (Place on Top). Clip tự lấp đúng khoảng đã đánh dấu, lên track trên.
  4. Playhead tự đứng cuối clip vừa thêm, bấm I là nối tiếp được cảnh sau.
- Nhảy nhanh tới chỗ hở: Playback > Next > Gap hoặc Playback > Previous > Gap.
- Mẹo chọn In: lấy lúc nhân vật đang chuyển động (bước chân, sắp nhảy), hình vào sẽ có đà. (tr. PDF 73–82)

### Chỉ lấy hình, không lấy tiếng
- Cách 1: kéo biểu tượng video-only trên source viewer sang overlay. Chỉ áp dụng khi kéo chuột.
- Cách 2: tắt ô destination A1 ở đầu track audio, rồi dùng phím tắt như thường. Hợp khi thêm nhiều clip liên tiếp.
- Bẫy: nhớ bật lại A1 trước khi thêm nhạc hay clip cần tiếng, nếu không sẽ không có âm thanh. (tr. PDF 79–81, 90)

### Backtiming: canh theo điểm kết
- Dùng khi quan trọng là cảnh **kết thúc** đúng khoảnh khắc nào, không phải bắt đầu ở đâu.
- Timeline đặt cả In và Out; source chỉ đặt Out (không có In). Hai Out được khớp nhau, phần đầu tự tính ngược.
- Nếu source đã có sẵn In thì xoá trước (Option-I / Alt-I).
- Ví dụ hợp: cảnh máy dài mà chỉ cần khoảnh khắc cuối. (tr. PDF 84–89)

### Thêm nhạc
- Home về đầu, bật A1, mở tệp nhạc (source viewer tự sang chế độ Audio Track), F12 để nhạc vào track audio mới.
- Hạ tạm âm lượng bằng đường trắng mảnh trên clip, khoảng -18 dB lúc dựng thô để không lấn lời. Giữ Shift khi kéo để chỉnh mịn. Mức này còn chỉnh lại ở bài 3.
- Lời cho người xem biết thông tin, nhạc quyết định cảm xúc: chọn nhạc sai làm lệch cả thông điệp. (tr. PDF 89–91)

## Bài 2: Tinh chỉnh bản dựng

### Phân bổ thời gian
- Sách gợi ý quy tắc 80/20: dựng thô nhanh, chiếm khoảng 20% thời gian mà được 80% việc; phần còn lại (trim, âm thanh, đồ hoạ) ngốn 80% thời gian. (tr. PDF 94)

### Nhân bản timeline trước khi sửa lớn
- Timeline > Find Current Timeline in Media Pool, rồi chuột phải > Duplicate Timeline.
- Bản nhân có chữ copy; nhân tiếp thì copy 1, copy 2... Có thể đổi thành v1, v2.
- Xem giờ tạo: nút "I" góc dưới phải thumbnail, hoặc cột Date Modified trong List View. (tr. PDF 95–97)

### Khôi phục bản sao lưu timeline
- Resolve tự sao lưu timeline khi làm việc.
- Chuột phải timeline > Restore Timeline Backup > chọn mốc giờ. Bản khôi phục thành timeline mới có chữ Backup, **không đè** bản hiện tại.
- Không thấy mục này: chưa có bản sao lưu nào; sửa vài thứ rồi thử lại sau ít phút. Nhịp sao lưu chỉnh trong User Preferences (bài 7). (tr. PDF 97–98)

### Tắt timeline không dùng
- Chuột phải > Disable Timeline(s): thumbnail thành hình mắt gạch chéo, không mở được, không hiện trong danh sách ở timeline viewer. Bật lại bằng Enable Timeline(s).
- Tránh mở nhầm bản cũ mà không phải xoá. (tr. PDF 98–99)

### Hai chế độ: Selection và Trim Edit
- Selection mode: dời clip, kéo dài/ngắn từng clip. Clip khác đứng yên nên dễ để lại khoảng hở.
- Trim Edit mode (phím T, nút chuyển đỏ): ripple, slip, slide. Con trỏ đổi việc theo chỗ bạn đặt chuột.
- Mọi kiểu trim đều làm được trên nhiều clip hoặc nhiều điểm cắt cùng lúc, bằng chuột hoặc phím.
- Khung viền trắng khi trim là handles: phần footage còn dư ngoài đoạn đang dùng. (tr. PDF 100–103)

### So sánh các kiểu trim

| Kiểu | Đặt chuột ở đâu | Thay đổi gì | Tổng độ dài timeline | Dùng khi |
|---|---|---|---|---|
| Kéo mép (Selection) | Mép clip | Độ dài một clip | Không đẩy clip khác | Lấp hoặc cắt bớt tại chỗ |
| Roll (cả hai chế độ) | Giữa điểm cắt | Clip trước dài ra, clip sau ngắn đi (hoặc ngược lại) | Giữ nguyên | Dời điểm cắt |
| Ripple (Trim Edit) | Một phía của điểm cắt | Độ dài một bên, mọi thứ sau đó dời theo | Đổi | Chỉnh nhịp, khoảng thở |
| Slip (Trim Edit) | Thân giữa clip | Nội dung bên trong, vị trí và độ dài giữ nguyên | Giữ nguyên | Đổi khoảnh khắc hiển thị |
| Slide (Trim Edit) | Thanh tên clip (phần dưới) | Vị trí clip, hai clip hai bên bù vào | Giữ nguyên | Dời cảnh giữa hai cảnh |

(tr. PDF 100–114)

### Slip và khớp hành động
- Kéo thân clip trong Trim Edit mode. Viewer hiện 4 khung: trên là khung đầu và khung cuối của clip đang slip; dưới là khung cuối clip trước và khung đầu clip sau.
- Dùng 4 khung đó để khớp động tác qua điểm cắt: ví dụ cả hai cảnh cùng ở tư thế chân trái bước tới.
- Thường phải phối hợp: trim xong mép rồi mới slip lại cả hai cảnh. (tr. PDF 102–105)

### Roll
- Rê vào giữa điểm cắt cho hiện biểu tượng roll, bấm để chọn hai phía (outgoing là clip trước, incoming là clip sau), rồi kéo.
- Hợp khi một cảnh hơi ngắn so với cảnh bên cạnh mà không muốn đổi tổng thời lượng. (tr. PDF 106–107)

### Split edit: J-cut và L-cut
- Hình và tiếng cắt ở hai thời điểm khác nhau, câu chuyện liền mạch hơn cắt cùng lúc.

| Kiểu | Người xem cảm nhận | Cách roll điểm cắt hình |
|---|---|---|
| J-cut | Nghe tiếng cảnh sau trước khi thấy hình | Sang phải so với điểm cắt tiếng |
| L-cut | Thấy hình cảnh sau khi tiếng cảnh trước còn chạy | Sang trái |

- Thao tác: tắt Linked Selection trên thanh công cụ timeline, chọn điểm cắt hình, roll khoảng 15 khung (ví dụ trong sách), rồi **bật lại** Linked Selection.
- Linked Selection: Shift-Command-L / Shift-Ctrl-L. Clip liên kết có biểu tượng mắt xích trước tên. (tr. PDF 107–110)

### Ripple và bẫy lệch lớp
- Khoảng hở cũng ripple được: chọn mép khoảng hở rồi kéo.
- Clip ở track trên bắt đầu **trước** điểm ripple sẽ không dời hay dài theo, nên có thể hở hình ở chỗ khác.
- Xử lý: Command-click / Ctrl-click chọn thêm mép clip track trên, rồi kéo cả hai điểm cùng lúc.
- Ripple đầu clip ở track trên cũng đẩy mọi clip bắt đầu sau điểm đó, kể cả lời ở track dưới.
- Xem danh sách bước đã làm: Edit > History > Open History Window. (tr. PDF 109–112)

### Slide và snapping
- Trong Trim Edit mode, kéo ở thanh tên clip. Hai khung dưới của viewer đổi theo, chính là clip hai bên.
- N tắt snapping. Bấm N giữa lúc đang kéo thì chỉ tắt tạm, thả chuột là tự bật lại.
- Đây là kiểu trim ít dùng nhất. (tr. PDF 112–114)

### Replace edit: đổi take, đổi cảnh
- Căn theo **playhead nguồn khớp playhead timeline**, không theo In/Out của source (In/Out ở source bị bỏ qua hoàn toàn).
- Cách làm:
  1. Đặt playhead timeline ở khoảnh khắc mốc (ví dụ đầu câu nói).
  2. Đặt playhead source ở đúng khoảnh khắc tương ứng trong take mới.
  3. Chỉnh destination đúng track, tắt A1 nếu chỉ đổi hình.
  4. F11, nút Replace Clip, hoặc overlay Replace.
- Có In/Out trên **timeline** thì chỉ thay đúng khoảng đó; playhead được phép nằm ngoài khoảng này, Resolve tự tính độ lệch.
- Take mới nói chậm hơn thì phải ripple phần đuôi sau khi thay. (tr. PDF 114–122)

### Track và destination control
- Thêm track: chuột phải đầu track > New Track (sách có chỗ gọi là Add Tracks; video thêm phía trên, audio thêm phía dưới); nhiều track một lần thì Add Tracks.
- Destination control là ô V1/A1 ở đầu track cho biết clip mới rơi vào đâu. Muốn dựng vào Video 2 thì bấm ô V2 để ô V1 đỏ chuyển lên đó.
- Các lệnh đổi đích: Timeline > Track Destination Selection.
- Đổi thứ tự track: chuột phải > Move Track Up/Down, hoặc Index > tab Tracks rồi kéo. Không kéo trực tiếp đầu track trên timeline được. (tr. PDF 118–121, 197, 205)

### Marker
- M thêm marker cho clip nguồn, clip trên timeline, hoặc cả timeline. Double-click marker để đổi tên, màu, ghi chú, keyword.
- Shift-Down Arrow tới marker kế, Shift-Up Arrow về marker trước. (tr. PDF 116)

### Giật khi phát: Render Cache
- Nhìn đèn báo GPU và tốc độ khung trên viewer: xanh là đủ thời gian thực, đỏ là máy không kịp. Hay gặp ở đoạn nhiều lớp màu, hiệu ứng, chữ.
- Playback > Render Cache:

| Lựa chọn | Hành vi |
|---|---|
| Off | Không cache, luôn cố phát trực tiếp |
| Smart | Tự cache hiệu ứng nặng và định dạng khó giải mã; dễ dùng nhất |
| User | Bạn chỉ định clip; chữ và hiệu ứng Fusion vẫn tự cache |

- Đổi vòng ba chế độ: Option-R / Alt-R.
- Ép cache một clip: chuột phải > Render Cache Color Output.
- Dọn: Playback > Delete Render Cache > All, Unused hoặc Selected Clips. (tr. PDF 123)

### Inspector: chọn đúng clip
- Mở bằng nút Inspector góc trên phải; nút Expand cho nó cao hết màn hình.
- Không chọn clip nào thì Inspector lấy clip **trên cùng** tại playhead. Đang chọn clip thì clip được chọn thắng.
- Bẫy: chỉnh mà không thấy đổi thì xem tên clip ở đầu Inspector, bấm chỗ trống để bỏ chọn, và để playhead trên đúng clip.
- Mũi tên lên/xuống chỉnh giá trị trong ô đang chọn. Thanh trượt có trần; muốn vượt thì kéo hoặc gõ thẳng vào ô số.
- Màn hình nhỏ hơn 1920x1080: Resolve tự chuyển sang một viewer. Source viewer không mất, nó dùng chung chỗ với timeline viewer. (tr. PDF 127–129, 143, 161)

### Đổi khung hình (zoom, vị trí, xoay)
- Dùng để sửa khung quay lệch, hoặc phóng cận để nhấn câu quan trọng và tạo đa dạng cỡ cảnh từ một góc máy.
- Trên viewer: nút Transform Mode hoặc View > Viewer Overlay > Transform, kéo góc để đổi cỡ. Xong thì tắt overlay (Toggle On/Off).
- Hoặc nhập số ở Zoom, Position, Rotation trong Inspector.
- Cuộn chuột trên viewer chỉ zoom **khung xem**, không đổi clip. Z đưa hình về vừa viewer.
- Trackpad: Option / Alt + cuộn hai ngón để zoom khung xem. Nút giữa chuột để kéo khung xem.
- Muốn đẩy cảnh theo thời gian thì dùng Dynamic Zoom hoặc keyframe. (tr. PDF 124–127)

### Đổi tốc độ clip
- Inspector > Speed Change > Change Speed percent. Dưới 100% là chậm, trên 100% là nhanh (ví dụ sách dùng 40%). Mũi tên Direction chọn chiều phát.
- Clip có biểu tượng riêng trên timeline sau khi đổi tốc độ. (tr. PDF 127, 129–131)

### Chống rung
- Đặt playhead trên clip, Inspector > Stabilization > Stabilize, chờ phân tích rồi xem lại.
- Còn rung thì tăng Smooth (ví dụ khoảng 0.900) và **bấm Stabilize lại** mới có tác dụng.
- Ảnh trong sách cho thấy: Mode Perspective, Zoom bật, Cropping Ratio 0.500, Strength 1.000.
- Kết quả liên thông với Tracker ở trang Color, qua đó tinh chỉnh tiếp được. (tr. PDF 131–133)

### Chuyển cảnh
- Chọn điểm cắt, Option-T / Alt-T thêm chuyển cảnh chỉ cho hình (Timeline > Add Video Only Transition). Mặc định Cross Dissolve 1 giây.
- Chọn chuyển cảnh để chỉnh Transition Type và Duration trong Inspector. Phím `/` xem trước đoạn quanh đó.
- Chọn nhiều điểm cắt bằng Command-click / Ctrl-click rồi áp một lần.
- Kho: Effects > Toolbox > Video Transitions, rê chuột qua biểu tượng để xem thử, kéo vào điểm cắt.
- Lưu kiểu riêng: chuột phải chuyển cảnh > Create Transition Preset; preset nằm trong nhóm User.
- Đặt làm mặc định: chuột phải preset > Set As Standard Transition (biểu tượng có dấu đỏ). Trả về cũ: làm tương tự với Cross Dissolve.
- Xoá preset: chuột phải > Delete Transition Preset. (tr. PDF 133–139)

### Lỗi thiếu handles khi thêm chuyển cảnh
- Chuyển cảnh cần footage dư hai bên. Chuyển cảnh 1 giây căn giữa dùng thêm nửa giây của mỗi clip.
- Thiếu thì hiện hộp thoại: Cancel, Trim Clips (rút ngắn bản dựng, thường không nên) hoặc Skip Clips.
- Cách xử lý khác là đổi căn lề:

| Căn lề | Cách chọn | Hợp khi |
|---|---|---|
| Giữa điểm cắt | Chọn cả hai phía | Hai clip đều dư |
| Bắt đầu tại điểm cắt | Chọn một phía | Clip sau không có handles |
| Kết thúc tại điểm cắt | Chọn một phía | Clip trước không có handles |

- Đổi sau trong Inspector, chuột phải chuyển cảnh, hoặc kéo từ Effects Library thả lệch trái/phải điểm cắt. (tr. PDF 139–140)

### Bộ lọc hình (Open FX)
- Effects > Open FX > Filters, chia nhóm (Resolve FX Blur, Key, Light, Stylize...). Rê chuột để xem thử, double-click hoặc kéo vào clip để áp.
- Clip có bộ lọc hiện nhãn FX; tham số ở tab Effects của Inspector; nút đỏ Enable bật/tắt để so trước/sau.
- Bộ lọc nặng về chỉnh màu ít có ở đây vì đã có trang Color riêng.
- Ví dụ Vignette (nhóm Resolve FX Film Emulation), làm tối rìa để dồn mắt vào giữa: hạ Softness về 0 để thấy rõ hình dạng, chỉnh Size (khoảng 0.9) và Anamorphism (khoảng 1.4), rồi trả Softness lên khoảng 0.35. (tr. PDF 141–144)

### Paste Attributes: chép hiệu ứng sang clip khác
1. Chọn clip mẫu, Command-C / Ctrl-C.
2. Chọn một hay nhiều clip đích, Option-V / Alt-V (Edit > Paste Attributes).
3. Chỉ tích thuộc tính cần chép (Plugins là bộ lọc/hiệu ứng), Apply.

Bẫy: với audio, Volume và Plugins cùng được tích sẵn. Chỉ muốn chép hiệu ứng thì bỏ Volume, nếu không sẽ đè mức âm lượng đã chỉnh riêng. (tr. PDF 144–145, 182–184)

### Bộ lọc chỉ có ở bản Studio
- Bản miễn phí vẫn xem thử và áp được các bộ lọc Studio, nhưng hình có watermark. Mở cùng dự án trong DaVinci Resolve Studio thì watermark mất. (tr. PDF 146, 165)

### Logo và ảnh tĩnh
- Ảnh tĩnh mặc định dài 5 giây, trim ngắn dài tuỳ ý. Đổi mặc định: User Preferences > Editing > Standard still duration.
- Dùng PNG có kênh alpha để nền trong suốt. Kiểm tra: Timeline View Options > Viewer Background > Checkerboard (xong trả về Black).
- Muốn logo kết thúc cùng cảnh nền: ' (dấu nháy đơn) nhảy tới khung cuối clip, O đặt Out trên timeline, rồi F12. Đó là backtiming.
- Fade: kéo tay cầm ở góc trên đầu/cuối clip (ví dụ 12 khung). Gọn hơn thêm cross dissolve khi clip nằm trên lớp khác.
- Logo chìm vào nền sáng: thêm Drop Shadow (Open FX > Filters > Resolve FX Stylize). Sách dùng Drop Distance khoảng 0.020, Blur khoảng 0.40 cho bóng gọn. (tr. PDF 147–152)

### Dynamic Zoom: cho ảnh tĩnh chuyển động
- Inspector > Video > bật Dynamic Zoom; Dynamic Zoom Ease chọn Ease Out để dừng nhẹ ở cuối.
- Chỉnh khung: menu Transform Mode trên viewer > Dynamic Zoom, hoặc View > Viewer Overlay > Dynamic Zoom. Khung xanh lá là lúc bắt đầu, khung còn lại (đỏ trong ảnh sách) là lúc kết thúc.
- Nhanh hơn keyframe nhưng ít kiểm soát hơn (keyframe ở bài 10). (tr. PDF 152–155)

### Chữ bằng Fusion Titles
- Effects > Titles, nhóm Fusion Titles; rê chuột xem thử.
- Kéo thẳng vào timeline được, nhưng mở trong source viewer rồi F12 thì chính xác hơn vì tuân theo In/Out và playhead.
- Double-click chữ trên timeline mở Inspector: sửa nội dung, cỡ, khoảng cách chữ, màu. Tab Settings chỉnh vị trí cả khối (ví dụ Y âm để hạ xuống).
- Kéo Spacing để hai dòng chữ dài bằng nhau; dùng lại một mã màu cho chữ và đường kẻ để đồng bộ.
- Vùng an toàn: menu Safe Area Guides trên timeline viewer > bật Title; giữ chữ trong khung trong. Khung này theo chuẩn phát sóng, không phải vùng nút bấm của TikTok/Reels (ý sau là ngoài sách).
- Cảnh kết: fade out cả chữ lẫn nền, và trim nền khớp điểm hết nhạc. (tr. PDF 155–163)

## Bài 3: Âm thanh và xuất nhanh

### Thứ tự trộn âm
1. Lời nói trước, vì khán giả không nghe được lời thì mất luôn nội dung.
2. Cân đều các đoạn lời: normalize, rồi keyframe.
3. Khử ồn nếu cần.
4. Tiếng hiện trường (SOT, tiếng thu cùng máy quay).
5. Nhạc, hạ khi có lời và nâng khi trống.
6. Nghe lại toàn bộ.

(tr. PDF 167–192)

### Bố trí màn hình để làm âm thanh
- Đóng Media Pool, mở Mixer (góc trên phải), bật Single-Viewer Mode, vào Timeline View Options thu track video và phóng track audio.
- Lưu lại: Workspace > Layout Preset > Save Layout Preset.
- Mute track nhạc khi đang cân lời. (tr. PDF 168–170)

### Normalize âm lượng
- Mục đích: đưa các clip lệch nhau về cùng một mốc xuất phát. **Không** phải bước chỉnh cuối.
- Selection mode, chọn các clip, chuột phải > Clip Operations > Normalize Audio Levels.

| Thông số | Ý nghĩa |
|---|---|
| Normalization Mode | Sample Peak, True Peak, hoặc các chuẩn loudness quốc tế (loudness cân theo cảm nhận của tai) |
| Target Level | Mặc định -9 dBFS với đỉnh, hợp làm điểm khởi đầu cho lời nói |
| Set Level: Relative | Coi mọi clip như một, cộng trừ cùng một lượng. Hợp khi thu đều nhau |
| Set Level: Independent | Tính riêng từng clip. Hợp phỏng vấn, thu ngoài hiện trường lúc to lúc nhỏ |

- -9 dBFS không phải luật bắt buộc; đặt mức khác tuỳ bài.
- Đang bật Linked Selection cũng không sao, lệnh chỉ tác động audio.
- Bẫy: normalize theo đỉnh chỉ khớp chỗ to nhất. Người nói thường mở đầu mạnh rồi nhỏ dần, nên phần sau vẫn nhỏ (trong ví dụ thấp hơn khoảng 6 dB) và phải chỉnh tiếp bằng keyframe.
- Chuẩn loudness khi giao bài học ở bài 10. (tr. PDF 171–175, 205)

### Keyframe âm lượng
- Option-click (Mac) / Alt-click (Windows) lên đường âm lượng để thêm keyframe.
- Muốn đổi mức một đoạn: 2 keyframe ở chỗ chuyển (đoạn giữa hai điểm là dốc), rồi kéo phần sau. Giữ Shift để chỉnh mịn.
- Muốn nâng một khúc giữa rồi trả về: 4 keyframe, hai cho mỗi đầu.
- Ví dụ tính: sau normalize clip đang ở -3 dB, phần sau nhỏ hơn 6 dB, vậy kéo phần sau lên +3 dB.
- Bẫy: nhìn sóng để đặt điểm nhưng quyết định bằng tai. Phóng cao track bằng Shift-cuộn để thấy sóng rõ. (tr. PDF 175–178)

### Bỏ tiếng động lạ giữa câu
- Đặt keyframe hai bên tiếng động và một keyframe ngay đỉnh, kéo điểm giữa xuống tới khi không còn nghe.
- Chỉ dùng được khi tiếng động nằm ở khoảng lặng, không trùng lời (suy ra từ ví dụ trong sách). (tr. PDF 178–179)

### Khử ồn bằng Fairlight FX
- Nâng âm lượng lời cũng nâng tiếng xì nền, nghe rõ nhất lúc không nói. Có nhạc phủ thì đôi khi không cần khử.
- Effects > Audio FX > Fairlight FX > kéo Noise Reduction vào clip > chọn Auto Speech Mode > nghe lại.
- Mở lại bảng chỉnh: chọn clip, Inspector > Effects > nút Custom.
- Áp cho mọi clip lời: Paste Attributes, bỏ tích Volume.
- Chế độ thủ công sách không dạy ở đây, dẫn sang User Manual. (tr. PDF 179–184)

### Fade và chuyển tiếng
- Fade đầu/cuối: kéo tay cầm trên clip audio (ví dụ khoảng 1 giây cho tiếng hiện trường).
- Nối hai clip: chọn điểm cắt, Shift-T (Timeline > Add Audio Only Transition).

| Loại | Đường cong | Dùng khi |
|---|---|---|
| Cross Fade 0 dB (mặc định) | Tuyến tính | Có thể hụt nhẹ âm lượng ở giữa |
| Cross Fade +3 dB | Đầu fade chậm hơn (constant power) | Nối nhạc hoặc tiếng động với nhau |
| Cross Fade -3 dB | Đầu fade nhanh hơn | Cho nhạc tắt hẳn |

- Đổi loại trong Inspector; Fade In và Fade Out trộn loại khác nhau được. Điểm ở giữa đường fade cho nắn độ cong.
- Chọn loại nào là do tai nghe. Lưu preset và đặt mặc định giống chuyển cảnh hình.
- Mẹo: tắt Linked Selection, roll tiếng vào sớm khoảng 12 khung và ra trễ khoảng 12 khung so với hình, cảnh nối mềm hơn. Xong nhớ bật lại. (tr. PDF 184–189)

### Chỉnh theo clip hay theo track
- Mỗi clip lệch riêng: kéo đường âm lượng trên clip.
- Cả track to/nhỏ quá: kéo fader trong Mixer (double-click để về 0 dB).
- Làm clip trước, track sau. (tr. PDF 185–187)

### Hạ nhạc dưới lời (ducking)
Mức **âm lượng clip nhạc** trong ví dụ của sách (không phải LUFS hay mức đo trên đồng hồ):

| Tình huống | Mức |
|---|---|
| Dựng thô, để tạm | khoảng -18 dB |
| Khi đang có lời | khoảng -22 dB |
| Đoạn mở đầu trước lời | khoảng -12 dB |
| Khoảng nghỉ giữa hai câu | khoảng -15 dB |

- Quy trình: đặt mức nền dưới lời trước, rồi thêm keyframe nâng nhạc ở từng khoảng trống. Đặt điểm theo **sóng tiếng**, không theo mép clip.
- `/` nghe lại nhanh quanh playhead; coi nhạc nâng lên có át tiếng hiện trường không.
- Con số phụ thuộc bản nhạc, nên dùng làm điểm khởi đầu. Bài 8 có cách ducking khác. (tr. PDF 91, 190–192)

### Thu lời trực tiếp (Voiceover)
1. Chọn bin sẽ chứa bản thu, đặt playhead ở chỗ bắt đầu.
2. Timeline > Record Voiceover, hoặc nút Voiceover đầu timeline.
3. Đặt File Name, chọn Audio Input (micro), Record Track để Auto cho Resolve tự chọn track.
4. Options (…) > Mute Timeline Audio While Recording để loa không lọt vào micro.
5. Record, chờ đếm ngược, đọc. Record lần nữa hoặc Esc để dừng.

Lưu ý:
- Mặc định thu mono; micro stereo thì bật Stereo Input.
- Thu lại sẽ thay clip trên timeline, nhưng mọi take vẫn còn trong bin.
- Thu xong: trim, normalize, khử ồn nếu cần. (tr. PDF 193–196)

### Xem lại toàn màn hình
- Workspace > Viewer Mode > Cinema Viewer, hoặc Command-F / Ctrl-F. Esc để thoát.
- Home và J K L vẫn dùng được. Xem như khán giả để bắt lỗi trước khi xuất. (tr. PDF 198–199)

### Quick Export
- Nút Quick Export góc trên phải, hoặc File > Quick Export. Xuất timeline đang mở.
- Preset thấy trong sách: H.264 Master, H.264 HyperDeck, H.265 Master, ProRes 422 HQ, YouTube, Vimeo, TikTok, Presentations, Dropbox.
- Khung phải tóm tắt tệp sẽ xuất. Dự án mẫu hiện 1920x1080, H.264, 23.976 fps, AAC stereo.
- Có hai đường:
  - Đăng thẳng: chọn nền tảng, Sign In, cấp quyền trong trình duyệt, tích Upload Directly, điền tiêu đề, quyền riêng tư, mô tả (sách minh hoạ bằng YouTube).
  - Xuất tệp: chọn H.264 Master, đổi tên nếu muốn, Export, chọn thư mục. Preset này có ô giới hạn bitrate (Limit data rate).
- Tên tệp mặc định là tên timeline.
- Quản lý tài khoản: DaVinci Resolve > Preferences > Internet Accounts.
- Cần tuỳ chỉnh sâu hoặc khung dọc: trang Deliver và bài 10. (tr. PDF 199–203)

## Dẫn nhập chỉnh màu (trước bài 4)

### Vì sao cần chỉnh màu
- Câu hỏi đúng không phải "clip có ổn không" mà "clip có thể đẹp hơn không". Correction thiên về sửa lỗi, grading thiên về nâng chất; thực tế hai từ dùng lẫn.
- Màu định hướng cảm xúc: lạnh và ấm gợi khác nhau, nhưng nghĩa cụ thể tuỳ câu chuyện, không có công thức cố định.
- Không cần tái hiện thực tế y hệt; kể cả phim tài liệu cũng là lựa chọn chủ quan. (tr. PDF 206–208)

### Mục tiêu khi chỉnh màu
1. Chuyển footage raw/log thành hình xem được: camera raw controls, DaVinci Resolve color management (RCM), hoặc LUT.
2. Đưa mỗi clip về đúng sáng, tương phản, cân bằng màu.
3. Giữ tín hiệu trong giới hạn nơi phát; kiểm bằng scopes: Waveform, Parade, Vectorscope, Histogram.
4. Cân các cảnh khớp nhau, để cả đoạn như cùng chỗ cùng lúc.
5. Sau cùng mới thêm look (sách không đặt thành luật, đây là thứ tự trình bày).

Raw và log giữ nhiều dữ liệu nên chỉnh mạnh được; footage máy phổ thông nén nhiều thì biên chỉnh hẹp hơn. (tr. PDF 209–212)

### Luyện mắt
- Xem phim, quảng cáo, MV, tạp chí, tranh, thiên nhiên; thử đoán look đó chỉnh bằng công cụ nào. (tr. PDF 209)

## Lỗi hay gặp, tra nhanh

| Hiện tượng | Nguyên nhân thường gặp | Xử lý | Trang PDF |
|---|---|---|---|
| Media offline, nút Relink đỏ | Tệp bị dời | Relink Media > Locate | 31–34 |
| Thêm clip không có tiếng | Ô A1 đang tắt | Bấm lại A1 | 80, 90 |
| F11 không chạy trên Mac | Show Desktop chiếm phím | Tắt trong Mission Control | 62, 118 |
| Trim chỉ ăn hình hoặc chỉ ăn tiếng | Linked Selection đang tắt | Shift-Command-L / Shift-Ctrl-L | 108–110 |
| Mất source viewer | Màn hình nhỏ, về một viewer | Double-click clip trong media pool | 128 |
| Chỉnh Inspector nhầm clip | Đang chọn clip khác | Bỏ chọn, xem tên clip | 129 |
| Không thêm được chuyển cảnh | Thiếu handles | Trim chừa dư hoặc đổi căn lề | 139–140 |
| Hình có watermark | Bộ lọc của bản Studio | Gỡ bộ lọc hoặc dùng Studio | 146 |
| Phát giật | GPU không kịp | Render Cache > Smart | 123 |
| Tăng Smooth mà không đổi | Chưa phân tích lại | Bấm Stabilize lần nữa | 132 |
| Dán hiệu ứng làm lệch âm lượng | Volume được tích sẵn | Bỏ tích Volume | 183 |

## Phím tắt gặp trong phần này

Áp dụng với bộ phím DaVinci Resolve mặc định.

| Việc | Mac | Windows | Trang PDF |
|---|---|---|---|
| Thoát Resolve | Command-Q | Ctrl-Q | 23 |
| Bin mới | Shift-Command-N | Shift-Ctrl-N | 39 |
| Timeline mới | Command-N | Ctrl-N | 40 |
| Phát / dừng | Spacebar | Spacebar | 46 |
| Lùi / dừng / tới | J / K / L | J / K / L | 52 |
| Từng khung | Left / Right Arrow | Left / Right Arrow | 50 |
| Đầu / cuối | Home / End (laptop: fn-Left / fn-Right) | Home / End | 45 |
| Điểm cắt kế tiếp | Down Arrow | Down Arrow | 72, 84 |
| Khung cuối của clip | ' | ' | 147 |
| Đặt In / Out | I / O | I / O | 51 |
| Xoá In / Out / cả hai | Option-I / Option-O / Option-X | Alt-I / Alt-O / Alt-X | 85 |
| Audio Scrubbing | Shift-S | Shift-S | 44 |
| Đổi source / timeline | Q | Q | 54 |
| Overwrite | F10 | F10 | 62 |
| Replace | F11 | F11 | 121 |
| Place on Top | F12 | F12 | 77 |
| Undo | Command-Z | Ctrl-Z | 51 |
| Đổi chỗ clip sang trái | Shift-Command-, | Shift-Ctrl-, | 66 |
| Đổi chỗ clip sang phải | Shift-Command-. | Shift-Ctrl-. | 66 |
| Chọn clip về sau, một track | Y | Y | 71 |
| Chọn clip về sau, mọi track | Option-Y | Alt-Y | 71 |
| Zoom timeline to / nhỏ | Command-= / Command-- | Ctrl-= / Ctrl-- | 58 |
| Zoom timeline bằng chuột | Option-cuộn | Alt-cuộn | 58 |
| Timeline vừa khung | Shift-Z | Shift-Z | 58 |
| Chiều cao track | Shift-cuộn | Shift-cuộn | 58 |
| Trim Edit mode | T | T | 102 |
| Snapping | N | N | 113 |
| Linked Selection | Shift-Command-L | Shift-Ctrl-L | 110 |
| Thêm marker | M | M | 116 |
| Marker kế / trước | Shift-Down / Shift-Up | Shift-Down / Shift-Up | 116 |
| Đổi chế độ Render Cache | Option-R | Alt-R | 123 |
| Hình vừa viewer | Z | Z | 126 |
| Cuộn ngang viewer | Command-Shift-cuộn | Ctrl-Shift-cuộn | 125 |
| Cuộn dọc viewer | Command-cuộn | Ctrl-cuộn | 125 |
| Chuyển cảnh chỉ hình | Option-T | Alt-T | 133 |
| Chuyển tiếng chỉ audio | Shift-T | Shift-T | 185 |
| Xem trước quanh playhead | / | / | 134, 191 |
| Copy | Command-C | Ctrl-C | 144 |
| Paste Attributes | Option-V | Alt-V | 145 |
| Keyframe âm lượng | Option-click | Alt-click | 176 |
| Kéo âm lượng mịn | giữ Shift | giữ Shift | 91, 177 |
| Cinema Viewer | Command-F | Ctrl-F | 198 |

## Từ khoá tra nhanh

| Thuật ngữ | Trang PDF | Thuật ngữ | Trang PDF | Thuật ngữ | Trang PDF |
|---|---|---|---|---|---|
| Alpha channel, PNG trong suốt | 148–149 | Append at End | 70 | Backtiming | 84–89 |
| Bin, Smart bin | 34–38 | Blackmagic Cloud | 25, 28 | B-roll, painting | 73–82 |
| Cinema Viewer | 198 | Cross Fade 0 / +3 / -3 dB | 186, 189 | Destination control | 80, 119–121 |
| .drp | 29–30 | Drop Shadow | 151–152 | Ducking | 190–192 |
| Dynamic Zoom | 153–154 | Fade handle | 150, 162, 185 | Fusion Titles | 155–162 |
| Handles | 102, 139–140 | Inspector | 127–129 | J-cut, L-cut, split edit | 107–109 |
| JKL | 52 | Keyframe âm lượng | 175–179, 191–192 | Linked Selection | 108, 110, 187–188 |
| Marker | 116 | Noise Reduction | 179–184 | Normalize Audio Levels | 172–175 |
| Open FX, Vignette | 141–144 | Overwrite, Insert | 60–62, 69 | Paste Attributes | 145, 183 |
| Place on Top | 75–77 | Project library | 28 | Quick Export, TikTok preset | 199–203 |
| Relink Media | 31–34 | Render Cache | 123 | Replace edit | 114–122 |
| Restore Timeline Backup | 97–98 | Ripple | 109–112 | Roll | 106–107 |
| Safe Area Guides | 159 | Scratch disk | 20 | Slide | 112–114 |
| Slip | 102–105 | Source Tape | 83 | Speed Change | 129–131 |
| Stabilization | 131–133 | Studio, watermark | 146, 165 | Subclip | 53 |
| Swap / Shuffle Insert | 65–66 | Transform | 124–126 | Transition preset, Standard Transition | 135–139 |
| Voiceover | 193–196 |  |  |  |  |
