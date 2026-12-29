# DaVinci Resolve 21: có gì mới (ghi chú học)

Nguồn: DaVinci Resolve 21 New Features Guide, bản tháng 4/2026, 150 trang. Số trang ghi theo trang PDF (trùng số in ở chân trang).
Đây là ghi chú viết lại bằng lời của người ghi, không phải bản dịch.

Lưu ý chung khi dùng ghi chú này:

- Tài liệu viết cho giai đoạn **public beta**. Vài chỗ sách tự nói "as of this beta" (tethering, danh sách RAW, Slate ID), bản chính thức có thể khác.
- Tài liệu **không ghi tính năng nào chỉ có ở bản Studio**. Đừng suy ra từ ghi chú này là bản miễn phí dùng được; phải kiểm ở nguồn khác.
- Phím tắt trong sách phần lớn chỉ ghi kiểu Mac. Cách đổi quen thuộc sang Windows là Command → Ctrl, Option → Alt (ngoài sách, trừ chỗ ghi rõ).

## Đáng chú ý nhất cho người làm video dọc/TikTok
Bảng này là **nhận định của người viết ghi chú**, không phải xếp hạng của sách.

| # | Tính năng | Vì sao đáng để ý | Trang |
|---|---|---|---|
| 1 | Update Word Timings / Synchronize Word Timings | Phụ đề tự gõ hoặc nhập từ ngoài vẫn chạy được kiểu sáng từng từ; sửa chữ xong căn lại giờ được | 78–79 |
| 2 | Find and Replace trong Subtitle Inspector | Sửa một lỗi chính tả hay tên riêng trên cả track phụ đề trong một lần | 77 |
| 3 | Font Browser, xem trước font | Chọn font cho chữ hook nhanh hơn, có mục Favorites | 68–70 |
| 4 | Emoji và color font trong Text+ / MultiText | Gõ emoji thẳng vào chữ, không cần chèn ảnh | 71, 117 |
| 5 | Keyframe Loop / Ping Pong / Step, sửa nhiều clip cùng lúc | Làm chữ nảy, sticker lắc, zoom lặp mà không đặt tay từng keyframe | 63–65 |
| 6 | Retime có đường cong bezier | Speed ramp mượt, trôi dần vào khung đứng | 62 |
| 7 | Picture in Picture (Resolve FX) | Khung mặt người nói bo góc, viền, đổ bóng đè lên màn hình quay | 97–99 |
| 8 | AI CineFocus | Cảnh quay điện thoại nét toàn khung có thể xoá phông, kéo nét sau khi quay | 45–51 |
| 9 | AI UltraSharpen, AI Motion DeBlur | Cứu cảnh hơi mềm nét hoặc nhoè chuyển động | 56–59 |
| 10 | AI Blemish Removal | Làm mịn da chỉ bằng một thanh trượt | 54 |
| 11 | AI Speech Generator | Tạo giọng đọc từ chữ. Sách không nói có hỗ trợ tiếng Việt, phải thử | 42–44 |
| 12 | AI IntelliSearch | Tìm cảnh theo vật thể, khuôn mặt, câu thoại khi kho footage lớn | 38–42 |
| 13 | Lottie / OGraf | Kéo thẳng hoạt hình .lottie nền trong suốt vào timeline | 67, 116 |
| 14 | Fairlight Animator | Chữ hoặc hình nhún theo mức âm thanh, không cần keyframe | 115–116 |
| 15 | Background Rendering | Vừa xuất nhanh hoặc tạo proxy vừa dựng tiếp (mặc định đang tắt) | 146–147 |

## 1. Photo page
### Photo page là gì
- Trang mới hoàn toàn, dành để quản lý, chỉnh và xuất ảnh tĩnh bằng bộ máy màu của Resolve.
- Ảnh đi qua lại được với Cut, Edit, Color, Fusion ở độ phân giải gốc, thông qua Photo Album.
- **Bẫy quan trọng:** grade và effect của ảnh nằm ở cấp nguồn (source). Một ảnh nằm trong nhiều album thì chỉnh ở album này, album kia đổi theo, giống remote grade. Muốn có hai kiểu màu thì dùng Version. (tr. PDF 8–9)

### Thanh công cụ trên cùng
| Nút | Việc |
|---|---|
| Media Pool | Bật/tắt kho ảnh |
| Effects Library | Bật/tắt kho hiệu ứng |
| Photo Album | Mở dải album dưới cùng |
| Quick Export | Xuất ảnh nhanh |
| Metadata | Mở Metadata Editor |
| Capture | Chụp nối dây với máy ảnh |
| Inspector | Chỉnh RAW, thông số ảnh, effect |

(tr. PDF 9)

### Media Pool trong Photo page và nhập ảnh
- Chỉ hiện ảnh tĩnh và album. Video, âm thanh, timeline vẫn còn trong project, chỉ bị ẩn ở trang này.
- Xem kiểu Thumbnail hoặc List. Thêm bin từ Bin List > **+ Add Bin**, thêm bin tự lọc bằng **+ Add Smart Bin**.
- Nhập ảnh bằng nút Import Media ở đầu Media Pool, hoặc chuột phải > **Import Media**. Các lựa chọn của nút:
  - Import Media, Import Media Folder.
  - Import from Photos (chỉ macOS).
  - Import from Lightroom (đọc Lightroom Catalog).
  - Import Blackmagic Cloud Folder.
- Bin thường do mình tự bỏ ảnh vào. Smart Bin tự gom theo luật metadata, nên chỉ có ích khi ảnh đã có metadata đủ. (tr. PDF 9–11)

### Effects trong Photo page
- Bật **Hover Scrub Preview** trong menu tuỳ chọn của Effects để rê chuột trên thumbnail là xem thử trên Viewer.
- Kéo effect thả vào ảnh trong Album; chỉnh ở tab Effects của Inspector.
- **Shift-Space** mở hộp tìm effect. Đang chọn ảnh thì bấm vào kết quả là áp luôn.
- Tìm được theo tên nhóm (ví dụ gõ "Stylize") và theo ngôn ngữ giao diện đang đặt, ngoài tiếng Anh. (tr. PDF 12–13)

### Photo Album
- Hiểu như một loại timeline đặc biệt cho ảnh, nhưng không bị buộc vào độ phân giải hay frame rate như timeline thường.
- Tạo album: chuột phải trong Media Pool > **New Photo Album**, hoặc **File > New Photo Album**.
- Thêm ảnh: chọn ảnh trong Media Pool > chuột phải > **Add Photo(s) to Album**. Bỏ ảnh: chuột phải > **Delete Selected**.
- Lọc theo Tags, Rating, Flags, Color, Keywords; sắp xếp bằng Sort Photos. Bấm trái để bật lọc, **bấm phải để chọn điều kiện**. Icon trắng là đang bật.
- Menu cạnh tên album có lọc sâu hơn: đã grade/chưa grade, People, ảnh sửa trong X giờ gần đây.
- Biểu tượng trên thumbnail: khung cầu vồng quanh số ảnh = đã chỉnh RAW hoặc Photo; FX = có effect; hình chữ nhật = đã transform; hai góc chồng nhau = đã crop; tim/X = thích/loại. (tr. PDF 13–15)

### Viewer, Lightbox, Hand Mode
- Thanh trên: mức zoom, danh sách album, Single View, **Lightbox**, Viewer Guides, Bypass Color and Fusion (tắt riêng Color hoặc riêng Fusion được).
- **Lightbox**: xem cả album dạng lưới. Chọn một ảnh và grade, nhìn kết quả ngay trong bối cảnh cả bộ. Hợp khi cần bộ ảnh đều màu.
- **Giữ H**: Hand Mode, ảnh về 100% và kéo để di chuyển. Nháy đúp để soi tới từng pixel, nháy đúp lần nữa để vừa khung.
- Thanh dưới: Tools (Transform, Crop, Effects Overlay), EXIF, Favorite/Untag/Reject, Version, sao, màu, cờ. (tr. PDF 16–17)

### Transform và Crop trên Viewer
- Transform: kéo trong khung để dời, kéo góc để phóng đều, kéo cạnh để kéo giãn, kéo tay cầm giữa để xoay. Có Zoom, Position, Rotation Angle, Pitch, Yaw, Flip, Reset.
- Crop: kéo từng cạnh, hoặc chọn **Aspect Ratio** (mặc định As Shot) và **Lock Aspect Ratio**. Giá trị Crop Left/Right/Top/Bottom tính bằng pixel.
- Khi đang mở công cụ, Viewer luôn hiện cả phần ngoài khung. **Đóng thanh công cụ lại thì thay đổi mới áp vào ảnh.** (tr. PDF 18–19)

