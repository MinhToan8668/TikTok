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
    e_ = N_.new('ShaderNodeEmission'); e_.inputs['Strength'].default_value = 2.5; t_ = N_.new('ShaderNodeBsdfTransparent'); mx_ = N_.new('ShaderNodeMixShader'); mx_.inputs[0].default_value = 0.62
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

# ---------- vật liệu ảnh (Poly Haven, web/tai-san) + mô hình CC0 (mo-hinh/) ----------
TAI = os.path.join(GOC, 'web', 'tai-san')
def pbr(ten, co=1.0, tint=None, nham_k=1.0, bong=0.0, don=None, pha=0.25):
    """Vân thật (gỗ, vữa, gạch, chiếu, tuyết) nhưng màu tô lại bằng màu vẽ: don = màu nền, pha = lượng vân ảnh giữ lại."""
    k = ('pbr', ten, co, tint, nham_k, bong, don, pha)
    if k in MATS: return MATS[k]
    m = bpy.data.materials.new(ten); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; b = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (co, co, co); L.new(tc.outputs['Object'], mp.inputs[0])
    def anh(duoi, mau=True):
        t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(TAI, f'{ten}_{duoi}.jpg'), check_existing=True)
        if not mau: t.image.colorspace_settings.name = 'Non-Color'
        t.projection = 'BOX'; t.projection_blend = 0.3; L.new(mp.outputs[0], t.inputs[0]); return t
    out = anh('mau').outputs['Color']
    if don:   # tô màu vẽ: nhân màu nền với độ sáng vân (giữ vân, đổi màu)
        bw = N.new('ShaderNodeRGBToBW'); L.new(out, bw.inputs[0]); mr = N.new('ShaderNodeMapRange'); mr.inputs[3].default_value = 1 - pha; mr.inputs[4].default_value = 1 + pha * 0.6
        L.new(bw.outputs[0], mr.inputs[0]); mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1.0
        mx.inputs[6].default_value = srgb(don); L.new(mr.outputs[0], mx.inputs[7]); out = mx.outputs[2]
    elif tint:
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1.0; L.new(out, mx.inputs[6]); mx.inputs[7].default_value = srgb(tint); out = mx.outputs[2]
    L.new(out, b.inputs['Base Color'])
    if os.path.exists(os.path.join(TAI, f'{ten}_nham.jpg')):
        r = anh('nham', False); mr = N.new('ShaderNodeMath'); mr.operation = 'MULTIPLY'; mr.inputs[1].default_value = nham_k; L.new(r.outputs['Color'], mr.inputs[0]); L.new(mr.outputs[0], b.inputs['Roughness'])
    if os.path.exists(os.path.join(TAI, f'{ten}_phap.jpg')):
        n = anh('phap', False); nm = N.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = 0.6; L.new(n.outputs['Color'], nm.inputs['Color']); L.new(nm.outputs[0], b.inputs['Normal'])
    if bong: b.inputs['Coat Weight'].default_value = bong; b.inputs['Coat Roughness'].default_value = 0.08
    MATS[k] = m; return m
def mo_hinh(ten, c, rz=0.0, k=1.0):
    truoc = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(GOC, 'mo-hinh', ten, ten + '.gltf'))
    moi = [o for o in bpy.data.objects if o not in truoc]
    bpy.ops.object.empty_add(location=c); r = bpy.context.object; r.rotation_euler = (0, 0, rz); r.scale = (k, k, k)
    for o in moi:
        if o.parent is None: o.parent = r
    return r

