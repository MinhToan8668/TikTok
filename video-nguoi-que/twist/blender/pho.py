# Phim 11 "Broom Man": phố hai bên, dựng thẳng trong Blender từ mô hình CC0 (Poly Haven, mo-hinh/) + nhà phố dựng bằng code
# + nhân vật là ảnh cắt (work/the11/*.png) đặt trên tấm phẳng quay về máy quay.
# Chạy: blender -b -P blender/pho.py -- <tên cảnh|all> <thư mục ra> [rộng=540] [mẫu=32]
# Trục: x dọc phố, y ngang phố (y > 0 là bên sạch của "our guy", y < 0 là bên đối thủ), z hướng lên. Đơn vị mét.
import bpy, sys, os, math, random
from mathutils import Vector, Euler

argv = sys.argv[sys.argv.index('--') + 1:]
CANH, OUT = argv[0], argv[1]
RONG = int(argv[2]) if len(argv) > 2 else 540
MAU = int(argv[3]) if len(argv) > 3 else 32
GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R = random.Random(11)

def srgb(h, a=1.0):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple([(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c] + [a])

# ---------- vật liệu vẽ tay: màu nền + vệt cọ nhiễu nhẹ ----------
MATS = {}
def mat(ten, mau, nham=0.8, vet=0.12, ksang=0.0):
    k = (ten, mau)
    if k in MATS: return MATS[k]
    m = bpy.data.materials.new(ten); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; bs = N['Principled BSDF']
    bs.inputs['Roughness'].default_value = nham; bs.inputs['Specular IOR Level'].default_value = 0.3
    ns = N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 6; ns.inputs['Detail'].default_value = 3
    ramp = N.new('ShaderNodeValToRGB'); e = ramp.color_ramp.elements
    c = Vector(srgb(mau)[:3]); e[0].color = tuple(c * (1 - vet)) + (1,); e[1].color = tuple(c * (1 + vet * 0.6)) + (1,)
    L.new(ns.outputs['Fac'], ramp.inputs[0]); L.new(ramp.outputs[0], bs.inputs['Base Color'])
    if ksang: bs.inputs['Emission Color'].default_value = srgb(mau); bs.inputs['Emission Strength'].default_value = ksang
    MATS[k] = m; return m

CUBE_V = [(-.5, -.5, -.5), (.5, -.5, -.5), (.5, .5, -.5), (-.5, .5, -.5), (-.5, -.5, .5), (.5, -.5, .5), (.5, .5, .5), (-.5, .5, .5)]
CUBE_F = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
def hop(sx, sy, sz, loc, m, rot=(0, 0, 0), ten='hop', col=None):   # hộp dựng thẳng bằng dữ liệu (nhanh hơn bpy.ops nhiều lần)
    me = bpy.data.meshes.new(ten); me.from_pydata([(x * sx, y * sy, z * sz) for x, y, z in CUBE_V], [], CUBE_F); me.materials.append(m)
    o = bpy.data.objects.new(ten, me); o.location = loc; o.rotation_euler = rot; (col or sc.collection).objects.link(o); return o

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
KM = bpy.data.collections.new('khong_muc'); sc.collection.children.link(KM)
KHO = bpy.data.collections.new('kho'); sc.collection.children.link(KHO)

# ---------- đường, vỉa hè, bó vỉa ----------
DAI = 90
hop(DAI, 7, 0.2, (0, 0, -0.1), mat('nhua', '#5a5660', 0.9, 0.18))
for s in (-1, 1):
    hop(DAI, 2.6, 0.18, (0, s * 4.8, 0.09), mat('he', '#c9bfae', 0.85, 0.15))
    hop(DAI, 0.22, 0.2, (0, s * 3.55, 0.1), mat('bo', '#e8e2d6', 0.8, 0.1))
    for x in range(-44, 45, 2): hop(0.04, 2.5, 0.01, (x, s * 4.85, 0.185), mat('ke', '#a89e8e'), col=KM)   # rãnh gạch vỉa hè
for x in range(-44, 45, 6): hop(2.6, 0.18, 0.01, (x, 0, 0.005), mat('vach', '#f4efe2', ksang=0.05), col=KM)   # vạch giữa đường

# ---------- nhà phố: thân, cửa sổ có khung và bậu, cửa, mái hiên, gờ mái ----------
TUONG = ['#e8b4a0', '#a8c8d8', '#f2d58a', '#b8d4a8', '#e0a8b8', '#d8c0a0', '#a8b0d8', '#f0c8a0']
HIEN = ['#c0353a', '#2f8a72', '#3f6fb5', '#e8a33a', '#7b5ac9']
def gach(ten, mau, mvua='#efe6d8'):   # tường gạch: hoạ tiết gạch + mạch vữa, hơi lệch màu từng viên
    k = (ten, mau)
    if k in MATS: return MATS[k]
    m = bpy.data.materials.new(ten); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; bs = N['Principled BSDF']; bs.inputs['Roughness'].default_value = 0.9
    tc = N.new('ShaderNodeTexCoord'); br = N.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = 1.0; br.inputs['Mortar Size'].default_value = 0.012
    br.inputs['Brick Width'].default_value = 0.25; br.inputs['Row Height'].default_value = 0.08; c = Vector(srgb(mau)[:3])
    br.inputs['Color1'].default_value = tuple(c * 0.9) + (1,); br.inputs['Color2'].default_value = tuple(c * 1.08) + (1,); br.inputs['Mortar'].default_value = srgb(mvua)
    L.new(tc.outputs['Object'], br.inputs['Vector']); L.new(br.outputs['Color'], bs.inputs['Base Color'])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.25; bp.invert = True; L.new(br.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs[0], bs.inputs['Normal'])
    MATS[k] = m; return m

def chu(text, loc, rz, size, mau, ext=0.01):
    bpy.ops.object.text_add(location=loc, rotation=(math.pi / 2, 0, rz)); t = bpy.context.object; t.data.body = text; t.data.size = size; t.data.align_x = 'CENTER'; t.data.align_y = 'CENTER'
    t.data.extrude = ext; t.data.materials.append(mat('chu_' + mau, mau, 0.5, 0.0)); [c.objects.unlink(t) for c in t.users_collection]; KM.objects.link(t); return t

import bmesh
HOA = []
for j, cmau in enumerate(['#e8506a', '#f2c230', '#fbf6ea']):
    me = bpy.data.meshes.new('hoa'); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=0.1); bm.to_mesh(me); bm.free(); me.materials.append(mat('hoa' + str(j), cmau, 0.7)); HOA.append(me)
