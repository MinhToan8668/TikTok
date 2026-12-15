# Phim 14 — thử 3 phong cách nhân vật 3D (phong cách B) cho cảnh 7: Takeshi giơ đùi gà như cúp.
# LOOK=1 chibi đất sét (Cycles) · LOOK=2 3D viền mực kiểu Spider-Verse (EEVEE, đổ bóng phẳng + chấm halftone)
# LOOK=3 mập mạp kiểu tranh vẽ (Cycles + lọc Kuwahara). LOOK=4 đất sét stop-motion · LOOK=5 low-poly phấn nhạt
# LOOK=6 anime cel (EEVEE, 2 tông + viền sáng rìa) · LOOK=7 nỉ/len, quầy bìa các-tông.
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
elif LOOK == 3:
    C = dict(da=(0.95, 0.62, 0.45), toc=(0.09, 0.06, 0.05), ao=(0.93, 0.9, 0.84), do=(0.85, 0.14, 0.14),
             tuong=(0.32, 0.62, 0.6), go=(0.62, 0.36, 0.18), bang=(0.1, 0.22, 0.2), ga=(0.82, 0.45, 0.1),
             tran=(0.85, 0.78, 0.6), san=(0.6, 0.25, 0.18))
elif LOOK == 4:   # đất sét: màu đậm, hơi đục như plasticine
    C = dict(da=(0.92, 0.6, 0.42), toc=(0.1, 0.07, 0.06), ao=(0.9, 0.88, 0.82), do=(0.78, 0.12, 0.12),
             tuong=(0.55, 0.72, 0.52), go=(0.55, 0.32, 0.16), bang=(0.15, 0.28, 0.4), ga=(0.85, 0.48, 0.12),
             tran=(0.9, 0.85, 0.7), san=(0.6, 0.25, 0.18))
elif LOOK == 5:   # low-poly: phấn nhạt
    C = dict(da=(1.0, 0.76, 0.62), toc=(0.22, 0.2, 0.32), ao=(0.98, 0.96, 0.92), do=(0.98, 0.45, 0.48),
             tuong=(0.72, 0.85, 0.95), go=(0.95, 0.72, 0.55), bang=(0.45, 0.6, 0.78), ga=(1.0, 0.7, 0.35),
             tran=(0.95, 0.92, 0.98), san=(0.9, 0.55, 0.55))
elif LOOK == 6:   # anime cel
    C = dict(da=(1.0, 0.84, 0.72), toc=(0.12, 0.1, 0.2), ao=(0.98, 0.98, 1.0), do=(0.9, 0.15, 0.22),
             tuong=(1.0, 0.9, 0.72), go=(0.7, 0.42, 0.25), bang=(0.12, 0.3, 0.32), ga=(0.96, 0.62, 0.2),
             tran=(1.0, 0.95, 0.85), san=(0.9, 0.3, 0.25))
else:             # nỉ / len
    C = dict(da=(0.98, 0.7, 0.55), toc=(0.2, 0.12, 0.08), ao=(0.95, 0.93, 0.88), do=(0.88, 0.18, 0.2),
             tuong=(0.95, 0.75, 0.45), go=(0.62, 0.42, 0.26), bang=(0.2, 0.45, 0.35), ga=(0.92, 0.55, 0.18),
             tran=(0.98, 0.9, 0.78), san=(0.6, 0.25, 0.18))

# ---------- vật liệu ----------
_cache = {}

def _nodes(m):
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    return nt.nodes, nt.links