# ---------- đạo cụ ----------
TRANG, DO = '#f6f1e6', '#d8282f'
def xo_ga(x, y, z, k=1.0):
    """Xô gà sọc đỏ trắng (chung, không logo): thân côn trơn tru, sọc dọc, vành cuộn, gà giòn ló lên."""
    bpy.ops.mesh.primitive_cone_add(radius1=0.105 * k, radius2=0.135 * k, depth=0.26 * k, location=(x, y, z + 0.13 * k), vertices=48); o = bpy.context.object
    m = bpy.data.materials.new('soc'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; b = N['Principled BSDF']; b.inputs['Roughness'].default_value = 0.35
    tc = N.new('ShaderNodeTexCoord'); g_ = N.new('ShaderNodeTexGradient'); g_.gradient_type = 'RADIAL'; L.new(tc.outputs['Object'], g_.inputs[0])
    m1 = N.new('ShaderNodeMath'); m1.operation = 'MULTIPLY'; m1.inputs[1].default_value = 14; L.new(g_.outputs['Fac'], m1.inputs[0])
    m2 = N.new('ShaderNodeMath'); m2.operation = 'MODULO'; m2.inputs[1].default_value = 2; L.new(m1.outputs[0], m2.inputs[0])
    m3 = N.new('ShaderNodeMath'); m3.operation = 'GREATER_THAN'; m3.inputs[1].default_value = 1; L.new(m2.outputs[0], m3.inputs[0])
    mi = N.new('ShaderNodeMix'); mi.data_type = 'RGBA'; L.new(m3.outputs[0], mi.inputs[0]); mi.inputs[6].default_value = srgb(DO); mi.inputs[7].default_value = srgb(TRANG); L.new(mi.outputs[2], b.inputs['Base Color'])
    o.data.materials.append(m); bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_torus_add(location=(x, y, z + 0.26 * k), major_radius=0.135 * k, minor_radius=0.009 * k); bpy.context.object.data.materials.append(mat(TRANG, 0.4, 0.05)); bpy.ops.object.shade_smooth()
    for dx, dy, s in [(-0.05, 0.02, 0.07), (0.05, -0.02, 0.065), (0.0, 0.05, 0.075), (0.02, -0.05, 0.06)]:
        cau((x + dx * k, y + dy * k, z + 0.29 * k), (s * k, s * 0.85 * k, s * 1.1 * k), mat('#e0902a', 0.45, 0.35), 16)
def xe_hoi(x, y, mau, rz=0.0, f_di=None):
    """Xe con kiểu 1970: thân bo tròn (subdivision), kính tối, cản mạ crôm, đèn tròn."""
    bpy.ops.object.empty_add(location=(x, y, 0)); g = bpy.context.object; g.rotation_euler = (0, 0, rz)
    def tron(o, cap=2):
        s = o.modifiers.new('sub', 'SUBSURF'); s.levels = cap; s.render_levels = cap; bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.shade_smooth(); return o
    son = mat(mau, 0.25, 0.08, bong=True)
    ps = [tron(hop((0, 0, 0.5), (2.1, 0.92, 0.42), son, vat=0.08)), tron(hop((-0.05, 0, 0.88), (1.15, 0.84, 0.42), son, vat=0.1)),
          tron(hop((-0.05, 0, 0.9), (1.17, 0.8, 0.3), mat('#2a3a5a', 0.08, 0.05, bong=True), vat=0.06))]
    for sx in (-1.07, 1.07): ps.append(tron(hop((sx, 0, 0.38), (0.08, 0.96, 0.12), mat('#e0e0e4', 0.15, 0.0, kim=1.0), vat=0.04)))
    for sx in (-0.68, 0.68):
        for sy in (-0.47, 0.47):
            o = tru((sx, sy - 0.08, 0.27), (sx, sy + 0.08, 0.27), 0.26, mat('#1e1e24', 0.8), v=32); ps.append(o)
            ps.append(tru((sx, sy * 1.18 - 0.0, 0.27), (sx, sy * 1.2, 0.27), 0.14, mat('#d8d8dc', 0.2, kim=1.0), v=24))
    for sy in (-0.3, 0.3): ps.append(cau((1.05, sy, 0.55), 0.075, mat('#fff4c0', 0.3, sang=2)))
    for p in ps: p.parent = g
    for f, xx in (f_di or []): g.location.x = xx; g.keyframe_insert('location', frame=f)
    return g
def day_den(x0, x1, y, z, n, f0, f1, vong=0.25, seed=1):
    """Dây đèn Noel võng xuống, bóng lấp lánh."""
    cols = ['#ff3a2a', '#ffd23a', '#3a8aff', '#3ae07a']; r = random.Random(seed); pts = []
    for i in range(n + 1):
        t = i / n; pts.append((x0 + (x1 - x0) * t, y, z - vong * abs(math.sin(math.pi * t * 3))))
    for a, b in zip(pts, pts[1:]): tru(a, b, 0.005, mat('#1a3a1a', 0.6), v=6)
    for i, p in enumerate(pts[1:-1]):
        m = bpy.data.materials.new('bong'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links
        for x in list(N): N.remove(x)
        e = N.new('ShaderNodeEmission'); e.inputs['Color'].default_value = srgb(cols[i % 4]); o_ = N.new('ShaderNodeOutputMaterial'); L.new(e.outputs[0], o_.inputs[0])
        f = f0
        while f <= f1: e.inputs['Strength'].default_value = r.choice([3, 6, 9]); e.inputs['Strength'].keyframe_insert('default_value', frame=f); f += r.randint(8, 16)
        cau((p[0], p[1], p[2] - 0.03), (0.02, 0.02, 0.03), m, 10)
def cay_thong(x, y, k=1.0):
    """Cây thông Noel: tầng lá bo tròn, quả châu, ngôi sao, đèn nhỏ."""
    xanh = mat('#1e7a3e', 0.8, 0.18)
    for i, (z, r) in enumerate([(0.22, 0.5), (0.6, 0.4), (0.95, 0.3), (1.25, 0.2)]):
        o = tru((x, y, z * k), (x, y, (z + 0.5) * k), r * k, xanh, r2=0.03 * k, v=24); s = o.modifiers.new('s', 'SUBSURF'); s.levels = 1; s.render_levels = 1
    hop((x, y, 0.13 * k), (0.28 * k, 0.28 * k, 0.26 * k), mat('#8a3a2a', 0.5, 0.15), vat=0.02)
    cau((x, y, 1.78 * k), 0.07 * k, mat('#ffd84a', 0.3, sang=8))
    rr = random.Random(int(x * 10))
    for i in range(26):
        h = rr.uniform(0.3, 1.55); rad = (0.5 - (h - 0.22) * 0.3) * 0.95; a = rr.uniform(0, 6.28)
        cau((x + math.cos(a) * rad * k, y + math.sin(a) * rad * k, h * k), 0.03 * k, mat(['#ff3a2a', '#ffd23a', '#3a8aff', '#ffffff'][i % 4], 0.3, sang=3 if i % 3 else 0))
def cua_so(x, y, z, w, h, huong=-1, sang=None, khung='#f4efe2', kinh_mau='#2a3a5a'):
    """Cửa sổ có khung, song cửa, bậu: huong = -1 nhìn về -y (mặt nhà ở y), ±2 = nhìn về ±x (mặt nhà ở x)."""
    mk = mat(khung, 0.5, 0.06); t = 0.07
    if abs(huong) == 1:
        d = 0.04 * huong
        hop((x, y + d * 0.5, z), (w, 0.02, h), mat(sang, 0.4, 0.08, sang=3.0) if sang else mat(kinh_mau, 0.05, 0.05, bong=True))
        for c, kt in [((x, y + d, z + h / 2), (w + t, 0.08, t)), ((x, y + d, z - h / 2), (w + t, 0.08, t)), ((x - w / 2, y + d, z), (t, 0.08, h)), ((x + w / 2, y + d, z), (t, 0.08, h)), ((x, y + d, z), (0.035, 0.06, h)), ((x, y + d * 3, z - h / 2 - 0.04), (w + 0.2, 0.16, 0.05))]:
            hop(c, kt, mk, vat=0.01)
    else:
        s = 1 if huong > 0 else -1; d = 0.04 * s
        hop((x + d * 0.5, y, z), (0.02, w, h), mat(sang, 0.4, 0.08, sang=3.0) if sang else mat(kinh_mau, 0.05, 0.05, bong=True))
        for c, kt in [((x + d, y, z + h / 2), (0.08, w + t, t)), ((x + d, y, z - h / 2), (0.08, w + t, t)), ((x + d, y - w / 2, z), (0.08, t, h)), ((x + d, y + w / 2, z), (0.08, t, h)), ((x + d, y, z), (0.06, 0.035, h)), ((x + d * 3, y, z - h / 2 - 0.04), (0.16, w + 0.2, 0.05))]:
            hop(c, kt, mk, vat=0.01)
def mai_hien(x0, x1, y, z, sau=0.8, mau=(DO, TRANG), huong=-1):
    """Mái hiên vải sọc: tấm nghiêng + mép lượn sóng."""
    n = max(4, int((x1 - x0) / 0.3)); w = (x1 - x0) / n
    for i in range(n):
        m = mat(mau[i % 2], 0.75, 0.08); xx = x0 + w * (i + 0.5)
        hop((xx, y + huong * sau / 2 * 0.92, z - sau * 0.2), (w, sau, 0.025), m, rot=(-huong * 0.42, 0, 0), vat=0.004)
        cau((xx, y + huong * sau * 0.92, z - sau * 0.42), (w / 2, 0.02, 0.09), m, 12)
def nha(x, y, w, h, mau, huong=-1, tang=(1.0, 0.95), sang_p=0.5, tex='painted_plaster_wall', seed=0):
    """Nhà phố: thân có vân vữa/gạch tô màu, gờ mái, cửa sổ có khung theo tầng (sang_p: tỉ lệ cửa sáng đèn ban đêm)."""
    rr = random.Random(seed); d = 1.6
    if abs(huong) == 1:
        hop((x, y - huong * d / 2, h / 2), (w, d, h), pbr(tex, 0.6, don=mau, pha=0.35))
        hop((x, y + huong * 0.05, h + 0.08), (w + 0.12, 0.25, 0.16), mat('#efe6d8', 0.6, 0.05), vat=0.02)
        for zz in [tang[0] + 1.2 + i * 1.15 for i in range(int((h - 1.6) // 1.15))]:
            for k in range(int(w // 0.95)):
                xx = x - w / 2 + 0.55 + k * 0.95
                if xx > x + w / 2 - 0.4: break
                cua_so(xx, y + huong * 0.001, zz, 0.55, 0.75, huong, sang='#ffcf7a' if rr.random() < sang_p else None)
    else:
        s = 1 if huong > 0 else -1
        hop((x - s * d / 2, y, h / 2), (d, w, h), pbr(tex, 0.6, don=mau, pha=0.35))
        hop((x + s * 0.05, y, h + 0.08), (0.25, w + 0.12, 0.16), mat('#efe6d8', 0.6, 0.05), vat=0.02)
        for zz in [tang[0] + 1.2 + i * 1.15 for i in range(int((h - 1.6) // 1.15))]:
            for k in range(int(w // 0.95)):
                yy = y - w / 2 + 0.55 + k * 0.95
                if yy > y + w / 2 - 0.4: break
                cua_so(x + s * 0.001, yy, zz, 0.55, 0.75, huong, sang='#ffcf7a' if rr.random() < sang_p else None)

# ---------- các bối cảnh ----------
def pho_dem(f0, f1):
    """Đêm tuyết trước tiệm gà: mặt tiền gạch, cửa kính sáng ấm có xô gà, mái hiên sọc, bảng hiệu phát sáng, đèn lồng gỗ, đèn đường."""
    troi('dem', 0.8)
    hop((0, 6, -0.1), (40, 40, 0.2), pbr('snow_02', 0.35, don='#e6ecf8', pha=0.3))
    hop((0, 3.0, 0.05), (14, 1.6, 0.1), pbr('snow_02', 0.5, don='#f2f6ff', pha=0.25), vat=0.03)   # vỉa hè phủ tuyết
    gach_ = pbr('painted_brick', 0.7, don='#b0503a', pha=0.45)
    hop((1.0, 4.4, 2.3), (5.2, 0.8, 4.6), gach_)
    hop((1.0, 3.98, 4.62), (5.4, 0.12, 0.2), mat('#efe6d8', 0.6), vat=0.02); hop((1.0, 4.0, 4.78), (5.5, 1.0, 0.16), pbr('snow_02', 0.5, don='#f4f8ff', pha=0.2), vat=0.06)
    hop((1.0, 3.93, 3.62), (4.0, 0.12, 0.7), mat(DO, 0.3, 0.08, bong=True), vat=0.03)
    chu('FRIED CHICKEN', (1.0, 3.85, 3.6), 0.44, mat('#ffe27a', 0.4, 0.0, sang=6), day=0.03)
    mai_hien(-1.15, 3.15, 3.98, 3.05, 0.8)
    # cửa kính lớn: khung gỗ sơn, bên trong sáng ấm, xô gà xếp trên bậu
    hop((0.1, 4.06, 1.55), (2.6, 0.05, 1.6), mat('#ffcf8a', 0.4, 0.08, sang=3.0))
    hop((0.1, 3.99, 1.55), (2.6, 0.01, 1.6), mat('#ffffff', 0.04, 0.0, bong=True)).visible_shadow = False
    for c, kt in [((0.1, 3.95, 2.38), (2.76, 0.1, 0.1)), ((0.1, 3.95, 0.72), (2.76, 0.12, 0.1)), ((-1.24, 3.95, 1.55), (0.1, 0.1, 1.76)), ((1.44, 3.95, 1.55), (0.1, 0.1, 1.76)), ((0.1, 3.95, 1.55), (0.05, 0.08, 1.6))]:
        hop(c, kt, mat('#2f5a4a', 0.4, 0.08), vat=0.012)
    hop((0.1, 3.9, 0.66), (2.9, 0.3, 0.06), mat('#2f5a4a', 0.4), vat=0.01)
    for xx in (-0.75, -0.25, 0.45, 0.95): xo_ga(xx, 4.02, 0.8, 0.9)
    hop((2.55, 3.97, 1.15), (0.95, 0.08, 2.3), mat('#2f5a4a', 0.45, 0.08), vat=0.02); hop((2.55, 3.92, 1.5), (0.55, 0.02, 0.9), mat('#ffcf8a', 0.3, sang=2.4))
    cau((2.2, 3.9, 1.12), 0.035, mat('#d8b040', 0.2, kim=1.0))
    for xx in (1.82, 3.28): mo_hinh('wooden_lantern_01', (xx, 3.9, 1.65), k=1.0); den('POINT', (xx, 3.75, 1.85), mau='#ffb060', w=40, kt=0.1)
    day_den(-1.2, 3.2, 3.88, 3.15, 18, f0, f1, 0.08, 2)
    den('AREA', (0.3, 3.2, 1.6), (0.3, -2, 0.0), mau='#ffaa5a', w=700, kt=2.6)
    # nhà bên cạnh: cửa sổ có khung, đèn ấm lác đác
    for i, (x, w, h, c, tx) in enumerate([(-4.2, 3.2, 7.2, '#5a6aa8', 'painted_plaster_wall'), (-7.6, 3.4, 5.6, '#7a5a9a', 'painted_brick'), (5.3, 3.0, 6.6, '#4a7a8a', 'painted_plaster_wall'), (8.6, 3.4, 8.0, '#8a5a6a', 'painted_brick')]):
        nha(x, 3.8, w, h, c, -1, sang_p=0.5, tex=tx, seed=i)
        hop((x, 3.75 - 0.8, h + 0.2), (w + 0.15, 1.7, 0.2), pbr('snow_02', 0.5, don='#f4f8ff', pha=0.2), vat=0.06)
    for xx in (-2.5, 4.0):
        mo_hinh('street_lamp_01', (xx, 2.5, 0), k=0.9); den('POINT', (xx, 2.4, 3.3), mau='#ffc070', w=220, kt=0.2)
    xe_hoi(-6.0, 1.3, '#3a8a7a', 0.0)
    den('SUN', (0, 0, 9), (3, 5, 0), mau='#7a90ff', w=0.5, kt=0.08)
    tuyet_roi((-6, 7, -4, 4), 600, f0, f1, 0.55, 7, 5)
    return {}

def tiem(f0, f1, mood='am'):
    """Trong tiệm gà: phòng kín (chân tường, gờ trần, khung cửa sổ), quầy men sọc đỏ trắng mặt gỗ, máy tính tiền, kệ xô gà,
    nồi chiên bốc hơi, đèn treo công nghiệp, ghế quầy, đồng hồ, cây cảnh, dây đèn. mood: am | lanh | hoang_hon | le_hoi."""
    WY, XL, XR, TR = 3.0, -3.2, 3.2, 3.2
    troi({'am': 'dem', 'lanh': 'xam', 'hoang_hon': 'hoang_hon', 'le_hoi': 'dem'}[mood], 0.35)
    TUONG = {'am': '#f2dcae', 'lanh': '#a8b4c4', 'hoang_hon': '#f4d0a8', 'le_hoi': '#f6e0b0'}[mood]
    hop((0, -1, -0.05), (7, 9, 0.1), pbr('wood_floor', 0.6, don='#b07848', pha=0.5, nham_k=0.8))
    t_ = pbr('painted_plaster_wall', 0.5, don=TUONG, pha=0.18)
    for c, kt in [((-1.25, WY, TR / 2), (3.9, 0.2, TR)), ((2.8, WY, TR / 2), (0.8, 0.2, TR)), ((1.6, WY, 0.55), (1.6, 0.2, 1.1)), ((1.6, WY, 2.85), (1.6, 0.2, 0.7))]: hop(c, kt, t_)
    hop((XL, -1, TR / 2), (0.2, 9, TR), t_); hop((XR, -1, TR / 2), (0.2, 9, TR), t_); hop((0, -1, TR + 0.05), (7, 9, 0.1), mat('#fbf0dc', 0.85, 0.06))
    op = pbr('brown_planks_05', 1.2, don='#2f6a5a', pha=0.35, bong=0.3)   # ốp ván sơn xanh
    for c, kt in [((0, WY - 0.12, 0.5), (6.4, 0.04, 1.0)), ((XL + 0.12, -1, 0.5), (0.04, 9, 1.0)), ((XR - 0.12, -1, 0.5), (0.04, 9, 1.0))]: hop(c, kt, op)
    go_sam = mat('#5a3420', 0.45, 0.1)
    for c, kt in [((0, WY - 0.15, 1.03), (6.4, 0.06, 0.06)), ((XL + 0.15, -1, 1.03), (0.06, 9, 0.06)), ((XR - 0.15, -1, 1.03), (0.06, 9, 0.06)),
                  ((0, WY - 0.13, 0.05), (6.4, 0.05, 0.1)), ((0, WY - 0.13, TR - 0.06), (6.4, 0.1, 0.12)), ((XL + 0.13, -1, TR - 0.06), (0.1, 9, 0.12)), ((XR - 0.13, -1, TR - 0.06), (0.1, 9, 0.12))]:
        hop(c, kt, go_sam, vat=0.01)
    # cửa sổ sau: khung, song, kính, bậu; bên ngoài là phố
    for c, kt in [((0.8, WY - 0.06, 1.75), (0.1, 0.22, 1.4)), ((2.4, WY - 0.06, 1.75), (0.1, 0.22, 1.4)), ((1.6, WY - 0.06, 2.45), (1.7, 0.22, 0.1)), ((1.6, WY - 0.12, 1.06), (1.8, 0.32, 0.06)), ((1.6, WY - 0.06, 1.75), (0.05, 0.1, 1.3)), ((1.6, WY - 0.06, 1.8), (1.5, 0.1, 0.05))]:
        hop(c, kt, go_sam, vat=0.012)
    ngoai = {'am': '#1a2a6a', 'lanh': '#4a5a7a', 'hoang_hon': '#e8906a', 'le_hoi': '#1a2a6a'}[mood]
    hop((1.6, WY + 1.6, 1.8), (2.4, 0.1, 2.0), mat(ngoai, 0.8, 0.15, sang=1.0))
    for i in range(3): cua_so(1.0 + i * 0.6, WY + 1.5, 1.6 + (i % 2) * 0.5, 0.3, 0.4, -1, sang='#ffcf7a')
    # bảng thực đơn có khung gỗ, áp phích, lịch, đồng hồ
    hop((-1.7, WY - 0.14, 2.45), (1.4, 0.04, 0.88), mat('#1e4a3a', 0.85, 0.08)); hop((-1.7, WY - 0.12, 2.45), (1.52, 0.05, 1.0), go_sam, vat=0.015)
    chu('FRIED CHICKEN', (-1.7, WY - 0.17, 2.68), 0.17, mat('#ffe27a', 0.5, sang=1.2)); chu('1 PIECE ...... 90', (-1.7, WY - 0.17, 2.42), 0.09, mat('#ffffff', 0.5, sang=0.8)); chu('PARTY BUCKET .. 900', (-1.7, WY - 0.17, 2.24), 0.09, mat('#ffffff', 0.5, sang=0.8))
    hop((-0.3, WY - 0.13, 2.05), (0.6, 0.02, 0.8), mat('#2a6ad8', 0.6, 0.05)); hop((-0.3, WY - 0.12, 2.05), (0.66, 0.03, 0.86), go_sam, vat=0.01)
    chu('HOT!', (-0.3, WY - 0.16, 2.25), 0.16, mat('#ffd84a', 0.5, sang=0.8)); xo_ga(-0.3, WY - 0.2, 1.75, 0.6)
    hop((0.35, WY - 0.13, 2.1), (0.34, 0.02, 0.44), mat('#ffffff', 0.7, 0.03)); hop((0.35, WY - 0.14, 2.27), (0.34, 0.02, 0.1), mat(DO, 0.5)); chu('24', (0.35, WY - 0.16, 2.05), 0.18, mat('#1a1a1a', 0.5))
    mo_hinh('wall_clock', (2.75, WY - 0.11, 2.55), k=1.0)
    # kệ gỗ với xô gà (cảnh "bán hết" thì kệ trống)
    mo_hinh('Shelf_01', (XL + 0.45, 1.6, 0), rz=-math.pi / 2, k=0.9)
    if mood != 'le_hoi':
        for z in (0.98, 1.43):
            for yy in (1.3, 1.6, 1.9): xo_ga(XL + 0.35, yy, z, 0.55)
    # nồi chiên thép + hơi nước
    hop((2.4, 2.35, 0.5), (0.9, 0.6, 1.0), mat('#c8ccd4', 0.25, 0.04, kim=0.85), vat=0.03); hop((2.4, 2.35, 1.02), (0.74, 0.44, 0.04), mat('#e8a83a', 0.15, 0.15, sang=1.2))
    for dx in (-0.18, 0.18): hop((2.4 + dx, 2.3, 1.12), (0.28, 0.3, 0.12), mat('#9aa0a8', 0.3, kim=0.9), vat=0.01); tru((2.4 + dx, 2.1, 1.16), (2.4 + dx, 1.95, 1.25), 0.012, mat('#2a2a2a', 0.5))
    khoi((2.4, 2.35, 1.15), f0, f1, 7, '#ffffff', 1.2, 4, 0.1)
    # quầy: thân men trắng có tấm sọc đỏ, mặt gỗ bóng, chân đá đen
    for i in range(10): hop((-1.8 + i * 0.4, -0.555, 0.52), (0.36, 0.05, 0.86), mat(DO if i % 2 == 0 else TRANG, 0.25, 0.05, bong=True), vat=0.015)
    hop((0, -0.2, 0.5), (4.0, 0.7, 1.0), mat(TRANG, 0.35, 0.04), vat=0.02)
    hop((0, -0.25, 1.03), (4.2, 0.86, 0.07), pbr('brown_planks_05', 1.4, don='#c88a4a', pha=0.45, bong=0.6), vat=0.025)
    hop((0, -0.57, 0.05), (4.0, 0.06, 0.1), mat('#2a2226', 0.4), vat=0.01)
    mo_hinh('CashRegister_01', (1.25, -0.2, 1.065), k=0.9)
    hop((-0.75, -0.35, 1.13), (0.2, 0.12, 0.14), mat('#d0d4dc', 0.2, kim=1.0), vat=0.015); hop((-0.75, -0.35, 1.2), (0.16, 0.04, 0.08), mat('#ffffff', 0.8), vat=0.01)
    for xx in (-2.3, -1.7): mo_hinh('bar_chair_round_01', (xx, -1.0, 0), k=1.0)
    mo_hinh('potted_plant_02', (XR - 0.45, -2.6, 0), k=1.1)
    day_den(XL + 0.25, XR - 0.25, WY - 0.2, 3.0, 24, f0, f1, 0.12, 7)
    sang_ = {'am': (1.0, '#ffdcb0'), 'lanh': (0.45, '#cfe0ff'), 'hoang_hon': (0.8, '#ffc890'), 'le_hoi': (1.3, '#ffe2c0')}[mood]
    dens = []
    for x in (-0.9, 1.0):
        mo_hinh('hanging_industrial_lamp', (x, 0.0, TR), k=0.75); z = TR - 1.34 * 0.75
        cau((x, 0.0, z + 0.06), (0.05, 0.05, 0.06), mat('#fff0c0', 0.3, sang=15 * sang_[0]))
        dens.append(den('POINT', (x, 0.0, z), mau=sang_[1], w=350 * sang_[0], kt=0.1))
    if mood == 'lanh': nhap_nhay(dens[1], f0, f1, 20, 260, 6, 9); dens[0].data.energy = 0
    den('AREA', (0, -3.5, TR - 0.1), (0, 0, 0.5), mau={'am': '#fff0dc', 'lanh': '#a8c0e8', 'hoang_hon': '#ffb890', 'le_hoi': '#fff2e0'}[mood], w=500 * sang_[0], kt=4)
    if mood == 'hoang_hon': den('AREA', (1.6, WY + 0.6, 2.0), (0, -2, 0.8), mau='#ff8a50', w=900, kt=1.6)
    else: den('AREA', (1.6, WY + 0.6, 2.0), (0.5, -1, 0.8), mau='#6a8aff', w=200, kt=1.6)
    return {}

def pho_1970(f0, f1):
    """Phố Tokyo 1970 giữa trưa 25/12, trời xanh đậm kiểu vẽ: nhà có cửa sổ khung, mái hiên, biển hiệu, đèn lồng gỗ, ghế, thùng gỗ,
    cột điện, xe tròn chạy qua; cuối phố là tấm lịch lớn DEC 25 — WORK."""
    troi('ngay', 1.0)
    hop((0, 10, -0.1), (40, 50, 0.2), pbr('asphalt_snow', 0.3, don='#6a6670', pha=0.4))
    for x in (-3.3, 3.4): hop((x, 10, 0.08), (2.2 if x < 0 else 2.0, 50, 0.16), pbr('painted_plaster_wall', 0.8, don='#cfc6b6', pha=0.3), vat=0.02)
    for x in (-2.18, 2.38): hop((x, 10, 0.08), (0.12, 50, 0.17), mat('#e8e2d6', 0.6), vat=0.02)
    for y in range(-6, 34, 4): hop((0, y, 0.002), (0.15, 1.8, 0.01), mat('#f4efe2', 0.6), col=KM)
    TUONG = ['#e8b4a0', '#a8c8d8', '#f2d58a', '#b8d4a8', '#e0a8b8', '#d8c0a0', '#a8b0d8', '#f0c8a0']
    BIEN = [('RAMEN', '#c0353a'), ('CAMERA', '#2f6aa5'), ('TOBACCO', '#3a7a4a'), ('BANK', '#7a4a2a'), ('BOOKS', '#3a3f6a'), ('TOYS', '#e8a33a'), ('TEA', '#4a5a3a'), ('RADIO', '#8a3a6a')]
    for side, xm in ((-1, -5.2), (1, 5.4)):
        y = -6.0; h_ = 2 if side < 0 else -2
        for i in range(8):
            w = 3.2 if i % 2 else 3.6; h = 6.5 + (i * 7 % 3) * 1.2; cy = y + w / 2; mx = xm - side * 0.8
            nha(mx, cy, w, h, TUONG[(i + (side > 0) * 3) % 8], huong=h_, sang_p=0.0, tex='painted_brick' if i % 3 == 0 else 'painted_plaster_wall', seed=i + 10 * (side > 0))
            ten, mau = BIEN[(i * 3 + (side > 0)) % 8]
            hop((mx - side * 0.05, cy, 2.45), (0.1, w * 0.75, 0.55), mat(mau, 0.35, 0.08), vat=0.02)
            chu(ten, (mx - side * 0.12, cy, 2.43), 0.3, mat('#fff6d8', 0.5, sang=0.3), rz=-side * math.pi / 2)
            # cửa hàng tầng trệt: kính + mái hiên nhỏ
            hop((mx - side * 0.02, cy, 1.05), (0.04, w * 0.7, 1.6), mat('#2a3a5a', 0.05, 0.05, bong=True))
            for dy in (-w * 0.35, w * 0.35): hop((mx - side * 0.05, cy + dy, 1.05), (0.08, 0.08, 1.7), mat('#efe6d8', 0.5), vat=0.01)
            if i % 2 == 0: mo_hinh('wooden_lantern_01', (mx - side * 0.25, cy - w * 0.38, 1.9), k=1.0)
            y += w
        mo_hinh('painted_wooden_bench', (xm - side * 1.6, 3.0, 0.16), rz=side * math.pi / 2, k=1.0)
        mo_hinh('wooden_crate_01', (xm - side * 1.4, 8.0, 0.16), rz=0.3, k=1.0)
    mo_hinh('fire_hydrant', (-2.6, 1.0, 0.16), rz=math.pi / 2, k=1.0)
    # lịch lớn cuối phố
    nha(0.3, 27.5, 8, 9, '#a8b0d8', -1, sang_p=0.0, seed=99)
    hop((0.4, 27.3, 6.0), (4.2, 0.3, 4.2), mat('#ffffff', 0.6, 0.04), vat=0.05); hop((0.4, 27.12, 7.55), (4.2, 0.06, 1.1), mat(DO, 0.4))
    chu('DEC', (0.4, 27.05, 7.5), 0.8, mat('#ffffff', 0.5, sang=0.4)); chu('25', (0.4, 27.1, 5.9), 2.2, mat('#1a1a1a', 0.5))
    chu('WORK', (0.6, 27.0, 4.7), 1.0, mat('#e02020', 0.4, sang=0.6)).rotation_euler = (math.pi / 2, -0.15, 0)
    for x in (-2.0, 2.2):
        for y in range(2, 30, 9): tru((x, y, 0), (x, y, 5.5), 0.08, pbr('brown_planks_05', 1.0, don='#7a6a5a', pha=0.3)); tru((x - 0.5, y, 5.2), (x + 0.5, y, 5.2), 0.04, mat('#6a5a4a', 0.7))
    for x in (-2.4, -1.6, 1.8, 2.6): tru((x, -6, 5.15), (x, 30, 5.05), 0.007, mat('#1a1a1a', 0.7), v=6)
    xe_hoi(-12, 4.5, '#e8c84a', 0.0, [(f0, -12), (f1, 12)]); xe_hoi(14, 8.0, '#3a9ad8', math.pi, [(f0, 14), (f1, -10)])
    den('SUN', (0, 0, 10), (2, 4, 0), mau='#fff2d8', w=4.5, kt=0.03)
    return {}

def phong_khach(f0, f1, mood='tv'):
    """Phòng khách 1974: chiếu tatami thật, tường vữa, trần ván, chân tường; cửa shoji giấy phát sáng; TV gỗ cổ (mô hình) trên tủ thấp,
    màn hình là quảng cáo nhấp nháy; bàn kotatsu phủ chăn, gối, ghế bành, cây thông, đồng hồ, dây giấy trang trí."""
    troi('dem', 0.3)
    WY = 2.0
    hop((0, 0, -0.05), (7, 7, 0.1), pbr('tatami_mat', 0.9, don='#d8cf8a', pha=0.5))
    vu = pbr('clay_plaster', 0.6, don='#f2d8a8', pha=0.2)
    hop((0, WY, 1.4), (7, 0.15, 2.8), vu); hop((-3.0, 0, 1.4), (0.15, 7, 2.8), vu); hop((3.0, 0, 1.4), (0.15, 7, 2.8), vu)
    hop((0, 0, 2.85), (7, 7, 0.1), pbr('brown_planks_05', 1.0, don='#c89a6a', pha=0.4))
    go = mat('#6a3a1e', 0.45, 0.12)
    for c, kt in [((0, WY - 0.09, 0.06), (6.0, 0.04, 0.12)), ((-2.93, 0, 0.06), (0.04, 6, 0.12)), ((0, WY - 0.09, 2.74), (6.0, 0.06, 0.1)), ((0, WY - 0.09, 2.1), (6.0, 0.04, 0.05))]: hop(c, kt, go, vat=0.005)
    hop((1.2, WY - 0.08, 1.35), (1.9, 0.02, 1.6), mat('#eef2fa', 0.9, 0.04, sang=0.9 if mood == 'tv' else 1.4))   # giấy shoji phát sáng
    for i in range(7): hop((0.25 + i * 0.32, WY - 0.1, 1.35), (0.03, 0.03, 1.65), go, vat=0.003)
    for j in range(6): hop((1.2, WY - 0.1, 0.6 + j * 0.3), (1.95, 0.03, 0.03), go, vat=0.003)
    hop((1.2, WY - 0.08, 1.35), (2.05, 0.08, 1.75), go, vat=0.01)
    # tủ thấp + TV gỗ cổ (Poly Haven), màn hình là quảng cáo, nhấp nháy
    hop((-1.6, 1.4, 0.28), (1.3, 0.55, 0.56), pbr('brown_planks_05', 1.6, don='#6a3a1e', pha=0.4, bong=0.4), vat=0.02)
    K = 1.7; tx, ty, tz = -1.6, 1.4, 0.56
    mo_hinh('Television_01', (tx, ty, tz), k=K)
    man = tam((tx - 0.10 * K, ty - 0.213 * K, tz + 0.21 * K), (0.34 * K, 0.255 * K), mat_anh(os.path.join(GOC, 'stills', 's14', 'the', 'manTV_crop.png'), 1.6))
    em = man.data.materials[0].node_tree.nodes['Emission']; r = random.Random(4); f = f0
    while f <= f1: em.inputs['Strength'].default_value = r.uniform(1.3, 1.9); em.inputs['Strength'].keyframe_insert('default_value', frame=f); f += r.randint(2, 5)
    mo_hinh('mantel_clock_01', (tx + 0.55, ty, 0.56), k=1.2)
    tv = den('AREA', (tx - 0.1, 0.5, 1.0), (0.5, -1.2, 1.0), mau='#5a9aff', w=260 if mood == 'tv' else 40, kt=0.6)
    nhap_nhay(tv, f0, f1, 200 if mood == 'tv' else 30, 320 if mood == 'tv' else 50, 4, 3)
    # kotatsu: chăn đỏ hoa văn + mặt bàn gỗ, xô gà và chén trà
    hop((0.4, -0.9, 0.2), (1.25, 1.05, 0.4), mat('#c8503a', 0.95, 0.22), vat=0.06)
    mo_hinh('chinese_tea_table', (0.4, -0.9, 0.0), k=1.08)
    xo_ga(0.55, -0.9, 0.54, 0.9); tru((0.1, -0.95, 0.54), (0.1, -0.95, 0.62), 0.05, mat('#f6f1e6', 0.3)); tru((0.25, -0.72, 0.54), (0.25, -0.72, 0.61), 0.045, mat('#3a7a5a', 0.3))
    mo_hinh('throw_pillows_01', (-0.6, -1.55, 0), rz=0.25, k=0.85)
    mo_hinh('ArmChair_01', (2.3, -0.5, 0), rz=math.radians(-120), k=1.0)
    mo_hinh('potted_plant_01', (-2.5, 1.5, 0), k=0.85)
    cay_thong(2.4, 1.45, 1.0)
    mo_hinh('wall_clock', (-0.2, WY - 0.09, 2.3), k=1.0)
    day_den(-2.8, 2.8, WY - 0.12, 2.6, 22, f0, f1, 0.1, 5)
    if mood == 'yes': den('AREA', (0.3, -1.5, 2.7), (0.3, 0.3, 0), mau='#ffb070', w=900, kt=3); den('POINT', (2.5, 1.2, 1.2), mau='#ff6aa0', w=200, kt=0.5)
    else: den('AREA', (0.3, -1.5, 2.7), (0.3, 0.3, 0), mau='#4a5aa0', w=260, kt=3); den('AREA', (-1.0, -2.5, 1.8), (-1.2, 0.5, 1.0), mau='#6a7ac0', w=120, kt=2)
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
