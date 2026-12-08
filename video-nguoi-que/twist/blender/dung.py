# Dựng một khung hình xuất từ engine (xuat-blender.mjs) thành cảnh Blender rồi render bằng Cycles.
# Chạy: blender -b -P blender/dung.py -- work/bl/f0080.json out.png [rong=540] [mau=32]
# Hệ trục: three.js là Y hướng lên, Blender là Z hướng lên → (x, y, z) → (x, -z, y).
import bpy, json, sys, os, base64, math
from mathutils import Matrix, Vector

argv = sys.argv[sys.argv.index('--') + 1:]
SRC, OUT = argv[0], argv[1]
RONG = int(argv[2]) if len(argv) > 2 else 540
MAU = int(argv[3]) if len(argv) > 3 else 32
D = json.load(open(SRC))
TMP = os.path.splitext(SRC)[0] + '_tex'; os.makedirs(TMP, exist_ok=True)
C3 = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))   # Y-lên → Z-lên

def ma3(e):  # ma trận cột (three.js elements) → Matrix Blender
    return Matrix([[e[0], e[4], e[8], e[12]], [e[1], e[5], e[9], e[13]], [e[2], e[6], e[10], e[14]], [e[3], e[7], e[11], e[15]]])

def hexc(h, a=1.0):
    h = h.lstrip('#'); r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    lin = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (lin(r), lin(g), lin(b), a)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
KM = bpy.data.collections.new('khong_muc'); sc.collection.children.link(KM)   # vật không kẻ viền: thẻ, cỏ, vật nhỏ

# ---------- ảnh ----------
IMG = {}
def anh(tid):
    if tid is None: return None
    if tid in IMG: return IMG[tid]
    t = D['texs'][tid]; fn = os.path.join(TMP, tid + '.png')
    open(fn, 'wb').write(base64.b64decode(t['png'].split(',', 1)[1]))
    im = bpy.data.images.load(fn); im.colorspace_settings.name = 'sRGB' if t['srgb'] else 'Non-Color'
    IMG[tid] = (im, t); return IMG[tid]

# ---------- vật liệu ----------
def vat_lieu(mid):
    m = D['mats'][mid]; mat = bpy.data.materials.new(mid); mat.use_nodes = True
    nt = mat.node_tree; N = nt.nodes; Lk = nt.links; N.clear()
    out = N.new('ShaderNodeOutputMaterial')
    col = N.new('ShaderNodeRGB'); col.outputs[0].default_value = hexc(m['color'])
    cur = col.outputs[0]
    a = anh(m['map'])
    if a:
        im, t = a; tx = N.new('ShaderNodeTexImage'); tx.image = im; tx.interpolation = 'Linear'
        uv = N.new('ShaderNodeUVMap'); mp = N.new('ShaderNodeMapping')
        mp.inputs['Scale'].default_value = (t['rep'][0], t['rep'][1], 1); mp.inputs['Location'].default_value = (t['off'][0], t['off'][1], 0)
        Lk.new(uv.outputs[0], mp.inputs[0]); Lk.new(mp.outputs[0], tx.inputs[0])
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 1
        Lk.new(cur, mx.inputs[6]); Lk.new(tx.outputs[0], mx.inputs[7]); cur = mx.outputs[2]
    if m['vc']:
        vc = N.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 1
        Lk.new(cur, mx.inputs[6]); Lk.new(vc.outputs[0], mx.inputs[7]); cur = mx.outputs[2]
    if m['add']:  # quầng sáng cộng: phát sáng, trong suốt theo ảnh
        em = N.new('ShaderNodeEmission'); em.inputs['Strength'].default_value = 1.5 * m['op']; Lk.new(cur, em.inputs['Color'])
        tr = N.new('ShaderNodeBsdfTransparent'); ad = N.new('ShaderNodeAddShader'); Lk.new(em.outputs[0], ad.inputs[0]); Lk.new(tr.outputs[0], ad.inputs[1]); Lk.new(ad.outputs[0], out.inputs[0])
        mat.blend_method = 'BLEND'; return mat
    if m['basic']:
        em = N.new('ShaderNodeEmission'); em.inputs['Strength'].default_value = 1.0; Lk.new(cur, em.inputs['Color']); Lk.new(em.outputs[0], out.inputs[0]); return mat
    bs = N.new('ShaderNodeBsdfPrincipled'); bs.inputs['Roughness'].default_value = 0.85
    bs.inputs['Specular IOR Level'].default_value = 0.25
    Lk.new(cur, bs.inputs['Base Color'])
    if m['op'] < 1: bs.inputs['Alpha'].default_value = m['op']
    Lk.new(bs.outputs[0], out.inputs[0]); return mat