def _mat_moi(N, L, col, rough, da):
    """Shader cho LOOK 4–7, trả về socket shader."""
    tc = N.new('ShaderNodeTexCoord')
    if LOOK == 6:
        # cel 2 tông bóng cứng + viền sáng rìa (rim)
        df = N.new('ShaderNodeBsdfDiffuse'); df.inputs['Color'].default_value = (1, 1, 1, 1)
        s2 = N.new('ShaderNodeShaderToRGB'); L.new(df.outputs[0], s2.inputs[0])
        bw = N.new('ShaderNodeRGBToBW'); L.new(s2.outputs[0], bw.inputs[0])
        cr = N.new('ShaderNodeValToRGB'); cr.color_ramp.interpolation = 'CONSTANT'
        el = cr.color_ramp.elements
        el[0].position = 0.0; el[0].color = (0.66, 0.5, 0.62, 1)
        el[1].position = 0.24; el[1].color = (1, 1, 1, 1)
        L.new(bw.outputs[0], cr.inputs[0])
        mu = N.new('ShaderNodeMix'); mu.data_type = 'RGBA'; mu.blend_type = 'MULTIPLY'
        mu.inputs[0].default_value = 1.0; mu.inputs[6].default_value = (*col, 1); L.new(cr.outputs[0], mu.inputs[7])
        lw = N.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = 0.5
        gt = N.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = 0.72
        L.new(lw.outputs['Facing'], gt.inputs[0])
        rm = N.new('ShaderNodeMath'); rm.operation = 'MULTIPLY'; rm.inputs[1].default_value = 0.45; L.new(gt.outputs[0], rm.inputs[0])
        ad = N.new('ShaderNodeMix'); ad.data_type = 'RGBA'; ad.blend_type = 'SCREEN'
        L.new(rm.outputs[0], ad.inputs[0]); L.new(mu.outputs[2], ad.inputs[6]); ad.inputs[7].default_value = (1.0, 0.92, 0.75, 1)
        em = N.new('ShaderNodeEmission'); L.new(ad.outputs[2], em.inputs['Color'])
        return em.outputs[0]
    b = N.new('ShaderNodeBsdfPrincipled')
    if LOOK == 5:
        b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = 0.9
        return b.outputs[0]
    if LOOK == 4:
        # plasticine: dấu vân tay (vòng sóng méo) + gợn nặn
        b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = 0.62
        b.inputs['Subsurface Weight'].default_value = 0.15 if da else 0.06
        b.inputs['Subsurface Radius'].default_value = (0.3, 0.15, 0.1); b.inputs['Subsurface Scale'].default_value = 0.03
        wv = N.new('ShaderNodeTexWave'); wv.wave_type = 'RINGS'
        wv.inputs['Scale'].default_value = 9; wv.inputs['Distortion'].default_value = 6; wv.inputs['Detail'].default_value = 3
        L.new(tc.outputs['Object'], wv.inputs['Vector'])
        nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 4; nz.inputs['Detail'].default_value = 3
        L.new(tc.outputs['Object'], nz.inputs['Vector'])
        mk = N.new('ShaderNodeMath'); mk.operation = 'GREATER_THAN'; mk.inputs[1].default_value = 0.62
        L.new(nz.outputs['Fac'], mk.inputs[0])
        h = N.new('ShaderNodeMath'); h.operation = 'MULTIPLY'; L.new(wv.outputs['Fac'], h.inputs[0]); L.new(mk.outputs[0], h.inputs[1])
        nz2 = N.new('ShaderNodeTexNoise'); nz2.inputs['Scale'].default_value = 12; nz2.inputs['Detail'].default_value = 4
        L.new(tc.outputs['Object'], nz2.inputs['Vector'])
        h2 = N.new('ShaderNodeMath'); h2.operation = 'MULTIPLY_ADD'; h2.inputs[1].default_value = 0.6
        L.new(h.outputs[0], h2.inputs[0]); L.new(nz2.outputs['Fac'], h2.inputs[2])
        bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = 0.45; bu.inputs['Distance'].default_value = 0.01
        L.new(h2.outputs[0], bu.inputs['Height']); L.new(bu.outputs[0], b.inputs['Normal'])
        return b.outputs[0]
    # LOOK 7: nỉ — sợi lăn tăn, sheen, đường khâu ở xích đạo vật thể
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 260; nz.inputs['Detail'].default_value = 6
    nz.inputs['Roughness'].default_value = 0.7
    L.new(tc.outputs['Object'], nz.inputs['Vector'])
    hv = N.new('ShaderNodeHueSaturation'); hv.inputs['Color'].default_value = (*col, 1)
    mm = N.new('ShaderNodeMapRange'); mm.inputs[3].default_value = 0.82; mm.inputs[4].default_value = 1.12
    L.new(nz.outputs['Fac'], mm.inputs[0]); L.new(mm.outputs[0], hv.inputs['Value'])
    sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sp.inputs[0])
    az = N.new('ShaderNodeMath'); az.operation = 'ABSOLUTE'; L.new(sp.outputs[2], az.inputs[0])
    band = N.new('ShaderNodeMath'); band.operation = 'LESS_THAN'; band.inputs[1].default_value = -1.0 if da else 0.025; L.new(az.outputs[0], band.inputs[0])
    at = N.new('ShaderNodeMath'); at.operation = 'ARCTAN2'; L.new(sp.outputs[1], at.inputs[0]); L.new(sp.outputs[0], at.inputs[1])
    sn = N.new('ShaderNodeMath'); sn.operation = 'SINE'
    k30 = N.new('ShaderNodeMath'); k30.operation = 'MULTIPLY'; k30.inputs[1].default_value = 40; L.new(at.outputs[0], k30.inputs[0])
    L.new(k30.outputs[0], sn.inputs[0])
    ds = N.new('ShaderNodeMath'); ds.operation = 'GREATER_THAN'; ds.inputs[1].default_value = 0.1; L.new(sn.outputs[0], ds.inputs[0])
    st = N.new('ShaderNodeMath'); st.operation = 'MULTIPLY'; L.new(band.outputs[0], st.inputs[0]); L.new(ds.outputs[0], st.inputs[1])
    mi = N.new('ShaderNodeMix'); mi.data_type = 'RGBA'; L.new(st.outputs[0], mi.inputs[0])
    L.new(hv.outputs[0], mi.inputs[6]); mi.inputs[7].default_value = (0.98, 0.95, 0.85, 1)
    L.new(mi.outputs[2], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.95
    b.inputs['Sheen Weight'].default_value = 1.0; b.inputs['Sheen Roughness'].default_value = 0.35
    b.inputs['Sheen Tint'].default_value = (1, 1, 1, 1)
    bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = 0.5; bu.inputs['Distance'].default_value = 0.004
    L.new(nz.outputs['Fac'], bu.inputs['Height']); L.new(bu.outputs[0], b.inputs['Normal'])
    return b.outputs[0]

def M_bia():
    """Bìa các-tông gợn sóng (LOOK 7)."""
    if 'bia' in _cache: return _cache['bia']
    m = bpy.data.materials.new('bia'); N, L = _nodes(m)
    tc = N.new('ShaderNodeTexCoord')
    wv = N.new('ShaderNodeTexWave'); wv.wave_type = 'BANDS'; wv.bands_direction = 'X'
    wv.inputs['Scale'].default_value = 14; L.new(tc.outputs['Object'], wv.inputs['Vector'])
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 40; L.new(tc.outputs['Object'], nz.inputs['Vector'])
    hv = N.new('ShaderNodeHueSaturation'); hv.inputs['Color'].default_value = (0.72, 0.5, 0.3, 1)
    mm = N.new('ShaderNodeMapRange'); mm.inputs[3].default_value = 0.85; mm.inputs[4].default_value = 1.1
    L.new(nz.outputs['Fac'], mm.inputs[0]); L.new(mm.outputs[0], hv.inputs['Value'])
    b = N.new('ShaderNodeBsdfPrincipled'); b.inputs['Roughness'].default_value = 0.9
    L.new(hv.outputs[0], b.inputs['Base Color'])
    bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = 0.25; L.new(wv.outputs['Fac'], bu.inputs['Height'])
    L.new(bu.outputs[0], b.inputs['Normal'])
    o = N.new('ShaderNodeOutputMaterial'); L.new(b.outputs[0], o.inputs['Surface'])
    _cache['bia'] = m; return m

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
    if LOOK in (4, 5, 6, 7):
        L.new(_mat_moi(N, L, col, rough, da), o.inputs['Surface'])
        _cache[key] = m; return m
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
    if LOOK == 5: sub = 0; muot = False
    o.data.materials.append(m)
    if muot:
        for p in o.data.polygons: p.use_smooth = True
    if sub:
        md = o.modifiers.new('sub', 'SUBSURF'); md.levels = sub; md.render_levels = sub
    return o

def cau(loc, scale, m, rot=None, sub=1, seg=32):
    if LOOK == 5: seg = min(seg, 10)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=max(seg // 2, 4), location=loc)
    o = bpy.context.object; o.scale = scale
    if rot is not None:
        o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = rot
    return _xong(o, m, sub)

def hop(c, kt, m, vat=0.02, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=c, rotation=rot)
    o = bpy.context.object; o.scale = kt
    bpy.ops.object.transform_apply(scale=True)
    if vat:
        bv = o.modifiers.new('bv', 'BEVEL'); bv.width = vat; bv.segments = 1 if LOOK == 5 else 3
    return _xong(o, m, 0)

def que(p1, p2, r, m, r2=None):
    p1, p2 = Vector(p1), Vector(p2); d = p2 - p1
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d.length, location=(p1 + p2) / 2, vertices=8 if LOOK == 5 else 24)
    else:
        bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=d.length, location=(p1 + p2) / 2, vertices=8 if LOOK == 5 else 32)
    o = bpy.context.object; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Z', 'Y')
    _xong(o, m, 0)
    if LOOK != 5:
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
BX, BZ = -0.6, 3.0   # bảng nằm trọn trong khung hình (trước đây bị cắt mép trái)
hop((BX, WY - 0.06, BZ), (1.1, 0.06, 0.8), M(C['bang'], 0.7))
hop((BX, WY - 0.08, BZ), (1.18, 0.04, 0.88), go)
vang = M_phat((1.0, 0.85, 0.3), 1.0) if LOOK != 2 else M((1.0, 0.85, 0.3))
trang_chu = M_phat((1, 1, 1), 0.8) if LOOK != 2 else M((1, 1, 1))
chu('FRIED CHICKEN', (BX, WY - 0.1, BZ + 0.22), 0.13, vang)
chu('1 PIECE ...... 90', (BX, WY - 0.1, BZ + 0.0), 0.075, trang_chu)
chu('PARTY BUCKET . 900', (BX, WY - 0.1, BZ - 0.16), 0.075, trang_chu)
# trần + đèn treo
tran_o = hop((0, 0.5, 5.0), (6, 6, 0.1), M(C['tran'], 0.8), vat=0)
if LOOK == 6: tran_o.visible_shadow = False   # tránh mảng bóng trần đè kín tường
for x, y, z in [(-0.75, 0.9, 3.7), (1.05, 0.2, 3.62)]:
    que((x, y, 5.0), (x, y, z + 0.18), 0.012, M((0.1, 0.1, 0.1)))
    que((x, y, z + 0.2), (x, y, z - 0.02), 0.04, M(C['do'], 0.35), r2=0.2)
    cau((x, y, z - 0.04), (0.09, 0.09, 0.09), M_phat((1.0, 0.8, 0.5), 12), sub=0)
    bpy.ops.object.light_add(type='POINT', location=(x, y, z - 0.2))
    l = bpy.context.object.data; l.color = (1.0, 0.72, 0.45); l.energy = (12 if LOOK == 5 else 35) if LOOK != 2 else 40; l.shadow_soft_size = 0.15

