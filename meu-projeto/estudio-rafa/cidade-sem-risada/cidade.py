import sys, os, math, time, json, random; sys.path.insert(0, '/root/cidade')
import bpy, mathutils
bpy.ops.wm.read_factory_settings(use_empty=True)
from av import Av, M, rbox, img_shirt, stone_setup, set_stone
import rua
R = math.radians; FPS = 24; V3 = mathutils.Vector
W_ = json.load(open('/root/cidade/work/words.json')); ST = {}; EN = {}; VZ = {}
for w in W_: ST.setdefault(w['seg'], w['inicio']); EN[w['seg']] = w['fim']; VZ[w['seg']] = w['v']
NS = max(ST) + 1; B = [0.0] + [ST[i] - 0.03 for i in range(1, NS)] + [W_[-1]['fim'] + 1.6]; TOTAL = B[-1]
OUT = os.environ.get('OUT', '/root/cidade/fr'); os.makedirs(OUT, exist_ok=True)
S = bpy.context.scene
rua.construir(); rua.luz()
# praca: pedestal da estatua (x=-7)
rbox('pedestal', (1.9, 1.9, 1.0), (-7, 2.6, 0.65), M('pedPedra', '#b8b4ac', 0.8), 0.06)
rbox('pedestalTopo', (2.2, 2.2, 0.2), (-7, 2.6, 1.2), M('pedPedra', '#b8b4ac', 0.8), 0.05)
rafa = Av('rafa', expr='serio')
leo = Av('leo', hair='#6b3e1f', hstyle='curto', pants='#2f3440', expr='malicia', shirt_mat=img_shirt('leo_xadrez', '/root/cidade/tx/xadrez.png'))
est = Av('estatua', skin='#9c9a95', shirt='#8f8d88', pants='#85837e', hair='#7d7b76', hstyle='curto', expr='risada')
for o in est.root.children_recursive:
    for sl in getattr(o, 'material_slots', []):
        if sl.material and 'Principled BSDF' in sl.material.node_tree.nodes: sl.material.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.85
est.place(-7, 2.6, 1.3, 0); est.arms(30, 25, 35, 20); est.head(-12, 0, 0)
STONE = stone_setup(leo.mats)
# banana
ban = bpy.data.objects.new('banana', None); bpy.context.collection.objects.link(ban)
for i in range(5):
    a = (i - 2) * 0.28
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.13, location=(math.sin(a) * 0.55, 0, 0.13 + (1 - math.cos(a)) * 0.55)); o = bpy.context.object; o.scale = (1.4, 1, 1)
    o.data.materials.append(M('banAm', '#ffd21f', 0.35)); [setattr(p, 'use_smooth', True) for p in o.data.polygons]; o.parent = ban
# pombo
pombo = bpy.data.objects.new('pombo', None); bpy.context.collection.objects.link(pombo)
def pp(fn, nm, *a, mat=None, sc=(1, 1, 1), **k):
    fn(*a, **k); o = bpy.context.object; o.scale = sc; o.data.materials.append(mat); o.parent = pombo; [setattr(p, 'use_smooth', True) for p in o.data.polygons]; return o
pp(bpy.ops.mesh.primitive_uv_sphere_add, 'pc', radius=0.28, location=(0, 0, 0.25), mat=M('pombo', '#8a93a6', 0.6), sc=(0.8, 1.2, 0.8))
pp(bpy.ops.mesh.primitive_uv_sphere_add, 'ph', radius=0.16, location=(0, -0.3, 0.5), mat=M('pomboH', '#6f7a90', 0.5))
pp(bpy.ops.mesh.primitive_cone_add, 'pb', radius1=0.05, depth=0.14, location=(0, -0.47, 0.5), rotation=(R(90), 0, 0), mat=M('bico', '#ff9f1c', 0.4))
asaL = pp(bpy.ops.mesh.primitive_cube_add, 'aL', size=1, location=(0.25, 0, 0.32), mat=M('pombo', '#8a93a6', 0.6), sc=(0.5, 0.35, 0.05))
for sx in (-1, 1): pp(bpy.ops.mesh.primitive_uv_sphere_add, 'pe', radius=0.04, location=(sx * 0.07, -0.42, 0.55), mat=M('olhoP', '#111111', 0.3))
S.render.resolution_x = int(720 * int(os.environ.get('RES', 100)) / 100); S.render.resolution_y = int(1280 * int(os.environ.get('RES', 100)) / 100)
S.cycles.samples = int(os.environ.get('SAMPLES', 12)); S.cycles.use_denoising = True; S.render.use_persistent_data = True
S.cycles.max_bounces = 4; S.cycles.diffuse_bounces = 2; S.cycles.glossy_bounces = 2; S.cycles.transparent_max_bounces = 2
bpy.ops.object.camera_add(); cam = bpy.context.object; S.camera = cam
def ez(x): x = max(0, min(1, x)); return x * x * (3 - 2 * x)
def lp(a, b, k): return a + (b - a) * k
def look(p, t, lens=35, fob=None, fst=1.2, shake=0.0, tt=0.0):
    p = V3(p); t = V3(t)
    if shake:
        p += V3((math.sin(tt * 37) * 0.6 + math.sin(tt * 23) * 0.4, 0, math.cos(tt * 31) * 0.5)) * shake
    cam.location = p; cam.rotation_euler = (t - p).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = lens
    cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = fst
    if fob is not None: cam.data.dof.focus_distance = (V3(fob) - p).length
    else: cam.data.dof.focus_distance = (t - p).length