### Version cho ảnh
- Chuột phải lên ảnh trong Album > **New Version**, đặt tên. Đổi qua lại trong cùng menu đó hoặc ô chọn dưới Viewer. Không giới hạn số bản.
- **Bẫy:** Quick Export và Deliver chỉ xuất version đang chọn. (tr. PDF 19–20)

### Inspector: tab RAW
Chỉ mở với file RAW; file như .jpg thì tab bị mờ. Sách khuyên chỉnh phơi sáng và màu ở đây trước, vì làm trên dữ liệu trước debayer và không phá gốc.

| Thông số | Khoảng | Giá trị không đổi | Ghi chú |
|---|---|---|---|
| Exposure | −5 đến +5 | 0 | Đơn vị kiểu f-stop, phần vượt trắng vẫn lấy lại được |
| Sharpness | 0 đến 100 | 10 | Làm nét lúc debayer |
| Highlights | −100 đến +100 | 0 | Hạ để kéo lại vùng cháy |
| Shadows | −100 đến +100 | 0 | Tăng để lấy chi tiết vùng tối |
| Color Boost | −100 đến +100 | 0 | Tăng bão hoà vùng nhạt màu (vibrance) |
| Saturation | −100 đến +100 | 0 | Bão hoà đều |
| Midtone Detail | −100 đến +100 | 0 | Dương: nét rõ hơn; âm: làm mềm vùng ít chi tiết |
| Lift / Gain / Contrast | −100 đến +100 | 0 (Lift sách không ghi) | Contrast giữ nguyên điểm 50% |

- **Decode Quality**: Full, Half, Quarter hoặc theo Project Settings. Làm việc bằng mức thấp cho nhẹ, đổi lên cao khi xuất.
- **White Balance**: theo máy, hoặc Daylight, Cloudy, Shade, Tungsten, Fluorescent, Flash. Kèm Temperature (độ K) và Tint (thấp thêm xanh lá, cao thêm magenta).
- Color Space và Gamma: chọn của hãng máy ảnh hoặc chuẩn video thông dụng. (tr. PDF 26–27)

### Inspector: tab Photo
- Source Transform và Source Cropping như phần trên, thêm **Looks**: chọn kiểu ở Type, chỉnh liều ở Intensity; Default (Original) là không áp.
- Adjustments có **Auto Balance** (một nút, dùng machine learning), Temp, Tint, Lift, Gamma, Gain, Contrast, Pivot, Midtone Details, Shadows, Highlights, Saturation, Hue.
- **Bẫy:** ở tab này Saturation và Hue có mốc giữa là **50**, không phải 0. Saturation 0 là mất màu, 100 là gấp đôi.
- Pivot là điểm tâm khi tăng Contrast. Ảnh tối nên hạ Pivot để vùng tối không bị bết; ảnh sáng thì nâng lên để vùng tối đủ đậm. (tr. PDF 27–28)

### Scopes và tab File
- Scope mặc định là Histogram, chuyển được sang các scope khác của Resolve. Có RGB/YRGB, Gain (chỉ phóng biểu đồ, không đổi ảnh), Graticule, Show Reference Levels với Low/High.
- Tab File: xem thông tin máy (ISO, tốc độ, khẩu, độ phân giải) và sửa metadata, đặt sao, cờ, keywords.
- Bật **Auto Select Next Photo** để nhập metadata xong bấm Return là sang ảnh kế, con trỏ nằm sẵn ở cùng ô.
- Đổi Name không làm đổi tên file gốc. (tr. PDF 25, 29)

### LUT cho ảnh
Chuột phải thumbnail ở Media Pool hoặc Album > menu LUT > chọn LUT đã cài. (tr. PDF 30)

### Capture: chụp nối dây (tethering)
| Hệ | Canon | Sony |
|---|---|---|
| macOS | Có sẵn | Có sẵn |
| Windows | Có sẵn | Phải cài thêm phần mềm của Sony |
| Linux, iPad | Không hỗ trợ | Không hỗ trợ |

- Bật chế độ nối máy tính trên máy ảnh, cắm USB, mở tab Capture, bấm biểu tượng Capture Live View. Phím **C** để chụp.
- Không nhận máy: tắt phần mềm ảnh khác đang giành kết nối, hoặc khởi động lại Resolve.
- Điều khiển được khẩu, tốc độ, ISO, bù sáng, lấy nét, cân bằng trắng, chế độ chụp, định dạng file. Mục nào máy không hỗ trợ thì mờ.
- Nhóm Production: đặt tên file có biến metadata (gõ `%`), nơi lưu, tự bỏ vào Bin/Album.
- Nhóm Overlay: đè một ảnh mẫu mờ lên Live View để canh bố cục hoặc chụp khớp với tấm trước. (tr. PDF 22–25)

### Xuất ảnh: Quick Export hay Deliver
- **Quick Export**: chọn định dạng, xuất cả album hoặc chỉ ảnh đang chọn, tiền tố tên file, Scale theo %, có kèm metadata hay không.
- **Deliver page** (mở khi đang có album): kỹ hơn, có Render Queue, muốn nhiều định dạng thì đổi thiết lập rồi **Add to Render Queue** thêm lần nữa, sau đó **Render All**.
- Định dạng ở Deliver: HEIF, JPEG, PNG, TIFF; có Bit Depth và Include Alpha Channel nếu định dạng cho phép.
- Cách đặt Size: Original, Width and Height, Short Side, Long Side, Percentage (25–100%), Megapixels. Muốn xuất lớn hơn ảnh gốc phải tích **Enlarge**.
- Tên file dùng Custom Name kèm biến `%`, File Suffix và số chữ số đánh số. (tr. PDF 21, 30–31)

### Ví dụ quy trình của sách: ảnh điện thoại thành chất phim 35mm
Thứ tự: cân sáng và màu ở Inspector → kéo CineFocus lên ảnh để làm mờ hậu cảnh → kéo Film Look Creator lên với preset 35mm mặc định. Cách làm mờ theo bản đồ độ sâu trông thật hơn khoanh vùng rồi blur, vì độ mờ tăng dần theo khoảng cách. (tr. PDF 32–35)

### Hiệu năng, RAW, cộng tác
- Viewer dùng ảnh thu nhỏ cho mượt: **Playback > Photo Album Preview Resolution**, có Auto (mặc định, ảnh trên 4K thì hạ xuống 4K), Full, Half, Quarter. Chỉ ảnh hưởng lúc xem; xuất luôn dùng cỡ gốc.
- RAW hỗ trợ lúc beta: Canon CR3, Fujifilm RAF, Apple ProRAW, Nikon NEF, Sony ARW.
- Xuất ảnh dùng GPU ở cả Quick Export và Deliver.
- Dùng được multi-user, Blackmagic Cloud, bảng điều khiển màu, và một số AI như IntelliSearch, Motion DeBlur cho ảnh. (tr. PDF 35–37)

## 2. AI Tools
### Trước khi dùng: tải model
- Công cụ AI cần model tải riêng ở **DaVinci Resolve > Extras Download Manager**. Sách nói rõ yêu cầu này cho IntelliSearch, Speech Generator, Slate Finder/Slate ID và Motion DeBlur.
- Phân tích clip gom về một chỗ là **AI Clip Analysis** (biểu tượng ở đầu Media Pool): bật công tắc từng loại, chọn cả kho hay chỉ clip đang chọn, bấm Analyze. (tr. PDF 38–39, 42, 55, 57)

### AI IntelliSearch: tìm footage theo nội dung
**Là gì:** gõ vật thể, người, màu, câu thoại là ra clip.

**Chuẩn bị:**
1. Tải model Faster, Better hoặc cả hai.
2. Media Pool > menu ba chấm > **IntelliSearch Mode** > Faster hoặc Better.
3. Mở AI Clip Analysis, bật **Analyze for IntelliSearch**. Tích **Identify Faces** nếu cần tìm theo người.
4. Bấm Analyze. Clip xong sẽ có biểu tượng AI trên thumbnail.
- Better phân tích lâu hơn nhiều nhưng chính xác hơn. Tốc độ tìm sau khi phân tích thì như nhau. Có thể chạy Faster trước, để Better chạy lúc rảnh máy.

