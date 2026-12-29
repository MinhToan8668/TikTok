# Màu phần 3: khung hình, khử nhiễu, cache, RAW, xuất file

Nguồn: The Colorist Guide to DaVinci Resolve 20, PDF tr. 369–496 (bài 8, 9, 10, phụ lục A, B, mục lục tra cứu).
Số trang ghi ở đây là số trang của tệp PDF. Số in ở chân trang sách = số PDF trừ 26.
Chỗ đánh dấu "(ngoài sách)" là ghi chú thêm, không lấy từ sách.

## Bài 8: Chỉnh thuộc tính hình ảnh
### Độ phân giải timeline và tính độc lập độ phân giải
- Đổi ở Project Settings > Master Settings > Timeline resolution, rồi Save.
- Resolve không phụ thuộc độ phân giải: đổi 1080p sang 4K (hoặc đổi tỉ lệ khung) thì Power Window, hiệu ứng, chữ, generator, vị trí clip
  tự co giãn theo. Không phải chỉnh lại từng vignette hay window.
- Sau khi đổi mà viewer trông như bị phóng to: Shift-Z để khung hình vừa lại viewer.
- UHD 3840 x 2160 và HD 1920 x 1080 cùng tỉ lệ 16:9 (1.77:1) nên đổi qua lại không lệch khung.
(tr. PDF 370–373, 406)

### Video dọc
- Ngay dưới phần Timeline resolution có ô "Use vertical resolution". Bật lên thì khung thành dọc, vị trí các thành phần được giữ,
  đồng thời Resolve sắp lại bố cục các trang để hợp với viewer dọc.
- Làm TikTok/Reels thì nên bật ngay từ đầu dự án (ngoài sách).
- Độ phân giải tự nhập (Custom) dùng được, nhưng kích thước lạ có thể không phát được trên một số máy phát/máy chiếu.
  Nếu thiết bị đích chỉ nhận chuẩn phổ biến: giữ preset chuẩn rồi tạo tỉ lệ mong muốn bằng blanking (dải đen).
(tr. PDF 373)

### Clip độ phân giải thấp trong timeline cao: Super Scale
- Dùng khi đưa footage 1080p vào timeline 4K.
- Trong media pool chọn clip > chuột phải > Clip Attributes > tab Video > Super Scale > 2x hoặc cao hơn.
- Nét hơn hẳn cách phóng thường, đổi lại rất nặng máy, có thể không còn phát thời gian thực.
(tr. PDF 371)

### Dựng ở 1080p, xuất ở 4K
- Footage 4K có thể để timeline 2K hoặc 1080p lúc dựng cho nhẹ, rồi đổi về 4K trước khi xuất.
- Bẫy: qualifier và các công cụ secondary dựa trên key kém chính xác hơn ở độ phân giải thấp.
  Vì vậy nên trả timeline về đúng độ phân giải của footage **trước khi** làm màu và ghép hình, không đợi tới lúc xuất.
(tr. PDF 375)

### Các chế độ của Sizing palette
Chọn chế độ ở góc trên bên phải Sizing palette (trang Color).

| Chế độ | Tác động lên | Dùng khi |
|---|---|---|
| Edit Sizing | Clip, chính là Transform trong Inspector của trang Edit | Xem/chỉnh phần khung do người dựng đặt |
| Input Sizing | Clip, nhưng lưu riêng cho trang Color | Người làm màu chỉnh khung mà không đụng vào thiết lập của người dựng |
| Output Sizing | Toàn bộ timeline | Phóng cả timeline để lấp dải đen, đổi chuẩn khung |
| Node Sizing | Chỉ node đang chọn | Nhân bản hình, lấy mảng hình này che mảng khác |
| Reference Sizing | Still hoặc phim tham chiếu đang wipe | Chỉnh khung ảnh tham chiếu để so |
- Các mức cộng dồn: phóng cả timeline bằng Output Sizing, sau đó vẫn chỉnh Pan/Tilt từng clip bằng Input Sizing theo nội dung cảnh.
- Ví dụ của Output Sizing: footage 4K DCI đặt trong timeline 4K UHD sẽ có dải đen; phóng nhẹ ở Output Sizing là kín khung.
- Khi copy grade hoặc áp still, chọn có mang theo sizing hay không ở Mark > Keyframe Timeline Mode (màu, sizing, hoặc cả hai).
  Hữu ích khi dán màu mà khung của clip đích bị đổi ngoài ý muốn.
(tr. PDF 373–375)

### Che vật thể bằng Node Sizing
Dùng khi muốn xoá biển hiệu, chữ trên tường bằng cách lấy mảng hình bên cạnh đắp lên.

1. Tạo serial node mới riêng cho việc che.
2. Window palette: vẽ curve window quanh vật cần xoá, tăng Softness một chút (sách dùng Soft 1 = 0.20) để mép không lộ.
3. Sizing palette: chuyển sang Node Sizing.
4. Bật **Key Lock** để window đứng yên, chỉ khung hình bên trong dịch chuyển.
5. Kéo Tilt/Pan tới khi mảng trống phủ lên vật.

Lưu ý:
- Muốn che vật thứ hai theo cùng hướng dịch: thêm window nữa trong cùng node là được che ngay. Tạm tắt node để thấy vật thật khi chỉnh điểm window.
- Các vật không cùng hướng dịch thì mỗi vật một node.
- Cách này hợp với máy quay đứng yên, ánh sáng đều, xung quanh có đủ mảng trống. Cảnh chuyển động hoặc ánh sáng thay đổi thì dùng Patch Replacer;
  phức tạp hơn nữa thì sang trang Fusion.
(tr. PDF 376–377, 381)

### Patch Replacer: che vật và tự khớp màu (Studio)
- Ở đâu: Effects > Resolve FX Revival > Patch Replacer, kéo lên một serial node riêng.
- Viewer hiện hai vòng oval: **source** (bên trái, nơi lấy mẫu) và **target** (bên phải, nơi đắp, tự chỉnh màu cho hợp xung quanh).

Thứ tự:
1. Kéo target phủ vật, tính cả bóng của vật.
2. Kéo source vào mảng trống gần đó, vì ánh sáng gần giống nhau.
3. Bật **Keep Original Detail** để nhìn xuyên qua target, kiểm tra đã trùm hết vật chưa.
4. Máy quay có chuyển động thì phải track (mục sau).
5. Track xong tắt Keep Original Detail để lớp che hiện trở lại, tắt onscreen controls, phát thử.
(tr. PDF 378–381)

