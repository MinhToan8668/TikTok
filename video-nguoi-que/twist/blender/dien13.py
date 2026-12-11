"""Phim 13 "The Stolen Smile": vẽ ảnh nhân vật gốc (work/the13/), tranh/báo/áp phích (blender/tranh13.py) và diễn xuất từng khung
(work/seq13/). Chạy: python3 blender/dien13.py   (cần node + the.mjs, work/voice13.wav hoặc work/vang13.json)."""
import os, sys, json, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import dien, canh13

# ---------- ảnh gốc ----------
THE = {
    'peru_giau': ('peru', {'expr': 'smirk', 'R': 'hold', 'prop': 'giau', 'facing': 1, 'look': 0.3}),
    'peru_ngo': ('peru', {'expr': 'smirk', 'L': 'hip', 'R': 'eyes', 'facing': 1, 'look': 0.6}),
    'peru_nhac': ('peru', {'expr': 'grin', 'L': 'lift', 'R': 'lift', 'prop': 'nhac', 'look': 0.2}),
    'peru_ngoi': ('peru', {'expr': 'nervous', 'L': 'hip', 'R': 'cheek', 'facing': -1, 'look': -0.5}),
    'peru_cuoi': ('peru', {'expr': 'grin', 'L': 'hang', 'R': 'out', 'facing': -1, 'look': -0.5}),
    'peru_banh': ('peru', {'expr': 'grin', 'R': 'hold', 'prop': 'tranh', 'L': 'hip', 'facing': 1, 'look': 0.5}),
    'peru_bat': ('peru', {'expr': 'shock', 'L': 'up', 'R': 'up', 'look': 0.0}),
    'gac_chan': ('gac', {'expr': 'squint', 'L': 'cross', 'R': 'cross', 'facing': -1, 'look': -0.3}),
    'gac_nhun': ('gac', {'expr': 'smile', 'L': 'out', 'R': 'out', 'facing': 1, 'look': 0.4}),
    'gac_soc': ('gac', {'expr': 'shock', 'L': 'cheek', 'R': 'cheek', 'facing': 0}),
    'hoasi_di': ('hoasi', {'expr': 'happy', 'R': 'hold', 'prop': 'palette', 'facing': -1, 'look': -0.5}),
    'hoasi_soc': ('hoasi', {'expr': 'shock', 'L': 'cheek', 'R': 'hold', 'prop': 'palette', 'facing': -1, 'look': -0.4}),
    'canh_gac': ('canh', {'expr': 'stern', 'L': 'hip', 'R': 'hip', 'facing': 0}),
    'canh_hoi': ('canh', {'expr': 'stern', 'L': 'hip', 'R': 'point', 'facing': -1, 'look': -0.5}),
    'canh_go': ('canh', {'expr': 'stern', 'L': 'hip', 'R': 'point', 'facing': 1, 'look': 0.5}),
    'canh_di': ('canh', {'expr': 'neutral', 'back': True}),
    'apol_hoi': ('apol', {'expr': 'nervous', 'L': 'cheek', 'R': 'out', 'facing': 1, 'look': 0.4}),
    'pica_hoi': ('pica', {'expr': 'nervous', 'L': 'hang', 'R': 'out', 'facing': 1, 'look': 0.5}),
    'geri_xem': ('geri', {'expr': 'squint', 'L': 'hip', 'R': 'cheek', 'facing': -1, 'look': -0.5}),
    'geri_chi': ('geri', {'expr': 'stern', 'L': 'hip', 'R': 'point', 'facing': -1, 'look': -0.5}),
    'cara_bat': ('cara', {'expr': 'stern', 'L': 'hip', 'R': 'push', 'facing': 1, 'look': 0.5}),
    'cara_bat2': ('cara', {'expr': 'stern', 'L': 'push', 'R': 'hip', 'facing': -1, 'look': -0.5, 'seed': 5}),
    'doc_ong1': ('ong1', {'expr': 'shock', 'R': 'hold', 'prop': 'paper', 'facing': 1, 'look': 0.2}),
    'doc_ba2': ('ba2', {'expr': 'shock', 'R': 'hold', 'prop': 'paper', 'facing': -1, 'look': -0.2}),
    'bao_ruby': ('ruby', {'expr': 'laugh', 'L': 'hip', 'R': 'lift', 'prop': 'paper', 'facing': 1, 'look': 0.3}),
    'p_lisa': ('lisa', {'expr': 'smile', 'L': 'cross', 'R': 'cross', 'look': 0.15, 'lw': 0.5}),
    'p_lord': ('lord', {'expr': 'smirk', 'L': 'hip', 'R': 'hip', 'facing': 1, 'look': 0.3}),
    'p_mae': ('mae', {'expr': 'smile', 'L': 'cross', 'R': 'cross', 'facing': -1, 'look': -0.2}),
}
EXPR_A = ['neutral', 'smile', 'grin', 'happy']
DAM = ['ba1', 'ba2', 'ong1', 'ong2', 'mae', 'lord', 'lily', 'nina', 'owner', 'bill', 'jan', 'farmer', 'leo', 'sam', 'mia', 'ruby']
for i, w in enumerate(DAM):
    f = 1 if i % 2 else -1
    THE[f'dam_{w}_a'] = (w, {'expr': EXPR_A[i % 4], 'L': ['hang', 'hip', 'cross'][i % 3], 'R': ['hang', 'out', 'cross', 'hip'][i % 4], 'facing': f, 'look': 0.3 * f, 'seed': 3 + i % 4, 'lw': 0.55})
    THE[f'dam_{w}_b'] = (w, {'expr': ['dazed', 'shock', 'squint'][i % 3], 'L': ['hang', 'cheek', 'cross'][i % 3], 'R': 'hang', 'facing': -f, 'look': -0.2 * f, 'seed': 3 + i % 4, 'lw': 0.55})
    THE[f'dam_{w}_lung'] = (w, {'expr': 'neutral', 'back': True, 'seed': 3 + i % 4, 'lw': 0.55})