TIEM = [('BAKERY', '#7a4a2a', '#f4d9a0'), ('CAFE', '#2f6a5a', '#f4efe2'), ('BOOKS', '#3a3f6a', '#f2c230'), ('FLOWERS', '#c0507a', '#fbf6ea'), ('BARBER', '#c0353a', '#fbf6ea'),
        ('HARDWARE', '#4a5a3a', '#f2c230'), ('PHARMACY', '#2f6aa5', '#fbf6ea'), ('DELI', '#8a3a2a', '#f4efe2'), ('LAUNDRY', '#5a6aa0', '#fbf6ea'), ('TOYS', '#e8a33a', '#3a2a22')]
REM = ['#f4d9e0', '#d8eaf4', '#fbefc8', '#e0f0d8']
def nha(x, w, h, s, i):
    y0 = s * 6.1; rz = 0 if s > 0 else math.pi; tx = -s   # mặt tiền ở y = y0, nhìn ra đường
    gachv = i % 3 == 1
    tm = gach(f'g{i % 8}', TUONG[i % 8]) if gachv else mat(f't{i % 8}', TUONG[i % 8], 0.85, 0.1)
    vien = mat('vien', '#fbf6ea', 0.6, 0.05); toi = mat(f'chan{i % 3}', ['#8a7a6a', '#6a6a78', '#7a5a4a'][i % 3], 0.8, 0.1)
    hop(w, 5, h, (x, y0 + s * 2.5, h / 2), tm, ten='nha')
    hop(w + 0.04, 0.12, 0.5, (x, y0 - s * 0.04, 0.25), toi)                                     # chân tường
    for xx in (x - w / 2 + 0.12, x + w / 2 - 0.12): hop(0.24, 0.14, h, (xx, y0 - s * 0.05, h / 2), vien)   # trụ góc
    hop(w + 0.04, 0.16, 0.16, (x, y0 - s * 0.06, 3.35), vien)                                   # gờ giữa tầng trệt
    hop(w + 0.4, 0.6, 0.32, (x, y0 - s * 0.12, h + 0.12), vien)                                  # gờ mái
    for k in range(int(w // 0.8)): hop(0.12, 0.22, 0.22, (x - w / 2 + 0.4 + k * 0.8, y0 - s * 0.12, h - 0.12), vien, col=KM)   # con sơn đỡ gờ
    hop(w, 0.4, 0.55, (x, y0 + s * 0.2, h + 0.55), tm)                                           # tường chắn mái
    if i % 2 == 0: hop(0.7, 0.7, 1.3, (x + w * 0.25, y0 + s * 2.8, h + 0.65), gach('ongkhoi', '#9a5a48')); hop(0.85, 0.85, 0.12, (x + w * 0.25, y0 + s * 2.8, h + 1.33), vien)
    hop(0.12, 0.12, h, (x + w / 2 - 0.35, y0 - s * 0.14, h / 2), mat('ong', '#6a6f78', 0.4), col=KM)   # ống thoát nước
    # tầng trệt: mặt tiệm, kính lớn sáng ấm bên trong, bảng hiệu chữ nổi, cửa
    ten, mb, mc = TIEM[i % len(TIEM)]
    hop(w - 0.8, 0.14, 0.7, (x, y0 - s * 0.08, 3.0), mat('bang' + mb, mb, 0.5, 0.06))
    chu(ten, (x, y0 - s * 0.17, 3.0), rz, 0.42, mc)
    hop(w - 2.4, 0.08, 1.9, (x - 0.5, y0 - s * 0.02, 1.45), mat('kinh_tiem', '#f2d6a0', 0.6, 0.08, ksang=0.35), col=KM)
    for k in range(3): hop(0.06, 0.12, 1.9, (x - 0.5 - (w - 2.4) / 2 + k * (w - 2.4) / 2, y0 - s * 0.06, 1.45), vien, col=KM)
    hop(w - 2.3, 0.22, 0.1, (x - 0.5, y0 - s * 0.12, 0.5), vien)
    for k in range(3): hop(w - 2.6, 0.3, 0.05, (x - 0.5, y0 - s * 0.2, 0.9 + k * 0.5), mat('ke_tiem', '#f4efe2'), col=KM); [hop(0.18, 0.2, 0.22, (x - 0.5 - (w - 2.8) / 2 + j * 0.45, y0 - s * 0.2, 1.04 + k * 0.5), mat('hang' + str((i + j + k) % 4), ['#e8506a', '#3f6fb5', '#f2c230', '#2f8a72'][(i + j + k) % 4], 0.6), col=KM) for j in range(int((w - 2.8) / 0.45))]
    hop(0.95, 0.12, 2.2, (x + w / 2 - 1.1, y0 - s * 0.02, 1.1), mat('cua', ['#3a5a48', '#6a3a2a', '#2f3a55'][i % 3]), col=KM)
    # mái hiên sọc
    hm = bpy.data.materials.get(f'soc{i % 5}')
    if not hm:
        hm = bpy.data.materials.new(f'soc{i % 5}'); hm.use_nodes = True; N = hm.node_tree.nodes; L = hm.node_tree.links; wv = N.new('ShaderNodeTexWave'); wv.bands_direction = 'X'; wv.inputs['Scale'].default_value = 6; wv.inputs['Distortion'].default_value = 0
        cr = N.new('ShaderNodeValToRGB'); cr.color_ramp.interpolation = 'CONSTANT'; cr.color_ramp.elements[0].color = srgb(HIEN[i % 5]); cr.color_ramp.elements[1].position = 0.5; cr.color_ramp.elements[1].color = srgb('#fbf6ea')
        tcd = N.new('ShaderNodeTexCoord'); L.new(tcd.outputs['Object'], wv.inputs['Vector']); L.new(wv.outputs['Fac'], cr.inputs[0]); L.new(cr.outputs[0], N['Principled BSDF'].inputs['Base Color'])
    hop(w * 0.82, 1.3, 0.06, (x - 0.3, y0 - s * 0.6, 2.42), hm, rot=(s * -0.34, 0, 0))
    # tầng trên: cửa sổ có khung, rèm, cửa chớp, bậu hoa, ban công
    tang = int((h - 3.4) // 2.9)
    n = max(1, int(w // 1.9))
    for t in range(tang):
        zz = 4.3 + t * 2.9
        if t == 0 and i % 3 == 2:   # ban công tầng hai
            hop(w - 1.0, 0.9, 0.1, (x, y0 - s * 0.45, zz - 0.62), vien)
            for k in range(int((w - 1.0) / 0.22)): hop(0.03, 0.03, 0.85, (x - (w - 1.0) / 2 + k * 0.22, y0 - s * 0.86, zz - 0.17), mat('sat', '#2a2a32', 0.4), col=KM)
            hop(w - 1.0, 0.06, 0.06, (x, y0 - s * 0.86, zz + 0.27), mat('sat', '#2a2a32', 0.4), col=KM)
        for k in range(n):
            xx = x - w / 2 + (k + 0.5) * w / n
            hop(1.0, 0.1, 1.45, (xx, y0 - s * 0.01, zz), mat('kinh', '#3a5a78', 0.12, 0.05), col=KM)
            hop(0.86, 0.04, 1.3, (xx, y0 + s * 0.03, zz + 0.04), mat('rem' + REM[(i + k + t) % 4], REM[(i + k + t) % 4], 0.9, 0.05), col=KM)
            hop(1.2, 0.16, 0.12, (xx, y0 - s * 0.06, zz + 0.78), vien, col=KM)
            hop(1.26, 0.32, 0.1, (xx, y0 - s * 0.13, zz - 0.76), vien, col=KM)
            hop(0.06, 0.13, 1.45, (xx, y0 - s * 0.05, zz), vien, col=KM); hop(1.0, 0.13, 0.06, (xx, y0 - s * 0.05, zz + 0.2), vien, col=KM)
            if (i + k) % 2 == 0:   # cửa chớp hai bên
                cm = mat('chop' + HIEN[(i + 2) % 5], HIEN[(i + 2) % 5], 0.7, 0.08)
                for d in (-0.72, 0.72): hop(0.42, 0.06, 1.45, (xx + d, y0 - s * 0.06, zz), cm, col=KM)
            if (i + k + t) % 3 == 0:  # bậu hoa
                hop(1.0, 0.26, 0.22, (xx, y0 - s * 0.24, zz - 0.62), mat('bauhoa', '#7a5234', 0.8), col=KM)
                for j in range(5): o = bpy.data.objects.new('hoa', HOA[j % 3]); o.location = (xx - 0.4 + j * 0.2, y0 - s * 0.24, zz - 0.45); KM.objects.link(o)

xs = -44
i = 0
for s in (1, -1):
    x = -44
    while x < 44:
        w = R.choice([5.0, 5.6, 6.2, 7.0]); h = R.choice([7.2, 8.4, 10.2]); nha(x + w / 2, w, h, s, i); x += w; i += 1

# ---------- mô hình CC0 ----------
MH = {}
def mo(ten):
    if ten in MH: return MH[ten]
    bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.import_scene.gltf(filepath=os.path.join(GOC, 'mo-hinh', ten, ten + '.gltf'))
    objs = [o for o in bpy.context.selected_objects if o.type == 'MESH']
    for o in bpy.context.selected_objects: [c.objects.unlink(o) for c in o.users_collection]; KHO.objects.link(o)
    MH[ten] = objs; return objs
def dat(ten, x, y, rz=0, k=1.0, muc=True, mau=None, dz=0.0):
    for o in mo(ten):
        n = o.copy(); n.location = Vector((x, y, dz + (0.18 if abs(y) > 3.6 else 0.0))) + o.matrix_world.translation * k; n.rotation_euler = Euler((o.rotation_euler.x, o.rotation_euler.y, o.rotation_euler.z + rz)); n.scale = o.scale * k
        if mau: n.data = n.data.copy(); n.data.materials.clear(); n.data.materials.append(mat('son_' + mau, mau, 0.45, 0.06))
        (sc.collection if muc else KM).objects.link(n)
KHO.hide_render = True
bpy.context.view_layer.layer_collection.children['kho'].exclude = True

# hai bên lề: đèn đường, cây, hộp điện
for x in range(-40, 41, 12):
    for s in (1, -1): dat('street_lamp_01', x, s * 3.95, rz=(0 if s > 0 else math.pi) + math.pi / 2)
for x in (-30, -6, 18, 38): dat('shrub_02', x, 5.9, rz=x, k=1.6)   # cây nhỏ (cây tree_small_02 quá nặng cho viền mực)
dat('fire_hydrant', 3.2, -3.95); dat('utility_box_01', -18, -5.6, rz=math.pi / 2)
dat('water_manhole_cover', 6, 1.2)
# bên sạch: bồn hoa, chậu cây, thùng rác vàng, ghế
for x in (-10, -4, 2, 8, 14):
    dat('planter_box_01', x, 5.8, rz=0); [dat('flower_gazania', x + dx, 5.8 + dy, rz=dx * 3, k=1.0, muc=False) for dx, dy in ((-0.5, 0), (-0.2, 0.08), (0.1, -0.05), (0.4, 0.06), (0.6, -0.04))]
for x in (-7, 5, 17): dat('metal_trash_can', x, 3.95, mau='#f2c230')
dat('painted_wooden_bench', 11, 5.6, rz=math.pi); dat('potted_plant_02', -1.6, 6.0); dat('shrub_01', -13, 5.7)
# bên đối thủ: biển cấm, camera, rác
def bien(x, y, rz=None):
    if rz is None: rz = 0 if y > 0 else math.pi
    hop(0.07, 0.07, 2.3, (x, y, 1.33), mat('cot', '#8a8f98', 0.4))
    bang = hop(0.9, 0.05, 0.6, (x, y, 2.48), mat('bien', '#f4f1e8', 0.6, 0.04), rot=(0, 0, rz))
    # chữ gắn làm con của tấm biển: luôn nằm giữa mặt biển và đi cùng biển (mặt trước là -y cục bộ, quay ra đường)
    bpy.ops.object.text_add(location=(0, 0, 0)); t = bpy.context.object; t.data.body = 'NO\nLITTERING'
    t.data.size = 0.14; t.data.align_x = 'CENTER'; t.data.align_y = 'CENTER'; t.data.space_line = 0.95; t.data.extrude = 0.004
    t.data.materials.append(mat('chu_do', '#c0353a', 0.5, 0.0)); [c.objects.unlink(t) for c in t.users_collection]; KM.objects.link(t)
    t.parent = bang; t.location = (0, -0.031, 0); t.rotation_euler = (math.pi / 2, 0, 0)
for x in range(-12, 22, 3): bien(x + R.uniform(-0.6, 0.6), -4.25 + R.uniform(-0.15, 0.15))   # sát mép vỉa hè, không đụng mái hiên
for x in range(-40, 41, 12): dat('security_camera_01', x + 0.12, -3.85, rz=math.pi / 2, k=1.6, dz=3.1)   # gắn trên cột đèn
RAC = [('trashbag', 1.0), ('trashbag', 1.0), ('trashbag', 1.0), ('cardboard_box_01', 1.0), ('plastic_bottle_gallon', 1.0), ('can_rusted', 1.0)]
def rac(x0, x1, n, y0=-5.9, y1=-3.8):
    for _ in range(n): t, k = R.choice(RAC); dat(t, R.uniform(x0, x1), R.uniform(y0, y1), rz=R.uniform(0, 6.3), k=k * R.uniform(0.85, 1.15), muc=False)

# ---------- nhân vật: ảnh cắt trên tấm phẳng, luôn quay về máy quay ----------
THE = os.path.join(GOC, 'work', 'the11')
def nguoi(ten, x, y, cao=2.25, z=None):
    if z is None: z = 0.18 if abs(y) > 3.6 else 0.0
    im = bpy.data.images.load(os.path.join(THE, ten + '.png'), check_existing=True); w = cao * 0.6
    me = bpy.data.meshes.new(ten); me.from_pydata([(-w / 2, 0, -0.03 * cao), (w / 2, 0, -0.03 * cao), (w / 2, 0, 0.97 * cao), (-w / 2, 0, 0.97 * cao)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(); [setattr(uv.data[i], 'uv', t) for i, t in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)])]
    o = bpy.data.objects.new(ten, me); o.location = (x, y, z); KM.objects.link(o)
    m = bpy.data.materials.new(ten); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; bs = N['Principled BSDF']; tx = N.new('ShaderNodeTexImage'); tx.image = im
    L.new(tx.outputs['Color'], bs.inputs['Base Color']); L.new(tx.outputs['Alpha'], bs.inputs['Alpha']); L.new(tx.outputs['Color'], bs.inputs['Emission Color'])
    bs.inputs['Emission Strength'].default_value = 0.4; bs.inputs['Roughness'].default_value = 0.9; me.materials.append(m)
    c = o.constraints.new('LOCKED_TRACK'); c.target = sc.camera; c.track_axis = 'TRACK_NEGATIVE_Y'; c.lock_axis = 'LOCK_Z'
    return o

# ---------- ánh sáng: bầu trời vật lý + mặt trời ----------
def troi(cao_mt, huong, manh=1.0, nong=0.0):
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; N = w.node_tree.nodes; L = w.node_tree.links
    sk = N.new('ShaderNodeTexSky'); sk.sky_type = 'NISHITA' if bpy.app.version < (5, 0, 0) else 'MULTIPLE_SCATTERING'; sk.sun_elevation = math.radians(cao_mt); sk.sun_rotation = math.radians(huong); sk.sun_disc = False; sk.air_density = 1.2; setattr(sk, 'dust_density' if hasattr(sk, 'dust_density') else 'aerosol_density', 1.2 + nong * 3)
    if os.environ.get('TMXK_TROI_CU'):
        L.new(sk.outputs[0], N['Background'].inputs[0]); N['Background'].inputs[1].default_value = 0.75 * manh
    else:   # trời vẽ: máy quay nhìn thấy dải xanh đậm như phim 12, ánh sáng vẫn lấy từ trời vật lý
        tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sp.inputs[0])
        rp = N.new('ShaderNodeValToRGB'); e = rp.color_ramp.elements; e[0].position = 0.0; e[0].color = srgb('#bdeaff'); e[1].position = 0.35; e[1].color = srgb('#1f63d8')
        e2 = e.new(0.1); e2.color = srgb('#6fbcff'); L.new(sp.outputs['Z'], rp.inputs[0])
        lp = N.new('ShaderNodeLightPath'); mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'
        L.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); L.new(sk.outputs[0], mx.inputs[6]); L.new(rp.outputs[0], mx.inputs[7])
        L.new(mx.outputs[2], N['Background'].inputs[0]); N['Background'].inputs[1].default_value = 0.8 * manh
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 6.0 * manh; sun.angle = math.radians(2.5)
    sun.color = (1.0, 0.93 - 0.25 * nong, 0.82 - 0.42 * nong)
    so = bpy.data.objects.new('sun', sun); so.rotation_euler = Euler((math.radians(90 - cao_mt), 0, math.radians(huong + 90))); sc.collection.objects.link(so)

def may(pos, nhin, fov=40):
    cam = bpy.data.cameras.new('cam'); cam.sensor_fit = 'VERTICAL'; cam.angle_y = math.radians(fov); cam.clip_end = 500
    co = bpy.data.objects.new('cam', cam); co.location = pos; sc.collection.objects.link(co); sc.camera = co
    d = Vector(nhin) - Vector(pos); co.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    cam.dof.use_dof = True; cam.dof.focus_distance = d.length; cam.dof.aperture_fstop = 2.8
    return co

# ---------- các cảnh ----------
def canh(id):
    if id == 'hook':      # sáng sớm, anh ta nhổ biển cấm khỏi phố mình
        troi(16, -40, 1.0, 0.5); may((3.2, 0.2, 1.5), (-0.6, 5.0, 1.7), 46)
        bien(-1.9, 4.3); nguoi('sweep_keo', -0.6, 4.6)
    elif id == 'signs':   # đối thủ: rừng biển cấm + camera
        troi(48, 30); may((9.6, -0.4, 1.7), (5.4, -5.2, 2.0), 50)
        nguoi('capt_chi', 6.0, -5.25)
    elif id == 'sweep':   # 6 giờ sáng quét phố, hoa, thùng vàng
        troi(9, -70, 1.0, 0.8); may((-5.4, 1.3, 1.0), (-9.4, 5.0, 1.4), 50)
        nguoi('sweep_choi', -9.4, 4.75)
    elif id == 'dirty':   # bên kia đường: túi rác dưới biển cấm, rác rủ thêm rác
        troi(6, 120, 0.9, 1.0); may((2.2, -1.0, 1.3), (6.2, -5.4, 1.1), 48)
        rac(3.0, 10.5, 42)
    elif id == 'wide':    # nhìn dọc phố: một bên sạch, một bên ngập rác
        troi(35, -20); may((-15, 0.6, 5.2), (6, -0.4, 0.8), 42)
        rac(-12, 22, 140); nguoi('sweep_nhin', 4.5, 3.2, z=0.0); nguoi('capt_chi', 5.5, -3.2, z=0.0)
    elif id == 'end':     # ngày 30: đối thủ ngập tới thắt lưng, cầm biển thứ 41
        troi(28, 40, 1.0, 0.2); may((10.5, 0.8, 1.7), (7.0, -4.9, 1.3), 50)
        rac(4.5, 10, 46, -5.0, -3.9); rac(4.5, 10, 24, -6.0, -5.6); nguoi('capt_bien', 7.2, -5.3, z=-0.25); nguoi('mayor_soc', 7.0, -3.3, z=0.0); nguoi('mia', 8.9, -3.6, cao=1.6, z=0.0)

def render(id, path):
    r = sc.render; r.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = MAU; sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 4; sc.cycles.diffuse_bounces = 2; sc.cycles.transparent_max_bounces = 16
    r.resolution_x = RONG; r.resolution_y = RONG * 16 // 9
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'; sc.view_settings.exposure = 0.6
    r.use_freestyle = True; r.line_thickness_mode = 'ABSOLUTE'; r.line_thickness = 2.4 * RONG / 1080
    vl = sc.view_layers[0]; fs = vl.freestyle_settings; ls = fs.linesets[0] if fs.linesets else fs.linesets.new('ls')
    ls.linestyle = ls.linestyle or bpy.data.linestyles.new('muc'); ls.linestyle.color = (0.04, 0.03, 0.05); ls.linestyle.thickness = 2.4 * RONG / 1080
    ls.select_by_visibility = True; ls.visibility = 'VISIBLE'; ls.select_by_edge_types = True; ls.select_silhouette = True; ls.select_border = False; ls.select_crease = False; ls.select_external_contour = True
    ls.select_by_collection = True; ls.collection = KM; ls.collection_negation = 'EXCLUSIVE'
    r.filepath = path; r.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True); print('XONG', path)

if not globals().get('THU_VIEN'):
    os.makedirs(OUT, exist_ok=True)
    canh(CANH); render(CANH, os.path.abspath(os.path.join(OUT, CANH + '.png')))
