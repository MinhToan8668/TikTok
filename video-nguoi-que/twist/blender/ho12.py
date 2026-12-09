# Phim 12 "Ladder Man": hồ băng, đảo tháp chuông, làng tuyết — dựng thẳng trong Blender cho các cảnh cần thật:
# kéo chuông, băng nứt quanh đinh giày, băng vỡ, cái hố sau cùng. Nhân vật là ảnh cắt (work/the12/*.png).
# Chạy: blender -b -P blender/ho12.py -- <ring|crack|fall|after|all> <thư mục ra> [rộng=540] [mẫu=16] [biến thể=0,1,2]
# Trục: y hướng ra đảo (bờ làng ở y < 0, đảo ở y ≈ 42), x ngang (our guy làn x = -2.5, đối thủ x = +2.5), z lên. Mét.
# Toạ độ khớp web/phim12/world.js: three (x, y, z) -> blender (x, -z, y).
import bpy, bmesh, sys, os, math, random
from mathutils import Vector, Euler, Matrix

argv = sys.argv[sys.argv.index('--') + 1:]
CANH, OUT = argv[0], argv[1]
RONG = int(argv[2]) if len(argv) > 2 else 540
MAU = int(argv[3]) if len(argv) > 3 else 16
BIEN = [int(v) for v in argv[4].split(',')] if len(argv) > 4 else [0]
GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DAO_Y, BO_DAO = 42.0, 34.5

def srgb(h, a=1.0):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple([(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c] + [a])

MATS = {}
def mat(ten, mau, nham=0.8, vet=0.12, ksang=0.0, kim=0.0, co=6):   # màu nền + vệt cọ nhiễu nhẹ
    k = (ten, mau)
    if k in MATS: return MATS[k]
    m = bpy.data.materials.new(ten); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; bs = N['Principled BSDF']
    bs.inputs['Roughness'].default_value = nham; bs.inputs['Specular IOR Level'].default_value = 0.3; bs.inputs['Metallic'].default_value = kim
    ns = N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = co; ns.inputs['Detail'].default_value = 3
    ramp = N.new('ShaderNodeValToRGB'); e = ramp.color_ramp.elements
    c = Vector(srgb(mau)[:3]); e[0].color = tuple(c * (1 - vet)) + (1,); e[1].color = tuple(c * (1 + vet * 0.6)) + (1,)
    L.new(ns.outputs['Fac'], ramp.inputs[0]); L.new(ramp.outputs[0], bs.inputs['Base Color'])
    if ksang: bs.inputs['Emission Color'].default_value = srgb(mau); bs.inputs['Emission Strength'].default_value = ksang
    MATS[k] = m; return m

def bang_mat():   # mặt băng: xanh nhạt, vệt trắng kéo dài, hơi bóng
    m = bpy.data.materials.new('bang'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; bs = N['Principled BSDF']
    bs.inputs['Roughness'].default_value = 0.1; bs.inputs['Specular IOR Level'].default_value = 0.65
    bs.inputs['Coat Weight'].default_value = 0.5; bs.inputs['Coat Roughness'].default_value = 0.03
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (0.25, 1.4, 1); L.new(tc.outputs['Object'], mp.inputs[0])
    ns = N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 0.6; ns.inputs['Detail'].default_value = 6; L.new(mp.outputs[0], ns.inputs['Vector'])
    ramp = N.new('ShaderNodeValToRGB'); e = ramp.color_ramp.elements; e[0].position = 0.3; e[0].color = srgb('#5cc4ee'); e[1].position = 0.75; e[1].color = srgb('#c4efff')
    L.new(ns.outputs['Fac'], ramp.inputs[0]); L.new(ramp.outputs[0], bs.inputs['Base Color'])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.08; L.new(ns.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs[0], bs.inputs['Normal'])
    return m

def nuoc_mat():   # nước tối dưới băng: xanh đen, bóng như gương
    m = bpy.data.materials.new('nuoc'); m.use_nodes = True; bs = m.node_tree.nodes['Principled BSDF']
    bs.inputs['Base Color'].default_value = srgb('#0a3a66'); bs.inputs['Roughness'].default_value = 0.04; bs.inputs['Specular IOR Level'].default_value = 0.7; return m

def luoi(ten, V, F, m, loc=(0, 0, 0), rot=(0, 0, 0), sca=(1, 1, 1), col=None, muot=False):
    me = bpy.data.meshes.new(ten); me.from_pydata(V, [], F); me.materials.append(m)
    if muot: [setattr(p, 'use_smooth', True) for p in me.polygons]
    o = bpy.data.objects.new(ten, me); o.location = loc; o.rotation_euler = rot; o.scale = sca; (col or sc.collection).objects.link(o); return o

CUBE_V = [(-.5, -.5, -.5), (.5, -.5, -.5), (.5, .5, -.5), (-.5, .5, -.5), (-.5, -.5, .5), (.5, -.5, .5), (.5, .5, .5), (-.5, .5, .5)]
CUBE_F = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
def hop(sx, sy, sz, loc, m, rot=(0, 0, 0), ten='hop', col=None, cha=None):
    o = luoi(ten, [(x * sx, y * sy, z * sz) for x, y, z in CUBE_V], CUBE_F, m, loc, rot, col=col)
    if cha: o.parent = cha
    return o

def bm_luoi(ten, bm, m, loc=(0, 0, 0), rot=(0, 0, 0), sca=(1, 1, 1), col=None, muot=True, cha=None):
    me = bpy.data.meshes.new(ten); bm.to_mesh(me); bm.free(); me.materials.append(m)
    if muot: [setattr(p, 'use_smooth', True) for p in me.polygons]
    o = bpy.data.objects.new(ten, me); o.location = loc; o.rotation_euler = rot; o.scale = sca; (col or sc.collection).objects.link(o)
    if cha: o.parent = cha
    return o

def cuc(r, chia, bien_do, seed):   # khối tròn méo (đống tuyết, bao tải)
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=chia, radius=r); rr = random.Random(seed)
    a, b, c = rr.uniform(0, 6), rr.uniform(0, 6), rr.uniform(0, 6)
    for v in bm.verts:
        p = v.co; n = math.sin(p.x * 2.3 + a) * math.cos(p.y * 2.9 + b) + 0.6 * math.sin(p.z * 2.1 + c); v.co = p * (1 + bien_do * n)
    return bm

def non(r1, r2, h, n=10):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r1, radius2=r2, depth=h); return bm

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
R = random.Random(12)

