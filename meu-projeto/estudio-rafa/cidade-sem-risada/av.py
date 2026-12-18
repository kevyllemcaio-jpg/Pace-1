import bpy, math, bmesh
R = math.radians
def M(name, col, rough=0.45, emit=None, es=0, sss=0.0, coat=0.0):
    if name in bpy.data.materials: return bpy.data.materials[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    c = tuple(int(col[i:i + 2], 16) / 255 for i in (1, 3, 5)); c = tuple(x ** 2.2 for x in c) + (1,)
    b.inputs['Base Color'].default_value = c; b.inputs['Roughness'].default_value = rough
    if coat: b.inputs['Coat Weight'].default_value = coat
    if emit: b.inputs['Emission Color'].default_value = c; b.inputs['Emission Strength'].default_value = es
    return m
def obj_from(o, name, m, parent=None, smooth=True):
    o.name = name; o.data.materials.append(m)
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    if parent: o.parent = parent
    return o
def rbox(name, size, loc, m, r=0.08, parent=None, rot=(0, 0, 0), seg=4):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    md = o.modifiers.new('bv', 'BEVEL'); md.width = r; md.segments = seg; md.limit_method = 'NONE'
    return obj_from(o, name, m, parent)
def face_mat(name, skin, img):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    b = N['Principled BSDF']; c = tuple(int(skin[i:i + 2], 16) / 255 for i in (1, 3, 5)); c = tuple(x ** 2.2 for x in c) + (1,)
    b.inputs['Roughness'].default_value = 0.42
    tc = N.new('ShaderNodeTexCoord'); sep = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sep.inputs[0])
    # u = x/W + .5 ; v = z/H + .5
    cu = N.new('ShaderNodeCombineXYZ')
    mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY_ADD'; mu.inputs[1].default_value = 1 / 1.45; mu.inputs[2].default_value = 0.5
    mv = N.new('ShaderNodeMath'); mv.operation = 'MULTIPLY_ADD'; mv.inputs[1].default_value = 1 / 1.45; mv.inputs[2].default_value = 0.515
    L.new(sep.outputs['X'], mu.inputs[0]); L.new(sep.outputs['Z'], mv.inputs[0]); L.new(mu.outputs[0], cu.inputs['X']); L.new(mv.outputs[0], cu.inputs['Y'])
    it = N.new('ShaderNodeTexImage'); it.image = bpy.data.images.load(img); it.extension = 'CLIP'; it.interpolation = 'Cubic'; L.new(cu.outputs[0], it.inputs[0])
    sn = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Normal'], sn.inputs[0])
    fr = N.new('ShaderNodeMath'); fr.operation = 'LESS_THAN'; fr.inputs[1].default_value = -0.25; L.new(sn.outputs['Y'], fr.inputs[0])
    mk = N.new('ShaderNodeMath'); mk.operation = 'MULTIPLY'; L.new(it.outputs['Alpha'], mk.inputs[0]); L.new(fr.outputs[0], mk.inputs[1])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs['A'].default_value = c
    L.new(mk.outputs[0], mx.inputs['Factor']); L.new(it.outputs['Color'], mx.inputs['B']); L.new(mx.outputs['Result'], b.inputs['Base Color'])
    rg = N.new('ShaderNodeMath'); rg.operation = 'MULTIPLY_ADD'; rg.inputs[1].default_value = -0.2; rg.inputs[2].default_value = 0.45; L.new(mk.outputs[0], rg.inputs[0]); L.new(rg.outputs[0], b.inputs['Roughness'])
    return m, it
