import cairo, json, math, subprocess, sys, re, random, os

W, H, FPS = 1080, 1920, 30
T = json.load(open('work/tempo.json'))
SEG, WORDS, TOT = T['segs'], T['words'], T['total']
NF = int(math.ceil(TOT * FPS))
GY = 1500
K = (0.05, 0.05, 0.08)
WH = (1, 1, 1)
GOLD = (1.0, 0.8, 0.18)
GOLD2 = (1.0, 0.93, 0.55)
YEL = (1.0, 0.85, 0.1)
PUR = (0.55, 0.2, 0.9)
ROYAL = (0.16, 0.38, 0.95)
NAVY = (0.08, 0.12, 0.3)
FB = 'Inter Black'

def cl(x, a=0.0, b=1.0): return max(a, min(b, x))
def ease(x): x = cl(x); return x * x * (3 - 2 * x)
def lerp(a, b, k): return a + (b - a) * k
def norm(w): return re.sub(r"[^\wáéíóúâêôãõçà']", '', w.lower())

SW = {i: [] for i in range(len(SEG))}
for w in WORDS: SW[w['seg']].append(w)
def wk(i, word, default=0.0):
    for w in SW[i]:
        if word in norm(w['w']): return w['a'] - SEG[i]['a']
    return default
def seg_at(t):
    for i in range(len(SEG) - 1, -1, -1):
        if t >= SEG[i]['a']: return i
    return 0
def seg_dur(i): return (SEG[i + 1]['a'] if i + 1 < len(SEG) else TOT) - SEG[i]['a']
def punch(lt, t0, amp, k=7.0): return 0.0 if lt < t0 else amp * math.exp(-(lt - t0) * k)
def shake(lt, t0, amp):
    if lt < t0: return 0.0, 0.0
    e = amp * math.exp(-(lt - t0) * 8)
    return e * math.sin(lt * 71), e * math.cos(lt * 53)

# ---------- primitivas ----------
def setc(c, col, a=1.0):
    if len(col) == 4: c.set_source_rgba(*col)
    else: c.set_source_rgba(col[0], col[1], col[2], a)
def line(c, pts, lw, col=K, a=1.0):
    c.set_line_width(lw); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND)
    setc(c, col, a); c.move_to(*pts[0])
    for p in pts[1:]: c.line_to(*p)
    c.stroke()
def curve(c, p0, p1, p2, lw, col=K):
    c.set_line_width(lw); c.set_line_cap(cairo.LINE_CAP_ROUND); setc(c, col)
    c.move_to(*p0); c.curve_to(p0[0] + (p1[0] - p0[0]) * .66, p0[1] + (p1[1] - p0[1]) * .66,
                               p2[0] + (p1[0] - p2[0]) * .66, p2[1] + (p1[1] - p2[1]) * .66, *p2); c.stroke()
def circ(c, x, y, r, fill=None, stroke=None, lw=0, a=1.0):
    c.new_path(); c.arc(x, y, r, 0, 2 * math.pi)
    if fill is not None:
        setc(c, fill, a)
        if stroke is not None: c.fill_preserve()
        else: c.fill()
    if stroke is not None: c.set_line_width(lw); setc(c, stroke, a); c.stroke()
def poly(c, pts, fill=None, stroke=K, lw=6, a=1.0):
    c.new_path(); c.move_to(*pts[0])
    for p in pts[1:]: c.line_to(*p)
    c.close_path()
    if fill is not None:
        setc(c, fill, a)
        if stroke is not None: c.fill_preserve()
        else: c.fill()
    if stroke is not None: c.set_line_width(lw); c.set_line_join(cairo.LINE_JOIN_ROUND); setc(c, stroke, a); c.stroke()
def rrect(c, x, y, w, h, r, fill=None, stroke=K, lw=7, a=1.0):
    c.new_path(); r = min(r, w / 2, h / 2)
    c.arc(x + w - r, y + r, r, -math.pi / 2, 0); c.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    c.arc(x + r, y + h - r, r, math.pi / 2, math.pi); c.arc(x + r, y + r, r, math.pi, 1.5 * math.pi); c.close_path()
    if fill is not None:
        setc(c, fill, a)
        if stroke is not None: c.fill_preserve()
        else: c.fill()
    if stroke is not None: c.set_line_width(lw); setc(c, stroke, a); c.stroke()
def glow(c, x, y, r, col, a=1.0):
    g = cairo.RadialGradient(x, y, 0, x, y, r)
    g.add_color_stop_rgba(0, col[0], col[1], col[2], a); g.add_color_stop_rgba(0.35, col[0], col[1], col[2], a * 0.45)
    g.add_color_stop_rgba(1, col[0], col[1], col[2], 0)
    c.set_source(g); c.new_path(); c.arc(x, y, r, 0, 2 * math.pi); c.fill()
def text(c, s, x, y, size, col=K, outline=None, ow=0, anchor='c'):
    c.select_font_face(FB); c.set_font_size(size); xa = c.text_extents(s)[4]
    x0 = x - xa / 2 if anchor == 'c' else (x if anchor == 'l' else x - xa)
    c.new_path(); c.move_to(x0, y + size * 0.36); c.text_path(s)
    if outline is not None:
        c.set_line_width(ow); c.set_line_join(cairo.LINE_JOIN_ROUND); setc(c, outline); c.stroke_preserve()
    setc(c, col); c.fill(); return xa

