import sys, os, math, time; sys.path.insert(0, '/root/b3d')
import bpy
from lib import clear, mat, cube, cyl, sphere, empty, plane
clear()
from chars2 import make
R = math.radians; FPS = 24
SEG = [(0.0, 4.5), (4.5, 9.0), (9.0, 13.5)]; TOTAL = 13.5
OUT = os.environ.get('OUT', '/root/escola/fr'); os.makedirs(OUT, exist_ok=True)
S = bpy.context.scene
def emis(n, c, s): return mat(n, c, 0.4, emit=c, es=s)
def glassm(n, c, a=0.35, es=2.0):
    m = bpy.data.materials.new(n); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial')
    e = nt.nodes.new('ShaderNodeEmission'); e.inputs['Color'].default_value = tuple((int(c[i:i+2], 16) / 255) ** 2.2 for i in (1, 3, 5)) + (1,); e.inputs['Strength'].default_value = es
    t = nt.nodes.new('ShaderNodeBsdfTransparent'); mx = nt.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value = 1 - a
    nt.links.new(e.outputs[0], mx.inputs[1]); nt.links.new(t.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], o.inputs[0]); return m
# ================= 2000 (x=0): sala velha
X0 = 0
cube('piso0', (14, 14, 0.2), (X0, 2, -0.1), mat('tacoVelho', '#9b6b43', 0.8), 0)
cube('parede0', (14, 0.3, 8), (X0, 5, 4), mat('paredeBege', '#d9c9a3', 0.9), 0)
cube('rodape0', (14, 0.35, 1.2), (X0, 4.95, 0.6), mat('rodapeVerde', '#6f8f6a', 0.8), 0)
cube('quadro0', (5.2, 0.12, 2.4), (X0 - 0.5, 4.8, 4.0), mat('quadroVerde', '#2f5a3e', 0.85), 0.02)
cube('moldura0', (5.5, 0.1, 2.7), (X0 - 0.5, 4.86, 4.0), mat('molduraMad', '#7a5232', 0.7), 0.02)
cube('giz0', (0.25, 0.08, 0.06), (X0 - 2.6, 4.66, 2.72), mat('giz', '#f5f5f5', 0.9), 0.01)
cyl('relogio0', 0.62, 0.12, (X0 + 3.6, 4.78, 4.6), mat('relBranco', '#f4f1e8', 0.5), rot=(R(90), 0, 0), bevel=0.03)
cyl('relAro0', 0.68, 0.1, (X0 + 3.6, 4.82, 4.6), mat('relAro', '#3b2b20', 0.5), rot=(R(90), 0, 0), bevel=0.02)
pont_min = empty('pmin', (X0 + 3.6, 4.68, 4.6)); cube('pminO', (0.05, 0.03, 0.48), (0, 0, 0.22), mat('ponteiro', '#1a1a1a', 0.4), 0, pont_min)
pont_h = empty('ph', (X0 + 3.6, 4.67, 4.6)); cube('phO', (0.07, 0.03, 0.3), (0, 0, 0.14), mat('ponteiro', '#1a1a1a', 0.4), 0, pont_h); pont_h.rotation_euler = (0, R(100), 0)
mesa0 = cube('mesa0', (2.4, 1.4, 0.12), (X0, 0.4, 1.35), mat('madeiraCarteira', '#a8743f', 0.6), 0.02)
for sx in (-1, 1):
    for sy in (-1, 1): cyl(f'pe0{sx}{sy}', 0.05, 1.3, (X0 + sx * 1.05, 0.4 + sy * 0.55, 0.65), mat('ferro', '#3a3a3a', 0.4, 0.8), bevel=0)
