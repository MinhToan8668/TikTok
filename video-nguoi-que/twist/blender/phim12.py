# Phim 12 "Ladder Man": dựng các cảnh cần thật bằng Blender (nứt băng, dẫm, băng vỡ, kéo chuông, cái hố) thành dãy khung có hoạt ảnh.
# Dùng chung thế giới + vật liệu của ho12.py. Khung đánh số theo cả phim (30 hình/giây), ghi vào <thư mục>/f####.png, có rồi thì bỏ qua.
# Chạy: blender -b -P blender/phim12.py -- <cracks|stomp|louder|ring|end> <thư mục> [rộng=540] [mẫu=12] [bước=1]
import os, sys, math
THU_VIEN = True
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ho12.py'), encoding='utf-8').read())
from mathutils import Vector, Quaternion

BUOC = int(argv[4]) if len(argv) > 4 else 1
MAU = int(argv[3]) if len(argv) > 3 else 12
F = lambda t: round(t * 30)
# mốc cảnh theo web/phim12/story.js (giây của chữ đầu câu trong work/tu12.json)
SHOTS = {'cracks': (35.0, 36.3), 'stomp': (46.64, 48.02), 'louder': (48.02, 49.16), 'ring': (49.16, 51.46), 'end': (51.46, 57.8)}
VO = 48.3   # khoảnh khắc băng vỡ

def quay(keys):
    """keys: [(giây, vị trí, điểm nhìn, fov[, 'cat'])]. 'cat' = cắt cứng: khung ngay trước giữ cảnh cũ."""
    may(keys[0][1], keys[0][2], keys[0][3]); co = sc.camera; cam = co.data; co.rotation_mode = 'QUATERNION'; q0 = None
    def dat(f, pos, look, fov):
        nonlocal q0
        d = Vector(look) - Vector(pos); q = d.to_track_quat('-Z', 'Y')
        if q0 is not None and q.dot(q0) < 0: q.negate()
        q0 = q; co.location = pos; co.rotation_quaternion = q; cam.angle_y = math.radians(fov); cam.dof.focus_distance = d.length
        co.keyframe_insert('location', frame=f); co.keyframe_insert('rotation_quaternion', frame=f); cam.keyframe_insert('lens', frame=f); cam.keyframe_insert('dof.focus_distance', frame=f)
    truoc = None
    for k in keys:
        t, pos, look, fov = k[:4]
        if len(k) > 4 and truoc: dat(F(t) - 1, *truoc)
        dat(F(t), pos, look, fov); truoc = (pos, look, fov)

def an(o, hien):   # bật / tắt vật theo danh sách (giây, có hiện)
    for t, h in hien: o.hide_render = not h; o.keyframe_insert('hide_render', frame=F(t))
    for fc in (o.animation_data.action.fcurves if o.animation_data else []):
        if fc.data_path == 'hide_render':
            for p in fc.keyframe_points: p.interpolation = 'CONSTANT'

def nhom(objs, tam):   # gom các vật vào một empty tại `tam` để co giãn quanh điểm đó
    e = bpy.data.objects.new('nhom', None); e.location = tam; sc.collection.objects.link(e); bpy.context.view_layer.update()
    for o in objs: o.parent = e; o.matrix_parent_inverse = e.matrix_world.inverted()
    return e

def keo(o, prop, keys, idx=None):   # keyframe một thuộc tính theo (giây, giá trị)
    for t, v in keys:
        if idx is None: setattr(o, prop, v)
        else: getattr(o, prop)[idx] = v
        o.keyframe_insert(prop, index=-1 if idx is None else idx, frame=F(t))

