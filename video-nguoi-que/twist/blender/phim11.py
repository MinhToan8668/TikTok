# Phim 11 "Broom Man" bản chuyển động: dựng phố (blender/pho.py) một lần cho mỗi cảnh, đặt máy quay có keyframe,
# đổi tư thế nhân vật theo mốc lời (work/tu11.json), render từng khung ra <thư mục>/fNNNN.png.
# Chạy: blender -b -P blender/phim11.py -- <id cảnh|all> <thư mục ra> [rộng=540] [mẫu=12] [bước=1]
import bpy, sys, os, math
from mathutils import Vector
THU_VIEN = True
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pho.py'), encoding='utf-8').read())
BUOC = int(argv[4]) if len(argv) > 4 else 1
F = lambda t: round(t * 30)

# [id, giây bắt đầu, giây kết thúc, ánh sáng (độ cao mt, hướng, mạnh, nóng), máy quay [(giây, vị trí, nhìn, fov)], diễn viên [(ảnh, x, y, từ giây, tới giây, cao)], dựng thêm]
def C(*a): return a
SHOTS = [
 C('hook', 0.0, 3.3, (16, -40, 1.0, 0.5), [(0.0, (2.6, 0.6, 1.5), (-0.6, 5.0, 1.7), 40), (3.3, (3.4, 0.2, 1.6), (-0.6, 5.0, 1.7), 48)],
   [('sweep_keo', -0.6, 4.6, 0, 99, 2.25)], lambda: bien(-1.9, 4.3)),
 C('city', 3.3, 5.5, (35, -20, 1.0, 0.0), [(3.3, (-15, 0.6, 6.0), (6, -0.4, 0.8), 44), (5.5, (-12, 0.6, 5.4), (6, -0.4, 0.8), 42)],
   [], lambda: (rac(-14, 22, 110), rac(-14, 22, 60, 3.8, 5.9))),
 C('bet', 5.5, 11.9, (40, 20, 1.0, 0.0), [(5.5, (0.0, -3.4, 1.6), (0.0, 0.6, 1.3), 50), (11.9, (0.0, -2.6, 1.5), (0.0, 0.6, 1.3), 44)],
   [('mayor_chi', 0.0, 0.2, 0, 99, 2.25), ('sweep_quet', -0.85, 1.7, 0, 99, 2.25), ('capt_khoanh', 0.85, 1.7, 0, 99, 2.25)], None),
 C('signs', 11.9, 14.5, (48, 30, 1.0, 0.0), [(11.9, (10.8, -0.4, 1.7), (6.6, -5.2, 2.0), 50), (14.5, (9.8, -0.8, 1.7), (6.6, -5.2, 2.0), 46)],
   [('capt_chi', 7.5, -5.3, 0, 99, 2.25)], None),
 C('cam', 14.5, 17.7, (48, 30, 1.0, 0.0), [(14.5, (6.4, -1.2, 3.0), (8.1, -3.85, 3.55), 44), (17.7, (7.0, -1.9, 3.2), (8.1, -3.85, 3.55), 32)],
   [], None),
 C('dare', 17.7, 19.4, (48, 30, 1.0, 0.0), [(17.7, (8.9, -3.4, 1.75), (7.5, -5.3, 1.85), 36), (19.4, (8.6, -3.7, 1.8), (7.5, -5.3, 1.85), 32)],
   [('capt_khoanh', 7.5, -5.3, 0, 99, 2.25)], None),
 C('sweep', 19.4, 21.5, (9, -70, 1.0, 0.8), [(19.4, (-5.4, 1.3, 1.0), (-9.4, 5.0, 1.4), 50), (21.5, (-6.2, 1.9, 1.1), (-9.4, 5.0, 1.4), 44)],
   [('sweep_choi', -9.4, 4.75, 0, 99, 2.25)], None),
 C('flowers', 21.5, 25.0, (12, -70, 1.0, 0.7), [(21.5, (-3.0, 3.0, 0.7), (-10.0, 5.6, 0.6), 42), (25.0, (3.0, 3.0, 0.7), (-4.0, 5.6, 0.6), 42)],
   [('sweep_quet', -5.6, 4.7, 0, 99, 2.25)], None),
 C('shout', 25.0, 27.8, (20, 60, 1.0, 0.4), [(25.0, (1.4, 2.6, 1.6), (4.5, -5.3, 1.8), 40), (27.8, (2.0, 1.4, 1.7), (4.5, -5.3, 1.8), 34)],
   [('capt_cuoi', 4.5, -5.3, 0, 99, 2.25)], None),
 C('kids', 27.8, 30.2, (20, -60, 1.0, 0.4), [(27.8, (-1.0, 1.4, 1.0), (-3.2, 4.8, 1.0), 46), (30.2, (-1.4, 1.8, 1.0), (-3.2, 4.8, 1.0), 40)],
   [('mia', -2.4, 4.3, 0, 99, 1.6), ('ruby', -3.9, 4.9, 0, 99, 1.6), ('sweep_choi', -5.0, 5.3, 0, 99, 2.25)], None),
 C('plan', 30.2, 33.2, (20, -60, 1.0, 0.4), [(30.2, (-6.0, 2.0, 1.7), (-6.6, 5.0, 1.85), 34), (33.2, (-6.1, 2.6, 1.75), (-6.6, 5.0, 1.85), 30)],
   [('sweep_nhin', -6.6, 5.0, 0, 99, 2.25)], None),
 C('can', 33.2, 37.5, (25, -40, 1.0, 0.2), [(33.2, (1.0, 1.6, 1.4), (-1.6, 4.6, 1.2), 42), (37.5, (0.8, 2.2, 1.3), (-1.6, 4.6, 1.1), 36)],
   [('bill_tha', -1.6, 4.6, 33.2, 35.5, 2.25), ('bill_nhin', -1.6, 4.6, 35.5, 36.5, 2.25), ('bill_nhat', -1.6, 4.6, 36.5, 99, 2.25)],
   lambda: dat('can_rusted', -1.2, 4.2, k=1.6, muc=False)),
 C('onebag', 37.5, 41.5, (10, 120, 0.9, 1.0), [(37.5, (2.2, -1.0, 1.3), (6.2, -5.4, 1.1), 48), (41.5, (2.8, -1.6, 1.2), (6.2, -5.4, 1.0), 42)],
   [], lambda: dat('trashbag', 5.8, -4.6, k=1.0, muc=False)),
 C('friends', 41.5, 43.2, (8, 125, 0.9, 1.0), [(41.5, (2.2, -1.0, 1.3), (6.2, -5.4, 1.1), 48), (43.2, (1.8, -0.6, 1.4), (6.2, -5.4, 1.1), 50)],
   [], lambda: rac(3.0, 10.5, 42)),
 C('street', 43.2, 50.1, (30, -20, 1.0, 0.1), [(43.2, (-15, 0.6, 5.2), (6, -0.4, 0.8), 42), (50.1, (-6, 0.4, 3.2), (10, -0.4, 0.8), 46)],
   [('sweep_nhin', 4.5, 3.2, 0, 99, 2.25), ('capt_chi', 5.5, -3.2, 0, 99, 2.25)], lambda: rac(-12, 22, 140)),
 C('mayor', 50.1, 53.0, (35, -30, 1.0, 0.0), [(50.1, (-6.0, 2.2, 1.5), (-10.0, 4.8, 1.6), 44), (53.0, (-3.0, 2.2, 1.5), (-7.0, 4.8, 1.6), 44)],
   [('mayor_vui', -9.0, 4.6, 0, 99, 2.25), ('sweep_nhin', -11.0, 5.2, 0, 99, 2.25)], None),
 C('end', 53.0, 58.2, (28, 40, 1.0, 0.2), [(53.0, (11.5, 1.6, 2.2), (7.0, -4.9, 1.3), 54), (58.2, (10.2, 0.4, 1.6), (7.0, -4.9, 1.3), 46)],
   [('capt_bien', 7.2, -5.3, 0, 99, 2.25), ('mayor_soc', 7.0, -3.3, 0, 99, 2.25), ('mia', 8.9, -3.6, 0, 99, 1.6)],
   lambda: (rac(4.5, 10, 46, -5.0, -3.9), rac(4.5, 10, 24, -6.0, -5.6))),
]