cube('painel0', (2.3, 0.08, 1.05), (X0, -0.25, 0.82), mat('madeiraCarteira', '#a8743f', 0.6), 0.02)
cube('assento0', (1.3, 1.1, 0.1), (X0, 1.45, 0.62), mat('madeiraCarteira', '#a8743f', 0.6), 0.02)
for sx in (-1, 1): cyl(f'peA0{sx}', 0.04, 0.62, (X0 + sx * 0.55, 1.45, 0.31), mat('ferro', '#3a3a3a', 0.4, 0.8), bevel=0)
cube('caderno0', (0.9, 0.65, 0.03), (X0 + 0.15, 0.45, 1.43), mat('papel', '#f7f2e4', 0.9), 0.005, rot=(0, 0, R(-8)))
for k in range(6): cube(f'linha0{k}', (0.8, 0.008, 0.002), (X0 + 0.15, 0.2 + k * 0.09, 1.447), mat('linhaAzul', '#9ab7e0', 0.9), 0, rot=(0, 0, R(-8)))
cyl('lapis0', 0.025, 0.6, (X0 - 0.5, 0.25, 1.44), mat('lapisAm', '#f2c230', 0.5), rot=(0, R(90), R(20)), bevel=0)
cube('janela0', (2.4, 0.12, 2.0), (X0 - 5.2, 4.8, 4.2), emis('janelaLuz', '#fff1d6', 1.5), 0.02)
# ================= 2026 (x=50): sala colorida
X1 = 50
cube('piso1', (14, 14, 0.2), (X1, 2, -0.1), mat('pisoVinil', '#f2c14e', 0.5), 0)
cube('parede1', (14, 0.3, 8), (X1, 5, 4), mat('paredeTurq', '#5ec7c2', 0.8), 0)
for i, c in enumerate(('#ff6b9a', '#ffd23f', '#7b61ff', '#3fd17a')): cube(f'painel1{i}', (1.4, 0.1, 1.4), (X1 - 4.5 + i * 3, 4.82, 5.2 + (i % 2) * 0.6), mat('pn' + c, c, 0.6), 0.08, rot=(0, R(8 * (-1) ** i), 0))
for i, c in enumerate(('#ff6b9a', '#ffd23f', '#7b61ff')): sphere(f'bola1{i}', 0.35, (X1 - 4.5 + i * 0.9, 4.6, 1.2), mat('bl' + c, c, 0.4))
cube('telao1', (4.6, 0.12, 2.6), (X1 - 0.5, 4.78, 3.9), mat('telaoMold', '#1d1d24', 0.3), 0.05)
cube('telaoTela1', (4.3, 0.05, 2.3), (X1 - 0.5, 4.7, 3.9), emis('telaoLuz', '#7fb5ff', 1.6), 0.01)
for k, (c, x, z, s) in enumerate((('#ffd23f', -1.6, 4.4, 0.4), ('#ff6b9a', 0.2, 3.6, 0.55), ('#3fd17a', 1.2, 4.5, 0.35))): sphere(f'formaT{k}', s, (X1 - 0.5 + x, 4.62, z), emis('ft' + c, c, 2.5), scale=(1, 0.2, 1))
cube('mesa1', (2.4, 1.4, 0.1), (X1, 0.4, 1.35), mat('mesaAzulClaro', '#8fb8ff', 0.4), 0.04)
for sx in (-1, 1): cube(f'peM1{sx}', (0.08, 1.2, 1.3), (X1 + sx * 1.1, 0.4, 0.65), mat('peRosa', '#ff6b9a', 0.4), 0.03)
cube('painelM1', (2.3, 0.08, 1.05), (X1, -0.25, 0.82), mat('mesaAzulClaro', '#8fb8ff', 0.4), 0.03)
cube('assento1', (1.3, 1.1, 0.14), (X1, 1.45, 0.62), mat('cadeiraAz', '#3a86ff', 0.4), 0.06)
cyl('peA1', 0.07, 0.62, (X1, 1.45, 0.31), mat('cromo', '#c9cfd6', 0.2, 0.9), bevel=0)
mochila1 = cube('mochila1', (0.8, 0.5, 1.0), (X1 + 1.7, -0.2, 0.5), mat('mochilaLaranja', '#ff7a1a', 0.5), 0.18)
cube('mochilaBolso1', (0.6, 0.12, 0.45), (X1 + 1.7, -0.48, 0.38), mat('mochilaAzul', '#1f6feb', 0.5), 0.08)
tablet = empty('tablet', (0, 0, 0))
cube('tabCorpo', (0.95, 0.06, 0.66), (0, 0, 0), mat('tabPreto', '#16161c', 0.2), 0.04, tablet)
tabTela = cube('tabTela', (0.86, 0.02, 0.57), (0, -0.035, 0), emis('tabLuz', '#4cc9f0', 2.2), 0.01, tablet)
for k, c in enumerate(('#ffd23f', '#ff6b9a', '#3fd17a', '#ffffff')): cube(f'tabIcone{k}', (0.16, 0.01, 0.16), (-0.27 + k * 0.18, -0.05, 0.08), emis('ti' + c, c, 3), 0.02, tablet)
cube('janela1', (2.4, 0.12, 2.0), (X1 - 5.2, 4.8, 4.2), emis('janelaLuz', '#fff1d6', 1.5), 0.02)
# ================= 2050 (x=100): sala do futuro
X2 = 100
cube('piso2', (14, 14, 0.2), (X2, 2, -0.1), mat('pisoFut', '#3a4a7a', 0.4), 0)
cube('parede2', (14, 0.3, 8), (X2, 5, 4), mat('paredeFut', '#2a2f55', 0.5), 0)
for k in range(5): cube(f'neon2{k}', (14, 0.06, 0.07), (X2, 4.82, 1.2 + k * 1.4), emis('neon' + str(k % 2), ['#00e5ff', '#ff3df2'][k % 2], 6), 0)
cube('neonChao2', (0.07, 14, 0.04), (X2 - 3, 2, 0.02), emis('neon0', '#00e5ff', 6), 0); cube('neonChao3', (0.07, 14, 0.04), (X2 + 3, 2, 0.02), emis('neon1', '#ff3df2', 6), 0)
holo = empty('holo', (X2, 0.6, 2.6)); holos = []
hm = glassm('holoM', '#3ff0ff', 0.45, 3); hm2 = glassm('holoR', '#ff6bf0', 0.45, 3)
for k in range(5):
    a = k * 2 * math.pi / 5; p = empty(f'holoP{k}', (2.1 * math.cos(a), 2.1 * math.sin(a), 0.3 * math.sin(k * 1.7)), holo)
    cube(f'holoQ{k}', (1.0, 0.02, 0.7), (0, 0, 0), hm if k % 2 == 0 else hm2, 0, p)
    sphere(f'holoS{k}', 0.16, (0, -0.03, 0.05), emis('holoB', '#ffffff', 4), p, scale=(1, 0.2, 1))
    holos.append(p)