### Track hiệu ứng (chế độ FX của Tracker palette)
1. Đưa playhead về khung đầu clip.
2. Tracker palette > chọn mode **FX** ở góc trên bên phải.
3. Chọn loại tracker ở góc dưới bên phải.
4. Bấm **Add Tracker Point** (góc dưới bên trái). Dấu thập xanh hiện giữa khung; kéo nó tới vật cần bám, dấu đổi sang đỏ khi đã rời vị trí mặc định.
5. Bấm Track Forward.

| Loại | Cách làm việc | Hợp với |
|---|---|---|
| Point Tracker | Nhận mẫu điểm ảnh theo thời gian | Điểm nét, tương phản cao, không bị che |
| AI IntelliTrack (Studio) | DaVinci AI Neural Engine nhận diện vật/bề mặt | Tương phản thấp, mờ chuyển động, hình rối |
| Cloud Tracker | Theo điểm ảnh bên trong Power Window | Chỉ có ở mode Window |
- Đặt điểm bám lên chính vật cần theo, hoặc một điểm dễ bám nằm trên cùng mặt phẳng với vật.
(tr. PDF 379–381)

### Keyframe: động và tĩnh
- Chuyển động cần tối thiểu hai keyframe, mỗi cái gồm thời điểm và giá trị.
- **Dynamic keyframe** (hình thoi): giá trị đổi dần giữa hai mốc. Có tam giác mờ nối giữa hai keyframe khi đã thành chuyển động.
- **Static keyframe** (hình tròn): giá trị nhảy ngay khi playhead chạm tới.
- Trộn hai loại được: đèn bật đột ngột (tĩnh) rồi sáng và ấm dần lên (động).
(tr. PDF 381–386, 406)

### Dùng Keyframes Editor trong trang Color
- Mở Keyframes ở bên phải các palette. Có hàng Master (tổng hợp), một hàng Corrector cho mỗi node, và hàng Sizing cho khung hình cả clip.
- Bấm mũi tên cạnh Corrector/Sizing để mở từng nhóm thông số, khi cần nhiều chuyển động khác nhau trong cùng một node.
  Thường mỗi node chỉ animate một thứ nên không cần mở.
- Nút Expand ("Split Primary and Secondary Views") ở góc trên bên phải làm bảng rộng ra.
- [ và ] để nhảy giữa các keyframe.
- Kéo keyframe xa nhau thì chuyển động chậm lại, gần nhau thì nhanh lên.

Animate khung hình (giả pan/zoom máy quay):
1. Bấm biểu tượng hình thoi cạnh Sizing để bật ghi keyframe.
2. Ở khung đầu, chuột phải keyframe tròn > **Change to Dynamic Keyframe** (mặc định tạo ra là static).
3. Tới khung cuối, để Sizing palette ở **Input Sizing**, đổi Zoom/Pan/Tilt. Keyframe thứ hai tự sinh.

Animate màu: chọn node, bấm hình thoi ở hàng Corrector của node đó, chỉnh màu ở khung đầu, sang khung cuối chỉnh lại.

Bẫy: quên đổi static thành dynamic thì hình sẽ nhảy cóc thay vì chạy mượt.
(tr. PDF 382–388)

### Làm chuyển động bớt máy móc: Change Dynamic Attributes
- Chuyển động tuyến tính nhìn giả. Chuột phải keyframe đầu > **Change Dynamic Attributes**. Bảng Dissolve Type quyết định cách chạy từ keyframe này tới keyframe kế.
- Tăng Start Dissolve (sách dùng 2): khởi động chậm rồi tăng dần tới tốc độ đều, giống tay người xoay ống kính.
(tr. PDF 384–386)

### Ý tưởng: giả cảnh bình minh bằng keyframe màu
| | Khung đầu (trước bình minh) | Khung cuối (sau bình minh) |
|---|---|---|
| Gamma | Hạ master wheel, kéo màu về xanh lam | Reset |
| Saturation | 35 (tối thì mắt thấy ít màu hơn) | 50 (mặc định) |
| Contrast | giữ | 1.300, ra bóng đen toà nhà |
| Gain | giữ | Kéo về vàng |
| Highlights | giữ | 50, sáng đường chân trời |
- Trước đó nên mở rộng sáng tối ở node riêng: sách dùng Gamma master 0.25 và Shadow master (log wheels) 0.20 cho footage quay tối.
- Ứng dụng thực tế nhất: bù nhiệt độ màu khi người quay đi từ trong nhà ra ngoài trời (tài liệu, đám cưới). Ứng dụng sáng tạo: báo hiệu tâm trạng nhân vật đổi.
(tr. PDF 382, 386–388)

### Khử nhiễu: Motion Effects palette (Studio)
- Ở đâu: trang Color > Motion Effects. Nên làm trong **một node riêng** (đặt tên Denoise) để bật tắt.
- Cũng có dạng hiệu ứng: Effects Library > Resolve FX Revival > Noise Reduction, thả thẳng lên clip ở trang Edit/Cut, cùng bộ thông số.
- Khi chỉnh: phóng viewer 100–150%, đứng ở khung sáng nhất của clip (nhiễu lộ rõ khi vùng tối bị kéo sáng).

| Khu vực | Làm gì |
|---|---|
| Temporal NR | So nhiều khung liên tiếp để tách nhiễu khỏi hình, chừa vật chuyển động để không nhoè |
| Spatial NR | Lọc nhiễu tần số cao trong từng khung, bắt nhiễu mịn mà Temporal bỏ sót |
| Motion Blur | Không khử nhiễu; thêm mờ chuyển động giả cho cảnh hành động |

(tr. PDF 388–390, 393)

### Temporal NR: từng thông số
| Thông số | Ý nghĩa | Chọn thế nào |
|---|---|---|
| Frames | Số khung đem so | 2 là đủ cho cảnh tĩnh. Nhiều hơn thì chính xác hơn, nặng hơn, dễ sinh lỗi khi vật đè lên nhau |
| Mo. Est. Type | Cách dò chuyển động | Faster (nhanh), Better (kỹ), None (cảnh hoàn toàn tĩnh, khử đều cả khung) |
| Motion Range | Tốc độ của vật | Small khi gần như không chuyển động |
| Threshold Luma/Chroma | Độ mạnh, mặc định khoá đôi | Nhiễu chỉ lệch về sáng hoặc về màu thì mở khoá, chỉnh riêng |
| Motion | Ngưỡng loại vùng chuyển động | Thấp: chừa nhiều vùng hơn. Cao: khử rộng hơn |
| Blend | Trộn hình gốc trở lại | Dùng khi hình bắt đầu bóng như nhựa |

Cách tìm Threshold đúng bằng mắt:
1. Đặt tạm một số lớn (sách bắt đầu ở 40).
2. Bật Highlight trong viewer, bấm biểu tượng A/B ở góc trên bên trái (Difference). Hình hiện ra là phần đã bị bỏ đi.
3. Nhìn thấy đường viền đồ vật tức là đang xoá cả chi tiết thật. Giảm tới khi chỉ còn hạt nhiễu (trong ví dụ dừng ở 12).
4. Tắt Highlight, bật/tắt node để so.
(tr. PDF 390–391)

