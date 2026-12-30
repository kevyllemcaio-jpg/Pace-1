import sys, os, math, time, json, random; sys.path.insert(0, '/root/cidade')
import bpy, bmesh, mathutils
bpy.ops.wm.read_factory_settings(use_empty=True)
from av import Av, M, rbox
import rua
R = math.radians; FPS = 24; V3 = mathutils.Vector
W_ = json.load(open('/root/blocos/work/words.json')); ST = {}; EN = {}
for w in W_: ST.setdefault(w['seg'], w['inicio']); EN[w['seg']] = w['fim']
NS = max(ST) + 1; B = [0.0] + [ST[i] - 0.03 for i in range(1, NS)] + [W_[-1]['fim'] + 1.6]; TOTAL = B[-1]
OUT = os.environ.get('OUT', '/root/blocos/fr'); os.makedirs(OUT, exist_ok=True)
S = bpy.context.scene
rua.luz()
S.view_settings.exposure = -0.3
_nt = S.world.node_tree; _bg = _nt.nodes['Background']; _out = [n for n in _nt.nodes if n.type == 'OUTPUT_WORLD'][0]
_lp = _nt.nodes.new('ShaderNodeLightPath'); _b2 = _nt.nodes.new('ShaderNodeBackground'); _mx = _nt.nodes.new('ShaderNodeMixShader')
_gr = _nt.nodes.new('ShaderNodeTexGradient'); _gr.gradient_type = 'LINEAR'; _tc = _nt.nodes.new('ShaderNodeTexCoord'); _mp = _nt.nodes.new('ShaderNodeMapping'); _mp.inputs['Rotation'].default_value = (0, R(-90), 0)
_cr = _nt.nodes.new('ShaderNodeValToRGB'); _cr.color_ramp.elements[0].color = (0.62, 0.8, 1.0, 1); _cr.color_ramp.elements[1].color = (0.18, 0.45, 0.95, 1); _cr.color_ramp.elements[1].position = 0.35
_sz = _nt.nodes.new('ShaderNodeSeparateXYZ'); _nt.links.new(_tc.outputs['Generated'], _sz.inputs[0]); _nt.links.new(_sz.outputs['Z'], _cr.inputs[0]); _nt.links.new(_cr.outputs[0], _b2.inputs[0]); _b2.inputs[1].default_value = 1.3
_nt.links.new(_bg.outputs[0], _mx.inputs[1]); _nt.links.new(_b2.outputs[0], _mx.inputs[2]); _nt.links.new(_lp.outputs['Is Camera Ray'], _mx.inputs[0]); _nt.links.new(_mx.outputs[0], _out.inputs[0])
for _o in bpy.data.objects:
    if _o.type == 'LIGHT' and _o.data.type == 'SUN': _o.data.energy = 2.2
    if _o.type == 'LIGHT' and _o.data.type == 'AREA' and _o.data.energy == 450: _o.data.energy = 250