# ---------- cenários (cache) ----------
BGS = {}
def mk_bg(kind):
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s); rnd = random.Random(11)
    if kind in ('hall', 'hall_dark'):
        dk = kind == 'hall_dark'
        g = cairo.LinearGradient(0, 0, 0, H)
        g.add_color_stop_rgb(0, 0.03, 0.05, 0.16); g.add_color_stop_rgb(1, 0.07, 0.12, 0.32)
        c.set_source(g); c.paint()
        for ax in (-150, 270, 810, 1230):
            w = 330
            c.new_path(); c.move_to(ax - w / 2, GY); c.line_to(ax - w / 2, 560)
            c.curve_to(ax - w / 2, 330, ax - 40, 200, ax, 140); c.curve_to(ax + 40, 200, ax + w / 2, 330, ax + w / 2, 560)
            c.line_to(ax + w / 2, GY); c.close_path(); setc(c, (0.05, 0.09, 0.25)); c.fill_preserve()
            c.set_line_width(14); setc(c, (0.16, 0.26, 0.55)); c.stroke()
            ww = 190; c.new_path(); c.move_to(ax - ww / 2, 1150); c.line_to(ax - ww / 2, 600)
            c.curve_to(ax - ww / 2, 450, ax - 25, 360, ax, 320); c.curve_to(ax + 25, 360, ax + ww / 2, 450, ax + ww / 2, 600)
            c.line_to(ax + ww / 2, 1150); c.close_path()
            gw = cairo.LinearGradient(0, 320, 0, 1150)
            if dk:
                gw.add_color_stop_rgb(0, 0.45, 0.25, 0.7); gw.add_color_stop_rgb(1, 0.2, 0.1, 0.4)
            else:
                gw.add_color_stop_rgb(0, 0.55, 0.85, 1.0); gw.add_color_stop_rgb(1, 0.2, 0.5, 0.95)
            c.set_source(gw); c.fill_preserve(); c.set_line_width(8); setc(c, (0.1, 0.15, 0.35)); c.stroke()
            line(c, [(ax, 330), (ax, 1150)], 7, (0.1, 0.15, 0.35)); line(c, [(ax - ww / 2, 760), (ax + ww / 2, 760)], 7, (0.1, 0.15, 0.35))
            glow(c, ax, 750, 330, (0.4, 0.3, 0.9) if dk else (0.4, 0.7, 1.0), 0.25)
        g = cairo.LinearGradient(0, GY, 0, H); g.add_color_stop_rgb(0, 0.09, 0.13, 0.3); g.add_color_stop_rgb(1, 0.03, 0.05, 0.14)
        c.set_source(g); c.rectangle(0, GY - 20, W, H); c.fill()
        line(c, [(0, GY - 20), (W, GY - 20)], 6, (0.2, 0.3, 0.6))
        for i in range(-6, 14): line(c, [(540 + (i - 4) * 90, GY - 20), (540 + (i - 4) * 300, H)], 3, (0.13, 0.2, 0.42))
        for _ in range(26):
            x, y, r = rnd.uniform(0, W), rnd.uniform(150, 1400), rnd.uniform(18, 60)
            glow(c, x, y, r, (0.6, 0.3, 0.9) if dk else (1.0, 0.65, 0.25), rnd.uniform(0.25, 0.55))
    elif kind == 'night':
        g = cairo.LinearGradient(0, 0, 0, H)
        g.add_color_stop_rgb(0, 0.02, 0.03, 0.12); g.add_color_stop_rgb(0.7, 0.08, 0.12, 0.34); g.add_color_stop_rgb(1, 0.05, 0.08, 0.2)
        c.set_source(g); c.paint()
        for _ in range(160): circ(c, rnd.uniform(0, W), rnd.uniform(0, 1000), rnd.uniform(1, 3.5), fill=WH, a=rnd.uniform(0.3, 1))
        for tx, tw, th in ((120, 180, 760), (420, 150, 900), (760, 220, 700), (1000, 160, 820)):
            top = GY - th
            poly(c, [(tx - tw / 2, GY), (tx - tw / 2, top + 120), (tx, top), (tx + tw / 2, top + 120), (tx + tw / 2, GY)], fill=(0.03, 0.05, 0.14), stroke=(0.12, 0.2, 0.45), lw=6)
            for j in range(4):
                wy = top + 200 + j * 150
                if wy < GY - 80: rrect(c, tx - 22, wy, 44, 80, 20, fill=(0.5, 0.8, 1.0), stroke=None); glow(c, tx, wy + 40, 70, (0.4, 0.7, 1.0), 0.3)
        c.set_source_rgb(0.06, 0.09, 0.2); c.rectangle(0, GY - 10, W, H); c.fill()
        line(c, [(0, GY - 10), (W, GY - 10)], 6, (0.2, 0.3, 0.6))
        for _ in range(14):
            glow(c, rnd.uniform(0, W), rnd.uniform(1100, 1450), rnd.uniform(20, 45), (1.0, 0.65, 0.25), 0.4)
    elif kind == 'sky':
        g = cairo.LinearGradient(0, 0, 0, H)
        g.add_color_stop_rgb(0, 0.35, 0.22, 0.05); g.add_color_stop_rgb(0.5, 0.95, 0.7, 0.25); g.add_color_stop_rgb(1, 1.0, 0.92, 0.7)
        c.set_source(g); c.paint()
        for _ in range(40): glow(c, rnd.uniform(0, W), rnd.uniform(0, H), rnd.uniform(30, 90), (1, 0.95, 0.7), 0.35)
        for _ in range(12):
            x, y = rnd.uniform(-100, W + 100), rnd.uniform(1300, 1900)
            for k in range(5): circ(c, x + k * 70 - 140, y + 20 * math.sin(k), 90, fill=(1, 0.97, 0.9), a=0.8)
    BGS[kind] = s
def bg(c, kind):
    if kind not in BGS: mk_bg(kind)
    c.set_source_surface(BGS[kind], 0, 0); c.paint()

# ---------- stickman branco ----------
def P(o, ang, L, side):
    a = math.radians(ang); return (o[0] + side * math.sin(a) * L, o[1] + math.cos(a) * L)

