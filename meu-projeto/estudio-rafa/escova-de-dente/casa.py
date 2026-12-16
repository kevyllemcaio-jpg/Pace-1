import sys, os, math, time, json; sys.path.insert(0, '/root/b3d')
import bpy
from lib import clear, mat, cube, cyl, sphere, empty, plane
from chars import img_mat
clear()
from chars2 import make
R = math.radians; FPS = 24
W_ = json.load(open('/root/escova/work/words.json')); ST = {}; EN = {}; VZ = {}
for w in W_: ST.setdefault(w['seg'], w['inicio']); EN[w['seg']] = w['fim']; VZ[w['seg']] = w['v']
NS = max(ST) + 1; B = [0.0] + [ST[i] - 0.03 for i in range(1, NS)] + [W_[-1]['fim'] + 1.6]; TOTAL = B[-1]
OUT = os.environ.get('OUT', '/root/escova/fr'); os.makedirs(OUT, exist_ok=True)
S = bpy.context.scene
def emis(n, c, s): return mat(n, c, 0.4, emit=c, es=s)
# ============ BANHEIRO (x=0)
cube('pisoB', (12, 12, 0.2), (0, 2, -0.1), mat('azulejoChao', '#f2f4f8', 0.4), 0)
for i in range(13):
    for j in range(13):
        if (i + j) % 2: cube(f'lajB{i}_{j}', (0.9, 0.9, 0.02), (-5.4 + i * 0.9, -3.4 + j * 0.9, 0.005), mat('azulejoAz', '#cfe6ff', 0.4), 0)
cube('paredeB', (12, 0.3, 7), (0, 5, 3.5), mat('paredeBan', '#8fd3ff', 0.6), 0)
cube('faixaB', (12, 0.32, 0.25), (0, 4.98, 2.2), mat('faixaBranca', '#ffffff', 0.4), 0)
cube('armario', (2.6, 0.6, 1.6), (0, 4.55, 4.2), mat('armarioB', '#ffffff', 0.4), 0.03)
for s in (-1, 1): sphere(f'puxB{s}', 0.07, (s * 0.25, 4.22, 4.2), mat('puxador', '#ffc533', 0.3))
cube('pia', (2.2, 1.2, 0.35), (0, 4.1, 2.35), mat('piaBranca', '#fbfbfd', 0.25), 0.08)
cube('piaPe', (0.7, 0.6, 2.2), (0, 4.4, 1.1), mat('piaBranca', '#fbfbfd', 0.25), 0.06)
cyl('torneira', 0.06, 0.5, (0, 4.45, 2.75), mat('cromo', '#c9cfd6', 0.2, 0.8), bevel=0); cube('bico', (0.08, 0.35, 0.08), (0, 4.3, 2.98), mat('cromo', '#c9cfd6', 0.2, 0.8), 0.02)
copo = cyl('copo', 0.2, 0.45, (0.75, 4.05, 2.75), mat('copoAm', '#ffd23f', 0.3), bevel=0.02)
ESC = {}
for k, (nm, c) in enumerate((('azul', '#1f7bff'), ('verde', '#22c55e'), ('rosa', '#ff5fb8'), ('vermelha', '#e63946'))):
    e = empty('esc_' + nm, (0.75 + (k - 1.5) * 0.08, 4.05, 3.0)); e.rotation_euler = (0, R((k - 1.5) * 10), 0)
    cyl(f'escCabo_{nm}', 0.035, 0.75, (0, 0, 0), mat('cabo' + nm, c, 0.3), e, bevel=0)
    cube(f'escCerda_{nm}', (0.08, 0.1, 0.18), (0, -0.05, 0.3), mat('cerda', '#ffffff', 0.7), 0.02, e)
    ESC[nm] = e
