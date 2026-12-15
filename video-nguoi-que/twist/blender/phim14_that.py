# Phim 14 — thế giới 3D "thật" (Cycles, vật liệu PBR Poly Haven, đèn thật) + người que 2D phẳng (thẻ PNG) kiểu Ricks Clips.
# Thẻ: node chup14.mjs the:<tên>  → stills/s14/the/<tên>.png ; vật liệu: python3 tai-vat-lieu.py 
# mô hình: python3 tai-mo-hinh.py CashRegister_01 Shelf_01 hanging_industrial_lamp chinese_tea_table throw_pillows_01 potted_plant_01 (street_lamp_01 đã có)
# Chạy: CANH=s07 OUT=stills/s14/real_07.png blender -b -P blender/phim14_that.py   (VIEN=1: thêm viền mực mảnh)
import bpy, os, math, random
from mathutils import Vector

D = os.path.dirname(os.path.abspath(__file__)); GOC = os.path.join(D, '..')
bpy.ops.wm.read_factory_settings(use_empty=True)
exec(open(os.path.join(D, 'tuongthich.py')).read())
sc = bpy.context.scene
CANH = os.environ.get('CANH', 's07'); OUT = os.path.abspath(os.environ.get('OUT', os.path.join(GOC, 'stills', 's14', 'real_%s.png' % CANH[1:])))
THE_DIR = os.path.join(GOC, 'stills', 's14', 'the'); TAI = os.path.join(GOC, 'web', 'tai-san')
random.seed(11)

# ---------- vật liệu ----------
def _nt(m):
    m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    return nt.nodes, nt.links

def pbr(ten, co=1.0, tint=None, rough_k=1.0, coat=0.0, don=None):
    """Vật liệu ảnh Poly Haven (màu, pháp tuyến, độ nhám), chiếu hộp theo toạ độ vật thể."""
    m = bpy.data.materials.new(ten); N, L = _nt(m)
    b = N.new('ShaderNodeBsdfPrincipled'); o = N.new('ShaderNodeOutputMaterial'); L.new(b.outputs[0], o.inputs[0])
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (co, co, co); L.new(tc.outputs['Object'], mp.inputs[0])
    def anh(duoi, mau=True):
        t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(TAI, f'{ten}_{duoi}.jpg'), check_existing=True)
        if not mau: t.image.colorspace_settings.name = 'Non-Color'
        t.projection = 'BOX'; t.projection_blend = 0.25; L.new(mp.outputs[0], t.inputs[0]); return t
    cm = anh('mau'); out = cm.outputs['Color']
    if tint:
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1.0
        L.new(out, mx.inputs[6]); mx.inputs[7].default_value = (*tint, 1); out = mx.outputs[2]
    if don:   # màu đơn sạch, chỉ giữ 15% vân ảnh
        mx2 = N.new('ShaderNodeMix'); mx2.data_type = 'RGBA'; mx2.inputs[0].default_value = 0.15; mx2.inputs[6].default_value = (*don, 1); L.new(out, mx2.inputs[7]); out = mx2.outputs[2]
    L.new(out, b.inputs['Base Color'])
    if os.path.exists(os.path.join(TAI, f'{ten}_nham.jpg')):
        r = anh('nham', False); mr = N.new('ShaderNodeMath'); mr.operation = 'MULTIPLY'; mr.inputs[1].default_value = rough_k
        L.new(r.outputs['Color'], mr.inputs[0]); L.new(mr.outputs[0], b.inputs['Roughness'])
    if os.path.exists(os.path.join(TAI, f'{ten}_phap.jpg')):
        n = anh('phap', False); nm = N.new('ShaderNodeNormalMap'); L.new(n.outputs['Color'], nm.inputs['Color']); L.new(nm.outputs[0], b.inputs['Normal'])
    if coat: b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = 0.08
    return m

_c = {}
def mau(col, rough=0.5, metal=0.0, coat=0.0, trans=0.0, ss=0.0):
    k = (tuple(col), rough, metal, coat, trans, ss)
    if k in _c: return _c[k]
    m = bpy.data.materials.new('m'); N, L = _nt(m)
    b = N.new('ShaderNodeBsdfPrincipled'); o = N.new('ShaderNodeOutputMaterial'); L.new(b.outputs[0], o.inputs[0])
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if coat: b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = 0.05
    if trans: b.inputs['Transmission Weight'].default_value = trans; b.inputs['IOR'].default_value = 1.45
    if ss: b.inputs['Subsurface Weight'].default_value = ss; b.inputs['Subsurface Radius'].default_value = (0.6, 0.6, 0.8); b.inputs['Subsurface Scale'].default_value = 0.05
    _c[k] = m; return m

def phat(col, manh=3.0):
    m = bpy.data.materials.new('phat'); N, L = _nt(m)
    e = N.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (*col, 1); e.inputs['Strength'].default_value = manh
    o = N.new('ShaderNodeOutputMaterial'); L.new(e.outputs[0], o.inputs[0]); return m

KINH = None
def kinh():
    global KINH
    if KINH is None: KINH = mau((0.9, 0.95, 1.0), 0.02, trans=1.0)
    return KINH

# ---------- hình khối ----------
def _gan(o, m, vat=0.0):
    o.data.materials.append(m)
    if vat > 0:
        bv = o.modifiers.new('bv', 'BEVEL'); bv.width = vat; bv.segments = 3; bv.limit_method = 'ANGLE'
        try: o.data.shade_smooth_by_angle(angle=math.radians(40))
        except Exception: pass
    return o
def hop(c, kt, m, vat=0.01, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=c, rotation=rot); o = bpy.context.object; o.scale = kt
    bpy.ops.object.transform_apply(scale=True); return _gan(o, m, vat)
def tru(p1, p2, r, m, r2=None, v=32):
    p1, p2 = Vector(p1), Vector(p2); d = p2 - p1
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d.length, location=(p1 + p2) / 2, vertices=v)
    else: bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=d.length, location=(p1 + p2) / 2, vertices=v)
    o = bpy.context.object; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Z', 'Y')
    o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def cau(c, s, m):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=c, segments=24, ring_count=12); o = bpy.context.object; o.scale = s
    o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def chu(txt, c, kt, m, rot=(math.pi / 2, 0, 0), day=0.01):
    bpy.ops.object.text_add(location=c, rotation=rot); o = bpy.context.object; o.data.body = txt; o.data.size = kt
    o.data.align_x = 'CENTER'; o.data.align_y = 'CENTER'; o.data.extrude = day; o.data.materials.append(m); return o
def mo_hinh(ten, c, rz=0.0, k=1.0):
    truoc = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(GOC, 'mo-hinh', ten, ten + '.gltf'))
    moi = [o for o in bpy.data.objects if o not in truoc]
    bpy.ops.object.empty_add(location=c); r = bpy.context.object; r.rotation_euler = (0, 0, rz); r.scale = (k, k, k)
    for o in moi:
        if o.parent is None: o.parent = r
    return r