def face(c, f):
    e = f.get('e', 'n'); b = f.get('b'); m = f.get('m', 'l'); lx, ly = f.get('look', (0, 0))
    for side in (-1, 1):
        ex, ey = 21 * side, -6
        if e == 'wink' and side == 1: line(c, [(ex - 10, ey), (ex + 10, ey)], 6); continue
        if e in ('n', 'wink'): circ(c, ex + lx * 3, ey + ly * 3, 8.5, fill=K)
        elif e == 'w': circ(c, ex, ey, 17, fill=WH, stroke=K, lw=5); circ(c, ex + lx * 6, ey + ly * 6, 8, fill=K)
        elif e == 'c': line(c, [(ex - 10, ey), (ex + 10, ey)], 6)
        elif e == 'h':
            c.new_path(); c.arc(ex, ey + 5, 10, math.pi * 1.1, math.pi * 1.9); c.set_line_width(6); setc(c, K); c.stroke()
        elif e == 'half': circ(c, ex + lx * 3, ey + 2, 8.5, fill=K); line(c, [(ex - 12, ey - 2), (ex + 12, ey - 2)], 6)
        elif e == 'sq': line(c, [(ex - 9 * side, ey - 8), (ex + 7 * side, ey), (ex - 9 * side, ey + 8)], 6)
    by = -27
    if b == 'up':
        for s in (-1, 1): line(c, [(s * 11, by - 10), (s * 31, by - 12)], 6)
    elif b == 'ang':
        for s in (-1, 1): line(c, [(s * 31, by - 6), (s * 9, by + 3)], 6)
    elif b == 'wor':
        for s in (-1, 1): line(c, [(s * 31, by + 2), (s * 10, by - 8)], 6)
    my = 25
    if m == 'l': line(c, [(-14, my), (14, my)], 6)
    elif m == 's': curve(c, (-16, my - 3), (0, my + 9), (16, my - 3), 6)
    elif m == 'S': curve(c, (-27, my - 9), (0, my + 16), (27, my - 9), 6)
    elif m == 'f': curve(c, (-16, my + 6), (0, my - 6), (16, my + 6), 6)
    elif m == 'w': line(c, [(-19, my + 2), (-9, my - 4), (0, my + 2), (9, my - 4), (19, my + 2)], 6)
    elif m == 'k': line(c, [(-15, my + 3), (9, my + 1), (17, my - 7)], 6)
    if f.get('sweat'):
        poly(c, [(54, -48), (45, -26), (63, -26)], fill=(0.5, 0.8, 1.0), stroke=K, lw=4); circ(c, 54, -25, 9, fill=(0.5, 0.8, 1.0))

def crown(c):
    pts = [(-42, -48), (-50, -102), (-24, -74), (0, -112), (24, -74), (50, -102), (42, -48)]
    poly(c, pts, fill=GOLD, stroke=K, lw=6)
    for x, y in ((-50, -102), (0, -112), (50, -102)): circ(c, x, y, 8, fill=GOLD2, stroke=K, lw=4)
    circ(c, 0, -66, 9, fill=(0.9, 0.15, 0.25), stroke=K, lw=4)

def stick(c, x, y, s=1.0, who='kael', f=None, arms=((14, 8), (14, 8)), legs=((7, 2), (7, 2)), rot=0.0,
          gl=0.0, aura=None, a=1.0):
    f = f or {}
    c.save(); c.translate(x, y); c.rotate(math.radians(rot)); c.scale(s, s)
    if a < 1: c.push_group()
    hip, sh, hc = (0, -170), (0, -325), (0, -395)
    limbs, out = [], {}
    for side, (a1, a2) in zip((-1, 1), arms):
        e = P(sh, a1, 86, side); h = P(e, a2, 80, side); limbs.append([sh, e, h])
        out['L' if side < 0 else 'R'] = h
    feet = []
    for side, (a1, a2) in zip((-1, 1), legs):
        k = P(hip, a1, 88, side); ft = P(k, a2, 84, side); limbs.append([hip, k, ft]); feet.append((ft, side))
    if aura:
        for L in limbs + [[sh, hip]]: line(c, L, 60, aura[0], 0.35 * aura[1])
        glow(c, 0, -395, 150, aura[0], 0.5 * aura[1])
    # pernas, corpo, braços: branco com contorno preto
    for L in limbs[2:]: line(c, L, 24, K)
    for L in limbs[2:]: line(c, L, 12, WH)
    for ft, side in feet: line(c, [ft, (ft[0] + side * 26, ft[1])], 24, K); line(c, [ft, (ft[0] + side * 26, ft[1])], 12, WH)
    if who == 'kael':
        poly(c, [(-34, -332), (34, -332), (58, -150), (-58, -150)], fill=ROYAL, stroke=K, lw=7)
        line(c, [(-56, -170), (56, -170)], 10, GOLD); line(c, [(0, -330), (0, -175)], 6, (0.1, 0.25, 0.7))
    elif who == 'dorian':
        poly(c, [(-36, -332), (36, -332), (44, -160), (-44, -160)], fill=NAVY, stroke=K, lw=7)
        poly(c, [(0, -330), (-11, -312), (0, -240), (11, -312)], fill=(0.75, 0.1, 0.18), stroke=K, lw=4)
        poly(c, [(-20, -332), (0, -300), (20, -332)], fill=WH, stroke=K, lw=4)
    else:
        line(c, [sh, hip], 24, K); line(c, [sh, hip], 12, WH)
    for L in limbs[:2]:
        if who == 'kael':
            line(c, L[:2], 30, K); line(c, L[:2], 18, ROYAL); line(c, [L[1], L[2]], 24, K); line(c, [L[1], L[2]], 12, WH)
        elif who == 'dorian':
            line(c, L[:2], 30, K); line(c, L[:2], 18, NAVY); line(c, [L[1], L[2]], 24, K); line(c, [L[1], L[2]], 12, WH)
        else:
            line(c, L, 24, K); line(c, L, 12, WH)
    for L in limbs[:2]:
        circ(c, L[2][0], L[2][1], 15, fill=WH, stroke=K, lw=5)
        if who == 'kael' and gl > 0: glow(c, L[2][0], L[2][1], 40 + 70 * gl, GOLD, min(1, 0.5 + 0.5 * gl))
    c.save(); c.translate(*hc)
    circ(c, 0, 0, 60, fill=WH, stroke=K, lw=9)
    face(c, f)
    if who == 'kael': crown(c)
    elif who == 'tico':
        c.new_path(); c.arc(0, -33, 60, math.pi, 2 * math.pi); c.close_path()
        setc(c, (0.12, 0.66, 0.28)); c.fill_preserve(); c.set_line_width(6); setc(c, K); c.stroke()
        rrect(c, -4, -40, 100, 15, 7, fill=(0.12, 0.66, 0.28), stroke=K, lw=6)
    elif who == 'lia':
        bx, by = 34, -56
        poly(c, [(bx, by), (bx - 30, by - 22), (bx - 26, by + 16)], fill=(1, 0.42, 0.7), stroke=K, lw=5)
        poly(c, [(bx, by), (bx + 30, by - 22), (bx + 26, by + 16)], fill=(1, 0.42, 0.7), stroke=K, lw=5)
        circ(c, bx, by, 10, fill=(1, 0.42, 0.7), stroke=K, lw=5)
    c.restore()
    if a < 1: c.pop_group_to_source(); c.paint_with_alpha(a)
    c.restore()
    def wp(p):
        cr, sr = math.cos(math.radians(rot)), math.sin(math.radians(rot))
        return (x + s * (p[0] * cr - p[1] * sr), y + s * (p[0] * sr + p[1] * cr))
    return {'L': wp(out['L']), 'R': wp(out['R']), 'head': wp(hc)}

