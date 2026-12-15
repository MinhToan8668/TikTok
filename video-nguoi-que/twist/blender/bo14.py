# Phim 14 "Kentucky for Christmas" — bối cảnh 3D kiểu Ricks: thế giới tô vẽ tay (màu bão hoà, vệt cọ), viền mực mảnh,
# trời vẽ xanh đậm, mỗi nhịp truyện một tông sáng. Dùng bằng exec() trong blender/phim14r.py. Trục: z lên, máy quay nhìn về +y.
import bpy, os, math, random
from mathutils import Vector
GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; R = random.Random(14)
KM = bpy.data.collections.new('khong_muc'); sc.collection.children.link(KM)   # vật không cần viền mực đậm (chữ, hạt tuyết)

def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple([(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c] + [1.0])

# ---------- vật liệu vẽ tay ----------
MATS = {}
def mat(mau, nham=0.75, vet=0.14, sang=0.0, kim=0.0, bong=False):
    k = (mau, nham, vet, sang, kim, bong)
    if k in MATS: return MATS[k]
    m = bpy.data.materials.new('m' + mau); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; bs = N['Principled BSDF']
    bs.inputs['Roughness'].default_value = nham; bs.inputs['Metallic'].default_value = kim; bs.inputs['Specular IOR Level'].default_value = 0.35
    if bong: bs.inputs['Coat Weight'].default_value = 0.6; bs.inputs['Coat Roughness'].default_value = 0.1
    tc = N.new('ShaderNodeTexCoord'); ns = N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 3.5; ns.inputs['Detail'].default_value = 4; ns.inputs['Distortion'].default_value = 0.6
    L.new(tc.outputs['Object'], ns.inputs['Vector'])
    ramp = N.new('ShaderNodeValToRGB'); e = ramp.color_ramp.elements; c = Vector(srgb(mau)[:3])
    e[0].color = tuple(c * (1 - vet)) + (1,); e[1].color = tuple(c * (1 + vet * 0.7)) + (1,)
    L.new(ns.outputs['Fac'], ramp.inputs[0]); L.new(ramp.outputs[0], bs.inputs['Base Color'])
    if sang: bs.inputs['Emission Color'].default_value = srgb(mau); bs.inputs['Emission Strength'].default_value = sang
    MATS[k] = m; return m

def mat_anh(duong, sang=1.0, ky=True):
    """Ảnh phát sáng (màn TV, áp phích, cửa sổ đầy người làm việc)."""
    m = bpy.data.materials.new('anh'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links
    for n in list(N): N.remove(n)
    tx = N.new('ShaderNodeTexImage'); tx.image = bpy.data.images.load(duong, check_existing=True)
    if not ky: tx.interpolation = 'Closest'
    em = N.new('ShaderNodeEmission'); em.inputs['Strength'].default_value = sang; L.new(tx.outputs['Color'], em.inputs['Color'])
    o = N.new('ShaderNodeOutputMaterial'); L.new(em.outputs[0], o.inputs[0]); return m

CUBE_V = [(-.5, -.5, -.5), (.5, -.5, -.5), (.5, .5, -.5), (-.5, .5, -.5), (-.5, -.5, .5), (.5, -.5, .5), (.5, .5, .5), (-.5, .5, .5)]
CUBE_F = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
def hop(c, kt, m, rot=(0, 0, 0), col=None, vat=0.0):
    me = bpy.data.meshes.new('hop'); me.from_pydata([(x * kt[0], y * kt[1], z * kt[2]) for x, y, z in CUBE_V], [], CUBE_F); me.materials.append(m)
    o = bpy.data.objects.new('hop', me); o.location = c; o.rotation_euler = rot; (col or sc.collection).objects.link(o)
    if vat: b = o.modifiers.new('bv', 'BEVEL'); b.width = vat; b.segments = 3
    return o
def tru(p1, p2, r, m, r2=None, v=20):
    p1, p2 = Vector(p1), Vector(p2); d = p2 - p1
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d.length, location=(p1 + p2) / 2, vertices=v)
    else: bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=d.length, location=(p1 + p2) / 2, vertices=v)
    o = bpy.context.object; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Z', 'Y'); o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def cau(c, s, m, seg=16):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=c, segments=seg, ring_count=seg // 2); o = bpy.context.object; o.scale = s if isinstance(s, (tuple, list)) else (s, s, s)
    o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def chu(txt, c, kt, m, rz=0.0, day=0.01, nghieng=0.0):
    """Chữ dựng đứng, mặt chữ nhìn về -y (về máy quay) khi rz = 0."""
    bpy.ops.object.text_add(location=c, rotation=(math.pi / 2 - nghieng, 0, rz)); o = bpy.context.object; o.data.body = txt; o.data.size = kt
    o.data.align_x = 'CENTER'; o.data.align_y = 'CENTER'; o.data.extrude = day; o.data.materials.append(m)
    for cc in o.users_collection: cc.objects.unlink(o)
    KM.objects.link(o); return o
def tam(c, kt, m, rot=(math.pi / 2, 0, 0)):
    bpy.ops.mesh.primitive_plane_add(size=1, location=c, rotation=rot); o = bpy.context.object; o.scale = (kt[0], kt[1], 1); o.data.materials.append(m); return o
def den(kieu, c, nhin=None, mau='#ffffff', w=100, kt=0.5, an=True):
    bpy.ops.object.light_add(type=kieu, location=c); l = bpy.context.object; l.data.color = srgb(mau)[:3]; l.data.energy = w
    if kieu == 'AREA': l.data.size = kt
    elif kieu in ('POINT', 'SPOT'): l.data.shadow_soft_size = kt
    elif kieu == 'SUN': l.data.angle = kt
    if nhin: d = Vector(nhin) - Vector(c); l.rotation_mode = 'QUATERNION'; l.rotation_quaternion = d.to_track_quat('-Z', 'Y')
    if an:
        try: l.visible_camera = False; l.visible_glossy = False; l.visible_transmission = False
        except Exception: pass
    return l
