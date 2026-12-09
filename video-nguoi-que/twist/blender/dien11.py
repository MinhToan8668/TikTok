"""Diễn xuất phim 11 "Broom Man" (mốc theo giọng Kokoro cũ, xem work/tu11_kokoro.json). Chạy: python3 blender/dien11.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import dien
S = dien.doc_shots("11")
DIEN = {
    ("hook", "sweep_keo"): {"quet": [(0.0, 2.2, -5, 2.2)], "nhip": [(2.4, {"expr": "happy", "headTilt": 6})]},
    ("bet", "mayor_chi"): {"noi": [(8.1, 11.7)], "nhip": [(5.7, {"expr": "smile", "R": "hang"}), (8.1, {"expr": "smirk", "R": "point"}), (10.3, {"R": "up"})]},
    ("bet", "sweep_quet"): {"nhip": [(7.0, {"expr": "smile", "headTilt": 5}), (10.4, {"expr": "grin"})]},
    ("bet", "capt_khoanh"): {"nhip": [(7.3, {"expr": "smirk", "headTilt": -6}), (10.4, {"expr": "stubborn"})]},
    ("signs", "capt_chi"): {"noi": [(13.4, 14.4)], "nhip": [(12.6, {"expr": "grin"}), (13.4, {"R": "up", "expr": "smirk"})]},
    ("dare", "capt_khoanh"): {"noi": [(17.75, 18.7)], "nhip": [(17.7, {"expr": "smirk"}), (18.7, {"expr": "grin", "headTilt": -7})]},
    ("sweep", "sweep_choi"): {"quet": [(19.4, 21.5, 9, 1.6)]},
    ("flowers", "sweep_quet"): {"quet": [(21.5, 25.0, 8, 1.4)], "nhip": [(22.0, {"expr": "smile"}), (24.2, {"expr": "happy"})]},
    ("shout", "capt_cuoi"): {"noi": [(26.8, 27.8)], "cuoi": [(25.0, 26.7)], "nhip": [(26.75, {"expr": "stern", "R": "point", "L": "hip"})]},
    ("kids", "mia"): {"cuoi": [(27.8, 29.3)], "noi": [(29.35, 30.0)]},
    ("kids", "ruby"): {"cuoi": [(28.0, 29.3)], "noi": [(29.35, 30.0)], "nhip": [(29.35, {"L": "point"})]},
    ("kids", "sweep_choi"): {"quet": [(27.8, 30.2, 8, 1.5)]},
    ("plan", "sweep_nhin"): {"nhip": [(30.28, {"expr": "nervous", "headTilt": 8, "L": "hang", "R": "hang"}), (31.0, {"expr": "dazed", "headTilt": -5}), (32.2, {"expr": "happy", "headTilt": 0, "L": "hip", "R": "hip"})]},
    ("can", "bill_tha"): {"nhip": [(34.1, {"expr": "smirk"})]},
    ("can", "bill_nhin"): {"ngo": [(35.5, 36.5, -0.7, 0.7)]},
    ("can", "bill_nhat"): {"nhip": [(36.9, {"expr": "relief"})]},
    ("street", "sweep_nhin"): {"noi": [(46.9, 47.9)], "nhip": [(46.4, {"expr": "smile", "L": "cheek"})]},
    ("street", "capt_chi"): {"noi": [(49.2, 49.9)], "nhip": [(48.6, {"expr": "stern", "R": "up"})]},
    ("mayor", "mayor_vui"): {"ngo": [(50.3, 52.0, -0.6, 0.6)], "nhip": [(52.5, {"expr": "happy", "headTilt": 5})]},
    ("mayor", "sweep_nhin"): {"nhip": [(52.5, {"expr": "happy"})]},
    ("end", "capt_bien"): {"nhip": [(54.4, {"expr": "nervous"}), (56.1, {"expr": "shock"})]},
    ("end", "mayor_soc"): {"nhip": [(56.6, {"expr": "dazed"})], "ngo": [(54.0, 55.4, -0.6, 0.3)]},
    ("end", "mia"): {"cuoi": [(55.5, 58.2)]},
}
for c, (t0, t1, cast) in S.items():   # ai không có bảng riêng vẫn chớp mắt
    for n, _, _ in cast: DIEN.setdefault((c, n), {})
dien.chay("11", DIEN, S, xoa="--xoa" in sys.argv)