def walk(t, sp=9):
    ph = math.sin(t * sp); return ((7 + 16 * ph, 2 + 8 * ph), (7 - 16 * ph, 2 - 8 * ph)), -abs(ph) * 10

def crowd(c, t, mood='n', y=GY + 60, s=0.75, n=7, kneel=False, x0=60, x1=1020, look=(0, 0), shake_=False):
    for i in range(n):
        x = lerp(x0, x1, i / max(1, n - 1)) + 15 * math.sin(i * 3.1)
        f = {'e': mood, 'look': look, 'm': 'l'}
        if mood == 'h': f['m'] = 's'
        if mood == 'ang': f = {'e': 'n', 'b': 'ang', 'm': 'f', 'look': look}
        dy = 10 * math.sin(t * 20 + i) if shake_ else 0
        if kneel:
            stick(c, x, y + 60 + dy, s, 'aluno', f, arms=((20, 10), (20, 10)), legs=((60, 160), (60, 160)), a=0.9)
        else:
            stick(c, x, y + dy, s, 'aluno', f, a=0.9)

def orb(c, x, y, r, t, col=GOLD):
    glow(c, x, y, r * 2.6, col, 0.6)
    circ(c, x, y, r, fill=(1, 0.95, 0.7))
    glow(c, x - r * 0.3, y - r * 0.3, r * 0.8, WH, 0.9)
    for k in range(10):
        ang = t * 2 + k * 0.63; rr = r * (1.15 + 0.12 * math.sin(t * 5 + k))
        line(c, [(x + math.cos(ang) * r * 0.95, y + math.sin(ang) * r * 0.95), (x + math.cos(ang) * rr * 1.3, y + math.sin(ang) * rr * 1.3)], max(2, r * 0.05), GOLD2, 0.8)

def bolt(c, x0, y0, x1, y1, col, lw=18, seed=0):
    rnd = random.Random(seed); pts = [(x0, y0)]
    for k in range(1, 8):
        q = k / 8; pts.append((lerp(x0, x1, q) + rnd.uniform(-30, 30), lerp(y0, y1, q) + rnd.uniform(-30, 30)))
    pts.append((x1, y1)); line(c, pts, lw * 2.2, col, 0.35); line(c, pts, lw, col); line(c, pts, lw * 0.35, WH)

def sparkles(c, cx, cy, t, n=8, rad=220, col=GOLD2):
    rnd = random.Random(5)
    for i in range(n):
        ang = rnd.uniform(0, 6.28) + t * 0.7; rr = rad * (0.5 + 0.5 * rnd.random())
        x, y = cx + math.cos(ang) * rr, cy + math.sin(ang) * rr; s = 12 + 8 * math.sin(t * 8 + i)
        poly(c, [(x, y - s), (x + s * .3, y - s * .3), (x + s, y), (x + s * .3, y + s * .3), (x, y + s), (x - s * .3, y + s * .3), (x - s, y), (x - s * .3, y - s * .3)], fill=col, stroke=None)

def chains(c, x, y, t):
    for k in range(-2, 3):
        cy = y - 300 + k * 60
        rrect(c, x - 70, cy, 140, 34, 17, fill=None, stroke=PUR, lw=10, a=0.9)
    glow(c, x, y - 300, 160, PUR, 0.35)

def thought(c, x, y, r, t):
    circ(c, x, y, r, fill=WH, stroke=K, lw=7, a=0.95)
    for k, (dx, dy, rr) in enumerate(((r * 0.6, r + 40, 26), (r * 0.8, r + 100, 16))):
        circ(c, x + dx, y + dy, rr, fill=WH, stroke=K, lw=5)

# ---------- legendas ----------
GROUPS = []
for i in range(len(SEG)):
    ws = SW[i]
    for j in range(0, len(ws), 2): GROUPS.append({'seg': i, 'a': ws[j]['a'], 'ws': ws[j:j + 2]})
for j, g in enumerate(GROUPS): g['b'] = GROUPS[j + 1]['a'] if j + 1 < len(GROUPS) else TOT
def iskey(w, seg):
    n = norm(w)
    return any(n == k or (len(k) > 3 and k in n) for k in SEG[seg]['k'])
def caption(c, t):
    if os.environ.get('NOCAP'): return
    g = None
    for x in GROUPS:
        if x['a'] <= t < x['b']: g = x
    if g is None: return
    toks = [(w['w'].upper(), iskey(w['w'], g['seg'])) for w in g['ws']]
    size = 112; c.select_font_face(FB); c.set_font_size(size)
    total = sum(c.text_extents(s + ' ')[4] for s, _ in toks) - c.text_extents(' ')[4]
    if total > 960: size *= 960 / total; c.set_font_size(size); total = 960
    sc = 1 + 0.18 * max(0, 1 - (t - g['a']) / 0.09)
    c.save(); c.translate(540, 1190); c.scale(sc, sc); x = -total / 2
    for s, key in toks:
        adv = text(c, s, x, 0, size, YEL if key else WH, outline=K, ow=size * 0.2, anchor='l')
        c.set_font_size(size); x += adv + c.text_extents(' ')[4]
    c.restore()