M = dict(tuyet=mat('tuyet', '#ffffff', 0.85, 0.03), tuyetToi=mat('tuyetToi', '#e4f0ff', 0.85, 0.04), go=mat('go', '#9a5a2c', 0.8, 0.2), goSang=mat('goSang', '#e8a352', 0.7, 0.15),
         goToi=mat('goToi', '#5a3e26', 0.8, 0.15), da=mat('da', '#9aa0a8', 0.9, 0.2), sat=mat('sat', '#8c949e', 0.35, 0.05, kim=0.8), satToi=mat('satToi', '#4a5058', 0.4, 0.05, kim=0.6),
         do=mat('do', '#e2261c', 0.45, 0.08), vang=mat('vang', '#ffc21a', 0.5, 0.06), trang=mat('trang', '#fbf8f0', 0.7, 0.03), kinh=mat('kinh', '#ffd98a', 0.4, 0.0, ksang=2.0),
         cua=mat('cua', '#5a3a26', 0.8, 0.1), dong=mat('dong', '#e8a830', 0.22, 0.05, kim=0.9), day=mat('day', '#d9c08a', 0.9, 0.15, co=40), bang=bang_mat(), nuoc=nuoc_mat(),
         nut=mat('nut', '#0b4f8a', 0.3, 0.0), nutSang=mat('nutSang', '#f4fdff', 0.4, 0.0), giot=mat('giot', '#bfeaff', 0.05, 0.0))
THONG = [mat('thong%d' % i, c, 0.85, 0.15) for i, c in enumerate(['#1c8a4a', '#26a055', '#16703c'])]
MAI = [mat('mai%d' % i, c, 0.8, 0.12) for i, c in enumerate(['#e0352a', '#2f6fd0', '#2ea05a', '#c43a8a'])]
TUONG = [mat('tuong%d' % i, c, 0.85, 0.1) for i, c in enumerate(['#fff1cf', '#ffc94a', '#bfe3ff', '#ffab8a'])]

# ---------- đất: bờ tuyết (y < 0), mặt băng, đảo ----------
hop(400, 200, 1, (0, -100.5, -0.5), M['tuyet'])
BANG = luoi('bang', [(-150, 0, 0), (150, 0, 0), (150, 120, 0), (-150, 120, 0)], [(0, 1, 2, 3)], M['bang'])
for i in range(30):   # vệt tuyết phủ mỏng trên băng
    x, y = R.uniform(-40, 40), R.uniform(3, 60)
    if abs(x) < 6 and y < BO_DAO: continue
    bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=20, radius=1); bm_luoi('vet', bm, M['tuyetToi'], (x, y, 0.004 + i * 0.0002), (0, 0, R.uniform(0, 3)), (R.uniform(2, 6), R.uniform(0.6, 1.8), 1), muot=False)
for x in range(-70, 71, 2):   # ụ tuyết dọc mép hồ
    bm_luoi('u', cuc(1, 2, 0.12, x), M['tuyet'] if x % 4 else M['tuyetToi'], (x + R.uniform(-0.5, 0.5), -0.9 - R.uniform(0, 0.6), 0), sca=(1.6 + R.random(), 1.0 + R.random() * 0.6, 0.35 + R.random() * 0.35))
DAO = bm_luoi('dao', cuc(1, 3, 0.05, 7), M['tuyet'], (0, DAO_Y, -0.6), sca=(13, 8.0, 1.6))

# ---------- cây thông phủ tuyết: dựng sẵn vài mẫu, các cây sau dùng chung lưới ----------
def mau_thong(i):
    bm = bmesh.new(); m_t = THONG[i % 3]
    tg = non(0.12, 0.09, 0.9, 6); bmesh.ops.translate(tg, verts=tg.verts, vec=(0, 0, 0.45))
    me_than = bpy.data.meshes.new('than'); tg.to_mesh(me_than); tg.free()
    parts = [(me_than, M['goToi'])]
    for k in range(4):
        r = 0.36 - k * 0.075; z = 0.28 + k * 0.17
        a = non(r, 0.0, 0.3, 9); bmesh.ops.translate(a, verts=a.verts, vec=(0, 0, z + 0.13)); me = bpy.data.meshes.new('t'); a.to_mesh(me); a.free(); parts.append((me, m_t))
        b = non(r * 0.72, 0.0, 0.15, 9); bmesh.ops.translate(b, verts=b.verts, vec=(0, 0, z + 0.22)); me = bpy.data.meshes.new('t'); b.to_mesh(me); b.free(); parts.append((me, M['tuyet']))
    # gộp thành một lưới nhiều vật liệu
    out = bmesh.new(); mats = []
    for me, mm in parts:
        if mm not in mats: mats.append(mm)
        idx = mats.index(mm); tmp = bmesh.new(); tmp.from_mesh(me)
        for f in tmp.faces: f.material_index = idx
        me2 = bpy.data.meshes.new('x'); tmp.to_mesh(me2); tmp.free(); out.from_mesh(me2)
    me = bpy.data.meshes.new('thong%d' % i); out.to_mesh(me); out.free()
    for mm in mats: me.materials.append(mm)
    return me
THONG_ME = [mau_thong(i) for i in range(3)]
def thong(x, y, h, z=0.0):
    o = bpy.data.objects.new('thong', THONG_ME[R.randrange(3)]); o.location = (x, y, z); o.scale = (h, h, h); o.rotation_euler = (0, 0, R.uniform(0, 6)); sc.collection.objects.link(o)
for i in range(55): thong(R.uniform(-70, 70), -R.uniform(22, 50), R.uniform(5, 9))
for x, ty, h in [(-16, 5, 5.5), (-21, 9, 6.5), (15, 6, 5), (22, 4, 6), (-30, 4, 6.5), (30, 9, 7), (-8.5, 15, 6), (9, 16, 6.5), (-26, 14, 7), (26, 16, 7), (-12, 3.6, 3.8), (12.5, 3.4, 4.2)]: thong(x, -ty, h)
for i in range(40): thong(-110 + i * 5.5 + R.uniform(0, 2), 95 + R.uniform(0, 10), R.uniform(6, 10))
for x, ty, h in [(-8, 44, 5), (-5, 47, 6.5), (6, 46, 6), (9, 43, 5), (2, 49, 7), (-10, 41, 4.2), (11, 40, 4)]: thong(x, ty, h, 0.4)
for i, (x, y, r, h) in enumerate([(-120, 220, 90, 45), (10, 260, 130, 70), (140, 220, 90, 50), (-40, 330, 200, 95)]):   # đồi tuyết xa
    bm_luoi('doi', cuc(1, 3, 0.07, 40 + i), M['tuyetToi'] if i % 2 == 0 else M['tuyet'], (x, y, -2), sca=(r, r * 0.5, h))