# ---------- ngoài cửa sổ: phố tuyết lúc chạng vạng ----------
bpy.ops.mesh.primitive_plane_add(size=40, location=(2, 20, 4), rotation=(math.pi / 2, 0, 0))
bt = bpy.context.object; mt = bpy.data.materials.new('troi'); N, L = _nodes(mt)
tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sp.inputs[0])
cr = N.new('ShaderNodeValToRGB'); L.new(sp.outputs[1], cr.inputs[0])
cr.color_ramp.elements[0].position = 0.45; cr.color_ramp.elements[0].color = (0.55, 0.45, 0.75, 1)
cr.color_ramp.elements[1].position = 0.62; cr.color_ramp.elements[1].color = (0.06, 0.12, 0.42, 1)
if LOOK == 6:   # trời chạng vạng kiểu tranh anime: cam hồng → tím → xanh đậm
    cr.color_ramp.elements[0].position = 0.42; cr.color_ramp.elements[0].color = (1.0, 0.55, 0.35, 1)
    e_ = cr.color_ramp.elements.new(0.52); e_.color = (0.75, 0.4, 0.65, 1)
    cr.color_ramp.elements[2].position = 0.64; cr.color_ramp.elements[2].color = (0.1, 0.15, 0.5, 1)
elif LOOK == 5:
    cr.color_ramp.elements[0].color = (0.85, 0.7, 0.9, 1); cr.color_ramp.elements[1].color = (0.35, 0.45, 0.8, 1)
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
than_quay = M_bia() if LOOK == 7 else trang
hop((0, -0.3, 0.42), (3.2, 0.5, 0.84), than_quay, vat=0.03)
for i in range(9):
    hop((-1.42 + i * 0.355, -0.56, 0.42), (0.18, 0.02, 0.76), do, vat=0.005)