def cam(c, z=1.0, cx=540, cy=960, sx=0, sy=0):
    c.translate(W / 2 + sx, H / 2 + sy); c.scale(z, z); c.translate(-cx, -cy)

def flash(c, lt, t0, dur=0.25, col=WH):
    if t0 <= lt < t0 + dur: setc(c, col, 1 - (lt - t0) / dur); c.paint()

KF = lambda f: f  # alias

# ---------- cenas ----------
def shot(c, i, lt, d):
    if i == 0:
        bg(c, 'sky'); c.save(); cam(c, 1 + 0.08 * lt / d)
        glow(c, 540, 850, 700, GOLD2, 0.7)
        circ(c, 540, 1780, 160, fill=(0.25, 0.55, 0.9), stroke=K, lw=8)
        poly(c, [(470, 1700), (540, 1660), (600, 1720), (560, 1790), (480, 1760)], fill=(0.3, 0.75, 0.35), stroke=None)
        stick(c, 540, 1520, 2.05, 'kael', {'e': 'n', 'b': 'ang', 'm': 'l'}, arms=((40, 30), (40, 30)), gl=1.0, aura=(GOLD, 0.9))
        sparkles(c, 540, 750, lt, 12, 480)
        c.restore(); flash(c, lt, 0, 0.35)
    elif i == 1:
        bg(c, 'night'); tf = wk(1, 'apanhando')
        sx, sy = shake(lt, tf + 0.1, 14); c.save(); cam(c, 1.05 + punch(lt, tf, 0.06), sx=sx, sy=sy)
        down = lt > tf + 0.15
        if not down:
            stick(c, 540, GY, 1.4, 'kael', {'e': 'w', 'b': 'up', 'm': 'l'}, gl=0.3)
        else:
            stick(c, 600, GY - 30, 1.4, 'kael', {'e': 'sq', 'b': 'wor', 'm': 'w'}, rot=-82, arms=((60, 40), (100, 120)), gl=0.3)
        for k, col in enumerate(((1, 0.4, 0.2), (0.3, 0.7, 1.0), (0.4, 1.0, 0.5))):
            q = ((lt * 1.6) + k / 3) % 1
            x = lerp(-50 if k % 2 == 0 else 1130, 540, q); y = lerp(800 + k * 120, 1150, q)
            glow(c, x, y, 70, col, 0.9); circ(c, x, y, 22, fill=WH)
        crowd(c, lt, 'ang', n=5, y=GY + 230, s=0.6)
        c.restore()
        if lt > d - 0.9:
            bg(c, 'night'); c.save(); cam(c, 1.7, 540, 1100); stick(c, 540, GY, 1.4, 'kael', {'e': 'half', 'm': 'l'}, gl=1.2, aura=(GOLD, 0.5)); c.restore()
    elif i == 2:
        bg(c, 'night'); tr = wk(2, 'racha'); ti = wk(2, 'irmão'); tv = wk(2, 'vazio')
        sx, sy = shake(lt, tr, 16); c.save(); cam(c, 1 + 0.05 * lt / d + punch(lt, tv, 0.06), sx=sx, sy=sy)
        cx, cy = 540, 560
        c.save(); c.translate(cx, cy); c.rotate(lt * 0.3)
        for r in (330, 270): circ(c, 0, 0, r, stroke=GOLD, lw=12)
        for k in range(16):
            a = k / 16 * 6.283; line(c, [(math.cos(a) * 280, math.sin(a) * 280), (math.cos(a) * 320, math.sin(a) * 320)], 9, GOLD)
        poly(c, [(0, -200), (173, 100), (-173, 100)], fill=None, stroke=GOLD, lw=8); poly(c, [(0, 200), (173, -100), (-173, -100)], fill=None, stroke=GOLD, lw=8)
        c.restore(); glow(c, cx, cy, 420, GOLD, 0.35)
        if lt > tr:
            k = ease((lt - tr) / 0.3)
            line(c, [(cx - 330 * k, cy - 40), (cx - 120 * k, cy + 30), (cx + 60 * k, cy - 50), (cx + 330 * k, cy + 20)], 12, PUR)
        if lt > ti:
            k = ease((lt - ti) / 0.5)
            glow(c, cx, cy + 330, 480 * k, (0.25, 0.05, 0.4), 0.9)
            for sxx in (-1, 1): glow(c, cx + sxx * 110, cy + 300, 60 * k, (0.8, 0.4, 1.0), 1); circ(c, cx + sxx * 110, cy + 300, 22 * k, fill=(1, 0.85, 1))
        stick(c, 540, GY, 1.25, 'kael', {'e': 'n', 'b': 'wor', 'm': 'l', 'look': (0, -1)}, gl=0.4)
        c.restore()
    elif i == 3:
        bg(c, 'hall'); c.save(); cam(c, 1 + 0.05 * lt / d)
        crowd(c, lt, 'n', n=6, y=GY + 200, s=0.65)
        stick(c, 540, GY, 1.45, 'kael', {'e': 'wink' if lt > wk(3, 'fraco') else 'n', 'b': None, 'm': 's'}, arms=((35, 140), (35, 140)), gl=0.15)
        c.restore()
    elif i == 4:
        bg(c, 'hall'); tz = wk(4, 'zero'); sx, sy = shake(lt, 0.1, 8)
        c.save(); cam(c, 1.05 + punch(lt, tz, 0.07), sx=sx, sy=sy)
        rrect(c, 700, 1150, 150, 350, 10, fill=(0.2, 0.25, 0.45), lw=7)
        poly(c, [(775, 830), (870, 1000), (775, 1150), (680, 1000)], fill=(0.6, 0.85, 1.0), stroke=K, lw=7, a=0.95)
        glow(c, 775, 990, 200, (0.5, 0.8, 1.0), 0.4)
        if lt > tz:
            text(c, '0', 775, 985, 150, WH, outline=K, ow=20)
        jit = 4 * math.sin(lt * 60)
        stick(c, 400 + jit, GY, 1.35, 'kael', {'e': 'sq', 'b': 'ang', 'm': 'w', 'sweat': True}, arms=((14, 8), (78, 70)), gl=0.2)
        line(c, [(330, GY + 10), (370, GY + 40), (350, GY + 80), (390, GY + 120)], 6, (0.95, 0.8, 0.3))
        if lt > tz + 0.2: crowd(c, lt, 'h', n=4, y=GY + 240, s=0.6, shake_=True)
        c.restore()
    elif i == 5:
        bg(c, 'hall'); tu = wk(5, 'último'); ta = wk(5, 'atacado')
        k = ease((lt - tu) / 0.5)
        c.save(); cam(c, lerp(1.0, 1.2, k), 540, lerp(900, 980, k))
        rrect(c, 190, 260, 700, 880, 22, fill=(0.12, 0.14, 0.24), stroke=(0.5, 0.6, 0.9), lw=12)
        text(c, 'RANKING', 540, 345, 80, GOLD, outline=K, ow=14)
        for r in range(8):
            y = 450 + r * 88
            rrect(c, 250, y - 36, 580, 72, 14, fill=(0.2, 0.24, 0.4) if r < 7 else (0.3, 0.1, 0.45), stroke=None)
            text(c, f'{r + 1}º' if r < 7 else '999º', 300, y, 40, GOLD if r == 0 else WH, anchor='l')
            if r == 0: text(c, 'DORIAN', 410, y, 42, GOLD, anchor='l')
            elif r == 7:
                text(c, 'KAEL', 440, y, 42, WH, anchor='l'); circ(c, 760, y, 26, stroke=PUR, lw=8); circ(c, 760, y, 9, fill=PUR)
            else: rrect(c, 410, y - 10, 300, 20, 10, fill=(0.35, 0.4, 0.6), stroke=None)
        c.restore()
        if lt > ta: crowd(c, lt, 'ang', n=6, y=GY + 230, s=0.7, look=(0, 0))
    elif i == 6:
        bg(c, 'night'); tg = wk(6, 'gelo'); tfi = wk(6, 'fingia')
        sx, sy = shake(lt, 0.25, 10); sx2, sy2 = shake(lt, tg + 0.25, 12)
        c.save(); cam(c, 1.1 + punch(lt, tg + 0.25, 0.05), sx=sx + sx2, sy=sy + sy2)
        if lt < tfi:
            o = stick(c, 540, GY, 1.45, 'kael', {'e': 'half', 'm': 'l'}, gl=0.2)
            if lt < tg:
                q = cl(lt / 0.28)
                if q < 1: glow(c, lerp(-80, 540, q), lerp(900, 1000, q), 110, (1, 0.45, 0.1), 1)
                else:
                    k = (lt - 0.28)
                    for m in range(5): circ(c, 540 + m * 30 - 60, 1000 - k * 180 - m * 20, 30 + k * 40, fill=(0.6, 0.6, 0.65), a=max(0, 0.7 - k))
            else:
                q = cl((lt - tg) / 0.25)
                if q < 1:
                    xx = lerp(1200, 560, q); poly(c, [(xx, 990), (xx + 160, 970), (xx + 160, 1010)], fill=(0.75, 0.95, 1.0), stroke=K, lw=5)
                else:
                    k = lt - tg - 0.25
                    for m in range(8):
                        a = m * 0.8; poly(c, [(560 + math.cos(a) * (40 + k * 500), 990 + math.sin(a) * (40 + k * 500) + k * k * 400), (580 + math.cos(a) * (40 + k * 500), 980 + math.sin(a) * (40 + k * 500) + k * k * 400), (575 + math.cos(a) * (40 + k * 500), 1005 + math.sin(a) * (40 + k * 500) + k * k * 400)], fill=(0.75, 0.95, 1.0), stroke=K, lw=3)
        else:
            k = ease((lt - tfi) / 0.3)
            stick(c, 540 + 60 * k, GY - 30 * k, 1.45, 'kael', {'e': 'sq', 'b': 'wor', 'm': 'w'} if lt < d - 0.5 else {'e': 'wink', 'm': 'k'}, rot=-80 * k, arms=((60, 40), (100, 120)), gl=0.2)
        c.restore()
    elif i == 7:
        bg(c, 'hall'); tt = wk(7, 'tico'); tl = wk(7, 'lia')
        c.save(); cam(c, 1.0 + punch(lt, tt, 0.05) + punch(lt, tl, 0.04))
        stick(c, 640, GY, 1.2, 'kael', {'e': 'w', 'b': 'up', 'm': 'l', 'look': (-1, 0)}, gl=0.2)
        k = ease((lt - tt) / 0.25)
        if lt > tt - 0.1:
            stick(c, lerp(-100, 330, k), GY, 1.2, 'tico', {'e': 'n', 'b': 'ang', 'm': 'l'}, arms=((95, 95), (95, 95)))
            for m in range(3):
                q = ((lt * 1.8) + m / 3) % 1
                glow(c, lerp(-60, 330, q), 950 + m * 80, 60, (1, 0.35, 0.2), 0.9)
        if lt > tl:
            k2 = ease((lt - tl) / 0.3)
            c.save(); c.translate(0, lerp(500, 0, k2))
            o = stick(c, 930, GY, 1.05, 'lia', {'e': 'half', 'b': 'ang', 'm': 'l', 'look': (-1, 0)}, arms=((14, 8), (60, 150)))
            rrect(c, o['R'][0] - 30, o['R'][1] - 110, 90, 115, 6, fill=WH, lw=5)
            c.restore()
        c.restore()
    elif i == 8:
        bg(c, 'hall_dark'); tr = wk(8, 'roubou'); tp = wk(8, 'poder')
        c.save(); cam(c, 1.05 + 0.04 * lt / d + punch(lt, tr, 0.05))
        rrect(c, 660, 1180, 220, 320, 12, fill=(0.15, 0.15, 0.3), lw=7)
        c.new_path(); c.arc(770, 1180, 120, math.pi, 2 * math.pi); setc(c, (0.7, 0.85, 1.0), 0.35); c.fill_preserve(); c.set_line_width(6); setc(c, WH, 0.8); c.stroke()
        k = ease((lt - tr) / 0.6)
        o = stick(c, lerp(380, 480, k), GY, 1.4, 'dorian', {'e': 'half', 'b': 'ang', 'm': 'k', 'look': (1, 0)}, arms=((14, 8), (lerp(30, 85, ease((lt - tr + 0.4) / 0.4)), 90)))
        gx, gy = (770, 1120) if lt < tr else (lerp(770, o['R'][0], k), lerp(1120, o['R'][1] - 20, k))
        glow(c, gx, gy, 90, GOLD, 1); circ(c, gx, gy, 18, fill=GOLD2)
        c.restore()
        if lt > tp:
            c.save(); rrect(c, 640, 120, 400, 400, 30, fill=(0.05, 0.08, 0.2), stroke=GOLD, lw=10)
            c.rectangle(640, 120, 400, 400); c.clip(); c.translate(840, 470); c.scale(0.55, 0.55)
            stick(c, 0, 200, 1.4, 'kael', {'e': 'sq', 'b': 'wor', 'm': 'w'}, arms=((14, 8), (150, 215)), gl=0.3)
            c.restore()
    elif i == 9:
        bg(c, 'hall'); te = wk(9, 'escolhido'); tp = wk(9, 'purificar')
        c.save(); cam(c, 1.0 + punch(lt, te, 0.05) + punch(lt, tp, 0.05))
        rrect(c, 300, 1150, 480, 60, 10, fill=(0.3, 0.2, 0.45), lw=7)
        stick(c, 540, 1150, 1.15, 'dorian', {'e': 'n', 'b': 'ang', 'm': 'k'}, arms=((14, 8), (170, 178)), aura=(GOLD, 0.6))
        glow(c, 615, 600, 120, GOLD, 1); circ(c, 615, 600, 20, fill=GOLD2)
        if lt > tp:
            k = ease((lt - tp) / 0.4)
            for x, who in ((170, 'tico'), (910, 'lia')):
                stick(c, x, GY, 0.95, who, {'e': 'w', 'b': 'wor', 'm': 'l'}, arms=((40, 20), (40, 20)), a=k)
                if k > 0.5: chains(c, x, GY - 20, lt)
        crowd(c, lt, 'n', n=7, y=GY + 250, s=0.65, kneel=lt > te + 0.2)
        stick(c, 540, GY + 330, 0.75, 'kael', {'e': 'n', 'b': 'ang', 'm': 'l', 'look': (0, -1)}, legs=((60, 160), (60, 160)) if lt > te + 0.2 else ((7, 2), (7, 2)), gl=0.5)
        c.restore()
    elif i == 10:
        bg(c, 'night'); tm = wk(10, 'morriam'); tu = wk(10, 'usasse')
        c.save(); cam(c, 1.0 + 0.04 * lt / d)
        circ(c, 540, 330, 150, fill=(0.95, 0.95, 0.85)); circ(c, 540 + 300 * (1 - cl(lt / d)), 330, 150, fill=(0.03, 0.03, 0.08))
        stick(c, 540, GY, 1.2, 'kael', {'e': 'n', 'b': 'wor', 'm': 'f', 'look': (0, -1)}, arms=((40, 140), (40, 140)), legs=((70, 150), (70, 150)), gl=0.5 + 0.4 * math.sin(lt * 4))
        if lt > 0.3:
            thought(c, 270, 720, 200, lt)
            c.save(); c.translate(270, 720); c.scale(0.38, 0.38)
            stick(c, -120, 330, 1, 'tico', {'e': 'w', 'b': 'wor', 'm': 'l'}); chains(c, -120, 310, lt)
            stick(c, 120, 330, 1, 'lia', {'e': 'w', 'b': 'wor', 'm': 'l'}); chains(c, 120, 310, lt)
            c.restore()
        if lt > tu:
            thought(c, 810, 720, 200, lt)
            c.save(); c.translate(810, 720)
            glow(c, 0, 0, 180, (0.3, 0.05, 0.45), 1)
            for sxx in (-1, 1): circ(c, sxx * 55, -10, 20, fill=(1, 0.8, 1)); glow(c, sxx * 55, -10, 40, PUR, 0.9)
            c.restore()
        c.restore()
    elif i == 11:
        bg(c, 'hall_dark'); ts = wk(11, 'soltei')
        sx, sy = shake(lt, ts, 30); c.save(); cam(c, 1.0 + punch(lt, ts, 0.12) + (0.1 * ease(lt / ts) if lt < ts else 0), sx=sx, sy=sy)
        if lt > ts:
            k = cl((lt - ts) / 0.4)
            for m in range(18):
                a = m / 18 * 6.283 + lt * 0.4
                poly(c, [(540, 1000), (540 + math.cos(a - 0.06) * 1800, 1000 + math.sin(a - 0.06) * 1800), (540 + math.cos(a + 0.06) * 1800, 1000 + math.sin(a + 0.06) * 1800)], fill=GOLD2, stroke=None, a=0.35 * k)
            glow(c, 540, 1000, 900 * k, GOLD, 0.8)
        crowd(c, lt, 'w' if lt > ts else 'n', n=6, y=GY + 250, s=0.65)
        stick(c, 540, GY, 1.45, 'kael', {'e': 'n', 'b': 'ang', 'm': 'l'} if lt < ts else {'e': 'w', 'b': 'ang', 'm': 'l'},
              arms=((14, 8), (14, 8)) if lt < ts else ((120, 140), (120, 140)), gl=0.4 if lt < ts else 1.5, aura=(GOLD, 1.0) if lt > ts else None)
        c.restore(); flash(c, lt, ts, 0.4)
    elif i in (12, 13):
        bg(c, 'hall'); tgo = wk(12, 'gotinha') if i == 12 else -1; tso = wk(12, 'sol') if i == 12 else -1
        if i == 12:
            if lt < tso: z, cx, cy = lerp(1.0, 1.7, ease((lt - tgo) / 0.25)), lerp(540, 280, ease((lt - tgo) / 0.25)), lerp(960, 1000, ease((lt - tgo) / 0.25))
            else: z, cx, cy = 1.0 + punch(lt, tso, 0.1), 540, 960
        else:
            z, cx, cy = 1.0 + punch(lt, 0, 0.12), 540, 960
        c.save(); cam(c, z, cx, cy)
        glow(c, 680, 900, 900, GOLD, 0.35)
        o = stick(c, 240, GY, 1.15, 'dorian', {'e': 'w', 'b': 'up', 'm': 'l', 'look': (1, 0)}, arms=((14, 8), (70, 120)))
        glow(c, o['R'][0] + 10, o['R'][1] - 25, 40, GOLD, 1); circ(c, o['R'][0] + 10, o['R'][1] - 25, 9, fill=GOLD2)
        big = i == 13 or lt > tso
        rad = 230 if big else 0
        o2 = stick(c, 820, GY, 1.25, 'kael', {'e': 'n', 'b': 'wor', 'm': 'w', 'sweat': True} if big else {'e': 'n', 'm': 'l'},
                   arms=((70, 150), (150, 205)) if big else ((14, 8), (14, 8)), gl=1.0)
        if big:
            k = ease((lt - (tso if i == 12 else -1)) / 0.3)
            orb(c, o2['L'][0] - 150, o2['L'][1] - 190, rad * k, lt)
        c.restore()
    elif i == 14:
        tr = wk(14, 'rachou'); tf = wk(14, 'fechei'); tc = wk(14, 'caí')
        bg(c, 'night'); sx, sy = shake(lt, tr, 18); c.save(); cam(c, 1.0 + punch(lt, tr, 0.06), sx=sx, sy=sy)
        if lt < tc:
            k = ease((lt - tr) / 0.3)
            line(c, [(540 - 560 * k, 300), (400, 380), (560, 330), (700, 420), (540 + 560 * k, 350)], 16, PUR)
            glow(c, 540, 360, 400 * k, PUR, 0.5)
            if lt < tf:
                glow(c, 540, 420, 330 * k, (0.2, 0.03, 0.35), 0.9)
                for sxx in (-1, 1): circ(c, 540 + sxx * 90, 440, 26 * k, fill=(1, 0.8, 1))
                stick(c, 540, lerp(GY, 900, ease((lt - tr) / 1.2)), 1.0, 'kael', {'e': 'n', 'b': 'ang', 'm': 'l'}, arms=((160, 175), (160, 175)), gl=1.5, aura=(GOLD, 1))
            else:
                k2 = cl((lt - tf) / 0.6)
                glow(c, 540, 380, 1500 * k2, WH, 1.0)
        else:
            k = ease((lt - tc) / (d - tc))
            stick(c, 540, lerp(500, 1250, k), 1.0, 'kael', {'e': 'c', 'm': 'l'}, rot=lt * 40, arms=((120, 140), (120, 140)), gl=0.15)
            stick(c, 300, GY, 1.0, 'lia', {'e': 'w', 'b': 'wor', 'm': 'l', 'look': (1, -1)}, arms=((150, 170), (150, 170)))
            stick(c, 780, GY, 1.0, 'tico', {'e': 'w', 'b': 'wor', 'm': 'l', 'look': (-1, -1)}, arms=((150, 170), (150, 170)))
        c.restore()
        if tf < lt < tc: flash(c, lt, tf + 0.3, 0.6)
    elif i == 15:
        bg(c, 'night'); td = wk(15, 'doze'); tde = wk(15, 'deuses')
        c.save()
        if lt < tde: cam(c, 1.0)
        else: cam(c, lerp(1.0, 2.0, ease((lt - tde) / 0.3)), 540, lerp(960, 920, ease((lt - tde) / 0.3)))
        cols = [(1, .3, .3), (.3, .8, 1), (.4, 1, .5), (1, .6, .2), (.8, .4, 1), (1, 1, .4), (1, .5, .8), (.5, 1, 1), (1, .8, .5), (.6, .6, 1), (.9, 1, .6), (1, .4, .6)]
        if lt > td:
            for m, col in enumerate(cols):
                q = cl((lt - td - m * 0.12) / 1.2)
                if q <= 0: continue
                x0 = 60 + m * 87; x = lerp(x0, x0 - 200, q); y = lerp(-50, 1150, q)
                line(c, [(x + 200 * min(q, 0.3), y - 1200 * min(q, 0.3)), (x, y)], 10, col, 0.8); glow(c, x, y, 50, col, 1)
        stick(c, 300, GY, 1.05, 'lia', {'e': 'w', 'b': 'up', 'm': 'l', 'look': (0, -1)})
        stick(c, 540, GY, 1.15, 'kael', {'e': 'w', 'b': 'up', 'm': 'l', 'look': (0, -1)}, gl=0.3)
        stick(c, 780, GY, 1.05, 'tico', {'e': 'w', 'b': 'up', 'm': 'l', 'look': (0, -1)})
        c.restore()
        if lt > d - 0.35: setc(c, K); c.paint()

def frame(c, t):
    i = seg_at(t); lt = t - SEG[i]['a']; d = seg_dur(i)
    c.save(); shot(c, i, lt, d); c.restore(); caption(c, t)

def main():
    a = sys.argv[1:]
    if a and a[0] == 'test':
        for tt in a[1:]:
            t = float(tt); s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s)
            frame(c, t); s.write_to_png(f'out/test_{t:05.2f}.png')
        return
    p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', f'{W}x{H}', '-r', str(FPS),
                          '-i', '-', '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', 'out/video.mp4'], stdin=subprocess.PIPE)
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    for n in range(NF):
        c = cairo.Context(s); frame(c, n / FPS); s.flush(); p.stdin.write(bytes(s.get_data()))
    p.stdin.close(); p.wait(); print('frames', NF)

main()
