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

def hop(sx, sy, sz, loc, m, rot=(0, 0, 0), ten='hop', col=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = (sx, sy, sz); o.name = ten
    bpy.ops.object.transform_apply(scale=True); o.data.materials.append(m)
    if col: [c.objects.unlink(o) for c in o.users_collection]; col.objects.link(o)
    return o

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
def nha(x, w, h, s, i):
    y0 = s * 6.1; dy = s  # mặt tiền hướng ra đường (về y = 0)
    tm = mat(f't{i % 8}', TUONG[i % 8], 0.85, 0.1)
    hop(w, 5, h, (x, y0 + s * 2.5, h / 2), tm, ten='nha')
    hop(w + 0.3, 0.5, 0.35, (x, y0 - s * 0.05, h + 0.15), mat('go_mai', '#f4efe2'))           # gờ mái
    hop(w, 0.4, 0.5, (x, y0 + s * 0.2, h + 0.45), tm)                                          # tường chắn mái
    tang = int((h - 1) // 3)
    for t in range(tang):
        z = 1.6 + t * 3.0 if t > 0 else 1.6
        n = max(1, int(w // 1.9))
        for k in range(n):
            xx = x - w / 2 + (k + 0.5) * w / n
            if t == 0 and k == n // 2:   # cửa ra vào
                hop(1.1, 0.12, 2.2, (xx, y0 - s * 0.02, 1.1), mat('cua', ['#3a5a48', '#6a3a2a', '#2f3a55'][i % 3]), col=KM)
                hop(1.4, 0.5, 0.15, (xx, y0 - s * 0.25, 0.25), mat('bac', '#bfb6a6'))
                continue
            zz = z if t > 0 else 1.7
            hop(1.0, 0.1, 1.4, (xx, y0 - s * 0.01, zz + 0.3), mat('kinh', '#3a5a78', 0.15, 0.05), col=KM)
            hop(1.2, 0.16, 0.12, (xx, y0 - s * 0.05, zz + 1.06), mat('khung', '#fbf6ea'), col=KM)
            hop(1.24, 0.3, 0.1, (xx, y0 - s * 0.12, zz - 0.44), mat('khung', '#fbf6ea'), col=KM)
            hop(0.08, 0.14, 1.4, (xx, y0 - s * 0.04, zz + 0.3), mat('khung', '#fbf6ea'), col=KM)
    # mái hiên vải sọc ở tầng trệt
    hm = mat(f'h{i % 5}', HIEN[i % 5], 0.9, 0.08)
    a = hop(w * 0.9, 1.4, 0.08, (x, y0 - s * 0.65, 2.9), hm, rot=(s * -0.32, 0, 0))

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
def dat(ten, x, y, rz=0, k=1.0, muc=True, mau=None):
    for o in mo(ten):
        n = o.copy(); n.location = Vector((x, y, 0)) + o.matrix_world.translation * k; n.rotation_euler = Euler((o.rotation_euler.x, o.rotation_euler.y, o.rotation_euler.z + rz)); n.scale = o.scale * k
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
    hop(0.07, 0.07, 2.3, (x, y, 1.15), mat('cot', '#8a8f98', 0.4))
    hop(0.9, 0.05, 0.6, (x, y, 2.3), mat('bien', '#f4f1e8', 0.6, 0.04), rot=(0, 0, rz))
    s_ = 1 if y > 0 else -1
    bpy.ops.object.text_add(location=(x - 0.38 * s_, y - 0.03 * s_, 2.38), rotation=(math.pi / 2, 0, rz)); t = bpy.context.object; t.data.body = 'NO\nLITTERING'
    t.data.size = 0.16; t.data.align_x = 'LEFT'; t.data.space_line = 0.95; t.data.extrude = 0.004; t.data.materials.append(mat('chu_do', '#c0353a', 0.5, 0.0)); [c.objects.unlink(t) for c in t.users_collection]; KM.objects.link(t)
for x in range(-12, 22, 3): bien(x + R.uniform(-0.6, 0.6), -5.9 + R.uniform(0, 0.4))
for x in range(-40, 41, 12): dat('security_camera_01', x, -3.95, rz=math.pi / 2, k=1.0)
RAC = [('trashbag', 1.0), ('trashbag', 1.0), ('trashbag', 1.0), ('cardboard_box_01', 1.0), ('plastic_bottle_gallon', 1.0), ('can_rusted', 1.0)]
def rac(x0, x1, n, y0=-5.9, y1=-3.8):
    for _ in range(n): t, k = R.choice(RAC); dat(t, R.uniform(x0, x1), R.uniform(y0, y1), rz=R.uniform(0, 6.3), k=k * R.uniform(0.85, 1.15), muc=False)

# ---------- nhân vật: ảnh cắt trên tấm phẳng, luôn quay về máy quay ----------
THE = os.path.join(GOC, 'work', 'the11')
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

# ---------- ánh sáng: bầu trời vật lý + mặt trời ----------
def troi(cao_mt, huong, manh=1.0, nong=0.0):
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; N = w.node_tree.nodes; L = w.node_tree.links
    sk = N.new('ShaderNodeTexSky'); sk.sky_type = 'NISHITA'; sk.sun_elevation = math.radians(cao_mt); sk.sun_rotation = math.radians(huong); sk.sun_disc = False; sk.air_density = 1.2; sk.dust_density = 1.5 + nong * 4
    L.new(sk.outputs[0], N['Background'].inputs[0]); N['Background'].inputs[1].default_value = 0.75 * manh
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
        bien(-1.9, 5.7); nguoi('sweep_keo', -0.6, 4.6)
    elif id == 'signs':   # đối thủ: rừng biển cấm + camera
        troi(48, 30); may((9.6, -0.4, 1.7), (5.4, -5.2, 2.0), 50)
        nguoi('capt_chi', 6.2, -4.5)
    elif id == 'sweep':   # 6 giờ sáng quét phố, hoa, thùng vàng
        troi(9, -70, 1.0, 0.8); may((-1.6, 1.4, 0.9), (-5.4, 5.0, 1.3), 50)
        nguoi('sweep_choi', -5.8, 4.7)
    elif id == 'dirty':   # bên kia đường: túi rác dưới biển cấm, rác rủ thêm rác
        troi(6, 120, 0.9, 1.0); may((2.2, -1.0, 1.3), (6.2, -5.4, 1.1), 48)
        rac(3.0, 10.5, 42)
    elif id == 'wide':    # nhìn dọc phố: một bên sạch, một bên ngập rác
        troi(35, -20); may((-15, 0.6, 5.2), (6, -0.4, 0.8), 42)
        rac(-12, 22, 140); nguoi('sweep_nhin', -8, 4.4, cao=2.6); nguoi('capt_chi', -7, -4.2, cao=2.6)
    elif id == 'end':     # ngày 30: đối thủ ngập tới thắt lưng, cầm biển thứ 41
        troi(28, 40, 1.0, 0.2); may((9.0, -0.9, 1.6), (7.0, -4.9, 1.3), 44)
        rac(4.5, 10, 46, -5.0, -3.9); rac(4.5, 10, 24, -6.0, -5.6); nguoi('capt_bien', 7.2, -5.35); nguoi('mayor_soc', 5.5, -3.4); nguoi('mia', 4.5, -2.9, cao=1.6)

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

os.makedirs(OUT, exist_ok=True)
canh(CANH); render(CANH, os.path.abspath(os.path.join(OUT, CANH + '.png')))