**Tìm:** bấm kính lúp trong Media Pool.

| Phạm vi | Tìm trong |
|---|---|
| Search All | Mọi loại phân tích AI và metadata |
| Search Visual Only | Nội dung hình |
| Search Transcript Only | Lời thoại đã transcribe, hợp khi nhớ chính xác câu |
| Metadata Search | Tên file, timecode, keywords, metadata tự tạo... |

- **Display > Full Clips**: trả cả clip, vạch vàng báo đoạn khớp. Rê chuột lên rồi bấm **X** để đánh dấu in/out theo vạch vàng.
- **Display > Segments**: chỉ trả đoạn khớp, dùng như subclip.
- **Add as SmartBin**: giữ kết quả tìm thành Smart Bin.
- Search In: All Bins hoặc Selected Bins. (tr. PDF 38–40)

### Khuôn mặt trong IntelliSearch
- **Show Face Gallery**: bấm một khuôn mặt để chỉ còn cảnh có người đó, rồi gõ thêm từ khoá để thu hẹp.
- **Manage Faces**: gõ tên dưới thumbnail, tên lưu vào trường metadata People.
- Nhận nhầm: bấm **Improve Faces Grouping Result** để trả lời có/không, hoặc chuột phải khuôn mặt > "Not (tên)" rồi gán lại. (tr. PDF 41–42)

### AI Speech Generator: chữ thành giọng đọc
- Mở ở **Timeline > AI Tools > Speech Generator**.
- Có 4 giọng dựng sẵn đã có giấy phép dùng, hoặc giọng tự tạo.
- Thứ tự: nhập Text Input → chọn Voice Model → chỉnh Settings → đặt tên, chọn track → Generate. Clip mới vào Media Pool; tích **Insert into Timeline** thì chèn luôn tại playhead.

| Thông số | Ý nghĩa |
|---|---|
| Speed | Nhanh, chậm |
| Variation | Độ biến thiên ngữ điệu, cảm xúc; 0 là sát giọng mẫu nhất |
| Pitch | Dương cao giọng, âm trầm giọng |
| Generation ID | Như số "take". Cùng số cho ra đúng cách đọc đó, nên giữ số khi muốn thử thông số khác mà không mất ngữ điệu |
| Randomize | Lấy ID ngẫu nhiên |

- **Bẫy:** văn bản dài thì giọng dễ trôi lạ. Cắt thành đoạn ngắn.
- Dấu câu điều khiển nhịp: dấu chấm nghỉ lâu hơn dấu phẩy, xuống dòng sau dấu chấm có thể nghỉ lâu hơn nữa.
- Sách không liệt kê ngôn ngữ hỗ trợ; tiếng Việt: chưa chắc. (tr. PDF 42–44)

### Tạo giọng riêng cho Speech Generator
- Voice Model > **Custom**, nạp file ghi giọng 10–20 giây. File dài hơn chỉ lấy 20 giây đầu.
- Ghi sạch, mức âm tốt, ít ồn, nhịp đều, không ngắt lâu, không quá to nhỏ. Bí ý thì đọc bộ câu "Harvard Sentences" (cân âm vị cho tiếng Anh).
- Sách nhắc phải xin phép và trả công cho chủ giọng. (tr. PDF 44)

| | Speech Generator | Voice Convert |
|---|---|---|
| Đầu vào | Chữ | File âm thanh có sẵn |
| Kết quả | Cách đọc mới | Giữ nguyên cách diễn, đổi giọng |
| Mẫu giọng | Khoảng 20 giây | Cần file dài hơn và thời gian phân tích |

(tr. PDF 44)

### AI CineFocus: ống kính ảo, xoá phông sau khi quay
**Là gì:** AI dựng Depth Map từ hình 2D rồi giả lập defocus và bokeh theo khoảng cách. Hợp nhất với cảnh nét toàn khung, điển hình là điện thoại.

**Cách nhanh:** thêm effect, bật Open FX overlay, con trỏ thành lăng kính tách đôi. Bấm vào chủ thể để lấy nét; kéo để chọn một khoảng nét.

**Đi từ trái sang phải theo 4 tab:**

| Tab | Xem gì | Chỉnh gì |
|---|---|---|
| Depth | Bản đồ độ sâu: sáng là gần, tối là xa | Sửa chỗ AI đoán sai |
| Focus | Vùng có màu là nét, vùng xám sẽ mờ | Điểm nét, độ sâu trường ảnh |
| Aperture | Sơ đồ ống kính và các lát bokeh | Hình dạng bokeh |
| Result | Kết quả cuối | Tinh chỉnh |

(tr. PDF 45–48)

**Nhóm Focus:**
- Aperture Size: càng cao càng mờ.
- Focus Distance: tính theo % của Depth Map, không phải mét. **Đặt keyframe ở đây để kéo nét** từ người này sang vật kia.
- Depth of Field: nới vùng nét mà không giảm độ mờ của tiền cảnh/hậu cảnh.
- Track Focus to Point: nét bám theo một điểm, dùng cùng FX Tracker.
- No Foreground Blur: giữ tiền cảnh luôn nét, lại chạy nhanh hơn.
- Focus Peaking: viền báo vùng nét. Boost Highlights: làm đốm bokeh sáng lên.
- Bokeh Quality: Enhanced nét chi tiết theo độ phân giải nguồn nhưng chậm khi khẩu lớn; Better bokeh mềm, hiệu quả hơn; Faster tối ưu tốc độ. (tr. PDF 48)

**Nhóm Depth Map:**
- Source: Internal hoặc From Alpha Input (lấy từ node khác). Quality: Faster/Better. Invert đảo gần xa.
- Adjust Map Levels: Far Limit, Near Limit, Gamma để chia lại khoảng cách.
- Post Processing: Post Filter (mượt theo viền), Contract/Expand, Blur (chỉ để chữa map khó, dễ sinh lỗi viền), Separate Layers (tách lớp ở mép). **Dùng Depth Map ngoài thì để Separate Layers = 0.0.** (tr. PDF 48–49)

**Làm ống kính bớt hoàn hảo cho thật:**
- Lens Properties: Chromatic Aberration, Spherical Aberration.
- Aperture: Shaped Bokeh (Number of Blades, Rotation, Curvature, Pinwheel), Anamorphic Lens. Bỏ Shaped Bokeh thì bokeh tròn đều.
- Lens Distortion: Curved Lens, Lateral Aberration, Phase. (tr. PDF 49–50)

**Viền tiền cảnh và hạt nhiễu:**
- Foreground Edge Overlap xử lý mép vật ở gần đè lên nền. **Automatic Edge Handling** tự làm mép mờ đẹp nhưng mất chút chi tiết nền; bật nó thì Overlap Boost bị khoá.
- Remove and Replace Grain: khử hạt trước khi làm mờ rồi trả hạt lại, tránh cảnh nền mờ thì sạch trơn mà chủ thể còn hạt. Grain Detection chọn Enhanced Spatial hoặc AI Ultra Noise Reduction (có Estimate Best Thresholds). Replace Grain After Defocus và Grain Replacement để trả hạt.
- Additional Grain: phủ hạt mới lên toàn hình (Strength, Size, Softness, Saturation). (tr. PDF 50–51)

### AI Face Age Transformer: già đi, trẻ lại
- Hai bước: nhận và track mặt, rồi chỉnh tuổi.
- **Detect Faces in Frame**; nhiều mặt thì bấm chọn, khung xanh là mặt đang xử lý, khung đỏ là không. Sau đó track, tiện nhất là **Track Forward then Reverse** để phủ hết clip.
- Subject's Age: tuổi nhìn thấy trong hình. Age Offset: số năm cộng hoặc trừ.
- **Giới hạn:** chỉ chắc chắn với phần mặt, không bảo đảm cổ, tai, màu tóc. Lan ra ngoài mặt thì khoanh thêm mask có track. Mặt lấm bẩn hoặc khuất bóng dễ sai. Tuổi gốc thấp (ví dụ 30) thì trừ tiếp đến một mức sẽ không còn tác dụng.
- Có thể lấy vị trí mặt từ alpha của node khác: Face Location > From Input Alpha. (tr. PDF 51–52)

### AI Face Reshaper: chỉnh dáng khuôn mặt
- Track giống Face Age Transformer. Track hỏng một đoạn: tích **Interpolate** ở khung đầu, tới khung cuối kéo khung mặt về đúng chỗ rồi bỏ tích.