def vat_lieu_nuoc():
    mat = bpy.data.materials.new('nuoc'); mat.use_nodes = True; nt = mat.node_tree; N = nt.nodes; Lk = nt.links
    bs = N['Principled BSDF']; bien = D['L'].get('bien') or ['#0b3c66', '#1f86a8']
    bs.inputs['Base Color'].default_value = hexc(bien[0]); bs.inputs['Roughness'].default_value = 0.12; bs.inputs['Specular IOR Level'].default_value = 0.45
    ns = N.new('ShaderNodeTexWave'); ns.wave_type = 'BANDS'; ns.bands_direction = 'X'; ns.inputs['Scale'].default_value = 0.25; ns.inputs['Distortion'].default_value = 9; ns.inputs['Detail'].default_value = 6; ns.inputs['Detail Scale'].default_value = 2.5
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.8; Lk.new(ns.outputs['Fac'], bp.inputs['Height']); Lk.new(bp.outputs[0], bs.inputs['Normal'])
    return mat

MATS = {}
def lay_mat(mid):
    if mid not in MATS: MATS[mid] = vat_lieu_nuoc() if mid == 'nuoc' else vat_lieu(mid)
    return MATS[mid]

# ---------- lưới ----------
for k, me in enumerate(D['meshes']):
    M = C3 @ ma3(me['mw']); p = me['p']; nv = len(p) // 3
    verts = [tuple(M @ Vector((p[3 * i], p[3 * i + 1], p[3 * i + 2]))) for i in range(nv)]
    idx = me['i'] or list(range(nv)); faces = [tuple(idx[j:j + 3]) for j in range(0, len(idx) - 2, 3)]
    mesh = bpy.data.meshes.new(f'm{k}'); mesh.from_pydata(verts, [], faces)
    if me['uv']:
        uvl = mesh.uv_layers.new(name='UVMap'); uv = me['uv']
        for li, loop in enumerate(mesh.loops): vi = loop.vertex_index; uvl.data[li].uv = (uv[2 * vi], uv[2 * vi + 1])
    if me['c']:
        ca = mesh.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); c = me['c']
        for i in range(nv): ca.data[i].color = (c[3 * i], c[3 * i + 1], c[3 * i + 2], 1)
    mesh.update(); mesh.shade_smooth() if nv > 400 else mesh.shade_flat()
    ob = bpy.data.objects.new(f'm{k}', mesh); ob.data.materials.append(lay_mat(me['m']))
    mm = D['mats'].get(me['m'], {})
    ob.data.update(); dims = ob.dimensions if False else None
    xs = [v[0] for v in verts]; ys = [v[1] for v in verts]; to = max(max(xs) - min(xs), max(ys) - min(ys)) if verts else 0
    (KM if (nv <= 60 or me['c'] or mm.get('add') or me['m'] == 'nuoc' or to > 18) else sc.collection).objects.link(ob)   # mặt đất, núi, biển: không kẻ viền
    if not me['cast']: ob.visible_shadow = False

# ---------- thẻ nhân vật / hiệu ứng ----------
for k, cd in enumerate(D['cards']):
    fn = os.path.join(TMP, f'card{k}.png'); open(fn, 'wb').write(base64.b64decode(cd['png'].split(',', 1)[1]))
    im = bpy.data.images.load(fn)
    w, h, y0 = cd['w'], cd['h'], cd['y0']
    mesh = bpy.data.meshes.new(f'c{k}'); mesh.from_pydata([(-w / 2, y0 - h / 2, 0), (w / 2, y0 - h / 2, 0), (w / 2, y0 + h / 2, 0), (-w / 2, y0 + h / 2, 0)], [], [(0, 1, 2, 3)])
    uvl = mesh.uv_layers.new(); [setattr(uvl.data[i], 'uv', t) for i, t in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)])]
    ob = bpy.data.objects.new(f'card{k}', mesh); ob.matrix_world = C3 @ ma3(cd['mw']); KM.objects.link(ob)
    mat = bpy.data.materials.new(f'card{k}'); mat.use_nodes = True; N = mat.node_tree.nodes; Lk = mat.node_tree.links
    bs = N['Principled BSDF']; tx = N.new('ShaderNodeTexImage'); tx.image = im
    Lk.new(tx.outputs['Color'], bs.inputs['Base Color']); Lk.new(tx.outputs['Alpha'], bs.inputs['Alpha'])
    bs.inputs['Roughness'].default_value = 0.9; bs.inputs['Specular IOR Level'].default_value = 0.1
    Lk.new(tx.outputs['Color'], bs.inputs['Emission Color']); bs.inputs['Emission Strength'].default_value = 0.45   # mặt nhân vật không tối quá
    ob.data.materials.append(mat); ob['the'] = 1