# ---------- làng: nhà gỗ mái dốc phủ tuyết, cửa sổ sáng, ống khói ----------
def nha(x, y, i, rz=0.0):
    g = bpy.data.objects.new('nha', None); g.location = (x, y, 0); g.rotation_euler = (0, 0, rz); sc.collection.objects.link(g)
    hop(5.4, 4.4, 2.8, (0, 0, 1.4), TUONG[i % 4], cha=g)
    V = [(-3.0, -2.75, 2.8), (3.0, -2.75, 2.8), (3.0, 2.75, 2.8), (-3.0, 2.75, 2.8), (-3.0, 0, 5.1), (3.0, 0, 5.1)]
    luoi('mai', V, [(0, 1, 5, 4), (2, 3, 4, 5), (0, 4, 3), (1, 2, 5)], MAI[i % 4]).parent = g
    V2 = [(-3.1, -2.95, 2.92), (3.1, -2.95, 2.92), (3.1, 2.95, 2.92), (-3.1, 2.95, 2.92), (-3.1, 0, 5.3), (3.1, 0, 5.3)]
    luoi('maituyet', [(a, b * 0.97, c + 0.02) for a, b, c in V2], [(0, 1, 5, 4), (2, 3, 4, 5)], M['tuyet']).parent = g
    hop(0.6, 0.6, 1.4, (1.6, -0.6, 4.4), M['da'], cha=g); hop(0.72, 0.72, 0.2, (1.6, -0.6, 5.15), M['tuyet'], cha=g)
    hop(1.0, 0.08, 1.9, (0, 2.23, 0.95), M['cua'], cha=g)
    for px in (-1.75, 1.75):
        hop(1.0, 0.08, 0.9, (px, 2.23, 1.65), M['kinh'], cha=g); hop(1.16, 0.1, 0.09, (px, 2.27, 1.65), M['trang'], cha=g); hop(0.09, 0.1, 0.9, (px, 2.27, 1.65), M['trang'], cha=g)
        hop(1.2, 0.3, 0.14, (px, 2.32, 1.15), M['tuyet'], cha=g)
for x, ty, i, ry in [(-11, 9, 0, 0.05), (-4.5, 12.5, 1, -0.05), (4.0, 12, 2, 0.04), (10.5, 8.6, 3, -0.08), (-18, 13, 2, 0.2), (17, 12.5, 0, -0.2), (-25, 9, 3, 0.3), (24, 8, 1, -0.3)]:
    nha(x, -ty, i, -ry)
for s in (-1, 1):   # hàng rào gỗ thấp dọc bờ
    for x in [5.2 + 2.2 * k for k in range(12)]: hop(0.12, 0.12, 0.9, (s * x, -1.9, 0.45), M['go'])
    for z in (0.35, 0.72): hop(25, 0.06, 0.08, (s * 17.5, -1.9, z), M['go'])
# băng rôn vạch xuất phát
for x in (-5.2, 5.2): hop(0.14, 0.14, 3.6, (x, -0.4, 1.8), M['go'])
hop(9.6, 0.05, 1.5, (0, -0.4, 3.0), M['do'])
def chu(text, loc, rot, size, m):
    cu = bpy.data.curves.new('chu', 'FONT'); cu.body = text; cu.size = size; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.extrude = 0.01; cu.materials.append(m)
    o = bpy.data.objects.new('chu', cu); o.location = loc; o.rotation_euler = rot; sc.collection.objects.link(o); return o
chu('BELL RACE', (0, -0.36, 3.0), (math.pi / 2, 0, math.pi), 1.0, M['trang']); chu('BELL RACE', (0, -0.44, 3.0), (math.pi / 2, 0, 0), 1.0, M['trang'])

# ---------- tháp chuông trên đảo: bốn cột, hai sàn, mái chóp, đồng hồ, chuông đồng thật ----------
TY = BO_DAO + 1.1   # tâm tháp
for sx in (-1, 1):
    for sy in (-1, 1): hop(0.26, 0.26, 5.6, (sx * 1.0, TY + sy * 1.0, 2.5), M['go'])
hop(2.5, 2.5, 0.2, (0, TY, 2.2), M['goSang']); hop(2.5, 2.5, 0.2, (0, TY, 5.2), M['goSang'])
for sy in (-1, 1): hop(2.3, 0.12, 0.12, (0, TY + sy * 1.0, 1.0), M['go'])
for sx in (-1, 1): hop(0.12, 2.3, 0.12, (sx * 1.0, TY, 1.0), M['go'])
hop(3.0, 3.0, 0.14, (0, TY, 5.38), MAI[0])   # mái chóp: viền đỏ dưới, chóp phủ tuyết
bm = non(2.12, 0.0, 1.7, 4); bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 4, 3, 'Z')); bm_luoi('mai', bm, MAI[0], (0, TY, 6.3), muot=False)
bm = non(1.75, 0.0, 1.4, 4); bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 4, 3, 'Z')); bm_luoi('maituyet', bm, M['tuyet'], (0, TY, 6.5), muot=False)
DH = 2.85   # mặt đồng hồ quay ra hồ, thấp dưới chuông để chuông không bị che
hop(1.9, 0.08, 1.7, (0, TY - 1.0, DH), M['goSang'])
bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=32, radius=0.8); bm_luoi('vanh', bm, M['do'], (0, TY - 1.05, DH), (math.pi / 2, 0, 0), muot=False)
bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=32, radius=0.68); bm_luoi('mat', bm, M['trang'], (0, TY - 1.06, DH), (math.pi / 2, 0, 0), muot=False)
for k in range(12):
    a = k / 12 * 2 * math.pi; hop(0.05 if k % 3 else 0.09, 0.02, 0.13, (math.sin(a) * 0.57, TY - 1.075, DH + math.cos(a) * 0.57), M['goToi'], rot=(0, -a, 0))