class Av:
    def __init__(s, nm, skin='#f2bf92', shirt='#e6e9ee', pants='#2b3a67', hair='#1238d8', hstyle='espetado', faces='/root/cidade/faces', expr='serio', shirt_mat=None):
        s.nm = nm; s.faces = faces
        s.root = bpy.data.objects.new(nm, None); bpy.context.collection.objects.link(s.root)
        mk = M(nm + '_skin', skin, 0.42); ms = shirt_mat or M(nm + '_shirt', shirt, 0.6); mp = M(nm + '_pants', pants, 0.7); mh = M(nm + '_hair', hair, 0.5)
        def J(n, loc, par):
            e = bpy.data.objects.new(nm + '_' + n, None); bpy.context.collection.objects.link(e); e.parent = par; e.location = loc; return e
        s.J = {}
        s.J['torso'] = J('torso', (0, 0, 2.45), s.root)
        rbox(nm + '_tronco', (1.7, 0.85, 1.6), (0, 0, 0.0), ms, 0.18, s.J['torso'])
        s.J['head'] = J('head', (0, 0, 0.8), s.J['torso']); s.J['head'].scale = (1.18, 1.18, 1.18)
        bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=0.62, depth=1.15, location=(0, 0, 0.78)); h = bpy.context.object
        h.scale = (1.0, 0.92, 1.0); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        md = h.modifiers.new('bv', 'BEVEL'); md.width = 0.26; md.segments = 8; md.limit_method = 'ANGLE'
        md2 = h.modifiers.new('sub', 'SUBSURF'); md2.levels = 1; md2.render_levels = 2
        s.fmat, s.fimg = face_mat(nm + '_face', skin, f'{faces}/{nm}_{expr}.png')
        obj_from(h, nm + '_cabeca', s.fmat, s.J['head']); s.headobj = h
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.28, depth=0.3, location=(0, 0, 0.12)); obj_from(bpy.context.object, nm + '_pescoco', mk, s.J['head'])
        s.hair(hstyle, mh)
        for lado, sx in (('L', 1), ('R', -1)):
            a = J('arm' + lado, (sx * 1.15, 0, 0.62), s.J['torso']); s.J['arm' + lado] = a
            rbox(f'{nm}_manga{lado}', (0.72, 0.8, 0.62), (0, 0, -0.18), ms, 0.16, a)
            rbox(f'{nm}_braco{lado}', (0.6, 0.68, 1.35), (0, 0, -0.95), mk, 0.2, a)
            l = J('leg' + lado, (sx * 0.43, 0, -0.8), s.J['torso']); s.J['leg' + lado] = l
            rbox(f'{nm}_perna{lado}', (0.8, 0.82, 1.65), (0, 0, -0.82), mp, 0.16, l)
            rbox(f'{nm}_tenis{lado}', (0.82, 0.95, 0.3), (0, -0.06, -1.55), M(nm + '_tenis', '#f2f2f2', 0.5), 0.1, l)
        s.cur = expr
        s.mats = list({sl.material for o in s.root.children_recursive if o.type == 'MESH' for sl in o.material_slots if sl.material})
    def hair(s, st, mh):
        hp = s.J['head']
        bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=0.68, location=(0, 0.06, 1.34)); cap = bpy.context.object
        cap.scale = (1.0, 0.98, 0.7); obj_from(cap, s.nm + '_capHair', mh, hp)
        if st == 'espetado':
            spikes = [(-0.42, -0.3, 1.6, -28, -38, 1.3), (-0.02, -0.4, 1.75, -32, -8, 1.5), (0.4, -0.32, 1.7, -30, 30, 1.35), (0.62, 0.02, 1.45, -12, 62, 1.1),
                      (-0.66, 0.02, 1.42, 8, -64, 1.1), (0.12, 0.05, 1.85, -15, 12, 1.4), (-0.35, 0.35, 1.65, 32, -30, 1.2), (0.38, 0.38, 1.65, 38, 32, 1.15), (0.0, 0.52, 1.4, 62, 0, 1.1),
                      (-0.62, -0.25, 1.3, -50, -70, 0.9)]
            for i, (x, y, z, rx, ry, ln) in enumerate(spikes):
                bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=0.34, radius2=0.0, depth=ln, location=(x, y * 0.9 + 0.04, z + 0.12), rotation=(R(rx), R(ry), 0))
                c = bpy.context.object; c.scale = (1.0, 0.5, 1.0)
                obj_from(c, f'{s.nm}_esp{i}', mh, hp, smooth=True)
                bv = c.modifiers.new('bv', 'BEVEL'); bv.width = 0.03; bv.segments = 2
            for sx in (-1, 1):
                rbox(f'{s.nm}_costeleta{sx}', (0.12, 0.35, 0.45), (sx * 0.6, 0.08, 1.0), mh, 0.05, hp)
        else:  # curto penteado (Leo)
            cap.scale = (1.04, 1.03, 0.58); cap.location.z = 1.3
            rbox(s.nm + '_topete', (1.1, 0.5, 0.3), (0.05, -0.36, 1.5), mh, 0.13, hp, (R(-16), 0, R(5)))
            for sx in (-1, 1): rbox(f'{s.nm}_lado{sx}', (0.14, 0.9, 0.55), (sx * 0.6, 0.1, 1.1), mh, 0.06, hp)
    def face(s, expr):
        if expr != s.cur:
            p = f'{s.faces}/{s.nm}_{expr}.png'
            if p not in [i.filepath for i in bpy.data.images]: img = bpy.data.images.load(p)
            else: img = [i for i in bpy.data.images if i.filepath == p][0]
            s.fimg.image = img; s.cur = expr
    def arms(s, fL=0, sL=4, fR=0, sR=4):
        s.J['armL'].rotation_euler = (R(-fL), R(sL), 0); s.J['armR'].rotation_euler = (R(-fR), R(-sR), 0)
    def legs(s, a=0): s.J['legL'].rotation_euler = (R(a), 0, 0); s.J['legR'].rotation_euler = (R(-a), 0, 0)
    def head(s, rx=0, rz=0, ry=0): s.J['head'].rotation_euler = (R(rx), R(ry), R(rz))
    def place(s, x, y, z=0, rz=0, show=True):
        s.root.location = (x, y, z + 0.0); s.root.rotation_euler = (0, 0, R(rz))
        for o in s.root.children_recursive: o.hide_render = not show

