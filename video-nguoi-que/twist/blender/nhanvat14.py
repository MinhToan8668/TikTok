# Phim 14 — dựng nhân vật 3D kiểu hoạt hình điện ảnh (đầu to, mắt to bóng, mày đậm) hoàn toàn bằng code.
# Mỗi nhân vật: đầu + mắt (lòng trắng, mống mắt, con ngươi, lớp giác mạc bóng) + mí mắt có viền mi,
# lông mày và miệng có shape key (biểu cảm: len/gian/buon; miệng: cuoi/cuoi_to/buon/A/E/O/M),
# tóc metaball, quần áo dựng bằng ống, khung xương armature (các phần gắn cứng vào xương để tạo dáng / đi bộ).
# Chạy (trong thư mục twist):
#   blender -b -P blender/nhanvat14.py -- sheet <tên> <thư mục ra> [mẫu]     render các ô của bảng thiết kế
#   blender -b -P blender/nhanvat14.py -- lineup all <thư mục ra> [mẫu]      render cả dàn nhân vật đứng cạnh nhau
#   thêm biến môi trường LUU=work/nhanvat14.blend để lưu file .blend
import bpy, bmesh, math, os, sys
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['sheet', 'takeshi', '/tmp/nv14']
CHE_DO, TEN, OUT = argv[0], argv[1], argv[2]
MAU = int(argv[3]) if len(argv) > 3 else 64
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
V = Vector

# ---------------------------------------------------------------- vật liệu
_vl = {}


def vl(ten, mau, nham=0.5, sss=0.0, sheen=0.0, coat=0.0, kim=0.0, nhieu=0.0, nhieu_co=60.0):
    if ten in _vl:
        return _vl[ten]
    m = bpy.data.materials.new(ten)
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*mau, 1)
    p.inputs['Roughness'].default_value = nham
    p.inputs['Metallic'].default_value = kim
    if sss:
        p.inputs['Subsurface Weight'].default_value = sss
        p.inputs['Subsurface Radius'].default_value = (1.0, 0.35, 0.2)
        p.inputs['Subsurface Scale'].default_value = 0.012
    if sheen:
        p.inputs['Sheen Weight'].default_value = sheen
        p.inputs['Sheen Tint'].default_value = (1, 1, 1, 1)
    if coat:
        p.inputs['Coat Weight'].default_value = coat
        p.inputs['Coat Roughness'].default_value = 0.08
    if nhieu:   # vân nổi nhẹ (vải, da gà rán, tóc)
        tc = nt.nodes.new('ShaderNodeTexCoord')
        nz = nt.nodes.new('ShaderNodeTexNoise')
        nz.inputs['Scale'].default_value = nhieu_co
        nz.inputs['Detail'].default_value = 6
        bp = nt.nodes.new('ShaderNodeBump')
        bp.inputs['Strength'].default_value = nhieu
        nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
        nt.links.new(nz.outputs['Fac'], bp.inputs['Height'])
        nt.links.new(bp.outputs['Normal'], p.inputs['Normal'])
    _vl[ten] = m
    return m


def vl_toc(ten, mau, bong=None):
    """Tóc: bóng mềm (không bóng nhựa), ánh sheen nhẹ xanh-nâu, vân sợi nhỏ dọc lọn."""
    if ten in _vl:
        return _vl[ten]
    m = bpy.data.materials.new(ten)
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*mau, 1)
    p.inputs['Roughness'].default_value = 0.42
    p.inputs['Specular IOR Level'].default_value = 0.35
    p.inputs['Sheen Weight'].default_value = 0.35
    p.inputs['Sheen Tint'].default_value = (0.75, 0.8, 1.0, 1)
    p.inputs['Coat Weight'].default_value = 0.0
    tc = nt.nodes.new('ShaderNodeTexCoord')
    nz = nt.nodes.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = 260
    nz.inputs['Detail'].default_value = 2
    bp = nt.nodes.new('ShaderNodeBump')
    bp.inputs['Strength'].default_value = 0.12
    nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
    nt.links.new(nz.outputs['Fac'], bp.inputs['Height'])
    nt.links.new(bp.outputs['Normal'], p.inputs['Normal'])
    _vl[ten] = m
    return m


def vl_da(ten, mau, hong=0.0):
    """Da: tán xạ dưới bề mặt, ửng hồng ở má / mũi / tai / môi (thuộc tính 'hong' của lưới hoặc hằng số 'hong')."""
    if ten in _vl:
        return _vl[ten]
    m = bpy.data.materials.new(ten)
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes['Principled BSDF']
    p.inputs['Roughness'].default_value = 0.48
    p.inputs['Subsurface Weight'].default_value = 0.4
    p.inputs['Subsurface Radius'].default_value = (1.0, 0.38, 0.22)
    p.inputs['Subsurface Scale'].default_value = 0.02
    p.inputs['Specular IOR Level'].default_value = 0.4
    at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'hong'
    ad = nt.nodes.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'
    ad.inputs[1].default_value = 0.5; ad.inputs[2].default_value = hong * 0.5
    nt.links.new(at.outputs['Fac'], ad.inputs[0])
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.clamp_factor = True
    mx.inputs[6].default_value = (*mau, 1)
    mx.inputs[7].default_value = (mau[0] * 0.98, mau[1] * 0.55, mau[2] * 0.5, 1)
    nt.links.new(ad.outputs[0], mx.inputs[0])
    nt.links.new(mx.outputs[2], p.inputs['Base Color'])
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 300
    mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = 0.4; mr.inputs['To Max'].default_value = 0.56
    nt.links.new(nz.outputs['Fac'], mr.inputs['Value'])
    nt.links.new(mr.outputs['Result'], p.inputs['Roughness'])
    _vl[ten] = m
    return m


def vl_mat(ten, mong, r_mat):
    """Mắt: lòng trắng + mống mắt + con ngươi vẽ theo toạ độ vật thể (trục -Y là hướng nhìn), phủ lớp bóng."""
    m = bpy.data.materials.new(ten)
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes['Principled BSDF']
    p.inputs['Roughness'].default_value = 0.25
    p.inputs['Coat Weight'].default_value = 1.0
    p.inputs['Coat Roughness'].default_value = 0.02
    p.inputs['Subsurface Weight'].default_value = 0.15
    p.inputs['Subsurface Radius'].default_value = (1, 0.5, 0.4)
    p.inputs['Subsurface Scale'].default_value = 0.005
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sx = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['Object'], sx.inputs[0])
    m1 = nt.nodes.new('ShaderNodeMath'); m1.operation = 'MULTIPLY'
    nt.links.new(sx.outputs['X'], m1.inputs[0]); nt.links.new(sx.outputs['X'], m1.inputs[1])
    m2 = nt.nodes.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'
    nt.links.new(sx.outputs['Z'], m2.inputs[0]); nt.links.new(sx.outputs['Z'], m2.inputs[1])
    m3 = nt.nodes.new('ShaderNodeMath'); m3.operation = 'ADD'
    nt.links.new(m1.outputs[0], m3.inputs[0]); nt.links.new(m2.outputs[0], m3.inputs[1])
    m4 = nt.nodes.new('ShaderNodeMath'); m4.operation = 'SQRT'
    nt.links.new(m3.outputs[0], m4.inputs[0])
    m5 = nt.nodes.new('ShaderNodeMath'); m5.operation = 'DIVIDE'; m5.inputs[1].default_value = r_mat
    nt.links.new(m4.outputs[0], m5.inputs[0])
    # phía sau mắt (y > 0) luôn là lòng trắng
    m6 = nt.nodes.new('ShaderNodeMath'); m6.operation = 'GREATER_THAN'; m6.inputs[1].default_value = 0.0
    nt.links.new(sx.outputs['Y'], m6.inputs[0])
    m7 = nt.nodes.new('ShaderNodeMath'); m7.operation = 'MAXIMUM'
    nt.links.new(m5.outputs[0], m7.inputs[0]); nt.links.new(m6.outputs[0], m7.inputs[1])
    cr = nt.nodes.new('ShaderNodeValToRGB')
    e = cr.color_ramp.elements
    e[0].position = 0.0; e[0].color = (0.005, 0.004, 0.004, 1)
    e[1].position = 1.0; e[1].color = (0.93, 0.91, 0.89, 1)
    toi = tuple(c * 0.35 for c in mong)
    for pos, col in ((0.27, (0.005, 0.004, 0.004)), (0.30, toi), (0.42, mong), (0.53, tuple(min(1, c * 1.35) for c in mong)),
                     (0.585, toi), (0.61, (0.02, 0.015, 0.012)), (0.64, (0.86, 0.83, 0.8))):
        el = e.new(pos); el.color = (*col, 1)
    nt.links.new(m7.outputs[0], cr.inputs['Fac'])
    nt.links.new(cr.outputs['Color'], p.inputs['Base Color'])
    return m


def vl_soc(ten, c1, c2, so=12):
    """Sọc dọc quanh trục Z (xô gà, khăn quàng)."""
    m = bpy.data.materials.new(ten)
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes['Principled BSDF']
    p.inputs['Roughness'].default_value = 0.3
    p.inputs['Coat Weight'].default_value = 0.4
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sx = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['Object'], sx.inputs[0])
    at = nt.nodes.new('ShaderNodeMath'); at.operation = 'ARCTAN2'
    nt.links.new(sx.outputs['Y'], at.inputs[0]); nt.links.new(sx.outputs['X'], at.inputs[1])
    ml = nt.nodes.new('ShaderNodeMath'); ml.operation = 'MULTIPLY'; ml.inputs[1].default_value = so / (2 * math.pi)
    nt.links.new(at.outputs[0], ml.inputs[0])
    fr = nt.nodes.new('ShaderNodeMath'); fr.operation = 'FRACT'
    nt.links.new(ml.outputs[0], fr.inputs[0])
    gt = nt.nodes.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = 0.5
    nt.links.new(fr.outputs[0], gt.inputs[0])
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'
    mx.inputs[6].default_value = (*c1, 1); mx.inputs[7].default_value = (*c2, 1)
    nt.links.new(gt.outputs[0], mx.inputs[0])
    nt.links.new(mx.outputs[2], p.inputs['Base Color'])
    return m


# ---------------------------------------------------------------- hình khối
def gan(ob, m, smooth=True, sub=2):
    if m is not None:
        ob.data.materials.append(m)
    if smooth and ob.type == 'MESH':
        for f in ob.data.polygons:
            f.use_smooth = True
    if sub and ob.type == 'MESH':
        md = ob.modifiers.new('sub', 'SUBSURF')
        md.levels = 1
        md.render_levels = sub
    return ob


def tao_ob(ten, bm):
    me = bpy.data.meshes.new(ten)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(ten, me)
    sc.collection.objects.link(ob)
    return ob


def elip(ten, tam, bk, m, xoay=(0, 0, 0), seg=32, ring=20, sub=2):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=ring, radius=1.0)
    for v in bm.verts:
        v.co = V((v.co.x * bk[0], v.co.y * bk[1], v.co.z * bk[2]))
    ob = tao_ob(ten, bm)
    ob.location = tam
    ob.rotation_euler = xoay
    return gan(ob, m, sub=sub)