def camv(t, T, p0, t0, p1, t1, lens=35, fob=None, fst=1.2, shake=0.0, tg=0):
    k = ez(t / max(T, 0.01)); look([lp(a, b, k) for a, b in zip(p0, p1)], [lp(a, b, k) for a, b in zip(t0, t1)], lens, fob, fst, shake, tg)
def falando(seg, tg):
    return any(w['seg'] == seg and w['inicio'] - 0.03 <= tg <= w['fim'] for w in W_)
def put(av, x, y, rz, expr, tg, fala_seg=None, z=0.15):
    av.place(x, y, z, rz, True); av.arms(0, 6, 0, 6); av.legs(0); av.head(0, 0, 0)
    random.seed(hash(av.nm) % 100 + int(tg * 3)); pisca = (tg * 10 + hash(av.nm) % 7) % 37 < 1.4
    suf = ''
    if fala_seg is not None and falando(fala_seg, tg) and int(tg * 11) % 2 == 0: suf = '_f'
    if pisca and expr != 'risada': suf += 'p' if suf else '_p'
    av.face(expr + suf)
    # respiracao
    av.J['torso'].location.z = 2.45 + 0.015 * math.sin(tg * 3)
    return av
def hide_all():
    for a in (rafa, leo): a.place(0, -300, -50, 0, False)
    ban.location = (0, -300, -50); pombo.location = (0, -300, -50); set_stone(STONE, 0.0)
HEAD = lambda av: av.J['head'].matrix_world.translation + V3((0, 0, 0.9))
X0 = 2.0  # ponto principal na calcada
def rosto_cam(av, t, T, dist=(3.0, 2.4), lado=0.35, lens=32, fst=0.9, shake=0, tg=0, dz=0.0):
    bpy.context.view_layer.update(); h = HEAD(av)
    camv(t, T, (h.x + lado, h.y - dist[0], h.z + 0.1 + dz), (h.x, h.y, h.z - 0.05), (h.x + lado * 0.6, h.y - dist[1], h.z + 0.05 + dz), (h.x, h.y, h.z - 0.05), lens, h, fst, shake, tg)
def c0(t, T, tg):
    put(rafa, X0, 0.6, 0, 'bravo', tg, 0); rafa.head(4 * math.sin(tg * 2), 3 * math.sin(tg * 1.3)); rosto_cam(rafa, t, T, (3.4, 2.6), 0.45)
def c1(t, T, tg):
    put(rafa, X0, 0.6, -70, 'serio', tg)
    pombo.location = (-7, 2.55, 5.35 + 0.03 * abs(math.sin(tg * 6))); pombo.rotation_euler = (0, 0, R(20 * math.sin(tg)))
    camv(t, T, (-4.2, -4.6, 2.6), (-7, 2.6, 3.6), (-5.0, -3.4, 2.4), (-7, 2.6, 3.8), 30, (-7, 2.6, 3.6), 2.0)
def c2(t, T, tg):
    a = put(rafa, X0, 0.6, 0, 'serio', tg, 2); a.head(-5, 6 * math.sin(tg)); 
    bpy.context.view_layer.update(); h = HEAD(rafa)
    camv(t, T, (h.x - 1.2, h.y - 3.8, h.z - 0.3), (h.x, h.y, h.z - 0.6), (h.x - 0.6, h.y - 3.0, h.z - 0.2), (h.x, h.y, h.z - 0.5), 30, h, 1.2)