bpy.ops.object.light_add(type='AREA', location=(4, 12, 9), rotation=(R(-55), 0, R(180))); _rim = bpy.context.object; _rim.data.energy = 1100; _rim.data.size = 8; _rim.data.color = (1, 0.9, 0.78)
BS = 1.6
def pixmat(name, rough=0.8, emit=0.0):
    if name in bpy.data.materials: return bpy.data.materials[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; N = m.node_tree.nodes; b = N['Principled BSDF']
    t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'/root/blocos/tx/{name}.png'); t.interpolation = 'Closest'
    m.node_tree.links.new(t.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough
    if emit: m.node_tree.links.new(t.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = emit
    return m
MATS = ['grama_topo', 'grama_lado', 'terra', 'pedra', 'tronco_lado', 'tronco_topo', 'folhas']
def altura(i, j):
    r = math.hypot(i - 1, j - 2)
    if r < 10: return 0
    h = 1.6 * math.sin(i * 0.35) + 1.3 * math.cos(j * 0.4 + i * 0.15) + (r - 10) * 0.28
    return max(0, int(round(h)))
def mundo(cratera=False):
    random.seed(5); bl = {}
    for i in range(-24, 26):
        for j in range(-9, 32):
            h = altura(i, j)
            for k in range(-3, h + 1):
                bl[(i, j, k)] = 'grama' if k == h else ('terra' if k > h - 3 else 'pedra')
    random.seed(9)
    for (ti, tj) in [(-9, 9), (10, 12), (-15, 4), (16, 6), (-4, 16), (6, 20), (-18, 14), (19, 17), (12, -4), (-13, -3)]:
        h = altura(ti, tj); th = random.randint(3, 5)
        for k in range(1, th + 1): bl[(ti, tj, h + k)] = 'tronco'
        for di in range(-2, 3):
            for dj in range(-2, 3):
                for dk in range(th - 1, th + 2):
                    if abs(di) + abs(dj) + max(0, dk - th) * 2 <= 3 and (di, dj) != (0, 0) or dk > th:
                        if (abs(di) == 2 and abs(dj) == 2): continue
                        bl.setdefault((ti + di, tj + dj, h + dk), 'folhas')
    if cratera:
        for i in range(1, 5):
            for j in range(-2, 2):
                for k in range(-2, 1): bl.pop((i, j, k), None)
    me = bpy.data.meshes.new('mundo'); bm = bmesh.new(); uv = bm.loops.layers.uv.new()
    dirs = [((0, 0, 1), 'topo'), ((0, 0, -1), 'baixo'), ((1, 0, 0), 'l'), ((-1, 0, 0), 'l'), ((0, 1, 0), 'l'), ((0, -1, 0), 'l')]
    for (i, j, k), t in bl.items():
        for (dx, dy, dz), kind in dirs:
            n = bl.get((i + dx, j + dy, k + dz))
            if n and not (n == 'folhas' and t != 'folhas'): continue
            if kind == 'baixo' and k == -3: continue
            c = V3((i * BS, j * BS, (k - 0.5) * BS)); nn = V3((dx, dy, dz))
            a = V3((0, 0, 1)) if dz == 0 else V3((1, 0, 0)); b = nn.cross(a)
            if dz == 0: a, b = nn.cross(V3((0, 0, 1))), V3((0, 0, 1))
            ps = [c + (nn + a * sa + b * sb) * BS / 2 for sa, sb in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
            vs = [bm.verts.new(p) for p in ps]
            f = bm.faces.new(vs)
            if f.normal.dot(nn) < 0: f.normal_flip()
            if t == 'grama': mi = 0 if kind == 'topo' else (2 if kind == 'baixo' else 1)
            elif t == 'terra': mi = 2
            elif t == 'pedra': mi = 3
            elif t == 'tronco': mi = 5 if kind in ('topo', 'baixo') else 4
            else: mi = 6
            f.material_index = mi
            for lp_, (u, v) in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): lp_[uv].uv = (u, v)
    bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('mundo', me); bpy.context.collection.objects.link(o)
    for m in MATS: o.data.materials.append(pixmat(m, 0.85 if m != 'folhas' else 0.7))
    return o
T1 = mundo(False); T2 = mundo(True); T2.name = 'mundo_cratera'
# nuvens
random.seed(4)
for n in range(0):
    x = random.uniform(-40, 40); y = random.uniform(25, 60); z = random.uniform(26, 34)
    for p in range(random.randint(2, 4)):
        rbox(f'nuv{n}_{p}', (random.choice([4.8, 6.4, 8.0]), random.choice([3.2, 4.8]), 1.6), (x + p * 2.4, y + random.uniform(-1.6, 1.6), z), M('nuvem', '#ffffff', 0.9), 0.0)
# bloco de ouro
GX, GY = 3 * BS, 0.0
ouro = rbox('ouro', (BS, BS, BS), (GX, GY, BS / 2), pixmat('ouro', 0.3, 0.25), 0.0)
OURO_M = [pixmat('ouro', 0.3, 0.25), pixmat('ouro_r1', 0.3, 0.25), pixmat('ouro_r2', 0.3, 0.25)]
deb = []
for d in range(26):
    o = rbox(f'deb{d}', (0.32, 0.32, 0.32), (0, -300, -50), pixmat('ouro', 0.3, 0.3) if d % 3 else pixmat('grama_lado'), 0.0); deb.append(o)
rafa = Av('rafa', expr='serio')
# picareta na mao direita
pic = bpy.data.objects.new('picareta', None); bpy.context.collection.objects.link(pic); pic.parent = rafa.J['armR']; pic.location = (0, -0.1, -1.65)
def pk(nm, sz, loc, col):
    o = rbox(nm, sz, loc, M(nm + 'm', col, 0.5), 0.02); o.parent = pic; return o
pk('pic_cabo', (0.16, 0.16, 2.4), (0, 0, 0.6), '#8a5a2b')
for s_ in (-1, 1):
    pk(f'pic_l{s_}', (0.9, 0.2, 0.22), (s_ * 0.5, 0, 1.75), '#5ec8e8'); pk(f'pic_p{s_}', (0.4, 0.2, 0.2), (s_ * 1.05, 0, 1.6), '#5ec8e8')
ovo_mao = bpy.data.objects.new('ovo_mao', None); bpy.context.collection.objects.link(ovo_mao); ovo_mao.parent = rafa.J['armL']; ovo_mao.location = (0, -0.3, -1.7)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.42, location=(0, 0, 0)); o = bpy.context.object; o.scale = (0.8, 0.8, 1.0); o.data.materials.append(M('ovo', '#fff4dc', 0.4)); o.parent = ovo_mao; [setattr(p, 'use_smooth', True) for p in o.data.polygons]
# galinha gigante (bloco)
def galinha(nm):
    r = bpy.data.objects.new(nm, None); bpy.context.collection.objects.link(r)
    def b(n, sz, loc, col, rough=0.75):
        o = rbox(f'{nm}_{n}', sz, loc, M('gal_' + n.rstrip('LR0123'), col, rough), 0.06); o.parent = r; return o
    b('corpo', (4.2, 5.6, 3.8), (0, 0.4, 4.6), '#f4f4f0'); b('rabo', (2.6, 1.2, 1.8), (0, 3.4, 6.0), '#ececE6')
    b('cab', (2.4, 2.2, 2.8), (0, -2.3, 7.4), '#f7f7f3')
    b('bico', (1.6, 1.2, 0.8), (0, -3.9, 7.4), '#ffaa1c', 0.5); b('barb', (0.8, 0.5, 1.0), (0, -3.6, 6.55), '#e8323c', 0.5); b('crista', (0.6, 1.4, 0.9), (0, -2.3, 9.2), '#e8323c', 0.5)
    for sx in (-1, 1):
        b(f'olhoB{"L" if sx > 0 else "R"}', (0.55, 0.12, 0.7), (sx * 0.75, -3.42, 8.05), '#ffffff', 0.3); b(f'olho{"L" if sx > 0 else "R"}', (0.3, 0.14, 0.45), (sx * 0.75, -3.46, 8.0), '#111111', 0.3)
        b(f'asa{"L" if sx > 0 else "R"}', (0.5, 3.6, 2.4), (sx * 2.3, 0.6, 4.8), '#e6e6e0')
        b(f'perna{"L" if sx > 0 else "R"}', (0.45, 0.45, 2.8), (sx * 1.0, 0.4, 1.4), '#ffaa1c', 0.5); b(f'pe{"L" if sx > 0 else "R"}', (1.0, 1.4, 0.3), (sx * 1.0, -0.1, 0.15), '#ffaa1c', 0.5)
    return r
gal = galinha('gal'); gal2 = galinha('gal2'); bando = [galinha(f'b{i}') for i in range(8)]
POS_B = [(-12, 9, 0.8, 30), (13, 7, 0.9, -30), (-6, 15, 0.7, 10), (9, 16, 0.75, -15), (-17, 3, 0.85, 50), (18, 1, 0.8, -50), (0, 22, 0.7, 0), (-22, 12, 0.7, 20)]
ovo = bpy.data.objects.new('ovo', None); bpy.context.collection.objects.link(ovo)
for nm, zc in (('ovoB', -1), ('ovoT', 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=1.5, location=(0, 0, 0)); o = bpy.context.object
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z * zc < -0.05], context='VERTS'); bm.to_mesh(o.data); bm.free()
    o.scale = (1, 1, 1.35); o.name = nm; o.data.materials.append(M('ovo', '#fff4dc', 0.4)); o.parent = ovo; [setattr(p, 'use_smooth', True) for p in o.data.polygons]
    sd = o.modifiers.new('s', 'SOLIDIFY'); sd.thickness = 0.1