def nhap_nhay(l, f0, f1, w0, w1, chu_ky=7, seed=0):   # đèn chập chờn / dây đèn lấp lánh: keyframe năng lượng
    r = random.Random(seed); f = f0
    while f <= f1:
        l.data.energy = r.uniform(w0, w1); l.data.keyframe_insert('energy', frame=f); f += r.randint(max(1, chu_ky // 2), chu_ky)

def troi(kieu='ngay', manh=1.0):
    """Trời vẽ: tia camera nhìn thấy dải màu (trên đậm, chân trời sáng); ánh sáng môi trường đều theo màu trung bình."""
    w = bpy.data.worlds.new('troi'); sc.world = w; w.use_nodes = True; N = w.node_tree.nodes; L = w.node_tree.links
    for n in list(N): N.remove(n)
    tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sp.inputs[0])
    cr = N.new('ShaderNodeValToRGB'); L.new(sp.outputs['Z'], cr.inputs[0]); e = cr.color_ramp.elements
    BANG = {'ngay': ('#bfe6ff', '#2f7fe8', '#0b3ea8', '#7ab4ee'), 'dem': ('#3a2f6a', '#16226a', '#050b2e', '#1a2250'),
            'hoang_hon': ('#ffb07a', '#c86aa0', '#2a2a7a', '#b07090'), 'xam': ('#7a8494', '#4a5468', '#2a3040', '#4a5262')}
    a, b, c_, amb = BANG[kieu]
    e[0].position = 0.5; e[0].color = srgb(a); e[1].position = 0.85; e[1].color = srgb(c_); x = e.new(0.62); x.color = srgb(b)
    bg1 = N.new('ShaderNodeBackground'); L.new(cr.outputs[0], bg1.inputs['Color']); bg1.inputs['Strength'].default_value = 1.0
    bg2 = N.new('ShaderNodeBackground'); bg2.inputs['Color'].default_value = srgb(amb); bg2.inputs['Strength'].default_value = 0.6 * manh
    lp = N.new('ShaderNodeLightPath'); mx = N.new('ShaderNodeMixShader'); L.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); L.new(bg2.outputs[0], mx.inputs[1]); L.new(bg1.outputs[0], mx.inputs[2])
    o = N.new('ShaderNodeOutputWorld'); L.new(mx.outputs[0], o.inputs[0])

def tuyet_roi(vung, n, f0, f1, toc=0.6, cao=7.0, seed=3):
    """Tuyết rơi: hạt tròn nhỏ dưới một gốc chung, gốc trượt xuống theo thời gian (đủ cao để không hết hạt)."""
    x0, x1, y0, y1 = vung; m = bpy.data.materials.new('tuyet'); m.use_nodes = True; N_ = m.node_tree.nodes; L_ = m.node_tree.links
    for n_ in list(N_): N_.remove(n_)
    e_ = N_.new('ShaderNodeEmission'); e_.inputs['Strength'].default_value = 2.5; t_ = N_.new('ShaderNodeBsdfTransparent'); mx_ = N_.new('ShaderNodeMixShader'); mx_.inputs[0].default_value = 0.45
    L_.new(t_.outputs[0], mx_.inputs[1]); L_.new(e_.outputs[0], mx_.inputs[2]); o_ = N_.new('ShaderNodeOutputMaterial'); L_.new(mx_.outputs[0], o_.inputs[0])
    bpy.ops.object.empty_add(location=(0, 0, 0)); goc = bpy.context.object; r = random.Random(seed)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=8, ring_count=5, location=(0, 0, -50)); mau_ = bpy.context.object; mau_.data.materials.append(m)
    dai = toc * (f1 - f0) / 30
    for i in range(n):
        b = mau_.copy(); KM.objects.link(b); s = r.uniform(0.012, 0.026); b.scale = (s, s, s); b.parent = goc
        b.location = (r.uniform(x0, x1), r.uniform(y0, y1), r.uniform(0.0, cao + dai))
        try: b.visible_shadow = False
        except Exception: pass
    goc.location.z = 0; goc.keyframe_insert('location', frame=f0); goc.location.z = -dai; goc.keyframe_insert('location', frame=f1)
    for fc in (goc.animation_data.action.fcurves if hasattr(goc.animation_data.action, 'fcurves') else []):
        for k in fc.keyframe_points: k.interpolation = 'LINEAR'
    return goc

def khoi(c, f0, f1, n=6, mau='#ffffff', cao=1.2, seed=1, co=0.12):
    """Hơi nước / khói thở: cầu mờ bay lên, to dần, lặp lại."""
    r = random.Random(seed); m = bpy.data.materials.new('hoi'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links
    for x in list(N): N.remove(x)
    tr = N.new('ShaderNodeBsdfTransparent'); em = N.new('ShaderNodeEmission'); em.inputs['Color'].default_value = srgb(mau); em.inputs['Strength'].default_value = 0.8
    mx = N.new('ShaderNodeMixShader'); mx.inputs[0].default_value = 0.35; L.new(tr.outputs[0], mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2])
    o_ = N.new('ShaderNodeOutputMaterial'); L.new(mx.outputs[0], o_.inputs[0])
    for i in range(n):
        o = cau(c, co, m, 12); KM.objects.link(o); [cc.objects.unlink(o) for cc in o.users_collection if cc != KM]
        try: o.visible_shadow = False
        except Exception: pass
        chu_ky = r.randint(40, 70); f = f0 - r.randint(0, chu_ky)
        while f < f1:
            o.location = (c[0] + r.uniform(-0.05, 0.05), c[1], c[2]); o.scale = (co * 0.4,) * 3; o.keyframe_insert('location', frame=f); o.keyframe_insert('scale', frame=f)
            o.location = (c[0] + r.uniform(-0.25, 0.25), c[1] + r.uniform(-0.1, 0.1), c[2] + cao); o.scale = (co * 2.2,) * 3; o.keyframe_insert('location', frame=f + chu_ky - 1); o.keyframe_insert('scale', frame=f + chu_ky - 1)
            f += chu_ky