hop((0, -0.3, 0.88), (3.4, 0.75, 0.08), M_bia() if LOOK == 7 else go, vat=0.025)

def xo(x, y, z, k=1.0):
    bpy.ops.mesh.primitive_cone_add(radius1=0.21 * k, radius2=0.28 * k, depth=0.5 * k, location=(x, y, z + 0.25 * k), vertices=12 if LOOK == 5 else 48)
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
    if LOOK in (2, 6):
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
_truoc_nv = set(bpy.data.objects)   # KHONG_NGUOI=1: bỏ Takeshi 3D, để ghép nhân vật que 2D
if LOOK in (1, 4, 7):
    P = dict(hr=0.62, hs=(1.06, 0.96, 0.92), tz=1.05, ts=(0.4, 0.34, 0.5), lr=0.08, hd=0.12, ks=1.0)
elif LOOK in (2, 5, 6):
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
mo = 0.17 if LOOK in (1, 5, 7) else (0.19 if LOOK == 6 else 0.14)
if LOOK == 7:   # mắt nút áo bóng
    den = bpy.data.materials.new('nut'); _N, _L = _nodes(den)
    _b = _N.new('ShaderNodeBsdfPrincipled'); _b.inputs['Base Color'].default_value = (0.01, 0.01, 0.015, 1)
    _b.inputs['Roughness'].default_value = 0.12; _o = _N.new('ShaderNodeOutputMaterial'); _L.new(_b.outputs[0], _o.inputs['Surface'])
