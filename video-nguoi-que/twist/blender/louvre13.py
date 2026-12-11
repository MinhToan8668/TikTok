# Phim 13 "The Stolen Smile": các bối cảnh Paris 1911 dựng bằng code trong Blender (gọi từ blender/phim13.py).
# Mỗi cảnh chỉ dựng bối cảnh của nó: phòng tranh Louvre (gal), mặt tiền + quảng trường (ngoai), phòng gác mái (gac),
# hành lang nhà trọ (hanh), phòng cảnh sát (cs), tiệm tranh Florence (flo). Trục z hướng lên, đơn vị mét, người cao 2,25.
# Nhân vật là ảnh cắt (work/the13/*.png, chuỗi ảnh work/seq13/) trên tấm phẳng quay về máy quay.
import bpy, os, math, random
from mathutils import Vector, Euler

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
THE = os.path.join(GOC, 'work', 'the13')
R = random.Random(13)

def srgb(h, a=1.0):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple([(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c] + [a])

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
KM = bpy.data.collections.new('khong_muc'); sc.collection.children.link(KM)
KHO = bpy.data.collections.new('kho'); sc.collection.children.link(KHO)

MATS = {}
def mat(ten, mau, nham=0.8, vet=0.12, ksang=0.0):
    k = (ten, mau)
    if k in MATS: return MATS[k]
    m = bpy.data.materials.new(ten); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; bs = N['Principled BSDF']
    bs.inputs['Roughness'].default_value = nham
    ns = N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 6; ns.inputs['Detail'].default_value = 3
    ramp = N.new('ShaderNodeValToRGB'); e = ramp.color_ramp.elements
    c = Vector(srgb(mau)[:3]); e[0].color = tuple(c * (1 - vet)) + (1,); e[1].color = tuple(c * (1 + vet * 0.6)) + (1,)
    L.new(ns.outputs['Fac'], ramp.inputs[0]); L.new(ramp.outputs[0], bs.inputs['Base Color'])
    if ksang: bs.inputs['Emission Color'].default_value = srgb(mau); bs.inputs['Emission Strength'].default_value = ksang
    MATS[k] = m; return m

def anh(ten, duong, sang=0.25):
    """Vật liệu dán ảnh (tranh, báo) có chút tự sáng để màu tươi."""
    if ('anh', ten) in MATS: return MATS[('anh', ten)]
    m = bpy.data.materials.new(ten); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; bs = N['Principled BSDF']
    tx = N.new('ShaderNodeTexImage'); tx.image = bpy.data.images.load(duong, check_existing=True)
    L.new(tx.outputs['Color'], bs.inputs['Base Color']); L.new(tx.outputs['Color'], bs.inputs['Emission Color'])
    bs.inputs['Emission Strength'].default_value = sang; bs.inputs['Roughness'].default_value = 0.7
    MATS[('anh', ten)] = m; return m

CUBE_V = [(-.5, -.5, -.5), (.5, -.5, -.5), (.5, .5, -.5), (-.5, .5, -.5), (-.5, -.5, .5), (.5, -.5, .5), (.5, .5, .5), (-.5, .5, .5)]
CUBE_F = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
def hop(sx, sy, sz, loc, m, rot=(0, 0, 0), ten='hop', col=None):
    me = bpy.data.meshes.new(ten); me.from_pydata([(x * sx, y * sy, z * sz) for x, y, z in CUBE_V], [], CUBE_F); me.materials.append(m)
    o = bpy.data.objects.new(ten, me); o.location = loc; o.rotation_euler = rot; (col or sc.collection).objects.link(o); return o

def tam(w, h, loc, m, rz=0.0, ten='tam', col=None, lap=(1, 1)):
    """Tấm phẳng đứng (mặt hướng -y khi rz=0), có UV đủ khung để dán ảnh."""
    me = bpy.data.meshes.new(ten); me.from_pydata([(-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(); [setattr(uv.data[i], 'uv', t) for i, t in enumerate([(0, 0), (lap[0], 0), (lap[0], lap[1]), (0, lap[1])])]
    me.materials.append(m); o = bpy.data.objects.new(ten, me); o.location = loc; o.rotation_euler = (0, 0, rz); (col or sc.collection).objects.link(o); return o

def chu(text, loc, rz, size, mau, ext=0.02, nam=False):
    bpy.ops.object.text_add(location=loc, rotation=(0 if nam else math.pi / 2, 0, rz)); t = bpy.context.object; t.data.body = text; t.data.size = size
    t.data.align_x = 'CENTER'; t.data.align_y = 'CENTER'; t.data.extrude = ext; t.data.materials.append(mat('chu_' + mau, mau, 0.5, 0.0, 0.3))
    [c.objects.unlink(t) for c in t.users_collection]; KM.objects.link(t); return t

def khung_tranh(w, h, loc, anh_tranh, rz=0.0, day=0.12, vien=0.14):
    """Tranh treo tường: khung vàng nổi + mặt tranh (ảnh) hơi lùi vào trong."""
    x, y, z = loc; vang = mat('khung_vang', '#d9a441', 0.35, 0.18, 0.05)
    ca, sa = math.cos(rz), math.sin(rz)
    def o(dx, dy, dz): return (x + dx * ca - dy * sa, y + dx * sa + dy * ca, z + dz)
    for dx, dz, sx, sz in ((0, h / 2 + vien / 2, w + 2 * vien, vien), (0, -h / 2 - vien / 2, w + 2 * vien, vien), (-w / 2 - vien / 2, 0, vien, h), (w / 2 + vien / 2, 0, vien, h)):
        hop(sx, day, sz, o(dx, -day / 2, dz), vang, rot=(0, 0, rz))
    return tam(w, h, o(0, -0.02, 0), anh('t_' + os.path.basename(anh_tranh), anh_tranh), rz=rz, col=KM)

# ---------- mô hình Poly Haven (đã tải bằng tai-mo-hinh.py) ----------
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
        n = o.copy(); n.location = Vector((x, y, dz)) + o.matrix_world.translation * k; n.rotation_euler = Euler((o.rotation_euler.x, o.rotation_euler.y, o.rotation_euler.z + rz)); n.scale = o.scale * k
        if mau: n.data = n.data.copy(); n.data.materials.clear(); n.data.materials.append(mat('son_' + mau, mau, 0.45, 0.06))
        (sc.collection if muc else KM).objects.link(n)
KHO.hide_render = True
bpy.context.view_layer.layer_collection.children['kho'].exclude = True

# ---------- nhân vật ----------
def nguoi(ten, x, y, cao=2.25, z=0.0):
    im = bpy.data.images.load(os.path.join(THE, ten + '.png'), check_existing=True); w = cao * 0.6
    me = bpy.data.meshes.new(ten); me.from_pydata([(-w / 2, 0, -0.03 * cao), (w / 2, 0, -0.03 * cao), (w / 2, 0, 0.97 * cao), (-w / 2, 0, 0.97 * cao)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(); [setattr(uv.data[i], 'uv', t) for i, t in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)])]
    o = bpy.data.objects.new(ten, me); o.location = (x, y, z); KM.objects.link(o)
    m = bpy.data.materials.new(ten); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; bs = N['Principled BSDF']; tx = N.new('ShaderNodeTexImage'); tx.image = im
    L.new(tx.outputs['Color'], bs.inputs['Base Color']); L.new(tx.outputs['Alpha'], bs.inputs['Alpha']); L.new(tx.outputs['Color'], bs.inputs['Emission Color'])
    bs.inputs['Emission Strength'].default_value = 0.4; bs.inputs['Roughness'].default_value = 0.9; me.materials.append(m)
    c = o.constraints.new('LOCKED_TRACK'); c.target = sc.camera; c.track_axis = 'TRACK_NEGATIVE_Y'; c.lock_axis = 'LOCK_Z'
    return o

DAM = ['dam_ba1', 'dam_ba2', 'dam_ong1', 'dam_ong2', 'dam_mae', 'dam_lord', 'dam_lily', 'dam_nina', 'dam_owner', 'dam_bill', 'dam_jan', 'dam_farmer', 'dam_leo', 'dam_sam', 'dam_mia', 'dam_ruby']
def dam(n, x0, x1, y0, y1, lung=False, seed=1, tranh_xa=0.55):
    """Đám đông ảnh cắt rải ngẫu nhiên (lung=True: quay lưng về máy quay, nhìn vào tường)."""
    r = random.Random(seed); cho = []; out = []
    for _ in range(n * 6):
        if len(cho) >= n: break
        x, y = r.uniform(x0, x1), r.uniform(y0, y1)
        if all((x - a) ** 2 + (y - b) ** 2 > tranh_xa ** 2 for a, b in cho): cho.append((x, y))
    for x, y in cho:
        ten = r.choice(DAM) + ('_lung' if lung else '_' + r.choice(['a', 'b']))
        out.append((nguoi(ten, x, y, cao=r.uniform(2.0, 2.3) * (0.78 if ten.startswith(('dam_mia', 'dam_ruby')) else 1)), ten))
    return out

# ---------- ánh sáng ----------
def troi(cao_mt, huong, manh=1.0):
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; N = w.node_tree.nodes; L = w.node_tree.links
    sk = N.new('ShaderNodeTexSky'); sk.sky_type = 'NISHITA' if bpy.app.version < (5, 0, 0) else 'MULTIPLE_SCATTERING'; sk.sun_elevation = math.radians(cao_mt); sk.sun_rotation = math.radians(huong); sk.sun_disc = False; sk.air_density = 1.2; setattr(sk, 'dust_density' if hasattr(sk, 'dust_density') else 'aerosol_density', 1.2)
    tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sp.inputs[0])
    rp = N.new('ShaderNodeValToRGB'); e = rp.color_ramp.elements; e[0].position = 0.0; e[0].color = srgb('#bdeaff'); e[1].position = 0.35; e[1].color = srgb('#1f63d8')
    e2 = e.new(0.1); e2.color = srgb('#6fbcff'); L.new(sp.outputs['Z'], rp.inputs[0])
    lp = N.new('ShaderNodeLightPath'); mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'
    L.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); L.new(sk.outputs[0], mx.inputs[6]); L.new(rp.outputs[0], mx.inputs[7])
    L.new(mx.outputs[2], N['Background'].inputs[0]); N['Background'].inputs[1].default_value = 0.8 * manh
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 5.5 * manh; sun.angle = math.radians(2.5); sun.color = (1.0, 0.92, 0.8)
    so = bpy.data.objects.new('sun', sun); so.rotation_euler = Euler((math.radians(90 - cao_mt), 0, math.radians(huong + 90))); sc.collection.objects.link(so)

def trong_nha(mau='#ffe2b8', manh=1.0):
    """Ánh sáng trong nhà: nền ấm + đèn vùng trên trần (đặt bằng den())."""
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']
    bg.inputs[0].default_value = srgb(mau); bg.inputs[1].default_value = 0.35 * manh

def den(loc, kich, nang, mau=(1.0, 0.93, 0.82), rot=(0, 0, 0)):
    l = bpy.data.lights.new('den', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = kich; l.energy = nang; l.color = mau
    o = bpy.data.objects.new('den', l); o.location = loc; o.rotation_euler = rot; sc.collection.objects.link(o); return o

def may(pos, nhin, fov=40):
    cam = bpy.data.cameras.new('cam'); cam.sensor_fit = 'VERTICAL'; cam.angle_y = math.radians(fov); cam.clip_end = 600; cam.clip_start = 0.05
    co = bpy.data.objects.new('cam', cam); co.location = pos; sc.collection.objects.link(co); sc.camera = co
    co.rotation_euler = (Vector(nhin) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); return co

# ---------- tranh tường (ảnh do blender/tranh13.py vẽ) ----------
T = lambda ten: os.path.join(THE, ten + '.png')

# =====================  BỐI CẢNH  =====================
def gal(treo=True, rope=False, gia_ve=False):
    """Phòng tranh Salon Carré: tường đỏ rượu, gờ vàng, sàn gỗ, giếng trời. Mona Lisa ở giữa tường sau (y = 6)."""
    trong_nha('#ffd9a8', 1.0)
    do = mat('tuong_do', '#4e1620', 0.85, 0.1); go = mat('san_go', '#a8643a', 0.6, 0.18); vg = mat('go_vang', '#e0b35a', 0.4, 0.1, 0.05)
    hop(20, 16, 0.2, (0, 0, -0.1), go)
    for x in range(-10, 11): hop(0.03, 16, 0.01, (x * 1.0 + 0.5, 0, 0.005), mat('ke_go', '#7a4626'), col=KM)
    hop(20, 0.3, 9, (0, 6.15, 4.5), do); hop(0.3, 16, 9, (-8.15, 0, 4.5), do); hop(0.3, 16, 9, (8.15, 0, 4.5), do); hop(20, 0.3, 9, (0, -8.15, 4.5), do)   # tường trước (cảnh quay ngược)
    dm = anh('damask', T('damask'), 0.0)
    tam(16.2, 7.8, (0, 5.985, 4.7), dm, lap=(26, 13), ten='giay_sau', col=KM)                              # giấy dán tường hoa văn đỏ rượu
    tam(16.2, 7.8, (-7.985, 0, 4.7), dm, rz=-math.pi / 2, lap=(26, 13), ten='giay_trai', col=KM); tam(16.2, 7.8, (7.985, 0, 4.7), dm, rz=math.pi / 2, lap=(26, 13), ten='giay_phai', col=KM); tam(16.2, 7.8, (0, -7.985, 4.7), dm, rz=math.pi, lap=(26, 13), ten='giay_truoc', col=KM)
    for x in (-4.5, 0, 4.5): khung_tranh(2.6, 1.9, (x, -7.97, 3.2), T(['tranh_thuyen', 'tranh_doi', 'tranh_mae'][int(x / 4.5) + 1]), rz=math.pi)
    op = mat('op_go', '#3a1a12', 0.5, 0.12)
    hop(16.2, 0.2, 1.3, (0, 5.9, 0.65), op); hop(0.2, 16, 1.3, (-7.9, 0, 0.65), op); hop(0.2, 16, 1.3, (7.9, 0, 0.65), op)   # ốp gỗ chân tường
    for x in range(-7, 8, 2): hop(1.5, 0.06, 0.9, (x + 0.0, 5.79, 0.65), mat('o_op', '#56281a', 0.5))                     # ô pa-nô
    hop(16.2, 0.28, 0.12, (0, 5.86, 1.33), vg); hop(0.28, 16, 0.12, (-7.86, 0, 1.33), vg); hop(0.28, 16, 0.12, (7.86, 0, 1.33), vg)   # nẹp vàng
    for z in (6.6, 7.0): hop(20, 0.25, 0.14, (0, 5.92, z), vg)                                         # gờ vàng trên
    hop(20, 16, 0.3, (0, 0, 9.0), mat('tran', '#f4e6c8', 0.9))
    tam(10, 6, (0, 0, 8.84), mat('troi_kinh', '#fff4dc', 0.9, 0.0, 2.0), ten='kinh', col=KM).rotation_euler = (math.pi / 2, 0, 0)  # giếng trời
    den((0, 0, 8.4), (10, 8), 2600, rot=(0, 0, 0)); den((0, -5, 4.5), (6, 3), 500, rot=(math.radians(80), 0, 0))
    # tranh lớn quanh Mona Lisa (nhỏ)
    khung_tranh(3.4, 2.4, (-3.6, 5.97, 3.1), T('tranh_bien'))
    khung_tranh(3.4, 2.4, (3.6, 5.97, 3.1), T('tranh_doi'))
    khung_tranh(2.2, 1.6, (-6.5, 5.97, 4.4), T('tranh_lord'))
    khung_tranh(2.2, 1.6, (6.5, 5.97, 4.4), T('tranh_hoa'))
    khung_tranh(1.4, 1.1, (-6.6, 5.97, 2.2), T('tranh_doi')); khung_tranh(1.4, 1.1, (6.6, 5.97, 2.2), T('tranh_bien'))
    khung_tranh(1.8, 1.3, (-2.0, 5.97, 5.2), T('tranh_hoa')); khung_tranh(1.8, 1.3, (2.0, 5.97, 5.2), T('tranh_lord'))
    for k, y in enumerate((-4.5, 4.6)):
        khung_tranh(2.0, 1.5, (-7.97, y, 2.4), T(['tranh_doi', 'tranh_hoa'][k]), rz=-math.pi / 2); khung_tranh(2.0, 1.5, (7.97, y, 2.4), T(['tranh_lord', 'tranh_bien'][k]), rz=math.pi / 2)
    for x in (-5.2, -1.9, 1.9, 5.2): hop(0.5, 0.25, 0.08, (x, 5.86, 6.25), vg); hop(0.06, 0.3, 0.5, (x, 5.75, 6.05), mat('den_tranh', '#2a2a2e', 0.4))   # đèn soi tranh
    khung_tranh(4.6, 3.2, (-7.97, 1.0, 3.8), T('tranh_thuyen'), rz=-math.pi / 2)
    khung_tranh(4.6, 3.2, (7.97, 1.0, 3.8), T('tranh_mae'), rz=math.pi / 2)
    if treo: khung_tranh(0.95, 1.36, (0, 5.97, 2.75), T('tranh_lisa'), vien=0.12)
    else:
        for dx, dz in ((-0.4, 0.55), (0.4, 0.55), (-0.4, -0.55), (0.4, -0.55)): hop(0.05, 0.12, 0.05, (dx, 5.92, 2.75 + dz), mat('moc_sat', '#2a2a2e', 0.4))
        hop(1.1, 0.02, 1.5, (0, 5.955, 2.75), mat('vet_tuong', '#6a2432', 0.9, 0.05))     # vệt tường sáng màu hơn chỗ treo tranh
    if rope or True:
        for x in (-1.6, 1.6): hop(0.12, 0.12, 1.0, (x, 4.6, 0.5), vg)
        hop(3.2, 0.06, 0.06, (0, 4.6, 0.9), mat('day_nhung', '#c0353a', 0.6))
    if gia_ve:   # giá vẽ của hoạ sĩ, toan trắng
        g = mat('gia_ve', '#a5784a', 0.6)
        for dx, ry in ((-0.35, 0.12), (0.35, -0.12)): hop(0.07, 0.07, 2.4, (-1.0 + dx, 3.6, 1.15), g, rot=(math.radians(-8), ry, 0))
        hop(0.07, 0.07, 2.2, (-1.0, 3.95, 1.05), g, rot=(math.radians(18), 0, 0))
        hop(1.0, 0.05, 1.3, (-1.0, 3.52, 1.8), mat('toan', '#fbf8ef', 0.9)); hop(1.1, 0.12, 0.06, (-1.0, 3.5, 1.14), g)
    for x in (-4.5, 4.5): hop(2.6, 0.7, 0.45, (x, 0.5, 0.45), mat('ghe_nhung', '#2f5f6a', 0.8)); [hop(0.1, 0.6, 0.45, (x + s * 1.2, 0.5, 0.22), mat('chan_ghe', '#5a3a22')) for s in (-1, 1)]

def ngoai(dong=False, kiosk=False, ngay=True):
    """Mặt tiền Louvre (đá vàng, cửa sổ vòm, mái đá đen có cửa mái) + quảng trường lát đá. Cửa chính ở (100, 10)."""
    troi(38, -30 if ngay else 20)
    da = mat('da_vang', '#ecdcb6', 0.85, 0.12); mai = mat('mai_xam', '#46557a', 0.7, 0.12); kinh = mat('kinh', '#2c4f8a', 0.2, 0.05, 0.1)
    hop(200, 80, 0.2, (100, -10, -0.1), mat('quang_truong', '#d8c9a4', 0.9, 0.2))
    for x in range(10, 191, 3): hop(0.04, 80, 0.01, (x, -10, 0.004), mat('ke_da', '#b8a884'), col=KM)
    hop(90, 2, 9.4, (100, 11, 4.7), da)
    hop(90, 2.6, 0.45, (100, 10.1, 6.45), da); hop(90, 2.8, 0.6, (100, 10.0, 9.3), mat('go_mai', '#d9c49a', 0.8))
    for x in range(58, 143, 5):
        if abs(x - 100) < 4: continue
        hop(2.2, 0.3, 3.0, (x, 9.9, 3.2), kinh); hop(2.6, 0.4, 0.3, (x, 9.85, 4.85), da); hop(2.4, 0.35, 0.5, (x, 9.85, 1.55), da)
        hop(2.0, 0.3, 1.8, (x, 9.9, 7.8), kinh); hop(2.4, 0.35, 0.25, (x, 9.85, 8.85), da)
        hop(0.6, 0.5, 9.4, (x + 2.5, 9.8, 4.7), mat('cot_da', '#f4e8c8', 0.8))   # cột
    hop(90, 5, 2.6, (100, 12.6, 10.6), mai, rot=(math.radians(-25), 0, 0))           # mái dốc đá đen
    for x in range(62, 140, 8): hop(1.4, 1.2, 1.6, (x, 10.9, 10.6), da); hop(0.9, 0.2, 0.9, (x, 10.3, 10.6), kinh)
    for x in (70, 130): hop(10, 6, 12.5, (x, 12, 6.25), da); hop(10.4, 6.4, 3, (x, 12, 13.6), mai, rot=(math.radians(-8), 0, 0))   # hai khối góc cao hơn
    # cửa chính vòm + biển tên
    hop(5.0, 0.6, 5.6, (100, 9.8, 2.8), mat('vom_cua', '#f4e8c8', 0.8))
    cua = mat('cua_go', '#5a3420', 0.6, 0.15)
    if dong:
        for s in (-1, 1): hop(1.6, 0.2, 4.4, (100 + s * 0.82, 9.4, 2.2), cua)
        hop(0.08, 0.1, 1.6, (100, 9.25, 2.5), mat('xich', '#3a3a3e', 0.4))
        hop(1.6, 0.06, 0.9, (100, 9.2, 3.4), mat('bien_dong', '#fbf6e8', 0.7)); chu('FERMÉ', (100, 9.15, 3.4), 0, 0.42, '#c0353a')
    else:
        for s in (-1, 1): hop(0.25, 1.6, 4.4, (100 + s * 1.55, 8.6, 2.2), cua)   # hai cánh mở
        hop(3.0, 0.2, 4.4, (100, 9.6, 2.2), mat('trong_sanh', '#c98a4a', 0.9, 0.1, 0.6))   # sảnh trong ấm ánh đèn
    hop(8, 0.3, 0.9, (100, 9.35, 5.95), mat('bien_ten', '#2f4a7a', 0.6)); chu('MUSÉE DU LOUVRE', (100, 9.15, 5.95), 0, 0.55, '#f4d98a')
    for x in (88, 112): hop(1.4, 1.4, 1.1, (x, 7.4, 0.55), mat('chau_da', '#c9b88a', 0.8)); dat('shrub_02', x, 7.4, k=2.2, dz=1.1)
    for x in (96.5, 103.5): hop(0.3, 0.3, 3.2, (x, 8.2, 1.6), mat('cot_co', '#3a3a44', 0.4)); hop(1.4, 0.05, 2.0, (x + 0.75, 8.2, 2.3), mat('co_xanh', '#2f4a9a', 0.6)) if x < 100 else hop(1.4, 0.05, 2.0, (x - 0.75, 8.2, 2.3), mat('co_do', '#c0353a', 0.6))
    for x in (93, 107): dat('street_lamp_02', x, 6.5, rz=math.pi / 2, k=1.3)
    for x in (84, 116): dat('potted_plant_02', x, 8.6, k=2.0)
    if kiosk:   # cột báo xanh lá có áp phích báo in mặt Mona Lisa
        hop(1.4, 1.4, 3.2, (108, 3.5, 1.6), mat('kiosk', '#2f6a48', 0.6)); hop(1.8, 1.8, 0.3, (108, 3.5, 3.35), mat('kiosk_mai', '#245238', 0.6))
        for k, (dx, dy, rz) in enumerate(((0, -0.72, 0), (-0.72, 0, -math.pi / 2), (0.72, 0, math.pi / 2))):
            tam(1.2, 1.7, (108 + dx, 3.5 + dy, 1.75), anh('bao', T('bao')), rz=rz, col=KM)
        for dx in (-0.7, 0.0, 0.7): tam(0.62, 0.86, (104.8 + dx, 4.25, 1.4), anh('bao', T('bao')), col=KM)   # sạp báo bày bên cạnh
        hop(2.6, 0.9, 1.0, (104.8, 4.6, 0.5), mat('sap', '#7a4626', 0.7))

def gac():
    """Phòng gác mái nhỏ ở Paris: tường giấy hoa vàng, trần dốc, giường sắt, rương gỗ dưới gầm, cửa sổ nhìn mái nhà."""
    trong_nha('#ffe0b0', 0.9)
    giay = mat('giay_tuong', '#e2c27a', 0.9, 0.18); go = mat('san_gac', '#8a5634', 0.7, 0.18)
    hop(6, 6, 0.2, (200, 0, -0.1), go)
    hop(6, 0.2, 4.2, (200, 2.1, 2.1), giay); hop(0.2, 6, 4.2, (197.1, 0, 2.1), giay); hop(0.2, 6, 4.2, (202.9, 0, 2.1), giay)
    for x in range(197, 203): hop(0.05, 0.05, 4.0, (x + 0.5, 1.99, 2.0), mat('soc_giay', '#c9a45a'), col=KM)
    hop(6, 3.2, 0.2, (200, 1.0, 3.9), mat('tran_doc', '#d8c8a0', 0.9), rot=(math.radians(28), 0, 0))
    # cửa sổ: khung + mái nhà Paris (xám xanh) và ống khói, trời xanh
    hop(1.4, 0.25, 1.4, (201.4, 2.05, 2.4), mat('khung_cua_so', '#f4efe2', 0.6))
    tam(1.2, 1.2, (201.4, 1.9, 2.4), anh('pho_mai', T('pho_mai'), 0.8), col=KM)
    # giường sắt + chăn đỏ, gối
    sat = mat('giuong_sat', '#2f3440', 0.4)
    for dx in (-1.35, 1.35): hop(0.08, 1.5, 1.1, (199.2 + dx, 1.2, 0.55), sat)
    hop(2.7, 1.5, 0.15, (199.2, 1.2, 0.62), mat('dem', '#efe6d0', 0.9)); hop(2.4, 1.52, 0.12, (199.35, 1.2, 0.74), mat('chan_do', '#b83a3a', 0.9))
    hop(0.55, 1.0, 0.2, (198.15, 1.2, 0.82), mat('goi', '#fbf6e8', 0.9))
    for dx in (-1.3, 1.3):
        for dy in (0.5, 1.9): hop(0.06, 0.06, 0.6, (199.2 + dx, dy, 0.3), sat)
    # rương gỗ kéo ra một nửa dưới gầm, nắp mở, bên trong là tranh
    gr = mat('ruong', '#7a4a26', 0.7, 0.2); dai = mat('dai_sat', '#3a3a3e', 0.4)
    hop(1.3, 0.8, 0.45, (199.4, 0.1, 0.23), gr)
    for dx in (-0.45, 0.45): hop(0.06, 0.82, 0.47, (199.4 + dx, 0.1, 0.23), dai)
    hop(1.3, 0.06, 0.8, (199.4, 0.52, 0.75), gr, rot=(math.radians(-15), 0, 0))     # nắp dựng lên
    tam(0.42, 0.6, (199.4, 0.0, 0.47), anh('tranh_lisa', T('tranh_lisa'), 0.35), col=KM).rotation_euler = (math.radians(-62), 0, 0)
    hop(1.1, 0.7, 0.03, (199.4, 0.1, 0.46), mat('vai', '#d9cdb0', 0.9))
    # ghế, bàn nhỏ, đèn dầu
    hop(0.9, 0.7, 0.08, (201.6, 0.6, 0.9), mat('ban', '#8a5634', 0.6)); [hop(0.07, 0.07, 0.9, (201.6 + a, 0.6 + b, 0.45), mat('ban', '#8a5634')) for a in (-0.38, 0.38) for b in (-0.28, 0.28)]
    hop(0.16, 0.16, 0.35, (201.4, 0.6, 1.12), mat('den_dau', '#ffd36a', 0.3, 0.0, 3.0))
    den((200, 0.0, 3.3), (3, 2), 700); den((199.4, -1.2, 1.6), (1.2, 0.8), 160, rot=(math.radians(70), 0, 0))
    for x, y in ((197.9, -0.4), (198.3, 0.6)): dat('cardboard_box_01', x, y, rz=x, k=1.0)
    for k in range(5): hop(0.32, 0.24, 0.07, (201.75, -0.6, 0.05 + 0.07 * k), mat('sach' + str(k % 3), ['#2f6a9a', '#c0603a', '#2f8a72'][k % 3], 0.6))   # chồng sách
    hop(0.12, 0.12, 0.34, (201.4, -0.5, 0.17), mat('chai', '#3f7a4a', 0.2, 0.05, 0.1)); hop(0.5, 0.25, 0.18, (198.6, -0.6, 0.09), mat('giay_ong', '#3a2418', 0.6))
    hop(1.0, 0.05, 1.3, (202.6, 0.4, 2.2), mat('ao_treo', '#6a7a9a', 0.8), rot=(0, 0, math.pi / 2)); hop(0.8, 0.6, 0.06, (200.0, -0.6, 0.01), mat('tham_gac', '#8a3a3a', 0.9)); den((201.4, 1.6, 2.4), (1.0, 1.0), 120, mau=(0.8, 0.9, 1.0), rot=(math.radians(-90), 0, 0))

def hanh():
    """Hành lang nhà trọ: tường xanh rêu, cửa gỗ số 5 (y = 1.6), sàn gạch hoa."""
    trong_nha('#ffe6c0', 0.9)
    tuong = mat('tuong_hanh', '#5f8a7a', 0.85, 0.15)
    hop(16, 6, 0.2, (300, 0, -0.1), mat('san_hanh', '#c9b28a', 0.8, 0.2))
    for x in range(292, 309): hop(0.03, 6, 0.01, (x + 0.5, 0, 0.004), mat('ke_gach', '#8a7a5a'), col=KM)
    hop(16, 0.2, 4.2, (300, 1.7, 2.1), tuong); hop(16, 0.2, 4.2, (300, -2.4, 2.1), tuong)
    hop(16, 0.25, 0.5, (300, 1.58, 0.25), mat('chan_hanh', '#3f5a48'))
    hop(16, 4.2, 0.2, (300, -0.3, 4.2), mat('tran_hanh', '#efe4c8', 0.9))
    hop(1.6, 0.25, 3.3, (300, 1.62, 1.65), mat('khung_cua', '#4a2a18', 0.6))
    hop(1.3, 0.12, 3.05, (300.4, 1.25, 1.55), mat('cua_go', '#7a4a2a', 0.6, 0.15), rot=(0, 0, math.radians(-38)))   # cửa hé
    hop(1.2, 0.05, 3.0, (300, 1.55, 1.52), mat('trong_cua', '#2a1a10', 0.9))
    hop(0.3, 0.05, 0.3, (300, 1.48, 2.85), mat('so_cua', '#e0b35a', 0.4)); chu('5', (300, 1.44, 2.85), 0, 0.22, '#3a2418')
    for x in (296, 304): hop(0.5, 0.2, 0.7, (x, 1.55, 2.8), mat('den_tuong', '#ffd890', 0.4, 0.0, 2.0))
    hop(14, 1.4, 0.02, (300, 0, 0.01), mat('tham_do', '#9a2a30', 0.9))   # thảm đỏ dọc hành lang
    for x, so in ((293, '3'), (307, '6')): hop(1.6, 0.2, 3.3, (x, 1.62, 1.65), mat('cua_khac', '#6a3a22', 0.6)); chu(so, (x, 1.48, 2.85), 0, 0.22, '#e0b35a')
    for x in (296.5, 303.5): khung_tranh(0.9, 0.7, (x, 1.58, 2.2), T('tranh_doi' if x < 300 else 'tranh_hoa'), day=0.06, vien=0.08)
    hop(0.4, 0.4, 0.7, (301.6, 1.3, 0.35), mat('ong_du', '#3a5a6a', 0.5)); [hop(0.05, 0.05, 0.9, (301.55 + 0.1 * k, 1.3, 0.85), mat('du', '#2a2a3a', 0.4)) for k in range(2)]
    hop(0.08, 0.08, 1.9, (298.2, 1.4, 0.95), mat('mac_ao', '#5a3420', 0.5)); hop(0.7, 0.3, 0.9, (298.2, 1.38, 1.5), mat('ao_khoac', '#2f4a3a', 0.8))
    dat('potted_plant_02', 294.6, 1.2, k=1.3)
    den((300, 0, 3.9), (6, 2), 650); den((296, 1.2, 2.8), (0.5, 0.5), 60); den((304, 1.2, 2.8), (0.5, 0.5), 60)

def cs():
    """Phòng thẩm vấn của cảnh sát: tường kem, bàn gỗ, đèn bàn xanh, tủ hồ sơ, áp phích tìm tranh."""
    trong_nha('#ffe6c0', 0.9)
    hop(12, 8, 0.2, (400, 0, -0.1), mat('san_cs', '#8a5a3a', 0.7, 0.18))
    hop(12, 0.2, 4.6, (400, 3.1, 2.3), mat('tuong_cs', '#e8d9b0', 0.9, 0.12)); hop(12, 0.25, 1.2, (400, 3.0, 0.6), mat('op_go', '#6a4428', 0.7))
    hop(2.6, 1.1, 0.12, (400, 0.9, 1.05), mat('ban_cs', '#6a4428', 0.6)); [hop(0.1, 0.1, 1.0, (400 + a, 0.9 + b, 0.5), mat('ban_cs', '#6a4428')) for a in (-1.2, 1.2) for b in (-0.45, 0.45)]
    hop(0.1, 0.1, 0.5, (400.1, 1.25, 1.35), mat('den_ban', '#2f6a48', 0.4)); hop(0.5, 0.35, 0.18, (400.1, 1.25, 1.62), mat('chao_den', '#2f8a5a', 0.4, 0.0, 0.6))
    for dx in (-0.6, -0.2, 0.3): hop(0.5, 0.36, 0.04, (400 + dx, 0.85, 1.13), mat('giay', '#fbf6e8', 0.9))
    for x in (395.2, 396.2): hop(0.9, 0.7, 2.6, (x, 2.6, 1.3), mat('tu_hs', '#8a8f98', 0.5)); [hop(0.7, 0.05, 0.05, (x, 2.24, z), mat('tay_cam', '#3a3a3e')) for z in (0.6, 1.3, 2.0)]
    tam(1.3, 1.8, (402.6, 2.98, 2.6), anh('ap_phich', T('ap_phich'), 0.4), col=KM)
    den((400, 0, 4.2), (5, 3), 520); den((400.1, 1.25, 1.5), (0.4, 0.3), 40, mau=(1.0, 0.85, 0.6), rot=(math.pi, 0, 0))

def flo():
    """Tiệm tranh Florence: kệ gỗ đầy bình gốm, quầy, cửa sổ nhìn ra mái vòm đỏ cam và trời xanh."""
    troi(40, 30, 0.6)
    hop(12, 8, 0.2, (500, 0, -0.1), mat('san_flo', '#c26a3a', 0.8, 0.2))
    hop(12, 0.2, 4.6, (500, 3.1, 2.3), mat('tuong_flo', '#f0d8a8', 0.9, 0.12)); hop(0.2, 8, 4.6, (493.9, 0, 2.3), mat('tuong_flo', '#f0d8a8'))
    hop(2.6, 0.3, 2.4, (501.8, 3.0, 2.5), mat('khung_cs_flo', '#5a3420', 0.6))
    tam(2.3, 2.1, (501.8, 2.84, 2.5), anh('flo_vom', T('flo_vom'), 0.9), col=KM)   # cửa sổ sau lưng nhà buôn: mái vòm Florence
    for x, t in ((497.0, 'tranh_bien'), (504.6, 'tranh_lord')): khung_tranh(1.5, 1.1, (x, 2.98, 3.4), T(t))
    khung_tranh(1.4, 1.0, (494.03, 0.5, 2.6), T('tranh_hoa'), rz=-math.pi / 2)
    for z in (1.0, 1.9, 2.8):
        hop(3.2, 0.6, 0.08, (497.6, 2.75, z), mat('ke_flo', '#7a4a26', 0.6))
        for k in range(4):
            x = 496.4 + k * 0.7 + R.uniform(-0.1, 0.1); c = R.choice(['#2f6a9a', '#c0603a', '#e8c45a', '#2f8a72', '#f4efe2'])
            hop(0.3, 0.3, 0.42 + R.uniform(-0.1, 0.15), (x, 2.75, z + 0.25), mat('binh_' + c, c, 0.3, 0.05))
    hop(3.2, 0.8, 0.95, (500.3, 1.0, 0.475), mat('quay', '#6a3a22', 0.6, 0.15)); hop(3.4, 0.95, 0.1, (500.3, 1.0, 0.98), mat('mat_quay', '#4a2814', 0.5))
    hop(1.0, 0.5, 0.3, (499.4, 1.0, 1.18), mat('va_li', '#6a4428', 0.6)); hop(0.3, 0.06, 0.06, (499.4, 0.74, 1.38), mat('quai', '#3a2418'))   # va li đựng tranh
    for x in (500.6, 501.0): hop(0.22, 0.22, 0.34, (x, 1.1, 1.2), mat('binh_quay', '#2f6a9a', 0.3, 0.05))
    den((500, 0, 4.4), (5, 3), 500)