bpy.ops.mesh.primitive_torus_add(major_radius=0.35, minor_radius=0.02, location=(X2 + 0.0, 0.9, 3.9)); at = bpy.context.object; at.data.materials.append(emis('atom', '#3ff0ff', 6)); at.name = 'atomo'
bpy.ops.mesh.primitive_torus_add(major_radius=0.35, minor_radius=0.02, location=(X2, 0.9, 3.9), rotation=(R(60), 0, 0)); at2 = bpy.context.object; at2.data.materials.append(emis('atom', '#3ff0ff', 6)); at2.name = 'atomo2'
sphere('nucleo2', 0.09, (X2, 0.9, 3.9), emis('nuc', '#ff6bf0', 8))
cyl('plataforma2', 1.2, 0.1, (X2, 0.3, 0.05), emis('plat', '#7ff7ff', 2), bevel=0.03)
part = [sphere(f'part{i}', 0.04, (X2 + math.cos(i) * 3, 1 + math.sin(i * 1.3) * 2, 1 + (i % 7) * 0.6), emis('partM', '#bff8ff', 8)) for i in range(24)]
# ================= Rafa
RAFA = dict(skin='#F1C9A5', top='#F7F7F7', top2='#E2E2E8', pants='#2D3B55', sole='#F2F2F2', hair='#1F7BFF', faces='rafa', quiff=1, spiky=1, phones=1, nobolt=1, headsc=1.0)
Rf = make('rafa', RAFA)
PHONES = [o for o in bpy.data.objects if o.name.startswith(('rafa_band2', 'rafa_cup', 'rafa_pad'))]
visor = cube('visor', (0.86, 0.06, 0.24), (0, -0.44, 0.48), glassm('visorM', '#38f3ff', 0.55, 3.5), 0.05, Rf.J['head'])
# ================= luz / câmera
sun = bpy.data.objects.new('sol', bpy.data.lights.new('sol', 'SUN')); S.collection.objects.link(sun); sun.rotation_euler = (R(40), 0, R(-25))
def area(n, loc, rot, e, col, size=4):
    bpy.ops.object.light_add(type='AREA', location=loc, rotation=rot); L = bpy.context.object; L.name = n; L.data.energy = e; L.data.color = col; L.data.size = size; return L