for s in (-1, 1):
    a = s * 0.33
    if LOOK == 6:   # mắt anime: tròng to, mống nâu, hai đốm sáng
        dan(a, 0.05, (mo * hr, mo * 1.45 * hr, 0.05 * hr), trang)
        dan(a + 0.06, 0.1, (mo * 0.72 * hr, mo * 1.05 * hr, 0.05 * hr), M((0.35, 0.18, 0.1)), noi=0.02 * hr)
        dan(a + 0.07, 0.12, (mo * 0.4 * hr, mo * 0.6 * hr, 0.05 * hr), den, noi=0.032 * hr)
        dan(a + 0.12, 0.22, (0.05 * hr, 0.06 * hr, 0.03 * hr), M_phat((1, 1, 1), 2), noi=0.05 * hr)
        dan(a + 0.01, 0.02, (0.025 * hr, 0.025 * hr, 0.02 * hr), M_phat((1, 1, 1), 2), noi=0.05 * hr)
    elif LOOK in (1, 5, 7):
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
u = hd / 0.12   # tỉ lệ bàn tay

def canh_tay(S, E, W):
    """Tay áo ngắn + cánh tay thon dần tới cổ tay."""
    M_ = S + (E - S) * 0.62
    cau(S, (lr * 1.45,) * 3, ao, sub=0)
    que(S, M_, lr * 1.5, ao, r2=lr * 1.6)                     # tay áo loe nhẹ
    que(M_, E, lr * 1.1, da); cau(E, (lr * 1.12,) * 3, da, sub=0)
    que(E, W, lr * 1.08, da, r2=lr * 0.85); cau(W, (lr * 0.86,) * 3, da, sub=0)

def nam_tay(H, quanh=True):
    """Bàn tay nắm quanh trục dọc qua H: lòng bàn tay sau trục, 4 ngón cong ôm phía trước, ngón cái đè lên."""
    cau(H + Vector((0.07, 0.035, 0.0)) * u, (hd * 0.78, hd * 0.62, hd * 0.95), da)
    fr = 0.034 * u; R = 0.078 * u
    for i in range(4):
        z = (-0.08 + 0.052 * i) * u
        dai = 1.0 if i in (1, 2) else 0.88
        goc = [math.radians(g) for g in (15, -40, -95, -150 * dai)]
        pts = [H + Vector((R * math.cos(g), R * math.sin(g), z)) for g in goc]
        for j in range(3):
            que(pts[j], pts[j + 1], fr * (1.0 - 0.06 * j), da)
            cau(pts[j + 1], (fr * (1.0 - 0.06 * j),) * 3, da, sub=0, seg=16)
    # ngón cái: từ gốc bàn tay vòng qua đè lên ngón trỏ
    t0 = H + Vector((0.075, -0.04, 0.07)) * u; t1 = H + Vector((0.02, -0.095, 0.1)) * u; t2 = H + Vector((-0.045, -0.085, 0.085)) * u
    que(t0, t1, 0.04 * u, da); cau(t1, (0.04 * u,) * 3, da, sub=0, seg=16)
    que(t1, t2, 0.036 * u, da); cau(t2, (0.036 * u,) * 3, da, sub=0, seg=16)