ovoT = bpy.data.objects['ovoT']
S.render.resolution_x = int(720 * int(os.environ.get('RES', 100)) / 100); S.render.resolution_y = int(1280 * int(os.environ.get('RES', 100)) / 100)
S.cycles.samples = int(os.environ.get('SAMPLES', 12)); S.cycles.adaptive_threshold = 0.02; S.cycles.use_denoising = True; S.render.use_persistent_data = True
S.cycles.max_bounces = 4; S.cycles.diffuse_bounces = 2; S.cycles.glossy_bounces = 2; S.cycles.transparent_max_bounces = 2
bpy.ops.object.camera_add(); cam = bpy.context.object; S.camera = cam
def ez(x): x = max(0, min(1, x)); return x * x * (3 - 2 * x)
def lp(a, b, k): return a + (b - a) * k
def look(p, t, lens=35, fob=None, fst=1.2, shake=0.0, tt=0.0):
    p = V3(p); t = V3(t)
    if shake: p += V3((math.sin(tt * 37) * 0.6 + math.sin(tt * 23) * 0.4, 0, math.cos(tt * 31) * 0.5)) * shake
    cam.location = p; cam.rotation_euler = (t - p).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = lens
    cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = fst; cam.data.dof.focus_distance = ((V3(fob) if fob is not None else t) - p).length
