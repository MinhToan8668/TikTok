# Phim 14 "Kentucky for Christmas" — render từng khung kiểu Ricks: bối cảnh vẽ tay (blender/bo14.py), máy quay keyframe có cú bật
# ease-out, người que 2D là chuỗi ảnh trên tấm phẳng luôn quay về máy quay (work/seq14/, vẽ bằng dien14.mjs), nhận ánh sáng cảnh.
# Chạy: blender -b -P blender/phim14r.py -- <id cảnh> <thư mục ra> [rộng=1080] [mẫu=16] [khung đầu|giua|t=giây] [khung cuối]
import bpy, sys, os, math, random
from mathutils import Vector, Euler, Matrix
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
argv = sys.argv[sys.argv.index('--') + 1:]
CANH, OUT = argv[0], argv[1]
RONG = int(argv[2]) if len(argv) > 2 else 1080
MAU = int(argv[3]) if len(argv) > 3 else 16
exec(open(os.path.join(D, 'bo14.py'), encoding='utf-8').read())
exec(open(os.path.join(D, 'tuongthich.py'), encoding='utf-8').read())
import canh14
F = canh14.F; SEQ = os.path.join(GOC, 'work', 'seq14'); DEM = 8   # khung đệm cuối cảnh để hoà sang cảnh sau
MPX = 1.7 / (9.3 * 170); TW, TH, DAY = 1080 * MPX, 1920 * MPX, 40 * MPX

