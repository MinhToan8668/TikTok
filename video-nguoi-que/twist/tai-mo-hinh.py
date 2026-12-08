"""Tải mô hình 3D CC0 từ Poly Haven (định dạng glTF, ảnh 1k) vào mo-hinh/<tên>/.  python3 tai-mo-hinh.py ten1 ten2 ..."""
import sys, os, json, urllib.request
def lay(u): return urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "twist-studio"}), timeout=60).read()
for ten in sys.argv[1:]:
    d = f"mo-hinh/{ten}"
    if os.path.exists(f"{d}/{ten}.gltf"): continue
    f = json.loads(lay(f"https://api.polyhaven.com/files/{ten}"))["gltf"]["1k"]["gltf"]
    os.makedirs(d, exist_ok=True); open(f"{d}/{ten}.gltf", "wb").write(lay(f["url"]))
    for rel, inc in f.get("include", {}).items():
        p = os.path.join(d, rel); os.makedirs(os.path.dirname(p), exist_ok=True); open(p, "wb").write(lay(inc["url"]))
    print("xong", ten)