# ---------- thẻ người que (phẳng, không bị ánh sáng cảnh làm tối) ----------
MPX = 1.7 / (9.3 * 170); TW, TH, DAY = 1080 * MPX, 1920 * MPX, 40 * MPX
def _mat_the(anh):
    m = bpy.data.materials.new('the'); N, L = _nt(m)
    tx = N.new('ShaderNodeTexImage'); tx.image = anh; tx.interpolation = 'Cubic'
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1.0
    L.new(tx.outputs['Color'], mx.inputs[6]); mx.inputs[7].default_value = (1.0, 0.975, 0.94, 1)   # ám ấm rất nhẹ cho hợp cảnh
    em = N.new('ShaderNodeEmission'); L.new(mx.outputs[2], em.inputs['Color'])
    tr = N.new('ShaderNodeBsdfTransparent'); ms = N.new('ShaderNodeMixShader')
    L.new(tx.outputs['Alpha'], ms.inputs[0]); L.new(tr.outputs[0], ms.inputs[1]); L.new(em.outputs[0], ms.inputs[2])
    o = N.new('ShaderNodeOutputMaterial'); L.new(ms.outputs[0], o.inputs[0]); return m
BONG = None
def _mat_bong():
    m = bpy.data.materials.new('bong'); N, L = _nt(m)
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (2, 2, 2); L.new(tc.outputs['Object'], mp.inputs[0])
    gr = N.new('ShaderNodeTexGradient'); gr.gradient_type = 'QUADRATIC_SPHERE'; L.new(mp.outputs[0], gr.inputs[0])
    ra = N.new('ShaderNodeMath'); ra.operation = 'MULTIPLY'; ra.inputs[1].default_value = 0.6; L.new(gr.outputs['Fac'], ra.inputs[0])
    df = N.new('ShaderNodeBsdfDiffuse'); df.inputs['Color'].default_value = (0.0, 0.0, 0.0, 1)
    tr = N.new('ShaderNodeBsdfTransparent'); ms = N.new('ShaderNodeMixShader')
    L.new(ra.outputs[0], ms.inputs[0]); L.new(tr.outputs[0], ms.inputs[1]); L.new(df.outputs[0], ms.inputs[2])
    o = N.new('ShaderNodeOutputMaterial'); L.new(ms.outputs[0], o.inputs[0]); return m
def the(ten, x, y, z0=0.0, k=1.0, bong=True):
    global BONG
    anh = bpy.data.images.load(os.path.join(THE_DIR, ten + '.png')); anh.alpha_mode = 'STRAIGHT'
    bpy.ops.mesh.primitive_plane_add(size=1, location=(x, y, z0 + TH * k / 2 - DAY * k)); o = bpy.context.object
    o.scale = (TW * k, TH * k, 1); d = sc.camera.location - Vector((x, y, 0)); o.rotation_euler = (math.pi / 2, 0, math.atan2(d.x, -d.y))
    o.data.materials.append(_mat_the(anh))
    try: o.visible_glossy = False; o.visible_diffuse = False   # không phản chiếu / không hắt màu lên cảnh, vẫn đổ bóng
    except Exception: pass
    if bong:
        if BONG is None: BONG = _mat_bong()
        bpy.ops.mesh.primitive_plane_add(size=1, location=(x, y, z0 + 0.003)); b = bpy.context.object; b.scale = (0.8 * k, 0.36 * k, 1); b.data.materials.append(BONG)
    return o

def may_quay(vt, nhin, lens, dof=None, f=2.0):
    bpy.ops.object.camera_add(location=vt); cam = bpy.context.object; sc.camera = cam
    dd = Vector(nhin) - Vector(vt); cam.rotation_mode = 'QUATERNION'; cam.rotation_quaternion = dd.to_track_quat('-Z', 'Y'); cam.data.lens = lens; cam.data.clip_end = 200
    if dof: cam.data.dof.use_dof = True; cam.data.dof.focus_distance = (Vector(dof) - Vector(vt)).length; cam.data.dof.aperture_fstop = f
    return cam

def den(kieu, vt, nhin=None, mau_=(1, 1, 1), w=100, kt=0.5):
    bpy.ops.object.light_add(type=kieu, location=vt); l = bpy.context.object; l.data.color = mau_; l.data.energy = w
    if kieu == 'AREA': l.data.size = kt
    elif kieu in ('POINT', 'SPOT'): l.data.shadow_soft_size = kt
    elif kieu == 'SUN': l.data.angle = kt
    if nhin: dd = Vector(nhin) - Vector(vt); l.rotation_mode = 'QUATERNION'; l.rotation_quaternion = dd.to_track_quat('-Z', 'Y')
    try: l.visible_camera = False; l.visible_transmission = False; l.visible_glossy = kieu != 'AREA' or w < 100
    except Exception: pass
    return l

def the_gioi(col, manh):
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (*col, 1); bg.inputs['Strength'].default_value = manh

def troi_ve(y=22, x=0, ngay=False):
    bpy.ops.mesh.primitive_plane_add(size=70, location=(x, y, 12), rotation=(math.pi / 2, 0, 0)); bt = bpy.context.object
    m = bpy.data.materials.new('troi'); N, L = _nt(m); tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sp.inputs[0])
    cr = N.new('ShaderNodeValToRGB'); L.new(sp.outputs[1], cr.inputs[0]); el = cr.color_ramp.elements
    if ngay: el[0].position = 0.33; el[0].color = (0.74, 0.92, 1.0, 1); el[1].position = 0.6; el[1].color = (0.03, 0.22, 0.75, 1); e = el.new(0.42); e.color = (0.25, 0.6, 1.0, 1)
    else: el[0].position = 0.36; el[0].color = (0.35, 0.28, 0.6, 1); el[1].position = 0.62; el[1].color = (0.012, 0.03, 0.16, 1); e = el.new(0.45); e.color = (0.07, 0.1, 0.38, 1)
    em = N.new('ShaderNodeEmission'); L.new(cr.outputs[0], em.inputs['Color']); em.inputs['Strength'].default_value = 1.0
    o = N.new('ShaderNodeOutputMaterial'); L.new(em.outputs[0], o.inputs[0]); bt.data.materials.append(m)
    try: bt.visible_diffuse = False; bt.visible_glossy = True
    except Exception: pass

def tuyet_roi(n, x0, x1, y0, y1, z1=4.5):
    m = mau((1, 1, 1), 0.4); bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=10, ring_count=6, location=(0, 0, -9)); goc = bpy.context.object; goc.data.materials.append(m)
    bpy.ops.object.shade_smooth()
    for i in range(n):
        b = goc.copy(); bpy.context.collection.objects.link(b); s = random.uniform(0.006, 0.013)
        b.location = (random.uniform(x0, x1), random.uniform(y0, y1), random.uniform(0.15, z1)); b.scale = (s, s, s)
        try: b.visible_shadow = False
        except Exception: pass