def ong(ten, diem, bk, m, n=20, nap=True, truc=V((0, 1, 0)), sub=2, mo_dau=0.6, mo_cuoi=0.6):
    """Ống trơn qua các điểm; bk[i] = (bán kính theo trục u, theo trục w) hoặc 1 số.
    u = hướng 'truc' chiếu vuông góc với tiếp tuyến (mặc định trục Y: chiều sâu), w = tiếp tuyến x u."""
    diem = [V(p) for p in diem]
    bm = bmesh.new()
    vong = []
    u_truoc = None
    for i, p in enumerate(diem):
        a = diem[max(i - 1, 0)]
        b = diem[min(i + 1, len(diem) - 1)]
        t = (b - a).normalized()
        if u_truoc is None:
            ref = truc if abs(t.dot(truc)) < 0.95 else V((1, 0, 0))
            u = (ref - t * ref.dot(t)).normalized()
        else:
            u = (u_truoc - t * u_truoc.dot(t)).normalized()
        u_truoc = u
        w = t.cross(u)
        r = bk[i] if isinstance(bk[i], (tuple, list)) else (bk[i], bk[i])
        vong.append([bm.verts.new(p + u * (r[0] * math.cos(2 * math.pi * k / n)) + w * (r[1] * math.sin(2 * math.pi * k / n)))
                     for k in range(n)])
    for i in range(len(vong) - 1):
        for k in range(n):
            bm.faces.new((vong[i][k], vong[i][(k + 1) % n], vong[i + 1][(k + 1) % n], vong[i + 1][k]))
    if nap:
        for vg, p, q, mo in ((vong[0], diem[0], diem[1], mo_dau), (vong[-1], diem[-1], diem[-2], mo_cuoi)):
            r = bk[0] if vg is vong[0] else bk[-1]
            r = r if isinstance(r, (tuple, list)) else (r, r)
            c = bm.verts.new(p + (p - q).normalized() * (min(r) * mo))
            for k in range(n):
                f = (vg[k], vg[(k + 1) % n], c) if vg is vong[-1] else (vg[(k + 1) % n], vg[k], c)
                bm.faces.new(f)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return gan(tao_ob(ten, bm), m, sub=sub)


def xuyen(ten, tam, R, r, m, sy=1.0, xoay=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=40, minor_segments=12,
                                     location=tam, rotation=xoay)
    ob = bpy.context.active_object
    ob.name = ten
    ob.scale = (1, sy, 1)
    return gan(ob, m, sub=1)


def bong_meta(ten, cau, m, res=0.012, nguong=0.6):
    """Khối metaball (tóc, râu): cau = [(tâm, (rx, ry, rz) hoặc r)]."""
    mb = bpy.data.metaballs.new(ten)
    mb.resolution = res
    mb.render_resolution = res * 0.7
    mb.threshold = nguong
    for tam, r in cau:
        el = mb.elements.new()
        el.co = tam
        if isinstance(r, (tuple, list)):
            el.type = 'ELLIPSOID'
            el.radius = 1.0
            el.size_x, el.size_y, el.size_z = (v * 1.5 for v in r)
        else:
            el.radius = r * 1.5
    ob = bpy.data.objects.new(ten, mb)
    sc.collection.objects.link(ob)
    mb.materials.append(m)
    return ob


# ---------------------------------------------------------------- nhân vật
DA = (0.82, 0.47, 0.31)


def cfg_chung():
    return dict(
        cao=1.0, hs=1.2,                  # tỉ lệ thân, tỉ lệ đầu
        da=DA, mong=(0.2, 0.1, 0.05), toc='vuot', mau_toc=(0.012, 0.01, 0.012),
        dau=(0.14, 0.135, 0.162), mat_r=0.04, mat_x=0.064, mat_z=-0.008, mui='nho',
        than=[(0.86, 0.085, 0.135), (0.95, 0.09, 0.14), (1.08, 0.084, 0.124), (1.22, 0.095, 0.145),
              (1.34, 0.095, 0.158), (1.40, 0.08, 0.148), (1.45, 0.05, 0.07)],
        vai=0.152, hong=0.068, zh=1.64,
        ao=(0.95, 0.95, 0.93), quan=(0.06, 0.06, 0.07), giay=(0.03, 0.025, 0.025),
        tay_ao='xan', tap_de=None, no=None, kinh=None, khan=None, may_anh=False,
        vay=None, ao_khoac=None, ca_vat=None, rau=None, mu_noel=False, be_tuong=False, bung=1.0,
    )


NV = {}
c = cfg_chung()
c.update(ten='takeshi', tap_de=(0.025, 0.045, 0.12), no=(0.82, 0.05, 0.08))
NV['takeshi'] = c

c = cfg_chung()
c.update(ten='boss', tap_de=None, no=None, toc='vuot_bac', mau_toc=(0.05, 0.05, 0.055), ao_khoac=(0.05, 0.08, 0.2),
         ca_vat=(0.75, 0.06, 0.08), tay_ao='dai', quan=(0.05, 0.08, 0.2), rau='ria', bung=1.12, zh=1.635)
NV['boss'] = c

c = cfg_chung()
c.update(ten='khach_nam', da=(0.9, 0.62, 0.5), mong=(0.15, 0.32, 0.5), toc='ngan_nau', mau_toc=(0.18, 0.09, 0.04),
         kinh=('tron', 0.012), khan=((0.75, 0.15, 0.12), (0.95, 0.85, 0.6)), may_anh=True, tay_ao='dai',
         ao=(0.45, 0.52, 0.35), quan=(0.35, 0.27, 0.18), giay=(0.25, 0.14, 0.07), mui='dai', dau=(0.142, 0.135, 0.15),
         ao_khoac=(0.45, 0.52, 0.35), bung=1.05)
NV['khach_nam'] = c

c = cfg_chung()
c.update(ten='khach_nu', da=(0.92, 0.64, 0.52), mong=(0.12, 0.38, 0.22), toc='xoan_cam', mau_toc=(0.85, 0.32, 0.06),
         vay=dict(mau=(0.1, 0.45, 0.42), dai=0.52), tay_ao='dai', ao=(0.1, 0.45, 0.42), quan=(0.12, 0.08, 0.08),
         giay=(0.35, 0.12, 0.06), mui='nho', cao=0.95, zh=1.58, dau=(0.138, 0.132, 0.15), mat_r=0.042,
         than=[(0.86, 0.08, 0.12), (0.95, 0.085, 0.13), (1.08, 0.075, 0.105), (1.22, 0.092, 0.13),
               (1.34, 0.09, 0.14), (1.40, 0.075, 0.13), (1.45, 0.048, 0.065)])
NV['khach_nu'] = c

c = cfg_chung()
c.update(ten='bo', toc='re_ngoi', mau_toc=(0.02, 0.018, 0.02), kinh=('vuong', 0.008), tay_ao='dai',
         ao=(0.2, 0.42, 0.3), quan=(0.32, 0.24, 0.16), bung=1.08, dau=(0.142, 0.137, 0.15))
NV['bo'] = c

c = cfg_chung()
c.update(ten='me', toc='bob', mau_toc=(0.03, 0.02, 0.025), vay=dict(mau=(0.75, 0.25, 0.3), dai=0.5), tay_ao='dai',
         ao=(0.75, 0.25, 0.3), cao=0.94, zh=1.565, mat_r=0.041,
         than=[(0.86, 0.08, 0.12), (0.95, 0.085, 0.13), (1.08, 0.075, 0.105), (1.22, 0.09, 0.13),
               (1.34, 0.088, 0.14), (1.40, 0.075, 0.13), (1.45, 0.048, 0.065)])
NV['me'] = c

c = cfg_chung()
c.update(ten='con', toc='hai_bui', mau_toc=(0.03, 0.02, 0.025), vay=dict(mau=(0.98, 0.75, 0.15), dai=0.45),
         tay_ao='ngan', ao=(0.98, 0.75, 0.15), cao=0.58, hs=1.1, zh=1.02, mat_r=0.046, mat_x=0.062,
         dau=(0.135, 0.13, 0.138), quan=(0.95, 0.95, 0.95), giay=(0.85, 0.15, 0.2),
         than=[(0.86, 0.085, 0.12), (0.95, 0.09, 0.125), (1.08, 0.09, 0.125), (1.22, 0.095, 0.13),
               (1.34, 0.09, 0.14), (1.40, 0.075, 0.13), (1.45, 0.05, 0.07)])
NV['con'] = c

c = cfg_chung()
c.update(ten='tuong', da=(0.92, 0.62, 0.5), mong=(0.15, 0.3, 0.55), toc='bac', mau_toc=(0.93, 0.93, 0.92),
         ao=(0.8, 0.06, 0.07), quan=(0.8, 0.06, 0.07), giay=(0.05, 0.04, 0.04), tay_ao='dai', rau='santa', mu_noel=True,
         be_tuong=True, bung=1.35, mui='to', zh=1.6, dau=(0.15, 0.145, 0.15),
         than=[(0.84, 0.13, 0.17), (0.95, 0.2, 0.23), (1.08, 0.22, 0.25), (1.22, 0.2, 0.24),
               (1.34, 0.14, 0.2), (1.40, 0.09, 0.16), (1.45, 0.05, 0.07)])
NV['tuong'] = c


def noi_suy(than, z):
    if z <= than[0][0]:
        return than[0][1], than[0][2]
    for a, b in zip(than, than[1:]):
        if a[0] <= z <= b[0]:
            t = (z - a[0]) / (b[0] - a[0])
            return a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t
    return than[-1][1], than[-1][2]