# ---------- đạo cụ ----------
TRANG, DO = '#f6f1e6', '#d8282f'
def xo_ga(x, y, z, k=1.0):
    """Xô gà sọc đỏ trắng (chung, không logo), gà giòn ló lên."""
    for i in range(12):
        a = i / 12 * 2 * math.pi
        hop((x + math.cos(a) * 0.12 * k, y + math.sin(a) * 0.12 * k, z + 0.13 * k), (0.066 * k, 0.012 * k, 0.26 * k), mat(DO if i % 2 else TRANG, 0.4), rot=(0.12 * math.sin(a) * 0, 0, a + math.pi / 2))
    tru((x, y, z), (x, y, z + 0.26 * k), 0.118 * k, mat(TRANG, 0.4), r2=0.13 * k)
    for dx, dy, s in [(-0.05, 0.02, 0.07), (0.05, -0.02, 0.065), (0.0, 0.05, 0.075), (0.02, -0.05, 0.06)]:
        cau((x + dx * k, y + dy * k, z + 0.29 * k), (s * k, s * 0.85 * k, s * 1.1 * k), mat('#e0902a', 0.45, 0.35), 12)
def xe_hoi(x, y, mau, rz=0.0, f_di=None):
    """Xe con kiểu 1970 bo tròn, có thể chạy ngang (f_di = [(khung, x)])."""
    bpy.ops.object.empty_add(location=(x, y, 0)); g = bpy.context.object; g.rotation_euler = (0, 0, rz)
    ps = [hop((0, 0, 0.45), (1.9, 0.85, 0.45), mat(mau, 0.3, 0.1, bong=True), vat=0.12), hop((0.0, 0, 0.88), (1.0, 0.78, 0.42), mat(mau, 0.3, 0.1, bong=True), vat=0.15),
          hop((0.0, -0.395, 0.88), (0.85, 0.02, 0.3), mat('#9fd0f0', 0.1, 0.05, bong=True)), hop((0.98, 0, 0.42), (0.06, 0.8, 0.14), mat('#d8d8d8', 0.2, 0.0, kim=1.0))]
    for sx in (-0.62, 0.62):
        for sy in (-0.43, 0.43):
            o = tru((sx, sy - 0.07, 0.25), (sx, sy + 0.07, 0.25), 0.24, mat('#1e1e24', 0.8)); ps.append(o)
    ps.append(cau((0.98, -0.3, 0.48), 0.07, mat('#fff4c0', 0.3, sang=3))); ps.append(cau((0.98, 0.3, 0.48), 0.07, mat('#fff4c0', 0.3, sang=3)))
    for p in ps: p.parent = g
    for f, xx in (f_di or []): g.location.x = xx; g.keyframe_insert('location', frame=f)
    return g
def xe_dap(x, y, rz=0.0):
    m = mat('#2a5aa8', 0.4); k = mat('#222228', 0.6)
    bpy.ops.object.empty_add(location=(x, y, 0)); g = bpy.context.object; g.rotation_euler = (0, 0, rz)
    for sx in (-0.5, 0.5):
        bpy.ops.mesh.primitive_torus_add(location=(sx, 0, 0.33), major_radius=0.32, minor_radius=0.025, rotation=(math.pi / 2, 0, 0)); bpy.context.object.data.materials.append(k); bpy.context.object.parent = g
    for a, b in [((-0.5, 0, 0.33), (0, 0, 0.75)), ((0, 0, 0.75), (0.5, 0, 0.33)), ((0, 0, 0.75), (-0.1, 0, 0.35)), ((-0.1, 0, 0.35), (-0.5, 0, 0.33)), ((0.5, 0, 0.33), (0.45, 0, 0.95))]:
        tru(a, b, 0.02, m).parent = g
    return g
def den_long(x, y, z, mau='#e8382a'):   # đèn lồng giấy
    cau((x, y, z), (0.18, 0.18, 0.26), mat(mau, 0.6, 0.1, sang=2.5), 16); tru((x, y, z - 0.29), (x, y, z - 0.25), 0.1, mat('#1a1a1a', 0.5)); tru((x, y, z + 0.25), (x, y, z + 0.29), 0.1, mat('#1a1a1a', 0.5))
    den('POINT', (x, y - 0.3, z), mau='#ff9a6a', w=30, kt=0.15)
def may_ban_hang(x, y, mau='#d83a3a'):
    hop((x, y, 0.9), (0.75, 0.6, 1.8), mat(mau, 0.4, 0.1, bong=True), vat=0.03); hop((x - 0.1, y - 0.31, 1.15), (0.5, 0.02, 0.9), mat('#cfe8ff', 0.2, 0.1, sang=1.5))
    for i in range(3):
        for j in range(3): cau((x - 0.25 + i * 0.15, y - 0.33, 1.4 - j * 0.25), 0.04, mat(['#e8a33a', '#3f9a5a', '#c0353a'][(i + j) % 3], 0.4, 0, sang=1))
