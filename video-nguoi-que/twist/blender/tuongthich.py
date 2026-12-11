# Chạy được cả Blender 4.x (máy chủ) lẫn 5.x (Mac): viền mực trong compositor + chọn thiết bị render.
# Nạp bằng exec(open(...tuongthich.py).read()) trong phim11.py / ho12.py.
# Biến môi trường TMXK_GPU=METAL (hoặc CUDA/OPTIX/HIP) thì render bằng GPU, mặc định CPU.
import bpy, os

def thiet_bi(sc):
    loai = os.environ.get('TMXK_GPU', '').upper()
    sc.cycles.device = 'CPU'
    if not loai: return
    try:
        p = bpy.context.preferences.addons['cycles'].preferences
        p.compute_device_type = loai; p.get_devices()
        co = False
        for d in p.devices:
            d.use = d.type == loai; co = co or d.use
        if co: sc.cycles.device = 'GPU'
    except Exception as e:
        print('Không bật được GPU', loai, e)

def vien_muc(sc, muc=(0.03, 0.025, 0.04, 1), bao_hoa=None, khu_rang=False):
    """Viền mực: Sobel trên độ sâu (log) và hướng mặt, trộn màu mực lên ảnh. bao_hoa: tăng độ rực (vd 1.3).
    khu_rang: làm mượt mặt nạ viền bằng nút Anti-Aliasing (SMAA) để nét không răng cưa (pass Z/Normal không được khử răng cưa)."""
    moi = bpy.app.version >= (5, 0, 0)
    if moi:
        nt = bpy.data.node_groups.new('vien_muc', 'CompositorNodeTree'); sc.compositing_node_group = nt
        nt.interface.new_socket(name='Image', in_out='OUTPUT', socket_type='NodeSocketColor')
    else:
        sc.use_nodes = True; nt = sc.node_tree
    N = nt.nodes; L = nt.links; N.clear()

    def toan(phep, b=None):
        n = N.new('ShaderNodeMath' if moi else 'CompositorNodeMath'); n.operation = phep
        if b is not None: n.inputs[1].default_value = b
        return n
    def khoang(a, b, c, d):
        n = N.new('ShaderNodeMapRange' if moi else 'CompositorNodeMapRange')
        for i, v in zip((1, 2, 3, 4), (a, b, c, d)): n.inputs[i].default_value = v
        if moi: n.clamp = True
        else: n.use_clamp = True
        return n
    def sobel():
        n = N.new('CompositorNodeFilter')
        if moi: n.inputs['Type'].default_value = 'Sobel'
        else: n.filter_type = 'SOBEL'
        return n

    rl = N.new('CompositorNodeRLayers')
    lg = toan('LOGARITHM', 2.718); L.new(rl.outputs['Depth'], lg.inputs[0])
    sd = sobel(); L.new(lg.outputs[0], sd.inputs['Image'])
    bd = N.new('CompositorNodeRGBToBW'); L.new(sd.outputs[0], bd.inputs[0])
    td = khoang(0.10, 0.30, 0, 1); L.new(bd.outputs[0], td.inputs[0])
    sn = sobel(); L.new(rl.outputs['Normal'], sn.inputs['Image'])
    bn = N.new('CompositorNodeRGBToBW'); L.new(sn.outputs[0], bn.inputs[0])
    tn = khoang(0.9, 1.8, 0, 0.85); L.new(bn.outputs[0], tn.inputs[0])
    mx = toan('MAXIMUM'); L.new(td.outputs[0], mx.inputs[0]); L.new(tn.outputs[0], mx.inputs[1])
    vien = mx.outputs[0]
    if khu_rang:
        try:
            aa = N.new('CompositorNodeAntiAliasing'); L.new(vien, aa.inputs[0]); vien = aa.outputs[0]
        except Exception as e: print('khong co nut AntiAliasing', e)
    anh = rl.outputs['Image']
    if bao_hoa:
        hs = N.new('CompositorNodeHueSat'); hs.inputs['Saturation'].default_value = bao_hoa; L.new(anh, hs.inputs['Image']); anh = hs.outputs[0]
    if moi:
        mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'
        vA, vB, ra = mix.inputs[6], mix.inputs[7], mix.outputs[2]
        out = N.new('NodeGroupOutput'); dich = out.inputs[0]
    else:
        mix = N.new('CompositorNodeMixRGB'); vA, vB, ra = mix.inputs[1], mix.inputs[2], mix.outputs[0]
        out = N.new('CompositorNodeComposite'); dich = out.inputs[0]
    vB.default_value = muc
    L.new(vien, mix.inputs[0]); L.new(anh, vA); L.new(ra, dich)