# ---------- máy quay ----------
cam = bpy.data.cameras.new('cam'); cam.sensor_fit = 'VERTICAL'; cam.angle_y = math.radians(D['cam']['fov']); cam.clip_end = 3000
co = bpy.data.objects.new('cam', cam); co.matrix_world = C3 @ ma3(D['cam']['mw']); sc.collection.objects.link(co); sc.camera = co
dof = D.get('dof') or {}
if dof.get('cinf', 0) > 0.5:
    cam.dof.use_dof = True; cam.dof.focus_distance = dof['focus']; cam.dof.aperture_fstop = max(1.2, 24 / dof['cinf'])

# ---------- ánh sáng ----------
L = D['L']; sd = Vector(D['sunDir']); sd = Vector((sd.x, -sd.z, sd.y)).normalized()
sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 5.0 * (L.get('sunI', 3) / 3.4); sun.color = hexc(L['sun'])[:3]; sun.angle = math.radians(3)
so = bpy.data.objects.new('sun', sun); so.rotation_euler = sd.to_track_quat('Z', 'Y').to_euler(); sc.collection.objects.link(so)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; N = w.node_tree.nodes; Lk = w.node_tree.links; bg = N['Background']
tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); Lk.new(tc.outputs['Generated'], sp.inputs[0])
cr = N.new('ShaderNodeValToRGB'); e = cr.color_ramp.elements
e[0].position = 0.0; e[0].color = hexc(L['skyHor']); e[1].position = 0.55; e[1].color = hexc(L['skyTop'])
mid = e.new(0.18); mid.color = hexc(L.get('skyMid') or L['skyHor'])
Lk.new(sp.outputs['Z'], cr.inputs[0]); Lk.new(cr.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = 0.7

# ---------- render ----------
r = sc.render; r.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = MAU; sc.cycles.use_denoising = True
sc.cycles.max_bounces = 4; sc.cycles.diffuse_bounces = 1; sc.cycles.glossy_bounces = 2; sc.cycles.transparent_max_bounces = 16
r.resolution_x = RONG; r.resolution_y = RONG * 16 // 9; r.film_transparent = False
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'Medium High Contrast'
# viền mực
r.use_freestyle = True; r.line_thickness_mode = 'ABSOLUTE'; r.line_thickness = 1.6 * RONG / 1080 * 2
vl = sc.view_layers[0]; fs = vl.freestyle_settings; ls = fs.linesets[0] if fs.linesets else fs.linesets.new('ls')
ls.select_by_visibility = True; ls.select_by_edge_types = True; ls.select_silhouette = True; ls.select_border = False; ls.select_crease = False; ls.select_external_contour = True
ls.select_by_collection = True; ls.collection = KM; ls.collection_negation = 'EXCLUSIVE'
fs.crease_angle = math.radians(140); ls.linestyle = ls.linestyle or bpy.data.linestyles.new('muc'); ls.linestyle.color = (0.03, 0.02, 0.035); ls.linestyle.thickness = 1.6 * RONG / 1080 * 2
# sương xa: lớp mist trộn màu sương trong compositor
vl.use_pass_mist = True; w.mist_settings.start = L['fogNear']; w.mist_settings.depth = max(10, L['fogFar'] - L['fogNear']); w.mist_settings.falloff = 'QUADRATIC'
sc.use_nodes = True; ct = sc.node_tree; CN = ct.nodes; CL = ct.links; CN.clear()
rl = CN.new('CompositorNodeRLayers'); mx = CN.new('CompositorNodeMixRGB'); mx.inputs[2].default_value = hexc(L['fog'])
mr = CN.new('CompositorNodeMath'); mr.operation = 'MULTIPLY'; mr.inputs[1].default_value = 0.85
CL.new(rl.outputs['Mist'], mr.inputs[0]); CL.new(mr.outputs[0], mx.inputs[0]); CL.new(rl.outputs['Image'], mx.inputs[1])
oc = CN.new('CompositorNodeComposite'); CL.new(mx.outputs[0], oc.inputs[0])
r.filepath = os.path.abspath(OUT); r.image_settings.file_format = 'PNG'
bpy.ops.render.render(write_still=True)
print('XONG', OUT)