toalha = cube('toalha', (0.9, 0.12, 1.2), (-2.6, 4.82, 2.6), mat('toalhaRosa', '#ff9ec8', 0.9), 0.06)
farinha = [sphere(f'farinha{i}', 0.6 + (i % 3) * 0.2, (-1.2 + (i % 4) * 0.8, 1.6 + (i // 4) * 0.7, 0.02), mat('farinhaM', '#fffdf6', 0.9), scale=(1, 1, 0.04)) for i in range(12)]
pegadas = [plane(f'pegada{i}', (0.55, 0.55), (-0.6 + i * 0.55, 1.0 + i * 0.6, 0.05), img_mat('pegadaM', '/root/escova/tx/pegada.png', 0.6), rot=(0, 0, R(-35))) for i in range(3)]
saco = cube('sacoFarinha', (0.7, 0.45, 0.9), (0, 0, 0), mat('sacoF', '#f2e6c8', 0.9), 0.1)
cube('rotuloF', (0.5, 0.02, 0.4), (0, -0.23, 0.05), mat('rotuloAz', '#3a86ff', 0.5), 0.02, saco)
po = [sphere(f'po{i}', 0.05, (0, 0, -50), mat('farinhaM', '#fffdf6', 0.9)) for i in range(20)]
gotas = [sphere(f'gota{i}', 0.035, (0, 0, -50), mat('agua', '#7fd1ff', 0.05), scale=(1, 1, 1.4)) for i in range(4)]
gel = sphere('gelBolha', 0.07, (0, 0, -50), mat('gelM', '#3fd1ff', 0.05), scale=(1.2, 1, 0.8))
cafe = [cube(f'cheiro{i}', (0.04, 0.02, 0.25), (0, 0, -50), mat('cheiroM', '#7a4a2a', 0.8), 0.01) for i in range(3)]
# ============ QUARTO DA NINA (x=40)
X1 = 40
cube('pisoN', (12, 12, 0.2), (X1, 2, -0.1), mat('pisoRosa', '#ffd6e8', 0.6), 0); cube('paredeN', (12, 0.3, 7), (X1, 5, 3.5), mat('paredeLilas', '#c9a7ff', 0.7), 0)
cube('camaN', (3.2, 2.0, 0.7), (X1 + 2.8, 3.5, 0.45), mat('camaRosa', '#ff7eb6', 0.7), 0.1); cube('travN', (1.2, 0.7, 0.35), (X1 + 2.8, 4.1, 0.95), mat('travBranco', '#ffffff', 0.8), 0.12)
for i, c in enumerate(('#ffd23f', '#5ec7c2', '#ff6b9a')): sphere(f'estrela{i}', 0.25, (X1 - 3 + i * 1.6, 4.82, 4.6 + (i % 2) * 0.5), emis('estN' + c, c, 1.5), scale=(1, 0.2, 1))
boneca = empty('boneca', (0, 0, 0))
cube('bonCorpo', (0.28, 0.18, 0.4), (0, 0, 0), mat('bonVest', '#ff5fb8', 0.6), 0.04, boneca); sphere('bonCab', 0.17, (0, 0, 0.35), mat('bonPele', '#f6d7c3', 0.6), boneca)
cabBon = sphere('bonCabelo', 0.2, (0, 0.05, 0.42), mat('bonCabeloM', '#ffe14a', 0.15, 0.3, emit='#ffe14a', es=1.2), boneca, scale=(1.05, 1.05, 1.3))
brilho = [sphere(f'brilho{i}', 0.04, (0, 0, -50), emis('brilhoM', '#ffffff', 12)) for i in range(10)]
cube('pantufas', (0.6, 0.35, 0.18), (X1 - 1.6, 1.2, 0.09), mat('pantufaM', '#ff9ec8', 0.8), 0.06)
# ============ COZINHA (x=80)
X2 = 80
cube('pisoC', (12, 12, 0.2), (X2, 2, -0.1), mat('pisoMadeira', '#c98e5a', 0.6), 0); cube('paredeC', (12, 0.3, 7), (X2, 5, 3.5), mat('paredeAmarela', '#ffe08a', 0.7), 0)
cube('balcao', (6, 1.2, 1.8), (X2 + 1.5, 4.2, 0.9), mat('balcaoBranco', '#ffffff', 0.4), 0.05); cube('tampo', (6.1, 1.3, 0.12), (X2 + 1.5, 4.2, 1.86), mat('tampoAz', '#2b2d42', 0.3), 0.02)
cube('cafeteira', (0.7, 0.6, 1.0), (X2 + 2.6, 4.1, 2.4), mat('cafeteiraP', '#1d1d24', 0.3), 0.08); cube('jarra', (0.35, 0.35, 0.4), (X2 + 2.6, 3.8, 2.1), mat('jarraVidro', '#7a4a2a', 0.1), 0.04)
xic = empty('xicara', (0, 0, 0)); cyl('xicCorpo', 0.16, 0.25, (0, 0, 0), mat('xicBranca', '#ffffff', 0.3), xic, bevel=0.02); cyl('xicCafe', 0.14, 0.02, (0, 0, 0.12), mat('cafeM', '#4a2a14', 0.2), xic, bevel=0)
vapor = [sphere(f'vapor{i}', 0.07, (0, 0, -50), mat('vaporM', '#ffffff', 0.9)) for i in range(4)]
# ============ QUARTO DO LEO (x=120)
X3 = 120
cube('pisoL', (12, 12, 0.2), (X3, 2, -0.1), mat('pisoCinza', '#9aa5b1', 0.6), 0); cube('paredeL', (12, 0.3, 7), (X3, 5, 3.5), mat('paredeVerde', '#7ed6a8', 0.7), 0)
cube('estante', (2.2, 0.6, 3), (X3 - 2.6, 4.5, 1.5), mat('estanteM', '#2b2d42', 0.4), 0.04)
for i, c in enumerate(('#ff6b6b', '#ffd23f', '#3a86ff', '#ff9f1c')): cube(f'livroL{i}', (0.25, 0.4, 0.6), (X3 - 3.3 + i * 0.3, 4.3, 2.0), mat('lv' + c, c, 0.6), 0.02)
pote = empty('poteGel', (0, 0, 0)); cyl('poteCorpo', 0.15, 0.22, (0, 0, 0), mat('poteAz', '#3a86ff', 0.3), pote, bevel=0.02); cyl('poteTampa', 0.16, 0.06, (0, 0, 0.13), mat('poteBranco', '#ffffff', 0.3), pote, bevel=0.01)
# ============ PERSONAGENS
SPEC = {
 'rafa': dict(skin='#F1C9A5', top='#F7F7F7', top2='#E2E2E8', pants='#2D3B55', sole='#F2F2F2', hair='#1F7BFF', faces='rafa', quiff=1, spiky=1, nobolt=1, headsc=1.0),
 'leo': dict(skin='#E8B48A', top='#2E8B57', top2='#1f6b42', pants='#3a3f4f', sole='#2b2b2b', hair='#6B4226', faces='leo', short=1, nobolt=1, headsc=1.0),
 'nina': dict(skin='#F6D7C3', top='#3A86FF', top2='#2a6fe0', pants='#F6D7C3', socks='#FFFFFF', sole='#ff9ec8', hair='#FF6FB5', faces='nina', pigtails=1, skirt='/root/escova/tx/vestido.png', bow='#ffffff', nobolt=1, headsc=1.0),
 'pai': dict(skin='#D9A27E', top='#E63946', top2='#c42f3b', pants='#2B2D42', sole='#1d1d24', hair='#1B1212', faces='pai', short=1, nobolt=1, headsc=1.0)}
P = {k: make(k, v) for k, v in SPEC.items()}
xad = img_mat('xadrezM', '/root/escova/tx/xadrez.png', 0.7, alpha=False)
for nm in ('leo_torso', 'leo_armL', 'leo_armR'):
    o = bpy.data.objects.get(nm)
    if o: o.data.materials.clear(); o.data.materials.append(xad)
P['pai'].root.scale = (1.15, 1.15, 1.15)
# ============ estilo de jogo (cantos retos, plástico, luz clara)
for o in bpy.data.objects:
    if o.type == 'MESH':
        for m in o.modifiers:
            if m.type == 'BEVEL': m.width = min(m.width, 0.025); m.segments = 1
sun = bpy.data.objects.new('sol', bpy.data.lights.new('sol', 'SUN')); S.collection.objects.link(sun); sun.rotation_euler = (R(40), 0, R(-25)); sun.data.energy = 2.6; sun.data.angle = 0.02
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.8, 0.88, 1, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.55
for x in (0, X1, X2, X3):
    bpy.ops.object.light_add(type='AREA', location=(x + 2, -5, 5), rotation=(R(55), 0, R(20))); L = bpy.context.object; L.data.energy = 250; L.data.size = 4
bpy.ops.object.camera_add(); cam = bpy.context.object; S.camera = cam; tg = empty('tg'); c = cam.constraints.new('TRACK_TO'); c.target = tg
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = int(os.environ.get('SAMPLES', 5)); S.cycles.use_denoising = True; S.cycles.max_bounces = 2
S.render.resolution_x = 720; S.render.resolution_y = 1280; S.render.resolution_percentage = int(os.environ.get('RES', 100)); S.render.use_persistent_data = True
S.view_settings.view_transform = 'Standard'
# ============ utilidades
def ez(x): x = max(0, min(1, x)); return x * x * (3 - 2 * x)
def lp(a, b, t): return tuple(x + (y - x) * t for x, y in zip(a, b)) if isinstance(a, tuple) else a + (b - a) * t
SH = [0.0]
def camv(t, T, p0, l0, p1=None, l1=None, lens=32):
    k = ez(t / T); p = lp(p0, p1 or p0, k); l = lp(l0, l1 or l0, k); s = SH[0]
    cam.location = (p[0] + s * math.sin(t * 53), p[1], p[2] + s * math.cos(t * 47)); tg.location = l; cam.data.lens = lens
def arms(a, fL, sL, fR, sR): a.J['armL'].rotation_euler = (R(-fL), R(sL), 0); a.J['armR'].rotation_euler = (R(-fR), R(-sR), 0)
def head(a, x=0, y=0, z=0): a.J['head'].rotation_euler = (R(x), R(y), R(z))
def falando(seg, t_abs):
    for w in W_:
        if w['seg'] == seg and w['inicio'] - 0.02 <= t_abs <= w['fim']: return int((t_abs - w['inicio']) * 12) % 2 == 0
    return False
def put(nm, x, y, rz=0, expr='neutro', t=0, fala_seg=None, ta=0, scale=None):
    a = P[nm]; a.place(x, y, 0, rz); a.pose('normal'); head(a)
    if fala_seg is not None and falando(fala_seg, ta): expr = 'fala'
    elif expr in ('neutro', 'feliz', 'bravo', 'desconfiado') and ((t + hash(nm) % 5 * 0.4) % 2.8) < 0.1: expr = 'piscando'
    a.face(expr); a.root.location.z = 0.02 * math.sin(t * 2.4 + hash(nm) % 3)
    return a
def hide_all():
    for a in P.values(): a.place(0, -300, -50, 0, show=False)
    for o in po + gotas + brilho + vapor + cafe + [gel]: o.location = (0, -300, -50)
    for o in (saco, xic, pote, boneca) + tuple(ESC.values()):
        o.parent = None; o.scale = (1, 1, 1)
        for c_ in [o] + list(o.children_recursive): c_.hide_render = False
    saco.location = (0, -300, -50); xic.location = (0, -300, -50); pote.location = (0, -300, -50); boneca.location = (0, -300, -50)
    for f in farinha: f.hide_render = True
    for p in pegadas: p.hide_render = True
    SH[0] = 0
    for nm, e in ESC.items(): e.location = (0.75 + (list(ESC).index(nm) - 1.5) * 0.08, 4.05, 3.0); e.rotation_euler = (0, R((list(ESC).index(nm) - 1.5) * 10), 0)
def na_mao(e, a, lado='R', off=(0, -0.2, -1.05), rot=(0, 0, 0)):
    e.parent = a.J['arm' + lado]; e.location = off; e.rotation_euler = rot
def escova_mao(nm, a, rot=(R(90), 0, 0), lado='R'):
    na_mao(ESC[nm], a, lado, (0, -0.15, -1.1), rot); ESC[nm].scale = (2.2, 2.2, 1.9)
# ============ CENAS (seg -> função(t, T, ta))
def c0(t, T, ta):
    a = put('rafa', 0.2, 2.6, 0, 'bravo', t); arms(a, 0, 4, 95, -32); escova_mao('azul', a, (R(95), 0, 0))
    camv(t, T, (0.5, -1.9, 2.6), (0.4, 2.4, 2.25), (0.45, -1.0, 2.55), (0.4, 2.4, 2.3), 30)
def c1(t, T, ta):
    a = put('rafa', -0.5, 2.8, 15, 'desconfiado', t); arms(a, 0, 4, 0, 4)
    for i, g in enumerate(gotas): g.location = (0.75 + (i - 1.5) * 0.08 - 0.12, 4.0, 3.25 - ((t * 1.6 + i * 0.25) % 0.9))
    camv(t, T, (1.6, 1.0, 3.2), (0.7, 4.05, 3.0), (1.2, 2.0, 3.1), (0.72, 4.05, 3.05), 40)
def c2(t, T, ta):
    a = put('rafa', 0.0, 2.4, 0, 'desconfiado', t); arms(a, 60 + 15 * math.sin(t * 14), -30, 60 + 15 * math.sin(t * 14 + 2), -30)
    camv(t, T, (0.3, -1.2, 2.6), (0, 2.4, 2.4), (0.1, -0.2, 2.6), (0, 2.4, 2.5), 32)
def c3(t, T, ta):
    a = put('rafa', -1.6, 0.2, -60, 'feliz', t); arms(a, 0, 4, 70, 10); bpy.context.view_layer.update(); na_mao(saco, a, 'R', (0, -0.3, -1.0), (R(-40 - 20 * math.sin(t * 8)), 0, 0))
    n = int(len(farinha) * min(1, t / T * 1.3))
    for i, f in enumerate(farinha): f.hide_render = i >= n
    for i, p in enumerate(po): k = (t * 2 + i * 0.13) % 1; p.location = (saco.location.x + 0.3 + (i % 5) * 0.1, saco.location.y - 0.4, saco.location.z - 0.2 - k * 1.8)
    camv(t, T, (2.8, -3.8, 3.2), (-0.9, 0.8, 1.2), (2.4, -3.2, 3.6), (-0.7, 1.2, 1.0), 26)
def c4(t, T, ta):
    for f in farinha: f.hide_render = False
    for i, p in enumerate(pegadas): p.hide_render = False
    camv(t, T, (0.0, 0.4, 3.2), (0.0, 1.6, 0.0), (0.0, 1.0, 2.4), (0.0, 1.7, 0.0), 30)
def c5(t, T, ta):
    a = put('nina', X1 - 0.3, 2.2, -10, 'culpado', t, 5, ta); arms(a, 50, -10, 0, 4); bpy.context.view_layer.update(); na_mao(boneca, a, 'L', (0, -0.25, -1.0), (0, 0, 0))
    camv(t, T, (X1 + 0.2, -1.4, 2.3), (X1 - 0.3, 2.2, 2.2), (X1 + 0.1, -0.6, 2.4), (X1 - 0.3, 2.2, 2.3), 32)
def c6(t, T, ta):
    a = put('nina', X1 - 0.3, 2.2, -10, 'culpado', t); arms(a, 50, -10, 0, 4); bpy.context.view_layer.update(); na_mao(boneca, a, 'L', (0, -0.25, -1.0), (0, 0, 0))
    bpy.context.view_layer.update(); bw = boneca.matrix_world.translation.copy()
    for i, b in enumerate(brilho): ang = t * 3 + i * 0.63; b.location = (bw.x + 0.3 * math.cos(ang), bw.y - 0.2, bw.z + 0.4 + 0.25 * math.sin(ang * 1.3))
    camv(t, T, (bw.x + 0.6, bw.y - 3.0, bw.z + 0.7), (bw.x + 0.2, bw.y, bw.z + 0.3), (bw.x + 0.4, bw.y - 2.4, bw.z + 0.6), (bw.x + 0.2, bw.y, bw.z + 0.3), 32)
def c7(t, T, ta):
    a = put('rafa', 0.2, 2.6, 0, 'desconfiado', t); arms(a, 0, 4, 95, -32); escova_mao('azul', a, (R(95), 0, 0)); bpy.context.view_layer.update(); ew = ESC['azul'].matrix_world.translation.copy()
    for i, c in enumerate(cafe): k = (t * 1.2 + i * 0.33) % 1; c.location = (ew.x + 0.05 * math.sin(t * 6 + i), ew.y - 0.1, ew.z + 0.25 + k * 0.6); c.rotation_euler = (0, R(20 * math.sin(t * 5 + i)), 0)
    camv(t, T, (0.5, -1.6, 2.6), (0.4, 2.4, 2.3), (0.45, -1.0, 2.55), (0.4, 2.4, 2.35), 30)
def c8(t, T, ta):
    a = put('pai', X2 + 0.5, 2.4, -20, 'neutro', t, 8, ta); arms(a, 0, 4, 70, 0); bpy.context.view_layer.update(); na_mao(xic, a, 'R', (0, -0.25, -1.05))
    if 1.6 < t: arms(a, 90, 30, 70, 0)
    bpy.context.view_layer.update(); xw = xic.matrix_world.translation.copy()
    for i, v in enumerate(vapor): k = (t * 0.8 + i * 0.25) % 1; v.location = (xw.x, xw.y, xw.z + 0.2 + k * 0.6)
    camv(t, T, (X2 + 1.6, -1.6, 2.8), (X2 + 0.5, 2.4, 2.7), (X2 + 1.1, -0.8, 2.8), (X2 + 0.5, 2.4, 2.75), 32)
def c9(t, T, ta):
    e = ESC['azul']; e.location = (0, 3.7, 2.62); e.rotation_euler = (0, R(-90), 0); gel.location = (-0.3, 3.62, 2.66)
    camv(t, T, (-0.1, 2.2, 3.1), (-0.1, 3.7, 2.62), (-0.1, 2.6, 3.0), (-0.1, 3.7, 2.62), 40)
def c10(t, T, ta):
    a = put('leo', X3 + 0.3, 2.3, 10, 'desconfiado', t, 10, ta); arms(a, 0, 4, 120, -20); bpy.context.view_layer.update(); na_mao(pote, a, 'R', (0, -0.2, -1.05))
    head(a, 0, 8 * math.sin(t * 3), 0)
    camv(t, T, (X3 - 0.5, -1.5, 2.6), (X3 + 0.3, 2.3, 2.5), (X3 - 0.2, -0.7, 2.6), (X3 + 0.3, 2.3, 2.55), 32)
LINHA = [('nina', -2.4, 1.6, 20), ('pai', -0.4, 1.4, 0), ('leo', 1.6, 1.6, -20)]
def familia(t, exprs=None, fala=None, ta=0, olhar=None):
    for (nm, x, y, rz) in LINHA:
        e = (exprs or {}).get(nm, 'neutro'); a = put(nm, x, y, rz, e, t, fala.get(nm) if fala else None, ta)
        if olhar: head(a, 0, 0, olhar.get(nm, 0))
    r = put('rafa', 0.4, -1.2, 180, (exprs or {}).get('rafa', 'desconfiado'), t); return r
def c11(t, T, ta):
    r = familia(t, {'nina': 'culpado', 'pai': 'neutro', 'leo': 'desconfiado'}); arms(r, 0, 4, 0, 4)
    camv(t, T, (3.5, -4.8, 3.4), (-0.2, 1.4, 2.0), (2.2, -4.0, 2.8), (-0.2, 1.4, 2.2), 28)
def c12(t, T, ta):
    familia(t, {'nina': 'culpado', 'pai': 'culpado', 'leo': 'culpado'}); x = lp(-2.4, 1.6, ez(t / T))
    camv(t, T, (x, -3.6, 2.8), (x, 1.5, 2.6), lens=40)
def close_fam(nm, seg):
    def f(t, T, ta):
        x, y = [(xx, yy) for (n, xx, yy, rz) in LINHA if n == nm][0]
        familia(t, {'nina': 'culpado', 'pai': 'bravo', 'leo': 'bravo'}, {nm: seg}, ta); SH[0] = 0.02
        camv(t, T, (x + 0.2, y - 2.2, 2.8 if nm != 'pai' else 3.1), (x, y, 2.6 if nm != 'pai' else 3.0), (x + 0.1, y - 1.8, 2.8 if nm != 'pai' else 3.1), (x, y, 2.6 if nm != 'pai' else 3.0), 38)
    return f
def c16(t, T, ta):
    r = familia(t, {'leo': 'chocado' if t > 1.0 else 'desconfiado', 'nina': 'neutro', 'pai': 'neutro'}, olhar={'leo': 25}); arms(r, 0, 4, 90, -20); escova_mao('azul', r, (R(90), 0, 0))
    a = P['leo']
    if t > 1.0:
        k = ez((t - 1.0) / 0.6); pele = bpy.data.materials['leo_skin'].node_tree.nodes['Principled BSDF']; pele.inputs['Base Color'].default_value = tuple(lp((0.8, 0.46, 0.25, 1), (0.95, 0.95, 0.95, 1), k))
    camv(t, T, (2.3, -0.6, 2.7), (1.6, 1.6, 2.6), (2.1, -0.2, 2.7), (1.6, 1.6, 2.65), 40)
def c17(t, T, ta):
    r = familia(t, {'leo': 'chocado', 'nina': 'surpreso', 'pai': 'surpreso'}, {'leo': 17}, ta); arms(P['leo'], 0, 4, 95, 15); arms(r, 0, 4, 90, -20); escova_mao('azul', r, (R(90), 0, 0))
    camv(t, T, (1.9, -0.6, 2.7), (1.6, 1.6, 2.6), lens=40)
def c18(t, T, ta):
    if t < T * 0.55:
        r = put('rafa', 0.4, -1.2, 0, 'chocado', t); arms(r, 0, 4, 90, -20); escova_mao('azul', r, (R(90), 0, 0)); SH[0] = 0.03
        camv(t, T, (0.4, -3.6, 2.7), (0.4, -1.2, 2.6), (0.4, -3.2, 2.7), (0.4, -1.2, 2.6), 40)
    else:
        camv(t, T, (1.0, 2.9, 3.2), (0.72, 4.05, 3.0), (0.9, 3.2, 3.1), (0.72, 4.05, 3.0), 45)
def c19(t, T, ta):
    k = ez((t - 0.6) / 0.5); familia(t, {'leo': 'desconfiado', 'nina': 'desconfiado', 'rafa': 'desconfiado', 'pai': 'culpado'}, {'leo': 19}, ta, olhar={'nina': -30 * k, 'leo': 30 * k})
    camv(t, T, (-0.4, -3.6, 3.0), (-0.4, 1.4, 2.6), (-0.4, -2.8, 3.1), (-0.4, 1.4, 2.8), 30)
def c20(t, T, ta):
    a = put('pai', -0.4, 1.4, 0, 'culpado', t, 20, ta); arms(a, 0, 4, 95, -32); escova_mao('verde', a, (R(95), 0, 0))
    camv(t, T, (0.1, -2.4, 3.0), (0.0, 1.4, 2.7), (0.0, -1.8, 3.0), (0.0, 1.4, 2.75), 30)
def c21(t, T, ta):
    familia(t, {'nina': 'chocado', 'pai': 'culpado', 'leo': 'chocado', 'rafa': 'chocado'})
    camv(t, T, (0.2, -3.0, 2.6), (-0.3, 1.0, 2.3), (0.4, -6.0, 4.2), (-0.3, 1.0, 2.0), 28)
def c22(t, T, ta):
    r = put('rafa', 0.2, 2.6, 0, 'desconfiado', t); arms(r, 95, 32, 95, -32)
    escova_mao('azul', r, (R(95), 0, 0)); escova_mao('verde', r, (R(95), 0, 0), 'L')
    camv(t, T, (0.2, -2.0, 2.6), (0.2, 2.4, 2.25), (0.2, -1.2, 2.6), (0.2, 2.4, 2.3), 30)
CENAS = [c0, c1, c2, c3, c4, c5, c6, c7, c8, c9, c10, c11, c12, close_fam('nina', 13), close_fam('pai', 14), close_fam('leo', 15), c16, c17, c18, c19, c20, c21, c22]
def quadro(fi):
    t = fi / FPS; i = max(k for k in range(NS) if B[k] <= t) if t < TOTAL else NS - 1
    hide_all(); pele = bpy.data.materials['leo_skin'].node_tree.nodes['Principled BSDF']; pele.inputs['Base Color'].default_value = (0.8, 0.46, 0.25, 1)
    CENAS[i](t - B[i], B[i + 1] - B[i], t)
if __name__ == '__main__':
    import argparse; ap = argparse.ArgumentParser(); ap.add_argument('--part', default='0/1'); ap.add_argument('--mids', type=int, default=0); a = ap.parse_args()
    fr = list(range(int(TOTAL * FPS)))
    if a.mids: fr = [int((B[k] + (B[k + 1] - B[k]) * 0.6) * FPS) for k in range(NS)]
    if os.environ.get('ONLY'): fr = [fr[int(i)] for i in os.environ['ONLY'].split(',')]
    pk, pn = map(int, a.part.split('/')); fr = fr[pk::pn]
    if pn > 1: S.render.threads_mode = 'FIXED'; S.render.threads = max(1, 4 // pn)
    for f in fr:
        fn = f'{OUT}/f_{f:04d}.png'
        if os.path.exists(fn): continue
        t0 = time.time(); quadro(f); S.render.filepath = fn; bpy.ops.render.render(write_still=True); print('FR', f, round(time.time() - t0, 1), flush=True)