hop(0.07, 0.02, 0.56, (0, TY - 1.08, DH + 0.26), M['goToi'])              # kim phút chỉ 12
hop(0.09, 0.02, 0.36, (0, TY - 1.085, DH + 0.16), M['goToi'])             # kim giờ chỉ 12 (đúng trưa)
for x in (-4.5, 4.5):   # cọc cờ vạch đích
    hop(0.12, 0.12, 2.6, (x, BO_DAO, 1.3), M['go']); hop(0.9, 0.03, 0.55, (x + 0.45, BO_DAO, 2.3), M['do'] if x < 0 else M['vang'])

TRUC = [None]
def chuong(goc=0.0):
    """Chuông đồng tiện xoay treo dưới sàn trên; cần gỗ chĩa ra phía hồ, dây thừng buộc ở đầu cần. Trả về toạ độ đầu cần."""
    truc = bpy.data.objects.new('truc', None); truc.location = (0, TY, 4.95); truc.rotation_euler = (goc, 0, 0); sc.collection.objects.link(truc)
    hop(2.2, 0.16, 0.16, (0, 0, 0.05), M['goToi'], cha=truc)                              # xà treo
    prof = [(0.001, 0.0), (0.18, -0.02), (0.3, -0.3), (0.34, -0.62), (0.5, -0.86), (0.52, -0.92), (0.44, -0.9), (0.001, -0.9)]
    bm = bmesh.new(); vs = [bm.verts.new((x, 0, z)) for x, z in prof]; es = [bm.edges.new((vs[i], vs[i + 1])) for i in range(len(vs) - 1)]
    bmesh.ops.spin(bm, geom=vs + es, cent=(0, 0, 0), axis=(0, 0, 1), angle=2 * math.pi, steps=32, use_merge=True)
    bm_luoi('chuong', bm, M['dong'], (0, 0, -0.05), cha=truc)
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=0.1); bm_luoi('qua', bm, M['satToi'], (0, 0, -1.0), cha=truc)
    hop(0.1, 1.5, 0.1, (0, -0.75, 0.05), M['goToi'], cha=truc)                            # cần kéo chĩa ra phía hồ (-y)
    TRUC[0] = truc
    bpy.context.view_layer.update(); return truc.matrix_world @ Vector((0, -1.5, 0.05))