### Spatial NR và AI UltraNR
- Chế độ Faster, Better, Enhanced: dò trong một bán kính và khử theo threshold, nặng dần theo thứ tự đó.
- **AI UltraNR**: chọn mode này rồi bấm **Analyze**. Nó tự tìm mảng phẳng nhất trong khung (có khung vuông hiện lên) để lấy mẫu nhiễu, tự đặt ngưỡng Luma/Chroma.
  Vẫn dời khung vuông hay chỉnh ngưỡng bằng tay được, nhưng sách khuyên cứ để tự động.
- Dán node khử nhiễu sang clip khác thì phải bấm Analyze lại cho từng clip.
- So trước/sau: Cmd-D / Ctrl-D. Soi chi tiết mảnh như cửa sổ xa, dây, nan hoa.
(tr. PDF 392–393, 404)

### Đặt node khử nhiễu ở đâu trong chuỗi node
| Vị trí | Được | Mất |
|---|---|---|
| Đầu chuỗi | Xử lý tín hiệu gốc, sạch nhiễu hơn | Nét biên có thể mềm đi, ảnh hưởng mọi node sau |
| Cuối chuỗi | Biên nét hơn | Nhiễu đã bị kéo tương phản nên khó nhận và khó xoá hết |
| Trước cả INPUT CST (hình còn log) | | AI UltraNR khó nhận mẫu nhiễu, khử quá tay, hình lem. Trong ví dụ là kết quả xấu nhất |
- Trong ví dụ của sách, chỗ tốt nhất là **ngay sau INPUT CST**, trước các node chỉnh sáng và màu. Không có quy tắc cứng: phải thử từng clip.
- Cách thử nhanh: tạo nhiều local version, mỗi version đặt Denoise một chỗ, rồi Cmd-N / Ctrl-N để chuyển qua lại.
- Nhấc node ra khỏi chuỗi: chọn node, bấm E; rồi kéo thả lên đường nối khác. Đổi chỗ hai node: giữ Cmd / Ctrl kéo node này đè node kia.
- Có thể tắt node khử nhiễu lúc làm màu cho nhẹ, nhưng nếu phía sau có qualifier thì nên để bật (key phụ thuộc vào hình đã khử) và dùng render cache.
  Nhớ bật lại trước khi xuất.
(tr. PDF 393–394, 406, 441)

### Render Cache: ý tưởng chung
- Resolve tự kết xuất trước những đoạn nặng khi rảnh để phát mượt. Các cách khác cùng mục đích: giảm độ phân giải phát, giảm chất lượng debayer, proxy, chuyển mã.
- Bật: Playback > Render Cache > **Smart** hoặc **User**.
- Đỏ = đang chờ hoặc đang cache. Xanh dương = đã xong. Phần gần playhead được làm trước.
- Không thấy cache chạy: kiểm tra Project Settings > Master Settings > Working Folders > Cache files location đã đặt chưa, có quyền ghi không.

| Mức cache (theo thứ tự) | Khi nào chạy |
|---|---|
| Fusion Output | Codec nặng như H.265/HEVC, phần lớn RAW, và mọi thứ làm trong trang Fusion |
| Node | Node nặng như khử nhiễu. Node chỉnh màu thường không kích hoạt |
| Color Output (tuỳ chọn) | Cache cả chuỗi node của clip, bật tay |
| Sequence | Chuyển cảnh, chữ, generator ở trang Edit |
- Footage dạng trung gian như DNxHR vốn đã nhẹ nên không cần cache nguồn. Footage điện thoại H.265 thì nên bật Smart
  (sách chỉ nói H.265 kích hoạt cache; phần footage điện thoại là suy ra, ngoài sách).
(tr. PDF 395–399, 406)

### Thứ tự node ảnh hưởng tới cache
- Đổi một node thì mọi node nặng **phía sau** nó phải cache lại; node phía trước không bị ảnh hưởng.
- Vì vậy các node hay chỉnh nên nằm sau Denoise, đỡ phải chờ.
- Sách cho thấy vignette tự nó không kích cache, nhưng đặt trước một node đang được cache thì có.
- Chữ ở track trên làm cả đoạn bên dưới phải cache. Trong lúc làm màu có thể bấm nhãn V2 trên mini-timeline để ẩn track chữ.
(tr. PDF 396–399, 406)

### Smart hay User
| | Smart | User |
|---|---|---|
| Ai quyết định | Resolve tự chọn phần nặng | Chỉ cache khi được ra lệnh |
| Hợp với | Đa số người dùng | Dự án RAW lớn, không muốn cache cả timeline lúc vừa mở |
| Lệnh tay | Vẫn ép On/Off được từng node, clip | Node: chuột phải > Node Cache > On. Cả clip: chuột phải clip > Render Cache Color Output |
- Render Cache Color Output nhanh hơn khi phát vì gom cả chuỗi node, nhưng sửa node nào cũng phải cache lại cả clip.
- Resolve không nhớ lịch sử thay đổi: quay về đúng thiết lập cũ vẫn phải cache lại.
- Dự án lớn: dùng Clips filter lọc các clip có noise reduction rồi cache tay riêng nhóm đó.
(tr. PDF 399–401)

### Chất lượng và vị trí cache
- Đọc đèn GPU status ở góc trên bên trái viewer: xanh lá = đúng tốc độ; đỏ = giật, số bên cạnh là fps thật.
- Vẫn giật: giảm Playback > Timeline Proxy Resolution, hoặc hạ định dạng cache.
- Project Settings > Master Settings > Optimized Media and Render Cache > **Render cache format**.
  - Làm màu nghiêm túc: chọn loại 444 hoặc 4444. Đẹp nhưng tệp rất to.
  - Hạ chất lượng: tiết kiệm ổ, nhưng hình trong viewer và key kém tin cậy.
- Smart Cache bắt đầu chạy nền sau 5 giây không thao tác (mặc định), tăng lên được.
- Ở chế độ User có ô cho phép tự cache chuyển cảnh và composite.
- Thư mục cache nên để ở ổ nhanh, khác ổ chứa Resolve và dự án. Tránh ổ cũ hoặc thư mục đám mây khi mạng yếu.
- Proxy hợp với dựng, không nên dùng khi làm màu và ghép hình. Muốn nhẹ mà vẫn đúng màu: Smart Cache với định dạng cao.
(tr. PDF 401–402, 404)