LZ = {0: [area('k0', (X0 + 3, -4, 5), (R(55), 0, R(35)), 700, (1, 0.86, 0.66)), area('r0', (X0 - 3, 3, 4), (R(-60), 0, R(200)), 250, (1, 0.9, 0.7))],
      1: [area('k1', (X1 + 3, -4, 5), (R(55), 0, R(35)), 900, (1, 0.97, 0.92)), area('r1', (X1 - 3, 3, 4), (R(-60), 0, R(200)), 500, (1, 0.5, 0.8))],
      2: [area('k2', (X2 + 3, -4, 5), (R(55), 0, R(35)), 700, (0.85, 0.95, 1)), area('r2', (X2 - 3, 3, 4), (R(-60), 0, R(200)), 900, (1, 0.3, 0.95)), area('f2', (X2 + 3, 3, 3), (R(-60), 0, R(150)), 700, (0.2, 0.95, 1))]}
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; BG = w.node_tree.nodes['Background']
bpy.ops.object.camera_add(); cam = bpy.context.object; S.camera = cam; tg = empty('tg'); c = cam.constraints.new('TRACK_TO'); c.target = tg
cam.data.dof.use_dof = True; cam.data.dof.focus_object = tg; cam.data.dof.aperture_fstop = 4
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = int(os.environ.get('SAMPLES', 6)); S.cycles.use_denoising = True; S.cycles.max_bounces = 3
S.render.resolution_x = 720; S.render.resolution_y = 1280; S.render.resolution_percentage = int(os.environ.get('RES', 100)); S.render.use_persistent_data = True
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Punchy'
def ez(x): x = max(0, min(1, x)); return x * x * (3 - 2 * x)
def lp(a, b, t): return tuple(x + (y - x) * t for x, y in zip(a, b))
def arms(fL, sL, fR, sR): Rf.J['armL'].rotation_euler = (R(-fL), R(sL), 0); Rf.J['armR'].rotation_euler = (R(-fR), R(-sR), 0)
def legs(l, r): Rf.J['legL'].rotation_euler = (R(l), 0, 0); Rf.J['legR'].rotation_euler = (R(r), 0, 0)
def head(x=0, y=0, z=0): Rf.J['head'].rotation_euler = (R(x), R(y), R(z))
def era(k):
    for kk, Ls in LZ.items():
        for L in Ls: L.hide_render = kk != k
    sun.data.energy = [2.6, 2.8, 2.2][k]; sun.data.color = [(1, 0.95, 0.85), (1, 1, 1), (0.92, 0.96, 1)][k]; sun.data.angle = 0.02
    BG.inputs['Color'].default_value = [(0.75, 0.8, 0.9, 1), (0.8, 0.88, 1, 1), (0.85, 0.92, 1, 1)][k]; BG.inputs['Strength'].default_value = 0.55
    for o in PHONES: o.hide_render = k != 1
    visor.hide_render = k != 2
    for o in [tablet] + list(tablet.children_recursive): o.hide_render = k != 1