def c3(t, T, tg):
    k = ez((t - 0.1) / 1.2); a = put(leo, lp(X0 + 3.5, X0 + 1.9, k), 0.6, -20, 'malicia', tg); a.legs(25 * math.sin(tg * 9) * (1 - k)); a.head(0, 10 * k)
    put(rafa, X0 - 0.4, 0.4, 15, 'serio', tg)
    bpy.context.view_layer.update(); h = HEAD(leo)
    camv(t, T, (h.x + 1.0, h.y - 3.4, h.z), (h.x, h.y, h.z - 0.1), (h.x + 0.6, h.y - 2.7, h.z), (h.x, h.y, h.z - 0.1), 32, h, 1.0)
def c4(t, T, tg):
    a = put(leo, X0 + 1.9, 0.6, -20, 'malicia', tg, 4); a.arms(70, 0, 0, 6); a.head(6, 8 * math.sin(tg * 2)); rosto_cam(leo, t, T, (3.4, 2.8), 0.4)
def c5(t, T, tg):
    a = put(leo, X0 + 1.9, 0.6, -20, 'careta', tg); a.arms(120, 30, 120, 30); a.head(0, 0, 12 * math.sin(tg * 7)); rosto_cam(leo, t, T, (3.3, 2.7), 0.2, lens=30)
def c6(t, T, tg):
    put(rafa, X0, 0.6, 0, 'segura', tg); rosto_cam(rafa, t, T, (3.1, 2.6), 0.1, shake=0.025, tg=tg)
def c7(t, T, tg):
    k = ez((t - 0.55) / 0.45); w = ez(t / 0.6)
    a = put(leo, X0 + lp(3.8, 2.3, w), 0.6, -90, 'malicia' if t < 0.6 else 'chocado', tg); a.legs(28 * math.sin(tg * 10) * (1 - w) + 60 * k)
    ban.location = (X0 + 2.2 + 0.6 * k, 0.6, 0.15 + 0.5 * math.sin(math.pi * k)); ban.rotation_euler = (0, R(300 * k), R(30))
    a.root.rotation_euler = (R(-82 * k), 0, R(-90)); a.root.location.z = 0.15 + 0.7 * math.sin(math.pi * min(1, k * 1.3)) + 0.25 * k
    a.arms(160 * k, 30, 160 * k, 30)
    camv(t, T, (X0 + 3.4, -6.4, 2.0), (X0 + 3.2, 0.6, 1.3), (X0 + 3.6, -5.8, 1.6), (X0 + 3.8, 0.6, 0.9), 26, (X0 + 3.2, 0.6, 1.3), 2.8)
def c8(t, T, tg):
    put(rafa, X0, 0.6, 0, 'tenso', tg); rafa.head(0, 0, 3 * math.sin(tg * 40)); rosto_cam(rafa, t, T, (3.0, 2.4), -0.2, shake=0.035, tg=tg)
def c9(t, T, tg):
    a = put(leo, X0 + 1.9, 0.6, -20, 'malicia', tg, 9); a.arms(0, 6, 150, 10 if t < 1.6 else 6); a.head(-4, 6 * math.sin(tg * 1.5))
    rosto_cam(leo, t, T, (3.2, 2.6), -0.4)
def c10(t, T, tg):
    put(rafa, X0, 0.6, 0, 'segura', tg); rafa.head(0, 0, 4 * math.sin(tg * 50)); rosto_cam(rafa, t, T, (2.8, 2.2), 0.0, shake=0.05, tg=tg)
def c11(t, T, tg):
    a = put(leo, X0 + 1.9, 0.6, -20, 'feliz', tg, 11); a.arms(95, 40, 95, 40); a.head(-6, 0); rosto_cam(leo, t, T, (3.4, 2.8), 0.3)
def c12(t, T, tg):
    put(rafa, X0, 0.6, 10, 'tedio', tg); a = put(leo, X0 + 1.9, 0.6, -20, 'feliz', tg); a.arms(95, 40, 95, 40)
    camv(t, T, (X0 + 1.0, -5.2, 3.6), (X0 + 1.0, 0.6, 3.3), (X0 + 1.0, -5.6, 3.6), (X0 + 1.0, 0.6, 3.3), 30, (X0 + 1.0, 0.6, 3.6), 2.0)