def day_thung(a, b, r=0.035):   # dây thừng giữa hai điểm, hơi võng
    a, b = Vector(a), Vector(b); n = 10; V = []; F = []
    for i in range(n + 1):
        t = i / n; p = a.lerp(b, t) + Vector((0.05 * math.sin(t * math.pi), 0, 0)); V.append(p)
    pts = V; bm = bmesh.new(); vv = [bm.verts.new(p) for p in pts]; [bm.edges.new((vv[i], vv[i + 1])) for i in range(n)]
    me = bpy.data.meshes.new('day'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('day', me); sc.collection.objects.link(o)
    mo = o.modifiers.new('sk', 'SKIN'); [setattr(v, 'radius', (r, r)) for v in me.skin_vertices[0].data]
    o.modifiers.new('sub', 'SUBSURF').levels = 1; me.materials.append(M['day']); return o

# ---------- cái thang 12 feet (3,66 m) và xe trượt sắt ----------
def thang(x, y0, y1, z=0.0, rz=0.0):
    g = bpy.data.objects.new('thang', None); g.location = (x, (y0 + y1) / 2, z); g.rotation_euler = (0, 0, rz); sc.collection.objects.link(g); L_ = abs(y1 - y0)
    for s in (-1, 1): hop(0.09, L_, 0.09, (s * 0.26, 0, 0.045), M['goSang'], cha=g)
    n = int(L_ / 0.33)
    for k in range(n + 1): hop(0.52, 0.06, 0.05, (0, -L_ / 2 + 0.05 + k * (L_ - 0.1) / n, 0.1), M['goSang'], cha=g)
    return g

def xe(loc, rot=(0, 0, 0)):   # thùng đỏ, càng sắt uốn, đồ nghề chất cao, xà beng đục băng
    g = bpy.data.objects.new('xe', None); g.location = loc; g.rotation_euler = rot; sc.collection.objects.link(g)
    hop(1.15, 2.0, 0.36, (0, 0, 0.42), M['do'], cha=g)
    for s in (-1, 1):
        hop(0.07, 2.4, 0.07, (s * 0.5, -0.05, 0.06), M['sat'], cha=g)
        pts = [Vector((s * 0.5, 1.15 + 0.22 * math.sin(a), 0.28 - 0.22 * math.cos(a))) for a in [i / 8 * math.pi for i in range(9)]]
        bm2 = bmesh.new(); vv = [bm2.verts.new(p) for p in pts]; [bm2.edges.new((vv[i], vv[i + 1])) for i in range(len(vv) - 1)]
        me = bpy.data.meshes.new('cong'); bm2.to_mesh(me); bm2.free(); o = bpy.data.objects.new('cong', me); sc.collection.objects.link(o); o.parent = g
        o.modifiers.new('sk', 'SKIN'); [setattr(v, 'radius', (0.035, 0.035)) for v in me.skin_vertices[0].data]; me.materials.append(M['sat'])
        for yy in (-0.6, 0.6): hop(0.05, 0.05, 0.3, (s * 0.5, yy, 0.2), M['satToi'], cha=g)
    hop(0.6, 0.6, 0.45, (-0.2, -0.45, 0.83), M['goSang'], cha=g); hop(0.5, 0.5, 0.36, (0.25, 0.3, 0.79), M['go'], cha=g)
    bm_luoi('bao', cuc(1, 2, 0.1, 2), mat('bao', '#a89468', 0.9, 0.2), (0.15, -0.3, 1.15), sca=(0.42, 0.5, 0.34), cha=g)
    bm_luoi('bao2', cuc(1, 2, 0.1, 5), mat('bao2', '#6a8f5a', 0.9, 0.2), (-0.25, 0.35, 1.1), sca=(0.36, 0.42, 0.3), cha=g)
    bm = non(0.06, 0.06, 1.4, 6); bm_luoi('xabeng', bm, M['satToi'], (0.4, 0.0, 1.05), (math.pi / 2, 0, 0), cha=g)
    bm = non(0.14, 0.0, 0.4, 5); bm_luoi('mui', bm, M['sat'], (0.4, 0.85, 1.05), (-math.pi / 2, 0, 0), cha=g)
    return g

def giay_dinh(loc, rz=0.0, nghieng=0.0):   # chiếc giày đinh bị tuột: đế đen, cổ giày, bốn chiếc đinh sắt bên dưới
    g = bpy.data.objects.new('giay', None); g.location = loc; g.rotation_euler = (nghieng, 0, rz); sc.collection.objects.link(g)
    da = mat('giay', '#22242c', 0.7, 0.05)
    hop(0.2, 0.4, 0.07, (0, 0, 0.08), M['satToi'], cha=g)                        # đế
    bm_luoi('mui', cuc(1, 2, 0.04, 9), da, (0, 0.1, 0.17), sca=(0.11, 0.17, 0.09), cha=g)   # mũi giày tròn
    hop(0.18, 0.2, 0.32, (0, -0.1, 0.3), da, cha=g); hop(0.2, 0.22, 0.05, (0, -0.1, 0.46), M['goToi'], cha=g)   # cổ giày + viền
    for k in range(4):
        for s in (-1, 1): bm_luoi('dinh', non(0.035, 0.0, 0.13, 6), M['sat'], (s * 0.06, -0.15 + k * 0.1, -0.02), (math.pi, 0, 0), cha=g)
    return g

# ---------- băng nứt và băng vỡ: dựng bằng hình thật ----------
def vet_nut(cx, cy, r_toi, n_nhanh=9, seed=3, rong=0.035, z=0.006, vong=(1.0, 1.9), trong=0.0):
    """Nứt toả tia + nứt vòng quanh điểm (cx, cy): dải tối mảnh có viền trắng (băng vỡ trắng hai bên mép)."""
    rr = random.Random(seed); duong = []
    def nhanh(x, y, a, L, d):
        if d > 3 or L < 0.25: return
        pts = [(x, y)]
        for k in range(5): a += rr.uniform(-0.35, 0.35); x += math.cos(a) * L / 5; y += math.sin(a) * L / 5; pts.append((x, y))
        duong.append((pts, max(0.4, 1 - d * 0.25)))
        if rr.random() < 0.75: nhanh(x, y, a + rr.uniform(-0.8, 0.8), L * 0.6, d + 1)
        if rr.random() < 0.5: nhanh(*pts[2], a + rr.choice((-1, 1)) * rr.uniform(0.6, 1.2), L * 0.45, d + 2)
    for i in range(n_nhanh): nhanh(cx, cy, i / n_nhanh * 2 * math.pi + rr.uniform(-0.2, 0.2), r_toi * rr.uniform(0.75, 1.0), 0)
    for rv in vong:   # nứt vòng: đa giác lởm chởm
        n = 22; pts = []
        for i in range(n + 1): a = i / n * 2 * math.pi; R_ = rv * rr.uniform(0.9, 1.1); pts.append((cx + math.cos(a) * R_, cy + math.sin(a) * R_))
        duong.append((pts, 0.7))
    ds = []
    for pts, k in duong:
        if trong: pts = [p for p in pts if math.hypot(p[0] - cx, p[1] - cy) > trong]
        if len(pts) < 2: continue
        for lop, (w, m, dz) in enumerate(((rong * k * 3.2, M['nutSang'], 0), (rong * k, M['nut'], 0.001))):
            V = []; F = []
            for i, (x, y) in enumerate(pts):
                if i < len(pts) - 1: dx, dy = pts[i + 1][0] - x, pts[i + 1][1] - y
                L_ = math.hypot(dx, dy) or 1; nx, ny = -dy / L_ * w / 2, dx / L_ * w / 2; V += [(x + nx, y + ny, z + dz), (x - nx, y - ny, z + dz)]
                if i: F.append((2 * i - 2, 2 * i - 1, 2 * i + 1, 2 * i))
            ds.append(luoi('nut', V, F, m))
    return ds

def manh_mat():   # mảnh băng: xanh trong, ánh sáng xuyên qua cạnh
    m = bpy.data.materials.new('manh'); m.use_nodes = True; bs = m.node_tree.nodes['Principled BSDF']
    bs.inputs['Base Color'].default_value = srgb('#8fdcff'); bs.inputs['Roughness'].default_value = 0.08; bs.inputs['Transmission Weight'].default_value = 0.55
    bs.inputs['IOR'].default_value = 1.31; bs.inputs['Coat Weight'].default_value = 0.6; bs.inputs['Emission Color'].default_value = srgb('#7fd8ff'); bs.inputs['Emission Strength'].default_value = 0.12; return m
MANH = manh_mat()

def manh_vo(cx, cy, r0, r1, n, nang, chim, seed, z0=0.0):
    """Các tấm băng vỡ hình quạt giữa r0 và r1, mỗi tấm nghiêng `nang` độ quanh mép ngoài và chìm `chim` mét."""
    rr = random.Random(seed); out = []
    goc = sorted(rr.uniform(0, 2 * math.pi) for _ in range(n))
    for i in range(n):
        a0 = goc[i] + 0.04; a1 = (goc[(i + 1) % n] + (2 * math.pi if i == n - 1 else 0)) - 0.04
        if a1 - a0 > 1.4: a1 = a0 + 1.4
        ri, ro = r0 * rr.uniform(0.7, 1.0), r1 * rr.uniform(0.9, 1.08); k = 5
        top = [(math.cos(a0 + (a1 - a0) * j / k) * ro, math.sin(a0 + (a1 - a0) * j / k) * ro) for j in range(k + 1)]
        bot = [(math.cos(a1 - (a1 - a0) * j / 2) * ri, math.sin(a1 - (a1 - a0) * j / 2) * ri) for j in range(3)]
        poly = [(x + rr.uniform(-0.05, 0.05), y + rr.uniform(-0.05, 0.05)) for x, y in top + bot]
        am = (a0 + a1) / 2; px, py = math.cos(am) * ro, math.sin(am) * ro
        bm = bmesh.new(); vv = [bm.verts.new((x - px, y - py, 0)) for x, y in poly]; f = bm.faces.new(vv)
        r_ = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, verts=[e for e in r_['geom'] if isinstance(e, bmesh.types.BMVert)], vec=(0, 0, -0.12))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        ang = math.radians(nang * rr.uniform(0.6, 1.2)); o = bm_luoi('manh', bm, MANH, (cx + px, cy + py, z0 - chim * rr.uniform(0.5, 1.2)), muot=False)
        bv = o.modifiers.new('vat', 'BEVEL'); bv.width = 0.025; bv.segments = 2
        o.rotation_mode = 'AXIS_ANGLE'; o.rotation_axis_angle = (ang, -math.sin(am), math.cos(am), 0); out.append(o)
    return out