### Dọn cache
- Playback > Delete Render Cache > Unused (chỉ bản cũ), All (tất cả) hoặc theo clip đang chọn. Không đụng tới footage gốc; lỡ xoá thì Resolve tạo lại.
- Playback > Manage Render Cache: xem dung lượng cache của mọi dự án, tick dự án cũ > Clear Selected Cache.
- Tự xoá theo số ngày: Preferences > User > Cache Management.
- Mẹo chữa lỗi: viewer hiện sai, ví dụ Media Offline trong khi clip vẫn nối, thì xoá cache kiểu All để ép tạo lại.
(tr. PDF 403–404)

## Bài 9: Dự án RAW và footage HDR
### RAW là gì
- RAW lưu cường độ ánh sáng ở từng điểm cảm biến, chưa phải điểm ảnh có màu. Phải **debayer** (còn gọi là demosaic) mới xem được.
- Mỗi điểm chỉ nhận một màu qua bộ lọc; xanh lá được thu gấp đôi đỏ và xanh lam, giống cách mắt người cảm nhận.
- Lợi: dải sáng rộng, gam màu rộng, chỉnh lại được ISO, phơi sáng, cân bằng trắng sau khi quay. Giữ nhiều metadata máy quay nhất
  (xem ở Metadata panel, nhóm Camera).
- Blackmagic RAW (.braw): debayer một phần ngay trong máy quay, có tăng tốc GPU, tệp nhỏ, một clip là một tệp thay vì chuỗi ảnh.
- Kiểm tra clip có phải RAW không: đặt lên timeline, sang trang Color, mở **Camera Raw** palette. Sáng lên và có Decode Quality, Decode Using là RAW; mờ là không.
(tr. PDF 407–409, 413)

### Clip lệch tỉ lệ khung so với timeline
- Mặc định Resolve thu clip cho lọt khung nên có dải đen.
- Muốn đồng loạt đầy khung: Project Settings > Image Scaling > Input Scaling > Mismatched resolution files > **Scale full frame with crop**.
- Phần bị cắt không mất, kéo lại được bằng Input Sizing.
- Áp dụng tốt khi thả clip ngang vào timeline dọc (ngoài sách).
(tr. PDF 410)

### ACES
ACES là khung quản lý màu theo scene-referred, chung cho nhiều phần mềm, dùng nhiều ở hãng hậu kỳ lớn và dịch vụ streaming.

| Tên | Bản chất | Dùng cho |
|---|---|---|
| AP0 | Gam rất rộng, tuyến tính | Lưu trữ lâu dài |
| AP1 | Hẹp hơn AP0 nhưng vẫn rộng hơn mọi chuẩn giao hàng | Làm màu, ghép hình |
| ACEScc | AP1 + đường log | Làm màu |
| ACEScct | Như ACEScc nhưng chân đường cong cao hơn, vùng tối đục hơn khi chỉnh lift | Làm màu, ai thích chất phim |
| ACEScg | AP1 + tuyến tính | VFX |
- Có đầu vào (IDT) và đầu ra (ODT). ACES tự là không gian làm việc nên không có mục Timeline color space như RCM.
- Bật cả dự án ở Project Settings > Color Management, hoặc từng node bằng hiệu ứng ACES Transform.

Thiết lập trong bài: Color science = ACEScc; ACES version = 2.0; AMF = None; ACES Input Transform = No Input Transform;
ACES Output Transform = Rec.709 BT.1886; tick "Use color space aware grading tools" để qualifier, curves chạy đúng trong gam rộng.

- Clip RAW được Resolve tự nhận định dạng, không cần khai đầu vào (đúng với cả ACES lẫn RCM). Input transform chỉ tác động lên clip không phải RAW.
- "Process node LUTs in" chỉ ảnh hưởng LUT dạng CLF.
(tr. PDF 411–413, 436)

### Thiết lập Camera Raw cho cả dự án
- Project Settings > Camera Raw > RAW Profile > chọn đúng loại máy (ví dụ Blackmagic RAW).
- **Decode quality**: Full res. (mặc định), Half, Quarter. Hạ xuống cho nhẹ lúc làm việc; khi xuất tick "Force debayer to highest quality".
  Riêng Fusion luôn debayer ở độ phân giải gốc.
- **Decode using**:

| Lựa chọn | Lấy thông số từ đâu |
|---|---|
| Camera metadata (mặc định) | Thiết lập lúc quay |
| Blackmagic RAW default | Bỏ thiết lập lúc quay, dùng tệp sidecar nếu có |
| Project | Tự chỉnh trong bảng ở nửa dưới, áp cho cả dự án |
- Tệp sidecar được ưu tiên hơn metadata nhúng trong clip. Xoá hoặc dời sidecar thì quay về metadata nhúng.
  Sidecar tiện để chia sẻ thiết lập debayer và xem trước bằng Blackmagic RAW player.
(tr. PDF 414–415)

### Camera Raw palette cho từng clip
1. Trang Color > Camera Raw (nhóm palette bên trái) > **Decode Using = Clip** để tách khỏi thiết lập dự án.
2. ISO: chỉnh theo nấc. Exposure: chỉnh số lẻ, mịn hơn.
3. **Highlight Recovery**: tick khi vùng sáng bị phẳng ở đỉnh waveform. Nó giải mã thêm dữ liệu vùng sáng mà chế độ thường bỏ qua để chạy nhanh.
4. Color Temp để đổi nhiệt màu; White Balance = As Shot để về như lúc quay.

- Bước này xảy ra trước cả node đầu tiên, nên chỉ dùng để đặt điểm xuất phát (ISO, phơi sáng). Đừng cân màu, chỉnh tương phản hay tạo look ở đây:
  Node Editor không hiện dấu vết gì, về sau khó lần.
- Mốc hữu ích: đặt ISO sao cho mặt người rơi vào vùng xám giữa của waveform.
- Cảnh vốn rất tối: cố kéo Exposure sẽ vỡ hình. Để nguyên, chỉnh bằng công cụ primary.
- Máy có Dual Native ISO thì palette chỉ hiện dải ISO ứng với mức gốc lúc quay.
- Ô Color Space và Gamma bị khoá khi dự án đã bật color management. Muốn chỉnh thì tắt quản lý màu cấp dự án, chuyển sang làm bằng node (CST).
(tr. PDF 415–419)

### Copy thiết lập RAW sang clip khác
| Nút | Copy gì | Khi nào |
|---|---|---|
| Use Settings | Toàn bộ thông số Camera Raw | Cùng máy, phơi sáng gần giống |
| Use Changes | Chỉ phần đã đổi | Các clip khác nhau, cần giữ ISO/nhiệt màu riêng |
- Chọn clip nguồn, Shift-click để bôi thêm clip đích, rồi bấm nút ở đáy palette.
- Áp still sẽ mang theo cả Camera Raw. Không muốn thì chuột phải trong gallery > **Copy Grade: Preserve Camera Raw settings**.
(tr. PDF 418)