| Nhóm | Thông số |
|---|---|
| Face Shape | Size, Width, Length, Cheek Position, Chin, Jaw, Forehead |
| Eyes | Size, Height, Separation, Position, Angle, Eyebag; tách trái/phải được |
| Nose | Size, Width, Height (chiều dọc trên mặt, không phải độ nhô) |
| Mouth | Size, Position, Width, Smile |
| Eyebrows | Position, Separation, Thickness, Tilt; tách trái/phải được |

- Chỉ nên chỉnh rất nhẹ; quá tay là mặt trông giả ngay. (tr. PDF 52–54)

### AI Blemish Removal: mịn da
- Xoá mụn, sẹo, khuyết điểm da. Chỉ có một thanh **Strength**.
- Dễ nhầm khi mặt cố ý lấm bẩn, như hoá trang muội than. (tr. PDF 54)

### AI Slate Finder và AI Slate ID
- Slate Finder tìm clapper board, đánh dấu cả thời điểm đóng clapper (marker vàng có độ dài). Slate ID đọc Scene, Take, Angle, Shoot Day để điền metadata.
- Media page: chọn clip > chuột phải > **AI Tools > Analyze for Slate**, hoặc bật trong AI Clip Analysis.
- Lúc beta còn đang làm dở, có thể thiếu chức năng. (tr. PDF 55)

### AI UltraSharpen: làm nét chọn lọc
- Chỉ làm nét chỗ AI thấy cần, không phủ đều cả khung. Cứu cảnh hơi mềm hoặc hụt nét, và cải thiện footage độ phân giải thấp.
- Một thanh duy nhất: **Sharpen Amount**. (tr. PDF 56)

### AI Motion DeBlur: khử nhoè chuyển động
- Media Pool: chọn clip > chuột phải > **AI Tools > Remove Motion Blur** > đặt tên, codec, mode > Render. Ra clip mới, không đè file gốc.
- Rất nặng: có thể tới **60 giây xử lý cho mỗi giây footage**. Nên đặt in/out và tích **User selected mark in and out** để chỉ làm đoạn cần.
- Mode: standard hoặc extreme. **Render at source resolution**: bỏ tích thì ra theo độ phân giải timeline. **Use more GPU memory for higher quality**: tốn VRAM, đẹp hơn.

| Dễ ra đẹp | Khó cứu |
|---|---|
| Lia máy chậm, nhoè vừa | Lia rất nhanh, chủ thể băng ngang khung trong vài giây |
| Rung tay nhưng chủ thể luôn trong khung, gần giữa | Nhoè cực nặng suốt clip |
| Clip có xen vài khung nét | |
| Frame rate cao | |

(tr. PDF 57–59)

## 3. Cut và Edit
### Keyframe và chuyển động
#### Retime có đường cong
Thông số tốc độ trong Keyframe Editor giờ dùng chung kiểu bezier easing như các thông số khác. Dùng cho speed ramp mượt hoặc giảm tốc dần vào khung đứng. (tr. PDF 62)

#### Keyframe cho nhiều clip một lúc
Chọn nhiều clip rồi bật Keyframe mode. Clip nằm cạnh nhau thì keyframe hiện nối tiếp, clip chồng dọc thì hiện cùng lúc. Tiện để so đường cong giữa các clip. (tr. PDF 63)

#### Các kiểu ease mới trong Keyframe Editor
| Kiểu | Tác dụng | Ở đâu |
|---|---|---|
| Step In | Giữ giá trị trước, tới keyframe kế mới nhảy | Icon trên Keyframe Editor |
| Step Out | Nhảy ngay tại keyframe rồi giữ tới keyframe kế | Icon trên Keyframe Editor |
| Loop | Lặp chuỗi keyframe đã chọn tới hết clip | Option Menu > Loop Type > Loop |
| Ping Pong | Chạy tới rồi chạy lùi, lặp tới hết clip (kiểu bóng nảy) | Option Menu > Loop Type > Ping Pong |
| Reverse | Đảo chiều chuỗi keyframe đã chọn | Option Menu > Reverse Keyframes |
| Shape Box | Khoanh nhiều keyframe trong khung, kéo cạnh để co giãn đều | Icon trên Keyframe Editor |

- Tất cả đều cần chọn nhiều keyframe trước (Shape Box thì vẽ khung quanh chúng).
- Shape Box: giữ **Option** và kéo góc để làm xiên nhóm keyframe.
- Step hợp với chuyển động giật từng nấc, như kim giây hoặc chữ nhảy từng bậc. (tr. PDF 63–65)

#### Keyframe cho Fusion title, effect, generator
- Chỉnh keyframe của title/effect/transition Fusion ngay trong Keyframe Editor của Edit, khỏi sang Fusion page.
- Danh sách thông số rất dài; dùng **Display Selected Parameters** trong menu ba chấm của Keyframe Parameters để chỉ hiện cái cần.
- Chỉ áp dụng cho Fusion effect có ở Cut/Edit page. Fusion clip và composition thường vẫn dùng editor của Fusion. (tr. PDF 66)

### Chữ và phụ đề
#### Font Browser
- Bấm icon cạnh ô chọn font. Có Thumbnail View và List View, tab All Fonts và Favorites (bấm ngôi sao trên font để lưu), ô tìm, Light/Dark, Filter theo loại và độ đậm.
- Bấm vào một font là chọn cả họ font; dùng mũi tên trái phải (thumbnail) hoặc tam giác mở (list) để duyệt từng kiểu, rồi bấm **Select**.
- Option Menu > **Display User Custom Text**: thay câu mẫu bằng chữ của mình. Mẹo (ngoài sách): gõ một câu tiếng Việt nhiều dấu để loại ngay font thiếu dấu. (tr. PDF 68–69)

#### Xem trước font trong danh sách
Mặc định bật. Tắt ở **DaVinci Resolve > Preferences > User > UI Settings**, bỏ tích **Show font previews**. (tr. PDF 70)

#### Kiểm tra chính tả
- Từ sai hiện đỏ trong viewer và inspector; chuột phải để xem gợi ý hoặc bỏ qua. Dùng cho mọi loại chữ, gồm Text+ và MultiText trong Fusion.
- Thiết lập ở **DaVinci Resolve > Preferences > User > Language and Spelling**: bật/tắt Spelling Check, Ignore Words, bỏ qua từ có số, bỏ qua từ VIẾT HOA HẾT.
- Vạch đỏ làm rối khi xem: tắt ở **View > Show Spelling Errors on Viewer**.
- Sách nói đa ngôn ngữ nhưng không liệt kê; tiếng Việt: chưa chắc. (tr. PDF 71, 117)

#### Emoji và color font
- Gõ emoji trong Text+ và MultiText: macOS **Control-Command-Space**, Windows **phím Windows + dấu chấm**.
- Color font hỗ trợ sẽ có thêm Color Palettes ở Advanced Controls của Text+.
- **Bẫy:** font chỉ có emoji (như Noto Color Emoji) thì gõ chữ Latin sẽ không hiện. Làm ngược lại: dùng font thường rồi gõ emoji, Fusion tự thay font emoji. Font emoji mặc định chọn trong Fusion preference. (tr. PDF 71, 117)

#### Tìm và thay trong phụ đề
- Chọn phụ đề, mở Subtitle Inspector, bấm kính lúp góc trên phải.
- Chọn khớp một phần hay cả từ → gõ từ → Search. Kết quả tô vàng, có số đếm và mũi tên nhảy qua lại.
- Tích **Replace** để thay: Replace từng chỗ, Replace All cho cả track. (tr. PDF 77)

#### Căn giờ từng từ (word timing)
Trước đây tô sáng từng từ chỉ chạy với phụ đề do Resolve tự tạo. Bản 21 làm được với phụ đề tự gõ, nhập từ ngoài, và phụ đề đã sửa chữ.

- Một câu: chọn clip phụ đề > Video Inspector, tab Caption > **Update Word Timings**.
- Cả track: chuột phải đầu track phụ đề > **Synchronize Word Timings**.
- Clip trong Media Pool có sẵn bản lời: chuột phải > **AI Tools > Audio Transcription > Import and Detect Timing**.
- Nên nhớ: sửa chữ xong thì cập nhật lại timing, không là hiệu ứng từng từ lệch. (tr. PDF 78–79)

#### Fade cho phụ đề
Clip phụ đề có tay cầm fade in/out hai đầu như clip video và audio; kéo để đặt độ dài. (tr. PDF 81)