def camv(t, T, p0, t0, p1, t1, lens=35, fob=None, fst=1.2, shake=0.0, tg=0):
    k = ez(t / max(T, 0.01)); look([lp(a, b, k) for a, b in zip(p0, p1)], [lp(a, b, k) for a, b in zip(t0, t1)], lens, fob, fst, shake, tg)
def falando(seg, tg): return any(w['seg'] == seg and w['inicio'] - 0.03 <= tg <= w['fim'] for w in W_)
def put(av, x, y, rz, expr, tg, fala_seg=None, z=0.0):
    av.place(x, y, z, rz, True); av.arms(0, 6, 0, 6); av.legs(0); av.head(0, 0, 0)
    pisca = (tg * 10 + 3) % 37 < 1.4; suf = ''
    if fala_seg is not None and falando(fala_seg, tg) and int(tg * 11) % 2 == 0: suf = '_f'
    if pisca and expr != 'risada': suf += 'p' if suf else '_p'
    av.face(expr + suf); av.J['torso'].location.z = 2.45 + 0.015 * math.sin(tg * 3)
    return av
FORA = (0, -300, -50)
def vis(o, on):
    o.hide_render = not on
    for c in o.children_recursive: c.hide_render = not on
def hide_all():
    rafa.place(*FORA, 0, False); vis(pic, False); vis(ovo_mao, False)
    for g in [gal, gal2] + bando: g.location = FORA; g.scale = (1, 1, 1); g.rotation_euler = (0, 0, 0)
    ovo.location = FORA; ovoT.location = (0, 0, 0); ovoT.rotation_euler = (0, 0, 0)
    for d in deb: d.location = FORA
    vis(T1, True); vis(T2, False); ouro.location = (GX, GY, BS / 2); ouro.data.materials[0] = OURO_M[0]; ouro.hide_render = False
HEAD = lambda av: av.J['head'].matrix_world.translation + V3((0, 0, 0.9))
def rosto_cam(av, t, T, dist=(3.0, 2.4), lado=0.35, lens=32, fst=0.9, shake=0, tg=0, dz=0.0):
    bpy.context.view_layer.update(); h = HEAD(av)
    camv(t, T, (h.x + lado, h.y - dist[0], h.z + 0.1 + dz), (h.x, h.y, h.z - 0.05), (h.x + lado * 0.6, h.y - dist[1], h.z + 0.05 + dz), (h.x, h.y, h.z - 0.05), lens, h, fst, shake, tg)
RX = GX - 2.5
def golpe(t, th=0.35):  # angulo do braco: levanta e desce
    if t < th: return lp(40, 175, ez(t / th))
    return lp(175, 55, ez((t - th) / 0.12))
def com_pic(): vis(pic, True)
def burst(t, n=26, pw=1.0):
    random.seed(11)
    for d in deb:
        vx, vy, vz = random.uniform(-3, 3) * pw, random.uniform(-3, 1.5) * pw, random.uniform(3, 7) * pw
        d.location = (GX + vx * t, GY + vy * t, BS / 2 + vz * t - 6 * t * t) if t >= 0 else FORA; d.rotation_euler = (t * vx * 3, t * vy * 3, 0)
def galpose(g, x, y, s, rz, tg, bob=True, ph=0):
    g.location = (x, y, 0); g.scale = (s, s, s); g.rotation_euler = (0, 0, R(rz) + (R(6) * math.sin(tg * 2 + ph) if bob else 0))
def c0(t, T, tg):
    put(rafa, RX - 4.5, 3.0, 90, 'feliz', tg); com_pic()
    camv(t, T, (GX - 1.2, -6.5, 1.8), (GX, GY, 1.2), (GX - 0.6, -4.0, 1.6), (GX, GY, 1.0), 30, (GX, GY, 0.8), 1.4)
