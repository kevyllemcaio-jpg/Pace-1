import sys, os, math, time, json, random; sys.path.insert(0, '/root/cidade')
import bpy, mathutils
bpy.ops.wm.read_factory_settings(use_empty=True)
from av import Av, M, rbox, img_shirt, stone_setup, set_stone
import rua
R = math.radians; FPS = 24; V3 = mathutils.Vector
W_ = json.load(open('/root/flutua/work/words.json')); ST = {}; EN = {}; VZ = {}
for w in W_: ST.setdefault(w['seg'], w['inicio']); EN[w['seg']] = w['fim']; VZ[w['seg']] = w['v']
NS = max(ST) + 1; B = [0.0] + [ST[i] - 0.03 for i in range(1, NS)] + [W_[-1]['fim'] + 1.6]; TOTAL = B[-1]
OUT = os.environ.get('OUT', '/root/flutua/fr'); os.makedirs(OUT, exist_ok=True)
S = bpy.context.scene
rua.construir(); rua.luz()
bpy.ops.object.light_add(type='AREA', location=(4, 9, 7), rotation=(R(-55), 0, R(180))); _rim = bpy.context.object; _rim.data.energy = 900; _rim.data.size = 6; _rim.data.color = (1, 0.88, 0.75)

rafa = Av('rafa', expr='serio')
leo = Av('leo', hair='#6b3e1f', hstyle='curto', pants='#2f3440', expr='Smalicia', shirt_mat=img_shirt('leo_xadrez', '/root/cidade/tx/xadrez.png'))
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
asas = [pp(bpy.ops.mesh.primitive_cube_add, 'a', size=1, location=(sx * 0.25, 0, 0.32), mat=M('pombo', '#8a93a6', 0.6), sc=(0.5, 0.35, 0.05)) for sx in (-1, 1)]
for sx in (-1, 1): pp(bpy.ops.mesh.primitive_uv_sphere_add, 'pe', radius=0.04, location=(sx * 0.07, -0.42, 0.55), mat=M('olhoP', '#111111', 0.3))
for sx in (-1, 1):  # sobrancelha brava
    pp(bpy.ops.mesh.primitive_cube_add, 'ps', size=1, location=(sx * 0.07, -0.43, 0.6), rotation=(0, R(-25 * sx), 0), mat=M('olhoP', '#111111', 0.3), sc=(0.09, 0.02, 0.025))
X0 = 2.0
# mesa com prato vazio (o bolo sumiu)
MX, MY = X0 - 1.9, 0.9
bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.75, depth=0.1, location=(MX, MY, 1.55)); bpy.context.object.data.materials.append(M('mesa', '#ffffff', 0.4))
bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.07, depth=1.4, location=(MX, MY, 0.85)); bpy.context.object.data.materials.append(M('poste', '#2c3340', 0.4))
bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.42, depth=0.04, location=(MX, MY - 0.1, 1.62)); bpy.context.object.data.materials.append(M('prato', '#ff8fb1', 0.3, coat=0.5))
random.seed(3)
for i in range(9):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=random.uniform(0.025, 0.05), location=(MX + random.uniform(-0.25, 0.25), MY - 0.1 + random.uniform(-0.25, 0.25), 1.66)); bpy.context.object.data.materials.append(M('migalha', '#6b3518', 0.6))
bpy.ops.mesh.primitive_cube_add(size=1, location=(MX + 0.2, MY - 0.15, 1.66), rotation=(0, 0, R(30))); g = bpy.context.object; g.scale = (0.4, 0.04, 0.02); g.data.materials.append(M('garfo', '#d9dde3', 0.2))
# lata de lixo grande
LX, LY = X0 + 4.6, 1.2
bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=1.15, depth=2.5, end_fill_type='NOTHING', location=(LX, LY, 1.4)); lata = bpy.context.object
sd = lata.modifiers.new('s', 'SOLIDIFY'); sd.thickness = 0.08; lata.data.materials.append(M('lata', '#2f9e44', 0.35, coat=0.3)); [setattr(p, 'use_smooth', True) for p in lata.data.polygons]
for zz in (0.6, 1.4, 2.2):
    bpy.ops.mesh.primitive_torus_add(major_radius=1.2, minor_radius=0.05, location=(LX, LY, zz)); bpy.context.object.data.materials.append(M('lataAro', '#237a35', 0.35))
bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=1.1, depth=0.05, location=(LX, LY, 2.1)); bpy.context.object.data.materials.append(M('lixoD', '#2b2b2b', 0.9))
bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=1.22, depth=0.12, location=(LX + 1.5, LY + 0.3, 0.3), rotation=(R(70), 0, R(20))); tampa = bpy.context.object; tampa.data.materials.append(M('lataAro', '#237a35', 0.35))

S.render.resolution_x = int(720 * int(os.environ.get('RES', 100)) / 100); S.render.resolution_y = int(1280 * int(os.environ.get('RES', 100)) / 100)
S.cycles.samples = int(os.environ.get('SAMPLES', 12)); S.cycles.adaptive_threshold = 0.02; S.cycles.denoiser = 'OPENIMAGEDENOISE'; S.cycles.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; S.cycles.use_denoising = True; S.render.use_persistent_data = True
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
    if pisca and expr not in ('risada',): suf += 'p' if suf else '_p'
    av.face(expr + suf)
    # respiracao
    av.J['torso'].location.z = 2.45 + 0.015 * math.sin(tg * 3)
    return av
def hide_all():
    for a in (rafa, leo): a.place(0, -300, -50, 0, False)
    ban.location = (0, -300, -50); pombo.location = (0, -300, -50); ban.scale = (1, 1, 1)
    for w in asas: w.rotation_euler = (0, 0, 0)
HEAD = lambda av: av.J['head'].matrix_world.translation + V3((0, 0, 0.9))
def rosto_cam(av, t, T, dist=(3.0, 2.4), lado=0.35, lens=32, fst=0.9, shake=0, tg=0, dz=0.0):
    bpy.context.view_layer.update(); h = HEAD(av)
    camv(t, T, (h.x + lado, h.y - dist[0], h.z + 0.1 + dz), (h.x, h.y, h.z - 0.05), (h.x + lado * 0.6, h.y - dist[1], h.z + 0.05 + dz), (h.x, h.y, h.z - 0.05), lens, h, fst, shake, tg)

def flut(av, z, tg, amp=1.0):
    av.root.location.z = z + 0.08 * math.sin(tg * 3.5) * amp; av.legs(22 * math.sin(tg * 9) * amp)
LEOX = X0 + 1.9
def c0(t, T, tg):  # gancho: Leo flutuando, perneando
    a = put(leo, LEOX, 0.6, -15, 'Schocado', tg); flut(a, 2.2 + 0.3 * t, tg); a.arms(150 + 15 * math.sin(tg * 8), 30, 150 + 15 * math.sin(tg * 8 + 2), 30)
    put(rafa, X0 - 0.6, 0.3, 30, 'chocado', tg); rafa.head(18, 10)
    bpy.context.view_layer.update(); h = HEAD(leo)
    camv(t, T, (h.x + 1.4, h.y - 7.5, 1.0), (h.x, h.y, h.z - 1.2), (h.x + 0.9, h.y - 6.2, 0.9), (h.x, h.y, h.z - 0.9), 28, h, 2.0)
def c1(t, T, tg):
    a = put(rafa, X0, 0.6, 0, 'serio', tg); a.head(6 * abs(math.sin(tg * 4)) if t > 1.6 else 0, 0); rosto_cam(rafa, t, T, (3.4, 2.7), 0.45)
def c2(t, T, tg):
    camv(t, T, (MX + 0.3, MY - 2.4, 2.7), (MX, MY - 0.1, 1.6), (MX + 0.2, MY - 3.2, 2.9), (MX, MY - 0.1, 1.7), 30, (MX, MY, 1.6), 1.4)
def c3(t, T, tg):
    a = put(rafa, X0, 0.6, -15, 'bravo', tg, 3); a.arms(0, 6, 80, 10); a.head(0, -8); rosto_cam(rafa, t, T, (3.3, 2.7), -0.4, shake=0.01, tg=tg)
