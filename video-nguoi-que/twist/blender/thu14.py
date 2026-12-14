# Phim 14 — thử 3 phong cách nhân vật 3D (phong cách B) cho cảnh 7: Takeshi giơ đùi gà như cúp.
# LOOK=1 chibi đất sét (Cycles) · LOOK=2 3D viền mực kiểu Spider-Verse (EEVEE, đổ bóng phẳng + chấm halftone)
# LOOK=3 mập mạp kiểu tranh vẽ (Cycles + lọc Kuwahara).
# Chạy: TMXK_GPU=METAL LOOK=1 OUT=stills/s14/look1.png blender -b -P blender/thu14.py
import bpy, os, math, random
from mathutils import Vector, Quaternion

D = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
exec(open(os.path.join(D, 'tuongthich.py')).read())
LOOK = int(os.environ.get('LOOK', '1'))
OUT = os.environ.get('OUT', '/tmp/look%d.png' % LOOK)
NHANH = os.environ.get('NHANH') == '1'
random.seed(7)
sc = bpy.context.scene

# ---------- bảng màu theo phong cách ----------
if LOOK == 1:
    C = dict(da=(1.0, 0.72, 0.55), toc=(0.07, 0.05, 0.05), ao=(0.97, 0.97, 0.95), do=(0.95, 0.16, 0.2),
             tuong=(0.99, 0.86, 0.62), go=(0.78, 0.48, 0.26), bang=(0.12, 0.42, 0.33), ga=(0.85, 0.47, 0.12),
             tran=(0.98, 0.94, 0.85), san=(0.9, 0.3, 0.25))
elif LOOK == 2:
    C = dict(da=(1.0, 0.68, 0.48), toc=(0.05, 0.04, 0.08), ao=(0.98, 0.98, 0.95), do=(0.95, 0.1, 0.18),
             tuong=(1.0, 0.78, 0.35), go=(0.75, 0.38, 0.16), bang=(0.08, 0.38, 0.32), ga=(0.95, 0.52, 0.1),
             tran=(1.0, 0.92, 0.7), san=(0.9, 0.25, 0.2))
else:
    C = dict(da=(0.95, 0.62, 0.45), toc=(0.09, 0.06, 0.05), ao=(0.93, 0.9, 0.84), do=(0.85, 0.14, 0.14),
             tuong=(0.32, 0.62, 0.6), go=(0.62, 0.36, 0.18), bang=(0.1, 0.22, 0.2), ga=(0.82, 0.45, 0.1),
             tran=(0.85, 0.78, 0.6), san=(0.6, 0.25, 0.18))

# ---------- vật liệu ----------
_cache = {}

def _nodes(m):
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    return nt.nodes, nt.links

def M_phat(col, manh=4.0):
    key = ('e', tuple(col), manh)
    if key in _cache: return _cache[key]
    m = bpy.data.materials.new('phat'); N, L = _nodes(m)
    e = N.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (*col, 1); e.inputs['Strength'].default_value = manh
    o = N.new('ShaderNodeOutputMaterial'); L.new(e.outputs[0], o.inputs['Surface'])
    _cache[key] = m; return m

