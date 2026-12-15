# Phim 14 — người que 2D (thẻ PNG trong suốt) đặt trong cảnh 3D, kiểu Ricks Clips.
# Dùng lại tiệm gà của thu14.py (LOOK=2: đổ bóng phẳng kiểu cel + viền mực), dựng thêm phố tuyết và phòng khách.
# Thẻ vẽ bằng web/stick14.html?the=<tên> (node chup14.mjs the:<tên>) → stills/s14/the/<tên>.png
# Chạy: CANH=s07 OUT=stills/s14/b3d_07.png blender -b --gpu-backend vulkan -P blender/phim14_3d.py
import bpy, os, math
from mathutils import Vector

D = os.path.dirname(os.path.abspath(__file__))
for k, v in (('LOOK', '2'), ('KHONG_NGUOI', '1'), ('KHONG_RENDER', '1')): os.environ[k] = v
os.environ.setdefault('NHANH', '1')
CANH = os.environ.get('CANH', 's07')
OUT_3D = os.path.abspath(os.environ.get('OUT', os.path.join(D, '..', 'stills', 's14', 'b3d_%s.png' % CANH)))
THE_DIR = os.path.join(D, '..', 'stills', 's14', 'the')
exec(open(os.path.join(D, 'thu14.py')).read())          # dựng tiệm gà + chất liệu M(), hop(), cau(), que(), chu(), xo()
sc.render.filepath = OUT_3D

# ---------- thẻ nhân vật ----------
MPX = 1.7 / (9.3 * 170)              # mét trên mỗi điểm ảnh của thẻ (người lớn u=170 cao ~1.7 m)
TW, TH, DAY = 1080 * MPX, 1920 * MPX, 40 * MPX

def _mat_the(anh):
    m = bpy.data.materials.new('the'); N, L = _nodes(m)
    tx = N.new('ShaderNodeTexImage'); tx.image = anh; tx.interpolation = 'Cubic'
    em = N.new('ShaderNodeEmission'); L.new(tx.outputs['Color'], em.inputs['Color'])
    tr = N.new('ShaderNodeBsdfTransparent'); mx = N.new('ShaderNodeMixShader')
    L.new(tx.outputs['Alpha'], mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2])
    o = N.new('ShaderNodeOutputMaterial'); L.new(mx.outputs[0], o.inputs['Surface'])
    for ten, gt in (('surface_render_method', 'DITHERED'), ('blend_method', 'HASHED'), ('use_transparent_shadow', True), ('shadow_method', 'HASHED')):
        try: setattr(m, ten, gt)
        except Exception: pass
    return m

def _mat_bong():
    m = bpy.data.materials.new('bong_chan'); N, L = _nodes(m)
    tc = N.new('ShaderNodeTexCoord'); gr = N.new('ShaderNodeTexGradient'); gr.gradient_type = 'SPHERICAL'
    mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (2.0, 2.0, 2.0)
    L.new(tc.outputs['Object'], mp.inputs['Vector']); L.new(mp.outputs[0], gr.inputs['Vector'])
    ra = N.new('ShaderNodeMath'); ra.operation = 'MULTIPLY'; ra.inputs[1].default_value = 0.55; L.new(gr.outputs['Fac'], ra.inputs[0])
    em = N.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (0.08, 0.05, 0.12, 1)
    tr = N.new('ShaderNodeBsdfTransparent'); mx = N.new('ShaderNodeMixShader')
    L.new(ra.outputs[0], mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2])
    o = N.new('ShaderNodeOutputMaterial'); L.new(mx.outputs[0], o.inputs['Surface'])
    for ten, gt in (('surface_render_method', 'BLENDED'), ('blend_method', 'BLEND')):
        try: setattr(m, ten, gt)
        except Exception: pass
    return m
BONG = None