def day_den(x0, x1, y, z, n, f0, f1, vong=0.25, seed=1):
    """Dây đèn Noel võng xuống, bóng lấp lánh (keyframe độ sáng vật liệu)."""
    cols = ['#ff3a2a', '#ffd23a', '#3a8aff', '#3ae07a']; r = random.Random(seed); pts = []
    for i in range(n + 1):
        t = i / n; pts.append((x0 + (x1 - x0) * t, y, z - vong * math.sin(math.pi * t)))
    for a, b in zip(pts, pts[1:]): tru(a, b, 0.006, mat('#1a3a1a', 0.6))
    for i, p in enumerate(pts[1:-1]):
        m = bpy.data.materials.new('bong'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links
        for x in list(N): N.remove(x)
        e = N.new('ShaderNodeEmission'); e.inputs['Color'].default_value = srgb(cols[i % 4]); o_ = N.new('ShaderNodeOutputMaterial'); L.new(e.outputs[0], o_.inputs[0])
        f = f0
        while f <= f1: e.inputs['Strength'].default_value = r.choice([2, 6, 10]); e.inputs['Strength'].keyframe_insert('default_value', frame=f); f += r.randint(6, 14)
        cau((p[0], p[1], p[2] - 0.03), (0.022, 0.022, 0.032), m, 8)

# ---------- các bối cảnh ----------
def pho_dem(f0, f1):
    """Đêm tuyết: phố, tiệm gà sáng ấm, hàng người. Tiệm ở y = 4, cửa sổ hướng -y."""
    troi('dem', 0.8)
    hop((0, 6, -0.1), (40, 40, 0.2), mat('#e8eef8', 0.8, 0.08))
    for i in range(16): cau((R.uniform(-9, 9), R.uniform(-3, 9), 0), (R.uniform(0.4, 1.0), R.uniform(0.3, 0.6), R.uniform(0.15, 0.35)), mat('#f4f8ff', 0.7, 0.06), 12)
    gach_ = mat('#b85a3a', 0.85, 0.2)
    hop((1.0, 4.4, 2.3), (5.0, 0.8, 4.6), gach_)
    hop((1.0, 4.0, 4.7), (5.3, 1.0, 0.25), mat('#f4f8ff', 0.7, 0.05))
    hop((1.0, 3.95, 3.65), (4.2, 0.12, 0.75), mat(DO, 0.35, 0.1, bong=True))
    chu('FRIED CHICKEN', (1.0, 3.86, 3.62), 0.46, mat('#ffd84a', 0.4, 0.0, sang=6), day=0.04)
    for i in range(14): hop((-1.0 + i * 0.3, 3.6, 2.95), (0.3, 0.8, 0.03), mat(DO if i % 2 else TRANG, 0.7), rot=(0.42, 0, 0))
    hop((0.2, 4.02, 1.6), (2.4, 0.1, 1.6), mat('#ffd28a', 0.4, 0.1, sang=3.5))
    hop((0.2, 3.9, 0.78), (2.6, 0.35, 0.08), mat('#6a3a1e', 0.5))
    for xx in (-0.7, -0.25, 0.2, 0.65): xo_ga(xx, 3.85, 0.82, 0.95)
    hop((2.6, 4.0, 1.2), (1.0, 0.12, 2.4), mat('#7a3a1e', 0.5, 0.1)); hop((2.6, 3.92, 1.55), (0.6, 0.04, 1.0), mat('#ffd28a', 0.3, 0.1, sang=2.5))
    day_den(-1.4, 3.4, 3.7, 3.25, 18, f0, f1, 0.18, 2)
    den('AREA', (0.3, 3.0, 1.6), (0.3, -2, 0.0), mau='#ffaa5a', w=900, kt=2.6)        # vùng sáng ấm hắt ra tuyết
    den('AREA', (2.6, 3.3, 1.5), (2.6, -1, 0.0), mau='#ffaa5a', w=250, kt=1.0)
    TUONG = ['#4a5a9a', '#6a4a8a', '#3a6a8a', '#8a4a5a', '#5a7a6a']
    for i, (x, w, h) in enumerate([(-3.9, 2.8, 7.5), (-6.9, 3.0, 5.5), (4.9, 2.6, 6.5), (7.8, 3.0, 8.0), (-10, 3, 6), (10.8, 3, 7)]):
        hop((x, 4.6, h / 2), (w, 1.6, h), mat(TUONG[i % 5], 0.85, 0.16))
        hop((x, 3.75, h + 0.12), (w + 0.15, 0.3, 0.24), mat('#f4f8ff', 0.7, 0.05))
        for r_ in range(int(h // 1.0)):
            for c in range(int(w // 0.7)):
                if R.random() < 0.6: hop((x - w / 2 + 0.4 + c * 0.7, 3.79, 0.9 + r_ * 1.0), (0.34, 0.02, 0.48), mat('#ffcf7a', 0.5, 0.05, sang=R.choice([2, 3.5, 5])))
    for xx in (-2.4, 3.9):
        tru((xx, 2.6, 0), (xx, 2.6, 3.2), 0.06, mat('#1e2230', 0.5)); cau((xx, 2.6, 3.3), 0.17, mat('#fff0c0', 0.3, sang=12)); den('POINT', (xx, 2.4, 3.1), mau='#ffc070', w=260, kt=0.2)
    xe_hoi(-5.5, 1.2, '#3a8a7a', 0.0); xe_hoi(6.0, 1.0, '#c8a03a', math.pi)
    den('SUN', (0, 0, 9), (3, 5, 0), mau='#7a90ff', w=0.5, kt=0.08)
    tuyet_roi((-6, 7, -4, 4), 700, f0, f1, 0.55, 7, 5)
    return {}

def tiem(f0, f1, mood='am'):
    """Trong tiệm gà: quầy sọc đỏ trắng, bảng thực đơn, áp phích, nồi chiên bốc hơi, dây đèn. mood: am | lanh | hoang_hon | le_hoi."""
    WY, XL, XR, TR = 3.0, -3.2, 3.2, 3.2
    troi({'am': 'dem', 'lanh': 'xam', 'hoang_hon': 'hoang_hon', 'le_hoi': 'dem'}[mood], 0.35)
    TUONG = {'am': '#f2dcae', 'lanh': '#a8b4c4', 'hoang_hon': '#f4d0a8', 'le_hoi': '#f6e0b0'}[mood]
    hop((0, -1, -0.05), (7, 9, 0.1), mat('#9a6a46', 0.6, 0.18))
    for i in range(-6, 7): hop((i * 0.5, -1, 0.002), (0.02, 9, 0.005), mat('#8a5228', 0.7), col=KM)
    t_ = mat(TUONG, 0.85, 0.16)
    for c, kt in [((-1.25, WY, TR / 2), (3.9, 0.2, TR)), ((2.8, WY, TR / 2), (0.8, 0.2, TR)), ((1.6, WY, 0.55), (1.6, 0.2, 1.1)), ((1.6, WY, 2.85), (1.6, 0.2, 0.7))]: hop(c, kt, t_)
    hop((XL, -1, TR / 2), (0.2, 9, TR), t_); hop((XR, -1, TR / 2), (0.2, 9, TR), t_); hop((0, -1, TR + 0.05), (7, 9, 0.1), mat('#fbe8c8', 0.85, 0.08))
    hop((0, WY - 0.12, 0.5), (6.4, 0.05, 1.0), mat('#2f6a5a', 0.6, 0.2)); hop((0, WY - 0.14, 1.02), (6.4, 0.05, 0.06), mat(DO, 0.4))
    for x in (XL + 0.12, XR - 0.12): hop((x, -1, 0.5), (0.05, 9, 1.0), mat('#2f6a5a', 0.6, 0.2))
    # cửa sổ + kính + phố đêm ngoài
    for c, kt in [((0.8, WY - 0.05, 1.75), (0.1, 0.25, 1.4)), ((2.4, WY - 0.05, 1.75), (0.1, 0.25, 1.4)), ((1.6, WY - 0.05, 2.45), (1.7, 0.25, 0.1)), ((1.6, WY - 0.08, 1.08), (1.8, 0.35, 0.07)), ((1.6, WY - 0.05, 1.75), (0.05, 0.15, 1.3))]:
        hop(c, kt, mat('#6a3418', 0.5))
    ngoai = {'am': '#1a2a6a', 'lanh': '#3a4a6a', 'hoang_hon': '#e88a6a', 'le_hoi': '#1a2a6a'}[mood]
    hop((1.6, WY + 1.5, 1.8), (2.0, 0.1, 1.6), mat(ngoai, 0.8, 0.2, sang=1.2))
    for i in range(4): hop((0.9 + i * 0.5, WY + 1.4, 1.3 + (i % 2) * 0.4), (0.2, 0.05, 0.3), mat('#ffcf7a', 0.5, sang=4))
    # bảng thực đơn + áp phích + lịch
    hop((-1.7, WY - 0.13, 2.45), (1.4, 0.05, 0.9), mat('#1e5a3e', 0.8, 0.1)); hop((-1.7, WY - 0.11, 2.45), (1.5, 0.04, 1.0), mat('#6a3418', 0.5))
    chu('FRIED CHICKEN', (-1.7, WY - 0.17, 2.68), 0.17, mat('#ffd84a', 0.5, sang=1.5)); chu('1 PIECE ...... 90', (-1.7, WY - 0.17, 2.42), 0.09, mat('#ffffff', 0.5, sang=1)); chu('PARTY BUCKET .. 900', (-1.7, WY - 0.17, 2.24), 0.09, mat('#ffffff', 0.5, sang=1))
    hop((-0.3, WY - 0.12, 2.0), (0.55, 0.03, 0.75), mat('#2a6ad8', 0.6)); chu('HOT!', (-0.3, WY - 0.15, 2.15), 0.16, mat('#ffd84a', 0.5, sang=1)); xo_ga(-0.3, WY - 0.2, 1.72, 0.7)
    hop((0.35, WY - 0.12, 2.1), (0.35, 0.02, 0.45), mat('#ffffff', 0.7)); hop((0.35, WY - 0.13, 2.26), (0.35, 0.02, 0.12), mat(DO, 0.5)); chu('24', (0.35, WY - 0.15, 2.04), 0.2, mat('#1a1a1a', 0.5))
    # kệ xô gà
    hop((XL + 0.4, 1.6, 1.2), (0.5, 1.6, 0.05), mat('#8a5228', 0.6)); hop((XL + 0.4, 1.6, 1.7), (0.5, 1.6, 0.05), mat('#8a5228', 0.6))
    if mood != 'le_hoi':
        for yy in (1.1, 1.6, 2.1): xo_ga(XL + 0.4, yy, 1.23, 0.6); xo_ga(XL + 0.4, yy, 1.73, 0.6)
    # nồi chiên + hơi nước
    hop((2.4, 2.4, 0.5), (0.9, 0.6, 1.0), mat('#b8bcc4', 0.3, 0.05, kim=0.8)); hop((2.4, 2.4, 1.02), (0.75, 0.45, 0.05), mat('#d8a03a', 0.2, 0.2, sang=1.5))
    khoi((2.4, 2.4, 1.1), f0, f1, 6, '#ffffff', 1.3, 4, 0.12)
    # quầy
    for i in range(10): hop((-1.8 + i * 0.4, -0.55, 0.5), (0.4, 0.06, 1.0), mat(DO if i % 2 == 0 else TRANG, 0.3, 0.08, bong=True))
    hop((0, -0.2, 0.5), (4.0, 0.7, 1.0), mat(TRANG, 0.4)); hop((0, -0.25, 1.03), (4.2, 0.85, 0.07), mat('#c88a4a', 0.35, 0.18, bong=True), vat=0.02)
    hop((1.2, -0.1, 1.25), (0.5, 0.4, 0.4), mat('#8a8e96', 0.3, 0.05, kim=0.7), vat=0.03); hop((1.2, -0.31, 1.4), (0.4, 0.02, 0.12), mat('#3aff9a', 0.4, sang=2))   # máy tính tiền
    hop((-0.7, -0.35, 1.12), (0.18, 0.12, 0.14), mat('#c8ccd4', 0.2, kim=1.0)); hop((-0.7, -0.35, 1.2), (0.14, 0.03, 0.06), mat('#ffffff', 0.8))   # hộp khăn giấy
    day_den(XL + 0.2, XR - 0.2, WY - 0.2, 3.05, 24, f0, f1, 0.2, 7)
    # đèn treo
    sang_ = {'am': (1.0, '#ffdcb0'), 'lanh': (0.45, '#cfe0ff'), 'hoang_hon': (0.8, '#ffc890'), 'le_hoi': (1.3, '#ffe2c0')}[mood]
    dens = []
    for x in (-0.9, 1.0):
        tru((x, 0.0, TR), (x, 0.0, TR - 0.7), 0.01, mat('#1a1a1a', 0.5)); tru((x, 0.0, TR - 0.7), (x, 0.0, TR - 0.95), 0.05, mat(DO, 0.4), r2=0.3)
        cau((x, 0.0, TR - 0.98), 0.07, mat('#fff0c0', 0.3, sang=15 * sang_[0])); dens.append(den('POINT', (x, 0.0, TR - 1.05), mau=sang_[1], w=350 * sang_[0], kt=0.1))
    if mood == 'lanh': nhap_nhay(dens[1], f0, f1, 20, 260, 6, 9); dens[0].data.energy = 0
    den('AREA', (0, -3.5, TR - 0.1), (0, 0, 0.5), mau={'am': '#fff0dc', 'lanh': '#a8c0e8', 'hoang_hon': '#ffb890', 'le_hoi': '#fff2e0'}[mood], w=500 * sang_[0], kt=4)
    if mood == 'hoang_hon': den('AREA', (1.6, WY + 0.6, 2.0), (0, -2, 0.8), mau='#ff8a50', w=900, kt=1.6)
    else: den('AREA', (1.6, WY + 0.6, 2.0), (0.5, -1, 0.8), mau='#6a8aff', w=200, kt=1.6)
    return {}

def pho_1970(f0, f1):
    """Phố Tokyo 1970 giữa trưa 25/12: trời xanh đậm vẽ, biển hiệu, đèn lồng, dây điện, xe tròn chạy qua, xe đạp, máy bán hàng."""
    troi('ngay', 1.0)
    hop((0, 10, -0.1), (40, 50, 0.2), mat('#6a6670', 0.9, 0.2))
    for s, yv in ((-1, -2.2), (1, 2.6)): pass
    hop((-3.2, 10, 0.08), (2.4, 50, 0.16), mat('#cfc6b6', 0.85, 0.15)); hop((3.4, 10, 0.08), (2.0, 50, 0.16), mat('#cfc6b6', 0.85, 0.15))
    for y in range(-6, 34, 4): hop((0, y, 0.002), (0.15, 1.8, 0.01), mat('#f4efe2', 0.6), col=KM)
    TUONG = ['#e8b4a0', '#a8c8d8', '#f2d58a', '#b8d4a8', '#e0a8b8', '#d8c0a0', '#a8b0d8', '#f0c8a0']
    BIEN = [('RAMEN', '#c0353a'), ('CAMERA', '#2f6aa5'), ('TOBACCO', '#3a7a4a'), ('BANK', '#7a4a2a'), ('BOOKS', '#3a3f6a'), ('TOYS', '#e8a33a'), ('TEA', '#4a5a3a'), ('RADIO', '#8a3a6a')]
    for side, xm in ((-1, -5.0), (1, 5.2)):
        y = -6.0
        for i in range(9):
            w = R.uniform(2.6, 3.6); h = R.uniform(5, 9); cy = y + w / 2
            hop((xm, cy, h / 2), (2.6, w - 0.08, h), mat(TUONG[(i + (side > 0) * 3) % 8], 0.85, 0.16))
            mx = xm - side * 1.31
            for r_ in range(1, int(h // 1.1)):
                for c in range(int(w // 0.8)): hop((mx, y + 0.45 + c * 0.8, 1.2 + r_ * 1.1), (0.03, 0.45, 0.6), mat('#3a5a8a', 0.2, 0.05, bong=True))
            ten, mau = BIEN[(i * 3 + (side > 0)) % 8]
            hop((mx - side * 0.05, cy, 2.4), (0.08, w * 0.8, 0.55), mat(mau, 0.4, 0.1))
            chu(ten, (mx - side * 0.1, cy, 2.4), 0.32, mat('#fff6d8', 0.5, sang=0.5), rz=-side * math.pi / 2)
            hop((mx - side * 0.5, cy + 0.6, 3.3), (0.12, 0.5, 1.5), mat(mau, 0.4), rot=(0, 0, 0))   # biển dọc
            for k in range(3): hop((mx - side * 0.57, cy + 0.6, 3.75 - k * 0.42), (0.02, 0.32, 0.06), mat('#fff6d8', 0.5), col=KM); hop((mx - side * 0.57, cy + 0.6 + (k - 1) * 0.08, 3.62 - k * 0.42), (0.02, 0.06, 0.24), mat('#fff6d8', 0.5), col=KM)   # nét chữ giả
            if i % 2 == 0: den_long(mx - side * 0.5, cy - 0.8, 2.95)
            if i % 3 == 1: may_ban_hang(mx - side * 0.9, cy - 0.5, ['#d83a3a', '#2a6ad8', '#e8e8e8'][i % 3])
            if i % 3 == 2: xe_dap(mx - side * 0.9, cy, math.pi / 2)
            cau((mx - side * 0.7, cy + 1.0, 0.1), (0.6, 0.35, 0.22), mat('#f4f8ff', 0.7, 0.05), 12)   # đống tuyết
            y += w
    # lịch lớn DEC 25 — WORK treo trên mặt tiền nhìn thẳng ra đường (về -y)
    hop((0.4, 26, 6.0), (4.2, 0.3, 4.2), mat('#ffffff', 0.6, 0.05)); hop((0.4, 25.82, 7.55), (4.2, 0.06, 1.1), mat(DO, 0.4))
    chu('DEC', (0.4, 25.75, 7.5), 0.8, mat('#ffffff', 0.5, sang=0.4)); chu('25', (0.4, 25.8, 5.9), 2.2, mat('#1a1a1a', 0.5))
    chu('WORK', (0.6, 25.7, 4.7), 1.0, mat('#e02020', 0.4, sang=0.6), nghieng=0.0).rotation_euler = (math.pi / 2, -0.15, 0)
    hop((0.4, 26.3, 3.0), (6, 0.5, 6), mat('#a8b0d8', 0.85, 0.15))
    for x in (-2.2, 2.4):
        for y in range(0, 30, 8): tru((x, y, 0), (x, y, 5.5), 0.08, mat('#6a5a4a', 0.7)); tru((x - 0.5, y, 5.2), (x + 0.5, y, 5.2), 0.04, mat('#6a5a4a', 0.7))
    for z in (5.15, 5.25):
        for x in (-2.6, -1.8, 2.0, 2.8): tru((x, -6, z), (x, 32, z - 0.1), 0.008, mat('#1a1a1a', 0.7))
    xe_hoi(-12, 4.0, '#e8c84a', 0.0, [(f0, -12), (f1, 12)]); xe_hoi(14, 7.5, '#3a9ad8', math.pi, [(f0, 14), (f1, -10)]); xe_hoi(-1.0, 12, '#e86a5a', math.pi / 2)
    den('SUN', (0, 0, 10), (2, 4, 0), mau='#fff2d8', w=4.5, kt=0.03)
    return {}

def phong_khach(f0, f1, mood='tv'):
    """Phòng khách 1974: chiếu tatami, cửa shoji, kotatsu, lò sưởi dầu, cây thông, TV gỗ. mood: tv (tối, ánh TV xanh) | yes (rực ấm)."""
    troi('dem', 0.3)
    WY = 2.0
    hop((0, 0, -0.05), (7, 7, 0.1), mat('#d8cf8a', 0.8, 0.12))
    for x in (-1.6, -0.2, 1.2): hop((x, 0, 0.002), (0.04, 7, 0.006), mat('#3a6a3a', 0.6), col=KM)
    for y in (-1.8, 0.2): hop((0, y, 0.002), (7, 0.04, 0.006), mat('#3a6a3a', 0.6), col=KM)
    vu = mat('#f2d8a8', 0.85, 0.14); hop((0, WY, 1.4), (7, 0.15, 2.8), vu); hop((-3.0, 0, 1.4), (0.15, 7, 2.8), vu); hop((3.0, 0, 1.4), (0.15, 7, 2.8), vu); hop((0, 0, 2.85), (7, 7, 0.1), mat('#c89a6a', 0.8, 0.12))
    go = mat('#6a3a1e', 0.5, 0.15)
    hop((1.2, WY - 0.08, 1.35), (1.9, 0.02, 1.6), mat('#e8eef8', 0.9, 0.05, sang=0.8 if mood == 'tv' else 1.4))   # giấy shoji phát sáng
    for i in range(7): hop((0.25 + i * 0.32, WY - 0.1, 1.35), (0.03, 0.03, 1.65), go)
    for j in range(6): hop((1.2, WY - 0.1, 0.6 + j * 0.3), (1.95, 0.03, 0.03), go)
    hop((1.2, WY - 0.08, 1.35), (2.05, 0.08, 1.75), go)
    # tủ + TV gỗ, màn hình là ảnh quảng cáo, nhấp nháy
    hop((-1.6, 1.3, 0.3), (1.4, 0.6, 0.6), go)
    hop((-1.6, 1.3, 0.98), (1.15, 0.7, 0.78), mat('#8a5228', 0.45, 0.2, bong=True), vat=0.08)
    man = tam((-1.72, 0.945, 1.0), (0.72, 0.54), mat_anh(os.path.join(GOC, 'stills', 's14', 'the', 'manTV_crop.png'), 1.6))
    em = man.data.materials[0].node_tree.nodes['Emission']; r = random.Random(4); f = f0
    while f <= f1: em.inputs['Strength'].default_value = r.uniform(1.3, 1.9); em.inputs['Strength'].keyframe_insert('default_value', frame=f); f += r.randint(2, 5)
    for z in (1.18, 0.95): tru((-1.18, 0.95, z), (-1.18, 0.9, z), 0.045, mat('#c8c0b0', 0.3, kim=0.8))
    for dx in (-0.35, 0.35): tru((-1.6, 1.3, 1.37), (-1.6 + dx, 1.35, 1.95), 0.008, mat('#c8c0b0', 0.3, kim=0.8))
    tv = den('AREA', (-1.7, 0.6, 1.0), (0.5, -1.2, 1.0), mau='#5a9aff', w=160 if mood == 'tv' else 40, kt=0.8)
    nhap_nhay(tv, f0, f1, 110 if mood == 'tv' else 30, 200 if mood == 'tv' else 50, 4, 3)
    # kotatsu: bàn thấp phủ chăn
    hop((0.4, -0.9, 0.22), (1.2, 1.0, 0.44), mat('#c8503a', 0.9, 0.2)); hop((0.4, -0.9, 0.46), (1.3, 1.1, 0.04), mat('#8a5228', 0.4, 0.15, bong=True))
    xo_ga(0.55, -0.9, 0.48, 0.9); tru((0.05, -0.95, 0.48), (0.05, -0.95, 0.56), 0.06, mat('#f6f1e6', 0.4)); tru((0.25, -0.75, 0.48), (0.25, -0.75, 0.55), 0.05, mat('#3a7a5a', 0.4))
    for x, y, c in [(-0.6, -1.5, '#e8a33a'), (1.3, -1.6, '#3a6ad8')]: hop((x, y, 0.07), (0.55, 0.55, 0.14), mat(c, 0.95, 0.2), vat=0.05)   # đệm ngồi
    # lò sưởi dầu đỏ rực
    tru((2.4, 0.2, 0), (2.4, 0.2, 0.55), 0.22, mat('#d8d0c0', 0.4, kim=0.5)); tru((2.4, 0.2, 0.15), (2.4, 0.2, 0.42), 0.16, mat('#ff6a2a', 0.5, sang=4))
    den('POINT', (2.4, -0.1, 0.35), mau='#ff7a3a', w=60 if mood == 'tv' else 120, kt=0.2)
    # cây thông + dây giấy trang trí
    for z, rr in [(0.25, 0.45), (0.65, 0.35), (1.0, 0.25)]: tru((2.5, 1.5, z), (2.5, 1.5, z + 0.5), rr, mat('#1e7a3e', 0.8, 0.15), r2=0.02)
    cau((2.5, 1.5, 1.55), 0.06, mat('#ffd84a', 0.3, sang=10))
    for i in range(22):
        h = R.uniform(0.3, 1.35); rr = (0.45 - (h - 0.25) * 0.32) * 0.9; a = R.uniform(0, 6.28)
        cau((2.5 + math.cos(a) * rr, 1.5 + math.sin(a) * rr, h), 0.025, mat(['#ff3a2a', '#ffd23a', '#3a8aff', '#ffffff'][i % 4], 0.4, sang=8))
    day_den(-2.8, 2.8, WY - 0.12, 2.6, 22, f0, f1, 0.22, 5)
    for i in range(9): tru((-2.6 + i * 0.6, WY - 0.12, 2.5), (-2.3 + i * 0.6, WY - 0.12, 2.3), 0.05, mat(['#ff5a5a', '#5ad06a', '#ffd23a'][i % 3], 0.8))
    if mood == 'yes':
        den('AREA', (0.3, -1.5, 2.7), (0.3, 0.3, 0), mau='#ffb070', w=900, kt=3); den('POINT', (2.5, 1.2, 1.2), mau='#ff6aa0', w=200, kt=0.5)
    else:
        den('AREA', (0.3, -1.5, 2.7), (0.3, 0.3, 0), mau='#3a4a8a', w=80, kt=3)
    return {}

def toa_nha(f0, f1):
    """Toà văn phòng giữa trời nắng: cửa sổ đầy người làm việc tí hon (ảnh), một ô cửa lớn là phòng giám đốc của Takeshi."""
    troi('ngay', 1.0)
    hop((0, 10, -0.1), (60, 60, 0.2), mat('#7a9a6a', 0.9, 0.2))
    vo = mat('#e8e0d0', 0.7, 0.1); hop((0, 7.5, 10), (8, 5, 20), vo)
    oz0 = 1.2 + 4 * 1.2
    for c, kt in [((-2.4, 3.05, 10), (3.2, 0.1, 20)), ((2.4, 3.05, 10), (3.2, 0.1, 20)), ((0, 3.05, (oz0 - 0.7) / 2), (1.6, 0.1, oz0 - 0.7)), ((0, 3.05, (oz0 + 0.7 + 20) / 2), (1.6, 0.1, 20 - oz0 - 0.7))]: hop(c, kt, vo)
    for s_ in (-1, 1): hop((s_ * 3.95, 5.0, 10), (0.1, 4, 20), vo)
    anh_cs = mat_anh(os.path.join(GOC, 'stills', 's14', 'the', 'cuaso.png'), 1.2)
    for r_ in range(16):
        for c in range(7):
            if c == 3 and abs(r_ - 4) <= 0: continue
            if c == 3 and r_ in (3, 5): pass
            tam((-3.0 + c * 1.0, 2.99, 1.2 + r_ * 1.2), (0.8, 0.9), anh_cs)
    # phòng giám đốc (tầng 5, ô giữa): hộp phòng phía sau một ô cửa trống lớn
    oy, oz = 2.99, 1.2 + 4 * 1.2
    hop((0.0, oy + 1.6, oz), (3.0, 0.1, 2.4), mat('#e8eef4', 0.8, 0.08)); hop((0, oy + 0.8, oz - 1.2), (3.0, 1.7, 0.1), mat('#b8743a', 0.6, 0.15)); hop((0, oy + 0.8, oz + 1.2), (3.0, 1.7, 0.1), mat('#f8f8f8', 0.8))
    for s in (-1, 1): hop((s * 1.5, oy + 0.8, oz), (0.1, 1.7, 2.4), mat('#e8eef4', 0.8, 0.08))
    hop((0, oy + 0.55, oz - 0.85), (1.6, 0.6, 0.06), mat('#7a4a2a', 0.4, 0.15, bong=True)); hop((0, oy + 0.3, oz - 1.0), (1.6, 0.06, 0.38), mat('#7a4a2a', 0.4, 0.15, bong=True))
    hop((0.0, oy + 0.24, oz - 0.75), (0.6, 0.12, 0.12), mat('#e8b43a', 0.25, 0.1, kim=0.9), rot=(0.25, 0, 0)); chu('BOSS', (0.0, oy + 0.17, oz - 0.75), 0.1, mat('#1a1208', 0.4), nghieng=-0.25)
    xo_ga(0.55, oy + 0.55, oz - 0.82, 0.7)
    hop((-1.0, oy + 1.54, oz + 0.2), (0.8, 0.04, 0.6), mat('#ffffff', 0.7)); tru((-1.3, oy + 1.5, oz), (-0.7, oy + 1.5, oz + 0.4), 0.025, mat('#2aa05a', 0.4))
    den('AREA', (0, oy + 0.6, oz + 1.1), (0, oy + 0.6, oz), mau='#fff2d8', w=180, kt=1.5)
    den('SUN', (0, 0, 10), (1, 5, 2), mau='#fff2d8', w=4.0, kt=0.03)
    for i in range(6): hop((R.uniform(-30, 30) + (i % 2) * 18, R.uniform(14, 26), 8), (R.uniform(4, 7), 4, R.uniform(10, 22)), mat(['#a8c8d8', '#d8c0a0', '#a8b0d8'][i % 3], 0.8, 0.12))
    return {'phong': (0.0, oy, oz)}