class NhanVat:
    def __init__(s, cfg, goc=V((0, 0, 0))):
        s.c = cfg
        s.ten = cfg['ten']
        s.goc = goc
        s.cac = []          # (vật thể, xương)
        s.mat = {}          # mắt, mí, mày, miệng theo bên
        s.tay = {}
        s.dung()

    # toạ độ thân được co theo chiều cao 'cao' (z) và đặt tại gốc
    def P(s, x, y, z):
        k = s.c['cao']
        return s.goc + V((x * (0.8 + 0.2 * k), y, z * k))

    def them(s, ob, xuong):
        ob.name = s.ten + '_' + ob.name
        s.cac.append((ob, xuong))
        return ob

    def dung(s):
        c = s.c
        n = s.ten
        k = c['cao']
        da = vl_da('da_' + n, c['da'])
        ao = vl('ao_' + n, c['ao'], nham=0.75, sheen=0.15, nhieu=0.05, nhieu_co=180)
        quan = vl('quan_' + n, c['quan'], nham=0.7, sheen=0.12, nhieu=0.04, nhieu_co=180)
        giay = vl('giay_' + n, c['giay'], nham=0.25, coat=0.6)
        s.vl_da = da
        bung = c['bung']
        than = [(z, d * (bung if 0.9 < z < 1.3 else (1 + (bung - 1) * 0.6)), w * (bung if 0.9 < z < 1.3 else (1 + (bung - 1) * 0.5)))
                for (z, d, w) in c['than']]
        s.than = than
        # thân áo
        ao_than = vl('aokhoac_' + n, c['ao_khoac'], nham=0.7, sheen=0.4, nhieu=0.05, nhieu_co=160) if c['ao_khoac'] else ao
        z0 = 0.84 if not c['ao_khoac'] else 0.78
        pts = [s.P(0, 0, z0)] + [s.P(0, 0, z) for (z, d, w) in than[1:]]
        bks = [(than[0][1], than[0][2])] + [(d, w) for (z, d, w) in than[1:]]
        if c['ao_khoac']:
            bks[0] = (than[0][1] * 1.05, than[0][2] * 1.08)
        s.them(ong('than', pts, bks, ao_than, n=28, truc=V((0, 1, 0)), mo_cuoi=0.2), 'chest')
        if c['vay']:
            vy = vl('vay_' + n, c['vay']['mau'], nham=0.75, sheen=0.4, nhieu=0.05, nhieu_co=160)
            zb = 0.95 - c['vay']['dai']
            d0, w0 = noi_suy(than, 0.95)
            s.them(ong('vay', [s.P(0, 0, 1.0), s.P(0, 0, 0.9), s.P(0, 0, zb + 0.08), s.P(0, 0, zb)],
                       [(d0 * 1.02, w0 * 1.02), (d0 * 1.12, w0 * 1.15), (d0 * 1.45, w0 * 1.5), (d0 * 1.45, w0 * 1.52)],
                       vy, n=32, mo_cuoi=0.05, mo_dau=0.1), 'hips')
        # cổ
        s.zhw = 1.475 * k + 0.86 * c['dau'][2] * c['hs']
        s.them(ong('co', [s.P(0, 0.005, 1.40), s.goc + V((0, 0.01, s.zhw - 0.07 * c['hs']))], [0.042, 0.038], da, n=16), 'neck')
        # cổ áo
        s.them(xuyen('coao', s.P(0, 0.002, 1.455), 0.048, 0.012, ao_than if c['ao_khoac'] else ao, sy=0.95), 'chest')
        dt, wt = noi_suy(than, 1.42)
        if c['no']:
            no = vl('no_' + n, c['no'], nham=0.35, coat=0.3)
            y = -dt - 0.012
            s.them(elip('no_nut', s.P(0, y - 0.004, 1.435), (0.011, 0.01, 0.011), no), 'chest')
            for sx in (-1, 1):
                s.them(ong('no_canh', [s.P(0, y, 1.435), s.P(sx * 0.02, y - 0.002, 1.44), s.P(sx * 0.038, y, 1.445)],
                           [(0.004, 0.006), (0.006, 0.014), (0.007, 0.021)], no, n=14, truc=V((0, 1, 0)), mo_cuoi=0.25), 'chest')
        if c['ca_vat']:
            cv = vl('cavat_' + n, c['ca_vat'], nham=0.4, sheen=0.3)
            y = -dt - 0.008
            s.them(ong('cavat', [s.P(0, y, 1.44), s.P(0, y - 0.01, 1.36), s.P(0, -noi_suy(than, 1.15)[0] - 0.012, 1.12)],
                       [(0.004, 0.012), (0.005, 0.022), (0.005, 0.028)], cv, n=12, mo_cuoi=0.5), 'chest')
            # ve áo khoác
            for sx in (-1, 1):
                s.them(ong('ve', [s.P(sx * 0.035, -dt - 0.005, 1.44), s.P(sx * 0.06, -noi_suy(than, 1.28)[0] - 0.004, 1.28),
                                  s.P(sx * 0.02, -noi_suy(than, 1.1)[0] - 0.006, 1.1)],
                           [(0.004, 0.022), (0.005, 0.03), (0.004, 0.006)], ao_than, n=12, mo_cuoi=0.3), 'chest')
            ao_trong = vl('ao_trong_' + n, (0.95, 0.95, 0.93), nham=0.7, sheen=0.3)
            s.them(ong('aotrong', [s.P(0, -dt * 0.92, 1.445), s.P(0, -noi_suy(than, 1.25)[0] - 0.001, 1.25),
                                   s.P(0, -noi_suy(than, 1.12)[0] + 0.004, 1.12)],
                       [(0.003, 0.035), (0.004, 0.03), (0.003, 0.006)], ao_trong, n=12, mo_cuoi=0.3), 'chest')
        if c['tap_de']:
            s.tap_de(c['tap_de'])
        if c['ao_khoac'] and not c['ca_vat']:
            # khuy áo
            nut = vl('nut_' + n, (0.15, 0.1, 0.06), nham=0.3, coat=0.5)
            for z in (1.32, 1.2, 1.08):
                d, w = noi_suy(than, z)
                s.them(elip('nut', s.P(0, -d - 0.004, z), (0.008, 0.004, 0.008), nut, sub=1), 'chest')
        if c['khan']:
            kh = vl_soc('khan_' + n, c['khan'][0], c['khan'][1], so=16)
            s.them(xuyen('khan', s.P(0, 0.0, 1.45), 0.07, 0.025, kh, sy=0.9), 'chest')
            s.them(ong('khan_duoi', [s.P(0.035, -dt - 0.02, 1.43), s.P(0.05, -noi_suy(than, 1.3)[0] - 0.02, 1.3),
                                     s.P(0.055, -noi_suy(than, 1.18)[0] - 0.018, 1.17)],
                       [(0.012, 0.03), (0.012, 0.032), (0.012, 0.034)], kh, n=12, mo_cuoi=0.2), 'chest')
        if c['may_anh']:
            mm = vl('mayanh', (0.06, 0.06, 0.065), nham=0.3, coat=0.5)
            bac = vl('bac', (0.8, 0.8, 0.82), nham=0.2, kim=1.0)
            d, w = noi_suy(than, 1.14)
            s.them(elip('mayanh', s.P(-0.02, -d - 0.035, 1.14), (0.055, 0.03, 0.035), mm, sub=1), 'chest')
            s.them(ong('ongkinh', [s.P(-0.02, -d - 0.06, 1.14), s.P(-0.02, -d - 0.1, 1.14)], [0.022, 0.02], bac, n=16), 'chest')
            s.them(ong('day', [s.P(-0.07, -d - 0.03, 1.15), s.P(-0.09, -dt * 0.6, 1.42), s.P(0, 0.06, 1.47),
                               s.P(0.09, -dt * 0.6, 1.42), s.P(0.03, -d - 0.03, 1.15)], [0.004] * 5, mm, n=8), 'chest')
        if c['rau'] == 'santa':
            # đai lưng và viền trắng của áo ông già Noel
            tr = vl('trang_' + n, (0.97, 0.96, 0.94), nham=0.9, sheen=1.0, nhieu=0.25, nhieu_co=90)
            den = vl('den_' + n, (0.02, 0.02, 0.02), nham=0.3, coat=0.6)
            vang = vl('vang_' + n, (0.95, 0.7, 0.15), nham=0.2, kim=1.0)
            d, w = noi_suy(than, 1.0)
            s.them(ong('dai', [s.P(0, 0, 0.97), s.P(0, 0, 1.03)], [(d * 1.03, w * 1.03)] * 2, den, n=32, nap=False, sub=1), 'chest')
            s.them(elip('khoa', s.P(0, -d * 1.03 - 0.008, 1.0), (0.04, 0.012, 0.032), vang, sub=1), 'chest')
            s.them(ong('vien_ao', [s.P(0, 0, 0.82), s.P(0, 0, 0.87)], [(than[0][1] * 1.08, than[0][2] * 1.08)] * 2, tr, n=32,
                       nap=False, sub=1), 'chest')
            s.them(ong('vien_giua', [s.P(0, -noi_suy(than, 1.4)[0], 1.4), s.P(0, -noi_suy(than, 1.2)[0] - 0.008, 1.2),
                                     s.P(0, -than[1][1] - 0.01, 0.95)], [(0.01, 0.03)] * 3, tr, n=12), 'chest')
        s.dau_mat()
        s.tay_chan()
        if c['be_tuong']:
            be = vl('be_tuong', (0.55, 0.52, 0.48), nham=0.6, nhieu=0.15, nhieu_co=30)
            s.them(ong('be', [s.P(0, 0, -0.16), s.P(0, 0, 0.0)], [(0.32, 0.32)] * 2, be, n=6, sub=0, mo_dau=0.0, mo_cuoi=0.0), 'goc')

    def tap_de(s, mau):
        """Tạp dề phủ trước thân từ ngực xuống gối, có dây đeo cổ."""
        n = s.ten
        m = vl('tapde_' + n, mau, nham=0.8, sheen=0.5, nhieu=0.06, nhieu_co=150)
        bm = bmesh.new()
        hang, cot = 22, 14
        vs = []
        for i in range(hang + 1):
            z = 1.30 - (1.30 - 0.56) * i / hang
            hw = 0.115 + (0.17 - 0.115) * min(1, i / (hang * 0.45))
            ze = max(z, 0.95)
            d, w = noi_suy(s.than, ze)
            row = []
            for j in range(cot + 1):
                x = -hw + 2 * hw * j / cot
                q = max(0.0, 1 - (x / (w * 1.02)) ** 2)
                y = -(d * math.sqrt(q) + 0.014) if q > 0 else -0.01
                if z < 0.95:
                    y = min(y, -(0.105 + 0.025 * (1 - (x / hw) ** 2)) - 0.03 * (0.95 - z))
                    y += 0.007 * min(1, (0.95 - z) / 0.2) * math.sin(x * 45 + 0.6)
                row.append(bm.verts.new(s.P(x, y, z)))
            vs.append(row)
        for i in range(hang):
            for j in range(cot):
                bm.faces.new((vs[i][j], vs[i][j + 1], vs[i + 1][j + 1], vs[i + 1][j]))
        ob = tao_ob('tapde', bm)
        gan(ob, m, sub=2)
        sd = ob.modifiers.new('day', 'SOLIDIFY')
        sd.thickness = 0.006
        ob.modifiers.move(1, 0)
        s.them(ob, 'chest')
        d, w = noi_suy(s.than, 1.3)
        for sx in (-1, 1):
            s.them(ong('tapde_day', [s.P(sx * 0.11, -d - 0.01, 1.3), s.P(sx * 0.085, -d * 0.7, 1.4),
                                     s.P(sx * 0.055, 0.0, 1.47), s.P(0, 0.06, 1.47)],
                       [0.006] * 4, m, n=8), 'chest')
        # túi tạp dề
        s.them(elip('tapde_tui', s.P(0, -0.135, 0.78), (0.075, 0.008, 0.05), m, sub=2), 'chest')

    # -------- đầu (bản 2: sọ to + mặt thon, hốc mắt, mí dày, mũi có sống, môi có khối, tóc từng lọn)
    def dau_mat(s):
        c = s.c
        n = s.ten
        hs = c['hs']
        rx, ry, rz = (v * hs for v in c['dau'])
        s.rx, s.ry, s.rz = rx, ry, rz
        H = s.goc + V((0, 0, s.zhw))
        s.H = H
        re = c['mat_r'] * hs
        ex, ez = c['mat_x'] * hs, c['mat_z'] * hs
        s.re, s.ex, s.ez = re, ex, ez
        G = lambda d2, sg: math.exp(-d2 / (2 * sg * sg))
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=128, v_segments=96, radius=1.0)
        hong = {}
        goc_mat = {-1: (9, 0.0), 1: (9, 0.0)}
        for v in bm.verts:
            x, y, z = v.co
            # sọ to, mặt thon dần xuống cằm nhỏ
            if z < 0.05:
                t = min(1.0, (0.05 - z) / 1.05)
                x *= 1 - 0.42 * t ** 1.5
                y *= 1 - 0.16 * t ** 1.7
            if z > 0.15:
                x *= 1 + 0.05 * (z - 0.15)
            if z < -0.55 and y < 0:
                y -= 0.12 * (-z - 0.55)          # cằm nhô ra trước
            q = V((x * rx, y * ry, z * rz))
            nr = V((q.x / rx ** 2, q.y / ry ** 2, q.z / rz ** 2)).normalized()
            truoc = max(0.0, -nr.y) ** 1.5
            dz = 0.0
            for sx in (-1, 1):
                # khe mắt hình hạnh nhân: da lõm sâu ra sau nhãn cầu, viền mí hơi dày
                ddx = (q.x - sx * ex) / (0.97 * re)
                ddz = (q.z - ez) / ((0.47 if q.z > ez else 0.5) * re)
                r2 = ddx * ddx + ddz * ddz
                if truoc > 0.2:
                    d2e = (q.x - sx * ex) ** 2 + (q.z - ez) ** 2
                    if d2e < goc_mat[sx][0]:
                        goc_mat[sx] = (d2e, q.y)
                    if r2 < 1.0:
                        t = 1.0 - r2
                        dz -= 1.15 * re * t * t * (3 - 2 * t) * truoc
                    dz += 0.07 * re * math.exp(-((math.sqrt(r2) - 1.0) / 0.18) ** 2) * truoc
                d2 = (q.x - sx * (ex + 0.35 * re)) ** 2 + (q.z - (ez - 1.75 * re)) ** 2
                dz += 0.011 * hs * G(d2, 0.03 * hs) * truoc                                 # gò má
                d2 = (q.x - sx * rx * 0.86) ** 2 + (q.z - (ez + 0.03 * hs)) ** 2
                dz -= 0.005 * hs * G(d2, 0.025 * hs)                                        # thái dương
                hong[v.index] = max(hong.get(v.index, 0.0), G((q.x - sx * (ex + 0.3 * re)) ** 2 + (q.z - (ez - 1.9 * re)) ** 2, 0.026 * hs) * truoc)
            dz += 0.006 * hs * G((q.z - (ez + 1.5 * re)) ** 2, 0.011 * hs) * G(q.x ** 2, 0.08 * hs) * truoc   # cung mày
            dz += 0.006 * hs * G(q.x ** 2 + (q.z - (ez - 0.1 * hs)) ** 2, 0.028 * hs) * truoc              # vùng miệng
            dz += 0.006 * hs * G(q.x ** 2 + (q.z + rz * 0.86) ** 2, 0.018 * hs) * truoc                    # cằm
            v.co = q + nr * dz
        dau = tao_ob('dau', bm)
        at = dau.data.color_attributes.new('hong', 'FLOAT', 'POINT')
        for i in range(len(dau.data.vertices)):
            at.data[i].value = hong.get(i, 0.0)
        dau.location = H
        gan(dau, s.vl_da, sub=2)
        s.them(dau, 'head')
        s.dau = dau
        bpy.context.view_layer.update()
        dg = bpy.context.evaluated_depsgraph_get()

        def be_mat(x, z):
            """Toạ độ y (cục bộ quanh tâm đầu) của da mặt phía trước tại (x, z)."""
            ok, loc, nor, _ = dau.ray_cast(V((x, -1.0, z)), V((0, 1, 0)), depsgraph=dg)
            return loc.y if ok else -ry * 0.5
        s.be_mat = be_mat

        def mat_ngoai(x, z, lui=0.0):
            ok, loc, nor, _ = dau.ray_cast(V((x, -1.0, z)), V((0, 1, 0)), depsgraph=dg)
            if not ok:
                return H + V((x, -ry, z)), V((0, -1, 0))
            return H + loc, nor.normalized()
        s.mat_ngoai = mat_ngoai
        # mắt nằm trong hốc, mí dày ôm nhãn cầu
        lid_m = vl_da('mi_' + n, c['da'])
        mi_den = vl('mi_den', (0.035, 0.02, 0.018), nham=0.5)
        nep = vl('nep_' + n, tuple(v * 0.78 for v in c['da']), nham=0.5)
        for sx in (-1, 1):
            y0 = goc_mat[sx][1]
            tam = H + V((sx * ex, y0 + 0.86 * re, ez))
            m = elip('mat', tam, (re, re, re), vl_mat('mat_' + n + str(sx), c['mong'], re), seg=48, ring=32, sub=1)
            m.rotation_euler = (0, 0, sx * math.radians(4))
            s.them(m, 'head')
            mis = []
            for tren in (True, False):
                bm = bmesh.new()
                bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=32, radius=re * 1.008)
                xoa = [v for v in bm.verts if (v.co.z < -1e-4 if tren else v.co.z > 1e-4)]
                bmesh.ops.delete(bm, geom=xoa, context='VERTS')
                mi = tao_ob('mi_tren' if tren else 'mi_duoi', bm)
                mi.data.materials.append(lid_m)
                mi.data.materials.append(mi_den)
                for f in mi.data.polygons:
                    f.use_smooth = True
                sd = mi.modifiers.new('day', 'SOLIDIFY')
                sd.thickness = re * (0.035 if tren else 0.03)
                sd.offset = 1.0
                sd.material_offset_rim = 1 if tren else 0
                sb = mi.modifiers.new('sub', 'SUBSURF'); sb.levels = 1; sb.render_levels = 2
                mi.location = tam
                mi.rotation_mode = 'XYZ'
                s.them(mi, 'head')
                mis.append(mi)
            # viền mi trên (đậm) và nếp mí
            pts, pts2 = [], []
            for i in range(11):
                a = math.radians(-78 + 156 * i / 10)
                px = sx * ex + math.sin(a) * re * 1.0
                pz = ez + math.cos(a) * re * 0.47 * 0.98
                pts.append(H + V((px, be_mat(px, pz + 0.0012 * hs) - 0.0012 * hs, pz + 0.0012 * hs)))
                px2 = sx * ex + math.sin(a) * re * 1.08
                pz2 = ez + math.cos(a) * re * 0.75
                pts2.append(H + V((px2, be_mat(px2, pz2) - 0.0006, pz2)))
            rr = [0.0012 * hs * (0.5 + 0.5 * math.sin(math.pi * i / 10)) + 0.0008 * hs for i in range(11)]
            s.them(ong('vien_mi', pts, rr, mi_den, n=6, sub=1), 'head')
            s.them(ong('nep_mi', pts2[1:-1], [0.001 * hs] * 9, nep, n=6, sub=1), 'head')
            s.mat[sx] = dict(mat=m, mi_tren=mis[0], mi_duoi=mis[1], tam=tam)
        s.mui_moi(hs)
        for sx in (-1, 1):
            zt = ez - 0.7 * re
            xt = rx * 0.86
            yt = 0.022 * hs
            tai = elip('tai', H + V((sx * xt, yt, zt)), (0.012 * hs, 0.026 * hs, 0.038 * hs), vl_da('tai_' + n, c['da'], hong=0.55),
                       xoay=(0, 0, sx * math.radians(-18)))
            s.them(tai, 'head')
            s.them(elip('tai_trong', H + V((sx * (xt + 0.006 * hs), yt - 0.004 * hs, zt)), (0.005 * hs, 0.018 * hs, 0.032 * hs),
                        vl_da('tai_tr_' + n, tuple(v * 0.8 for v in c['da']), hong=0.7), xoay=(0, 0, sx * math.radians(-18))), 'head')
        s.may_moi(hs)
        s.toc(H, rx, ry, rz)
        if c['kinh']:
            s.kinh(c['kinh'], re)
        if c['rau']:
            s.rau(c['rau'], hs)
        if c['mu_noel']:
            s.mu_noel(H, rx, rz)

    def vong_ong(s, tam, u, w, ru, rw, n):
        return [tam + u * (ru * math.cos(2 * math.pi * k / n)) + w * (rw * math.sin(2 * math.pi * k / n)) for k in range(n)]

    def luoi_ong(s, ten, cac_vong, m, nap=True, sub=2):
        """Lưới ống từ danh sách vòng điểm (toạ độ cục bộ quanh s.H); trả về vật thể đặt tại s.H."""
        bm = bmesh.new()
        n = len(cac_vong[0])
        vs = [[bm.verts.new(p) for p in vg] for vg in cac_vong]
        for i in range(len(vs) - 1):
            for k in range(n):
                bm.faces.new((vs[i][k], vs[i][(k + 1) % n], vs[i + 1][(k + 1) % n], vs[i + 1][k]))
        if nap:
            for vg in (vs[0], vs[-1]):
                c = bm.verts.new(sum((v.co for v in vg), V()) / n)
                for k in range(n):
                    f = (vg[(k + 1) % n], vg[k], c) if vg is vs[0] else (vg[k], vg[(k + 1) % n], c)
                    bm.faces.new(f)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        ob = tao_ob(ten, bm)
        ob.location = s.H
        return gan(ob, m, sub=sub)

    def mui_moi(s, hs):
        n = s.ten
        c = s.c
        ez, re = s.ez, s.re
        to = {'nho': 1.0, 'dai': 1.25, 'to': 1.5}[c['mui']]
        mm = vl_da('mui_' + n, c['da'], hong=0.35 if c['mui'] != 'to' else 0.9)
        # sống mũi -> đầu mũi -> chân mũi
        zs = [ez - 0.55 * re, ez - 0.85 * re, ez - 1.12 * re, ez - 1.32 * re, ez - 1.48 * re]
        nho = [0.0, 0.004, 0.011, 0.014, 0.008]
        rw = [0.006, 0.009, 0.0135, 0.0145, 0.011]
        rd = [0.003, 0.006, 0.01, 0.011, 0.007]
        vong = []
        for i, z in enumerate(zs):
            y = s.be_mat(0, z) - nho[i] * hs * to
            vong.append(s.vong_ong(V((0, y + rd[i] * hs * to * 0.6, z)), V((0, -1, 0)), V((1, 0, 0)), rd[i] * hs * to, rw[i] * hs * to, 16))
        s.them(s.luoi_ong('mui', vong, mm), 'head')
        for sx in (-1, 1):
            x = sx * 0.016 * hs * to
            z = ez - 1.42 * re
            s.them(elip('canh_mui', s.H + V((x, s.be_mat(x, z) - 0.004 * hs, z)), (0.0085 * hs * to, 0.007 * hs, 0.0075 * hs * to), mm), 'head')
        s.mieng(hs)

    def mieng(s, hs):
        n = s.ten
        ez, re = s.ez, s.re
        zm = ez - 2.25 * re - (0.004 * hs if s.c['rau'] == 'santa' else 0)
        s.zm = zm
        W = 0.036 * hs
        Hm = 0.0025 * hs

        def hinh(ten, u, v):
            if ten == 'Basis':
                return u * W, v * Hm
            if ten == 'cuoi':
                return u * W * 1.1, v * Hm * 1.2 + 0.010 * hs * u * u - 0.003 * hs
            if ten == 'cuoi_to':
                z = (v * 0.005 if v > 0 else v * 0.028) * hs + 0.012 * hs * u * u - 0.003 * hs
                return u * W * 1.15, z
            if ten == 'buon':
                return u * W * 0.92, v * Hm - 0.009 * hs * u * u + 0.003 * hs
            if ten == 'A':
                return u * W * 0.85, v * 0.024 * hs - 0.007 * hs
            if ten == 'E':
                return u * W * 1.15, v * 0.008 * hs
            if ten == 'O':
                return u * W * 0.52, v * 0.02 * hs - 0.006 * hs
            if ten == 'M':
                return u * W * 0.9, v * 0.0006 * hs
            return u * W, v * Hm
        KEYS = ['Basis', 'cuoi', 'cuoi_to', 'buon', 'A', 'E', 'O', 'M']
        uv = []
        for i in range(9):
            r = i / 8
            for j in range(40 if i else 1):
                ph = 2 * math.pi * j / 40
                uv.append((r * math.cos(ph), r * math.sin(ph)))
        be = s.be_mat

        def dan(ten_ob, m, kieu, lui):
            bm = bmesh.new()
            vs = [bm.verts.new((0, 0, 0)) for _ in uv]
            for j in range(40):
                bm.faces.new((vs[0], vs[1 + j], vs[1 + (j + 1) % 40]))
            for i in range(1, 8):
                for j in range(40):
                    a = 1 + 40 * (i - 1)
                    b = 1 + 40 * i
                    bm.faces.new((vs[a + j], vs[b + j], vs[b + (j + 1) % 40], vs[a + (j + 1) % 40]))
            ob = tao_ob(ten_ob, bm)
            ob.data.materials.append(m)
            for f in ob.data.polygons:
                f.use_smooth = True
            ob.location = s.H
            for kt in KEYS:
                key = ob.shape_key_add(name=kt)
                for idx, (u, v) in enumerate(uv):
                    x, z = hinh(kt, u, v)
                    if kieu != 'long':
                        vt = math.sqrt(max(0.0, 1 - u * u))
                        _, ztop = hinh(kt, u, vt)
                        _, zbot = hinh(kt, u, -vt)
                        h = ztop - zbot
                        band = max(0.0, (0.3 if kieu == 'rang' else 0.33) * (h - 0.008 * hs))
                        f = (vt - v) / (2 * vt) if vt > 1e-6 else 0.0
                        z = ztop - band * f if kieu == 'rang' else zbot + band * (1 - f)
                        x *= 0.84
                    X, Z = x, zm + z
                    key.data[idx].co = V((X, be(X, Z) - lui, Z))
            s.them(ob, 'head')
            return ob
        ob_list = [dan('mieng', vl('long_mieng', (0.14, 0.02, 0.025), nham=0.6), 'long', 0.0009),
                   dan('rang', vl('rang', (0.95, 0.94, 0.9), nham=0.3), 'rang', 0.0013),
                   dan('luoi', vl('luoi', (0.75, 0.25, 0.28), nham=0.45), 'luoi', 0.0011)]
        # môi trên / dưới: ống chạy theo mép miệng, cùng shape key
        moi_m = vl_da('moi_' + n, s.c['da'], hong=0.75)
        N_U, N_V = 26, 10
        for tren in (True, False):
            def vong_cho(kt):
                out = []
                for i in range(N_U):
                    u = -1 + 2 * i / (N_U - 1)
                    vt = math.sqrt(max(0.0, 1 - u * u))
                    x, z = hinh(kt, u, vt if tren else -vt)
                    tap = 0.25 + 0.75 * math.sqrt(max(0.0, 1 - u * u))
                    ru = (0.0042 if tren else 0.0058) * hs * tap
                    rw = (0.0038 if tren else 0.005) * hs * tap
                    Z = zm + z + (rw * 0.75 if tren else -rw * 0.75)
                    y = be(x, Z) + ru * 0.25
                    out.append(s.vong_ong(V((x * 1.03, y, Z)), V((0, -1, 0)), V((0, 0, 1)), ru, rw, N_V))
                return out
            ob = s.luoi_ong('moi_tren' if tren else 'moi_duoi', vong_cho('Basis'), moi_m)
            for kt in KEYS:
                key = ob.shape_key_add(name=kt)
                pts = [p for vg in vong_cho(kt) for p in vg]
                for idx in range(len(pts)):
                    key.data[idx].co = pts[idx]
                # hai đỉnh nắp giữ theo tâm hai đầu
                nv = len(ob.data.vertices)
                if nv > len(pts):
                    key.data[len(pts)].co = sum(pts[:N_V], V()) / N_V
                    key.data[len(pts) + 1].co = sum(pts[-N_V:], V()) / N_V
            ob_list.append(ob)
        s.mieng_ob = ob_list

    def may_moi(s, hs):
        """Lông mày nằm trên cung mày, thon ở đuôi; shape key len/gian/buon tính lại theo mặt da."""
        n = s.ten
        ex, ez, re = s.ex, s.ez, s.re
        mau = s.c['mau_toc'] if s.c['toc'] not in ('bac',) else (0.92, 0.92, 0.92)
        may_m = vl('may_' + n, mau, nham=0.75)
        day = (0.0115 if s.c['rau'] != 'santa' else 0.017) * hs
        N_U, N_V = 12, 10
        for sx in (-1, 1):
            def vong_cho(kt):
                out = []
                for i in range(N_U):
                    t = i / (N_U - 1)
                    x = sx * (0.32 * re + (ex + 1.2 * re - 0.32 * re) * t)
                    z = ez + 1.55 * re + 0.012 * hs * math.sin(math.pi * min(1, t * 1.25)) - 0.006 * hs * t
                    if kt == 'len':
                        z += 0.014 * hs
                    elif kt == 'gian':
                        z += (-0.013 * (1 - t) + 0.003 * t) * hs
                    elif kt == 'buon':
                        z += (0.015 * (1 - t) - 0.005 * t) * hs
                    rw = day * (1 - 0.6 * t) * (0.6 + 0.4 * min(1, t * 5))
                    ru = 0.0035 * hs
                    out.append(s.vong_ong(V((x, s.be_mat(x, z) + ru * 0.2, z)), V((0, -1, 0)), V((0, 0, 1)), ru, rw, N_V))
                return out
            ob = s.luoi_ong('may', vong_cho('Basis'), may_m)
            ob.shape_key_add(name='Basis')
            for kt in ('len', 'gian', 'buon'):
                key = ob.shape_key_add(name=kt)
                pts = [p for vg in vong_cho(kt) for p in vg]
                for idx in range(len(pts)):
                    key.data[idx].co = pts[idx]
                key.data[len(pts)].co = sum(pts[:N_V], V()) / N_V
                key.data[len(pts) + 1].co = sum(pts[-N_V:], V()) / N_V
            s.them(ob, 'head')
            s.mat[sx]['may'] = ob

    def mu_toc(s, m, truoc, ben, sau, to=1.01, phong=0.02):
        """Lớp tóc nền ôm sọ: chép lưới đầu, cắt theo đường chân tóc (cao ở trán, thấp ở gáy)."""
        rx, ry, rz = s.rx, s.ry, s.rz
        bm = bmesh.new()
        bm.from_mesh(s.dau.data)
        xoa = []
        for v in bm.verts:
            nx, ny, nz = v.co.x / rx, v.co.y / ry, v.co.z / rz
            h = ben + (truoc - ben) * max(0.0, -ny) + (sau - ben) * max(0.0, ny)
            if nz < h:
                xoa.append(v)
            else:
                k = to + phong * max(0.0, nz)
                v.co = V((v.co.x * k, v.co.y * k, v.co.z * k))
        bmesh.ops.delete(bm, geom=xoa, context='VERTS')
        bien = [v for v in bm.verts if v.is_boundary]
        for _ in range(10):
            bmesh.ops.smooth_vert(bm, verts=bien, factor=0.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
        ob = tao_ob('mu_toc', bm)
        for a in list(ob.data.color_attributes):
            ob.data.color_attributes.remove(a)
        ob.location = s.H
        ob.data.materials.append(m)
        for f in ob.data.polygons:
            f.use_smooth = True
        sd = ob.modifiers.new('day', 'SOLIDIFY'); sd.thickness = 0.008; sd.offset = -1
        sb = ob.modifiers.new('sub', 'SUBSURF'); sb.levels = 1; sb.render_levels = 2
        s.them(ob, 'head')
        return ob

    def diem_toc(s, th, ph, nang):
        """Điểm trên vỏ tóc: th = góc quanh trục đứng (0 phía trước, 90 bên trái nhân vật, 180 sau gáy), ph = góc ngẩng."""
        a, b = math.radians(th), math.radians(ph)
        d = V((math.sin(a) * abs(math.cos(b)), -math.cos(a) * math.cos(b), math.sin(b)))
        k = 1.0 + nang
        return V((d.x * s.rx * k, d.y * s.ry * k, d.z * s.rz * k))

    def lon_toc(s, ten, duong, rong, m, day=0.45, n=10):
        """Một lọn tóc: dải dẹt chạy theo đường (th, ph, nâng), bề rộng thon dần về ngọn."""
        pts = [s.diem_toc(*p) for p in duong]
        # làm mịn đường bằng nội suy Catmull-Rom
        min_pts = []
        for i in range(len(pts) - 1):
            p0 = pts[max(i - 1, 0)]; p1 = pts[i]; p2 = pts[i + 1]; p3 = pts[min(i + 2, len(pts) - 1)]
            for k in range(4):
                t = k / 4
                min_pts.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
        min_pts.append(pts[-1])
        rr = []
        for i in range(len(min_pts)):
            t = i / (len(min_pts) - 1)
            j = t * (len(rong) - 1)
            a = int(min(j, len(rong) - 2))
            rr.append(rong[a] + (rong[a + 1] - rong[a]) * (j - a))
        vong = []
        for i, p in enumerate(min_pts):
            tg = (min_pts[min(i + 1, len(min_pts) - 1)] - min_pts[max(i - 1, 0)]).normalized()
            nr = V((p.x / s.rx ** 2, p.y / s.ry ** 2, p.z / s.rz ** 2)).normalized()
            nr = (nr - tg * nr.dot(tg)).normalized()
            w = tg.cross(nr)
            r = rr[i] * s.c['hs']
            vong.append(s.vong_ong(p, nr, w, r * day, r, n))
        ob = s.luoi_ong(ten, vong, m)
        s.them(ob, 'head')
        return ob

    def toc(s, H, rx, ry, rz):
        c = s.c
        kieu = c['toc']
        m = vl_toc('toc_' + s.ten, c['mau_toc'])
        L = lambda d, r, mm=m, day=0.45: s.lon_toc('lon', d, r, mm, day=day)
        import random
        rnd = random.Random(11)
        if kieu in ('vuot', 'vuot_bac'):
            s.mu_toc(m, 0.62, -0.12, -0.72)
            cao = 1.0 if kieu == 'vuot' else 0.7
            for i, th0 in enumerate((-38, -26, -14, -3, 8, 19, 30, 40)):
                dl = rnd.uniform(-0.03, 0.03)
                dt = rnd.uniform(-5, 5)
                L([(th0, 37, 0.015), (th0 * 1.05 + dt, 46, (0.09 + dl) * cao), (th0 * 1.0 + dt + 8, 60, (0.19 + dl) * cao),
                   (th0 * 0.85 + 14, 80, (0.2 + dl) * cao), (th0 * 0.75 + 18, 104, 0.12), (th0 * 0.65 + 20, 128, 0.05),
                   (th0 * 0.6 + 22, 146, 0.015)],
                  [0.022, 0.036, 0.04, 0.036, 0.028, 0.016, 0.004])
            for sx in (-1, 1):
                for ph0 in (34, 18):
                    L([(sx * 72, ph0 + 4, 0.008), (sx * 92, ph0 + 2, 0.03), (sx * 118, ph0, 0.035), (sx * 142, ph0 - 6, 0.03),
                       (sx * 162, ph0 - 12, 0.01)], [0.02, 0.026, 0.026, 0.02, 0.005])
                mt = m if kieu == 'vuot' else vl_toc('toc_bac_' + s.ten, (0.5, 0.5, 0.52))
                L([(sx * 74, 14, 0.012), (sx * 77, 0, 0.012), (sx * 78, -14, 0.006)], [0.016, 0.014, 0.006], mt)
            for th in (150, 165, 180, 195, 210):
                L([(th, 72, 0.05), (th, 45, 0.05), (th, 15, 0.04), (th, -15, 0.02), (th, -32, 0.006)],
                  [0.03, 0.034, 0.03, 0.022, 0.006])
        elif kieu == 'ngan_nau':
            s.mu_toc(m, 0.58, -0.12, -0.68)
            for th0 in (-40, -27, -14, -1, 12, 25, 38):
                L([(th0 + 40, 92, 0.05), (th0 + 10, 72, 0.07), (th0, 54, 0.065), (th0 - 4, 40, 0.035)], [0.03, 0.034, 0.03, 0.006])
            for sx in (-1, 1):
                for ph0 in (40, 22):
                    L([(sx * 60, ph0, 0.03), (sx * 95, ph0, 0.04), (sx * 130, ph0 - 6, 0.03), (sx * 155, ph0 - 12, 0.01)], [0.024, 0.026, 0.02, 0.005])
            for th in (140, 160, 180, 200, 220):
                L([(th, 75, 0.05), (th, 40, 0.045), (th, 5, 0.03), (th, -22, 0.008)], [0.03, 0.032, 0.024, 0.006])
        elif kieu == 're_ngoi':
            s.mu_toc(m, 0.6, -0.1, -0.66)
            for ph0 in (44, 56, 68, 80, 90):
                L([(-34, ph0, 0.035), (-5, ph0 + 2, 0.06), (35, ph0 - 3, 0.055), (75, ph0 - 14, 0.035), (105, ph0 - 26, 0.01)],
                  [0.026, 0.032, 0.032, 0.026, 0.006])
            for ph0 in (40, 25):
                L([(-40, ph0 + 8, 0.03), (-75, ph0, 0.035), (-115, ph0 - 6, 0.02), (-145, ph0 - 12, 0.006)], [0.022, 0.024, 0.018, 0.005])
            for th in (140, 160, 180, 200, 220):
                L([(th, 75, 0.05), (th, 40, 0.045), (th, 5, 0.03), (th, -22, 0.008)], [0.03, 0.032, 0.024, 0.006])
        elif kieu == 'bob':
            s.mu_toc(m, 0.58, -0.75, -0.9, to=1.03)
            for th0 in range(-42, 43, 12):
                L([(th0, 92, 0.07), (th0, 70, 0.1), (th0 * 1.08, 50, 0.09), (th0 * 1.12, 38, 0.05)], [0.036, 0.042, 0.04, 0.012])
            for th in list(range(55, 306, 18)):
                L([(th, 85, 0.07), (th, 50, 0.13), (th, 10, 0.17), (th, -30, 0.17), (th, -52, 0.12)], [0.04, 0.05, 0.052, 0.05, 0.02], day=0.35)
        elif kieu == 'hai_bui':
            s.mu_toc(m, 0.6, -0.15, -0.62)
            for th0 in range(-36, 37, 12):
                L([(th0, 92, 0.05), (th0, 66, 0.08), (th0 * 1.05, 46, 0.065), (th0 * 1.08, 38, 0.03)], [0.032, 0.036, 0.032, 0.01])
            for th in (140, 160, 180, 200, 220):
                L([(th, 75, 0.05), (th, 40, 0.045), (th, 5, 0.03), (th, -22, 0.008)], [0.03, 0.032, 0.024, 0.006])
            for sx in (-1, 1):
                tam = s.H + s.diem_toc(sx * 55, 70, 0.28)
                s.them(elip('bui', tam, (0.055 * s.c['hs'],) * 3, m), 'head')
                for k in range(6):
                    a = 2 * math.pi * k / 6
                    L([(sx * 55 + 18 * math.cos(a), 70 + 18 * math.sin(a), 0.32), (sx * 55 + 6 * math.cos(a + 1), 70 + 6 * math.sin(a + 1), 0.42)],
                      [0.02, 0.008])
        elif kieu == 'xoan_cam':
            s.mu_toc(m, 0.6, -0.35, -0.85, to=1.05)
            for i in range(95):
                th = rnd.uniform(-180, 180)
                ph = rnd.uniform(-55, 88)
                if abs(th) < 55 and ph < 40:
                    continue
                if abs(th) < 95 and ph < -10:
                    continue
                nang = 0.12 + rnd.uniform(0, 0.14) + (0.08 if ph < 10 else 0)
                r0 = rnd.uniform(9, 14)
                pts = []
                for k in range(9):
                    a = 2 * math.pi * 1.6 * k / 8 + rnd.uniform(0, 6)
                    pts.append((th + r0 * math.cos(a), ph + r0 * math.sin(a) - k * 1.2, nang + 0.012 * k))
                L(pts, [0.022, 0.024, 0.022, 0.018, 0.008], day=0.7)
        elif kieu == 'bac':
            s.mu_toc(m, 0.75, -0.15, -0.55)
            for th in (110, 140, 170, 190, 220, 250):
                L([(th, 30, 0.05), (th, 10, 0.06), (th, -12, 0.04), (th, -25, 0.01)], [0.03, 0.034, 0.026, 0.008])

    def kinh(s, kinh, re):
        kieu, day = kinh
        m = vl('gong_' + s.ten, (0.05, 0.04, 0.04) if kieu == 'vuong' else (0.12, 0.06, 0.03), nham=0.25, coat=0.7)
        kinh_m = bpy.data.materials.new('kinh_trong')
        kinh_m.use_nodes = True
        pp = kinh_m.node_tree.nodes['Principled BSDF']
        pp.inputs['Transmission Weight'].default_value = 1.0
        pp.inputs['IOR'].default_value = 1.05
        pp.inputs['Roughness'].default_value = 0.0
        R = re * (1.55 if kieu == 'tron' else 1.35)
        for sx in (-1, 1):
            tam = s.mat[sx]['tam'] + V((0, -re * 1.25, 0))
            r = xuyen('gong', tam, R, day, m, xoay=(math.pi / 2, 0, 0))
            if kieu == 'vuong':
                r.scale = (1.15, 1, 0.82)
            s.them(r, 'head')
            ln = elip('trong', tam + V((0, 0.002, 0)), (R, 0.002, R * (0.82 if kieu == 'vuong' else 1)), kinh_m, sub=1)
            s.them(ln, 'head')
            # càng kính về tai
            s.them(ong('cang', [tam + V((sx * R, 0, 0)), s.H + V((sx * s.rx * 0.95, 0.0, s.mat[sx]['tam'].z - s.H.z + 0.005))],
                       [day * 0.8] * 2, m, n=8), 'head')
        a = s.mat[-1]['tam'] + V((R, -re * 1.25, 0.004))
        b = s.mat[1]['tam'] + V((-R, -re * 1.25, 0.004))
        s.them(ong('cau_kinh', [a, (a + b) / 2 + V((0, -0.004, 0.008)), b], [day * 0.8] * 3, m, n=8), 'head')

    def rau(s, kieu, hs):
        H = s.H
        if kieu == 'ria':
            m = vl_toc('ria_' + s.ten, (0.06, 0.06, 0.065))
            p, nr = s.mat_ngoai(0, -0.066 * hs)
            ob = ong('ria', [p + V((-0.04, 0.012, -0.01)), p + V((-0.015, -0.004, 0.0)), p + V((0, -0.006, 0.002)),
                             p + V((0.015, -0.004, 0.0)), p + V((0.04, 0.012, -0.01))],
                     [(0.006, 0.006), (0.01, 0.011), (0.009, 0.01), (0.01, 0.011), (0.006, 0.006)], m, n=12, truc=V((0, 1, 0)))
            s.them(ob, 'head')
        elif kieu == 'santa':
            m = vl_toc('rau_' + s.ten, (0.95, 0.95, 0.94))
            rx, ry, rz = s.c['dau']
            cau = []
            for i in range(9):
                a = math.radians(-80 + 160 * i / 8)
                x = math.sin(a) * rx * 0.85
                y = -math.cos(a) * ry * 0.75
                for dz in (-0.08, -0.14, -0.2):
                    cau.append((H + V((x * (1 - 0.15 * (dz + 0.08) / -0.12), y - 0.02, dz + (0.02 if abs(a) > 1 else 0))), 0.07))
            cau.append((H + V((0, -ry * 0.85, -0.25)), (0.08, 0.06, 0.06)))
            s.them(bong_meta('RauSanta', cau, m), 'head')
            p, nr = s.mat_ngoai(0, -0.07 * hs)
            s.them(bong_meta('RiaSanta', [(p + V((sx * 0.035, -0.01, -0.005)), (0.045, 0.028, 0.024)) for sx in (-1, 1)], m), 'head')

    def mu_noel(s, H, rx, rz):
        do = vl('mu_do', (0.8, 0.05, 0.06), nham=0.75, sheen=0.6, nhieu=0.05, nhieu_co=150)
        tr = vl('trang_' + s.ten, (0.97, 0.96, 0.94), nham=0.9, sheen=1.0, nhieu=0.25, nhieu_co=90)
        s.them(ong('mu', [H + V((0, 0.0, rz * 0.55)), H + V((0, 0.02, rz * 1.15)), H + V((0.06, 0.05, rz * 1.55)),
                          H + V((0.16, 0.06, rz * 1.45))], [rx * 1.0, rx * 0.72, rx * 0.35, 0.02], do, n=24, mo_dau=0.1), 'head')
        s.them(xuyen('vien_mu', H + V((0, 0.0, rz * 0.6)), rx * 1.0, 0.03, tr, sy=0.97), 'head')
        s.them(elip('bong_mu', H + V((0.18, 0.06, rz * 1.4)), (0.035, 0.035, 0.035), tr), 'head')

    # -------- tay chân
    def tay_chan(s):
        c = s.c
        n = s.ten
        da = s.vl_da
        ao = vl('ao_' + n, c['ao'])
        if c['ao_khoac']:
            ao = vl('aokhoac_' + n, c['ao_khoac'])
        quan = vl('quan_' + n, c['quan'])
        giay = vl('giay_' + n, c['giay'])
        bung = c['bung']
        vai = c['vai'] * (1 + (bung - 1) * 0.85)
        s.khop = {}
        for sx in (-1, 1):
            S = s.P(sx * vai, 0.0, 1.375)
            E = s.P(sx * (vai + 0.035), 0.015, 1.10)
            W = s.P(sx * (vai + 0.05), -0.005, 0.86)
            s.khop[sx] = (S, E, W)
            ra = 0.037 * (1 + (bung - 1) * 0.6)
            s.them(elip('vai', S + V((0, 0, -0.008)), (ra * 0.96, ra * 0.96, ra * 0.96), ao), 'upperarm' + str(sx))
            s.them(ong('canhtay', [S, E], [ra, ra * 0.9], ao, n=16), 'upperarm' + str(sx))
            if c['tay_ao'] == 'xan':
                s.them(xuyen('xan', E + V((0, 0, -0.012)), ra * 0.95, 0.012, ao, xoay=(0, 0, 0)), 'forearm' + str(sx))
                s.them(ong('cangtay', [E, W], [0.026, 0.021], da, n=16), 'forearm' + str(sx))
            elif c['tay_ao'] == 'ngan':
                s.them(ong('cangtay', [E + V((0, 0, 0.06)), W], [0.026, 0.021], da, n=16), 'forearm' + str(sx))
            else:
                s.them(elip('khuyu', E, (ra * 0.9,) * 3, ao), 'forearm' + str(sx))
                s.them(ong('cangtay', [E, W + V((0, 0, 0.03))], [ra * 0.88, ra * 0.8], ao, n=16), 'forearm' + str(sx))
                s.them(ong('co_tay', [W + V((0, 0, 0.035)), W], [0.023, 0.021], da, n=12), 'forearm' + str(sx))
            s.tay[sx] = {}
            for cuon in (0.25, 0.92):
                s.tay[sx][cuon] = s.ban_tay(sx, W, cuon, da)
            # chân
            Hh = s.P(sx * c['hong'] * (1 + (bung - 1) * 0.9), 0.0, 0.93)
            K = s.P(sx * c['hong'] * 1.02, -0.008, 0.50)
            A = s.P(sx * c['hong'] * 1.02, 0.01, 0.085)
            rl = 0.058 * (1 + (bung - 1) * 0.9)
            s.them(ong('dui', [Hh, K], [rl, rl * 0.85], quan, n=16), 'thigh' + str(sx))
            s.them(elip('goi', K, (rl * 0.76,) * 3, quan), 'shin' + str(sx))
            vay = c['vay']
            s.them(ong('ong_chan', [K, A + V((0, 0, 0.03))], [rl * 0.85, rl * 0.78 if not vay else rl * 0.62], quan, n=16), 'shin' + str(sx))
            gx = sx * c['hong'] * 1.04
            s.them(ong('giay', [s.P(gx, 0.05, 0.05), s.P(gx, -0.04, 0.05), s.P(gx * 1.02, -0.15, 0.04)],
                       [(0.056, 0.05), (0.058, 0.048), (0.05, 0.034)], giay, n=20, truc=V((1, 0, 0)), mo_dau=0.7, mo_cuoi=0.8),
                   'foot' + str(sx))
            pass

    def ban_tay(s, sx, W, cuon, da):
        """Bàn tay 4 ngón + ngón cái; cuon = độ cuộn (0 duỗi, 1 nắm). Lòng bàn tay hướng vào thân."""
        parts = []
        kh = 1.0 if s.c['cao'] > 0.7 else 0.8
        L = lambda x, y, z: W + V((sx * x * kh, y * kh, z * kh))
        parts.append(elip('long_tay', L(0, 0, -0.035), (0.016 * kh, 0.032 * kh, 0.038 * kh), da))
        for i, (yy, dai) in enumerate(((-0.022, 0.043), (-0.008, 0.048), (0.006, 0.046), (0.02, 0.036))):
            pts = [L(0.002, yy, -0.06)]
            goc = 0.0
            dir_ = V((0, 0, -1))
            p = V(pts[0])
            for k in range(3):
                goc += math.radians(85) * cuon
                d = V((-sx * math.sin(goc), 0, -math.cos(goc)))
                p = p + d * dai / 3 * kh
                pts.append(p.copy())
            parts.append(ong('ngon', pts, [0.0085 * kh, 0.0082 * kh, 0.0078 * kh, 0.0072 * kh], da, n=10, mo_dau=0.3, mo_cuoi=0.9))
        # ngón cái
        g = math.radians(40 + 50 * cuon)
        a = L(-0.006, -0.03, -0.018)
        b = a + V((-sx * 0.012 * cuon, -0.02, -0.022)) * kh
        cc = b + V((-sx * 0.02 * cuon, -0.006, -0.018)) * kh
        parts.append(ong('ngon_cai', [a, b, cc], [0.0095 * kh, 0.0088 * kh, 0.008 * kh], da, n=10, mo_cuoi=0.9))
        for ob in parts:
            s.them(ob, 'hand' + str(sx))
        return parts

    # -------- khung xương
    def xuong(s):
        c = s.c
        ar = bpy.data.armatures.new(s.ten + '_rig')
        rig = bpy.data.objects.new(s.ten + '_rig', ar)
        sc.collection.objects.link(rig)
        bpy.context.view_layer.objects.active = rig
        bpy.ops.object.mode_set(mode='EDIT')
        eb = ar.edit_bones

        def b(ten, dau, duoi, cha=None):
            x = eb.new(ten)
            x.head = dau
            x.tail = duoi
            if cha:
                x.parent = eb[cha]
            return x
        P = s.P
        b('goc', P(0, 0, 0), P(0, 0, 0.25))
        b('hips', P(0, 0, 0.93), P(0, 0, 1.05), 'goc')
        b('spine', P(0, 0, 1.05), P(0, 0, 1.25), 'hips')
        b('chest', P(0, 0, 1.25), P(0, 0, 1.42), 'spine')
        hz = s.goc + V((0, 0, s.zhw - 0.1 * c['hs']))
        b('neck', P(0, 0, 1.42), hz, 'chest')
        b('head', hz, hz + V((0, 0, 0.3 * c['hs'])), 'neck')
        for sx in (-1, 1):
            S, E, W = s.khop[sx]
            b('upperarm' + str(sx), S, E, 'chest')
            b('forearm' + str(sx), E, W, 'upperarm' + str(sx))
            b('hand' + str(sx), W, W + V((0, 0, -0.07)), 'forearm' + str(sx))
            Hh = P(sx * c['hong'], 0, 0.93)
            K = P(sx * c['hong'] * 1.02, -0.008, 0.50)
            A = P(sx * c['hong'] * 1.02, 0.01, 0.085)
            b('thigh' + str(sx), Hh, K, 'hips')
            b('shin' + str(sx), K, A, 'thigh' + str(sx))
            b('foot' + str(sx), A, P(sx * c['hong'], -0.11, 0.03), 'shin' + str(sx))
        bpy.ops.object.mode_set(mode='OBJECT')
        bpy.context.view_layer.update()
        for ob, xg in s.cac:
            pb = rig.pose.bones[xg]
            M = rig.matrix_world @ pb.matrix @ Matrix.Translation((0, pb.bone.length, 0))
            ob.parent = rig
            ob.parent_type = 'BONE'
            ob.parent_bone = xg
            ob.matrix_parent_inverse = M.inverted()
        s.rig = rig
        return rig

    def xoay(s, xg, truc, do):
        """Xoay xương quanh trục (trong không gian armature lúc đứng nghỉ) tính từ đầu xương."""
        pb = s.rig.pose.bones[xg]
        rest = pb.bone.matrix_local
        R = Matrix.Rotation(math.radians(do), 4, truc)
        h = rest.to_translation()
        M = Matrix.Translation(h) @ R @ Matrix.Translation(-h)
        pb.matrix_basis = rest.inverted() @ M @ rest @ pb.matrix_basis

    def nghi(s):
        for pb in s.rig.pose.bones:
            pb.matrix_basis = Matrix()

    def bieu_cam(s, ten, nhin=(0, 0)):
        """Đặt biểu cảm: mí mắt, lông mày (shape key), miệng (shape key), hướng nhìn."""
        E = dict(
            vui_nhe=dict(mi=(-75, 75, 0), may=dict(), mieng=dict(cuoi=0.7)),
            vui=dict(mi=(-55, 22, 0), may=dict(len=0.45), mieng=dict(cuoi_to=1.0)),
            lo=dict(mi=(-75, 75, 6), may=dict(buon=0.9, len=0.35), mieng=dict(buon=0.55, E=0.45)),
            buon=dict(mi=(-22, 75, 16), may=dict(buon=1.0), mieng=dict(buon=1.0)),
            soc=dict(mi=(-80, 80, 0), may=dict(len=1.0), mieng=dict(O=1.0)),
            gian=dict(mi=(-26, 75, -16), may=dict(gian=1.0), mieng=dict(buon=0.6, M=0.4)),
            y_tuong=dict(mi=(-75, 75, 0), may=dict(len=0.8), mieng=dict(cuoi_to=0.75)),
            nghi=dict(mi=(-75, 75, 0), may=dict(), mieng=dict()),
            nhay=dict(mi=(-75, 75, 0), may=dict(len=0.3), mieng=dict(cuoi=1.0)),
        )[ten]
        tren, duoi, nghieng = E['mi']
        for sx in (-1, 1):
            d = s.mat[sx]
            t, du = tren, duoi
            if ten == 'nhay' and sx == 1:   # nháy mắt trái
                t, du = 12, -10
            d['mi_tren'].rotation_euler = (math.radians(t), sx * math.radians(nghieng), 0)
            d['mi_duoi'].rotation_euler = (math.radians(du), sx * math.radians(-nghieng * 0.4), 0)
            d['mat'].rotation_euler = (math.radians(nhin[1]), 0, sx * math.radians(4) + math.radians(nhin[0]))
            kb = d['may'].data.shape_keys.key_blocks
            for k in ('len', 'gian', 'buon'):
                kb[k].value = E['may'].get(k, 0.0)
            if ten == 'nhay' and sx == 1:
                kb['gian'].value = 0.4
            if ten == 'y_tuong' and sx == -1:
                kb['len'].value = 1.0
        for ob in s.mieng_ob:
            kb = ob.data.shape_keys.key_blocks
            for k in kb[1:]:
                k.value = E['mieng'].get(k.name, 0.0)

    def tay_nam(s, sx, nam):
        for cuon, parts in s.tay[sx].items():
            an = (cuon > 0.5) != nam
            for ob in parts:
                ob.hide_render = an
                ob.hide_viewport = an


# ---------------------------------------------------------------- đạo cụ
def dui_ga(ten, goc=V((0, 0, 0)), xoay=(0, 0, 0), to=1.0):
    gion = vl('gion', (0.62, 0.3, 0.07), nham=0.45, coat=0.35, nhieu=0.6, nhieu_co=420)
    xg = vl('xuong_ga', (0.93, 0.9, 0.82), nham=0.4)
    em = bpy.data.objects.new(ten, None)
    sc.collection.objects.link(em)
    em.location = goc
    em.rotation_euler = xoay
    em.scale = (to, to, to)
    o1 = ong(ten + '_thit', [V((0, 0, 0.045)), V((0, 0, 0.075)), V((0, 0, 0.11)), V((0, 0, 0.145)), V((0, 0, 0.17))],
             [0.014, 0.026, 0.034, 0.03, 0.012], gion, n=20, mo_cuoi=0.9)
    o2 = ong(ten + '_xuong', [V((0, 0, -0.005)), V((0, 0, 0.06))], [0.0075, 0.0085], xg, n=12)
    o3 = elip(ten + '_dau1', V((0.007, 0, -0.008)), (0.009, 0.008, 0.008), xg)
    o4 = elip(ten + '_dau2', V((-0.007, 0, -0.008)), (0.009, 0.008, 0.008), xg)
    for o in (o1, o2, o3, o4):
        o.parent = em
    return em


def xo_ga(ten, goc, to=1.0):
    soc = vl_soc('xo_soc', (0.85, 0.06, 0.08), (0.97, 0.96, 0.94), so=14)
    em = bpy.data.objects.new(ten, None)
    sc.collection.objects.link(em)
    em.location = goc
    em.scale = (to, to, to)
    bm = bmesh.new()
    n = 40
    vs = []
    for z, r in ((0.0, 0.085), (0.2, 0.115), (0.2, 0.108), (0.012, 0.08)):
        vs.append([bm.verts.new((r * math.cos(2 * math.pi * k / n), r * math.sin(2 * math.pi * k / n), z)) for k in range(n)])
    for i in range(3):
        for k in range(n):
            bm.faces.new((vs[i][k], vs[i][(k + 1) % n], vs[i + 1][(k + 1) % n], vs[i + 1][k]))
    c0 = bm.verts.new((0, 0, 0))
    for k in range(n):
        bm.faces.new((vs[0][(k + 1) % n], vs[0][k], c0))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    xo = tao_ob(ten + '_than', bm)
    gan(xo, soc, sub=1)
    xo.parent = em
    # nhãn tròn trắng phía trước
    tr = vl('nhan_trang', (0.97, 0.96, 0.94), nham=0.4)
    nh = elip(ten + '_nhan', V((0, -0.103, 0.1)), (0.05, 0.004, 0.035), tr, sub=1)
    nh.rotation_euler = (math.radians(-8), 0, 0)
    nh.parent = em
    import random
    rnd = random.Random(5)
    for i in range(6):
        a = 2 * math.pi * i / 6 + rnd.uniform(-0.3, 0.3)
        d = dui_ga(ten + '_d%d' % i, V((0.05 * math.cos(a), 0.05 * math.sin(a), 0.17)),
                   (math.radians(rnd.uniform(-35, 35)), math.radians(rnd.uniform(-35, 35)), a), to=1.0)
        d.parent = em
    d = dui_ga(ten + '_dg', V((0, 0, 0.17)), (0, 0, 0), to=1.0)
    d.parent = em
    return em


# ---------------------------------------------------------------- phông, đèn, máy quay
def studio(mau=(0.78, 0.78, 0.77)):
    m = vl('phong', mau, nham=0.9)
    bm = bmesh.new()
    pro = []
    for i in range(30):
        t = i / 29
        if t < 0.55:
            y, z = -8 + 10 * t / 0.55, 0.0
        else:
            a = (t - 0.55) / 0.45 * math.pi / 2
            y, z = 2 + 2.5 * math.sin(a), 2.5 * (1 - math.cos(a))
        pro.append((y, z))
    pro.append((4.5, 8.0))
    rows = []
    for (y, z) in pro:
        rows.append([bm.verts.new((x, y, z)) for x in (-12, 12)])
    for a, b in zip(rows, rows[1:]):
        bm.faces.new((a[0], a[1], b[1], b[0]))
    ob = tao_ob('phong', bm)
    gan(ob, m, sub=0)
    w = bpy.data.worlds.new('w')
    sc.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.75, 0.76, 0.78, 1)
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.12

    def den(ten, loc, nhin, nang, mau, size):
        l = bpy.data.lights.new(ten, 'AREA')
        l.energy = nang
        l.color = mau
        l.size = size
        o = bpy.data.objects.new(ten, l)
        sc.collection.objects.link(o)
        o.location = loc
        d = V(nhin) - V(loc)
        o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
        return o
    den('key', (-2.2, -3.2, 3.2), (0, 0, 1.3), 260, (1.0, 0.95, 0.88), 2.2)
    den('fill', (2.8, -2.6, 1.6), (0, 0, 1.2), 70, (0.85, 0.9, 1.0), 3.0)
    den('rim', (1.8, 2.6, 3.0), (0, 0, 1.4), 260, (1.0, 0.98, 0.95), 1.5)
    den('rim2', (-2.0, 2.2, 2.4), (0, 0, 1.3), 110, (0.9, 0.95, 1.0), 1.5)