# ---------- đạo cụ ----------
def xo_ga(x, y, z, k=1.0, rz=0.0):
    """Xô gà rán sọc đỏ trắng (chung, không logo) có gà giòn ló lên."""
    bpy.ops.mesh.primitive_cone_add(radius1=0.105 * k, radius2=0.14 * k, depth=0.25 * k, location=(x, y, z + 0.125 * k), vertices=48); o = bpy.context.object
    m = bpy.data.materials.new('soc'); N, L = _nt(m); tc = N.new('ShaderNodeTexCoord'); g_ = N.new('ShaderNodeTexGradient'); g_.gradient_type = 'RADIAL'
    L.new(tc.outputs['Object'], g_.inputs[0]); m1 = N.new('ShaderNodeMath'); m1.operation = 'MULTIPLY'; m1.inputs[1].default_value = 14; L.new(g_.outputs['Fac'], m1.inputs[0])
    m2 = N.new('ShaderNodeMath'); m2.operation = 'MODULO'; m2.inputs[1].default_value = 2; L.new(m1.outputs[0], m2.inputs[0])
    m3 = N.new('ShaderNodeMath'); m3.operation = 'GREATER_THAN'; m3.inputs[1].default_value = 1; L.new(m2.outputs[0], m3.inputs[0])
    mi = N.new('ShaderNodeMix'); mi.data_type = 'RGBA'; L.new(m3.outputs[0], mi.inputs[0]); mi.inputs[6].default_value = (0.8, 0.04, 0.05, 1); mi.inputs[7].default_value = (0.95, 0.94, 0.9, 1)
    b = N.new('ShaderNodeBsdfPrincipled'); b.inputs['Roughness'].default_value = 0.35; L.new(mi.outputs[2], b.inputs['Base Color'])
    oo = N.new('ShaderNodeOutputMaterial'); L.new(b.outputs[0], oo.inputs[0]); o.data.materials.append(m); bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_torus_add(location=(x, y, z + 0.25 * k), major_radius=0.14 * k, minor_radius=0.008 * k); bpy.context.object.data.materials.append(mau((0.95, 0.94, 0.9), 0.4))
    ga = GA()
    for dx, dy, dz, s in [(-0.05, 0.02, 0.27, 0.075), (0.055, -0.02, 0.28, 0.07), (0.0, 0.05, 0.3, 0.08), (0.02, -0.05, 0.265, 0.06)]:
        c = cau((x + dx * k, y + dy * k, z + dz * k), (s * k, s * 0.85 * k, s * 1.15 * k), ga); c.rotation_euler = (random.uniform(-0.5, 0.5), random.uniform(-0.5, 0.5), 0)
