"""Phụ đề từng chữ kiểu short (trắng đậm, viền đen mảnh, ở khoảng 67% chiều cao).
Dùng: python3 phude.py work/tu06.json work/phude06.ass   (tu06.json: [[chữ, bắt đầu, kết thúc], ...] từ whisper)"""
import json, sys, re
W = json.load(open(sys.argv[1])); out = []
i = 0
while i < len(W):
    w, a, b = W[i]; txt = w
    # gộp chữ rất ngắn với chữ sau để mắt kịp đọc
    while i + 1 < len(W) and not re.search(r'[.?!,;:]$', txt) and (b - a < 0.2 or len(txt) <= 2) and len(txt) + len(W[i + 1][0]) <= 12 and W[i + 1][1] - b < 0.25:
        i += 1; txt += " " + W[i][0]; b = W[i][2]
    out.append([re.sub(r"[,.;:]+$", "", txt), a, b]); i += 1
for k in range(len(out) - 1):  # giữ chữ tới khi chữ sau xuất hiện (ngắt cứng), trừ khi nghỉ dài
    if out[k + 1][1] - out[k][2] < 0.45: out[k][2] = out[k + 1][1]
ts = lambda t: f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"
head = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Chu,Inter ExtraBold,96,&H00FFFFFF,&H00FFFFFF,&H00141018,&H00000000,-1,0,0,0,100,100,0,0,1,6,0,5,40,40,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
with open(sys.argv[2], "w") as f:
    f.write(head)
    for t, a, b in out: f.write(f"Dialogue: 0,{ts(a)},{ts(b)},Chu,,0,0,0,,{{\\pos(540,1290)}}{t}\n")
print(len(out), "dòng phụ đề")
