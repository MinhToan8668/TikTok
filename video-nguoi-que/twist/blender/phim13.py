# Phim 13 "The Stolen Smile": dựng bối cảnh (blender/louvre13.py) cho một cảnh trong blender/canh13.py, máy quay có keyframe,
# nhân vật là chuỗi ảnh diễn xuất (work/seq13/, vẽ bằng blender/dien13.py), render từng khung ra <thư mục>/fNNNN.png.
# Chạy: blender -b -P blender/phim13.py -- <id cảnh> <thư mục ra> [rộng=540] [mẫu=12] [bước=1] [khung đầu] [khung cuối]
# Thử ảnh tĩnh: thêm "giua" thay cho khung đầu/cuối để chỉ render khung giữa cảnh.
import bpy, sys, os, math
from mathutils import Vector
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
argv = sys.argv[sys.argv.index('--') + 1:]
CANH, OUT = argv[0], argv[1]
RONG = int(argv[2]) if len(argv) > 2 else 540
MAU = int(argv[3]) if len(argv) > 3 else 12
BUOC = int(argv[4]) if len(argv) > 4 else 1
exec(open(os.path.join(D, 'louvre13.py'), encoding='utf-8').read())
exec(open(os.path.join(D, 'tuongthich.py'), encoding='utf-8').read())
import canh13
F = lambda t: round(t * 30)
SEQ = os.path.join(GOC, 'work', 'seq13')

def chuoi(o, thu):
    """Ảnh nhân vật thành chuỗi ảnh theo số khung (blender/dien13.py vẽ: miệng nói, chớp mắt, bước đi...)."""
    if not os.path.isdir(thu) or not os.listdir(thu): return
    tx = next(n for n in o.active_material.node_tree.nodes if n.type == 'TEX_IMAGE')
    im = bpy.data.images.load(os.path.join(thu, sorted(os.listdir(thu))[0])); im.source = 'SEQUENCE'; tx.image = im
    iu = tx.image_user; iu.frame_start = int(sorted(os.listdir(thu))[0][1:5]); iu.frame_offset = iu.frame_start - 1; iu.frame_duration = 9999; iu.use_auto_refresh = True

def quay(sh):
    bpy.context.preferences.edit.keyframe_new_interpolation_type = 'LINEAR'   # đi bộ, máy quay trượt đều
    globals()[sh['bo']](**sh['kw'])
    c0 = sh['cam'][0]; co = may(c0[1], c0[2], c0[3]); cam = co.data
    for t, pos, nhin, fov in sh['cam']:
        f = F(t); co.location = pos; co.rotation_euler = (Vector(nhin) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); cam.sensor_height = 24; cam.lens = 12 / math.tan(math.radians(fov) / 2)
        co.keyframe_insert('location', frame=f); co.keyframe_insert('rotation_euler', frame=f); cam.keyframe_insert('lens', frame=f)
    for ten, x, y, cao, path in sh['cast']:
        o = nguoi(ten, x, y, cao=cao); chuoi(o, os.path.join(SEQ, f"{sh['id']}_{ten}"))
        for t, px, py in (path or []): o.location = (px, py, 0); o.keyframe_insert('location', frame=F(t))
    for n, x0, x1, y0, y1, lung, seed in sh['dam']:
        for o, ten in dam(n, x0, x1, y0, y1, lung=lung, seed=seed): chuoi(o, os.path.join(SEQ, f"{sh['id']}_{ten}"))   # đám đông chớp mắt, nhúc nhích
    for pts, buoc, seed in sh['hang']:
        r = __import__('random').Random(seed)
        for x, y in canh13.hang_diem(pts, buoc, seed):
            ten = r.choice(DAM) + '_' + r.choice(['a', 'b', 'lung']); o = nguoi(ten, x, y, cao=r.uniform(2.0, 2.3) * (0.78 if ten.startswith(('dam_mia', 'dam_ruby')) else 1)); chuoi(o, os.path.join(SEQ, f"{sh['id']}_{ten}"))
    sc.frame_start = F(sh['t0']); sc.frame_end = F(sh['t1']) - 1; sc.frame_step = BUOC
    if len(argv) > 5 and argv[5] == 'giua': sc.frame_start = sc.frame_end = (sc.frame_start + sc.frame_end) // 2
    elif len(argv) > 6: sc.frame_start = max(sc.frame_start, int(argv[5])); sc.frame_end = min(sc.frame_end, int(argv[6]))
    r = sc.render; r.engine = 'CYCLES'; thiet_bi(sc); sc.cycles.samples = MAU; sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 3; sc.cycles.diffuse_bounces = 1; sc.cycles.transparent_max_bounces = 12
    r.resolution_x = RONG; r.resolution_y = RONG * 16 // 9
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'; sc.view_settings.exposure = 0.6
    r.use_freestyle = False; vl = sc.view_layers[0]; vl.use_pass_z = True; vl.use_pass_normal = True; vl.pass_alpha_threshold = 0.5
    vien_muc(sc, muc=(0.02, 0.03, 0.08, 1), bao_hoa=1.3, khu_rang=os.environ.get('TMXK_KHU_RANG', '1') == '1')
    r.image_settings.file_format = 'PNG'; r.filepath = os.path.abspath(OUT) + '/f'; r.use_file_extension = True; r.use_overwrite = False; r.use_placeholder = False
    bpy.ops.render.render(animation=True); print('XONG', sh['id'])

os.makedirs(OUT, exist_ok=True)
for sh in canh13.SHOTS:
    if sh['id'] == CANH: quay(sh); break
else: print('KHONG CO CANH', CANH)