_GA = None
def GA():
    """Vỏ gà rán: màu vàng nâu, mặt sần giòn (nhiễu + bump), hơi bóng dầu."""
    global _GA
    if _GA: return _GA
    m = bpy.data.materials.new('ga'); N, L = _nt(m); b = N.new('ShaderNodeBsdfPrincipled'); o = N.new('ShaderNodeOutputMaterial'); L.new(b.outputs[0], o.inputs[0])
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 60; nz.inputs['Detail'].default_value = 6
    cr = N.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (0.55, 0.22, 0.04, 1); cr.color_ramp.elements[1].color = (0.95, 0.6, 0.2, 1)
    L.new(nz.outputs['Fac'], cr.inputs[0]); L.new(cr.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = 0.38
    bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = 0.6; L.new(nz.outputs['Fac'], bu.inputs['Height']); L.new(bu.outputs[0], b.inputs['Normal'])
    _GA = m; return m

def den_treo(x, y, tran):
    r = mo_hinh('hanging_industrial_lamp', (x, y, tran), k=0.75)
    z = tran - 1.34 * 0.75
    cau((x, y, z + 0.06), (0.05, 0.05, 0.06), phat((1.0, 0.85, 0.6), 25))
    den('POINT', (x, y, z + 0.02), mau_=(1.0, 0.74, 0.48), w=240, kt=0.06)

def day_den(x0, x1, y, z, n=14):
    tru((x0, y, z), (x1, y, z), 0.006, mau((0.1, 0.25, 0.12), 0.6))
    cols = [(1.0, 0.2, 0.15), (1.0, 0.8, 0.2), (0.2, 0.5, 1.0), (0.2, 0.9, 0.4)]
    for i in range(n):
        t = i / (n - 1); cau((x0 + (x1 - x0) * t, y, z - 0.03 - 0.06 * math.sin(math.pi * t * 3 % math.pi)), (0.018, 0.018, 0.026), phat(cols[i % 4], 8))

def cay_thong(x, y, k=1.0):
    xanh = mau((0.05, 0.3, 0.12), 0.7)
    for i, (z, r) in enumerate([(0.25, 0.42), (0.6, 0.33), (0.92, 0.24)]): tru((x, y, z * k), (x, y, (z + 0.45) * k), r * k, xanh, r2=0.02 * k)
    hop((x, y, 0.12 * k), (0.22 * k, 0.22 * k, 0.24 * k), mau((0.5, 0.25, 0.12), 0.6), vat=0.01)
    cols = [(1.0, 0.2, 0.15), (1.0, 0.8, 0.2), (0.2, 0.5, 1.0), (1, 1, 1)]
    for i in range(26):
        h = random.uniform(0.3, 1.25); r = (0.42 - (h - 0.25) * 0.3) * k * 0.85; a = random.uniform(0, 6.28)
        cau((x + math.cos(a) * r, y + math.sin(a) * r, h * k), (0.016 * k,) * 3, phat(cols[i % 4], 10))
    cau((x, y, 1.4 * k), (0.05 * k,) * 3, phat((1.0, 0.85, 0.3), 12))

# ---------- tiệm gà (phòng kín) ----------
def tiem(sold_out=False, ke_trong=False):
    tran = 3.1; WY = 2.6; XL, XR = -3.0, 3.0
    san = pbr('wood_floor', 0.7, rough_k=0.8)
    hop((0, -1.0, -0.05), (6.2, 7.4, 0.1), san, vat=0)
    tuong = pbr('painted_plaster_wall', 0.5, tint=(1.0, 0.9, 0.7), don=(0.93, 0.78, 0.55))
    op = pbr('brown_planks_05', 0.9, tint=(1.0, 0.85, 0.7), coat=0.3)
    # tường sau có lỗ cửa sổ (x 0.7..2.1, z 1.1..2.4)
    for c, kt in [((-1.15, WY, tran / 2), (3.7, 0.15, tran)), ((2.55, WY, tran / 2), (0.9, 0.15, tran)), ((1.4, WY, 0.55), (1.4, 0.15, 1.1)), ((1.4, WY, 2.75), (1.4, 0.15, 0.7))]:
        hop(c, kt, tuong, vat=0)
    hop((XL, -1.0, tran / 2), (0.15, 7.4, tran), tuong, vat=0); hop((XR, -1.0, tran / 2), (0.15, 7.4, tran), tuong, vat=0)
    hop((0, -1.0, tran + 0.05), (6.2, 7.4, 0.1), mau((0.95, 0.92, 0.85), 0.8), vat=0)
    # ốp gỗ chân tường + nẹp đỏ
    for c, kt in [((-0.75, WY - 0.09, 0.5), (4.5, 0.04, 1.0)), ((XL + 0.09, -1.0, 0.5), (0.04, 7.2, 1.0)), ((XR - 0.09, -1.0, 0.5), (0.04, 7.2, 1.0))]:
        hop(c, kt, op, vat=0.003)
    do_ = mau((0.75, 0.05, 0.06), 0.3, coat=0.5)
    for c, kt in [((-0.75, WY - 0.11, 1.02), (4.5, 0.03, 0.05)), ((XL + 0.11, -1.0, 1.02), (0.03, 7.2, 0.05)), ((XR - 0.11, -1.0, 1.02), (0.03, 7.2, 0.05))]:
        hop(c, kt, do_, vat=0.005)
    # khung cửa sổ + kính + bậu
    go = mau((0.35, 0.18, 0.08), 0.45, coat=0.3)
    for c, kt in [((0.7, WY - 0.02, 1.75), (0.08, 0.2, 1.38)), ((2.1, WY - 0.02, 1.75), (0.08, 0.2, 1.38)), ((1.4, WY - 0.02, 2.42), (1.48, 0.2, 0.08)),
                  ((1.4, WY - 0.06, 1.08), (1.6, 0.3, 0.06)), ((1.4, WY - 0.02, 1.75), (0.04, 0.12, 1.3)), ((1.4, WY - 0.02, 1.8), (1.4, 0.12, 0.04))]:
        hop(c, kt, go, vat=0.008)
    hop((1.4, WY + 0.02, 1.75), (1.36, 0.01, 1.3), kinh(), vat=0)
    # ngoài cửa sổ: phố tuyết ban đêm
    hop((1.5, 8, -0.05), (16, 10, 0.1), pbr('snow_02', 0.5), vat=0)
    troi_ve(y=24)
    for i, (x, y, w, h, c) in enumerate([(-0.2, 6.5, 2.2, 5.5, (0.35, 0.3, 0.45)), (2.2, 7.5, 2.4, 4.0, (0.45, 0.28, 0.25)), (4.4, 6.2, 2.0, 6.0, (0.3, 0.38, 0.45))]):
        hop((x, y, h / 2), (w, 1.4, h), mau(c, 0.85), vat=0)
        for r in range(int(h // 0.9)):
            for k_ in range(int(w // 0.6)):
                if (r + k_ + i) % 3: hop((x - w / 2 + 0.35 + k_ * 0.6, y - 0.71, 0.7 + r * 0.9), (0.26, 0.02, 0.38), phat((1.0, 0.72, 0.38), 3.5), vat=0)
    tuyet_roi(160, 0.0, 3.5, 3.0, 6.0)
    den('AREA', (1.4, 3.6, 2.3), (1.0, 0.0, 1.2), mau_=(0.55, 0.65, 1.0), w=70, kt=1.4)   # ánh xanh lạnh qua cửa sổ
    # bảng thực đơn
    bx = -1.55
    hop((bx, WY - 0.1, 2.45), (1.25, 0.05, 0.8), mau((0.07, 0.24, 0.17), 0.85), vat=0.01); hop((bx, WY - 0.08, 2.45), (1.33, 0.04, 0.88), go, vat=0.01)
    chu('FRIED CHICKEN', (bx, WY - 0.135, 2.65), 0.15, phat((1.0, 0.8, 0.3), 1.6), day=0.003)
    chu('1 PIECE ........ 90 YEN', (bx, WY - 0.135, 2.43), 0.075, phat((0.95, 0.95, 0.92), 1.3), day=0.003)
    chu('PARTY BUCKET ... 900 YEN', (bx, WY - 0.135, 2.27), 0.075, phat((0.95, 0.95, 0.92), 1.3), day=0.003)
    # lịch DEC 24
    hop((0.15, WY - 0.09, 2.05), (0.32, 0.02, 0.4), mau((0.97, 0.96, 0.93), 0.7), vat=0.004); hop((0.15, WY - 0.1, 2.2), (0.32, 0.02, 0.1), mau((0.8, 0.05, 0.06), 0.5), vat=0.002)
    chu('DEC', (0.15, WY - 0.115, 2.2), 0.06, mau((1, 1, 1), 0.5), day=0.002); chu('24', (0.15, WY - 0.105, 2.02), 0.17, mau((0.08, 0.08, 0.08), 0.5), day=0.002)
    # kệ + xô gà
    mo_hinh('Shelf_01', (-2.4, WY - 0.08, 0), k=0.75)
    if not ke_trong:
        for z in (0.55, 1.05):
            for xx in (-2.62, -2.4, -2.18): xo_ga(xx, WY - 0.2, z, 0.55)
    if sold_out:
        hop((-2.4, WY - 0.24, 1.75), (0.7, 0.02, 0.26), mau((0.98, 0.98, 0.96), 0.5), vat=0.004, rot=(0, 0.08, 0))
        chu('SOLD OUT', (-2.4, WY - 0.26, 1.745), 0.11, mau((0.8, 0.04, 0.05), 0.4), day=0.004).rotation_euler = (math.pi / 2, 0.08, 0)
    # dây đèn Noel
    day_den(-2.9, 2.9, WY - 0.12, 2.98, 26)
    cay_thong(2.55, 1.9, 1.1)
    # quầy: thân men bóng sọc đỏ trắng + mặt gỗ
    _tq = set(bpy.data.objects)
    trang = mau((0.92, 0.9, 0.86), 0.22, coat=0.8); do2 = mau((0.78, 0.04, 0.05), 0.22, coat=0.8)
    for i in range(9):
        hop((-1.4 + i * 0.35, -0.55, 0.48), (0.35, 0.05, 0.92), do2 if i % 2 == 0 else trang, vat=0.006)
    hop((0, -0.2, 0.48), (3.15, 0.65, 0.92), trang, vat=0.005)
    hop((0, -0.22, 0.97), (3.35, 0.82, 0.06), pbr('brown_planks_05', 1.2, tint=(1.0, 0.85, 0.7), rough_k=0.6, coat=0.6), vat=0.01)
    hop((0, -0.6, 0.06), (3.2, 0.02, 0.12), mau((0.15, 0.08, 0.04), 0.6), vat=0.004)
    mo_hinh('CashRegister_01', (1.05, -0.1, 1.0), k=0.8)
    # hộp khăn giấy kim loại
    hop((-0.55, -0.35, 1.06), (0.16, 0.1, 0.12), mau((0.75, 0.76, 0.78), 0.25, metal=1.0), vat=0.01); hop((-0.55, -0.35, 1.13), (0.13, 0.02, 0.06), mau((0.98, 0.98, 0.98), 0.7), vat=0.002)
    if 'TRUOC' in globals(): TRUOC.update(o for o in bpy.data.objects if o not in _tq)
    # ghế đẩu quầy: chân kim loại, nệm đỏ
    for xx in (-2.3, 2.15):
        for a in range(4):
            ang = a * math.pi / 2 + 0.6; tru((xx + math.cos(ang) * 0.16, -0.95 + math.sin(ang) * 0.16, 0), (xx + math.cos(ang) * 0.1, -0.95 + math.sin(ang) * 0.1, 0.62), 0.012, mau((0.8, 0.8, 0.82), 0.2, metal=1.0))
        tru((xx, -0.95, 0.62), (xx, -0.95, 0.7), 0.17, mau((0.7, 0.05, 0.05), 0.4, coat=0.4))
    # giá treo áo + khăn quàng
    tru((-2.6, -2.4, 0), (-2.6, -2.4, 1.75), 0.018, go); tru((-2.6, -2.4, 1.7), (-2.4, -2.4, 1.78), 0.01, go); tru((-2.6, -2.4, 1.7), (-2.8, -2.4, 1.78), 0.01, go)
    hop((-2.45, -2.4, 1.5), (0.06, 0.05, 0.5), mau((0.85, 0.65, 0.1), 0.9), vat=0.01)
    # cây trồng chậu
    mo_hinh('potted_plant_01', (2.6, -2.2, 0), k=0.8)
    # đèn treo thật
    den_treo(-0.8, -0.1, tran); den_treo(0.9, -0.1, tran)
    den('AREA', (0, -2.2, 2.95), (0, -0.5, 0), mau_=(1.0, 0.88, 0.7), w=420, kt=3.0)   # đèn trần dịu
    the_gioi((0.05, 0.05, 0.08), 0.3)

def dien_thoai(x, y, z, rz=0.0):
    do_ = mau((0.8, 0.04, 0.05), 0.2, coat=0.8)
    hop((x, y, z + 0.05), (0.22, 0.18, 0.1), do_, vat=0.025, rot=(0, 0, rz)); tru((x, y - 0.06, z + 0.07), (x, y - 0.1, z + 0.07), 0.05, mau((0.95, 0.95, 0.93), 0.3))
    hop((x, y, z + 0.13), (0.28, 0.07, 0.05), do_, vat=0.02, rot=(0, 0, rz))
    chu('RING!', (x, y - 0.05, z + 0.4), 0.11, phat((1.0, 0.25, 0.2), 2.5), day=0.01)

# ---------- phố đêm trước tiệm ----------
def pho_dem():
    hop((0, 4, -0.05), (30, 30, 0.1), pbr('snow_02', 0.4, tint=(0.95, 0.97, 1.0)), vat=0)
    troi_ve(y=30)
    gach = pbr('painted_brick', 0.6, tint=(1.0, 0.9, 0.75))
    hop((1.0, 3.35, 2.1), (4.8, 0.4, 4.2), gach, vat=0)
    do_ = mau((0.75, 0.04, 0.05), 0.25, coat=0.7)
    hop((1.0, 3.07, 3.5), (4.0, 0.14, 0.72), do_, vat=0.02)
    chu('FRIED CHICKEN', (1.0, 2.99, 3.48), 0.42, phat((1.0, 0.8, 0.3), 4.0), day=0.03)
    vai = [mau((0.8, 0.04, 0.05), 0.75), mau((0.95, 0.94, 0.9), 0.75)]
    for i in range(14): hop((-0.95 + i * 0.3, 2.75, 2.82), (0.3, 0.75, 0.025), vai[i % 2], vat=0.004, rot=(0.4, 0, 0))
    # cửa kính sáng ấm + gà trong tủ
    hop((0.15, 3.18, 1.55), (2.3, 0.1, 1.55), phat((1.0, 0.75, 0.42), 2.2), vat=0)
    hop((0.15, 3.1, 1.55), (2.3, 0.01, 1.55), kinh(), vat=0)
    hop((0.15, 3.05, 0.76), (2.5, 0.3, 0.07), mau((0.35, 0.18, 0.08), 0.4, coat=0.4), vat=0.01)
    for xx in (-0.7, -0.25, 0.2, 0.65): xo_ga(xx, 3.0, 0.8, 0.9)
    hop((2.5, 3.1, 1.15), (0.95, 0.12, 2.3), mau((0.35, 0.18, 0.08), 0.4, coat=0.4), vat=0.02); hop((2.5, 3.04, 1.5), (0.6, 0.02, 1.0), kinh(), vat=0)
    cau((2.15, 3.0, 1.15), (0.035,) * 3, mau((0.9, 0.7, 0.2), 0.2, metal=1.0))
    den('AREA', (0.4, 2.4, 1.6), (0.0, -1.5, 0.2), mau_=(1.0, 0.68, 0.38), w=520, kt=2.4)    # ánh tiệm hắt ra tuyết
    for i, (x, w, h, c) in enumerate([(-3.7, 2.6, 6.8, (0.32, 0.3, 0.5)), (-6.4, 2.6, 5.2, (0.5, 0.3, 0.33)), (4.7, 2.4, 6.0, (0.28, 0.4, 0.48)), (7.3, 2.6, 7.2, (0.4, 0.32, 0.45))]):
        hop((x, 3.7, h / 2), (w, 1.4, h), pbr('painted_plaster_wall', 0.5, tint=c), vat=0)
        hop((x, 2.98, h + 0.08), (w + 0.12, 0.25, 0.16), pbr('snow_02', 0.5), vat=0.04)
        for r in range(int(h // 0.95)):
            for k_ in range(int(w // 0.6)):
                if (r + k_ + i) % 3: hop((x - w / 2 + 0.35 + k_ * 0.6, 2.99, 0.75 + r * 0.95), (0.28, 0.02, 0.4), phat((1.0, 0.72, 0.38), 3.0), vat=0)
    for xx in (-2.2, 3.5):
        mo_hinh('street_lamp_01', (xx, 2.4, 0), k=0.85)
        den('POINT', (xx, 2.4, 3.15), mau_=(1.0, 0.75, 0.45), w=220, kt=0.15)
    for i in range(10): cau((random.uniform(-5, 6), random.uniform(4.5, 6), 0), (random.uniform(0.4, 0.8), 0.35, 0.16), pbr('snow_02', 0.5))
    tuyet_roi(520, -4, 5, -2.5, 3.5)
    den('SUN', (0, 0, 6), (2, 5, 0), mau_=(0.55, 0.65, 1.0), w=0.6, kt=0.1)
    the_gioi((0.04, 0.06, 0.18), 0.5)

# ---------- phòng khách 1974 ----------
def phong_khach():
    tran = 2.7; WY = 1.9
    hop((0, 0, -0.05), (6, 6, 0.1), pbr('tatami_mat', 1.0), vat=0)
    vu = pbr('clay_plaster', 0.6, tint=(1.0, 0.92, 0.78))
    hop((0, WY, tran / 2), (6, 0.15, tran), vu, vat=0); hop((-2.6, 0, tran / 2), (0.15, 6, tran), vu, vat=0); hop((2.6, 0, tran / 2), (0.15, 6, tran), vu, vat=0)
    hop((0, 0, tran + 0.05), (6, 6, 0.1), pbr('brown_planks_05', 1.0, tint=(1.0, 0.9, 0.8)), vat=0)
    go = mau((0.38, 0.2, 0.09), 0.5, coat=0.25)
    hop((0, WY - 0.09, 0.05), (5.2, 0.04, 0.1), go, vat=0.003)
    # cửa shoji: giấy mờ, đêm xanh phía sau
    giay = phat((0.8, 0.85, 1.0), 0.9)
    hop((0.9, WY - 0.06, 1.35), (1.8, 0.015, 1.55), giay, vat=0)
    for i in range(7): hop((0.0 + i * 0.3, WY - 0.08, 1.35), (0.03, 0.03, 1.6), go, vat=0.002)
    for j in range(6): hop((0.9, WY - 0.08, 0.6 + j * 0.3), (1.85, 0.03, 0.03), go, vat=0.002)
    den('AREA', (0.9, WY + 0.6, 1.4), (0.9, 0, 1.4), mau_=(0.45, 0.55, 1.0), w=160, kt=1.6)
    # tủ thấp + TV gỗ cũ (dựng tay, màn hình là ảnh quảng cáo)
    hop((-1.55, 1.1, 0.25), (1.3, 0.55, 0.5), go, vat=0.01)
    vo = pbr('brown_planks_05', 1.6, tint=(1.0, 0.75, 0.5), rough_k=0.6, coat=0.5)
    hop((-1.55, 1.1, 0.88), (1.0, 0.62, 0.76), vo, vat=0.05)
    anh = bpy.data.images.load(os.path.join(THE_DIR, 'manTV_crop.png'))
    bpy.ops.mesh.primitive_plane_add(size=1, location=(-1.67, 0.785, 0.9), rotation=(math.pi / 2, 0, 0)); mh = bpy.context.object; mh.scale = (0.64, 0.48, 1)
    m = bpy.data.materials.new('manhinh'); N, L = _nt(m); tx = N.new('ShaderNodeTexImage'); tx.image = anh
    em = N.new('ShaderNodeEmission'); em.inputs['Strength'].default_value = 1.3; L.new(tx.outputs['Color'], em.inputs['Color'])
    gl = N.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = 0.05; ad = N.new('ShaderNodeAddShader'); L.new(em.outputs[0], ad.inputs[0]); L.new(gl.outputs[0], ad.inputs[1])
    oo = N.new('ShaderNodeOutputMaterial'); L.new(ad.outputs[0], oo.inputs[0]); mh.data.materials.append(m)
    kl = mau((0.75, 0.72, 0.65), 0.25, metal=1.0)
    for z in (1.02, 0.84): tru((-1.2, 0.79, z), (-1.2, 0.76, z), 0.04, kl)
    for dx in (-0.35, 0.35): tru((-1.55, 1.1, 1.26), (-1.55 + dx, 1.15, 1.85), 0.007, kl); cau((-1.55 + dx, 1.15, 1.86), (0.02,) * 3, kl)
    den('AREA', (-1.6, 0.35, 0.95), (0.3, -1.2, 1.0), mau_=(0.45, 0.65, 1.0), w=40, kt=0.6)   # ánh màn hình
    # bàn trà thấp, gối, cây, đồng hồ, tranh
    mo_hinh('chinese_tea_table', (0.35, -1.0, 0), k=1.0)
    mo_hinh('throw_pillows_01', (-0.6, -1.45, 0), rz=0.3, k=0.9)
    for i, (dx, c) in enumerate([(0.15, (0.6, 0.35, 0.1)), (0.55, (0.2, 0.25, 0.5))]): hop((0.35 + dx - 0.35, -0.95, 0.53), (0.12, 0.1, 0.08), mau((0.92, 0.9, 0.85), 0.3), vat=0.03)
    xo_ga(0.5, -1.0, 0.5, 0.8)
    mo_hinh('potted_plant_01', (-2.2, 1.4, 0), k=0.9)
    cay_thong(2.1, 1.3, 1.05)
    hop((-0.6, WY - 0.09, 1.7), (0.55, 0.03, 0.7), go, vat=0.006); hop((-0.6, WY - 0.11, 1.7), (0.47, 0.01, 0.62), mau((0.97, 0.95, 0.9), 0.8), vat=0)
    cau((-0.55, WY - 0.12, 1.82), (0.08, 0.01, 0.08), mau((0.8, 0.05, 0.05), 0.5))
    tru((2.0, WY - 0.08, 2.1), (2.0, WY - 0.12, 2.1), 0.16, go); tru((2.0, WY - 0.13, 2.1), (2.0, WY - 0.135, 2.1), 0.13, mau((0.97, 0.95, 0.9), 0.5))
    day_den(-2.5, 2.5, WY - 0.1, 2.55, 22)
    den('AREA', (0.3, -0.6, tran - 0.05), (0.3, -0.6, 0), mau_=(1.0, 0.82, 0.6), w=280, kt=1.2)
    cau((0.3, -0.6, tran - 0.12), (0.18, 0.18, 0.08), phat((1.0, 0.9, 0.75), 6))
    the_gioi((0.08, 0.07, 0.06), 0.4)

# ---------- cảnh ----------
# TAM=1: chỉ dựng "tấm nền" (không thẻ): ghi vị trí nhân vật trên màn hình (JSON) + mặt nạ vật đứng trước nhân vật.
TAM = os.environ.get('TAM') == '1'
NEO = []        # neo nhân vật: (tên, x, y, z0)
TRUOC = set()   # vật đứng trước nhân vật (quầy, bàn...) để ghép lớp phía trước
class truoc:
    def __enter__(self): self.t = set(bpy.data.objects)
    def __exit__(self, *a): TRUOC.update(o for o in bpy.data.objects if o not in self.t)
_the_goc = the
def the(ten, x, y, z0=0.0, k=1.0, bong=True):
    if TAM: NEO.append((ten, x, y, z0)); return None
    return _the_goc(ten, x, y, z0, k, bong)

def tiem_quay_truoc(**kw):
    """Tiệm gà; quầy + đồ trên quầy được đánh dấu là lớp trước."""
    tiem(**kw)
def van_phong():
    tran = 3.0; WY = 2.4
    hop((0, -1.0, -0.05), (7, 7.4, 0.1), pbr('wood_floor', 0.7, rough_k=0.7), vat=0)
    vt = mau((0.86, 0.84, 0.78), 0.8)
    for c, kt in [((-1.6, WY, tran / 2), (2.8, 0.15, tran)), ((2.7, WY, tran / 2), (0.6, 0.15, tran)), ((1.0, WY, 0.45), (2.8, 0.15, 0.9)), ((1.0, WY, 2.8), (2.8, 0.15, 0.4))]:
        hop(c, kt, vt, vat=0)
    hop((-3.0, -1.0, tran / 2), (0.15, 7.4, tran), vt, vat=0); hop((3.0, -1.0, tran / 2), (0.15, 7.4, tran), vt, vat=0)
    hop((0, -1.0, tran + 0.05), (7, 7.4, 0.1), mau((0.95, 0.95, 0.93), 0.8), vat=0)
    khung = mau((0.25, 0.25, 0.27), 0.35, metal=0.6)
    for c, kt in [((-0.4, WY - 0.02, 1.75), (0.06, 0.2, 1.7)), ((2.4, WY - 0.02, 1.75), (0.06, 0.2, 1.7)), ((1.0, WY - 0.02, 1.75), (0.04, 0.12, 1.7)), ((1.0, WY - 0.06, 0.92), (2.9, 0.3, 0.05))]:
        hop(c, kt, khung, vat=0.004)
    hop((1.0, WY + 0.02, 1.75), (2.8, 0.01, 1.7), kinh(), vat=0)
    troi_ve(y=26, ngay=True)
    for i, (x, y, w, h, c) in enumerate([(-0.6, 9, 2.0, 9, (0.7, 0.72, 0.78)), (1.4, 12, 2.4, 13, (0.62, 0.66, 0.74)), (3.6, 10, 2.0, 8, (0.78, 0.74, 0.7)), (5.6, 13, 2.6, 15, (0.6, 0.64, 0.72))]):
        hop((x, y, h / 2), (w, 2, h), mau(c, 0.7), vat=0)
        for r in range(int(h // 0.9)):
            for k_ in range(int(w // 0.5)): hop((x - w / 2 + 0.3 + k_ * 0.5, y - 1.01, 0.7 + r * 0.9), (0.3, 0.02, 0.5), mau((0.25, 0.4, 0.6), 0.1, metal=0.3), vat=0)
    den('SUN', (0, 0, 8), (-1, 3, 0), mau_=(1.0, 0.95, 0.85), w=3.5, kt=0.02)
    # bảng biểu đồ đi lên
    hop((-1.7, WY - 0.09, 1.85), (1.1, 0.04, 0.8), mau((0.97, 0.97, 0.95), 0.6), vat=0.01)
    xanh = mau((0.1, 0.6, 0.25), 0.5)
    for (a, b) in [((-2.1, 1.6), (-1.8, 1.8)), ((-1.8, 1.8), (-1.6, 1.72)), ((-1.6, 1.72), (-1.3, 2.1))]:
        tru((a[0], WY - 0.12, a[1]), (b[0], WY - 0.12, b[1]), 0.025, xanh)
    mo_hinh('potted_plant_01', (2.5, 1.7, 0), k=0.9)
    # bàn giám đốc
    gd = pbr('brown_planks_05', 1.2, tint=(0.85, 0.6, 0.4), rough_k=0.5, coat=0.6)
    with truoc():
        hop((0.2, -0.2, 0.74), (2.2, 0.9, 0.06), gd, vat=0.01)
        hop((0.2, -0.63, 0.37), (2.2, 0.05, 0.72), gd, vat=0.01)
        hop((0.2, -0.45, 0.82), (0.75, 0.12, 0.13), mau((0.85, 0.65, 0.2), 0.25, metal=0.9), vat=0.01, rot=(0.3, 0, 0))
        chu('BOSS', (0.2, -0.52, 0.84), 0.09, mau((0.08, 0.06, 0.04), 0.4), rot=(math.pi / 2 - 0.3, 0, 0), day=0.004)
        hop((-0.6, -0.2, 0.79), (0.3, 0.22, 0.04), mau((0.96, 0.96, 0.94), 0.8), vat=0.002)
        xo_ga(0.95, -0.25, 0.77, 1.2)
    den('AREA', (0.2, -1.8, 2.9), (0.2, 0, 0.5), mau_=(1.0, 0.95, 0.88), w=320, kt=3)
    the_gioi((0.5, 0.6, 0.8), 0.6)

def pho_1970():
    """Phố Tokyo 1970 buổi sáng ngày 25/12 (trời xanh đậm kiểu vẽ), lịch lớn DEC 25 — WORK."""
    hop((0, 6, -0.05), (30, 30, 0.1), pbr('asphalt_snow', 0.4), vat=0)
    via = pbr('painted_plaster_wall', 0.8, tint=(0.62, 0.6, 0.58))
    hop((-1.6, 4, 0.06), (2.4, 30, 0.12), via, vat=0.01)
    hop((2.6, 4, 0.06), (1.6, 30, 0.12), via, vat=0.01)
    troi_ve(y=40, ngay=True)
    tints = [(1.0, 0.85, 0.7), (0.85, 0.8, 0.75), (0.95, 0.75, 0.65), (0.8, 0.85, 0.9), (1.0, 0.9, 0.75)]
    for side, x in ((-1, -3.6), (1, 4.3)):
        y = -1
        for i in range(7):
            w = 2.2 + (i % 3) * 0.5; h = 6 + (i * 7 % 5); c = (x, y + w / 2, h / 2)
            hop(c, (2.4, w - 0.05, h), pbr('painted_plaster_wall' if i % 2 else 'painted_brick', 0.5, tint=tints[i % 5]), vat=0)
            for r in range(int(h // 1.0)):
                for k_ in range(int(w // 0.7)):
                    hop((x - side * 1.21, y + 0.35 + k_ * 0.7, 1.2 + r * 1.0), (0.02, 0.4, 0.55), mau((0.3, 0.42, 0.6), 0.08, metal=0.4), vat=0)
            if i % 2 == 0: hop((x - side * 1.3, y + w / 2, 2.6), (0.08, w * 0.8, 0.5), mau([(0.8, 0.1, 0.1), (0.1, 0.4, 0.8), (0.95, 0.7, 0.1)][i % 3], 0.4), vat=0.01)
            y += w
    # lịch lớn trên tường nhà bên trái, hướng ra đường
    with truoc(): pass
    bx, by = -2.35, 3.6
    hop((bx, by, 3.6), (0.08, 2.0, 2.4), mau((0.98, 0.98, 0.96), 0.6), vat=0.02)
    hop((bx + 0.05, by, 4.55), (0.04, 2.0, 0.5), mau((0.8, 0.05, 0.06), 0.4), vat=0.005)
    rr = (math.pi / 2, 0, math.pi / 2)   # chữ quay ra phía đường (+X)
    chu('DEC', (bx + 0.08, by, 4.55), 0.36, mau((1, 1, 1), 0.4), rot=rr, day=0.01)
    chu('25', (bx + 0.06, by, 3.55), 1.1, mau((0.08, 0.08, 0.08), 0.5), rot=rr, day=0.02)
    o = chu('WORK', (bx + 0.12, by + 0.1, 2.8), 0.42, mau((0.85, 0.1, 0.1), 0.4), rot=(math.pi / 2, 0.2, math.pi / 2), day=0.01)
    hop((bx + 0.09, by + 0.1, 2.82), (0.02, 1.35, 0.55), mau((0.98, 0.98, 0.96), 0.6), vat=0.005, rot=(-0.2, 0, 0))
    chu('1970', (bx + 0.06, by - 0.2, 5.2), 0.3, mau((0.15, 0.15, 0.2), 0.5), rot=rr, day=0.01)
    for yy in (2, 7, 12): tru((-0.45, yy, 0), (-0.45, yy, 4.2), 0.06, mau((0.35, 0.33, 0.3), 0.6))
    tru((-0.45, -8, 4.0), (-0.45, 20, 4.0), 0.008, mau((0.1, 0.1, 0.1), 0.6))
    den('SUN', (0, 0, 8), (1.5, 3, 0), mau_=(1.0, 0.93, 0.82), w=4.0, kt=0.02)
    the_gioi((0.45, 0.6, 0.9), 0.7)

if CANH.startswith('s0') or CANH.startswith('s1'):
    pass
if CANH in ('s02', 's04', 's05', 's06', 's07', 's10a', 's10b', 's12'):
    tiem(sold_out=CANH.startswith('s10'), ke_trong=CANH.startswith('s10'))
    with truoc(): xo_ga(-0.95, -0.35, 1.0, 1.4)
    if CANH == 's02':
        may_quay((0.15, -2.3, 1.6), (0.0, 0.4, 1.45), 34, dof=(0.0, 0.42, 1.3), f=2.8); the('tk', 0.0, 0.42)
    elif CANH == 's04':
        may_quay((0.3, -3.9, 1.1), (0.25, 0.4, 1.5), 22); the('tk', 0.95, -1.05); the('colan', -0.6, -1.5)
    elif CANH == 's05':
        may_quay((0.2, -3.6, 1.3), (0.15, 0.3, 1.35), 25); the('tk', 0.65, 0.42); the('kh1', -0.75, -1.35); the('kh2', -0.15, -1.5)
    elif CANH == 's06':
        may_quay((0.4, -1.3, 1.55), (0.6, 2.6, 1.55), 45, dof=(0.4, -0.6, 1.5), f=1.4)
    elif CANH == 's07':
        may_quay((0.45, -3.3, 0.9), (0.55, -0.4, 1.32), 30, dof=(0.55, -1.0, 1.2), f=2.0); the('tk', 0.55, -1.0)
    elif CANH == 's10a':
        may_quay((0.15, -2.4, 1.4), (0.0, 0.4, 1.4), 26); the('tk', -0.05, 0.42)
        with truoc(): dien_thoai(-0.9, -0.3, 1.0); dien_thoai(0.55, -0.32, 1.0)
        the('ph1', -0.9, -0.3, 1.0); the('ph2', 0.55, -0.32, 1.0); the('ke', -2.4, 2.35, 1.6)
    elif CANH == 's10b':
        hop((1.05, -1.3, 0.15), (0.55, 0.55, 0.3), pbr('painted_plaster_wall', 1.0, tint=(0.75, 0.73, 0.7)), vat=0.02)
        may_quay((0.35, -3.4, 1.1), (1.05, -1.3, 1.25), 34, dof=(1.05, -1.3, 1.2), f=2.2); the('tuong', 1.05, -1.3, z0=0.3)
    elif CANH == 's12':
        may_quay((1.7, -0.9, 1.5), (2.55, 1.9, 1.3), 45, dof=(1.75, -0.3, 1.4), f=1.2)
elif CANH == 's01':
    pho_dem()
    may_quay((0.05, -3.4, 0.5), (-0.4, 1.1, 2.15), 21)
    for ten, x, y in [('q8', 1.65, 2.25), ('q7', 1.15, 1.8), ('q6', 0.6, 1.35), ('q3', 0.08, 0.9), ('q2', -0.4, 0.45), ('q4', -0.85, 0.0), ('q1', -1.15, -0.4), ('q5', -1.25, -0.8)]:
        the(ten, x, y)
elif CANH == 's03':
    pho_1970()
    may_quay((0.6, -5.2, 1.15), (-0.2, 4.0, 3.2), 24)
    for ten, x, y in [('m1', -1.1, -2.6), ('m2', -1.6, -0.6), ('m3', 2.4, -1.6), ('m4', -1.3, 1.8), ('m5', 2.5, 1.0)]: the(ten, x, y, z0=0.12)
elif CANH in ('s08', 's09'):
    with truoc(): phong_khach()
    if CANH == 's08':
        may_quay((-1.3, -1.0, 1.05), (-1.6, 0.79, 0.92), 34, dof=(-1.6, 0.79, 0.92), f=2.8)
    else:
        may_quay((0.05, -3.5, 1.05), (-0.15, 0.7, 1.15), 23)
        the('be', -0.05, -0.15); the('bo', 0.55, 0.05); the('me', 1.15, 0.3)
elif CANH == 's11':
    van_phong()
    may_quay((0.25, -3.1, 1.35), (0.2, 0.3, 1.3), 30); the('tk', 0.2, 0.3)

if TAM:   # chỉ giữ lớp trước là đồ ở phía trước nhân vật (s09: bàn trà, gối, xô; tường/sàn phòng không tính)
    if CANH in ('s08', 's09'):
        TRUOC = {o for o in TRUOC if o.location.y < -0.4 or (o.parent and o.parent.location.y < -0.4)}

# ---------- render: Cycles CPU, khử nhiễu, glow nhẹ quanh đèn ----------
r = sc.render; r.engine = 'CYCLES'; r.resolution_x = 1080; r.resolution_y = 1920; r.resolution_percentage = int(os.environ.get('PHAN_TRAM', '50'))
r.filepath = OUT; r.image_settings.file_format = 'PNG'; r.film_transparent = False
thiet_bi(sc)
cy = sc.cycles; cy.samples = int(os.environ.get('MAU', '96')); cy.use_denoising = True; cy.max_bounces = 6; cy.diffuse_bounces = 3; cy.glossy_bounces = 3
cy.transparent_max_bounces = 16; cy.caustics_reflective = False; cy.caustics_refractive = False; cy.sample_clamp_indirect = 6
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; sc.view_settings.exposure = float(os.environ.get('PHOI', '0.3'))
vl = sc.view_layers[0]; vl.use_pass_z = True; vl.use_pass_normal = True
if os.environ.get('VIEN') == '1':
    vien_muc(sc, muc=(0.05, 0.04, 0.08, 1), bao_hoa=1.08, khu_rang=True)
else:
    try:
        moi = bpy.app.version >= (5, 0, 0)
        nt = bpy.data.node_groups.new('glow', 'CompositorNodeTree'); sc.compositing_node_group = nt
        nt.interface.new_socket(name='Image', in_out='OUTPUT', socket_type='NodeSocketColor')
        rl = nt.nodes.new('CompositorNodeRLayers'); gl = nt.nodes.new('CompositorNodeGlare'); out = nt.nodes.new('NodeGroupOutput')
        for ten, gt in (('Type', 'Fog Glow'), ('Quality', 'Medium'), ('Threshold', 1.0), ('Size', 0.6), ('Strength', 0.6)):
            if ten in gl.inputs:
                try: gl.inputs[ten].default_value = gt
                except Exception as e: print('glare', ten, e)
        try: gl.glare_type = 'FOG_GLOW'
        except Exception: pass
        nt.links.new(rl.outputs['Image'], gl.inputs['Image']); nt.links.new(gl.outputs['Image'], out.inputs[0])
    except Exception as e: print('khong glare', e)
bpy.ops.render.render(write_still=True)
print('XONG', OUT)
if TAM:
    import json
    from bpy_extras.object_utils import world_to_camera_view
    bpy.context.view_layer.update(); cam_ = sc.camera
    def chieu(p): v = world_to_camera_view(sc, cam_, Vector(p)); return [v.x * 1080, (1 - v.y) * 1920]
    neo = {}
    for ten, x, y, z0 in NEO:
        f = chieu((x, y, z0)); h = chieu((x, y, z0 + 1.7))
        neo[ten] = {'x': round(f[0], 1), 'y': round(f[1], 1), 'u': round((f[1] - h[1]) / 9.3, 2)}   # u: bán kính đầu người lớn (px)
    json.dump(neo, open(OUT[:-4] + '.json', 'w'), indent=1)
    if TRUOC:   # mặt nạ lớp trước: trắng = vật đứng trước nhân vật
        sc.render.engine = 'BLENDER_WORKBENCH'; sh = sc.display.shading; sh.light = 'FLAT'; sh.color_type = 'OBJECT'
        def la_truoc(o):
            while o:
                if o in TRUOC: return True
                o = o.parent
            return False
        for o in bpy.data.objects: o.color = (1, 1, 1, 1) if la_truoc(o) else (0, 0, 0, 1)
        sc.world.color = (0, 0, 0); sc.render.use_compositing = False; sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = 0
        try: sc.display.render_aa = '8'
        except Exception: pass
        sc.render.filepath = OUT[:-4] + '_mat.png'; bpy.ops.render.render(write_still=True); print('XONG mat')