def c1(t, T, tg):
    k = ez(t / 1.6); a = put(rafa, lp(RX - 4.0, RX, k), 0, 55, 'feliz', tg); com_pic(); a.legs(25 * math.sin(tg * 9) * (1 - k)); a.arms(10, 6, 20, 6)
    camv(t, T, (RX + 0.5, -9.5, 3.2), (RX - 0.5, 0, 2.6), (RX + 1.5, -8.5, 3.0), (RX + 1.2, 0, 2.4), 30, (RX, 0, 2.6), 2.2)
def c2(t, T, tg):
    a = put(rafa, RX, 0, 15, 'chocado' if t < 0.4 else 'feliz', tg, 2); com_pic(); a.arms(40, 20, 30, 6); a.head(-6, 0); rosto_cam(rafa, t, T, (4.0, 3.5), 0.6)
def hit(t, T, tg, stage, perto=False):
    a = put(rafa, RX, 0, 90, 'tenso', tg); com_pic(); a.arms(0, 6, golpe(t), 4)
    if t > 0.47: ouro.data.materials[0] = OURO_M[min(2, stage + 1)] if stage < 2 else OURO_M[2]
    else: ouro.data.materials[0] = OURO_M[stage]
    return a
def c3(t, T, tg):
    hit(t, T, tg, 0); sh = 0.03 * max(0, 1 - abs(t - 0.5) * 6)
    camv(t, T, (RX + 1.3, -9.0, 2.6), (RX + 1.3, 0, 2.2), (RX + 1.3, -8.4, 2.6), (RX + 1.3, 0, 2.2), 30, (GX, 0, 1.0), 1.6, sh, tg)
def c4(t, T, tg):
    hit(t, T, tg, 1); sh = 0.03 * max(0, 1 - abs(t - 0.5) * 6)
    look((GX - 0.5, -3.4, 1.4), (GX, GY, 0.8), 32, (GX, GY - 0.8, 0.8), 1.4, sh, tg)
def c5(t, T, tg):
    hit(t, T, tg, 2)
    if t > 0.47: ouro.hide_render = True; burst(t - 0.47)
    sh = 0.05 * max(0, 1 - abs(t - 0.5) * 4)
    camv(t, T, (RX + 1.3, -9.0, 2.6), (RX + 1.3, 0, 2.0), (RX + 1.3, -9.8, 2.8), (RX + 1.3, 0, 2.0), 28, (GX, 0, 1.0), 2.0, sh, tg)
def c6(t, T, tg):
    ouro.hide_render = True; a = put(rafa, RX, 0, 40, 'chocado', tg); com_pic(); a.arms(30, 40, 60, 30); a.root.rotation_euler.y = R(3 * math.sin(tg * 40))
    look((RX + 1.5, -12, 6.5), (RX + 1.5, 0, 1.8), 28, (RX, 0, 2), 3.0, 0.12, tg)
def c7(t, T, tg):
    ouro.hide_render = True; a = put(rafa, RX, 0, 20, 'tenso', tg, 7); com_pic(); a.head(0, 0, 3 * math.sin(tg * 35)); rosto_cam(rafa, t, T, (3.3, 2.7), 0.4, shake=0.03, tg=tg)
GCX, GCY = 4 * BS, -0.8
def c8(t, T, tg):
    ouro.hide_render = True; vis(T1, False); vis(T2, True); k = ez(t / 1.6)
    galpose(gal, GCX, GCY, 1, 0, tg, False); gal.location.z = lp(-10.5, 0, k)
    a = put(rafa, -3.5, -2.0, 30, 'chocado', tg); com_pic(); a.head(25, 0); a.arms(60, 40, 60, 40)
    look((-1.0, -14.0, 1.2), (GCX - 1.5, GCY, 6.0), 22, (GCX, GCY, 6), 4.0, 0.03 * (1 - k), tg)
def c9(t, T, tg):
    ouro.hide_render = True; vis(T1, False); vis(T2, True); galpose(gal, GCX, GCY, 1, 0, tg)
    a = put(rafa, -3.5, -2.0, 30, 'feliz', tg, 9); com_pic(); a.head(15, 0); rosto_cam(rafa, t, T, (4.0, 3.5), 0.5, dz=-0.3)