### Đồ hoạ nhập từ ngoài
#### Lottie và OGraf
- Kéo `.lottie` hoặc OGraf `.json` vào Media Pool hay thẳng timeline. Nền trong suốt được giữ, nên đè lên clip khác là dùng được ngay, hợp làm sticker động, stinger, transition.
- Chỉ macOS và Windows.
- Trong Fusion có node **OGrafLoader** để nạp cả hai loại. (tr. PDF 67, 116)

#### File Canva Affinity .af
- Nhập được trực tiếp, mặc định gộp phẳng thành một ảnh.
- Tách lớp: chuột phải clip trên timeline > **Split Layers in Place**. Mỗi lớp lên một track; nhóm lồng nhau thì làm lại lệnh đó để tách tiếp.
- Muốn gộp lại: chọn các lớp và tạo compound clip.
- Lưu trong Affinity thì Resolve tự cập nhật. Nhưng nếu đổi lớn cấu trúc nhóm lớp thì có thể sai, nên nhập lại file. (tr. PDF 60–62)

### Âm thanh trên Edit page
- **Subframe:** thêm, dời keyframe âm thanh chính xác tới sample; marker cũng nằm được giữa hai khung hình; scrub theo subframe có tiếng. Phải zoom timeline gần hết cỡ. Thêm nhanh: giữ **Alt**, nhấn chuột trái để tạo keyframe, kéo rồi thả. (tr. PDF 67)
- **Mono vào track stereo:** giờ phát cả hai kênh trái phải, trước đây chỉ ra kênh trái. Trong Fairlight phần kênh phải tô sẫm hơn để báo là được nhân ra. Đỡ lỗi mic thu mono chỉ nghe một bên tai. (tr. PDF 74)
- **Đổi kênh nhiều clip:** chọn các clip audio > chuột phải > **Audio Channel** > chọn kênh. (tr. PDF 81)

### Thao tác timeline
- Track thu nhỏ vẫn thấy waveform, marker (thu nhỏ lại), tay cầm fade; tên clip và icon không đè nhau, tắt tên clip được. (tr. PDF 75)
- **Timeline > Select Transitions**: chọn mọi transition trong timeline hoặc trong khoảng in/out, giới hạn được bằng track selector. (tr. PDF 80)
- Tab Tracks của Index: bấm con mắt để ẩn/hiện track. (tr. PDF 78)
- **Paste/Remove Attributes** có thêm Clip Color, Markers, Flags; mục Crop có thêm **Retain Image Position** để chọn có khoá vùng crop khi đổi cỡ bằng Transform hay không. (tr. PDF 81)
- Chuột phải ô timecode của timeline để hiện Frames, Subframes hoặc Audio Samples. (tr. PDF 80)
- **Match Frame**: Clip > **Match Frame to Source Clip** tự tìm tới clip gốc nằm trong compound clip và multicam, chạy ở cả source và timeline viewer. (tr. PDF 72)
- Source Timeline dùng được Destination Track Selectors khi dựng hai timeline song song. (tr. PDF 75)
- Edit Index sửa trực tiếp được cột **EDL Clip Name** (chuột phải tiêu đề cột để bật). (tr. PDF 78)

### So sánh và nhập timeline
- Chuột phải timeline > **Compare with Timeline Backup**: xem khác gì so với bản sao lưu, chọn bản ở menu trên cùng. Hữu ích khi lỡ tay sửa mà không nhớ đã đổi gì. (tr. PDF 76)
- Nhập `.drt` có hộp thoại mới: áp project settings theo timeline nhập, và **Automatically link to existing media pool clips** để khỏi nối lại file. (tr. PDF 76)

### Speed Warp trên Mac
Retime and Scaling > Motion Estimation có thêm **Speed Warp Metal**, nhanh tới 2 lần, chỉ macOS. (tr. PDF 80)

### Multicam, Source Tape, IntelliScript
- New Multicam Clip: Multicam Audio > **All Angles** gom hết track audio của mọi góc (4 track + 5 track = 9 track).
- **Use full clip extents**: giữ trọn độ dài từng góc.
- Source Tape Viewer hỗ trợ clip multicam và stereoscopic 3D.
- IntelliScript nhập thêm được kịch bản Final Draft `.fdx`, ngoài file text. (tr. PDF 72, 80–81)

### Replay (phát lại cho live)
- Nút Recent Five Minute: chỉ hiện 5 phút cuối của file đang ghi.
- Giữ nút timeline trên Replay Editor và xoay search dial để chọn trong tối đa 10 timeline gần nhất.
- Stinger đầu và cuối đặt riêng: bấm icon liên kết để tách.
- Titles > **Show Titles Palette**: 6 ô title gọi bằng phím trên Replay Editor. (tr. PDF 72–74)

## 4. Media
### Media Pool: tab, kiểu xem, sao
- **Tab bin:** chuột phải bin > **Open as New Tab**. Dùng cho bin thường, smart bin, power bin. Đang ở trong tab mà mở bin khác thì tab đó đổi theo bin mới. Ô tìm ở cuối thanh tab chỉ tìm tên tab, không tìm clip. (tr. PDF 82)
- **Khoá kiểu xem cho bin:** chọn kiểu xem trước, chuột phải bin > **Always Open in (kiểu) View**. Hợp cho bin âm thanh luôn mở dạng List. Chỉ nhớ trên máy mình, không ảnh hưởng người khác trong project. (tr. PDF 83)
- **Đánh sao 1–5** cho clip ở nhóm metadata Shot & Scene. Bấm lại đúng mức sao đang có để xoá. Dùng để sắp trong List View hoặc làm luật Smart Bin. (tr. PDF 83)
- Đặt được phím tắt chuyển kiểu xem trong Keyboard Customization: Panels > Media Pool > View Type. (tr. PDF 87)

### Smart Bin và metadata
- Cut page xem và tạo được Smart Bin: menu Media Bin góc trên trái, dấu **+**. (tr. PDF 84)
- Tự gom clip mất file: bật **Automatic smart bin for offline clips** ở **DaVinci Resolve > Preferences > User > Editing > Automatic Smart Bins**, rồi nối lại một lượt. (tr. PDF 86)
- Metadata tự tạo dùng được làm điều kiện Smart Bin, Clip Filter, Data Burn-in và tag đặt tên. (tr. PDF 86)
- List View có cột Transcription; chỉ hiện vài từ đầu nhưng tìm thì khớp cả bản lời. (tr. PDF 87)

### Việc lặt vặt
- Xuất bin thành PDF kiểu contact sheet: mở bin > menu ba chấm > **Export as PDF**. Theo cỡ thumbnail đang đặt; bin rất lớn ra một trang khổng lồ chứ không chia trang. (tr. PDF 85)
- Ảnh bìa project: rê trên clip tới khung muốn lấy > chuột phải > **Clip Operations > Set Project Poster Frame**. (tr. PDF 86)
- Clip Attributes có nút đặt lại phần Audio về gốc. (tr. PDF 87)

## 5. Color
### Layer List: xem node dạng lớp
- Icon góc trên trái node graph chuyển sang danh sách lớp. Node 1 nằm dưới cùng, node sau chồng lên trên.
- Bật/tắt, khoá, thêm/xoá node ngay trong danh sách; có thumbnail và icon các công cụ đã dùng. Sách nói sẽ còn bổ sung.
- Dễ cho người quen CapCut/Photoshop (nhận định của người ghi). (tr. PDF 91–92)

### Film Look Creator
- Preset mới **Aurora**: tương phản cao, nhiều màu, giống phim nhựa đời mới. Sách gợi ý có thể tự thêm tương phản để đẹp hơn.
- Hai thanh mới: **Fade Rolloff** (Color Settings, độ êm của đáy đen khi dùng fade) và **Softness** (Film Gate, độ mềm viền khung phim). (tr. PDF 93)

### Magic Mask 2 thành matte ngoài
- Menu ba chấm > **Render in Place Magic Mask**, chọn nơi lưu. Ra một node external matte, dùng làm nguồn alpha cho việc khác. (tr. PDF 90)

### Phiên bản màu cho nhóm clip
- Clip Group giờ có version. Chuột phải clip trong nhóm > **Groups** và menu con.
- Chọn version là áp cho mọi clip trong nhóm, không tách riêng từng clip được. Pre-Clip và Post-Clip cũng có nhiều version. (tr. PDF 91)

