# 12 — Ladder Man

Truyện ngụ ngôn kiểu Ricks Clips quanh một nguyên lý vật lý phản trực giác: **băng không chịu "trọng lượng", băng chịu
áp suất** (lực chia cho diện tích). Cùng một người, đứng trên hai chiếc ủng thì dồn cả thân lên vài chục cm²; nằm
trên cái thang thì trải ra hơn một mét vuông, áp lên mặt băng nhỏ đi vài chục lần.

## Có thật / hư cấu

- Có thật:
  - Áp suất = lực / diện tích. Giày cao gót ấn xuống sàn mạnh hơn bàn chân voi tính trên mỗi cm² là ví dụ quen thuộc trong sách vật lý phổ thông.
  - Lời khuyên an toàn trên băng của các cơ quan cứu hộ (Hội Chữ thập đỏ, lực lượng tuần duyên, cơ quan tài nguyên các bang miền bắc nước Mỹ, Canada): khi băng mỏng hoặc kêu răng rắc thì nằm xuống, dang người, bò hoặc lăn để trải trọng lượng. Cứu người rơi xuống hố băng thì đẩy thang hoặc tấm ván ra và nằm sấp trên đó.
  - Mức tham khảo hay được nhắc: cần khoảng 10 cm (4 inch) băng trong, chắc để một người đi bộ. Đây là hướng dẫn chung, không phải bảo đảm.
  - Băng sắp vỡ thường "hát": kêu tiếng trầm và tiếng pew-pew dài khi chịu lực.
- Hư cấu: cuộc đua rung chuông trên đảo, quyền đánh cá một năm, hai nhân vật, lời thoại, giờ hạn trưa, cái hố cuối phim.

## Narration (207 từ)

Bản đọc cho giọng tự động nằm ở `twist/work/loi12.txt`:

He crossed a frozen lake lying flat on a twelve-foot ladder, while the whole village laughed.

You see, every winter, the first man to ring the bell on the island wins the fishing rights for a year. This winter, the ice came in thin.

His rival does it properly. A brand-new sled. Iron runners. Two hundred pounds of gear, and spiked boots. "Real men walk," he says.

Our guy brings a ladder. He lies down on it, and pushes himself along like a very slow worm.

His rival yells: you look like a caterpillar that lost a bet!

The kids call him Ladder Man. Honestly? He's not brave. He just can't swim.

The race ends at noon. Halfway out, the ice starts to sing. Long, low cracks.

You see, ice doesn't care how much you weigh. It cares how much you weigh per step. A man in boots presses down like a lady in high heels. The same man on a ladder is a cat on a pillow.

The rival stomps faster. The ice gets louder.

At noon, our guy rings the bell, still lying down.

Behind him, a hole in the ice, a floating sled, and his rival, chest-deep in the lake, still wearing his spikes.

## Ghi chú dựng

- Engine three.js cũ (`twist/web/phim12/`), bản vẽ tay: làng tuyết bên hồ, lều câu cá kéo lên bờ, băng rôn BELL RACE,
  đảo có tháp chuông kèm đồng hồ (11:40 → 12:00), mặt băng có vết nứt toả nhánh lớn dần dưới chân đối thủ.
- Our guy (`laddr`) nằm sấp: thẻ nhân vật lật 90°, đầu luôn chỉ về phía đảo. Đối thủ (`icer`) đi ủng đinh (`spikes` trong `dan.js`).
- Ánh sáng: bình minh hồng (mở đầu) → trưa xanh (đối thủ, thang) → trời xám lạnh có tuyết rơi (băng hát, giải thích) → trưa nắng (chuông, cú trả giá).
- Âm thanh `am12.py`: băng rên, tiếng nứt, tiếng "hát" của băng, đồng hồ tích tắc, chuông đồng, cú rơi xuống nước.