def the(ten, x, y, z0=0.0, k=1.0, bong=True):
    """Thẻ người que đứng thẳng tại (x, y), quay mặt về máy quay; bóng tiếp đất mềm dưới chân."""
    global BONG
    anh = bpy.data.images.load(os.path.join(THE_DIR, ten + '.png')); anh.alpha_mode = 'STRAIGHT'
    bpy.ops.mesh.primitive_plane_add(size=1, location=(x, y, z0 + TH * k / 2 - DAY * k))
    o = bpy.context.object; o.name = 'the_' + ten; o.scale = (TW * k, TH * k, 1)
    d = sc.camera.location - Vector((x, y, 0))
    o.rotation_euler = (math.pi / 2, 0, math.atan2(d.x, -d.y))
    o.data.materials.append(_mat_the(anh))
    if bong:
        if BONG is None: BONG = _mat_bong()
        bpy.ops.mesh.primitive_plane_add(size=1, location=(x, y, z0 + 0.016))
        b = bpy.context.object; b.scale = (0.75 * k, 0.32 * k, 1); b.data.materials.append(BONG)
    return o

def may_quay(vt, nhin, lens, dof=None):
    cam.location = vt; dd = Vector(nhin) - Vector(vt)
    cam.rotation_mode = 'QUATERNION'; cam.rotation_quaternion = dd.to_track_quat('-Z', 'Y'); cam.data.lens = lens
    cam.data.dof.use_dof = dof is not None
    if dof: cam.data.dof.focus_distance = (Vector(dof) - Vector(vt)).length; cam.data.dof.aperture_fstop = 1.4

def xoa_het():
    for o in list(bpy.data.objects):
        if o.name != cam.name: bpy.data.objects.remove(o, do_unlink=True)

def san_go():
    hop((0, -2.4, -0.04), (14, 10, 0.1), M((0.82, 0.52, 0.3), 0.6), vat=0)   # mặt sàn z=0.01, trên tấm tuyết ngoài phố (z=0)
    for i in range(-6, 7): hop((i * 0.5, -2.4, 0.012), (0.015, 10, 0.004), M((0.6, 0.35, 0.18)), vat=0)

def troi_ve(y=30, tren=(0.02, 0.05, 0.3), giua=(0.12, 0.16, 0.55), duoi=(0.5, 0.4, 0.75)):
    """Trời vẽ: dải màu xanh đậm (như phố trong pho.py) trên một tấm phát sáng ở xa."""
    bpy.ops.mesh.primitive_plane_add(size=80, location=(0, y, 10), rotation=(math.pi / 2, 0, 0))
    bt = bpy.context.object; mt = bpy.data.materials.new('troi14'); N, L = _nodes(mt)
    tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sp.inputs[0])
    cr = N.new('ShaderNodeValToRGB'); L.new(sp.outputs[1], cr.inputs[0]); el = cr.color_ramp.elements
    el[0].position = 0.42; el[0].color = (*duoi, 1); el[1].position = 0.72; el[1].color = (*tren, 1)
    e3 = el.new(0.52); e3.color = (*giua, 1)
    em = N.new('ShaderNodeEmission'); em.inputs['Strength'].default_value = 1.0; L.new(cr.outputs[0], em.inputs['Color'])
    o = N.new('ShaderNodeOutputMaterial'); L.new(em.outputs[0], o.inputs['Surface']); bt.data.materials.append(mt)

def den(kieu, vt, nhin=None, mau=(1, 1, 1), nl=100, kt=1.0):
    bpy.ops.object.light_add(type=kieu, location=vt); l = bpy.context.object; l.data.color = mau; l.data.energy = nl
    if kieu == 'AREA': l.data.size = kt
    if kieu == 'POINT': l.data.shadow_soft_size = kt
    if nhin: dd = Vector(nhin) - Vector(vt); l.rotation_mode = 'QUATERNION'; l.rotation_quaternion = dd.to_track_quat('-Z', 'Y')
    return l

def dien_thoai(x, y, z):
    hop((x, y, z + 0.06), (0.26, 0.2, 0.12), M(C['do'], 0.4), vat=0.03)
    hop((x, y, z + 0.16), (0.32, 0.08, 0.06), M(C['do'], 0.4), vat=0.03)
    cau((x, y - 0.1, z + 0.07), (0.05, 0.01, 0.05), M((1, 1, 1)), sub=0)
    chu('RING!', (x, y - 0.05, z + 0.42), 0.13, M((0.85, 0.12, 0.15)), ext=0.02)