### MultiMaster Trim Manager: một timeline, nhiều chuẩn màu
- **Dùng khi:** cùng một video phải giao nhiều chuẩn, ví dụ HDR 4000 nit, HDR 1000 và SDR Rec.709. Grade chính là hero grade, mỗi bản giao thêm một lớp trim đè lên.
- Mở **Color > MultiMaster Trim Manager**, bật công tắc trim passes góc trên trái, thêm/xoá/đặt tên trim. Mỗi trim đặt được monitoring, output và output color space riêng.
- Mặc định mỗi trim có node graph After Clip, Before Group, After Group, Before Timeline, After Timeline; tắt bớt ở menu ba chấm.
- Đổi trim đang sửa: menu ba chấm của node graph; tên trim hiện trên đầu graph.
- Blanking riêng từng trim: palette Output Sizing > **Use Trim blanking**.
- Xuất: Deliver page, chọn Trim Pass trong phần video. (tr. PDF 88–89)

### Cải tiến nhỏ khác
- Node stack tối đa 8 lớp, trước là 4. (tr. PDF 93)
- Dán dữ liệu tracking giữa các Power Window giờ giữ nguyên hình dạng gốc của cửa sổ. (tr. PDF 96)
- Shared Node dùng được cho clip stereoscopic 3D. (tr. PDF 94)
- HDR Parade: tích **Scale Display Range** để phóng vào một khoảng waveform. (tr. PDF 94)
- HDR Vivid: có trên Mini Panel, bộ lọc clip, chỉ báo trên thumbnail, chọn mastering display, chế độ tone mapping cho cảnh tối. (tr. PDF 95)
- ACES AMF: hiện tên transform, thư mục riêng, look cấp project. (tr. PDF 95)
- Xoá phân tích Dolby Vision/HDR bằng menu ba chấm của tab tương ứng. (tr. PDF 95)
- Hỗ trợ Adobe RGB (color space và gamma), đi cùng Photo page. (tr. PDF 95)
- Hỗ trợ API màu của OpenFX 1.5. Advanced Panel có safe area 2.39 và 2.4. (tr. PDF 96)
- Project nhiều người dùng bỏ qua được quản lý màu cho clip: chuột phải clip ở Color timeline > **Bypass Color Management**. (tr. PDF 96)

## 6. Resolve FX
### Picture in Picture
**Là gì:** effect mới làm cửa sổ video nhỏ đè lên video nền, có bo góc, viền, bóng.

**Ở Cut/Edit page (dễ nhất):** nền ở track dưới, video nhỏ ở track trên → thả Picture in Picture lên clip trên → chỉnh trong Inspector hoặc kéo trực tiếp trên viewer bằng Open FX Overlay.

**Ở Color page:** thêm effect vào node thì nền ra màu đen. Phải chuột phải node graph > **Add Alpha Output**, rồi nối ngõ ra alpha (xanh dương) của node PiP vào đó. (tr. PDF 97–98)

| Nhóm | Thông số |
|---|---|
| Content (hình bên trong) | Zoom, Pan, Tilt |
| Position (khung) | Position X/Y, Width, Height |
| Style | Rounding (0 góc vuông, 1 tròn), Rotation, Opacity |
| Viền | Border: Width, Color, Opacity; Fill Matches Border |
| Nền sau phần trong suốt | Fill: Color, Opacity |
| Bóng | Drop Shadow: Strength, Color, Drop Angle, Drop Distance, Expand, Blur |
| Ghép | Use Alpha |

- Phân biệt: canh mặt trong khung thì chỉnh Content; dời cả ô thì chỉnh Position. (tr. PDF 99)

### Video Collage
Bổ sung màu nền ô (tile fill) và viền riêng, giống bộ của Picture in Picture. (tr. PDF 97)

## 7. Immersive (VR)
### VR180 và VR360 chuẩn chung
1. **Trước khi nhập clip:** Project Settings > Master Settings > Immersive workflows > **Standard Immersive**. Độ phân giải VR180 theo tỉ lệ 1:1, VR360 theo 2:1.
2. Nhập clip, chuột phải > **Clip Attributes** > tab Video, đặt Stereoscopic Mode và Projection Format đúng máy quay.
3. Xem bằng Immersive Viewer ở Media, Edit, Color, Fairlight: **LatLong** (ảnh trải phẳng) hoặc **Viewport** (giả lập kính, kéo để xoay). Đây chỉ là chế độ xem, không xoay footage thật.
4. Đặt hướng nhìn đầu tiên bằng **Immersive Transform** (Tilt, Pan, Roll) trong Video Inspector. Keyframe được nhưng sách khuyên để yên, ép người xem xoay dễ gây say.
5. Deliver có preset **VR 180/360**, tự gắn thông tin định dạng VR vào tên file để trình phát nhận đúng.
- VR180 và VR360 trộn chung timeline được, tự cắt và vừa khung. (tr. PDF 100–103)

### Apple Immersive và Fusion
- Foveated Rendering: dồn độ nét vào một vùng để giảm dung lượng. Color page > 3D > icon Foveation, tab Clip hoặc Timeline.
- Fusion: LatLong Patcher chỉnh trường nhìn theo kính, PanoMap thêm xoay immersive và ILPD retargeting. (tr. PDF 104)

## 8. Fairlight
### Folder Tracks: gom track cho gọn
- **Tạo:** chọn từ hai track > chuột phải > **Add Tracks to New Folder**.
- Bấm tam giác góc trên trái để gập còn một dòng, bấm lại để mở. Bấm tên để đổi tên. Lồng tối đa **3 cấp**.
- Gập lại vẫn chỉnh được trên dạng gộp; Solo và Mute cả nhóm. Khi gập không có waveform và level meter, cần xem thì mở ra.
- **Bỏ nhóm:** chuột phải folder track > **Delete Track**; các track gốc trở lại, không mất.
- Ví dụ cách chia cho video ngắn (ngoài sách): thoại, SFX, nhạc. (tr. PDF 105–107)

### Phím C
Rê chuột tới đâu bấm **C** thì playhead nhảy tới đó, như ở Edit page. (tr. PDF 107)

## 9. Fusion
### Krokodove: bộ motion graphics tích hợp sẵn
Bộ công cụ bên thứ ba nổi tiếng, giờ có sẵn trong Fusion và Edit effects. (Sách ghi hai con số: phần mở đầu "hơn 70", phần Fusion "hơn 100".)

| Nhóm | Công cụ | Ý chính |
|---|---|---|
| 3D | Mapped Duplicate 3D | Lưới vật thể 3D nhân bản, dùng ảnh điều khiển vị trí, xoay, cỡ, thời điểm |
| Image Tools | Bounding Box, Color Map, Connect, Dither, Extend, Fragments, Grow, Grow Color, Microwaves, Pack, Painterly, Rasterize, Time Mapper, Worm | Vỡ mảnh, tia sáng, chất tranh vẽ, chấm half-tone, đường nối điểm |
| Color | Invert, Match Color, Recolor, Replace Color, Threshold | Thay và cô lập màu |
| Create | Blobs, Generate, Lines, Pattern, Shapes | Tạo nền hoạ tiết |
| Pixel | Average, Bevel, Channel Shifter, Clean Edges, Deflicker, Duplicate, Extrude, Noise, Plastic, Positioner, Push, Rest, Seamless, Seamless Loop, Sort | Lệch kênh màu, khử nhấp nháy, trượt chuyển hình, vòng lặp liền mạch |
| Position / Vector | Contour, Vector Visualisation | Viền đồng mức; xem hướng chuyển động |
| Warp | Bend, Directional Scale, Kaleidoscope, Mirror, Offset, Radial, Relative Transform, Segment Transform, Shear, Shuffle, Spherize, Stretch | Bẻ cong, kính vạn hoa, chia ô, kéo giãn |
| Modifiers | Beat, Color Switcher, Random | Điều khiển thông số tự động |
| Text Modifiers | Formula, From File, Juggle, Write | Chữ từ file txt, xáo chữ, gõ máy |

(tr. PDF 108–111)

Đáng thử cho video ngắn (nhận định của người ghi):

- **Beat**: nhịp theo Beats per Minute hoặc Frames per Beat, có Attack, Decay, Sustain, Release. Hợp cho hình nhún theo nhạc biết trước BPM.
- **Write**: chữ gõ dần có con trỏ, có Prefix luôn hiện.
- **From File**: nạp file txt, hiện từng dòng theo thời lượng cố định hoặc tuỳ chỉnh.
- **Deflicker**: khử nhấp nháy đèn cục bộ hoặc toàn khung.
- **Seamless Loop**: làm nền chạy lặp không thấy mối nối. (tr. PDF 110–111)