def M(col, rough=0.55, da=False):
    key = (tuple(col), rough, da)
    if key in _cache: return _cache[key]
    m = bpy.data.materials.new('vl'); N, L = _nodes(m)
    o = N.new('ShaderNodeOutputMaterial')
    if LOOK == 2:
        # đổ bóng phẳng 3 bậc + chấm halftone ở vùng chuyển sáng tối
        df = N.new('ShaderNodeBsdfDiffuse'); df.inputs['Color'].default_value = (1, 1, 1, 1)
        s2 = N.new('ShaderNodeShaderToRGB'); L.new(df.outputs[0], s2.inputs[0])
        bw = N.new('ShaderNodeRGBToBW'); L.new(s2.outputs[0], bw.inputs[0])
        cr = N.new('ShaderNodeValToRGB'); cr.color_ramp.interpolation = 'CONSTANT'
        el = cr.color_ramp.elements
        el[0].position = 0.0; el[0].color = (0.5, 0.47, 0.6, 1)
        el[1].position = 0.22; el[1].color = (0.8, 0.78, 0.85, 1)
        e3 = el.new(0.5); e3.color = (1, 1, 1, 1)
        L.new(bw.outputs[0], cr.inputs[0])
        mu = N.new('ShaderNodeMix'); mu.data_type = 'RGBA'; mu.blend_type = 'MULTIPLY'
        mu.inputs[0].default_value = 1.0; mu.inputs[6].default_value = (*col, 1); L.new(cr.outputs[0], mu.inputs[7])
        tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Window'], sp.inputs[0])
        mx = N.new('ShaderNodeMath'); mx.operation = 'MULTIPLY'; mx.inputs[1].default_value = 72
        my = N.new('ShaderNodeMath'); my.operation = 'MULTIPLY'; my.inputs[1].default_value = 128
        L.new(sp.outputs[0], mx.inputs[0]); L.new(sp.outputs[1], my.inputs[0])
        cb = N.new('ShaderNodeCombineXYZ'); L.new(mx.outputs[0], cb.inputs[0]); L.new(my.outputs[0], cb.inputs[1])
        fr = N.new('ShaderNodeVectorMath'); fr.operation = 'FRACTION'; L.new(cb.outputs[0], fr.inputs[0])
        sb = N.new('ShaderNodeVectorMath'); sb.operation = 'SUBTRACT'; sb.inputs[1].default_value = (0.5, 0.5, 0)
        L.new(fr.outputs[0], sb.inputs[0])
        ln = N.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; L.new(sb.outputs[0], ln.inputs[0])
        dot = N.new('ShaderNodeMath'); dot.operation = 'LESS_THAN'; dot.inputs[1].default_value = 0.3
        L.new(ln.outputs['Value'], dot.inputs[0])
        g1 = N.new('ShaderNodeMath'); g1.operation = 'GREATER_THAN'; g1.inputs[1].default_value = 0.22
        g2 = N.new('ShaderNodeMath'); g2.operation = 'LESS_THAN'; g2.inputs[1].default_value = 0.42
        L.new(bw.outputs[0], g1.inputs[0]); L.new(bw.outputs[0], g2.inputs[0])
        a1 = N.new('ShaderNodeMath'); a1.operation = 'MULTIPLY'; L.new(g1.outputs[0], a1.inputs[0]); L.new(g2.outputs[0], a1.inputs[1])
        a2 = N.new('ShaderNodeMath'); a2.operation = 'MULTIPLY'; L.new(a1.outputs[0], a2.inputs[0]); L.new(dot.outputs[0], a2.inputs[1])
        a3 = N.new('ShaderNodeMath'); a3.operation = 'MULTIPLY'; a3.inputs[1].default_value = 0.3; L.new(a2.outputs[0], a3.inputs[0])
        dk = N.new('ShaderNodeMix'); dk.data_type = 'RGBA'; dk.blend_type = 'MULTIPLY'
        L.new(a3.outputs[0], dk.inputs[0]); L.new(mu.outputs[2], dk.inputs[6]); dk.inputs[7].default_value = (0.3, 0.25, 0.45, 1)
        em = N.new('ShaderNodeEmission'); L.new(dk.outputs[2], em.inputs['Color'])
        L.new(em.outputs[0], o.inputs['Surface'])
    else:
        b = N.new('ShaderNodeBsdfPrincipled')
        b.inputs['Roughness'].default_value = rough if LOOK == 1 else 0.75
        if da:
            b.inputs['Subsurface Weight'].default_value = 0.25 if LOOK == 1 else 0.12
            b.inputs['Subsurface Radius'].default_value = (0.4, 0.15, 0.08)
            b.inputs['Subsurface Scale'].default_value = 0.08
        tc = N.new('ShaderNodeTexCoord')
        if LOOK == 1:
            b.inputs['Base Color'].default_value = (*col, 1)
            nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 35; nz.inputs['Detail'].default_value = 2
            L.new(tc.outputs['Object'], nz.inputs['Vector'])
            bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = 0.06; bu.inputs['Distance'].default_value = 0.01
            L.new(nz.outputs['Fac'], bu.inputs['Height']); L.new(bu.outputs[0], b.inputs['Normal'])
        else:
            # nét cọ: nhiễu kéo dài theo một trục + loang màu
            mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.2, 1.2, 9.0)
            mp.inputs['Rotation'].default_value = (0.4, 0.9, 0.2)
            L.new(tc.outputs['Object'], mp.inputs['Vector'])
            nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 5; nz.inputs['Detail'].default_value = 4
            L.new(mp.outputs[0], nz.inputs['Vector'])
            hv = N.new('ShaderNodeHueSaturation'); hv.inputs['Color'].default_value = (*col, 1)
            mm = N.new('ShaderNodeMapRange'); mm.inputs[3].default_value = 0.75; mm.inputs[4].default_value = 1.2
            L.new(nz.outputs['Fac'], mm.inputs[0]); L.new(mm.outputs[0], hv.inputs['Value'])
            L.new(hv.outputs[0], b.inputs['Base Color'])
            bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = 0.35; bu.inputs['Distance'].default_value = 0.02
            L.new(nz.outputs['Fac'], bu.inputs['Height']); L.new(bu.outputs[0], b.inputs['Normal'])
        L.new(b.outputs[0], o.inputs['Surface'])
    _cache[key] = m; return m