CAM = None


def may_quay(loc, nhin, ong_kinh=70):
    global CAM
    if CAM is None:
        cd = bpy.data.cameras.new('cam')
        CAM = bpy.data.objects.new('cam', cd)
        sc.collection.objects.link(CAM)
        sc.camera = CAM
    CAM.data.lens = ong_kinh
    CAM.location = loc
    d = V(nhin) - V(loc)
    CAM.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


def cai_render(w, h):
    r = sc.render
    r.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    gpu = os.environ.get('TMXK_GPU')   # METAL trên Mac: nhanh hơn CPU nhiều lần
    if gpu:
        pr = bpy.context.preferences.addons['cycles'].preferences
        pr.compute_device_type = gpu
        pr.get_devices()
        for dv in pr.devices:
            dv.use = True
        sc.cycles.device = 'GPU'
    sc.cycles.samples = MAU
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 6
    r.resolution_x, r.resolution_y = w, h
    r.resolution_percentage = 100
    r.film_transparent = False
    sc.view_settings.view_transform = 'AgX'
    try:
        sc.view_settings.look = 'AgX - Medium High Contrast'
    except Exception:
        pass
    r.image_settings.file_format = 'PNG'


def chup(ten, w, h):
    cai_render(w, h)
    sc.render.filepath = os.path.join(OUT, ten + '.png')
    bpy.ops.render.render(write_still=True)
    print('CHUP', ten, flush=True)