### HDR palette (High Dynamic Range): hiểu cho đúng
- Là công cụ primary có nhiều bánh xe, mỗi bánh lo một dải sáng. Dùng được cho cả footage SDR, và cả khi không bật quản lý màu,
  dù chạy tốt nhất với RCM hoặc ACES (khi đó luôn color space aware).
- Chuyển giữa các bánh xe gọi là **banking**: bấm mũi tên hoặc biểu tượng bánh xe dưới tiêu đề palette.
- **Global** khác Offset của Primaries: Offset đẩy đều cả tín hiệu; Global ghim điểm đen và điểm trắng, nén dần hai đầu nên không cắt mất chi tiết, nhìn tự nhiên hơn.
- Temp/Tint chạy theo quỹ đạo Planckian (đường nhiệt màu tự nhiên) nên đổi ấm lạnh trông thật.
- Contrast/Pivot giữ độ bão hoà cảm nhận, không làm vùng sáng rực màu.
- Black Offset đặt điểm đen thấp nhất và nén nhẹ phần ngay trên nó.
(tr. PDF 419–422)

### Sáu vùng sáng mặc định
| Nhóm tối | Nhóm sáng | Độ rộng |
|---|---|---|
| Shadow | Light | Rộng nhất, đè lên nhau hai stop quanh xám giữa (0 stop = 18% mid-gray) |
| Dark | Highlight | Hẹp hơn, nằm trong vùng trên |
| Black | Specular | Hẹp nhất, sát hai đầu |
- Đồ thị vùng của sách chạy từ -8 tới +8 stop.
- Cách nghĩ: Shadow và Light để chỉnh tổng thể mỗi nửa; Dark/Black và Highlight/Specular để tạo tương phản bên trong.
- Mỗi bánh có Exp (sáng), Sat (bão hoà), điểm màu ở giữa, và hai thanh bên cạnh: Min/Max Range (giới hạn vùng) và Falloff (độ mềm mép).
- Giữ chuột lên biểu tượng cạnh tên vùng để xem vùng đó ăn vào đâu; muốn xem liên tục thì bật Highlight ở viewer.
  Bẫy: đang mở HDR palette thì Highlight hiện vùng HDR chứ không hiện qualifier hay window. Muốn soi công cụ khác phải chuyển palette bên trái đi.
- Menu tuỳ chọn cho đổi cách hiện điểm màu: X và Y, hoặc Angle và Strength.
(tr. PDF 423–425, 436)

### Zones Graph
- Mở bằng nút Zones Graph ở đầu palette; bấm Expand để vừa thấy đồ thị vừa thấy bánh xe.
- Có histogram của khung hiện tại phía sau. Vùng nào không có histogram thì chỉnh cũng vô ích.
- Không thấy histogram: chỉnh một thông số hoặc nhích playhead.
- Kéo tay nắm để đổi ranh giới vùng, thanh dưới để chỉnh Range/Falloff.
- **Create New Zone** ở đáy: tạo vùng riêng kiểu tối hoặc sáng. Lưu bố cục bằng menu tuỳ chọn > **Save As New Preset**, tiện cho phỏng vấn hay phim trường quay lặp lại.
- Sidebar cho phép tắt vùng, đổi sáng/tối, ẩn, xoá (chỉ xoá được vùng tự tạo).
- Menu tuỳ chọn > Bank Global with Color Wheels: gom Global vào hàng bánh xe để hiện bốn vùng cùng lúc.
(tr. PDF 425–430)

### Công thức 1: trời phẳng, mất chi tiết mây
1. Global Sat tăng (ví dụ 1.40) cho cả hình.
2. Dark Exp giảm nhẹ (-0.40) để bụi cây có chiều sâu; Shadow Sat tăng (1.20) cho tiền cảnh.
3. Highlight Exp giảm (-0.80), hạ phần sáng xuống để có chỗ trống.
4. Specular Exp tăng (1.50), kéo giãn đỉnh ra, mây hiện vân.
5. Light Exp tăng (0.40) cho trời sáng lại, kéo điểm màu Light nhẹ về xanh lam.
6. Nếu Light ăn vào núi, cây: nâng Min Range của Light (ví dụ +0.10).

Lý do hạ Highlight rồi nâng Specular: tạo tương phản ngay trong vùng sáng, thay vì chỉ làm tối cả trời.
(tr. PDF 422–427)

### Công thức 2: trong nhà tối, cửa sổ cháy
1. Shadow Exp +1.00 và Sat 1.10 để sáng nội thất.
2. Nới Shadow Range (+3.00) cho phủ cả phòng, Falloff 0.30 cho mềm và trả lại bóng trên tường.
3. Dark Exp +0.30 để đỡ bệt chỗ tối nhất.
4. Highlight Exp -0.70 để đỉnh waveform xuống dưới mép trên; nâng Light Range (+2.20) để chỉ còn cửa sổ bị tác động.
5. Specular Exp -0.90, thêm tương phản cảnh bên ngoài.
6. Cuối cùng cân màu: Temp -2000, Tint -7 (số theo clip mẫu, clip khác phải tự chỉnh).

Nhớ bật Highlight Recovery trước nếu là RAW và cửa sổ bị cắt.
(tr. PDF 418, 428–430)

### Giao hàng HDR
- Xuất SDR thì làm RAW gần giống làm footage thường.
- Xuất HDR: để phần lớn cảnh trung tính quanh 100 nit; vùng trên 100 nit dành cho nguồn sáng và bề mặt bị nắng chiếu thẳng. Đừng làm người xem chói.
(tr. PDF 431)

### Cache khi làm RAW/HDR
- Cache định dạng thấp (ProRes 422 Proxy trên macOS, DNxHR LB trên Windows) làm bầu trời bị sọc màu (banding), waveform cũng bị ảnh hưởng.
- Lỗi này **chỉ nằm trong viewer**, xuất ra không dính. Nhưng nó làm sai qualifier, khử nhiễu, Magic Mask và phán đoán của người làm màu.
- Đặt Render cache format loại 444/4444 hoặc HDR. Codec 12-bit như DNxHR 444, ProRes 4444 đạt chuẩn HDR, dùng lại được khi xuất
  (tick "Use render cached images") để tiết kiệm thời gian.
- Nếu đang dùng cache chất lượng thấp thì tắt cache khi duyệt màu lần cuối.
(tr. PDF 432–433, 436)