# ---------- cảnh ----------
if CANH in ('s02', 's04', 's07', 's10'):
    san_go()
if CANH == 's02':      # vừa: Takeshi lo lắng lau quầy
    may_quay((0.25, -3.4, 1.3), (0.05, 0.4, 1.35), 42)
    the('tk_lau', 0.1, 0.32)
elif CANH == 's04':    # rộng: tiệm trống, cỏ lăn
    may_quay((0.4, -6.6, 1.1), (0.3, 0.2, 1.45), 30)
    the('tk_buon', 1.05, -1.35); the('colan', -0.55, -2.1, bong=True)
elif CANH == 's07':    # giơ đùi gà như cúp, toàn thân
    may_quay((0.5, -3.7, 0.95), (0.6, -0.6, 1.3), 32, dof=(0.7, -1.1, 1.3))
    the('tk_cup', 0.7, -1.1)
elif CANH == 's10':    # điện thoại reo, tượng ông chủ tiệm gà
    may_quay((1.0, -4.6, 1.2), (0.85, 0.0, 1.5), 26)
    the('tk_dt', 0.05, 0.32)
    dien_thoai(-1.05, -0.4, 0.92); dien_thoai(1.0, -0.45, 0.92)
    hop((2.05, -0.45, 0.15), (0.62, 0.62, 0.3), M((0.72, 0.7, 0.68), 0.8), vat=0.03)
    the('tuong', 2.05, -0.45, z0=0.3)
    hop((-1.9, WY - 0.08, 2.25), (0.95, 0.05, 0.38), M((1, 1, 1)), vat=0.01)
    chu('SOLD OUT', (-1.9, WY - 0.12, 2.18), 0.15, M((0.85, 0.12, 0.15)))
    hop((-1.9, WY - 0.18, 1.6), (0.9, 0.3, 0.04), go, vat=0.01)