# ---------- hình khối ----------
def _xong(o, m, sub=1, muot=True):
    o.data.materials.append(m)
    if muot:
        for p in o.data.polygons: p.use_smooth = True
    if sub:
        md = o.modifiers.new('sub', 'SUBSURF'); md.levels = sub; md.render_levels = sub
    return o

def cau(loc, scale, m, rot=None, sub=1, seg=32):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, location=loc)
    o = bpy.context.object; o.scale = scale
    if rot is not None:
        o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = rot
    return _xong(o, m, sub)

def hop(c, kt, m, vat=0.02, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=c, rotation=rot)
    o = bpy.context.object; o.scale = kt
    bpy.ops.object.transform_apply(scale=True)
    if vat:
        bv = o.modifiers.new('bv', 'BEVEL'); bv.width = vat; bv.segments = 3
    return _xong(o, m, 0)

def que(p1, p2, r, m, r2=None):
    p1, p2 = Vector(p1), Vector(p2); d = p2 - p1
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d.length, location=(p1 + p2) / 2, vertices=24)
    else:
        bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=d.length, location=(p1 + p2) / 2, vertices=32)
    o = bpy.context.object; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Z', 'Y')
    _xong(o, m, 0)
    bv = o.modifiers.new('bv', 'BEVEL'); bv.width = min(r, r2 or r) * 0.3; bv.segments = 3
    return o

def tay_chan(p1, p2, r, m):
    que(p1, p2, r, m); cau(p2, (r, r, r), m, sub=0, seg=24)

def chu(txt, loc, size, m, rot=(math.pi / 2, 0, 0), ext=0.01):
    bpy.ops.object.text_add(location=loc, rotation=rot)
    o = bpy.context.object; o.data.body = txt; o.data.size = size; o.data.extrude = ext
    o.data.align_x = 'CENTER'; o.data.align_y = 'CENTER'; o.data.materials.append(m)
    return o

# ---------- căn phòng ----------
WY = 2.6
tuong = M(C['tuong'], 0.8)
go = M(C['go'], 0.6)
hop((-1.225, WY + 0.07, 2.5), (3.15, 0.15, 5.0), tuong)            # tường trái
hop((2.15, WY + 0.07, 2.5), (0.8, 0.15, 5.0), tuong)            # tường phải
hop((1.05, WY + 0.07, 0.675), (1.4, 0.15, 1.35), tuong)         # dưới cửa sổ
hop((1.05, WY + 0.07, 4.1), (1.4, 0.15, 1.8), tuong)           # trên cửa sổ
hop((0, WY - 0.03, 0.55), (5, 0.08, 1.1), go)                    # ốp gỗ chân tường
hop((0, WY - 0.03, 1.12), (5, 0.12, 0.06), M(C['do'], 0.5))     # nẹp đỏ
# khung cửa sổ
for c, kt in [((0.35, WY, 2.275), (0.09, 0.2, 1.95)), ((1.75, WY, 2.275), (0.09, 0.2, 1.95)),
              ((1.05, WY, 3.2), (1.49, 0.2, 0.09)), ((1.05, WY, 1.35), (1.6, 0.3, 0.1)),
              ((1.05, WY, 2.275), (0.05, 0.12, 1.85)), ((1.05, WY, 2.35), (1.4, 0.12, 0.05))]:
    hop(c, kt, go)