# ---------------------------------------------------------------- chạy
studio()
if CHE_DO == 'sheet':
    nv = NhanVat(NV[TEN])
    rig = nv.xuong()
    H = nv.H
    cao_dinh = H.z + nv.c['dau'][2] * 1.6
    zc = cao_dinh / 2 - 0.02
    dist = (cao_dinh / 2 + 0.12) / math.tan(math.atan(18 / 70))
    dui = None
    xo = None
    for tay in (-1, 1):
        nv.tay_nam(tay, False)
    # dáng đứng tự nhiên: tay hơi khép, xoay nhẹ
    def dang_dung():
        nv.nghi()
        for sx in (-1, 1):
            nv.xoay('upperarm' + str(sx), 'Y', sx * -4)
            nv.xoay('forearm' + str(sx), 'X', 8)
    dang_dung()
    nv.bieu_cam('vui_nhe')
    rig.rotation_euler = (0, 0, 0)
    may_quay((0, -dist, zc), (0, 0, zc), 70)
    chup('1_truoc', 620, 1100)
    rig.rotation_euler = (0, 0, math.radians(-35))
    chup('4_ba_phan_tu', 620, 1100)
    # cận mặt
    dmat = 0.27 / math.tan(math.atan(18 / 85))
    rig.rotation_euler = (0, 0, 0)
    may_quay((0, -dmat, H.z + 0.02), (0, 0, H.z + 0.02), 85)
    for bc in ('vui_nhe', 'lo', 'buon', 'soc', 'vui', 'gian', 'nhay', 'y_tuong'):
        nv.bieu_cam(bc, nhin=(0, -8) if bc == 'buon' else ((0, 10) if bc == 'y_tuong' else (0, 0)))
        chup('2_mat_' + bc, 600, 600)
    nv.bieu_cam('vui_nhe')
    rig.rotation_euler = (0, 0, math.radians(-90))
    may_quay((0, -dmat * 1.25, H.z - 0.02), (0, 0, H.z - 0.02), 85)
    chup('3_nghieng', 600, 700)
    # dáng hành động
    rig.rotation_euler = (0, 0, math.radians(-25))
    nv.nghi()
    if TEN in ('takeshi', 'tuong', 'boss'):
        nv.xoay('upperarm-1', 'Y', 150)       # tay phải giơ cao
        nv.xoay('forearm-1', 'Y', 15)
        nv.xoay('upperarm1', 'Y', -18)
        nv.xoay('forearm1', 'X', 30)
        nv.xoay('head', 'X', -6)
        nv.tay_nam(-1, True)
        bpy.context.view_layer.update()
        hb = rig.pose.bones['hand-1']
        Mh = rig.matrix_world @ hb.matrix
        dui = dui_ga('dui_cam', V((0, 0, 0)), (0, 0, 0), to=1.0)
        dui.matrix_world = Mh @ Matrix.Translation((0.0, 0.045, 0.0)) @ Matrix.Rotation(math.radians(-90), 4, 'X') @ Matrix.Scale(1.4, 4)
        nv.bieu_cam('vui')
    else:
        nv.xoay('upperarm-1', 'Y', 120)
        nv.xoay('forearm-1', 'Y', 40)
        nv.xoay('upperarm1', 'Y', -30)
        nv.bieu_cam('vui')
    may_quay((0, -dist, zc + 0.08), (0, 0, zc + 0.08), 70)
    chup('6_hanh_dong', 620, 1100)
    if dui:
        dui.hide_render = True
    # chi tiết đạo cụ
    rig.hide_render = True
    for ob, _ in nv.cac:
        ob.hide_render = True
    dc = dui_ga('dui_chi_tiet', V((6, 0, 0.9)), (math.radians(15), math.radians(-30), 0), to=2.2)
    may_quay((6, -1.4, 1.05), (6, 0, 1.08), 85)
    chup('5a_dui', 500, 500)
    dc.hide_render = True
    for ch in dc.children:
        ch.hide_render = True
    xo = xo_ga('xo', V((8, 0, 0.8)), to=1.6)
    may_quay((8, -1.6, 1.35), (8, 0, 1.0), 85)
    chup('5b_xo', 500, 500)