### Fairlight Animator: âm thanh điều khiển chuyển động
- Trong Fusion: chuột phải một thông số > **Modify With > Fairlight Animator**. Chỉnh ở tab **Modifiers** của Inspector.
- Lấy âm từ clip trên timeline hoặc Media Pool, dùng mức âm để điều khiển thông số số học bất kỳ.
- Giao diện có: Clip Name, Analysis (hình trong sách đang chọn Level), Scale (1.0), Offset (0.0). Scale là biên độ phản ứng, Offset là giá trị nền (cách hiểu của người ghi, sách không giải thích). (tr. PDF 115–116)

### Macro Editor làm lại: tự tạo template
**Dùng khi:** có bộ node hay dùng (tiêu đề, khung tên) muốn đóng gói thành một cái, chỉ chừa vài nút chỉnh, rồi dùng ngay ở Edit page.
1. Chọn các node > chuột phải > **Macro > Create Macro**.
2. Đặt tên; bấm chuột phải icon đũa thần để chọn ảnh thumbnail.
3. Cột trái: tích **Export** cho thông số muốn lộ ra. Đặt Name, Default, Minimum, Maximum.
4. Cột phải là Inspector Preview xem trực tiếp; kéo thả đổi thứ tự, thêm hoặc đổi tên trang.
5. Add Separator, Add Spacer để tách nhóm; **Add Nest** để gấp gọn thông số ít dùng (Default 1 là mở sẵn, 0 là đóng).
6. Thử nhanh: menu ba chấm > **Copy Macro**, dán vào node editor.
7. Lưu: **Save As Macro** (một node), **Save As Group** (mở ra được), hoặc **Save to Edit Template** thành Title, Generator, Effect, Transition, xuất hiện trong danh sách effect của Cut/Edit. (tr. PDF 112–115)

### SpeedWarp node
- Node retime bằng AI, dựng khung trung gian để slow motion mượt.
- Speed: 1.0 bình thường, 0.5 chậm một nửa, 2.0 nhanh gấp đôi. Delay: dời khung bắt đầu, ví dụ 10 hoặc −10. Mode: Faster/Better. (tr. PDF 144–145)

### Multi-Inspector: chỉnh nhiều node một lúc
- Chọn nhiều node, bấm icon **Combine Selected Tools** ở đầu Inspector; chỉ còn thông số chung, chỉnh một lần áp cho tất cả.
- Giá trị khác nhau thì kéo ô số để cộng/trừ đều, giữ độ chênh; với Size/Scale thì nhân tỉ lệ. Giữ **Opt/Alt** khi kéo để đổi giữa hai kiểu.
- Chuột phải thông số > **Set Values To**: First, Middle, Minimum, Maximum, Spread (dàn đều), Jitter (thêm ngẫu nhiên). (tr. PDF 130–131)

### MultiText và giao diện Fusion
- MultiText: cải thiện vị trí, căn lề, nhập CSV; thêm Pivot ở tab Layout. (tr. PDF 117)
- Node MediaIn hiện tên clip thay cho MediaIn#. (tr. PDF 143)
- Keyframes và Spline Editor tách thành cửa sổ riêng bằng icon Undock. (tr. PDF 143)
- Spline Editor: phím **,** và **.** nhích keyframe sang trái, sang phải. (tr. PDF 144)
- Guides và Rulers: khoá, có preset, bắt dính tốt hơn. (tr. PDF 143)
- Relight nhanh tới 2 lần, Depth Map nhanh tới 6 lần. Preview của Fusion phát được qua Remote Monitoring. (tr. PDF 144)

### Biến metadata trong đường dẫn và expression
- Tạo biến ở Fusion preferences, mục **Variables Map** (Global cho mọi comp, Comp cho riêng một comp).
- Trong expression: `fu.vars.[tên]`, `comp.vars.[tên]`; metadata: `fu.vars.metadata.[tên]`; dữ liệu Resolve: `fu.vars.resolve["Timeline Name"]` (chỉ trên Fusion page).
- Trong Filename của Saver: gõ `%{tên}`; metadata đầu vào `%{metadata.tên}`; của Resolve `%{resolve:tên}`. (tr. PDF 141–142)

### Optical Flow và Lens Distort
- Optical Flow xuất vector thành layer riêng (Vector, Back Vector), dùng cho Smooth Motion, Vector Denoise, Vector Transform, Vector Warp, TimeSpeed và TimeStretcher (chế độ Flow).
- Lens Distort có hiệu chỉnh bằng bàn cờ và chạy được trên GPU. (tr. PDF 142)

### 3D và USD (chuyên sâu)
| Tính năng | Tóm tắt | Trang |
|---|---|---|
| USD SDK 25.11, Hydra 2.0 | Cập nhật renderer Storm; uRenderer có AOV Neye (normal theo camera) | 118 |
| Is Matte | Che vật phía sau hoặc khoét alpha, có trong công cụ hình học USD và uReplaceMaterial | 118 |
| uProjector | Chiếu ảnh lên hình USD. Chế độ Light phải bật Lighting và bỏ qua alpha; chế độ Texture cần uCatcher và cắt theo alpha | 119–122 |
| uCatcher | Bắt ảnh chiếu kiểu Texture thành texture map. Không có nguồn chiếu Texture thì vật thành trong suốt | 123–125 |
| uCamera | Có thêm Image Input để chiếu khớp camera | 118, 120 |
| Cryptomatte | Renderer3D (hardware) tạo matte theo vật thể hoặc vật liệu, lưu được ra OpenEXR | 125 |
| CreateReliefMap + ReliefMap | Tạo chiều sâu bề mặt từ ảnh 2D, tự che bóng được, khác bump map | 125–129 |
| USD Loader | Fusion bản độc lập đặt được khoảng in-out chung khi nhập USD | 125 |
| Multilayer | Hỗ trợ cho stereoscopic 3D và ảnh deep | 131 |

Chi tiết hay dùng của uProjector: Color Temperature mặc định 6500K; Decay mặc định Quadratic; góc cone tối đa 180 độ; Fit Method có Inside, Width, Height, Outside, Stretch; Enable Shadows mặc định bật, tăng Shadow Map Size thì nét hơn nhưng tốn bộ nhớ. (tr. PDF 121–122)

Nối ReliefMap: ảnh/Text+ → CreateReliefMap → ngõ trắng của ReliefMap; vật liệu (Blinn, Phong...) → ngõ vàng; ngõ ra → Shape3D. CreateReliefMap có Map Type (Relief, Relaxed Cone, Cone), Depth Scale, Pre Blur, Flip Depth. Kiểu Cone đẹp hơn nhưng nặng. (tr. PDF 126–129)

### dColorCorrector: chỉnh màu ảnh deep
- Dành cho ảnh deep (như EXR deep), không phải clip thường. Bốn tab: Correction, Ranges, Options, Settings. Ngõ vàng nhận ảnh, ngõ xanh nhận mask.
- Correction có bốn kiểu: Colors, Levels, Histogram (khớp với ảnh tham chiếu bằng Match hoặc Equalize), Suppress (kéo chấm màu vào tâm để bớt màu đó).
- Range gồm Shadows, Midtones, Highlights, Master; mỗi vùng độc lập, Master áp sau cùng.
- Khái niệm dùng chung với các công cụ màu khác:
  - Gain là phép nhân, vùng đen không đổi (0.5 × 1.2 = 0.6).
  - Lift co giãn quanh điểm trắng, trắng không đổi, vùng tối bị ảnh hưởng nhiều nhất.
  - Gamma đổi xám giữa, đen và trắng đứng yên.
  - Brightness cộng đều vào mọi pixel.
  - Saturation 0 là xám, 1.0 là nguyên gốc.
- Color wheel: giữ **Command/Ctrl** để chỉnh mịn, **Shift** để khoá một trục.
- Tab Ranges: chọn Shadows/Highlights để xem vùng được chọn dạng trắng đen; xuất vùng đó làm matte bằng ô **Output the Range You See Now as Final Render**.
- Tab Options: Histogram Proxy Scale (số thấp chính xác hơn), Process Order (gamma trước hay sau levels), Apply Mask Inverted. (tr. PDF 131–140)

