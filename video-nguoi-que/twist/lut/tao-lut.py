# Tạo LUT màu kiểu Ricks Clips (.cube 33^3) theo số đo trong STYLE_BIBLE:
# sáng trung bình 0.43–0.54, tương phản cao (đen sâu p2 0.03–0.11), bão hoà 0.38–0.65,
# đèn ấm + bóng xanh tím. Chạy: python3 lut/tao-lut.py [phoi] [tuong_phan] [bao_hoa] > lut/ricks.cube
import sys
import numpy as np

PHOI = float(sys.argv[1]) if len(sys.argv) > 1 else 0.88      # nhân phơi sáng
TP = float(sys.argv[2]) if len(sys.argv) > 2 else 1.35        # độ dốc đường cong S
BH = float(sys.argv[3]) if len(sys.argv) > 3 else 1.45        # nhân bão hoà
N = 33

def duong_s(x):
    # S quanh 0.45, giữ 0 và 1
    x = np.clip(x, 0, 1)
    t = 0.45
    lo = t * (x / t) ** TP
    hi = 1 - (1 - t) * ((1 - x) / (1 - t)) ** TP
    return np.where(x < t, lo, hi)

def ap(rgb):
    rgb = rgb * PHOI
    l = rgb @ np.array([0.2126, 0.7152, 0.0722])
    # tách tông: bóng xanh tím, sáng ấm
    bong = np.clip(1 - l / 0.5, 0, 1)[..., None]
    sang = np.clip((l - 0.5) / 0.5, 0, 1)[..., None]
    rgb = rgb + bong * np.array([0.01, -0.005, 0.045]) * 1.0 + sang * np.array([0.03, 0.012, -0.03])
    rgb = duong_s(rgb)
    l2 = (rgb @ np.array([0.2126, 0.7152, 0.0722]))[..., None]
    # bão hoà có giảm ở vùng gần trắng để da/giấy không cháy màu
    k = BH - (BH - 1) * np.clip((l2 - 0.85) / 0.15, 0, 1)
    rgb = l2 + (rgb - l2) * k
    return np.clip(rgb, 0, 1)

print('TITLE "Twist Ricks look"')
print('LUT_3D_SIZE %d' % N)
v = np.linspace(0, 1, N)
for b in v:
    for g in v:
        for r in v:
            o = ap(np.array([r, g, b]))
            print('%.6f %.6f %.6f' % tuple(o))
