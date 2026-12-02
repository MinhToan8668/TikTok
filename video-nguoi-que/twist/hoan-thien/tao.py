"""Dựng lớp hoàn thiện HyperFrames cho một phim: video gốc (không phụ đề) + phụ đề bật từng chữ.
Dùng: python3 tao.py <phim> [bắt đầu giây=0] [dài giây=cả phim]   (chạy trong thư mục hoan-thien/, cần ../frames và ../work)
Sau đó: áp hạt phim / quầng sáng bằng `hyperframes media-treatment`, rồi `hyperframes check` và `render`."""
import json, os, re, subprocess, sys
P = sys.argv[1]; T0 = float(sys.argv[2]) if len(sys.argv) > 2 else 0.0
W = json.load(open(f"../work/tu{P}.json")); HET = W[-1][2] + 0.3
DAI = float(sys.argv[3]) if len(sys.argv) > 3 else HET - T0
os.makedirs("assets", exist_ok=True); os.makedirs("compositions", exist_ok=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-start_number", str(round(T0 * 30)), "-i", "../frames/f%04d.jpg", "-ss", str(T0), "-i", f"../work/mix{P}.wav",
                "-t", str(DAI), "-map", "0:v:0", "-map", "1:a:0", "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-g", "15", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "assets/base.mp4"], check=True)
# nhóm 1-2 chữ; chữ cuối mỗi câu tô vàng
tu = [(re.sub(r"^[\"“]|[\"”]$", "", w), a - T0, b - T0, bool(re.search(r"[.!?][\"”]?$", w))) for w, a, b in W if a >= T0 - 0.01 and b <= T0 + DAI + 0.05]
nhom = []; i = 0
while i < len(tu):
    g = [tu[i]]
    if not tu[i][3] and i + 1 < len(tu) and (tu[i][2] - tu[i][1] < 0.22 or len(tu[i][0]) <= 3) and len(tu[i][0]) + len(tu[i + 1][0]) <= 11 and tu[i + 1][1] - tu[i][2] < 0.2: i += 1; g.append(tu[i])
    nhom.append(g); i += 1
html = []; js = []
for k, g in enumerate(nhom):
    a = max(0.1, g[0][1] - 0.03); b = g[-1][2]; b = min(nhom[k + 1][0][1] - 0.03, b + 0.5) if k + 1 < len(nhom) else b + 0.3
    if b - a < 0.12: b = a + 0.12
    chu = "".join(f'<span id="cw{k}_{j}" class="w{" key" if w[3] else ""}">{re.sub(r"[,.;:]+$", "", w[0]).replace("&", "&amp;").replace("<", "&lt;")}</span>' for j, w in enumerate(g))
    html.append(f'    <div id="cg{k}" class="clip cg" data-start="{a:.3f}" data-duration="{b - a:.3f}" data-track-index="0"><div class="in" id="ci{k}">{chu}</div></div>')
    xoay = (-2.2, 2.2)[k % 2]
    js.append(f'  tl.fromTo("#ci{k}", {{ scale: 0.72, rotation: {xoay}, opacity: 0 }}, {{ scale: 1, rotation: 0, opacity: 1, duration: 0.14, ease: "back.out(2.6)" }}, {a:.3f});')
    for j, w in enumerate(g[1:], 1): js.append(f'  tl.fromTo("#cw{k}_{j}", {{ opacity: 0.0, y: 14 }}, {{ opacity: 1, y: 0, duration: 0.09, ease: "power3.out" }}, {max(a, w[1] - 0.03):.3f});')
    js.append(f'  tl.set("#ci{k}", {{ opacity: 0 }}, {b - 0.001:.3f});')
open("compositions/captions.html", "w").write(f"""<template>
  <style>
    #root {{ position: absolute; inset: 0; }}
    .cg {{ position: absolute; left: 0; width: 1080px; top: 1088px; height: 160px; text-align: center; overflow: visible; }}
    .cg .in {{ display: inline-block; font-family: Inter, sans-serif; font-weight: 900; font-size: 104px; line-height: 160px; letter-spacing: -0.01em; color: #ffffff;
      -webkit-text-stroke: 16px #241726; paint-order: stroke fill; text-shadow: 0 8px 0 #241726; white-space: nowrap; }}
    .cg .w {{ display: inline-block; margin: 0 14px; }}
    .cg .key {{ color: #ffd23a; }}
  </style>
  <div id="root" data-composition-id="captions" data-width="1080" data-height="1920">
{chr(10).join(html)}
  </div>
  <script>
  const tl = gsap.timeline({{ paused: true }});
{chr(10).join(js)}
  window.__timelines["captions"] = tl;
  </script>
</template>
""")
open("index.html", "w").write(f"""<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #000; }}
      #root {{ position: relative; width: 1080px; height: 1920px; }}
      #phim {{ position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{DAI:.3f}" data-width="1080" data-height="1920">
      <video id="phim" class="clip" src="assets/base.mp4" data-start="0" data-duration="{DAI:.3f}" data-track-index="0" playsinline data-has-audio="true"></video>
      <div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="{DAI:.3f}" data-track-index="1" data-track-kind="captions" data-width="1080" data-height="1920"></div>
    </div>
    <script>
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
""")
print(len(nhom), "nhóm phụ đề,", round(DAI, 2), "giây")