def day_chuong(tay):   # dây thừng từ tay tới đầu cần chuông, luôn căng theo chuông lắc (Stretch To)
    dau = bpy.data.objects.new('dau_can', None); dau.parent = TRUC[0]; dau.location = (0, -1.5, 0.05); sc.collection.objects.link(dau)
    bm = bmesh.new(); v0 = bm.verts.new((0, 0, 0)); v1 = bm.verts.new((0, 1, 0)); bm.edges.new((v0, v1))
    me = bpy.data.meshes.new('day'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('day', me); o.location = tay; sc.collection.objects.link(o)
    o.modifiers.new('sk', 'SKIN'); [setattr(v, 'radius', (0.035, 0.035)) for v in me.skin_vertices[0].data]; me.materials.append(M['day'])
    c = o.constraints.new('STRETCH_TO'); c.target = dau; c.rest_length = 1.0; c.volume = 'NO_VOLUME'; return o

def lac_chuong(t0, t1, bien_do, chu_ky=0.9, len_=0.5):   # chuông lắc: biên độ lớn dần trong `len_` giây đầu
    t = t0
    while t <= t1 + 0.05:
        a = bien_do * min(1, (t - t0) / len_) * math.sin(2 * math.pi * (t - t0) / chu_ky)
        TRUC[0].rotation_euler[0] = a; TRUC[0].keyframe_insert('rotation_euler', index=0, frame=F(t)); t += chu_ky / 8

def doi_thu_dung(cx, cy, ten='icer_soc'):
    return nguoi(ten, cx, cy + 0.05, z=0.0)

def dung_canh(id):
    a, b = SHOTS[id]; cx, cy = LD, 18.0
    if id in ('cracks', 'stomp'):
        troi(30, 150, 0.9, 0.6)
        nut = nhom(vet_nut(cx, cy, 3.0, 11, seed=5, vong=(0.9, 1.8)), (cx, cy, 0))
        bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=24, radius=0.55); ri = bm_luoi('rinuoc', bm, mat('rinuoc', '#2f8fd0', 0.05, 0.0), (cx, cy, 0.003), sca=(1.3, 1, 1), muot=False)
        xe((cx - 0.4, cy + 2.4, 0), (0, 0, 0.12))
        if id == 'cracks':   # nứt lan ra từ đế giày
            keo(nut, 'scale', [(a, (0.12, 0.12, 1)), (a + 0.5, (0.6, 0.6, 1)), (b, (1.0, 1.0, 1))]); keo(ri, 'scale', [(a, (0.2, 0.15, 1)), (b, (1.3, 1, 1))])
            quay([(a, (cx - 4.5, cy - 5.0, 3.2), (cx, cy, 0.5), 40), (b, (cx - 3.4, cy - 4.0, 2.4), (cx, cy + 0.1, 0.7), 42)])
            doi_thu_dung(cx, cy, 'icer_soc')
        else:                # dẫm nhanh hơn: người nảy lên xuống, nứt lan rộng thêm theo từng cú, máy rung nhẹ
            keo(nut, 'scale', [(a, (1.0, 1.0, 1)), (b, (1.4, 1.4, 1))]); keo(ri, 'scale', [(a, (1.3, 1, 1)), (b, (2.0, 1.6, 1))])
            keys = []; t = a; i = 0
            while t < b + 0.01:
                s = 0.03 * (1 if i % 2 else -1); keys.append((t, (cx - 2.3 + s, cy - 3.7, 1.35 + s), (cx, cy + 0.2, 0.95), 50 - 2 * (t - a))); t += 0.25; i += 1
            quay(keys)
            ng = doi_thu_dung(cx, cy, 'icer_dung'); t = a
            while t < b: ng.location.z = 0.0; ng.keyframe_insert('location', index=2, frame=F(t)); ng.location.z = 0.16; ng.keyframe_insert('location', index=2, frame=F(t + 0.12)); t += 0.25
    elif id == 'louder':     # băng vỡ: nắp băng biến mất, mảnh dựng lên, nước bắn, đối thủ rơi, xe chúi
        troi(30, 150, 0.9, 0.6)
        quay([(a, (cx - 3.0, cy - 4.4, 2.3), (cx, cy + 0.2, 0.6), 44), (VO, (cx - 2.9, cy - 4.3, 2.25), (cx, cy + 0.2, 0.6), 44), (VO + 0.08, (cx - 3.05, cy - 4.45, 2.4), (cx, cy + 0.2, 0.5), 46),
              (VO + 0.16, (cx - 2.95, cy - 4.4, 2.3), (cx, cy + 0.2, 0.55), 47), (b, (cx - 3.4, cy - 5.0, 2.6), (cx, cy + 0.2, 0.45), 48)])
        pts = ho_nuoc(cx, cy, 1.5); cat_bang(pts)
        nap = bm_luoi('nap', cuc(1, 3, 0.0, 1), M['bang'], (cx, cy, -0.02), sca=(2.0, 2.0, 0.03), muot=False); an(nap, [(a, True), (VO, False)])
        nguyen = nhom(vet_nut(cx, cy, 3.4, 10, seed=8, vong=(1.0, 2.3)), (cx, cy, 0)); keo(nguyen, 'scale', [(a, (1.3, 1.3, 1)), (VO, (1.4, 1.4, 1))]); an(nguyen, [(a, True), (VO, False)])
        for o in nguyen.children: an(o, [(a, True), (VO, False)])
        sau = vet_nut(cx, cy, 3.4, 10, seed=8, vong=(2.3,), trong=1.75)
        for o in sau: an(o, [(a, False), (VO, True)])
        for o in manh_vo(cx, cy, 0.9, 1.6, 9, 26, 0.06, seed=21):
            g0 = o.rotation_axis_angle[0]; z1 = o.location.z
            o.rotation_axis_angle[0] = 0.0; o.location.z = 0.0; o.keyframe_insert('rotation_axis_angle', frame=F(VO)); o.keyframe_insert('location', frame=F(VO))
            o.rotation_axis_angle[0] = g0; o.location.z = z1; o.keyframe_insert('rotation_axis_angle', frame=F(VO + 0.3)); o.keyframe_insert('location', frame=F(VO + 0.3))
            o.rotation_axis_angle[0] = g0 * 0.8; o.location.z = z1 - 0.04; o.keyframe_insert('rotation_axis_angle', frame=F(b)); o.keyframe_insert('location', frame=F(b))
            an(o, [(a, False), (VO, True)])
        vm = giot_nuoc(cx, cy, 45, 1.6, 1.2, seed=4)
        for o in GIOT:   # bay từ tâm ra rồi rơi xuống
            dich = o.location.copy(); goc = Vector((cx, cy, 0.05)); o.location = goc; o.keyframe_insert('location', frame=F(VO))
            o.location = dich; o.keyframe_insert('location', frame=F(VO + 0.35)); o.location = Vector((dich.x + (dich.x - cx) * 0.3, dich.y + (dich.y - cy) * 0.3, max(0.03, dich.z * 0.2))); o.keyframe_insert('location', frame=F(b))
            an(o, [(a, False), (VO, True)])
        keo(vm, 'scale', [(VO, (1, 1, 0.05)), (VO + 0.3, (1, 1, 1.0)), (b, (1.1, 1.1, 0.5))]); an(vm, [(a, False), (VO, True)])
        x_ = xe((cx + 0.2, cy - 2.2, 0.0), (0, 0, 0.15))
        keo(x_, 'rotation_euler', [(VO, 0.0), (VO + 0.4, math.radians(-18)), (b, math.radians(-20))], 0); keo(x_, 'location', [(VO, 0.0), (b, -0.18)], 2)
        dung = doi_thu_dung(cx, cy, 'icer_soc'); an(dung, [(a, True), (VO, False)])
        roi = nguoi('icer_roi', cx, cy + 0.2, z=0.0); an(roi, [(a, False), (VO, True)]); keo(roi, 'location', [(VO, 0.0), (VO + 0.25, -0.55), (b, -0.85)], 2)
    elif id == 'ring':       # trưa: nằm trên thang dưới chân tháp, kéo dây, chuông lắc mạnh dần
        troi(55, 160, 1.0)
        chuong(0.0); y_dau = TY - 1.35; thang(0, y_dau - 3.3, y_dau + 0.2)
        quay([(a, (5.4, y_dau - 5.6, 1.6), (-0.2, y_dau, 2.6), 58), (b, (4.6, y_dau - 4.7, 1.45), (-0.2, y_dau, 2.6), 56)])
        g, tay = nam_sap('laddr_keo', 0, y_dau - 2.3, y_dau, z_lung=0.11, cao=2.1); day_chuong(tay)
        lac_chuong(49.5, b, 0.55)
    elif id == 'end':        # cái hố: đối thủ ngập tới ngực nhấp nhô, xe nổi lắc lư, chuông vẫn lắc xa xa; 55,7 s cắt vào chiếc giày đinh
        troi(58, 160, 1.0)
        cx, cy = LD, 27.0
        pts = ho_nuoc(cx, cy, 1.9, seed=17); cat_bang(pts)
        manh_vo(cx, cy, 1.0, 1.6, 6, 6, 0.08, seed=31, z0=-0.04)
        for k, o in enumerate(vong_song(cx, cy, (1.7, 2.2))):
            keo(o, 'scale', [(a + i * 0.6 + k * 0.3, ((1.15 if i % 2 else 1.05) * 1.0, 1.0 if i % 2 else 0.92, 1)) for i in range(11)])
        vet_nut(cx, cy, 3.6, 9, seed=12, vong=(2.6,), trong=2.0)
        x_ = xe((cx + 1.4, cy + 1.3, -0.3), (math.radians(8), math.radians(-12), 0.8))
        keo(x_, 'rotation_euler', [(a + i * 0.5, math.radians(8 + (3 if i % 2 else -3))) for i in range(13)], 0); keo(x_, 'location', [(a + i * 0.7, -0.3 + (0.04 if i % 2 else -0.04)) for i in range(10)], 2)
        giay_dinh((cx - 0.9, cy - 1.95, 0.0), 0.5, math.radians(-75))
        chuong(0.0); y_dau = TY - 1.35; thang(0, y_dau - 3.3, y_dau + 0.2)
        quay([(a, (cx + 4.2, cy - 6.4, 3.8), (cx - 1.2, cy + 4.0, 0.6), 46), (55.7, (cx + 3.4, cy - 5.3, 3.1), (cx - 1.2, cy + 4.0, 0.6), 44),
              (55.7, (cx - 1.4, cy - 3.8, 0.7), (cx - 0.3, cy - 0.2, 0.55), 46, 'cat'), (b, (cx - 1.1, cy - 3.2, 0.6), (cx - 0.3, cy - 0.3, 0.5), 40)])
        g, tay = nam_sap('laddr_keo', 0, y_dau - 2.3, y_dau, z_lung=0.11, cao=2.1); day_chuong(tay); lac_chuong(a, b, 0.4)
        ng = nguoi('icer_ngap', cx - 0.3, cy + 0.2, z=-1.05)
        keo(ng, 'location', [(a + i * 0.4, -1.05 + (0.06 if i % 2 else -0.03)) for i in range(17)], 2)
    return F(a), F(b)

f0, f1 = dung_canh(CANH)
# nhân vật thành chuỗi ảnh theo số khung (blender/dien12.py vẽ: chớp mắt, há miệng, vùng vẫy...)
import json as _js
for _o in list(sc.objects):
    _n = _o.name.split('.')[0]; _thu = os.path.join(GOC, 'work', 'seq12', f'{CANH}_{_n}')
    if _o.type == 'MESH' and os.path.isdir(_thu) and os.listdir(_thu) and _o.active_material:
        _tx = next((n for n in _o.active_material.node_tree.nodes if n.type == 'TEX_IMAGE'), None)
        if _tx:
            _im = bpy.data.images.load(os.path.join(_thu, sorted(os.listdir(_thu))[0])); _im.source = 'SEQUENCE'; _tx.image = _im
            _iu = _tx.image_user; _iu.frame_start = 1; _iu.frame_offset = 0; _iu.frame_duration = 9999; _iu.use_auto_refresh = True
sc.render.use_persistent_data = True
os.makedirs(OUT, exist_ok=True)
for f in range(f0, f1, BUOC):
    out = os.path.abspath(os.path.join(OUT, 'f%04d.png' % f))
    if os.path.exists(out): continue
    sc.frame_set(f); render(out)