## Bài 10: Kiểm tra, duyệt và xuất
### Kiểm timeline bằng Lightbox
- Nút Lightbox ở góc trên bên phải trang Color: hiện toàn bộ clip dạng lưới, dễ thấy clip nào chưa làm màu.
- Information (góc trên bên trái): hiện số clip, timecode, track; bấm đúp để đổi thông tin bên dưới (codec, tên nguồn, version).
- Clip Filter: lọc **Ungraded Clips**, **Noise Reduction**... và Smart Filters theo metadata.
- Color Controls: mở palette ngay trong Lightbox để chỉnh màu; cần màn hình ngoài để xem hình lớn.
- View > Timeline Thumbnail Mode > Source (C Mode): xếp theo thứ tự quay, các cảnh cùng ngày/địa điểm nằm cạnh nhau, dễ khớp màu. Xong nhớ về Record (A Mode).

Nên kiểm trước khi xuất:
1. Lọc Ungraded Clips, xử lý clip bị sót (gán vào group: Groups > tên group > Assign to Group).
2. Lọc Noise Reduction, chắc chắn mọi node Denoise đang bật.
3. Dùng CST bằng node thì nền màu/matte trắng cũng cần CST giống các clip khác để độ sáng thống nhất. Middle-click clip nguồn để chép node sang clip đang chọn.
(tr. PDF 438–442, 474)

### Duyệt với khách: Remote Monitoring (Studio)
- Truyền hình trong viewer tới máy khách theo thời gian thực; khách không thấy giao diện Resolve.
- Cần: DaVinci Resolve Studio (kèm app DaVinci Remote Monitor), tài khoản Blackmagic Cloud, và GPU NVIDIA RTX với Windows/Linux.
  Khách dùng iPhone/iPad có app riêng thì không cần Studio.
- Chủ phiên: Workspace > Remote Monitoring > chọn codec và bitrate > Start Session > gửi mã. 10-bit chính xác hơn, 8-bit nhẹ hơn.
  Tick "Automatically accept connections" nếu không muốn duyệt từng người. Xong bấm End Session.
- Khách: mở app, đăng nhập, dán mã, chọn màn hình, Join. Biết IP của chủ phiên thì vào được mà không cần tài khoản Cloud.
- Cho khách thấy cả overlay: menu viewer > Show Viewer Overlays on Remote Monitor.
(tr. PDF 442–445)

### Duyệt với khách: Blackmagic Presentations
- Tải timeline lên Blackmagic Cloud để khách xem và ghi góp ý theo thời điểm; góp ý thành marker trên timeline của mình.
- Tạo Presentation trên web trước, rồi trong Resolve: Quick Export > Presentations > Upload to > Export.
- Khách không có tài khoản: bật "Allow Guest access to presentation".
- So nhanh: Remote Monitoring là xem trực tiếp; Presentations là nơi để lại bình luận.
(tr. PDF 445–447, 474)

### Làm chung dự án
- Blackmagic Cloud: nhiều người mở cùng một dự án, có khoá clip/bin để không đè nhau. Vào bằng nút Cloud ở Project Manager.
- Không muốn qua internet: DaVinci Resolve Project Server chạy trong mạng LAN.
- Thư viện dự án chỉ chia sẻ **dự án**; footage vẫn phải tự chia sẻ (ổ cứng, server, đám mây).
(tr. PDF 447–448)

### Quick Export
- Nút Quick Export có ở trang Cut, Edit, Color. Nhanh nhất để gửi duyệt hoặc đăng mạng xã hội; dùng đúng thiết lập mặc định của preset tương ứng ở trang Deliver.
(tr. PDF 445–446)

### Bốn bước xuất ở trang Deliver
1. **Render Settings**: chọn preset hoặc Custom Export, File Name, Location. Thiếu Location thì không gửi vào hàng đợi được.
2. Chọn phạm vi: Entire Timeline, hoặc đặt In/Out (phím O đặt điểm Out) để xuất một đoạn.
3. **Add to Render Queue**.
4. Chọn job trong Render Queue > **Render**. Không chọn job nào thì nút thành Render All.
(tr. PDF 449, 453, 469, 471)

### Preset có sẵn
| Preset | Dùng để |
|---|---|
| Custom Export | Mở toàn bộ thiết lập |
| H.264 Master, H.264 HyperDeck, H.265 Master | File nén HD/UHD, gửi duyệt, đăng web |
| ProRes | File chất lượng cao, phát sóng. Preset ProRes Master chỉ có trên macOS (theo sách bản 20) |
| YouTube, Vimeo, **TikTok** | Thiết lập theo khuyến nghị của từng nền tảng; có mũi tên chọn độ phân giải, mặc định 1080p |
| Presentations, Dropbox, Replay | Xuất xong tự tải lên |
| IMF | Giao cho phát sóng/streaming, theo SMPTE ST.2067; bản Studio không cần giấy phép thêm |
| Final Cut Pro 7/X, Premiere XML, AVID AAF | Trả về phần mềm dựng khác |
| Audio Only | Chỉ xuất tiếng |
| Pro Tools | Video tham chiếu + clip tiếng rời + AAF |
- Tự đăng lên tài khoản sau khi xuất: đăng nhập ở Preferences > Internet Accounts, rồi tick "Upload directly to ...".
- Panel của preset YouTube 2160p trong ảnh sách: MP4, H.264, Encoding Profile High, tiếng AAC, có ô "Use vertical resolution".
- Bấm Custom Export sau khi chọn preset thì các thiết lập của preset được giữ lại, chỉnh tiếp được.
(tr. PDF 450–452, 464)

### Độ phân giải khi đăng mạng
- Nền tảng tạo sẵn các bản độ phân giải khác nhau ngay lúc tải lên, vì vậy phải chờ xử lý. Nên đưa lên bản **chất lượng cao nhất có thể**, để nền tảng tự hạ.
- Xuất lớn hơn timeline: Resolve sẽ hỏi xác nhận. Tốt hơn là nâng độ phân giải của timeline rồi xuất, vì grade và hiệu ứng được tính trên hình đã phóng, và nhìn trước được kết quả.
(tr. PDF 453–454)

### Data rate, độ phân giải và dung lượng
- Dung lượng tệp do **data rate** quyết định, không phải độ phân giải. Cùng 8000 Kb/s thì bản 720p và 1080p nặng bằng nhau;
  720p trông gọn hơn, 1080p dễ vỡ khối vì cùng lượng dữ liệu phải trải trên khung lớn hơn.
- Ngoại lệ: Quality = Automatic (Best...) thì data rate tự đặt theo độ phân giải timeline.
- Muốn tệp nhỏ: Quality > Restrict to (sách dùng 7500 Kb/s cho bản xem trước 1080p, 24 fps, H.264).
(tr. PDF 464–465)