os.makedirs('work/the13', exist_ok=True)
json.dump([{'ten': k, 'who': w, 'o': o} for k, (w, o) in THE.items()], open('work/the13.json', 'w'))
if __name__ == '__main__':
    subprocess.run(['node', 'the.mjs', 'work/the13', 'work/the13.json'], check=True)
    subprocess.run([sys.executable, 'blender/tranh13.py'], check=True)

# ---------- diễn xuất ----------
TAY = {   # thêm cho từng (cảnh, ảnh); mọi diễn viên khác vẫn chớp mắt và có nét mảnh theo khoảng cách
    ('hook', 'peru_giau'): {'di': [(0.0, 2.6, 2.2)]},
    ('grin', 'peru_giau'): {'di': [(2.6, 4.5, 2.2)], 'nhip': [(3.3, {'expr': 'grin'})]},
    ('door', 'peru_giau'): {'di': [(17.55, 19.3, 2.4)], 'nhip': [(18.4, {'expr': 'grin'})]},
    ('heard', 'dam_ba1_a'): {'di': [(9.8, 11.25, 1.8)]},
    ('heard', 'dam_ong1_a'): {'di': [(9.8, 11.25, 1.8)], 'nhip': [(10.4, {'expr': 'squint'})]},
    ('monday', 'peru_ngo'): {'ngo': [(11.4, 13.0, -0.6, 0.6)], 'nhip': [(12.6, {'expr': 'grin'})]},
    ('lift', 'peru_nhac'): {'nhip': [(14.8, {'expr': 'happy'})]},
    ('slip', 'peru_giau'): {'ngo': [(16.4, 17.5, -0.7, 0.7)]},
    ('painter', 'hoasi_di'): {'di': [(19.3, 21.55, 2.0)]},
    ('hooks', 'hoasi_soc'): {'nhip': [(21.6, {'expr': 'dazed'}), (22.7, {'expr': 'shock'})]},
    ('guard', 'gac_nhun'): {'noi': [(25.5, 26.9)], 'nhip': [(24.6, {'expr': 'smirk'}), (25.5, {'expr': 'smile', 'headTilt': 6})]},
    ('guard', 'hoasi_soc'): {'nhip': [(25.6, {'expr': 'dazed'})]},
    ('closed', 'canh_gac'): {},
    ('paper', 'bao_ruby'): {'noi': [(37.5, 39.7)]},
    ('poet', 'canh_hoi'): {'noi': [(40.1, 41.2)]},
    ('poet', 'apol_hoi'): {'lap': [(40.0, 41.55, [{'headTilt': -4}, {'headTilt': 4}], 6)]},
    ('picasso', 'pica_hoi'): {'nhip': [(42.3, {'expr': 'shock'})]},
    ('attic', 'peru_ngoi'): {'ngo': [(46.2, 47.9, -0.7, 0.4)]},
    ('knock', 'canh_go'): {'lap': [(48.1, 49.5, [{'R': 'point', 'tilt': 3}, {'R': 'out', 'tilt': 0}], 4)]},
    ('knock', 'peru_cuoi'): {'nhip': [(48.6, {'expr': 'happy'})]},
    ('left', 'canh_di'): {'di': [(49.85, 50.65, 2.2)]},
    ('left', 'peru_cuoi'): {'nhip': [(50.1, {'expr': 'relief'})]},
    ('queue', 'dam_lily_a'): {'di': [(29.85, 31.95, 2.0)]},
    ('queue', 'dam_leo_a'): {'di': [(29.85, 31.95, 2.0)]},
    ('florence', 'peru_banh'): {'noi': [(51.6, 52.6)]},
    ('florence', 'geri_xem'): {'nhip': [(52.2, {'expr': 'shock'})]},
    ('caught', 'peru_bat'): {'lap': [(53.05, 54.5, [{'tilt': -4}, {'tilt': 4}], 4)]},
}
if __name__ == '__main__':
    shots, DIEN = {}, {}
    for sh in canh13.SHOTS:
        cast = [(t, sh['t0'], sh['t1']) for t, *_ in sh['cast']]; shots[sh['id']] = (sh['t0'], sh['t1'], cast)
        for t, x, y, cao, _ in sh['cast']:
            d = dict(TAY.get((sh['id'], t), {})); d['o'] = {**d.get('o', {}), 'lw': canh13.lw(sh, x, y, cao)}
            DIEN[(sh['id'], t)] = d
    # đám đông: mọi biến thể dam_* trong cảnh có người đông đều chớp mắt và nhúc nhích nhẹ (nghiêng đầu, nhún), mỗi biến thể một nhịp
    import random
    BIEN = [k for k in THE if k.startswith('dam_')]
    for sh in canh13.SHOTS:
        if not (sh['dam'] or sh['hang']): continue
        for k in BIEN:
            if (sh['id'], k) in DIEN: continue
            r = random.Random(f"{sh['id']}{k}"); a = r.choice([-3, -2, 2, 3])
            DIEN[(sh['id'], k)] = {'lap': [(sh['t0'], sh['t1'], [{'headTilt': 0}, {'headTilt': a, 'bob': 0.004}, {'headTilt': a * 0.5}, {'headTilt': -a * 0.6, 'bob': 0.006}], r.randint(9, 16))]}
            shots[sh['id']][2].append((k, sh['t0'], sh['t1']))
    dien.chay('13', DIEN, shots, K=1.4)