tuyet = M((0.95, 0.97, 1.0), 0.9)
cau((1.05, WY + 0.05, 1.42), (0.72, 0.13, 0.06), tuyet, sub=1)  # tuyết đọng bậu cửa
# bảng thực đơn
hop((-0.8, WY - 0.06, 2.85), (1.1, 0.06, 0.85), M(C['bang'], 0.7))
hop((-0.8, WY - 0.08, 2.85), (1.18, 0.04, 0.93), go)
vang = M_phat((1.0, 0.85, 0.3), 1.0) if LOOK != 2 else M((1.0, 0.85, 0.3))
trang_chu = M_phat((1, 1, 1), 0.8) if LOOK != 2 else M((1, 1, 1))
chu('FRIED CHICKEN', (-0.8, WY - 0.1, 3.08), 0.14, vang)
chu('1 PIECE ....... 90', (-0.8, WY - 0.1, 2.85), 0.085, trang_chu)
chu('PARTY BUCKET .. 900', (-0.8, WY - 0.1, 2.68), 0.085, trang_chu)
# trần + đèn treo
hop((0, 0.5, 5.0), (6, 6, 0.1), M(C['tran'], 0.8), vat=0)
for x, y, z in [(-0.75, 0.9, 3.7), (1.05, 0.2, 3.62)]:
    que((x, y, 5.0), (x, y, z + 0.18), 0.012, M((0.1, 0.1, 0.1)))
    que((x, y, z + 0.2), (x, y, z - 0.02), 0.04, M(C['do'], 0.35), r2=0.2)
    cau((x, y, z - 0.04), (0.09, 0.09, 0.09), M_phat((1.0, 0.8, 0.5), 12), sub=0)
    bpy.ops.object.light_add(type='POINT', location=(x, y, z - 0.2))
    l = bpy.context.object.data; l.color = (1.0, 0.72, 0.45); l.energy = 35 if LOOK != 2 else 40; l.shadow_soft_size = 0.15