def c13(t, T, tg):
    a = put(leo, X0 + 1.9, 0.6, -20, 'risada', tg); a.arms(60 + 15 * math.sin(tg * 14), 20, 60 + 15 * math.sin(tg * 14 + 1), 20); a.head(-12 + 6 * math.sin(tg * 16), 0)
    a.J['torso'].rotation_euler = (R(-6 + 4 * math.sin(tg * 16)), 0, 0); rosto_cam(leo, t, T, (3.4, 2.8), 0.3)
def c14(t, T, tg):
    k = ez((t - 0.15) / 0.8); a = put(leo, X0 + 1.9, 0.6, -20, 'risada', tg); a.arms(60, 20, 60, 20); a.head(-12, 0)
    a.J['torso'].rotation_euler = (R(-6), 0, 0); set_stone(STONE, k)
    bpy.context.view_layer.update(); h = HEAD(leo)
    camv(t, T, (h.x + 0.6, h.y - 3.4, h.z - 0.4), (h.x, h.y, h.z - 0.7), (h.x + 0.4, h.y - 2.6, h.z - 0.2), (h.x, h.y, h.z - 0.4), 30, h, 1.2, 0.02 * (1 - k), tg)
def c15(t, T, tg):
    a = put(leo, X0 + 1.9, 0.6, -20, 'risada', tg); a.face('risada'); a.arms(60, 20, 60, 20); a.head(-12, 0); a.J['torso'].rotation_euler = (R(-6), 0, 0); a.J['torso'].location.z = 2.45; set_stone(STONE, 1.0)
    put(rafa, X0 - 0.2, 0.2, 25, 'tedio', tg)
    bpy.context.view_layer.update(); h = HEAD(leo); k = ez((t - 0.5) / 0.8)
    pombo.location = (h.x + lp(2.5, 0, k), h.y + lp(-1, 0, k), h.z + 0.75 + lp(2, 0, k)); pombo.rotation_euler = (0, 0, R(lp(-60, 10, k)))
    camv(t, T, (X0 + 1.0, -5.4, 3.2), (X0 + 1.0, 0.6, 3.6), (X0 + 1.0, -4.6, 3.3), (X0 + 1.2, 0.6, 3.8), 30, (X0 + 1.0, 0.6, 3.6), 2.0)
def c16(t, T, tg):
    a = put(leo, X0 + 1.9, 0.6, -20, 'risada', tg); a.face('risada'); a.arms(60, 20, 60, 20); a.head(-12, 0); a.J['torso'].rotation_euler = (R(-6), 0, 0); a.J['torso'].location.z = 2.45; set_stone(STONE, 1.0)
    bpy.context.view_layer.update(); h = HEAD(leo); pombo.location = (h.x, h.y, h.z + 0.75); pombo.rotation_euler = (0, 0, R(10))
    put(rafa, X0, 0.6, 0, 'malicia', tg, 16); rafa.head(0, 0, 6); rosto_cam(rafa, t, T, (3.3, 2.7), -0.5)
CENAS = [c0, c1, c2, c3, c4, c5, c6, c7, c8, c9, c10, c11, c12, c13, c14, c15, c16]
def quadro(fi):
    tg = fi / FPS; i = max(k for k in range(NS) if B[k] <= tg) if tg < TOTAL else NS - 1
    hide_all(); T = B[i + 1] - B[i]; CENAS[i](tg - B[i], T, tg)
if __name__ == '__main__':
    import argparse; ap = argparse.ArgumentParser(); ap.add_argument('--part', default='0/1'); ap.add_argument('--mids', type=int, default=0); a = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])
    fr = list(range(int(TOTAL * FPS)))
    if a.mids: fr = [int((B[k] + (B[k + 1] - B[k]) * 0.6) * FPS) for k in range(NS)]
    if os.environ.get('ONLY'): fr = [fr[int(i)] for i in os.environ['ONLY'].split(',')]
    pk, pn = map(int, a.part.split('/')); fr = fr[pk::pn]
    if pn > 1: S.render.threads_mode = 'FIXED'; S.render.threads = max(1, 4 // pn)
    for f in fr:
        fn = f'{OUT}/f_{f:04d}.png'
        if os.path.exists(fn): continue
        t0 = time.time(); quadro(f); S.render.filepath = fn; bpy.ops.render.render(write_still=True); print('FR', f, round(time.time() - t0, 1), flush=True)