SENTADO_Z = -0.42
def cena(t):
    k = 0 if t < SEG[0][1] else (1 if t < SEG[1][1] else 2); lt = t - SEG[k][0]; T = SEG[k][1] - SEG[k][0]
    blink = (lt % 2.7) < 0.1
    if k == 0:  # 2000: entediado, cabeça pesada, olha o relógio, bocejo, zoom no tédio
        Rf.place(X0, 1.35, SENTADO_Z, 0); legs(-90, -90); sway = math.sin(lt * 1.6)
        arms(55, 8, 55, 8); head(8 + 3 * sway, 0, 0)
        if 1.2 < lt < 2.4: head(-6, 0, 30 * ez((lt - 1.2) / 0.4)); 
        expr = 'bocejo' if 2.6 < lt < 3.3 else ('piscando' if blink else 'tedio')
        Rf.face(expr); Rf.root.location.z = SENTADO_Z + 0.03 * math.sin(lt * 1.2)
        pont_min.rotation_euler = (0, R(-lt * 6), 0)
        z = ez((lt - 3.5) / 0.6)
        cam.location = lp((X0 + 0.4, -4.6, 2.6), (X0 + 0.1, -1.3, 2.45), z); tg.location = lp((X0, 1.3, 2.0), (X0, 1.3, 2.3), z); cam.data.lens = lp((30,), (38,), z)[0]
    elif k == 1:  # 2026: empolgado com tablet e fone, balançando no ritmo
        b = abs(math.sin(lt * 4.2)); Rf.place(X1, 1.35, SENTADO_Z + 0.06 * b, 0); legs(-90, -90)
        arms(60, -12, 60, -12); head(6 * b, 0, 8 * math.sin(lt * 2.1))
        if 2.3 < lt < 3.1: arms(60, -12, 0, 165); head(-10, 0, 0)
        tablet.location = (X1, 0.55, 1.62); tablet.rotation_euler = (R(-55), 0, 0)
        if 2.3 < lt < 3.1: tablet.location = (X1 - 0.1, 0.55, 1.62)
        tabTela.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = [(0.3, 0.8, 0.95, 1), (1, 0.4, 0.6, 1), (0.5, 0.4, 1, 1), (0.25, 0.85, 0.45, 1)][int(lt * 2) % 4]
        Rf.face('piscando' if blink and lt < 2 else ('uau' if 2.3 < lt < 3.1 else 'feliz'))
        z = ez((lt - 3.6) / 0.5)
        cam.location = lp((X1 - 0.6, -4.4, 2.9), (X1 + 0.1, -1.3, 2.5), z); tg.location = lp((X1, 1.2, 2.0), (X1, 1.3, 2.3), z); cam.data.lens = lp((30,), (38,), z)[0]
    else:  # 2050: em pé na plataforma, viseira, aula holográfica girando, comemora
        hop = max(0, math.sin(lt * 5.5)) * 0.35 if lt > 1.4 else 0
        Rf.place(X2, 0.3, 0.1 + hop, 0); legs(0, 0)
        if lt < 1.4: arms(40 + 10 * math.sin(lt * 3), 20, 40 + 10 * math.sin(lt * 3 + 1), 20); head(-10, 0, 25 * math.sin(lt * 1.6)); Rf.face('uau')
        else: arms(0, 160 + 10 * math.sin(lt * 11), 0, 160 + 10 * math.sin(lt * 11 + 1)); head(-12, 0, 0); Rf.face('feliz' if (lt * 2) % 1 < 0.7 else 'uau')
        holo.rotation_euler = (0, 0, lt * 0.9)
        for i, p in enumerate(holos): p.rotation_euler = (0, 0, -lt * 0.9 + math.atan2(p.location.y, p.location.x) + R(90)); p.location.z = 0.3 * math.sin(lt * 2 + i)
        zz = ez((lt - 3.6) / 0.5)
        for p in holos:
            wy = holo.location.y + p.location.x * math.sin(holo.rotation_euler.z) + p.location.y * math.cos(holo.rotation_euler.z)
            for c in p.children: c.hide_render = zz > 0 and wy < 0.2
        at.rotation_euler = (lt * 2, 0, lt); at2.rotation_euler = (R(60) + lt * 2, lt, 0)
        for i, p in enumerate(part): p.location.z = 0.5 + ((i * 0.37 + lt * 0.6) % 4)
        z = ez((lt - 3.6) / 0.5)
        cam.location = lp((X2 + 0.6, -4.6, 2.3), (X2 + 0.1, -1.8, 2.7), z); tg.location = lp((X2, 0.4, 2.1), (X2, 0.3, 2.6 + (0.25 if lt > 1.4 else 0)), z); cam.data.lens = lp((28,), (36,), z)[0]
def quadro(t):
    cena(t); k = 0 if t < SEG[0][1] else (1 if t < SEG[1][1] else 2); era(k)
def roblox_style():
    # visual de jogo: cantos retos, plástico liso, luz clara e chapada, sem desfoque, sem filme
    for o in bpy.data.objects:
        if o.type != 'MESH': continue
        for m in o.modifiers:
            if m.type == 'BEVEL': m.width = min(m.width, 0.025); m.segments = 1
        for m in o.data.materials:
            if m and m.use_nodes:
                b = m.node_tree.nodes.get('Principled BSDF')
                if b: b.inputs['Roughness'].default_value = 0.45; b.inputs['Metallic'].default_value = 0.0
    cam.data.dof.use_dof = False
    S.view_settings.view_transform = 'Standard'; S.view_settings.look = 'None'
    S.cycles.max_bounces = 2
    for Ls in LZ.values():
        for L in Ls: L.data.energy *= 0.3; L.data.size = 1.0
roblox_style()
if __name__ == '__main__':
    import argparse; ap = argparse.ArgumentParser(); ap.add_argument('--part', default='0/1'); ap.add_argument('--frames', default=''); a = ap.parse_args()
    fr = [int(x) for x in a.frames.split(',')] if a.frames else list(range(int(TOTAL * FPS)))
    pk, pn = map(int, a.part.split('/')); fr = fr[pk::pn]
    if pn > 1: S.render.threads_mode = 'FIXED'; S.render.threads = max(1, 4 // pn)
    for f in fr:
        fn = f'{OUT}/f_{f:04d}.png'
        if os.path.exists(fn): continue
        t0 = time.time(); quadro(f / FPS); S.render.filepath = fn; bpy.ops.render.render(write_still=True); print('FR', f, round(time.time() - t0, 1), flush=True)
