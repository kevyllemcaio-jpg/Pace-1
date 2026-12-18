import bpy, math, random
from av import M, rbox
R = math.radians
def img_mat(n, p):
    m = bpy.data.materials.new(n); m.use_nodes = True; N = m.node_tree.nodes
    t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(p); m.node_tree.links.new(t.outputs[0], N['Principled BSDF'].inputs['Base Color']); N['Principled BSDF'].inputs['Roughness'].default_value = 0.5
    return m
def brick_mat(n, c1, c2):
    m = bpy.data.materials.new(n); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links
    tc = N.new('ShaderNodeTexCoord'); br = N.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = 1.6; br.inputs['Mortar Size'].default_value = 0.015
    f = lambda c: tuple((int(c[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)) + (1,)
    br.inputs['Color1'].default_value = f(c1); br.inputs['Color2'].default_value = f(c2); br.inputs['Mortar'].default_value = f('#d9c7b8')
    mp = N.new('ShaderNodeMapping'); L.new(tc.outputs['Object'], mp.inputs[0]); mp.inputs['Rotation'].default_value = (R(90), 0, 0)
    L.new(mp.outputs[0], br.inputs['Vector']); L.new(br.outputs['Color'], N['Principled BSDF'].inputs['Base Color']); N['Principled BSDF'].inputs['Roughness'].default_value = 0.7
    return m
def construir(x0=0, seed=1):
    random.seed(seed)
    rbox('rua', (120, 14, 0.2), (x0, -8, -0.1), M('asfalto', '#4a4f5a', 0.8), 0.01)
    for i in range(-14, 15): rbox(f'faixa{i}', (2.2, 0.22, 0.02), (x0 + i * 4, -6, 0.01), M('amarela', '#ffcc00', 0.5), 0.005)
    rbox('calcada', (120, 6.5, 0.3), (x0, 2.25, 0.0), M('calcada', '#c9ccd3', 0.75), 0.03)
    for i in range(-30, 31): rbox(f'junta{i}', (0.05, 6.5, 0.02), (x0 + i * 2, 2.25, 0.155), M('junta', '#a9adb6', 0.8), 0.0)
    rbox('meiofio', (120, 0.35, 0.36), (x0, -1.0, 0.0), M('meiofio', '#e8e8ea', 0.6), 0.05)
    paleta = [('#d9483b', True), ('#ffd23f', False), ('#3ec1d3', False), ('#4d7cff', False), ('#ff8c42', False), ('#7bdc65', False), ('#e85a8a', False)]
    x = x0 - 40; k = 0
    while x < x0 + 40:
        w = random.choice([5.5, 6.5, 7.5]); h = random.choice([9, 11, 13]); c, tij = paleta[k % len(paleta)]; k += 1
        cx = x + w / 2
        m = brick_mat(f'tij{k}', '#b5442f', '#c9573f') if tij or random.random() < 0.3 else M(f'pred{k}', c, 0.6)
        rbox(f'pred{k}', (w, 4, h), (cx, 7.5, h / 2), m, 0.05)
        acc = M(f'acc{k}', random.choice(['#ffffff', '#ffd23f', '#3ec1d3', '#ff4d6d', '#2a4bd7']), 0.4)
        rbox(f'corn{k}', (w + 0.3, 4.4, 0.5), (cx, 7.4, h), acc, 0.08)
        # vitrine terreo
        rbox(f'vit{k}', (w * 0.62, 0.2, 2.6), (cx - w * 0.12, 5.45, 1.65), M('vidro', '#2b3f66', 0.08, coat=1), 0.03)
        rbox(f'vitF{k}', (w * 0.66, 0.25, 2.8), (cx - w * 0.12, 5.5, 1.65), acc, 0.03)
        for j in range(2):
            p = rbox(f'post{k}{j}', (0.9, 0.05, 1.25), (cx - w * 0.3 + j * 1.2, 5.32, 1.9), img_mat(f'pm{k}{j}', f'/root/cidade/tx/poster{random.randint(0, 7)}.png'), 0.0)
        rbox(f'porta{k}', (1.1, 0.2, 2.4), (cx + w * 0.33, 5.45, 1.35), M(f'porta{k}', random.choice(['#2a4bd7', '#1f9e6a', '#8a3ffc']), 0.4), 0.04)
        # toldo listrado
        for s in range(int(w / 0.5)):
            rbox(f'told{k}_{s}', (0.5, 1.4, 0.12), (x + 0.25 + s * 0.5, 4.9, 3.25), M('toldA' if s % 2 else f'toldB{k % 3}', '#ffffff' if s % 2 else ['#ff4d6d', '#ffd23f', '#3ec1d3'][k % 3], 0.5), 0.02, rot=(R(-18), 0, 0))
        # janelas
        for fy in range(1, int((h - 4) / 2.6) + 1):
            for fx in range(int(w / 1.8)):
                wx = x + 0.9 + fx * 1.8 + (w - int(w / 1.8) * 1.8) / 2; wz = 3.6 + fy * 2.6
                if wz > h - 1: continue
                rbox(f'jan{k}_{fx}_{fy}', (1.1, 0.25, 1.5), (wx, 5.45, wz), M('janFr', '#ffffff', 0.4), 0.04)
                rbox(f'janV{k}_{fx}_{fy}', (0.9, 0.25, 1.3), (wx, 5.4, wz), M('vidroJ', '#7fb8ff', 0.1, coat=1), 0.02)
        x += w + 0.05
    # postes, hidrante, lixeira, arvores
    for i in range(-5, 6):
        px = x0 + i * 9 - 1.5
        bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.09, depth=6, location=(px, -0.5, 3)); o = bpy.context.object; o.data.materials.append(M('poste', '#2c3340', 0.4))
        rbox(f'lamp{i}', (0.5, 0.9, 0.25), (px, -0.85, 6), M('poste', '#2c3340', 0.4), 0.05)
        if i % 2 == 0:
            bpy.ops.mesh.primitive_uv_sphere_add(radius=1.3, location=(px + 4.5, 4.3, 4.6)); o = bpy.context.object; o.scale = (1, 1, 1.15); o.data.materials.append(M('folha', '#3fbf5a', 0.7))
            for p in o.data.polygons: p.use_smooth = True
            bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.15, depth=3, location=(px + 4.5, 4.3, 1.9)); bpy.context.object.data.materials.append(M('tronco', '#7a4a2a', 0.8))
    for hx in (x0 - 3.2, x0 + 13):
        bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.3, depth=1.0, location=(hx, 3.8, 0.65)); bpy.context.object.data.materials.append(M('hidr', '#e8323c', 0.35, coat=0.5))
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.3, location=(hx, 3.8, 1.15)); o = bpy.context.object; o.data.materials.append(M('hidr', '#e8323c', 0.35, coat=0.5)); [setattr(p, 'use_smooth', True) for p in o.data.polygons]
        rbox(f'hb{hx}', (0.9, 0.25, 0.25), (hx, 3.8, 0.85), M('hidr', '#e8323c', 0.35), 0.06)
    rbox('lixeira', (0.8, 0.8, 1.2), (x0 + 4.2, 4.4, 0.75), M('lixo', '#1f9e6a', 0.5), 0.12)
def luz():
    S = bpy.context.scene; S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'
    S.view_settings.view_transform = 'Standard'; S.view_settings.look = 'Medium High Contrast'
    w = S.world or bpy.data.worlds.new('W'); S.world = w; w.use_nodes = True; nt = w.node_tree
    sky = nt.nodes.new('ShaderNodeTexSky')
    try: sky.sky_type = 'NISHITA'; sky.sun_elevation = R(35); sky.sun_rotation = R(200); sky.sun_disc = False
    except Exception: pass
    nt.links.new(sky.outputs[0], nt.nodes['Background'].inputs[0]); nt.nodes['Background'].inputs[1].default_value = 0.25
    bpy.ops.object.light_add(type='SUN', rotation=(R(50), R(0), R(-30))); sun = bpy.context.object; sun.data.energy = 3.0; sun.data.angle = R(3); sun.data.color = (1, 0.96, 0.9)
    bpy.ops.object.light_add(type='AREA', location=(0, -8, 6), rotation=(R(60), 0, 0)); a = bpy.context.object; a.data.energy = 450; a.data.size = 8; a.data.color = (0.9, 0.95, 1)
    return sun