def c10(t, T, tg):
    ouro.hide_render = True; vis(T1, False); vis(T2, True); sq = math.sin(min(1, t / 0.8) * math.pi)
    galpose(gal, GCX, GCY, 1, -75, tg, False); gal.scale = (1, 1, 1 - 0.15 * sq); k = ez((t - 0.6) / 0.5)
    ovo.location = (GCX + 0.4 + lp(0, 3.4, k), GCY + 0.0, lp(4.0, 2.0, k)); ovo.rotation_euler = (0, R(lp(60, 0, k)), 0)
    look((GCX + 2.2, -24.0, 5.0), (GCX + 2.0, GCY, 4.4), 30, (GCX + 1.5, GCY, 4), 3.0)
def c11(t, T, tg):
    ouro.hide_render = True; vis(T1, False); vis(T2, True); galpose(gal, GCX, GCY, 1, -75, tg)
    ex, ey = GCX + 3.8, GCY; ovo.location = (ex, ey, 2.0); w = math.sin(tg * 25) * R(8) * (t < 1.0)
    ovo.rotation_euler = (0, w, 0); kc = ez((t - 1.0) / 0.4)
    ovoT.location = (lp(0, 1.4, kc), 0, lp(0, 2.8, kc)); ovoT.rotation_euler = (0, R(70 * kc), 0)
    if t > 1.0: galpose(gal2, ex, ey, lp(0.15, 0.85, ez((t - 1.0) / 0.5)), -10, tg)
    look((ex - 2.0, -20.0, 4.6), (ex - 1.2, ey, 4.0), 30, (ex, ey, 3), 3.0, 0.02 * max(0, 1 - abs(t - 1.1) * 4), tg)
def c12(t, T, tg):
    vis(T1, False); vis(T2, True); ouro.hide_render = True
    a = put(rafa, -3.5, -2.0, 30, 'chocado', tg, 12); com_pic(); a.arms(170, 30, 170, 30); a.head(0, 0, 5 * math.sin(tg * 40)); rosto_cam(rafa, t, T, (3.0, 2.4), -0.3, shake=0.05, tg=tg)
def bando_todo(tg):
    galpose(gal, GCX, GCY + 2, 1, -20, tg); galpose(gal2, GCX + 6, GCY + 6, 0.85, 20, tg, True, 1)
    for i, (bx, by, s, rz) in enumerate(POS_B): galpose(bando[i], bx * BS / 1.6 + 0.0, by, s, rz, tg, True, i)
def c13(t, T, tg):
    vis(T1, False); vis(T2, True); ouro.hide_render = True; bando_todo(tg)
    a = put(rafa, 0, -4.5, 0, 'tedio', tg); vis(ovo_mao, True); a.arms(75, 10, 0, 6)
    camv(t, T, (0.5, -22, 12), (0, 4, 3.5), (0.5, -16.5, 7), (0, -2, 3.2), 28, (0, -4.5, 3), 5.0)
def c14(t, T, tg):
    vis(T1, False); vis(T2, True); ouro.hide_render = True; bando_todo(tg)
    a = put(rafa, 0, -4.5, 0, 'malicia', tg); vis(ovo_mao, True); a.arms(75, 10, 0, 6); a.head(0, 0, 6); rosto_cam(rafa, t, T, (4.2, 3.8), -0.8, fst=2.0)
CENAS = [c0, c1, c2, c3, c4, c5, c6, c7, c8, c9, c10, c11, c12, c13, c14]
def quadro(fi):
    tg = fi / FPS; i = max(k for k in range(NS) if B[k] <= tg) if tg < TOTAL else NS - 1
    hide_all(); T = B[i + 1] - B[i]; CENAS[i](tg - B[i], T, tg)
if __name__ == '__main__':
    import argparse; ap = argparse.ArgumentParser(); ap.add_argument('--part', default='0/1'); ap.add_argument('--mids', type=int, default=0); a = ap.parse_args(sys.argv[1:])
    fr = list(range(int(TOTAL * FPS)))
    if a.mids: fr = [int((B[k] + (B[k + 1] - B[k]) * 0.6) * FPS) for k in range(NS)]
    if os.environ.get('ONLY'): fr = [fr[int(i)] for i in os.environ['ONLY'].split(',')]
    pk_, pn = map(int, a.part.split('/')); fr = fr[pk_::pn]
    if pn > 1: S.render.threads_mode = 'FIXED'; S.render.threads = max(1, 4 // pn)
    for f in fr:
        fn = f'{OUT}/f_{f:04d}.png'
        if os.path.exists(fn): continue
        t0 = time.time(); quadro(f); S.render.filepath = fn; bpy.ops.render.render(write_still=True); print('FR', f, round(time.time() - t0, 1), flush=True)