def ho_nuoc(cx, cy, r, z=-0.06, seed=13):   # nước tối trong lỗ + vành băng lởm chởm (mặt cắt trắng)
    rr = random.Random(seed); n = 26; pts = [(cx + math.cos(i / n * 2 * math.pi) * r * rr.uniform(0.8, 1.15) * 1.15, cy + math.sin(i / n * 2 * math.pi) * r * rr.uniform(0.8, 1.15)) for i in range(n)]
    luoi('nuoc', [(x, y, z) for x, y in pts], [tuple(range(n))], M['nuoc'])
    V = [(x, y, 0.0) for x, y in pts] + [(x, y, -0.16) for x, y in pts]; F = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    luoi('mepcat', V, F, mat('mepcat', '#f2fbff', 0.5, 0.05))
    return pts

def cat_bang(pts):   # khoét lỗ trong mặt băng bằng Boolean theo đa giác của hố
    n = len(pts); V = [(x, y, 0.5) for x, y in pts] + [(x, y, -0.5) for x, y in pts]
    F = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)]
    cut = luoi('cut', V, F, M['nuoc']); cut.hide_render = True; cut.display_type = 'WIRE'
    me = BANG.data; bm = bmesh.new(); bm.from_mesh(me); r_ = bmesh.ops.extrude_face_region(bm, geom=bm.faces[:]); bmesh.ops.translate(bm, verts=[e for e in r_['geom'] if isinstance(e, bmesh.types.BMVert)], vec=(0, 0, -0.1)); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    mo = BANG.modifiers.new('lo', 'BOOLEAN'); mo.object = cut; mo.operation = 'DIFFERENCE'; mo.solver = 'EXACT'

GIOT = []   # các giọt vừa tạo (để phim12.py làm hoạt ảnh)
def giot_nuoc(cx, cy, n, r, cao, seed):   # vương miện nước bắn: giọt cầu nhỏ toả ra và lên
    rr = random.Random(seed); GIOT.clear()
    for i in range(n):
        a = rr.uniform(0, 2 * math.pi); d = r * rr.uniform(0.4, 1.3); h = cao * rr.uniform(0.2, 1.0) * (1.2 - d / (r * 1.3))
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=rr.uniform(0.025, 0.06)); GIOT.append(bm_luoi('giot', bm, M['giot'], (cx + math.cos(a) * d, cy + math.sin(a) * d, max(0.05, h)), sca=(1, 1, rr.uniform(1, 2.2))))
    # màn nước hình vương miện quanh chỗ rơi
    n = 28; V = []; F = []
    for i in range(n):
        a = i / n * 2 * math.pi; hh = cao * 0.32 * (0.6 + 0.4 * math.sin(i * 2.7)); V += [(cx + math.cos(a) * r * 0.55, cy + math.sin(a) * r * 0.55, 0.0), (cx + math.cos(a) * r * 0.8, cy + math.sin(a) * r * 0.8, hh)]
    for i in range(n): j = (i + 1) % n; F.append((2 * i, 2 * j, 2 * j + 1, 2 * i + 1))
    m = bpy.data.materials.new('man'); m.use_nodes = True; bs = m.node_tree.nodes['Principled BSDF']; bs.inputs['Base Color'].default_value = srgb('#e6f6fd'); bs.inputs['Alpha'].default_value = 0.3; bs.inputs['Roughness'].default_value = 0.1
    return luoi('vuongmien', V, F, m)

def vong_song(cx, cy, rs, z=-0.05):   # gợn sóng tròn trắng trên mặt nước
    ds = []
    for r in rs:
        bm = bmesh.new(); bmesh.ops.create_circle(bm, segments=40, radius=r); o = bm_luoi('song', bm, M['nutSang'], (cx, cy, z + 0.004), sca=(1.15, 1, 1), muot=False); o.modifiers.new('sk', 'WIREFRAME').thickness = 0.03; ds.append(o)
    return ds

# ---------- nhân vật: ảnh cắt ----------
THE = os.path.join(GOC, 'work', 'the12')
def the_mat(ten):
    im = bpy.data.images.load(os.path.join(THE, ten + '.png'), check_existing=True)
    m = bpy.data.materials.new(ten); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; bs = N['Principled BSDF']; tx = N.new('ShaderNodeTexImage'); tx.image = im
    L.new(tx.outputs['Color'], bs.inputs['Base Color']); L.new(tx.outputs['Alpha'], bs.inputs['Alpha']); L.new(tx.outputs['Color'], bs.inputs['Emission Color'])
    bs.inputs['Emission Strength'].default_value = 0.45; bs.inputs['Roughness'].default_value = 0.9; return m
def tam(ten, V):
    me = bpy.data.meshes.new(ten); me.from_pydata(V, [], [(0, 1, 2, 3)]); uv = me.uv_layers.new(); [setattr(uv.data[i], 'uv', t) for i, t in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)])]
    me.materials.append(the_mat(ten)); o = bpy.data.objects.new(ten, me); sc.collection.objects.link(o); return o
def nguoi(ten, x, y, z=0.0, cao=2.25):   # đứng: tấm quay về máy quay
    w = cao * 0.6; o = tam(ten, [(-w / 2, 0, -0.03 * cao), (w / 2, 0, -0.03 * cao), (w / 2, 0, 0.97 * cao), (-w / 2, 0, 0.97 * cao)]); o.location = (x, y, z)
    c = o.constraints.new('LOCKED_TRACK'); c.target = sc.camera; c.track_axis = 'TRACK_NEGATIVE_Y'; c.lock_axis = 'LOCK_Z'; return o
