"""Diễn xuất các cảnh Blender phim 12 "Ladder Man" (trục thời gian giọng Kokoro cũ). Chạy: python3 blender/dien12.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import dien
VO = 48.3
S = {"cracks": (35.0, 36.3, [("icer_soc", 0, 99)]), "stomp": (46.64, 48.02, [("icer_dung", 0, 99)]),
     "louder": (48.02, 49.16, [("icer_soc", 0, VO), ("icer_roi", VO, 99)]), "ring": (49.16, 51.46, [("laddr_keo", 0, 99)]),
     "end": (51.46, 57.8, [("laddr_keo", 0, 99), ("icer_ngap", 0, 99)])}
RANG = [{"mouth": "grin"}, {"mouth": "dash"}]                      # răng va lập cập vì lạnh
VUNG = [{"L": "up", "R": "lift", "mouth": "O"}, {"L": "lift", "R": "up", "mouth": "laugh"}]
DIEN = {
    ("cracks", "icer_soc"): {"ngo": [(35.0, 36.3, -0.7, 0.6)], "nhip": [(35.5, {"expr": "nervous"})]},
    ("stomp", "icer_dung"): {"lap": [(46.64, 48.02, [{"mouth": "grin", "headTilt": 4}, {"mouth": "dash", "headTilt": -2}], 4)], "nhip": [(47.4, {"expr": "stern", "R": "up"})]},
    ("louder", "icer_soc"): {"ngo": [(48.02, VO, -0.5, 0.5)]},
    ("louder", "icer_roi"): {"lap": [(VO, 49.16, VUNG, 3)]},
    ("ring", "laddr_keo"): {"cuoi": [(49.4, 51.46)]},
    ("end", "laddr_keo"): {"cuoi": [(51.46, 57.8)]},
    ("end", "icer_ngap"): {"lap": [(51.46, 57.8, RANG, 2)], "nhip": [(54.6, {"expr": "pained"}), (56.4, {"expr": "dazed"})]},
}
dien.chay("12", DIEN, S)