def img_shirt(name, path, tint=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (0.9, 0.9, 0.9)
    t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(path); t.projection = 'BOX'; t.projection_blend = 0.2
    L.new(tc.outputs['Object'], mp.inputs[0]); L.new(mp.outputs[0], t.inputs[0]); L.new(t.outputs[0], N['Principled BSDF'].inputs['Base Color'])
    N['Principled BSDF'].inputs['Roughness'].default_value = 0.65
    return m
def stone_setup(mats):
    """insere mistura para pedra em cada material; retorna lista de nos de fator"""
    fs = []
    for m in mats:
        nt = m.node_tree; N = nt.nodes; L = nt.links; b = N['Principled BSDF']; inp = b.inputs['Base Color']
        src = inp.links[0].from_socket if inp.links else None
        bw = N.new('ShaderNodeRGBToBW'); tint = N.new('ShaderNodeMix'); tint.data_type = 'RGBA'; tint.blend_type = 'MULTIPLY'
        tint.inputs['Factor'].default_value = 1.0; tint.inputs['B'].default_value = (0.62, 0.6, 0.57, 1)
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs['Factor'].default_value = 0.0
        if src: L.new(src, bw.inputs[0]); L.new(src, mx.inputs['A'])
        else: c = tuple(inp.default_value); bw.inputs[0].default_value = c; mx.inputs['A'].default_value = c
        # pedra: cinza com leve brilho preservado (bw*0.5+0.45)
        ma = N.new('ShaderNodeMath'); ma.operation = 'MULTIPLY_ADD'; ma.inputs[1].default_value = 0.45; ma.inputs[2].default_value = 0.42
        L.new(bw.outputs[0], ma.inputs[0]); L.new(ma.outputs[0], tint.inputs['A']); L.new(tint.outputs['Result'], mx.inputs['B'])
        L.new(mx.outputs['Result'], inp)
        rg = N.new('ShaderNodeMath'); rg.operation = 'MAXIMUM'; rg.inputs[1].default_value = 0.0
        fs.append((mx, b))
    return fs
def set_stone(fs, f):
    for mx, b in fs:
        mx.inputs['Factor'].default_value = f
        b.inputs['Roughness'].default_value = 0.45 + 0.4 * f if not b.inputs['Roughness'].links else b.inputs['Roughness'].default_value