def nam_sap(ten, x, y_chan, y_dau, z_lung=0.12, cao=2.1, lat=1):
    """Nằm sấp dọc thang: trục 'lên' của tấm là hướng chân -> đầu, mặt tấm quay về máy quay quanh trục đó,
    mép thân tựa lên bậc thang (z_lung). lat = ±1 chọn tay nào ở phía trên."""
    cam = sc.camera.location; up = Vector((0, 1 if y_dau > y_chan else -1, 0)); P = Vector((x, (y_chan + y_dau) / 2, z_lung))
    n = cam - P; n -= up * n.dot(up); n.normalize(); ph = up.cross(n) * lat
    if ph.z < 0: ph = -ph   # 'phải' của tấm luôn hướng lên trời: tay ở mép đó vươn lên
    w = cao * 0.6; L_ = abs(y_dau - y_chan); dau = up * (L_ * 0.97); chan = up * (-L_ * 0.03)
    goc = Vector((x, y_chan, z_lung)) + ph * (w * 0.17)   # bụng (u ≈ 0.33 trong ảnh) tựa đúng lên bậc thang
    V = [goc + chan - ph * w / 2, goc + chan + ph * w / 2, goc + dau + ph * w / 2, goc + dau - ph * w / 2]
    o = tam(ten, [tuple(v) for v in V])
    tay = V[0] + (V[1] - V[0]) * 0.965 + (V[3] - V[0]) * 0.58   # bàn tay vươn lên (đo từ ảnh laddr_keo)
    return o, tay

# ---------- trời, máy quay, viền mực, render ----------
BG_CAM = [None]
def troi(cao_mt, huong, manh=1.0, lanh=0.0):
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; N = w.node_tree.nodes; L = w.node_tree.links
    sk = N.new('ShaderNodeTexSky'); sk.sky_type = 'NISHITA' if bpy.app.version < (5, 0, 0) else 'MULTIPLE_SCATTERING'; sk.sun_elevation = math.radians(cao_mt); sk.sun_rotation = math.radians(huong); sk.sun_disc = False; sk.air_density = 1.2; setattr(sk, 'dust_density' if hasattr(sk, 'dust_density') else 'aerosol_density', 1.2)
    tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sp.inputs[0])
    rp = N.new('ShaderNodeValToRGB'); e = rp.color_ramp.elements; e[0].position = 0.0; e[0].color = srgb('#bdeaff'); e[1].position = 0.35; e[1].color = srgb('#1f63d8')
    e2 = e.new(0.1); e2.color = srgb('#6fbcff'); L.new(sp.outputs['Z'], rp.inputs[0])
    lp = N.new('ShaderNodeLightPath'); mx = N.new('ShaderNodeMixRGB'); L.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); L.new(sk.outputs[0], mx.inputs[1]); L.new(rp.outputs[0], mx.inputs[2])
    L.new(mx.outputs[0], N['Background'].inputs[0]); N['Background'].inputs[1].default_value = 0.8 * manh
    BG_CAM[0] = (lp, mx)
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 5.5 * manh; sun.angle = math.radians(2.5); sun.color = (1.0 - 0.1 * lanh, 0.9 - 0.02 * lanh, 0.74 + 0.2 * lanh)
    so = bpy.data.objects.new('sun', sun); so.rotation_euler = Euler((math.radians(90 - cao_mt), 0, math.radians(huong + 90))); sc.collection.objects.link(so)

def may(pos, nhin, fov=40, f_stop=4.0, roll=0.0):
    cam = bpy.data.cameras.new('cam'); cam.sensor_fit = 'VERTICAL'; cam.angle_y = math.radians(fov); cam.clip_end = 600; cam.clip_start = 0.05
    co = bpy.data.objects.new('cam', cam); co.location = pos; sc.collection.objects.link(co); sc.camera = co
    d = Vector(nhin) - Vector(pos); q = d.to_track_quat('-Z', 'Y'); co.rotation_euler = (q @ __import__('mathutils').Quaternion((0, 0, 1), math.radians(roll))).to_euler()
    cam.dof.use_dof = True; cam.dof.focus_distance = d.length; cam.dof.aperture_fstop = f_stop; return co

def render(path):
    r = sc.render; r.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = MAU; sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 4; sc.cycles.diffuse_bounces = 1; sc.cycles.glossy_bounces = 2; sc.cycles.transparent_max_bounces = 12
    r.resolution_x = RONG; r.resolution_y = RONG * 16 // 9
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'; sc.view_settings.exposure = 0.55
    vl = sc.view_layers[0]; vl.use_pass_z = True; vl.use_pass_normal = True; vl.pass_alpha_threshold = 0.5
    sc.use_nodes = True; nt = sc.node_tree; N = nt.nodes; L = nt.links; N.clear()
    rl = N.new('CompositorNodeRLayers'); comp = N.new('CompositorNodeComposite')
    lg = N.new('CompositorNodeMath'); lg.operation = 'LOGARITHM'; lg.inputs[1].default_value = 2.718; L.new(rl.outputs['Depth'], lg.inputs[0])
    sd = N.new('CompositorNodeFilter'); sd.filter_type = 'SOBEL'; L.new(lg.outputs[0], sd.inputs['Image'])
    bd = N.new('CompositorNodeRGBToBW'); L.new(sd.outputs[0], bd.inputs[0])
    td = N.new('CompositorNodeMapRange'); td.inputs[1].default_value = 0.10; td.inputs[2].default_value = 0.30; td.inputs[3].default_value = 0; td.inputs[4].default_value = 1; td.use_clamp = True; L.new(bd.outputs[0], td.inputs[0])
    sn = N.new('CompositorNodeFilter'); sn.filter_type = 'SOBEL'; L.new(rl.outputs['Normal'], sn.inputs['Image'])
    bn = N.new('CompositorNodeRGBToBW'); L.new(sn.outputs[0], bn.inputs[0])
    tn = N.new('CompositorNodeMapRange'); tn.inputs[1].default_value = 0.9; tn.inputs[2].default_value = 1.8; tn.inputs[3].default_value = 0; tn.inputs[4].default_value = 0.85; tn.use_clamp = True; L.new(bn.outputs[0], tn.inputs[0])
    mx = N.new('CompositorNodeMath'); mx.operation = 'MAXIMUM'; L.new(td.outputs[0], mx.inputs[0]); L.new(tn.outputs[0], mx.inputs[1])
    mix = N.new('CompositorNodeMixRGB'); mix.inputs[2].default_value = (0.02, 0.03, 0.08, 1); L.new(mx.outputs[0], mix.inputs[0])
    hs = N.new('CompositorNodeHueSat'); hs.inputs['Saturation'].default_value = 1.3; L.new(rl.outputs['Image'], hs.inputs['Image']); L.new(hs.outputs[0], mix.inputs[1]); L.new(mix.outputs[0], comp.inputs[0])
    r.filepath = path; r.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True); print('XONG', path)