def the(ten, thu, x, y, z0, k, nam=False):
    """Tấm thẻ: gốc ở chân, luôn quay mặt về máy quay (Damped Track), chất liệu = ảnh chuỗi, nhận ánh sáng + tự sáng nhẹ để vẫn đọc rõ."""
    w, h, d = TW * k, TH * k, DAY * k
    me = bpy.data.meshes.new(ten); me.from_pydata([(-w / 2, 0, -d), (w / 2, 0, -d), (w / 2, 0, h - d), (-w / 2, 0, h - d)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(); [setattr(uv.data[i], 'uv', c) for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)])]
    o = bpy.data.objects.new(ten, me); sc.collection.objects.link(o); o.location = (x, y, z0)
    m = bpy.data.materials.new('the_' + ten); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links
    for n in list(N): N.remove(n)
    tx = N.new('ShaderNodeTexImage'); tx.interpolation = 'Cubic'; tx.extension = 'CLIP'
    fs = sorted(os.listdir(thu)); im = bpy.data.images.load(os.path.join(thu, fs[0])); im.source = 'SEQUENCE'; tx.image = im
    iu = tx.image_user; iu.frame_start = int(fs[0][1:5]); iu.frame_offset = iu.frame_start - 1; iu.frame_duration = len(fs) + 9999; iu.use_auto_refresh = True
    bs = N.new('ShaderNodeBsdfPrincipled'); bs.inputs['Roughness'].default_value = 1.0; bs.inputs['Specular IOR Level'].default_value = 0.0
    L.new(tx.outputs['Color'], bs.inputs['Base Color']); L.new(tx.outputs['Color'], bs.inputs['Emission Color']); bs.inputs['Emission Strength'].default_value = 0.5
    tr = N.new('ShaderNodeBsdfTransparent'); mx = N.new('ShaderNodeMixShader'); L.new(tx.outputs['Alpha'], mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(bs.outputs[0], mx.inputs[2])
    out = N.new('ShaderNodeOutputMaterial'); L.new(mx.outputs[0], out.inputs[0]); me.materials.append(m)
    if nam: c = o.constraints.new('DAMPED_TRACK'); c.target = sc.camera; c.track_axis = 'TRACK_NEGATIVE_Y'   # cảnh nhìn từ trên xuống: thẻ ngả về máy quay
    else: c = o.constraints.new('LOCKED_TRACK'); c.target = sc.camera; c.track_axis = 'TRACK_NEGATIVE_Y'; c.lock_axis = 'LOCK_Z'   # đứng thẳng, chỉ xoay quanh trục đứng
    return o

def may(sh):
    bpy.ops.object.camera_add(); co = bpy.context.object; sc.camera = co; cam = co.data; cam.sensor_fit = 'VERTICAL'; cam.sensor_height = 24; cam.clip_end = 300
    for t, pos, nhin, mm, nghieng, kieu in sh['cam']:
        f = F(t); co.location = pos; q = (Vector(nhin) - Vector(pos)).to_track_quat('-Z', 'Y')
        q = q @ Euler((0, 0, math.radians(nghieng))).to_quaternion(); co.rotation_euler = q.to_euler()
        cam.lens = mm * 24 / 36   # mm quy về khổ dọc 24 mm (như máy 35 mm đặt dọc)
        co.keyframe_insert('location', frame=f); co.keyframe_insert('rotation_euler', frame=f); cam.keyframe_insert('lens', frame=f)
    kieu = {F(k[0]): k[5] for k in sh['cam']}
    for idb in (co, cam):
        ad = idb.animation_data; act = ad.action if ad else None
        fcs = getattr(act, 'fcurves', None)
        if fcs is None:
            try: fcs = [fc for lay in act.layers for st in lay.strips for cb in st.channelbags for fc in cb.fcurves]
            except Exception: fcs = []
        for fc in fcs:
            for kp in fc.keyframe_points:
                if kieu.get(int(round(kp.co[0])), 'l') == 'o': kp.interpolation = 'EXPO'; kp.easing = 'EASE_OUT'
                else: kp.interpolation = 'LINEAR'
    return co

def su_kien(sh, cast_objs):
    for ev in sh['su_kien']:
        k = ev[0]
        if k == 'tia':   # bùng sáng vàng: tia toả sau đầu + đèn vàng bật
            t, c = ev[1], Vector(ev[2]); f = F(t)
            ms = []
            for mau_ in ('#ffd84a', '#ff9a2a'):
                m_ = bpy.data.materials.new('tia'); m_.use_nodes = True; N_ = m_.node_tree.nodes; L_ = m_.node_tree.links
                for n_ in list(N_): N_.remove(n_)
                e_ = N_.new('ShaderNodeEmission'); e_.inputs['Color'].default_value = srgb(mau_); e_.inputs['Strength'].default_value = 2.5; t_ = N_.new('ShaderNodeBsdfTransparent'); x_ = N_.new('ShaderNodeMixShader'); x_.inputs[0].default_value = 0.55
                L_.new(t_.outputs[0], x_.inputs[1]); L_.new(e_.outputs[0], x_.inputs[2]); o_ = N_.new('ShaderNodeOutputMaterial'); L_.new(x_.outputs[0], o_.inputs[0]); ms.append(m_)
            bpy.ops.object.empty_add(location=c); g = bpy.context.object
            for i in range(14):
                a = i / 14 * 2 * math.pi; me = bpy.data.meshes.new('tia'); me.from_pydata([(0, 0.05, 0), (math.cos(a - 0.07) * 1.5, 0.05, math.sin(a - 0.07) * 1.5), (math.cos(a + 0.07) * 1.5, 0.05, math.sin(a + 0.07) * 1.5)], [], [(0, 1, 2)])
                me.materials.append(ms[i % 2]); o = bpy.data.objects.new('tia', me); KM.objects.link(o); o.parent = g
            g.scale = (0.01,) * 3; g.keyframe_insert('scale', frame=max(0, f - 1)); g.scale = (1, 1, 1); g.keyframe_insert('scale', frame=f + 6)
            g.rotation_euler = (0, 0, 0); g.keyframe_insert('rotation_euler', frame=f); g.rotation_euler = (0, math.radians(25), 0); g.keyframe_insert('rotation_euler', frame=f + 60)
            l = den('POINT', tuple(c + Vector((0, -0.6, 0.2))), mau='#ffc040', w=0, kt=0.3); l.data.keyframe_insert('energy', frame=max(0, f - 1)); l.data.energy = 900; l.data.keyframe_insert('energy', frame=f + 3)
        elif k == 'bung':   # "yes!": đèn ấm bùng lên, đèn TV dịu đi
            f = F(ev[1]); l = den('AREA', (0.3, -2.0, 2.6), (0.3, 0, 0.6), mau='#ffb070', w=0, kt=3.5); l.data.keyframe_insert('energy', frame=f - 1); l.data.energy = 1100; l.data.keyframe_insert('energy', frame=f + 4)
            l2 = den('POINT', (1.5, 0.5, 1.6), mau='#ff6ab0', w=0, kt=0.4); l2.data.keyframe_insert('energy', frame=f - 1); l2.data.energy = 300; l2.data.keyframe_insert('energy', frame=f + 4)
        elif k == 'hoa_giay':   # hoa giấy rơi
            f = F(ev[1]); r = random.Random(9); cols = ['#ff3a5a', '#ffd23a', '#3a9aff', '#3ae07a', '#ff8a2a']
            for i in range(160):
                o = tam((r.uniform(-1.8, 2.4), r.uniform(-2.0, 0.8), 2.7), (0.04, 0.06), mat(cols[i % 5], 0.6, 0, sang=0.6), rot=(r.uniform(0, 3), r.uniform(0, 3), r.uniform(0, 3)))
                o.keyframe_insert('location', frame=f); o.keyframe_insert('rotation_euler', frame=f)
                o.location.z = 2.7 - r.uniform(1.2, 2.6); o.rotation_euler = (r.uniform(4, 12), r.uniform(4, 12), r.uniform(0, 6)); o.keyframe_insert('location', frame=f + 50); o.keyframe_insert('rotation_euler', frame=f + 50)
                o.location.z = 30; o.keyframe_insert('location', frame=f - 1)
        elif k == 'dien_thoai':   # điện thoại đỏ rung bần bật
            c = ev[1]; bpy.ops.object.empty_add(location=c); g = bpy.context.object; do_ = mat('#d8282f', 0.25, 0.08, bong=True)
            for p in (hop((0, 0, 0.05), (0.26, 0.2, 0.1), do_, vat=0.03), hop((0, 0, 0.13), (0.32, 0.08, 0.05), do_, vat=0.02), tru((0, -0.07, 0.07), (0, -0.11, 0.07), 0.05, mat('#f6f1e6', 0.4))): p.parent = g
            r = random.Random(int(c[0] * 100)); f = F(sh['t0'])
            while f < F(sh['t1']) + DEM:
                g.location = (c[0] + r.uniform(-0.015, 0.015), c[1], c[2] + r.uniform(0, 0.02)); g.rotation_euler = (0, 0, r.uniform(-0.12, 0.12)); g.keyframe_insert('location', frame=f); g.keyframe_insert('rotation_euler', frame=f); f += 2
            chu('RING!', (c[0], c[1] - 0.05, c[2] + 0.45), 0.14, mat('#ff3a2a', 0.4, sang=3), day=0.01)
        elif k == 'be':   # bệ tượng
            x, y = ev[1]; hop((x, y, 0.16), (0.6, 0.6, 0.32), mat('#b8b2a8', 0.8, 0.15), vat=0.03)

def quay(sh):
    f0, f1 = F(sh['t0']), F(sh['t1']) + DEM
    globals()[sh['bo']](f0, f1, **sh['kw'])
    co = may(sh); objs = {}
    for ten, x, y, z0, k, path in sh['cast']:
        thu = os.path.join(SEQ, f"{sh['id']}_{ten}")
        if not os.path.isdir(thu) or not os.listdir(thu): print('THIEU THE', thu); continue
        o = the(ten, thu, x, y, z0, k, nam=sh['id'] == 's01'); objs.setdefault(ten, o)
        for t, px, py in (path or []): o.location = (px, py, z0); o.keyframe_insert('location', frame=F(t))
    su_kien(sh, objs)
    if sh['dof'] and sh['dof'][0] in objs:
        o = objs[sh['dof'][0]]; co.data.dof.use_dof = True; co.data.dof.focus_object = o; co.data.dof.aperture_fstop = sh['dof'][1]
    sc.frame_start, sc.frame_end = f0, f1 - 1
    if len(argv) > 4:
        a = argv[4]
        if a == 'giua': sc.frame_start = sc.frame_end = (f0 + f1 - DEM) // 2
        elif a.startswith('t='): sc.frame_start = sc.frame_end = F(float(a[2:]))
        else: sc.frame_start = max(f0, int(a)); sc.frame_end = min(f1 - 1, int(argv[5])) if len(argv) > 5 else f1 - 1
    r = sc.render; r.engine = 'CYCLES'; thiet_bi(sc); sc.cycles.samples = MAU; sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 4; sc.cycles.diffuse_bounces = 2; sc.cycles.glossy_bounces = 1; sc.cycles.transparent_max_bounces = 16; sc.cycles.sample_clamp_indirect = 8
    r.resolution_x = RONG; r.resolution_y = RONG * 16 // 9
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'; sc.view_settings.exposure = float(os.environ.get('PHOI', '0.2'))
    vl = sc.view_layers[0]; vl.use_pass_z = True; vl.use_pass_normal = True; vl.pass_alpha_threshold = 0.5
    vien_muc(sc, muc=(0.03, 0.03, 0.08, 1), bao_hoa=1.1, khu_rang=True)
    r.image_settings.file_format = 'PNG'; r.filepath = os.path.abspath(OUT) + '/f'; r.use_file_extension = True; r.use_overwrite = False; r.use_placeholder = False   # bị ngắt giữa chừng thì khung đó render lại
    bpy.ops.render.render(animation=True); print('XONG', sh['id'])

os.makedirs(OUT, exist_ok=True)
for sh in canh14.SHOTS:
    if sh['id'] == CANH: quay(sh); break
else: print('KHONG CO CANH', CANH)