elif CANH == 's01':    # rộng: hàng người trong tuyết trước tiệm, đêm
    xoa_het()
    tuyet = M((0.93, 0.96, 1.0), 0.9)
    hop((0, 4, -0.05), (40, 40, 0.1), tuyet, vat=0)
    for i in range(14): cau((-6 + i * 1.1, 6 + (i % 3) * 0.7, 0), (0.7, 0.4, 0.18), tuyet, sub=1)
    troi_ve()
    tuong = M((0.97, 0.86, 0.68), 0.8); go2 = M((0.55, 0.3, 0.16), 0.6); do = M(C['do'], 0.45); trang = M((0.98, 0.98, 0.95), 0.5)
    hop((1.0, 3.3, 2.0), (4.6, 0.4, 4.0), tuong, vat=0.02)
    hop((1.0, 3.05, 3.45), (3.9, 0.14, 0.72), do, vat=0.03)
    chu('FRIED CHICKEN', (1.0, 2.97, 3.32), 0.42, M((1.0, 0.84, 0.25)), ext=0.03)
    for i in range(13):
        hop((-0.95 + i * 0.3, 2.72, 2.78), (0.3, 0.7, 0.05), do if i % 2 == 0 else trang, vat=0.005, rot=(0.38, 0, 0))
    hop((0.1, 3.08, 1.55), (2.2, 0.06, 1.5), M_phat((1.0, 0.78, 0.42), 3.5), vat=0)
    hop((0.1, 3.0, 0.78), (2.4, 0.3, 0.08), go2, vat=0.01)
    for xx in (-0.6, -0.1, 0.4, 0.85): xo(xx, 2.95, 0.82, 0.55)
    hop((2.45, 3.06, 1.15), (1.0, 0.1, 2.3), go2, vat=0.02); cau((2.1, 2.98, 1.15), (0.05, 0.05, 0.05), M((1, 0.8, 0.2)), sub=0)
    nha = [M((0.3, 0.3, 0.55), 0.8), M((0.5, 0.3, 0.38), 0.8), M((0.28, 0.42, 0.5), 0.8)]
    cua_den = M_phat((1.0, 0.75, 0.4), 4)
    for i, (x, w, h) in enumerate([(-3.6, 2.6, 6.5), (-6.4, 2.6, 5.0), (4.6, 2.4, 5.8), (7.2, 2.6, 7.2)]):
        hop((x, 3.6, h / 2), (w, 1.4, h), nha[i % 3], vat=0)
        hop((x, 2.95, h + 0.1), (w + 0.1, 0.2, 0.2), tuyet, vat=0.05)
        for r in range(int(h // 0.95)):
            for c in range(int(w // 0.6)):
                if (r + c + i) % 3: hop((x - w / 2 + 0.35 + c * 0.6, 2.88, 0.7 + r * 0.95), (0.28, 0.02, 0.4), cua_den, vat=0)
    for xx in (-2.1, 3.3):
        que((xx, 2.2, 0), (xx, 2.2, 3.0), 0.05, M((0.12, 0.12, 0.16))); cau((xx, 2.2, 3.05), (0.16, 0.16, 0.16), M_phat((1.0, 0.85, 0.55), 12), sub=0)
        den('POINT', (xx, 2.0, 2.9), mau=(1.0, 0.78, 0.5), nl=180, kt=0.2)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1); bong = bpy.context.object; bong.data.materials.append(M_phat((1, 1, 1), 3)); bong.scale = (0.03,) * 3; bong.location = (0, 0, -5)
    import random as _r; _r.seed(5)
    for i in range(420):
        b = bong.copy(); bpy.context.collection.objects.link(b)
        b.location = (_r.uniform(-5, 6), _r.uniform(-1.5, 4), _r.uniform(0.2, 5)); s = _r.uniform(0.012, 0.03); b.scale = (s, s, s)
    may_quay((1.2, -5.4, 0.85), (-0.15, 1.1, 2.3), 26)
    hang = [('q8', 1.65, 2.2), ('q7', 1.15, 1.75), ('q6', 0.6, 1.3), ('q3', 0.05, 0.85), ('q2', -0.45, 0.4), ('q4', -0.95, -0.05), ('q1', -1.35, -0.5), ('q5', -1.6, -0.95)]
    for ten, x, y in hang: the(ten, x, y)
    den('SUN', (0, 0, 5), (2, 4, 0), mau=(0.65, 0.72, 1.0), nl=1.2)
    den('AREA', (0.2, 1.6, 2.4), (-0.5, -0.5, 0.8), mau=(1.0, 0.75, 0.45), nl=500, kt=2.5)
    den('AREA', (3.0, -3.5, 3.0), (0, 1, 1), mau=(0.7, 0.75, 1.0), nl=300, kt=4)
    sc.world.node_tree.nodes['Background'].inputs['Color'].default_value = (0.1, 0.12, 0.3, 1)
elif CANH == 's09':    # phòng khách 1974, TV cũ, cả nhà xem quảng cáo
    xoa_het()
    hop((0, 0, -0.05), (10, 10, 0.1), M((0.86, 0.83, 0.55), 0.8), vat=0)
    vien = M((0.25, 0.4, 0.25), 0.7)
    for x in (-1.0, 0.9): hop((x, 0, 0.002), (0.05, 10, 0.006), vien, vat=0)
    for y in (-1.6, 0.6): hop((0, y, 0.002), (10, 0.05, 0.006), vien, vat=0)
    tuong = M((0.98, 0.88, 0.7), 0.8); go2 = M((0.6, 0.36, 0.18), 0.6)
    hop((0, 2.4, 2.0), (10, 0.2, 4.0), tuong, vat=0); hop((-3.0, 0, 2.0), (0.2, 6, 4.0), tuong, vat=0)
    hop((0, 2.28, 0.08), (10, 0.06, 0.16), go2, vat=0)
    # cửa shoji nhìn ra đêm tuyết
    hop((0, 0, 4.05), (10, 10, 0.1), M((1.0, 0.94, 0.82), 0.8), vat=0)   # trần
    hop((1.3, 2.27, 1.95), (1.85, 0.04, 1.85), go2, vat=0.01); hop((1.3, 2.24, 1.95), (1.7, 0.02, 1.7), M_phat((0.32, 0.36, 0.8), 1.4), vat=0)
    for i in range(5): hop((0.45 + i * 0.425, 2.21, 1.95), (0.04, 0.04, 1.7), go2, vat=0)
    for j in range(5): hop((1.3, 2.21, 1.1 + j * 0.425), (1.7, 0.04, 0.04), go2, vat=0)
    # tranh treo
    hop((-1.9, 2.28, 2.3), (0.7, 0.04, 0.9), M((1, 0.97, 0.9)), vat=0.01); cau((-1.75, 2.25, 2.5), (0.1, 0.02, 0.1), M(C['do']), sub=0)
    # TV cũ trên tủ thấp
    hop((-1.35, 1.25, 0.35), (1.5, 0.65, 0.7), go2, vat=0.02)
    hop((-1.35, 1.25, 1.18), (1.2, 0.8, 0.95), M((0.58, 0.34, 0.16), 0.6), vat=0.06)
    anh = bpy.data.images.load(os.path.join(THE_DIR, 'manTV_crop.png'))
    bpy.ops.mesh.primitive_plane_add(size=1, location=(-1.48, 0.845, 1.2), rotation=(math.pi / 2, 0, 0)); mh = bpy.context.object; mh.scale = (0.8, 0.6, 1)
    mm = bpy.data.materials.new('manhinh'); N, L = _nodes(mm); tx = N.new('ShaderNodeTexImage'); tx.image = anh
    em = N.new('ShaderNodeEmission'); em.inputs['Strength'].default_value = 1.0; L.new(tx.outputs['Color'], em.inputs['Color'])
    oo = N.new('ShaderNodeOutputMaterial'); L.new(em.outputs[0], oo.inputs['Surface']); mh.data.materials.append(mm)
    for z in (1.42, 1.2): que((-0.88, 0.86, z), (-0.88, 0.8, z), 0.05, M((0.85, 0.8, 0.7)))
    for dx in (-0.25, 0.25):
        que((-1.35, 1.25, 1.65), (-1.35 + dx * 2, 1.25, 2.25), 0.012, M((0.2, 0.2, 0.2))); cau((-1.35 + dx * 2, 1.25, 2.27), (0.04, 0.04, 0.04), M((0.6, 0.6, 0.65)), sub=0)
    den('AREA', (-1.4, 0.3, 1.2), (0.5, -1.0, 1.2), mau=(0.5, 0.7, 1.0), nl=120, kt=0.8)
    # cây thông nhỏ
    xanh = M((0.18, 0.6, 0.32), 0.7)
    for k, (z, r) in enumerate([(0.55, 0.6), (1.0, 0.48), (1.4, 0.34)]): que((2.25, 1.6, z), (2.25, 1.6, z + 0.55), r, xanh, r2=0.02)
    hop((2.25, 1.6, 0.25), (0.35, 0.35, 0.5), go2, vat=0.02)
    for (x, y, z, c) in [(2.0, 1.3, 0.8, C['do']), (2.45, 1.3, 1.05, (0.2, 0.4, 0.95)), (2.1, 1.35, 1.4, (1.0, 0.8, 0.2)), (2.5, 1.35, 0.7, C['do'])]:
        cau((x, y, z), (0.06, 0.06, 0.06), M(c), sub=0)
    cau((2.25, 1.6, 2.02), (0.1, 0.1, 0.1), M_phat((1.0, 0.85, 0.3), 6), sub=0)
    the('be_tv', 0.0, -0.35); the('bo_tv', 0.65, -0.1); the('me_tv', 1.35, 0.15)
    den('AREA', (0.5, -1.5, 3.6), (0.3, 0.5, 0), mau=(1.0, 0.88, 0.7), nl=700, kt=4)
    den('SUN', (0, 0, 5), (1, 3, 0), mau=(1.0, 0.95, 0.85), nl=2.0)
    may_quay((0.3, -4.5, 1.05), (-0.15, 0.8, 1.35), 26)
    sc.world.node_tree.nodes['Background'].inputs['Color'].default_value = (0.35, 0.3, 0.28, 1)

bpy.ops.render.render(write_still=True)
print('XONG', OUT_3D)