def c4(t, T, tg):
    a = put(leo, LEOX, 0.6, -20, 'Sfeliz', tg, 4); a.arms(60, 10, 0, 6); a.head(-4, 6 * math.sin(tg * 2)); rosto_cam(leo, t, T, (3.4, 2.8), 0.4)
def c5(t, T, tg):
    k = ez((t - 0.3) / 1.2); a = put(leo, LEOX, 0.6, -20, 'Schocado', tg); a.root.location.z = 0.15 + 0.7 * k; a.legs(18 * math.sin(tg * 9) * k); a.arms(25 * k, 30 * k, 25 * k, 30 * k)
    camv(t, T, (LEOX + 0.8, -3.6, 0.6), (LEOX, 0.6, 0.6), (LEOX + 0.6, -3.9, 1.2), (LEOX, 0.6, 1.6), 30, (LEOX, 0.6, 1.0), 1.6)
def c6(t, T, tg):
    a = put(rafa, X0, 0.6, -15, 'malicia', tg, 6); a.arms(0, 6, 85, 5); a.head(-6, -6); rosto_cam(rafa, t, T, (3.3, 2.7), -0.3)
def c7(t, T, tg):
    a = put(leo, LEOX, 0.6, -20, 'Sfeliz', tg, 7); flut(a, 0.85, tg, 0.4); a.arms(0, 6, 120, 25); a.head(0, 0, -8); rosto_cam(leo, t, T, (3.2, 2.6), 0.3)
def c8(t, T, tg):
    k = ez((t - 0.2) / 1.2); a = put(leo, LEOX, 0.6, -20, 'Schocado', tg); flut(a, lp(0.85, 2.1, k), tg); a.arms(140, 25, 140, 25)
    r = put(rafa, X0 - 0.2, 0.4, 25, 'malicia', tg); r.head(lp(0, 22, k), 12); r.arms(0, 6, 0, 6)
    camv(t, T, (X0 + 1.0, -6.6, 2.6), (X0 + 1.0, 0.6, 3.4), (X0 + 1.0, -6.0, 2.8), (X0 + 1.0, 0.6, 4.2), 28, (X0 + 1.0, 0.6, 3.8), 2.2)
def c9(t, T, tg):
    a = put(leo, LEOX, 0.6, -20, 'Stenso', tg, 9); flut(a, 2.1, tg, 0.5); a.arms(0, 8, 100, 60); a.head(0, 15 * math.sin(tg * 2))
    rosto_cam(leo, t, T, (3.4, 2.8), -0.35)
def c10(t, T, tg):
    a = put(leo, LEOX, 0.6, -20, 'Schocado', tg); flut(a, 2.1, tg, 0.5); a.arms(120, 30, 120, 30)
    bpy.context.view_layer.update(); h = HEAD(leo); k = ez(t / 0.7)
    bic = abs(math.sin(tg * 14)) * (t > 0.7)
    pombo.location = (h.x + lp(3, 0.1, k), h.y + lp(-2, 0, k), h.z + 0.72 + lp(2.5, 0, k)); pombo.rotation_euler = (R(-25 * bic), 0, R(lp(-70, 0, k)))
    for i, w in enumerate(asas): w.rotation_euler = (0, R((1 - k) * 50 * math.sin(tg * 30) * (1 if i else -1)), 0)
    a.head(-8 * bic, 0)
    camv(t, T, (h.x + 0.5, h.y - 3.6, h.z + 0.9), (h.x, h.y, h.z + 0.4), (h.x + 0.3, h.y - 3.0, h.z + 0.8), (h.x, h.y, h.z + 0.4), 30, h, 1.4, 0.01 * (t > 0.7), tg)