### Thiết lập nén H.264/H.265
| Mục | Ý nghĩa | Gợi ý |
|---|---|---|
| Encoder | Tăng tốc phần cứng, NVIDIA NVENC hoặc QuickSync | Auto, hoặc tick "Use hardware acceleration if available" |
| Encoding Profile | Độ phức tạp nén, từ Base tới High 4:4:4 | Auto |
| Key Frames | Khoảng cách các khung đầy đủ (i-frame) làm mốc cho p-frame, b-frame | Mặc định là ổn. Cảnh rất nhanh mà vỡ hình thì cho dày hơn, tức là số "Every ... frames" nhỏ lại |
| Frame reordering | Cho phép b-frame, đẹp hơn | Để bật; tắt chỉ khi cần nén nhanh |

(tr. PDF 464–466)

### Âm thanh khi xuất
- Tab Audio: codec Linear PCM là loại chất lượng cao, hợp giao cho hậu kỳ.
- **Audio Normalization > Normalize Audio**: tự chỉnh gain theo loudness hoặc peak, chạm ngưỡng nào trước thì dừng ở đó.
  Chọn "Optimize to standard" để tự đặt chuẩn, Target Level và Target Loudness.
- Trong ảnh preset YouTube, chuẩn YouTube hiện Target Level **-1.0 dBTP** và Target Loudness **-14 LKFS** (ô này mặc định chưa tick).
(tr. PDF 452, 456)

### Advanced Settings
| Mục | Làm gì | Nên để |
|---|---|---|
| Pixel aspect ratio | Square hoặc Cinemascope; hình méo ngang thì kiểm tra mục này | Square |
| Data Levels | Video = 64–940 (10-bit, Rec.709). Full = 4–1023 (phim cao cấp, DPX) | Auto. Nếu bản xuất sáng/tối lệch hẳn thì xuất thử Video và Full |
| Color Space Tag, Gamma Tag | Nhãn màu cho máy phát đọc | Same as Project. Trên Mac có thể chọn Rec.709-A |
| Data burn-in | In thông tin lên hình | None cho bản cuối |
| Bypass re-encode when possible | Chép thẳng tệp gốc nếu chưa chỉnh gì và cùng định dạng | Để bật |
| Use optimized media, Use proxy media, Use render cached images | Dùng lại bản đã tạo để xuất nhanh | Chỉ tick khi các bản đó chất lượng cao, ví dụ cache 444 |
| Force sizing to highest quality | Bỏ qua mức thấp trong Project Settings khi co giãn hình | Tick khi xuất bản cuối |
| Force debayer to highest quality | Như trên, cho RAW | Tick khi có RAW và đã hạ Decode quality |
| Enable Flat Pass | Off: giữ màu. With clip settings: theo từng version. Always On: bỏ hết màu | Off |
| Disable sizing and blanking output | Bỏ transform và dải đen | Không tick |
| Render All Video Tracks | Bỏ tick để tắt riêng track | Dùng cho bản sạch chữ |

(tr. PDF 460–461, 466–469, 474)

### Bản sạch chữ (clean)
- Để chữ, phụ đề ở track riêng ngay từ đầu. Khi cần bản không chữ: Advanced Settings > bỏ tick Render All Video Tracks > chọn track cần tắt (dấu + để thêm).
- Dùng để làm phiên bản ngôn ngữ khác. Với tiếng cũng vậy: tách lời thoại khỏi nhạc và hiệu ứng.
(tr. PDF 460–461)

### Xuất từng clip riêng (dailies)
- Custom Export > **Individual Clips**: mỗi clip trên timeline thành một tệp. Ví dụ giao cho người dựng trên PC: MXF OP-Atom, DNxHD, 1080p 145/120/115 8-bit, Linear PCM.
- Tab File: nên dùng Source name để dễ nối lại footage gốc.
- Bẫy: nếu mọi clip cắt từ cùng một tệp nguồn, dùng Source name sẽ ghi đè nhau. Khi đó dùng Custom name + "Use unique filenames" + Suffix,
  bỏ "Add source frame count to filename", giảm số chữ số (mặc định 8).
(tr. PDF 455–456)

### DCP cho rạp
Kích thước hợp lệ, ở 24, 25, 30, 48, 50 hoặc 60 fps:

| | 2K | 4K |
|---|---|---|
| Native 1.90:1 | 2048 × 1080 | 4096 × 2160 |
| Flat 1.85:1 | 1998 × 1080 | 3996 × 2160 |
| CinemaScope 2.39:1 | 2048 × 858 | 4096 × 1716 |

1. Nhân bản timeline (chuột phải > Duplicate Timeline) để không đụng bản gốc.
2. Timelines > Timeline Settings > bỏ "Use Project Settings". Từ HD thì chọn 2K Flat, Mismatched Resolution = Scale full frame with crop.
3. Tab Color > Output color space = P3-DCI. Dùng CST bằng node thì phải đổi Output CST sang P3-DCI Gamma 2.6 nữa: CST đổi điểm ảnh, thiết lập timeline chỉ ghi nhãn.
4. Deliver > Custom Export > Single Clip > Format DCP > Kakadu JPEG 2000 (không cần giấy phép, không mã hoá) hoặc easyDCP (mã hoá, phải mua).
   Hai lựa chọn này sách nói là của bản Studio.
5. "Use interop packaging": Interop cũ hơn, nhiều rạp đọc được, chỉ 24 hoặc 48 fps. SMPTE mới hơn, nhiều fps hơn.
6. Composition Settings > Edit để tạo tên chuẩn; viết liền, hoa đầu chữ, không dấu cách. Tên này khác tên gói ở tab File.

Lưu ý:
- 23.976 fps sẽ bị hiểu là 24, tiếng được kéo theo. Biết trước sẽ ra rạp thì quay 24 luôn.
- Máy chiếu 2K thì làm DCP 2K, vì DCP 4K phát trên máy 2K có bitrate thấp hơn.
- Resolve tự đổi sang XYZ. Cảnh báo Invalid Audio Track Count là do DCP chờ tiếng 5.1; stereo vẫn Add Anyway được.
- Ổ giao nộp định dạng Linux Ext2/Ext3; USB nên có nguồn ngoài. Kiểm tra chắc chắn nhất là chiếu thử ở rạp.
(tr. PDF 457–463)

### Quản lý hàng đợi và preset riêng
- Lưu preset: menu tuỳ chọn của Render Settings > **Save As New Preset**. Đưa ra Quick Export: menu đó > tên preset > **Add to Quick Export**.
- Sửa job: biểu tượng bút chì > chỉnh > Update Job (ghi đè) hoặc Add New Job. Xoá: dấu X.
- Menu Render Queue > **Show All Projects**: gom job của mọi dự án trong cùng thư viện để xuất một lượt, khỏi canh.
- Remote Rendering (Studio): đẩy việc xuất sang máy khác. Mọi máy cần Resolve 20 Studio, chung thư viện Postgres, và đường dẫn footage giống hệt nhau.
(tr. PDF 469–471)