elif CHE_DO == 'mat':     # cận mặt: thẳng, 3/4, nghiêng + biểu cảm
    nv = NhanVat(NV[TEN])
    rig = nv.xuong()
    H = nv.H
    for sx in (-1, 1):
        nv.tay_nam(sx, False)
    dmat = 0.25 / math.tan(math.atan(18 / 85))
    may_quay((0, -dmat, H.z + 0.015), (0, 0, H.z + 0.015), 85)
    rz = float(os.environ.get('W', '420'))
    for ten, goc, bc in (('m_thang', 0, 'vui_nhe'), ('m_34', -35, 'vui_nhe'), ('m_nghieng', -88, 'vui_nhe'),
                         ('m_lo', 0, 'lo'), ('m_vui', 0, 'vui'), ('m_soc', 0, 'soc'), ('m_buon', 0, 'buon'), ('m_nhay', 0, 'nhay')):
        if ten in os.environ.get('BO', ''):
            continue
        rig.rotation_euler = (0, 0, math.radians(goc))
        nv.bieu_cam(bc, nhin=(0, -8) if bc == 'buon' else (0, 0))
        chup(ten, int(rz), int(rz))
elif CHE_DO == 'thu':     # thử nhanh: toàn thân + cận mặt
    nv = NhanVat(NV[TEN])
    rig = nv.xuong()
    H = nv.H
    for sx in (-1, 1):
        nv.tay_nam(sx, False)
    nv.bieu_cam(os.environ.get('BC', 'vui_nhe'))
    cao_dinh = H.z + nv.c['dau'][2] * 1.6
    zc = cao_dinh / 2 - 0.02
    dist = (cao_dinh / 2 + 0.12) / math.tan(math.atan(18 / 70))
    rig.rotation_euler = (0, 0, math.radians(float(os.environ.get('XOAY', '0'))))
    may_quay((0, -dist, zc), (0, 0, zc), 70)
    chup('thu_than', 400, 700)
    dmat = 0.27 / math.tan(math.atan(18 / 85))
    may_quay((0, -dmat, H.z + 0.02), (0, 0, H.z + 0.02), 85)
    chup('thu_mat', 500, 500)
elif CHE_DO == 'lineup':
    ds = ['tuong', 'khach_nam', 'khach_nu', 'takeshi', 'boss', 'bo', 'me', 'con']
    xs = [-2.2, -1.45, -0.85, -0.2, 0.45, 1.1, 1.7, 2.2]
    nvs = []
    for ten, x in zip(ds, xs):
        nv = NhanVat(NV[ten], goc=V((x, 0, 0.16 if ten == 'tuong' else 0)))
        rig = nv.xuong()
        for sx in (-1, 1):
            nv.tay_nam(sx, False)
            nv.xoay('upperarm' + str(sx), 'Y', sx * -4)
        nv.bieu_cam('vui_nhe' if ten not in ('khach_nam', 'khach_nu') else 'buon')
        rig.rotation_euler = (0, 0, math.radians(-(x * 6)))
        nvs.append(nv)
    may_quay((0, -9.5, 1.0), (0, 0, 1.0), 50)
    chup('lineup', 1800, 1000)
if os.environ.get('LUU'):
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(os.environ['LUU']))
print('XONG', flush=True)