## 10. General: việc chung toàn chương trình
### Background Rendering
- Chạy nền render, quick export, tạo proxy, phân tích transcription và phân loại âm thanh, trong lúc vẫn dựng tiếp.
- **Mặc định tắt** vì có thể làm máy ì. Bật ở **DaVinci Resolve > Preferences > System > Background Tasks**:
  - Enable background renders.
  - Pause background renders on foreground activity: đang thao tác thì tạm dừng nền, nghỉ tay thì chạy tiếp. Máy yếu nên để bật (nhận định của người ghi).
  - Tasks Options: tích riêng Transcription, Proxy Generation.
- Tiến độ xem ở popup thanh dưới cùng. (tr. PDF 146–147)

### Data Burn-In mới: chữ, logo in lên hình
- Mở **Workspace > Data Burn-In**, chọn tab **Project** (mọi clip trong timeline) hoặc **Clip** (chỉ clip đang chọn).
- Ba cột: trái chọn trường metadata (bấm +), giữa là Burn-In Fields (trộn chữ gõ tay với biến, gõ `%` để gọi), phải là Overlay Controls.
- Overlay Controls: Display Length (Entire Clip hoặc Frames), Display During (First/Last và số khung), font, cỡ, căn lề, màu, độ mờ, nền, Placement, Position X/Y.
- **Chèn logo:** thêm trường logo ở cột trái, bấm Import để chọn ảnh, chỉnh vị trí như chữ. Dùng làm watermark được.
- Phải bấm **Save** mới có hiệu lực. (tr. PDF 147–148)

### Tìm trong Preferences và Project Settings
Cả hai có ô tìm. Gõ tên thiết lập, bấm kết quả là tới đúng trang và mục đó được tô sáng. (tr. PDF 149)

### Project nhiều người và Cloud
- Dynamic Project Switching dùng được với multi-user project: nạp nhiều project vào RAM để copy/paste qua lại.
- Đồng bộ Blackmagic Cloud nhanh tới 3 lần. (tr. PDF 149)

## 11. Codec và định dạng
| Nhóm | Mới |
|---|---|
| Ảnh RAW | Đọc Canon CR3 và Fujifilm RAF (có chỉnh RAW), Apple ProRAW; Nikon NEF và Sony ARW tốt hơn |
| Ảnh | Xuất HEIF trên macOS và Windows; EXIF đầy đủ hơn |
| H.265 | MainConcept H.265 và MV-HEVC xuất 4:2:0, 4:2:2 |
| Intel QuickSync | Giải mã H.264 4:2:2 và AVC intra; xuất AV1 4:4:4 |
| Nvidia | Giải mã MV-HEVC |
| Windows ARM | Giải mã H.265 4:2:2 10 bit |
| Broadcast | MXF đang ghi (growing file) nhanh và rộng hơn; MXF OP1a cho MPEG-2 |
| HDR | Gói IMF ISXD bổ sung cho HDR Vivid |
| Âm thanh | Xuất ambisonic chỉ có tiếng, nhiều output |
| Xuất file | Mỗi render job tự ghi đè được output của RCM hoặc ACES |

- Danh sách này chỉ là phần **mới thêm**, không phải toàn bộ codec Resolve hỗ trợ.
- Tài liệu này không có hướng dẫn thông số xuất riêng cho TikTok hay mức LUFS. (tr. PDF 150)

## Phím tắt gặp trong phần này
| Phím | Việc | Ở đâu | Trang |
|---|---|---|---|
| Shift-Space | Mở hộp tìm effect | Photo page | 13 |
| H (giữ) | Hand Mode, xem 100% | Photo Viewer | 17 |
| C | Chụp ảnh | Photo, khi Capture đang mở | 35 |
| 1–5, 0 | Đặt sao, 0 xoá sao | Photo Album và Media Pool (Photo page) | 35 |
| S / X | Good Take / Rejected, bấm lại để bỏ | Photo page | 35 |
| Command-[ / Command-] | Xoay trái / xoay phải | Photo page | 35 |
| Shift-[ / Shift-] | Lật ngang / lật dọc | Photo page | 35 |
| Command-R | Reset Photo | Photo Inspector đang được chọn | 29, 35 |
| Shift-R | Remove All Photo Effects | Photo Inspector đang được chọn | 29, 35 |
| Command-Shift-R | Remove and Reset All | Photo Inspector đang được chọn | 29, 35 |
| X (rê chuột trên thumbnail) | Đánh dấu in/out theo vạch vàng | Kết quả IntelliSearch, kiểu Full Clips | 40 |
| Option + kéo góc | Làm xiên nhóm keyframe | Shape Box, Keyframe Editor | 65 |
| Alt + chuột trái, kéo | Thêm và đặt keyframe âm thanh | Edit timeline | 67 |
| Control-Command-Space (Mac) | Bảng emoji | Text+, MultiText | 71 |
| Windows + . (Windows) | Bảng emoji | Text+, MultiText | 71 |
| Command-T | Tab bin mới | Media Pool | 82 |
| Command-W (Mac), Ctrl-W (Windows/Linux) | Đóng tab bin | Media Pool | 82 |
| C | Playhead nhảy tới con trỏ chuột | Edit, Fairlight | 107 |
| Opt/Alt + kéo | Đổi giữa cộng và nhân giá trị | Fusion Multi-Inspector | 130 |
| Command/Ctrl + kéo | Chỉnh mịn | Color wheel của dColorCorrector | 133 |
| Shift + kéo | Khoá một trục | Color wheel của dColorCorrector | 133 |
| , và . | Nhích keyframe trái / phải | Fusion Spline Editor | 144 |

## Từ khoá tra nhanh
| Thuật ngữ | Tr. PDF | Thuật ngữ | Tr. PDF | Thuật ngữ | Tr. PDF |
|---|---|---|---|---|---|
| ACES AMF | 95 | Adobe RGB | 95 | Affinity .af, Split Layers in Place | 60–62 |
| AI Clip Analysis | 39 | Aurora (Film Look Creator) | 93 | Background Rendering, Background Tasks | 146–147 |
| Blemish Removal | 54 | CineFocus | 32–34, 45–51 | Clip Group version | 91 |
| Codec Support | 150 | Compare with Timeline Backup | 76 | Cryptomatte | 125 |
| Data Burn-In, logo | 147–148 | dColorCorrector | 131–140 | Deliver ảnh tĩnh | 30–31 |
| DRT import | 76 | Emoji, color font | 71, 117 | Extras Download Manager | 38, 42, 55, 57 |
| Face Age Transformer | 51–52 | Face Gallery, Manage Faces | 40–42 | Face Reshaper | 52–54 |
| Fairlight Animator | 115–116 | Folder Tracks | 105–107 | Font Browser | 68–69 |
| HDR Vivid, HDR scopes | 94–95 | Immersive, VR180, VR360 | 100–104 | IntelliScript .fdx | 80 |
| IntelliSearch | 38–42 | Keyframe Loop, Ping Pong, Step, Shape Box | 63–65 | Krokodove | 108–111 |
| Layer List (node graph) | 91–92 | Lightbox | 17 | Lottie, OGraf, OGrafLoader | 67, 116 |
| Macro Editor, Edit Template | 112–115 | Magic Mask 2, external matte | 90 | Media Pool tabs | 82 |
| Mono trên track stereo | 74 | Motion DeBlur | 57–59 | Multicam All Angles | 72 |
| Multi-Inspector | 130–131 | MultiMaster Trim Manager | 88–89 | Node stack 8 lớp | 93 |
| Offline clips Smart Bin | 86 | Photo Album | 13–15 | Photo Album Preview Resolution | 37 |
| Picture in Picture | 97–99 | Poster Frame | 86 | Quick Export (ảnh) | 21 |
| RAW ảnh, định dạng hỗ trợ | 26–27, 35 | ReliefMap, CreateReliefMap | 125–129 | Replay | 72–74 |
| Retime bezier | 62 | Slate Finder, Slate ID | 55 | Speech Generator, Custom Voice | 42–44 |
| Speed Warp Metal | 80 | SpeedWarp node | 144–145 | Spell check | 71, 117 |
| Star Rating | 83 | Subframe audio | 67 | Subtitle Fade | 81 |
| Subtitle Find and Replace | 77 | Tethering, Capture | 22–25 | Transcription Column | 87 |
| UltraSharpen | 56 | uProjector, uCatcher | 118–125 | Variables Map | 141–142 |
| Video Collage | 97 | Word Timings | 78–79 |  |  |