W = H + Vector((0.07, 0.02, -0.14)) * u
canh_tay(S, E, W)
nam_tay(H)
# tay trái nắm chặt "yes!" ở dưới
S2 = Vector((cx - ts[0] * 0.85, cy, zsh)); E2 = S2 + Vector((-0.28, -0.05, -0.28)) * k; H2 = S2 + Vector((-0.12, -0.38, 0.0)) * k
W2 = H2 + Vector((-0.04, 0.06, -0.06)) * u
canh_tay(S2, E2, W2)
cau(H2, (hd * 0.95, hd * 0.85, hd * 0.9), da)
for i in range(4):   # đốt ngón tay nắm lại
    cau(H2 + Vector((-0.06 + 0.04 * i, -0.075, 0.03 - 0.004 * i)) * u, (0.034 * u,) * 3, da, sub=0, seg=16)
cau(H2 + Vector((0.07, -0.05, 0.05)) * u, (0.04 * u, 0.035 * u, 0.05 * u), da, sub=0, seg=16)
# đùi gà: xương có hai núm ở dưới, thịt hình giọt nước (tiện tròn) phía trên
bone = M((0.98, 0.95, 0.88), 0.4); ga = M(C['ga'], 0.6)
day = H - Vector((0, 0, 0.17)) * k
que(day, H + Vector((0, 0, 0.14)) * k, 0.035 * k, bone)
for dx in (-0.035, 0.035):
    cau(day + Vector((dx, 0, -0.02)) * k, (0.055 * k, 0.05 * k, 0.05 * k), bone, sub=0)