# ---------- ngoài cửa sổ: phố tuyết lúc chạng vạng ----------
bpy.ops.mesh.primitive_plane_add(size=40, location=(2, 20, 4), rotation=(math.pi / 2, 0, 0))
bt = bpy.context.object; mt = bpy.data.materials.new('troi'); N, L = _nodes(mt)
tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sp.inputs[0])
cr = N.new('ShaderNodeValToRGB'); L.new(sp.outputs[1], cr.inputs[0])
cr.color_ramp.elements[0].position = 0.45; cr.color_ramp.elements[0].color = (0.55, 0.45, 0.75, 1)
cr.color_ramp.elements[1].position = 0.62; cr.color_ramp.elements[1].color = (0.06, 0.12, 0.42, 1)
em = N.new('ShaderNodeEmission'); em.inputs['Strength'].default_value = 1.6; L.new(cr.outputs[0], em.inputs['Color'])
o = N.new('ShaderNodeOutputMaterial'); L.new(em.outputs[0], o.inputs['Surface']); bt.data.materials.append(mt)
bpy.ops.mesh.primitive_plane_add(size=30, location=(2, 12, 0)); bpy.context.object.data.materials.append(tuyet)
nha = [M((0.25, 0.28, 0.45), 0.8), M((0.45, 0.28, 0.3), 0.8), M((0.3, 0.38, 0.42), 0.8)]
cua_den = M_phat((1.0, 0.75, 0.4), 4)
for i, (x, y, w, h) in enumerate([(-0.5, 7.5, 1.6, 4.2), (1.3, 8.2, 1.8, 3.2), (3.2, 7.2, 1.7, 4.8), (5.0, 8.5, 2.0, 3.6)]):
    hop((x, y, h / 2), (w, 1.5, h), nha[i % 3], vat=0)
    hop((x, y - 0.6, h + 0.12), (w + 0.1, 1.0, 0.25), tuyet, vat=0.08)
    for r in range(int(h // 0.9)):
        for c in range(int(w // 0.55)):
            if random.random() < 0.6:
                hop((x - w / 2 + 0.3 + c * 0.55, y - 0.76, 0.6 + r * 0.9), (0.24, 0.02, 0.34), cua_den, vat=0)
que((2.3, 5.0, 0), (2.3, 5.0, 2.6), 0.04, M((0.1, 0.1, 0.12)))
cau((2.3, 5.0, 2.65), (0.14, 0.14, 0.14), M_phat((1.0, 0.85, 0.55), 15), sub=0)
# bông tuyết
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1)
bong = bpy.context.object; bong.data.materials.append(M_phat((1, 1, 1), 3))
bong.location = (1, 4, 2); bong.scale = (0.025,) * 3
for i in range(260):
    b = bong.copy(); bpy.context.collection.objects.link(b)
    b.location = (random.uniform(-0.6, 3.2), random.uniform(3.0, 8.0), random.uniform(0.3, 4.6))
    s = random.uniform(0.012, 0.03); b.scale = (s, s, s)

# ---------- quầy + xô gà ----------
do = M(C['do'], 0.45); trang = M(C['ao'], 0.5)
hop((0, -0.3, 0.42), (3.2, 0.5, 0.84), trang, vat=0.03)
for i in range(9):
    hop((-1.42 + i * 0.355, -0.56, 0.42), (0.18, 0.02, 0.76), do, vat=0.005)
hop((0, -0.3, 0.88), (3.4, 0.75, 0.08), go, vat=0.025)

def xo(x, y, z, k=1.0):
    bpy.ops.mesh.primitive_cone_add(radius1=0.21 * k, radius2=0.28 * k, depth=0.5 * k, location=(x, y, z + 0.25 * k), vertices=48)
    o = bpy.context.object
    mx = bpy.data.materials.new('soc'); N, L = _nodes(mx)
    tc = N.new('ShaderNodeTexCoord'); g = N.new('ShaderNodeTexGradient'); g.gradient_type = 'RADIAL'
    L.new(tc.outputs['Object'], g.inputs['Vector'])
    m1 = N.new('ShaderNodeMath'); m1.operation = 'MULTIPLY'; m1.inputs[1].default_value = 14; L.new(g.outputs['Fac'], m1.inputs[0])
    m2 = N.new('ShaderNodeMath'); m2.operation = 'MODULO'; m2.inputs[1].default_value = 2; L.new(m1.outputs[0], m2.inputs[0])
    m3 = N.new('ShaderNodeMath'); m3.operation = 'GREATER_THAN'; m3.inputs[1].default_value = 1; L.new(m2.outputs[0], m3.inputs[0])
    mi = N.new('ShaderNodeMix'); mi.data_type = 'RGBA'; L.new(m3.outputs[0], mi.inputs[0])
    mi.inputs[6].default_value = (*C['do'], 1); mi.inputs[7].default_value = (0.98, 0.97, 0.94, 1)
    out = N.new('ShaderNodeOutputMaterial')
    if LOOK == 2:
        e = N.new('ShaderNodeEmission'); L.new(mi.outputs[2], e.inputs['Color']); L.new(e.outputs[0], out.inputs['Surface'])
    else:
        b = N.new('ShaderNodeBsdfPrincipled'); b.inputs['Roughness'].default_value = 0.5
        L.new(mi.outputs[2], b.inputs['Base Color']); L.new(b.outputs[0], out.inputs['Surface'])
    _xong(o, mx, 0)
    bpy.ops.mesh.primitive_torus_add(location=(x, y, z + 0.5 * k), major_radius=0.28 * k, minor_radius=0.02 * k)
    _xong(bpy.context.object, trang, 0)
    ga = M(C['ga'], 0.6)
    for dx, dy, rz in [(-0.08, 0.02, 0.4), (0.09, -0.03, -0.3), (0.0, 0.08, 0.1)]:
        cau((x + dx * k, y + dy * k, z + 0.56 * k), (0.11 * k, 0.1 * k, 0.16 * k), ga,
            rot=Quaternion((0, 1, 0), rz), sub=1)
    hop((x, y - 0.235 * k, z + 0.3 * k), (0.2 * k, 0.01, 0.12 * k), trang, vat=0.004, rot=(0.14, 0, 0))
    chu('CHICKEN', (x, y - 0.25 * k, z + 0.3 * k), 0.045 * k, do, rot=(math.pi / 2 - 0.14, 0, 0), ext=0.002)

xo(-0.58, -0.4, 0.92, 1.0)

# ---------- Takeshi ----------
if LOOK == 1:
    P = dict(hr=0.62, hs=(1.06, 0.96, 0.92), tz=1.05, ts=(0.4, 0.34, 0.5), lr=0.08, hd=0.12, ks=1.0)
elif LOOK == 2:
    P = dict(hr=0.52, hs=(1.0, 0.95, 1.02), tz=1.0, ts=(0.38, 0.32, 0.58), lr=0.07, hd=0.105, ks=1.0)
else:
    P = dict(hr=0.5, hs=(1.14, 1.0, 0.94), tz=0.95, ts=(0.56, 0.42, 0.58), lr=0.12, hd=0.2, ks=1.25)
cx, cy = 0.0, 0.45
hr = P['hr']; ts = P['ts']
da = M(C['da'], 0.5, da=True); ao = M(C['ao'], 0.55); toc = M(C['toc'], 0.4); den = M((0.02, 0.02, 0.03), 0.3)
cau((cx, cy, P['tz']), ts, ao)                                   # thân áo trắng
ttop = P['tz'] + ts[2]
hz = ttop + hr * 0.72
HC = Vector((cx, cy, hz)); HS = Vector(P['hs']) * hr
cau((cx, cy, ttop - 0.02), (0.11, 0.11, 0.1), da, sub=0)          # cổ
cau(HC, tuple(HS), da)                                           # đầu

def tren_dau(a, e, noi=0.0):
    n = Vector((math.sin(a) * math.cos(e) / HS.x, -math.cos(a) * math.cos(e) / HS.y, math.sin(e) / HS.z)).normalized()
    p = HC + Vector((HS.x * math.sin(a) * math.cos(e), -HS.y * math.cos(a) * math.cos(e), HS.z * math.sin(e)))
    return p + n * noi, n

def dan(a, e, kt, m, noi=0.0, xoay=0.0):
    p, n = tren_dau(a, e, noi)
    q = n.to_track_quat('Z', 'Y') @ Quaternion((0, 0, 1), xoay)
    return cau(p, kt, m, rot=q, sub=1, seg=24)

# tóc: chỏm sau + mái
cau(HC + Vector((0, 0.13 * hr, 0.14 * hr)), tuple(HS * 1.04), toc)
for a, e, s in [(-0.55, 0.62, 0.34), (-0.15, 0.7, 0.36), (0.25, 0.68, 0.33), (0.6, 0.6, 0.28)]:
    dan(a, e, (s * hr, 0.22 * hr, 0.12 * hr), toc, xoay=0.5)
# mũ giấy của tiệm
hop(HC + Vector((0.05 * hr, 0.08 * hr, HS.z * 0.98)), (HS.x * 1.0, HS.y * 0.6, 0.2 * hr), trang, vat=0.05 * hr, rot=(0.15, 0, -0.08))
hop(HC + Vector((0.05 * hr, 0.02 * hr, HS.z * 0.9)), (HS.x * 1.02, HS.y * 0.55, 0.06 * hr), do, vat=0.02 * hr, rot=(0.15, 0, -0.08))
# mắt nhìn lên đùi gà (bên phải màn hình, phía trên)
mo = 0.17 if LOOK == 1 else 0.14
for s in (-1, 1):
    a = s * 0.33
    if LOOK == 1:
        dan(a, 0.06, (mo * 0.8 * hr, mo * 1.15 * hr, 0.05 * hr), den, noi=0.0)
        dan(a + 0.07, 0.2, (0.045 * hr, 0.05 * hr, 0.03 * hr), M_phat((1, 1, 1), 2), noi=0.035 * hr)
    else:
        dan(a, 0.06, (mo * hr, mo * 1.25 * hr, 0.05 * hr), trang)
        dan(a + 0.07, 0.16, (mo * 0.55 * hr, mo * 0.65 * hr, 0.05 * hr), den, noi=0.025 * hr)
        dan(a + 0.1, 0.22, (0.03 * hr, 0.035 * hr, 0.03 * hr), M_phat((1, 1, 1), 2), noi=0.05 * hr)
    # lông mày nhướn (hồi hộp + phấn khích)
    dan(s * 0.33, 0.38, (0.17 * hr, 0.04 * hr, 0.04 * hr), toc, xoay=-s * 0.3)
# mũi, má, tai
dan(0, -0.08, (0.07 * hr, 0.06 * hr, 0.06 * hr), M([c * 0.92 for c in C['da']], 0.5, da=True), noi=0.02 * hr)
if LOOK != 3:
    for s in (-1, 1):
        dan(s * 0.55, -0.12, (0.1 * hr, 0.06 * hr, 0.02 * hr), M((1.0, 0.45, 0.45), 0.6))
for s in (-1, 1):
    cau(HC + Vector((s * HS.x * 0.98, 0.05 * hr, -0.05 * hr)), (0.1 * hr, 0.07 * hr, 0.14 * hr), da, sub=1)
# miệng cười há to
dan(0.04, -0.36, (0.3 * hr, 0.2 * hr, 0.04 * hr), M((0.2, 0.03, 0.05), 0.5), xoay=0.06)
dan(0.04, -0.235, (0.27 * hr, 0.05 * hr, 0.035 * hr), trang, noi=0.008 * hr, xoay=0.06)
dan(0.05, -0.45, (0.17 * hr, 0.08 * hr, 0.035 * hr), M((0.92, 0.35, 0.38), 0.5), noi=0.008 * hr)
# giọt mồ hôi (vẫn còn run)
p, n = tren_dau(-1.0, 0.35, 0.1 * hr)
giot = M((0.55, 0.85, 1.0), 0.15)
cau(p, (0.05 * hr, 0.04 * hr, 0.06 * hr), giot, sub=1)
que(p + Vector((0, 0, 0.03 * hr)), p + Vector((0, 0, 0.13 * hr)), 0.045 * hr, giot, r2=0.003)
# nơ đỏ + thẻ tên
cau((cx - 0.07, cy - ts[1] * 0.92, ttop - 0.08), (0.07, 0.03, 0.05), do, sub=1)
cau((cx + 0.07, cy - ts[1] * 0.92, ttop - 0.08), (0.07, 0.03, 0.05), do, sub=1)
cau((cx, cy - ts[1] * 0.97, ttop - 0.08), (0.03, 0.03, 0.03), do, sub=0)
hop((cx - ts[0] * 0.45, cy - ts[1] * 0.93, P['tz'] + ts[2] * 0.25), (0.13, 0.01, 0.06), M((1.0, 0.85, 0.2)), vat=0.005, rot=(0.25, 0, 0))
# tay: phải giơ đùi gà (bên phải màn hình), trái nắm chặt "yes!"
k = P['ks']; lr = P['lr']; hd = P['hd']
zsh = ttop - 0.12
S = Vector((cx + ts[0] * 0.85, cy, zsh)); E = Vector((cx + HS.x + 0.22 * k, cy - 0.05, zsh + 0.12)); H = Vector((cx + HS.x + 0.2 * k, cy - 0.2, hz + 0.4 * k))
cau(S, (lr * 1.4,) * 3, ao, sub=0); que(S, E, lr * 1.25, ao); tay_chan(E, H, lr, da)
cau(H, (hd, hd * 0.9, hd), da); cau(H + Vector((-0.06, -0.06, 0.02)) * (hd / 0.12), (hd * 0.45,) * 3, da)
S2 = Vector((cx - ts[0] * 0.85, cy, zsh)); E2 = S2 + Vector((-0.28, -0.05, -0.28)) * k; H2 = S2 + Vector((-0.12, -0.38, 0.0)) * k
cau(S2, (lr * 1.4,) * 3, ao, sub=0); que(S2, E2, lr * 1.25, ao); tay_chan(E2, H2, lr, da)
cau(H2, (hd, hd * 0.95, hd * 0.9), da)
# đùi gà
bone = M((0.98, 0.95, 0.88), 0.4); ga = M(C['ga'], 0.6)
que(H - Vector((0, 0, 0.2)), H + Vector((0, 0, 0.12)), 0.035 * k, bone)
cau(H - Vector((0.03, 0, 0.22)) * 1.0, (0.05 * k,) * 3, bone, sub=0); cau(H - Vector((-0.03, 0, 0.22)), (0.05 * k,) * 3, bone, sub=0)
TM = H + Vector((0.03, 0, 0.42)) * k
cau(TM + Vector((0, 0, 0.08)) * k, (0.24 * k, 0.22 * k, 0.24 * k), ga)
cau(TM - Vector((0, 0, 0.13)) * k, (0.15 * k, 0.14 * k, 0.2 * k), ga)
for i in range(14):
    a = random.uniform(0, 2 * math.pi); z = random.uniform(-0.8, 0.8)
    r = math.sqrt(1 - z * z)
    cau(TM + Vector((0.21 * k * r * math.cos(a), 0.19 * k * r * math.sin(a), 0.3 * k * z)), (0.045 * k,) * 3, ga, sub=0, seg=16)
# lấp lánh quanh đùi gà
lap = M_phat((1.0, 0.92, 0.4), 6)
for dx, dz, s in [(-0.35, 0.25, 1.0), (0.32, 0.45, 0.8), (0.4, -0.05, 0.6), (-0.25, 0.65, 0.65), (0.05, 0.78, 0.5)]:
    c = TM + Vector((dx, -0.15, dz)) * k
    hop(c, (0.14 * s, 0.01, 0.018 * s), lap, vat=0); hop(c, (0.018 * s, 0.01, 0.14 * s), lap, vat=0)

# ---------- máy quay + ánh sáng ----------
bpy.ops.object.camera_add(location=(0.12, -5.3, 1.9))
cam = bpy.context.object; sc.camera = cam; cam.data.lens = 54
d = Vector((0.15, 0.5, 2.12)) - cam.location; cam.rotation_mode = 'QUATERNION'; cam.rotation_quaternion = d.to_track_quat('-Z', 'Y')
cam.data.clip_end = 100

def den_vung(loc, toi, mau, nl, kt=3):
    bpy.ops.object.light_add(type='AREA', location=loc)
    o = bpy.context.object; o.data.color = mau; o.data.energy = nl; o.data.size = kt
    dd = Vector(toi) - Vector(loc); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = dd.to_track_quat('-Z', 'Y')

if LOOK == 2:
    bpy.ops.object.light_add(type='SUN', rotation=(math.radians(55), 0, math.radians(-35)))
    s = bpy.context.object.data; s.energy = 3.2; s.color = (1.0, 0.95, 0.88); s.angle = 0.03
    den_vung((1.4, 2.0, 3.0), (0, 0.4, 2.0), (0.6, 0.75, 1.0), 250, 1.5)
else:
    den_vung((-2.5, -4.0, 4.2), (0, 0.4, 1.9), (1.0, 0.92, 0.82), 260 if LOOK == 1 else 320, 3.5)
    den_vung((2.8, -3.5, 1.5), (0, 0.4, 1.9), (0.85, 0.9, 1.0), 70 if LOOK == 1 else 50, 3)
    den_vung((1.4, 2.0, 3.0), (0, 0.4, 2.0), (0.55, 0.7, 1.0), 160 if LOOK == 1 else 300, 1.5)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.09, 0.07, 0.06, 1)
w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.5 if LOOK != 3 else 0.35

# ---------- render ----------
r = sc.render; r.resolution_x = 1080; r.resolution_y = 1920; r.resolution_percentage = 50 if NHANH else 100
r.filepath = OUT; r.image_settings.file_format = 'PNG'
vl = sc.view_layers[0]; vl.use_pass_z = True; vl.use_pass_normal = True
if LOOK == 2:
    for ten in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
        try: r.engine = ten; break
        except Exception: pass
    sc.eevee.taa_render_samples = 16 if NHANH else 64
    sc.view_settings.view_transform = 'Standard'
    vien_muc(sc, muc=(0.04, 0.03, 0.09, 1), bao_hoa=1.15, khu_rang=True)
else:
    r.engine = 'CYCLES'; thiet_bi(sc)
    sc.cycles.samples = 32 if NHANH else 160; sc.cycles.use_denoising = True
    sc.view_settings.view_transform = 'Standard'
    if LOOK == 3:
        try: sc.view_settings.look = 'AgX - Punchy'
        except Exception as e: print('look', e)
        moi = bpy.app.version >= (5, 0, 0)
        nt = bpy.data.node_groups.new('ve', 'CompositorNodeTree'); sc.compositing_node_group = nt
        nt.interface.new_socket(name='Image', in_out='OUTPUT', socket_type='NodeSocketColor')
        N = nt.nodes; L = nt.links
        rl = N.new('CompositorNodeRLayers'); out = N.new('NodeGroupOutput'); cur = rl.outputs['Image']
        try:
            kw = N.new('CompositorNodeKuwahara')
            for ten, v in (('Size', 5), ('Uniformity', 4), ('Sharpness', 0.6), ('Eccentricity', 1.0)):
                if ten in kw.inputs: kw.inputs[ten].default_value = v
            for ten in ('Type', 'Variation'):
                if ten in kw.inputs:
                    try: kw.inputs[ten].default_value = 'Anisotropic'
                    except Exception as e: print('kuw', e)
            L.new(cur, kw.inputs[0]); cur = kw.outputs[0]
        except Exception as e: print('khong co Kuwahara', e)
        L.new(cur, out.inputs[0])
bpy.ops.render.render(write_still=True)
print('XONG', OUT)