# ---------- các cảnh (biến thể v = 0, 1, 2 đổi góc máy / thời điểm) ----------
LT = -2.5; LD = 2.5   # làn our guy / đối thủ
def canh(id, v):
    if id == 'ring':      # trưa: nằm trên thang sát chân tháp, một tay kéo dây, chuông lắc mạnh
        troi(55, 160, 1.0)
        goc = [0.55, -0.35, 0.5][v]; tip = chuong(goc)
        y_dau = TY - 1.35
        thang(0, y_dau - 3.3, y_dau + 0.2)
        cam = [((5.8, y_dau - 3.4, 1.4), (0.0, y_dau - 0.5, 2.6), 56), ((3.4, y_dau - 3.4, 0.6), (-0.2, y_dau - 0.6, 0.9), 50), ((4.2, y_dau - 3.2, 3.8), (0.0, TY - 0.6, 4.4), 46)][v]
        may(*cam)
        g, tay = nam_sap('laddr_keo', 0, y_dau - 2.3, y_dau, z_lung=0.11, cao=2.1)
        day_thung(tip, tay)
        # vệt chuyển động: hai cung mảnh hai bên chuông (phía máy quay) theo hướng lắc
        for xx in (1.35,):
            for rr in (1.15, 1.4):
                bm = bmesh.new(); vv = [bm.verts.new((0, math.sin(a) * rr, -math.cos(a) * rr)) for a in [math.radians(-55 + i * 11) for i in range(11)]]; [bm.edges.new((vv[i], vv[i + 1])) for i in range(10)]
                me = bpy.data.meshes.new('cung'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('cung', me); o.location = (xx, TY, 5.0); sc.collection.objects.link(o)
                o.modifiers.new('sk', 'SKIN'); [setattr(vx, 'radius', (0.022, 0.022)) for vx in me.skin_vertices[0].data]; me.materials.append(M['goToi'])
    elif id == 'crack':   # đối thủ dẫm đinh: băng nứt toả tia + vòng quanh chân, nước rỉ lên
        troi(30, 150, 0.9, 0.6)
        cx, cy = LD, 18.0
        vet_nut(cx, cy, [2.6, 3.2, 2.0][v], 11, seed=5 + v, vong=(0.9, 1.8) if v != 2 else (0.7,))
        bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=24, radius=0.55); bm_luoi('rinuoc', bm, mat('rinuoc', '#4f86a6', 0.05, 0.0), (cx, cy, 0.003), sca=(1.3, 1, 1), muot=False)
        xe((cx - 0.4, cy + 2.4, 0), (0, 0, 0.12))   # xe trượt đứng sau lưng
        cam = [((cx - 1.6, cy - 3.0, 1.0), (cx + 0.1, cy + 0.3, 0.45), 44), ((cx + 1.6, cy - 3.4, 0.7), (cx, cy + 0.2, 1.05), 56), ((cx - 4.5, cy - 5.0, 3.2), (cx, cy, 0.4), 40)][v]
        may(*cam)
        nguoi(['icer_soc', 'icer_soc', 'icer_dung'][v], cx, cy + 0.05, z=0.0)
    elif id == 'fall':    # khoảnh khắc vỡ: mảnh băng dựng lên, nước tối, nước bắn, đối thủ rơi, xe trượt chúi
        troi(30, 150, 0.9, 0.6)
        cx, cy = LD, 18.0
        pts = ho_nuoc(cx, cy, 1.5); cat_bang(pts)
        manh_vo(cx, cy, 0.9, 1.6, 9, [24, 30, 20][v], 0.06, seed=21 + v)
        vet_nut(cx, cy, 3.4, 10, seed=8, vong=(2.3,), trong=1.75)
        giot_nuoc(cx, cy, 55, 1.6, [1.1, 1.3, 0.9][v], seed=4 + v)
        x_ = xe((cx + 0.2, cy - 2.2, -0.15), (math.radians(-18), 0, 0.15))
        cam = [((cx - 3.0, cy - 4.4, 2.3), (cx, cy + 0.2, 0.5), 46), ((cx + 3.2, cy - 3.2, 1.5), (cx, cy + 0.2, 0.6), 48), ((cx - 1.0, cy - 6.6, 3.0), (cx, cy + 0.2, 0.4), 38)][v]
        may(*cam)
        nguoi('icer_roi', cx, cy + 0.2, z=-0.55)
    elif id == 'after':   # sau cùng: hố lởm chởm, xe nổi, đối thủ ngập tới ngực tay dang, giày đinh tuột nằm mép hố; xa là chuông
        troi(58, 160, 1.0)
        cx, cy = LD, 27.0
        pts = ho_nuoc(cx, cy, 1.9, seed=17); cat_bang(pts)
        manh_vo(cx, cy, 1.0, 1.6, 6, 6, 0.08, seed=31, z0=-0.04)
        vong_song(cx, cy, (2.2, 1.7))
        vet_nut(cx, cy, 3.6, 9, seed=12, vong=(2.6,), trong=2.0)
        xe((cx + 1.0, cy - 0.3, -0.3) if v < 2 else (cx + 0.2, cy + 1.0, -0.3), (math.radians(8), math.radians(-12), 0.8))
        giay_dinh([(cx - 2.0, cy - 1.6, 0.0), (cx - 0.9, cy - 1.95, 0.0), (cx - 2.2, cy - 1.2, 0.0)][v], [0.9, 0.5, 1.1][v], math.radians(-75))   # giày tuột nằm nghiêng mép hố, đế đinh quay ra máy quay
        tip = chuong(0.5); y_dau = TY - 1.35; thang(0, y_dau - 3.3, y_dau + 0.2)
        cam = [((cx - 3.6, cy - 4.4, 1.25), (cx - 0.5, cy + 2.5, 1.1), 50), ((cx - 1.2, cy - 3.4, 0.6), (cx - 0.2, cy, 0.6), 44), ((cx + 4.0, cy - 6.0, 3.6), (cx - 1.2, cy + 4.0, 0.6), 46)][v]
        may(*cam)
        g, tay = nam_sap('laddr_keo', 0, y_dau - 2.3, y_dau, z_lung=0.11, cao=2.1); day_thung(tip, tay)
        nguoi('icer_ngap', cx - 0.3, cy + 0.2, z=-1.05)

if not globals().get('THU_VIEN'):
  os.makedirs(OUT, exist_ok=True)
  canh(CANH, BIEN[0]); render(os.path.abspath(os.path.join(OUT, '%s_%d.png' % (CANH, BIEN[0]))))   # mỗi lần chạy một cảnh + một biến thể