def chuoi(o, thu):
    """Ảnh nhân vật thành chuỗi ảnh theo số khung (blender/dien11.py vẽ: miệng nói, chớp mắt, quét chổi...)."""
    if not os.path.isdir(thu) or not os.listdir(thu): return
    tx = next(n for n in o.active_material.node_tree.nodes if n.type == 'TEX_IMAGE')
    im = bpy.data.images.load(os.path.join(thu, sorted(os.listdir(thu))[0])); im.source = 'SEQUENCE'; tx.image = im
    iu = tx.image_user; iu.frame_start = 1; iu.frame_offset = 0; iu.frame_duration = 9999; iu.use_auto_refresh = True

def quay(sh):
    id, t0, t1, l, cams, actors, extra = sh
    troi(*l)
    co = may(cams[0][1], cams[0][2], cams[0][3]); cam = co.data; cam.dof.use_dof = False
    for t, pos, nhin, fov in cams:
        f = F(t); co.location = pos; co.rotation_euler = (Vector(nhin) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); cam.sensor_height = 24; cam.lens = 12 / math.tan(math.radians(fov) / 2)
        co.keyframe_insert('location', frame=f); co.keyframe_insert('rotation_euler', frame=f); cam.keyframe_insert('lens', frame=f)
    if extra: extra()
    for ten, x, y, a, b, cao in actors:
        o = nguoi(ten, x, y, cao=cao, z=0.18 if abs(y) > 3.6 else 0.0)
        chuoi(o, os.path.join(os.path.dirname(THE), 'seq11', f'{id}_{ten}'))
        if a > t0 or b < t1:   # chỉ hiện trong khoảng [a, b)
            for f, v in ((F(t0), not (a <= t0)), (F(max(a, t0)), False), (F(min(b, t1)), True)):
                o.hide_render = v; o.keyframe_insert('hide_render', frame=f)
    sc.frame_start = F(t0); sc.frame_end = F(t1) - 1; sc.frame_step = BUOC
    if len(argv) > 6: sc.frame_start = max(sc.frame_start, int(argv[5])); sc.frame_end = min(sc.frame_end, int(argv[6]))   # thử một đoạn khung
    r = sc.render; r.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = MAU; sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 3; sc.cycles.diffuse_bounces = 1; sc.cycles.transparent_max_bounces = 12
    r.resolution_x = RONG; r.resolution_y = RONG * 16 // 9
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'; sc.view_settings.exposure = 0.6
    # viền mực nhanh: dò cạnh trên độ sâu (log) và hướng mặt trong compositor, thay cho Freestyle (chậm gấp 5 lần)
    r.use_freestyle = False; vl = sc.view_layers[0]; vl.use_pass_z = True; vl.use_pass_normal = True; vl.pass_alpha_threshold = 0.5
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
    mix = N.new('CompositorNodeMixRGB'); mix.inputs[2].default_value = (0.03, 0.025, 0.04, 1); L.new(mx.outputs[0], mix.inputs[0]); L.new(rl.outputs['Image'], mix.inputs[1]); L.new(mix.outputs[0], comp.inputs[0])
    r.image_settings.file_format = 'PNG'; r.filepath = os.path.abspath(OUT) + '/f'; r.use_file_extension = True; r.use_overwrite = False; r.use_placeholder = False
    bpy.ops.render.render(animation=True); print('XONG', id)

os.makedirs(OUT, exist_ok=True)
for sh in SHOTS:
    if CANH in ('all', sh[0]): quay(sh); break
