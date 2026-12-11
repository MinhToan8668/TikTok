"""Diễn xuất cho nhân vật ảnh cắt trong phim Blender (theo đo đạc mẫu Ricks: vẽ trên từng khung, đổi tư thế tức thì
ngay trước chữ, chớp mắt 0,5–2,3 giây một lần dạng nửa/nhắm/nhắm/nửa và chớp khi đổi nét mặt, miệng nói theo độ lớn
giọng, đứng yên thì đứng yên thật). Mỗi phim viết một bảng DIEN trong blender/dienNN.py rồi gọi chay(...).

Kết quả: work/seqNN/<cảnh>_<ảnh>/fNNNN.png (liên kết tới work/seqNN/u/<mã>.png, ảnh trùng chỉ vẽ một lần),
Blender đọc thành chuỗi ảnh theo số khung (blender/phimNN.py)."""
import json, os, re, sys, hashlib, subprocess, numpy as np

def _doc_giong(f, fps=30):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32); h = 16000 // fps; n = len(x) // h
    return np.sqrt(np.mean(x[: n * h].reshape(n, h) ** 2, 1))

def chay(NN, DIEN, shots, K=1.4, xoa=False):
    """NN: số phim; DIEN: {(cảnh, ảnh): {...}}; shots: {cảnh: (giây đầu, giây cuối, [(ảnh, từ giây, tới giây)])} theo trục thời gian cũ."""
    base = {it["ten"]: (it["who"], it["o"]) for it in json.load(open(f"work/the{NN}.json"))}
    MAP = json.load(open(f"work/map{NN}.json")) if os.path.exists(f"work/map{NN}.json") else [[0, 0], [999, 999]]
    M = lambda t: float(np.interp(t, [a for a, _ in MAP], [b for _, b in MAP]))
    env = _doc_giong(f"work/voice{NN}.wav") if os.path.exists(f"work/voice{NN}.wav") else np.array(json.load(open(f"work/vang{NN}.json")))   # vang: độ lớn giọng từng khung (máy không có file giọng)
    p90 = np.percentile(env[env > env.max() * 0.05], 90)
    def muc(t):   # mức mở miệng 0..3 theo giọng mới, miệng đi trước tiếng 1 khung
        i = int(round(M(t) * 30)) + 1; e = env[i] if 0 <= i < len(env) else 0
        return 0 if e < 0.14 * p90 else 1 if e < 0.42 * p90 else 2 if e < 0.78 * p90 else 3
    goc = f"work/seq{NN}"; os.makedirs(f"{goc}/u", exist_ok=True); viec = {}; dem = 0
    for (canh, anh), d in DIEN.items():
        t0, t1, cast = shots[canh]
        a, b = next(((x, y) for n, x, y in cast if n == anh), (t0, t1)); a, b = max(a, t0), min(b, t1)
        who, o0 = base[anh]; o0 = {**o0, **d.get("o", {})}; rng = np.random.default_rng(int(hashlib.md5(f"{canh}{anh}".encode()).hexdigest()[:8], 16))
        nhip = sorted(d.get("nhip", []))                       # [(giây, {thay đổi})] đổi tức thì
        chop = set()                                           # khung chớp mắt: lịch ngẫu nhiên + mỗi lần đổi nét
        t = a + rng.uniform(0.2, 1.0)
        while t < b: chop.add(round(t * 30)); t += rng.uniform(0.6, 2.1)
        for tn, _ in nhip: chop.add(round(tn * 30) - 1)
        CH = [0.5, 1, 1, 0.5]
        thu = f"{goc}/{canh}_{anh}"; os.makedirs(thu, exist_ok=True)
        for f in range(round(a * 30), round(b * 30)):
            t = f / 30; o = dict(o0)
            for tn, ch in nhip:
                if t >= tn: o.update(ch)
            bl = max((CH[f - c] for c in chop if 0 <= f - c < 4), default=0)
            if bl: o["blink"] = bl
            for x, y in d.get("noi", []):                      # nói: miệng theo giọng, đầu gật nhẹ theo âm tiết
                if x <= t < y:
                    m = muc(t)
                    if m: o["mouth"] = ["grin", "laugh", "laugh" if (f // 3) % 2 else "O"][m - 1]; o["headTilt"] = o.get("headTilt", 0) + 2.5 * (m - 1.5)
            for x, y in d.get("cuoi", []):                     # cười: há/khép 5 lần mỗi giây, người nảy
                if x <= t < y:
                    k = (f // 3) % 2; o["mouth"] = "laugh" if k else "grin"; o["bob"] = 0.012 * k; o["headTilt"] = o.get("headTilt", 0) + (4 if k else -2)
            for x, y, bien, hz in d.get("quet", []):           # quét chổi / kéo: thân nghiêng qua lại
                if x <= t < y: o["tilt"] = o.get("tilt", 0) + bien * np.sin(2 * np.pi * hz * (t - x))
            for x, y, l0, l1 in d.get("ngo", []):               # đảo mắt nhìn quanh
                if x <= t < y: u = (t - x) / (y - x); o["look"] = l0 + (l1 - l0) * (0.5 - 0.5 * np.cos(2 * np.pi * u))
            for x, y, hz in d.get("di", []):                   # đi bộ: chân bước theo nhịp hz bước/giây, người nhún nhẹ
                if x <= t < y: ph = round(((t - x) * hz / 2) % 1 * 8) / 8 % 1; o["step"] = ph or 0.001; o["bob"] = round(0.012 * abs(np.sin(2 * np.pi * ph)), 3)
            for x, y, ds, chu in d.get("lap", []):              # lặp các tư thế (vùng vẫy, run, răng va lập cập), mỗi tư thế `chu` khung
                if x <= t < y: o.update(ds[(f // chu) % len(ds)])
            for k in ("tilt", "headTilt", "look", "bob"):
                if k in o: o[k] = round(float(o[k]), 2)
            key = hashlib.md5(json.dumps([who, o], sort_keys=True).encode()).hexdigest()[:16]
            if not os.path.exists(f"{goc}/u/{key}.png"): viec[key] = {"ten": f"u/{key}", "who": who, "o": {**o, "k": K}}
            ra = f"{thu}/f{f:04d}.png"
            if os.path.lexists(ra): os.remove(ra)
            os.symlink(f"../u/{key}.png", ra); dem += 1
    json.dump(list(viec.values()), open(f"{goc}/viec.json", "w"))
    print(f"{dem} khung nhân vật, {len(viec)} ảnh mới cần vẽ")
    if viec: subprocess.run(["node", "the.mjs", goc, f"{goc}/viec.json"], check=True)

def doc_shots(NN):
    """Đọc SHOTS của blender/phimNN.py: {cảnh: (t0, t1, [(ảnh, từ, tới)])}."""
    s = open(f"blender/phim{NN}.py", encoding="utf-8").read(); out = {}
    for m in re.finditer(r"C\('(\w+)',\s*([\d.]+),\s*([\d.]+)(.*?)(?=\n C\(|\n\]\n)", s, re.S):
        cast = [(n, float(x), float(y)) for n, x, y in re.findall(r"\('(\w+)',\s*-?[\d.]+,\s*-?[\d.]+,\s*([\d.]+),\s*([\d.]+),\s*[\d.]+\)", m.group(4))]
        out[m.group(1)] = (float(m.group(2)), float(m.group(3)), cast)
    return out