### Vì sao file xuất nhìn khác trong Resolve
| Nguyên nhân | Thử |
|---|---|
| Hệ điều hành tự quản lý màu trong app của nó | Bật dùng hồ sơ màu màn hình trong Preferences > System > General (Mac: Use Mac Display Color Profile for Viewers) |
| Màn hình có hồ sơ màu riêng hoặc chưa cân chỉnh | Cân màn hình, tốt nhất có màn hình riêng để làm màu |
| Phần mềm khác đoán sai không gian màu | Sửa input color space trong phần mềm đó |
| Trình phát/trang web đọc sai metadata | Đổi tag, hoặc nhúng thẳng màu vào hình (Rec.709-A) |
| Sai Data Levels | Xuất thử mức còn lại |

(tr. PDF 472)

## Phụ lục B: Làm và xuất trên máy Mac
- Xem hồ sơ màn hình: System Preferences > Displays > Color. Máy mới thường là Display P3.
  Khi đó đặt Color processing mode có "Use separate color space and gamma", Output color space trái = P3-D65, phải = sRGB.
- Video xuất ra nhìn khác trong QuickTime/Safari là do ColorSync của macOS không áp lên Resolve.
  Bật DaVinci Resolve > Preferences > System > General > **Use Mac Display Color Profile for Viewers**. Chỉ đổi hình trong viewer, không đổi file.
- **Gamma Tag = Rec.709-A** khi xuất: bỏ trống phần gamma trong metadata để app Apple tự nhận đúng; thiết bị khác hiểu là BT.709.
- Đăng web và muốn ai cũng thấy giống viewer: nhân bản timeline, đổi **Output color space = Rec.709-A**. Lúc này gamma nằm trong hình,
  không phụ thuộc nền tảng có đọc tag hay không. Không dùng cho phát sóng hay chiếu rạp.
(tr. PDF 467, 481–482)

## Phụ lục A: Bàn điều khiển màu (panels)
| Panel | Đặc điểm | Hợp với |
|---|---|---|
| Micro Color Panel | Không dây, 3 trackball, 12 núm, hai phím shift nhân ba chức năng, khe gắn tablet | Mang đi, làm ở phim trường, học |
| Mini Panel | 3 trackball, 2 màn 5 inch, 8 phím mềm, 8 núm mềm; gần đủ công cụ trang Color | Vừa dựng vừa làm màu, freelance |
| Advanced Panel | Ba khối lớn, có T-bar, bàn phím kéo ra, phím cho Memories, FX, Dolby Vision | Phòng màu chuyên nghiệp |
- Trackball chỉnh màu, vòng xoay chỉnh sáng; bấm núm để reset. Offset: trackball phải là Offset, hai cái trái là Temp và Tint.
- Bypass tắt toàn bộ grade tạm thời; Disable tắt node đang chọn; Loop lặp clip.
- HDR palette: Mini Panel bấm USER rồi phím mềm HDR; Advanced Panel bấm SHIFT + AUTO COLOR.
- Lợi ích chính là chỉnh nhiều thông số cùng lúc mà không rời mắt khỏi hình; không bắt buộc phải có.
(tr. PDF 431, 475–479)

## Thi chứng chỉ (nếu hỏi tới)
- Thi online miễn phí: 50 câu trắc nghiệm, 1 giờ, đạt từ 85%, ba lượt, cách nhau 24 giờ, được mở sách và phần mềm. Trượt cả ba thì chờ 6 tháng. (tr. PDF 474)

## Phím tắt gặp trong phần này
| Việc | macOS | Windows | Trang PDF |
|---|---|---|---|
| Khung hình vừa viewer | Shift-Z | Shift-Z | 372, 379 |
| Keyframe trước / sau (Keyframes palette) | [ / ] | [ / ] | 386 |
| Tắt/bật node đang chọn | Cmd-D | Ctrl-D | 393 |
| Nhấc node khỏi chuỗi | E | E | 393, 397 |
| Đổi chỗ hai node | Cmd + kéo node đè lên node | Ctrl + kéo | 394 |
| Chuyển qua các version | Cmd-N | Ctrl-N | 394 |
| Chọn một dải clip | Shift-click | Shift-click | 418 |
| Chép grade từ clip khác sang clip đang chọn | Middle-click clip nguồn | Middle-click | 440 |
| Đặt điểm Out ở trang Deliver | O | O | 469 |

## Từ khoá tra nhanh
| Từ khoá | Trang PDF |
|---|---|
| 4K để 1080p lúc dựng | 375 |
| ACES, ACEScc, ACEScct, ACEScg | 411–413 |
| Add to Quick Export | 470 |
| AI IntelliTrack | 379–380 |
| AI UltraNR | 392–394 |
| Audio Normalization | 456 (ảnh -14 LKFS: 452) |
| Banding do cache | 432–433 |
| Blackmagic Cloud | 442, 447–448 |
| Blackmagic RAW, Camera Raw | 407–409, 414–419 |
| Bypass re-encode | 468 |
| Change Dynamic Attributes | 385–386 |
| Clean version, tắt track chữ | 460–461 |
| Data Levels | 466–467, 472 |
| Data rate, Restrict to | 464–465 |
| DCP | 457–463 |
| Debayer, Decode quality | 408, 414 |
| Delete / Manage Render Cache | 403–404 |
| Dynamic / static keyframe | 382–386 |
| Force debayer, Force sizing | 414, 468 |
| Gamma Tag, Rec.709-A | 467, 482 |
| HDR palette, Zones Graph | 419–431 |
| Highlight Recovery | 417–418 |
| IMF | 451 |
| Individual Clips, dailies | 455–456 |
| Input / Output / Node / Reference Sizing | 373–377 |
| ISO, Exposure của RAW | 416–419 |
| Key Frames, Frame reordering | 465–466 |
| Key Lock | 377 |
| Lightbox | 438–441 |
| Mac Display Color Profile | 481 |
| Màu xuất ra bị lệch | 472, 481–482 |
| Mismatched resolution, Scale full frame with crop | 410, 458 |
| Node Cache | 396–398, 400 |
| Noise Reduction, vị trí node | 388–394 |
| Patch Replacer | 378–381 |
| Presentations | 445–447 |
| Remote Monitoring | 442–445 |
| Remote Rendering | 470 |
| Render cache format | 401–402, 432–433 |
| Render Queue, sửa job | 453–454, 469–471 |
| Save As New Preset (render) | 470 |
| Sidecar | 414–415 |
| Smart Cache / User Cache | 395–401 |
| Super Scale | 371 |
| Temporal NR / Spatial NR | 390–392 |
| TikTok preset | 450 |
| Use render cached images | 433, 468 |
| Use Settings / Use Changes | 418 |
| Use vertical resolution (video dọc) | 373 |