def c11(t, T, tg):
    k = ez(t / T); a = put(leo, lp(LEOX, LX, k), 0.6 + 0.6 * k, -20, 'Schocado', tg); flut(a, lp(2.1, 13.5, k ** 1.3), tg); a.arms(150, 30, 150, 30)
    put(rafa, X0 - 0.2, 0.4, 25, 'chocado', tg); rafa.head(30, 12)
    camv(t, T, (X0 + 0.6, -8.5, 0.8), (X0 + 1.6, 0.6, 5.0), (X0 + 0.8, -9.5, 0.8), (X0 + 2.2, 0.6, 9.5), 22, (X0 + 2.2, 0.6, 8.0), 4.0)
def c12(t, T, tg):
    a = put(rafa, X0, 0.6, 0, 'bravo', tg, 12); a.head(28, 0); a.arms(140, 40, 140, 40)
    bpy.context.view_layer.update(); h = HEAD(rafa)
    camv(t, T, (h.x + 0.4, h.y - 2.6, h.z - 1.6), (h.x, h.y, h.z + 0.2), (h.x + 0.3, h.y - 2.2, h.z - 1.4), (h.x, h.y, h.z + 0.2), 30, h, 1.0, 0.012, tg)
def c13(t, T, tg):
    a = put(leo, LX, 1.2, -20, 'Stenso', tg, 13); flut(a, 13.5, tg, 0.6); a.arms(160, 20, 160, 20); a.head(-12, 0); rosto_cam(leo, t, T, (3.5, 2.9), 0.4, shake=0.012, tg=tg)
def c14(t, T, tg):
    k = (t / T) ** 2; a = put(leo, LX, 1.2, -20, 'Schocado', tg); a.root.location.z = lp(13.5, 3.0, k); a.arms(170, 35, 170, 35); a.legs(10 * math.sin(tg * 20))
    bpy.context.view_layer.update(); h = HEAD(leo)
    look((LX - 1.5, -7.5, 1.0), (LX, 1.2, h.z - 1.0), 24, h, 4.0, 0.02, tg)
def c15(t, T, tg):
    k = ez(t / 0.35); a = put(leo, LX, LY, -20, 'Schocado' if t < 0.6 else 'Stenso', tg); a.root.location.z = lp(3.0, -0.55, k) - 0.12 * math.sin(min(1, max(0, (t - 0.35) / 0.25)) * math.pi)
    a.arms(175, 25, 175, 25)
    kb = ez((t - 0.7) / 0.6); bpy.context.view_layer.update(); h = HEAD(leo)
    ban.location = (lp(LX + 3.0, h.x, kb), h.y, h.z + 1.15 + 2.2 * math.sin(math.pi * kb * 0.5) * (1 - kb)); ban.rotation_euler = (0, R(360 * (1 - kb)), R(20)); ban.scale = (0.9, 0.9, 0.9)
    r = put(rafa, X0 + 2.0, -0.2, 25, 'chocado' if t < 0.9 else 'risada', tg); r.arms(0, 6, 0, 6)
    camv(t, T, (LX - 2.0, -7.6, 3.2), (LX - 1.4, LY, 3.0), (LX - 2.0, -7.2, 3.2), (LX - 1.4, LY, 3.2), 28, (LX - 1.0, LY, 3.0), 2.6, 0.03 * max(0, 1 - abs(t - 0.4) * 4), tg)
def c16(t, T, tg):
    a = put(leo, LX, LY, -20, 'Sfeliz', tg); a.root.location.z = -0.55; a.arms(175, 25, 175, 25)
    bpy.context.view_layer.update(); h = HEAD(leo); ban.location = (h.x, h.y, h.z + 1.15); ban.rotation_euler = (0, 0, R(20)); ban.scale = (0.9, 0.9, 0.9)
    r = put(rafa, X0 + 2.0, -0.2, -25, 'malicia', tg); r.head(0, 0, 6)
    bpy.context.view_layer.update(); hr = HEAD(rafa)
    camv(t, T, (hr.x - 1.3, hr.y - 4.4, hr.z + 0.3), (hr.x + 1.0, hr.y, hr.z - 0.1), (hr.x - 1.1, hr.y - 4.0, hr.z + 0.3), (hr.x + 1.0, hr.y, hr.z - 0.1), 30, hr, 2.2)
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