def tien(goc, truc, prof, m, nvong=32):
    """Tạo khối tròn xoay: prof = [(t, r)] dọc trục từ điểm goc."""
    import bmesh
    me = bpy.data.meshes.new('tien'); ob = bpy.data.objects.new('tien', me); bpy.context.collection.objects.link(ob)
    bm = bmesh.new(); vong = []
    for t, rr in prof:
        if rr <= 1e-4:
            vong.append([bm.verts.new((0, 0, t))]); continue
        vong.append([bm.verts.new((rr * math.cos(2 * math.pi * i / nvong), rr * math.sin(2 * math.pi * i / nvong), t)) for i in range(nvong)])
    for A, B in zip(vong, vong[1:]):
        if len(A) == 1:
            for i in range(nvong): bm.faces.new((A[0], B[i], B[(i + 1) % nvong]))
        elif len(B) == 1:
            for i in range(nvong): bm.faces.new((A[i], A[(i + 1) % nvong], B[0]))
        else:
            for i in range(nvong): bm.faces.new((A[i], A[(i + 1) % nvong], B[(i + 1) % nvong], B[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    ob.location = goc; ob.rotation_mode = 'QUATERNION'; ob.rotation_quaternion = Vector(truc).to_track_quat('Z', 'Y')
    return _xong(ob, m, 1)

Lm = 0.56 * k; Rm = 0.22 * k; n_t = 6 if LOOK == 5 else 22
prof = [(0.0, 0.0)]
for i in range(n_t + 1):
    t = i / n_t
    rr = 0.045 * k + (Rm - 0.045 * k) * math.sin(math.pi / 2 * t / 0.66) if t <= 0.66 else Rm * math.sqrt(max(0.0, 1 - ((t - 0.66) / 0.34) ** 2))
    prof.append((t * Lm, rr))
prof[1] = (0.0, 0.045 * k)
truc = (0.18, -0.05, 1.0)
goc_thit = H + Vector((0, 0, 0.1)) * k
thit = tien(goc_thit, truc, prof, ga, nvong=8 if LOOK == 5 else 32)
if LOOK != 5:   # lớp vỏ chiên giòn gồ ghề
    tx = bpy.data.textures.new('gion', 'CLOUDS'); tx.noise_scale = 0.06
    dp = thit.modifiers.new('gion', 'DISPLACE'); dp.texture = tx; dp.strength = 0.03 * k; dp.mid_level = 0.5
TM = goc_thit + Vector(truc).normalized() * (Lm * 0.55)
# lấp lánh quanh đùi gà
lap = M_phat((1.0, 0.92, 0.4), 6)
for dx, dz, s in [(-0.35, 0.25, 1.0), (0.32, 0.45, 0.8), (0.4, -0.05, 0.6), (-0.25, 0.65, 0.65), (0.05, 0.78, 0.5)]:
    c = TM + Vector((dx, -0.15, dz)) * k
    hop(c, (0.14 * s, 0.01, 0.018 * s), lap, vat=0); hop(c, (0.018 * s, 0.01, 0.14 * s), lap, vat=0)

if os.environ.get('KHONG_NGUOI') == '1':
    for _o in [o for o in bpy.data.objects if o not in _truoc_nv]: bpy.data.objects.remove(_o, do_unlink=True)

# ---------- máy quay + ánh sáng ----------
bpy.ops.object.camera_add(location=(0.12, -5.3, 1.9))
cam = bpy.context.object; sc.camera = cam; cam.data.lens = 54
d = Vector((0.15, 0.5, 2.12)) - cam.location; cam.rotation_mode = 'QUATERNION'; cam.rotation_quaternion = d.to_track_quat('-Z', 'Y')
cam.data.clip_end = 100

def den_vung(loc, toi, mau, nl, kt=3):
    bpy.ops.object.light_add(type='AREA', location=loc)
    o = bpy.context.object; o.data.color = mau; o.data.energy = nl * (0.3 if LOOK == 5 else 1.0); o.data.size = kt
    dd = Vector(toi) - Vector(loc); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = dd.to_track_quat('-Z', 'Y')

if LOOK in (2, 6):
    bpy.ops.object.light_add(type='SUN', rotation=(math.radians(55), 0, math.radians(-35)))
    s = bpy.context.object.data; s.energy = 3.2; s.color = (1.0, 0.95, 0.88); s.angle = 0.03
    den_vung((1.4, 2.0, 3.0), (0, 0.4, 2.0), (0.6, 0.75, 1.0), 250, 1.5)
else:
    den_vung((-2.5, -4.0, 4.2), (0, 0.4, 1.9), (1.0, 0.92, 0.82), 260 if LOOK == 1 else 320, 3.5)
    den_vung((2.8, -3.5, 1.5), (0, 0.4, 1.9), (0.85, 0.9, 1.0), 70 if LOOK == 1 else 50, 3)
    den_vung((1.4, 2.0, 3.0), (0, 0.4, 2.0), (0.55, 0.7, 1.0), 160 if LOOK == 1 else 300, 1.5)
    if LOOK == 5:   # nắng xiên để các mặt phẳng tách tông rõ
        bpy.ops.object.light_add(type='SUN', rotation=(math.radians(50), 0, math.radians(-40)))
        s_ = bpy.context.object.data; s_.energy = 1.6; s_.color = (1.0, 0.95, 0.9); s_.angle = 0.02
    if LOOK == 4:   # đèn chính lớn, mềm như studio stop-motion
        den_vung((-1.5, -3.0, 3.5), (0, 0.4, 2.0), (1.0, 0.95, 0.88), 60, 5)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.09, 0.07, 0.06, 1) if LOOK != 5 else (0.5, 0.45, 0.55, 1)
w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.5 if LOOK != 3 else 0.35

# ---------- render ----------
r = sc.render; r.resolution_x = 1080; r.resolution_y = 1920; r.resolution_percentage = 50 if NHANH else 100
r.filepath = OUT; r.image_settings.file_format = 'PNG'
vl = sc.view_layers[0]; vl.use_pass_z = True; vl.use_pass_normal = True
if LOOK in (2, 6):
    for ten in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
        try: r.engine = ten; break
        except Exception: pass
    sc.eevee.taa_render_samples = 16 if NHANH else 64
    sc.view_settings.view_transform = 'Standard'
    vien_muc(sc, muc=(0.04, 0.03, 0.09, 1) if LOOK == 2 else (0.18, 0.1, 0.16, 1), bao_hoa=1.15 if LOOK == 2 else 1.3, khu_rang=True)
else:
    r.engine = 'CYCLES'; thiet_bi(sc)
    sc.cycles.samples = 32 if NHANH else 160; sc.cycles.use_denoising = True
    if LOOK == 4:   # độ sâu trường ảnh nông như máy ảnh stop-motion
        cam.data.dof.use_dof = True; cam.data.dof.focus_distance = (HC - cam.location).length
        cam.data.dof.aperture_fstop = 0.35
        sc.view_settings.view_transform = 'AgX'
        try: sc.view_settings.look = 'AgX - Punchy'
        except Exception as e: print('look', e)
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
if os.environ.get('KHONG_RENDER') != '1':   # phim14_3d.py dùng lại cảnh, tự render
    bpy.ops.render.render(write_still=True)
    print('XONG', OUT)
