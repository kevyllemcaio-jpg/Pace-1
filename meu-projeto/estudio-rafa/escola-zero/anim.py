import cairo, json, math, subprocess, sys, re, random

W, H, FPS = 1080, 1920, 30
T = json.load(open('work/tempo.json'))
SEG, WORDS, TOT = T['segs'], T['words'], T['total']
NF = int(math.ceil(TOT * FPS))
GY = 1500
K = (0.07, 0.07, 0.07)
RED = (0.9, 0.12, 0.15)
YEL = (1.0, 0.85, 0.1)
BLUEPEN = (0.12, 0.25, 0.8)
FB = 'Inter Black'
FR = 'Inter'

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
        if t >= SEG[i]['a'] or i == 0: return i
    return 0

def seg_dur(i): return (SEG[i + 1]['a'] if i + 1 < len(SEG) else TOT) - SEG[i]['a']

def punch(lt, t0, amp, k=7.0):
    if lt < t0: return 0.0
    return amp * math.exp(-(lt - t0) * k)

def shake(lt, t0, amp):
    if lt < t0: return 0.0, 0.0
    e = amp * math.exp(-(lt - t0) * 9)
    return e * math.sin(lt * 71), e * math.cos(lt * 53)

def pop(dt, dur=0.18):
    if dt < 0: return 0.0
    if dt > dur: return 1.0
    x = dt / dur
    return 1 + 0.25 * math.sin(x * math.pi) * (1 - x) if x > 0.5 else ease(x * 2) * 1.12

# ---------------- primitivas ----------------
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
    c.move_to(*p0); c.curve_to(p0[0] + (p1[0] - p0[0]) * 0.66, p0[1] + (p1[1] - p0[1]) * 0.66,
                               p2[0] + (p1[0] - p2[0]) * 0.66, p2[1] + (p1[1] - p2[1]) * 0.66, *p2); c.stroke()

def circ(c, x, y, r, fill=None, stroke=None, lw=0, a=1.0):
    c.new_path(); c.arc(x, y, r, 0, 2 * math.pi)
    if fill is not None:
        setc(c, fill, a)
        if stroke is not None: c.fill_preserve()
        else: c.fill()
    if stroke is not None:
        c.set_line_width(lw); setc(c, stroke, a); c.stroke()

def rrect(c, x, y, w, h, r, fill=None, stroke=K, lw=7):
    c.new_path(); r = min(r, w / 2, h / 2)
    c.arc(x + w - r, y + r, r, -math.pi / 2, 0); c.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    c.arc(x + r, y + h - r, r, math.pi / 2, math.pi); c.arc(x + r, y + r, r, math.pi, 1.5 * math.pi); c.close_path()
    if fill is not None:
        setc(c, fill)
        if stroke is not None: c.fill_preserve()
        else: c.fill()
    if stroke is not None:
        c.set_line_width(lw); c.set_line_join(cairo.LINE_JOIN_ROUND); setc(c, stroke); c.stroke()

def poly(c, pts, fill=None, stroke=K, lw=6):
    c.new_path(); c.move_to(*pts[0])
    for p in pts[1:]: c.line_to(*p)
    c.close_path()
    if fill is not None:
        setc(c, fill)
        if stroke is not None: c.fill_preserve()
        else: c.fill()
    if stroke is not None:
        c.set_line_width(lw); c.set_line_join(cairo.LINE_JOIN_ROUND); setc(c, stroke); c.stroke()

def text(c, s, x, y, size, col=K, font=FB, outline=None, ow=0, anchor='c', italic=False):
    c.select_font_face(font, cairo.FONT_SLANT_ITALIC if italic else cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_NORMAL)
    c.set_font_size(size); xb, yb, tw, th, xa, ya = c.text_extents(s)
    if anchor == 'c': x0 = x - xa / 2
    elif anchor == 'l': x0 = x
    else: x0 = x - xa
    y0 = y + size * 0.36
    c.new_path(); c.move_to(x0, y0); c.text_path(s)
    if outline is not None:
        c.set_line_width(ow); c.set_line_join(cairo.LINE_JOIN_ROUND); setc(c, outline); c.stroke_preserve()
    setc(c, col); c.fill()
    return xa

def bg(c, col):
    setc(c, col); c.paint()

def floor(c, col=(0.75, 0.75, 0.75)):
    line(c, [(-2000, GY + 8), (4000, GY + 8)], 6, col)

# ---------------- stickman ----------------
def P(o, ang, L, side):
    a = math.radians(ang)
    return (o[0] + side * math.sin(a) * L, o[1] + math.cos(a) * L)

def face(c, f):
    e = f.get('e', 'n'); b = f.get('b'); m = f.get('m', 'l'); lx, ly = f.get('look', (0, 0))
    for side in (-1, 1):
        ex, ey = 21 * side, -6
        if e == 'n': circ(c, ex + lx * 3, ey + ly * 3, 8.5, fill=K)
        elif e == 'w':
            circ(c, ex, ey, 17, fill=(1, 1, 1), stroke=K, lw=5)
            circ(c, ex + lx * 6, ey + ly * 6, 8, fill=K)
        elif e == 'c': line(c, [(ex - 10, ey), (ex + 10, ey)], 6)
        elif e == 'h':
            c.new_path(); c.arc(ex, ey + 5, 10, math.pi * 1.1, math.pi * 1.9); c.set_line_width(6); setc(c, K); c.stroke()
        elif e == 'half':
            circ(c, ex + lx * 3, ey + 2 + ly * 2, 8.5, fill=K)
            line(c, [(ex - 12, ey - 2), (ex + 12, ey - 2)], 6)
        elif e == 'sq':
            line(c, [(ex - 9 * side, ey - 8), (ex + 7 * side, ey), (ex - 9 * side, ey + 8)], 6)
    by = -27
    if b == 'up':
        for s in (-1, 1): line(c, [(s * 11, by - 10), (s * 31, by - 12)], 6)
    elif b == 'ang':
        for s in (-1, 1): line(c, [(s * 31, by - 6), (s * 9, by + 3)], 6)
    elif b == 'wor':
        for s in (-1, 1): line(c, [(s * 31, by + 2), (s * 10, by - 8)], 6)
    elif b == 'sus':
        line(c, [(-31, by - 6), (-9, by + 3)], 6); line(c, [(11, by - 12), (31, by - 14)], 6)
    my = 25
    if m == 'l': line(c, [(-14, my), (14, my)], 6)
    elif m == 's': curve(c, (-16, my - 3), (0, my + 9), (16, my - 3), 6)
    elif m == 'S': curve(c, (-27, my - 9), (0, my + 16), (27, my - 9), 6)
    elif m == 'f': curve(c, (-16, my + 6), (0, my - 6), (16, my + 6), 6)
    elif m == 'w': line(c, [(-19, my + 2), (-9, my - 4), (0, my + 2), (9, my - 4), (19, my + 2)], 6)
    elif m == 'k': line(c, [(-15, my + 3), (9, my + 1), (17, my - 7)], 6)
    if f.get('sweat'):
        poly(c, [(50, -48), (42, -28), (58, -28)], fill=(0.45, 0.75, 1.0), stroke=K, lw=4)
        circ(c, 50, -27, 8, fill=(0.45, 0.75, 1.0))

def detail_back(c, who):
    if who == 'prof': circ(c, 0, -62, 25, fill=(0.62, 0.62, 0.66), stroke=K, lw=7)

def detail_front(c, who):
    if who == 'rafa':
        poly(c, [(-28, -50), (-34, -94), (-11, -66), (0, -108), (12, -66), (34, -92), (27, -50)],
             fill=(0.12, 0.45, 1.0), stroke=K, lw=6)
    elif who == 'leo':
        c.new_path(); c.arc(0, -33, 60, math.pi, 2 * math.pi); c.close_path()
        setc(c, (0.12, 0.66, 0.28)); c.fill_preserve(); c.set_line_width(6); setc(c, K); c.stroke()
        rrect(c, -4, -40, 100, 15, 7, fill=(0.12, 0.66, 0.28), stroke=K, lw=6)
    elif who == 'nina':
        bx, by = 34, -56
        poly(c, [(bx, by), (bx - 30, by - 22), (bx - 26, by + 16)], fill=(1, 0.42, 0.7), stroke=K, lw=5)
        poly(c, [(bx, by), (bx + 30, by - 22), (bx + 26, by + 16)], fill=(1, 0.42, 0.7), stroke=K, lw=5)
        circ(c, bx, by, 10, fill=(1, 0.42, 0.7), stroke=K, lw=5)
    elif who == 'prof':
        for s in (-1, 1): circ(c, 21 * s, -6, 17, stroke=K, lw=5)
        line(c, [(-4, -6), (4, -6)], 5)

def stick(c, x, y, s=1.5, who='rafa', f=None, arms=((14, 8), (14, 8)), legs=((7, 2), (7, 2)),
          aura=0.0, biceps=False, rot=0.0):
    f = f or {}
    c.save(); c.translate(x, y); c.rotate(math.radians(rot)); c.scale(s, s)
    hip, sh, hc = (0, -170), (0, -325), (0, -395)
    limbs, out = [], {}
    for side, (a1, a2) in zip((-1, 1), arms):
        e = P(sh, a1, 86, side); h = P(e, a2, 80, side); limbs.append([sh, e, h])
        out['L' if side < 0 else 'R'] = (x + s * h[0], y + s * h[1]); out['e' + ('L' if side < 0 else 'R')] = e
    feet = []
    for side, (a1, a2) in zip((-1, 1), legs):
        k = P(hip, a1, 88, side); ft = P(k, a2, 84, side); limbs.append([hip, k, ft]); feet.append((ft, side))
    if aura > 0:
        for L in limbs + [[sh, hip]]: line(c, L, 44, YEL, 0.45 * aura)
        circ(c, hc[0], hc[1], 84, fill=YEL, a=0.35 * aura)
    line(c, [sh, hip], 13)
    for L in limbs: line(c, L, 13)
    if biceps:
        for side in (-1, 1):
            e = P(sh, arms[0 if side < 0 else 1][0], 43, side)
            circ(c, e[0], e[1] - 12, 17, fill=K)
    for L in limbs[:2]: circ(c, L[2][0], L[2][1], 11, fill=K)
    for ft, side in feet: line(c, [ft, (ft[0] + side * 24, ft[1])], 13)
    c.save(); c.translate(*hc)
    detail_back(c, who)
    circ(c, 0, 0, 60, fill=(1, 1, 1), stroke=K, lw=10)
    face(c, f)
    detail_front(c, who)
    c.restore(); c.restore()
    out['head'] = (x, y - 395 * s)
    return out

def walk(t, sp=9):
    ph = math.sin(t * sp)
    return ((7 + 16 * ph, 2 + 8 * ph), (7 - 16 * ph, 2 - 8 * ph)), -abs(math.sin(t * sp)) * 10

# ---------------- objetos ----------------
def sign(c, cx, cy, sc=1.0):
    c.save(); c.translate(cx, cy); c.scale(sc, sc)
    rrect(c, -380, -235, 760, 470, 34, fill=(1, 1, 1), stroke=RED, lw=18)
    text(c, 'PROIBIDO', 0, -150, 96, RED)
    text(c, '0', 0, 8, 190, K)
    circ(c, 0, 6, 98, stroke=RED, lw=17)
    line(c, [(-68, 74), (68, -62)], 17, RED)
    text(c, 'NOTA BAIXA', 0, 165, 80, K)
    c.restore()

def car(c, x, y, sc=1.0, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(math.radians(rot)); c.scale(sc, sc)
    poly(c, [(-82, -110), (-50, -168), (58, -168), (96, -110)], fill=(0.92, 0.2, 0.2), lw=7)
    poly(c, [(-60, -114), (-40, -152), (0, -152), (0, -114)], fill=(0.75, 0.9, 1.0), lw=5)
    poly(c, [(12, -114), (12, -152), (50, -152), (76, -114)], fill=(0.75, 0.9, 1.0), lw=5)
    rrect(c, -150, -115, 300, 78, 22, fill=(0.92, 0.2, 0.2), lw=7)
    for wx in (-90, 90): circ(c, wx, -36, 31, fill=K); circ(c, wx, -36, 12, fill=(0.7, 0.7, 0.7))
    c.restore()

def desk(c, x, y, sc=1.0):
    c.save(); c.translate(x, y); c.scale(sc, sc)
    line(c, [(-120, -130), (-120, 0)], 12); line(c, [(120, -130), (120, 0)], 12)
    rrect(c, -160, -152, 320, 30, 8, fill=(0.75, 0.5, 0.26), lw=7)
    c.restore()

def chair(c, x, y, sc=1.0):
    c.save(); c.translate(x, y); c.scale(sc, sc)
    line(c, [(-60, -90), (-60, 0)], 11); line(c, [(60, -90), (60, 0)], 11)
    rrect(c, -78, -106, 156, 22, 6, fill=(0.3, 0.55, 0.95), lw=6)
    rrect(c, -78, -230, 22, 130, 6, fill=(0.3, 0.55, 0.95), lw=6)
    c.restore()

def bus(c, x, y, sc=1.0, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(math.radians(rot)); c.scale(sc, sc)
    rrect(c, -270, -240, 540, 200, 30, fill=(1, 0.8, 0.08), lw=8)
    for i in range(5): rrect(c, -240 + i * 92, -218, 70, 62, 10, fill=(0.75, 0.9, 1.0), lw=5)
    text(c, 'ESCOLAR', 0, -110, 44, K)
    for wx in (-160, 160): circ(c, wx, -40, 38, fill=K); circ(c, wx, -40, 14, fill=(0.7, 0.7, 0.7))
    c.restore()

def tank(c, x, y, sc=1.0):
    c.save(); c.translate(x, y); c.scale(sc, sc)
    rrect(c, -90, -200, 180, 200, 30, fill=(0.3, 0.6, 1.0), lw=7)
    line(c, [(-90, -140), (90, -140)], 5); line(c, [(-90, -70), (90, -70)], 5)
    c.restore()

def box(c, x, y, w=150, h=110):
    rrect(c, x - w / 2, y - h, w, h, 8, fill=(0.82, 0.62, 0.38), lw=7)
    line(c, [(x - w / 2 + 10, y - h / 2), (x + w / 2 - 10, y - h / 2)], 4, (0.5, 0.33, 0.15))

def small_paper(c, x, y, grade, sc=1.0, rot=-6):
    c.save(); c.translate(x, y); c.rotate(math.radians(rot)); c.scale(sc, sc)
    rrect(c, -95, -125, 190, 250, 8, fill=(1, 1, 1), lw=6)
    for i in range(4): line(c, [(-65, -60 + i * 38), (65, -60 + i * 38)], 5, (0.7, 0.7, 0.7))
    if grade is not None:
        circ(c, 38, -78, 40, stroke=RED, lw=8)
        text(c, grade, 38, -80, 52 if len(grade) < 2 else 42, RED)
    c.restore()

def stamp(c, x, y, txt, dt, r=110):
    if dt < 0: return
    k = cl(dt / 0.12)
    sc = 1 + 1.8 * (1 - k) ** 2
    c.save(); c.translate(x, y); c.rotate(math.radians(-12)); c.scale(sc, sc)
    circ(c, 0, 0, r, stroke=RED, lw=r * 0.13, a=k)
    c.select_font_face(FB); text(c, txt, 0, -4, r * (1.25 if len(txt) < 2 else 1.0), RED)
    c.restore()

def pencil(c, x, y, rot=-35):
    c.save(); c.translate(x, y); c.rotate(math.radians(rot))
    poly(c, [(0, 0), (22, -14), (22, 14)], fill=(0.95, 0.85, 0.65), lw=5)
    circ(c, 4, 0, 5, fill=K)
    rrect(c, 22, -14, 190, 28, 4, fill=(1, 0.8, 0.1), lw=5)
    rrect(c, 205, -14, 34, 28, 6, fill=(1, 0.55, 0.65), lw=5)
    c.restore()

def bolt(c, x, y, sc=1.0, a=1.0):
    c.save(); c.translate(x, y); c.scale(sc, sc)
    c.push_group()
    poly(c, [(-10, -60), (30, -60), (8, -10), (34, -10), (-18, 64), (-2, 8), (-28, 8)], fill=YEL, stroke=K, lw=6)
    c.pop_group_to_source(); c.paint_with_alpha(a)
    c.restore()

def sparkles(c, cx, cy, t, n=6, rad=200, a=1.0):
    rnd = random.Random(7)
    for i in range(n):
        ang = rnd.uniform(0, 6.28) + t * 0.8; rr = rad * (0.6 + 0.4 * rnd.random())
        x, y = cx + math.cos(ang) * rr, cy + math.sin(ang) * rr
        s = 14 + 10 * math.sin(t * 9 + i)
        poly(c, [(x, y - s), (x + s * 0.3, y - s * 0.3), (x + s, y), (x + s * 0.3, y + s * 0.3),
                 (x, y + s), (x - s * 0.3, y + s * 0.3), (x - s, y), (x - s * 0.3, y - s * 0.3)],
             fill=YEL, stroke=K, lw=3)

# ---------------- prova em close ----------------
PX, PY, PW, PH = 130, 190, 820, 900
QS = [('1) 7 x 8 = ?', ['54', '56', '58', '64']), ('2) 15 - 9 = ?', ['5', '6', '7', '8']),
      ('3) 100 ÷ 4 = ?', ['20', '25', '30', '40'])]

def test_paper(c, marks=0.0, checks=False, mirror=0.0, name=0.0, cat=0.0, blank=False):
    c.save(); c.translate(PX + PW / 2, PY + PH / 2); c.rotate(math.radians(-1.5)); c.translate(-PW / 2, -PH / 2)
    rrect(c, 12, 14, PW, PH, 10, fill=(0, 0, 0, 0.12), stroke=None)
    rrect(c, 0, 0, PW, PH, 10, fill=(1, 1, 1), lw=7)
    text(c, 'PROVA DE MATEMÁTICA', 50, 75, 44, K, anchor='l')
    text(c, 'NOME:', 50, 150, 34, K, font=FR, anchor='l'); line(c, [(170, 168), (520, 168)], 4, (0.6, 0.6, 0.6))
    pen = None
    if name > 0:
        c.save(); c.rectangle(180, 110, 300 * name, 70); c.clip()
        text(c, 'Rafa', 190, 145, 52, BLUEPEN, font=FR, anchor='l', italic=True); c.restore()
        pen = (180 + 140 * name, 160)
    for qi, (q, opts) in enumerate(QS):
        y = 270 + qi * 205
        text(c, q, 50, y, 40, K, font=FR, anchor='l')
        if mirror > 0 or blank or cat > 0:
            line(c, [(60, y + 95), (PW - 60, y + 95)], 4, (0.75, 0.75, 0.75))
        else:
            for oi, o in enumerate(opts):
                ox = 90 + oi * 175
                circ(c, ox, y + 80, 24, stroke=K, lw=4)
                text(c, 'ABCD'[oi], ox, y + 78, 24, K)
                text(c, o, ox + 38, y + 78, 34, K, font=FR, anchor='l')
            k = cl(marks * 3 - qi)
            if k > 0:
                ox = 90 + 175
                line(c, [(ox - 22 * k, y + 58), (ox + 22 * k, y + 102)], 8, BLUEPEN)
                if k > 0.5: line(c, [(ox + 22, y + 58), (ox + 22 - 44 * (k - 0.5) * 2, y + 102)], 8, BLUEPEN)
                if k < 1: pen = (ox + 22 * k, y + 100)
            if checks:
                line(c, [(PW - 150, y + 70), (PW - 120, y + 100), (PW - 70, y + 30)], 12, (0.15, 0.7, 0.25))
        if mirror > 0:
            k = cl(mirror * 3 - qi)
            if k > 0:
                ans = ['cinquenta e seis', 'seis', 'vinte e cinco'][qi]
                c.save(); c.rectangle(PW - 60 - 640 * k, y + 20, 640 * k, 80); c.clip()
                c.save(); c.translate(PW - 60, 0); c.scale(-1, 1)
                text(c, ans, 0, y + 65, 50, BLUEPEN, font=FR, anchor='l', italic=True)
                c.restore(); c.restore()
                if k < 1: pen = (PW - 60 - 640 * k, y + 90)
    if cat > 0:
        cx, cy = PW / 2, 560
        st = [lambda: circ(c, cx, cy, 150, stroke=BLUEPEN, lw=9),
              lambda: (line(c, [(cx - 130, cy - 70), (cx - 110, cy - 200), (cx - 40, cy - 140)], 9, BLUEPEN),
                       line(c, [(cx + 130, cy - 70), (cx + 110, cy - 200), (cx + 40, cy - 140)], 9, BLUEPEN)),
              lambda: (circ(c, cx - 55, cy - 20, 14, fill=BLUEPEN), circ(c, cx + 55, cy - 20, 14, fill=BLUEPEN),
                       poly(c, [(cx - 14, cy + 25), (cx + 14, cy + 25), (cx, cy + 42)], fill=BLUEPEN, stroke=None)),
              lambda: [line(c, [(cx + sx * 40, cy + 45 + dy), (cx + sx * 170, cy + 30 + dy * 2)], 6, BLUEPEN)
                       for sx in (-1, 1) for dy in (-10, 12)]]
        n = cat * len(st)
        for i, fn in enumerate(st):
            if n > i: fn()
        if cat < 1: pen = (cx + 150 * math.cos(n * 6), cy + 150 * math.sin(n * 6))
    if pen:
        pencil(c, pen[0], pen[1])
    c.restore()

def grade_pos(): return (PX + PW - 150, PY + 150)

def peek(c, f, x=540, s=1.7, aura=0.0):
    hy = 1575
    stick(c, x, hy + 395 * s, s, 'rafa', f, aura=aura)

# ---------------- legendas ----------------
GROUPS = []
for i, s in enumerate(SEG):
    ws = SW[i]
    for j in range(0, len(ws), 2):
        g = ws[j:j + 2]
        GROUPS.append({'seg': i, 'a': g[0]['a'], 'ws': g})
for j, g in enumerate(GROUPS):
    g['b'] = GROUPS[j + 1]['a'] if j + 1 < len(GROUPS) else TOT

def iskey(w, seg):
    n = norm(w)
    for k in SEG[seg]['k']:
        if n == k or (len(k) > 3 and k in n): return True
    return False

def caption(c, t):
    import os
    if os.environ.get('NOCAP'): return
    g = None
    for x in GROUPS:
        if x['a'] <= t < x['b']: g = x
    if g is None: return
    toks = [(w['w'].upper(), iskey(w['w'], g['seg'])) for w in g['ws']]
    size = 112
    c.select_font_face(FB); c.set_font_size(size)
    total = sum(c.text_extents(s + ' ')[4] for s, _ in toks) - c.text_extents(' ')[4]
    if total > 960: size = size * 960 / total; c.set_font_size(size); total = 960
    sc = 1 + 0.18 * max(0, 1 - (t - g['a']) / 0.09)
    c.save(); c.translate(540, 1180); c.scale(sc, sc)
    x = -total / 2
    for s, key in toks:
        adv = text(c, s, x, 0, size, YEL if key else (1, 1, 1), outline=K, ow=size * 0.2, anchor='l')
        c.set_font_size(size); x += adv + c.text_extents(' ')[4]
    c.restore()

# ---------------- cenas ----------------
BG = {1: (1, 1, 1), 2: (0.82, 0.92, 1.0), 3: (1, 1, 1), 4: (1.0, 0.9, 0.94), 5: (1.0, 0.96, 0.8), 6: (1, 1, 1)}

def cam(c, z=1.0, cx=540, cy=960, sx=0, sy=0):
    c.translate(W / 2 + sx, H / 2 + sy); c.scale(z, z); c.translate(-cx, -cy)

def shot(c, i, lt, d, t):
    S = SEG[i]
    if i == 0:
        cam(c, 1 + 0.06 * lt / d); floor(c)
        sign(c, 540, 420, 0.7 + 0.3 * pop(lt, 0.2))
        stick(c, 540, GY, 1.5, 'rafa', {'e': 'n', 'b': 'up', 'm': 'l', 'look': (0, -1)})
    elif i == 1:
        tp = wk(1, 'poder')
        z = 1.06 + punch(lt, tp, 0.1); sx, sy = shake(lt, tp, 18)
        cam(c, z, sx=sx, sy=sy); floor(c)
        sign(c, 540, 420)
        rx = lerp(540, 320, ease(lt / 0.35))
        stick(c, rx, GY, 1.5, 'rafa', {'e': 'w' if lt > tp else 'n', 'b': 'up', 'm': 'l', 'look': (1, 0)})
        lk = ease(lt / 0.45); lx = lerp(1300, 770, lk)
        if lt < tp:
            legs, bob = walk(lt) if lk < 1 else (((7, 2), (7, 2)), 0)
            o = stick(c, lx, GY + bob, 1.5, 'leo', {'e': 'h', 'm': 's'}, arms=((14, 8), (150, 168)), legs=legs)
            small_paper(c, o['R'][0], o['R'][1] - 90, '0')
        else:
            a = 0.7 + 0.3 * math.sin(lt * 12)
            stick(c, lx, GY, 1.5, 'leo', {'e': 'h', 'm': 'S', 'b': 'up'}, arms=((95, 175), (95, 175)), aura=a, biceps=True)
            sparkles(c, lx, GY - 450, lt, 7, 260)
    elif i == 2:
        cam(c, 1.0 + 0.04 * lt / d); floor(c)
        o = stick(c, 540, GY, 1.5, 'rafa', {'e': 'h', 'm': 'S'}, arms=((14, 8), (150, 168)))
        small_paper(c, o['R'][0] + 10, o['R'][1] - 100, '10', 1.2)
        sparkles(c, o['R'][0] + 10, o['R'][1] - 100, lt, 5, 170)
    elif i == 3:
        tp = wk(3, 'superforça')
        cam(c, 1 + punch(lt, tp, 0.08)); floor(c)
        stick(c, 280, GY, 1.5, 'rafa', {'e': 'w' if lt > tp else 'n', 'm': 'l', 'look': (1, 0), 'b': 'up' if lt > tp else None})
        if lt < tp:
            o = stick(c, 760, GY, 1.5, 'leo', {'e': 'h', 'm': 's'}, arms=((150, 168), (14, 8)))
            small_paper(c, o['L'][0], o['L'][1] - 90, '0')
        else:
            stick(c, 760, GY, 1.5, 'leo', {'e': 'h', 'm': 'S', 'b': 'up'}, arms=((95, 175), (95, 175)),
                  aura=0.7 + 0.3 * math.sin(lt * 12), biceps=True)
            sparkles(c, 760, GY - 450, lt, 7, 260)
    elif i == 4:
        ti = wk(4, 'inveja'); sx, sy = shake(lt, ti, 10)
        cam(c, 1 + punch(lt, ti, 0.05), sx=sx, sy=sy); floor(c)
        o = stick(c, 760, GY, 1.5, 'leo', {'e': 'h', 'm': 'S'}, arms=((14, 8), (135, 172)), aura=0.7 + 0.3 * math.sin(lt * 12))
        k = ease((lt - 0.15) / 0.6)
        hx, hy = o['R']
        cxp, cyp = lerp(hx + 330, hx, k), lerp(GY + 10, hy - 62, k)
        car(c, cxp, cyp + 2, 1.0, 6 * math.sin(lt * 5) * k)
        line(c, [(hx, hy), (hx, hy - 58)], 12)
        jealous = lt > ti
        stick(c, 270, GY, 1.5, 'rafa', {'e': 'w' if not jealous else 'half', 'b': 'ang' if jealous else 'up',
                                        'm': 'w' if jealous else 'l', 'look': (1, -1)},
              arms=((14, 8), (14, 8)) if not jealous else ((40, 150), (40, 150)))
    elif i == 5:
        z = lerp(1.0, 1.55, ease(lt / 0.5))
        cam(c, z, 540, lerp(960, 900, ease(lt / 0.5))); floor(c)
        stick(c, 540, GY, 1.5, 'rafa', {'e': 'n', 'b': 'ang', 'm': 'k'}, arms=((14, 8), (120, 172)))
    elif i == 6:
        cam(c); test_paper(c, marks=cl(lt / (d - 0.2)))
        peek(c, {'e': 'c', 'b': 'up', 'm': 'k'})
    elif i == 7:
        ta = wk(7, 'acertei'); td = wk(7, 'dez')
        cam(c, 1 + punch(lt, td, 0.06)); test_paper(c, marks=1, checks=lt > ta + 0.1)
        gx, gy = grade_pos(); stamp(c, gx, gy, '10', lt - td)
        peek(c, {'e': 'w', 'b': 'wor', 'm': 'l'} if lt > ta else {'e': 'c', 'b': 'up', 'm': 'k'})
    elif i == 8:
        cam(c); test_paper(c, mirror=cl(lt / (d - 0.2)))
        peek(c, {'e': 'half', 'b': 'sus', 'm': 'k'})
    elif i == 9:
        tn = wk(9, 'nove')
        cam(c, 1 + punch(lt, tn, 0.06)); floor(c)
        mx = 820
        line(c, [(mx - 90, 1150), (mx - 120, GY)], 10); line(c, [(mx + 90, 1150), (mx + 120, GY)], 10)
        rrect(c, mx - 165, 520, 330, 640, 24, fill=(0.82, 0.93, 1.0), lw=12)
        line(c, [(mx - 110, 600), (mx - 60, 560)], 10, (1, 1, 1)); line(c, [(mx - 120, 680), (mx - 40, 610)], 10, (1, 1, 1))
        o = stick(c, 300, GY, 1.5, 'prof', {'e': 'n', 'b': 'up', 'm': 'l', 'look': (1, 0)}, arms=((14, 8), (88, 95)))
        hx, hy = o['R']
        c.save(); c.translate(hx + 40, hy - 40)
        rrect(c, 0, -110, 170, 220, 8, fill=(1, 1, 1), lw=6)
        c.save(); c.translate(150, 0); c.scale(-1, 1); text(c, 'seis', 20, -40, 40, BLUEPEN, FR, anchor='l', italic=True)
        text(c, 'vinte', 20, 20, 40, BLUEPEN, FR, anchor='l', italic=True); c.restore()
        c.restore()
        c.save(); c.translate(mx - 85, 700)
        rrect(c, 0, -110, 170, 220, 8, fill=(1, 1, 1), lw=6)
        text(c, 'seis', 20, -40, 40, BLUEPEN, FR, anchor='l', italic=True); text(c, 'vinte', 20, 20, 40, BLUEPEN, FR, anchor='l', italic=True)
        c.restore()
        stamp(c, 540, 330, '9', lt - tn, 120)
    elif i == 10:
        tm = wk(10, 'mas'); tnm = wk(10, 'nome')
        cam(c); test_paper(c, blank=True, name=cl((lt - tm) / max(0.3, tnm + 0.3 - tm)))
        peek(c, {'e': 'w', 'b': 'up', 'm': 'l'} if lt > tnm else {'e': 'h', 'm': 's'})
    elif i == 11:
        tq = wk(11, 'quase'); sx, sy = shake(lt, tq, 14)
        cam(c, 1 + punch(lt, 0, 0.05) + punch(lt, tq, 0.07), sx=sx, sy=sy)
        test_paper(c, blank=True, name=1)
        gx, gy = grade_pos(); stamp(c, gx, gy, '1', lt)
        peek(c, {'e': 'sq', 'b': 'ang', 'm': 'w'} if lt > tq else {'e': 'w', 'b': 'wor', 'm': 'l'})
    elif i == 12:
        cam(c, 1 + 0.05 * lt / d); floor(c)
        stick(c, 300, GY, 1.5, 'nina', {'e': 'half', 'b': 'sus', 'm': 'l', 'look': (1, 0)}, arms=((14, 8), (40, 150)))
        o = stick(c, 770, GY, 1.5, 'rafa', {'e': 'n', 'b': 'up', 'm': 'l', 'look': (-1, 0), 'sweat': True}, arms=((25, 10), (14, 8)))
        small_paper(c, o['L'][0] - 20, o['L'][1] - 30, '1', 0.9)
    elif i == 13:
        k = ease(lt / 0.6)
        cam(c, lerp(1.05, 0.9, k), lerp(540, 980, k)); floor(c)
        stick(c, 300, GY, 1.5, 'nina', {'e': 'n', 'b': 'sus', 'm': 'l', 'look': (1, 0)}, arms=((14, 8), (lerp(40, 92, ease(lt / 0.3)), lerp(150, 90, ease(lt / 0.3)))))
        o = stick(c, 770, GY, 1.5, 'rafa', {'e': 'n', 'b': 'up', 'm': 'l', 'look': (1, 0)})
        small_paper(c, o['L'][0] - 20, o['L'][1] - 30, '1', 0.9)
        lo = stick(c, 1330, GY, 1.5, 'leo', {'e': 'n', 'm': 'l', 'look': (-1, 0)}, arms=((168, 178), (168, 178)), aura=0.6 + 0.3 * math.sin(lt * 12))
        for j in range(3): box(c, 1330, lo['L'][1] - 5 - j * 112)
    elif i == 14:
        k = ease(lt / 0.35)
        cam(c, lerp(0.9, 1.75, k), lerp(980, 1330, k), lerp(960, 930, k)); floor(c)
        stick(c, 770, GY, 1.5, 'rafa', {'e': 'n', 'b': 'up', 'm': 'l', 'look': (1, 0)})
        wig = 'up' if int(lt * 5) % 2 == 0 else 'sus'
        lo = stick(c, 1330, GY, 1.5, 'leo', {'e': 'h', 'b': wig, 'm': 'S', 'look': (-1, 0)}, arms=((168, 178), (168, 178)), aura=0.6 + 0.3 * math.sin(lt * 12))
        for j in range(3): box(c, 1330, lo['L'][1] - 5 - j * 112)
    elif i == 15:
        cam(c); test_paper(c, cat=cl(lt / (d - 0.25)), blank=False)
        peek(c, {'e': 'h', 'm': 's'})
    elif i == 16:
        sx, sy = shake(lt, 0, 26)
        cam(c, 1 + punch(lt, 0, 0.12), sx=sx, sy=sy)
        test_paper(c, cat=1)
        stamp(c, 540, 640, '0', lt, 300)
        peek(c, {'e': 'w', 'b': 'up', 'm': 'l'})
    elif i == 17:
        tf = wk(17, 'força'); tm = wk(17, 'mesa'); tc = wk(17, 'cadeira'); tpr = wk(17, 'professora')
        z = 0.92 + punch(lt, tf, 0.06) + punch(lt, tm, 0.03) + punch(lt, tc, 0.03) + punch(lt, tpr, 0.05)
        sx, sy = shake(lt, tpr, 10)
        cam(c, z, 540, 900, sx, sy); floor(c)
        a = cl((lt - tf) / 0.3) * (0.75 + 0.25 * math.sin(lt * 12))
        if lt < tm:
            stick(c, 540, GY, 1.5, 'rafa', {'e': 'h' if lt > tf else 'n', 'm': 'S' if lt > tf else 'l', 'b': 'up'},
                  arms=((95, 175), (95, 175)) if lt > tf else ((14, 8), (14, 8)), aura=a, biceps=lt > tf)
        else:
            o = stick(c, 540, GY, 1.5, 'rafa', {'e': 'h', 'm': 'S'}, arms=((160, 185), (160, 185)), aura=a)
            hy = o['L'][1]
            desk(c, 540, hy + 10 - 22 * max(0, 1 - (lt - tm) / 0.15))
            if lt > tc:
                chair(c, 540, hy - 142 - 30 * max(0, 1 - (lt - tc) / 0.15))
            if lt > tpr:
                ff = 1 - min(1, (lt - tpr) / 0.15)
                wv = 40 * math.sin(lt * 18)
                stick(c, 540, hy - 250 - 40 * ff, 0.75, 'prof', {'e': 'w', 'b': 'wor', 'm': 'w'},
                      arms=((120 + wv, 150), (120 - wv, 150)), legs=((60, 90), (60, 90)))
        if lt > tf: sparkles(c, 540, 1000, lt, 5, 380, 1)
    elif i == 18:
        cam(c); floor(c)
        lk = ease(lt / 0.45)
        legs, bob = walk(lt) if lk < 1 else (((7, 2), (7, 2)), 0)
        lx = lerp(-150, 230, lk)
        stick(c, lx, GY + bob, 1.5, 'leo', {'e': 'h', 'm': 'S', 'look': (1, -1)}, arms=((14, 8), (110, 150)), legs=legs)
        stick(c, 760, GY, 1.5, 'rafa', {'e': 'w', 'b': 'wor', 'm': 'l', 'look': (-1, -1)}, aura=0.6 + 0.2 * math.sin(lt * 12))
        u = ease((lt - 0.3) / 0.6)
        lx0, ly0, lw_, lh = 270, 130, 560, 110 + 450 * u
        rrect(c, lx0, ly0, lw_, lh, 12, fill=(1, 1, 1), lw=7)
        rrect(c, lx0 - 10, ly0 - 22, lw_ + 20, 40, 20, fill=(0.95, 0.9, 0.75), lw=6)
        c.save(); c.rectangle(lx0, ly0, lw_, lh); c.clip()
        text(c, 'LISTA DO ZERO', lx0 + lw_ / 2, ly0 + 70, 52, RED)
        items = [('ônibus', '1. ÔNIBUS'), ('água', "2. CAIXA D'ÁGUA"), ('escola', '3. A ESCOLA')]
        for j, (kw, s) in enumerate(items):
            tt = wk(18, kw, 99)
            if lt > tt:
                text(c, s, lx0 + 40, ly0 + 180 + j * 115, 46, K, anchor='l')
                if j == 0: bus(c, lx0 + 480, ly0 + 205, 0.16)
                if j == 1: tank(c, lx0 + 480, ly0 + 320, 0.38)
                if j == 2:
                    poly(c, [(lx0 + 440, ly0 + 420), (lx0 + 480, ly0 + 380), (lx0 + 520, ly0 + 420)], fill=(0.95, 0.4, 0.3), lw=5)
                    rrect(c, lx0 + 448, ly0 + 420, 64, 50, 3, fill=(1, 0.95, 0.8), lw=5)
        c.restore()
    elif i == 19:
        tpa = wk(19, 'passa'); tpr = wk(19, 'próximo')
        k = ease((lt - tpr) / 0.25)
        cam(c, lerp(1.0, 1.9, k), lerp(540, 760, k), lerp(960, 880, k)); floor(c)
        stick(c, 230, GY, 1.5, 'leo', {'e': 'h', 'm': 's'}, arms=((165, 175), (165, 175)))
        stick(c, 760, GY, 1.5, 'rafa', {'e': 'w', 'b': 'wor', 'm': 'w' if lt > tpr else 'l', 'look': (-1, 0), 'sweat': lt > tpr},
              aura=0.6 + 0.2 * math.sin(lt * 12))
        if lt > tpa:
            for j in range(3):
                q = ((lt - tpa) * 1.4 + j / 3) % 1
                bolt(c, lerp(260, 740, q), 760 - 120 * math.sin(q * math.pi), 1.2, a=math.sin(q * math.pi))
    elif i == 20:
        cam(c); floor(c)
        k = ease(lt / (d * 0.9))
        legs, bob = walk(lt, 11)
        stick(c, lerp(230, -200, k), GY + bob, 1.5, 'leo', {'e': 'h', 'm': 'S'}, arms=((14, 8), (165 + 12 * math.sin(lt * 14), 175)), legs=legs)
        stick(c, 760, GY, 1.5, 'rafa', {'e': 'half', 'b': 'ang', 'm': 'f', 'look': (-1, 0)}, aura=0.6 + 0.2 * math.sin(lt * 12))
    elif i == 21:
        cam(c, 1 + 0.04 * lt / d); floor(c)
        legs, bob = walk(lt, 6)
        jit = 3 * math.sin(lt * 40)
        o = stick(c, 540 + jit, GY + bob * 0.5, 1.5, 'rafa', {'e': 'half', 'b': 'wor', 'm': 'w', 'sweat': True},
                  arms=((160, 185), (160, 185)), legs=legs, aura=0.4)
        bus(c, 540 + jit, o['L'][1] + 30, 1.0, 2 * math.sin(lt * 3))
    elif i == 22:
        cam(c, 1 + 0.06 * lt / d); floor(c)
        sign(c, 540, 420)
        o = stick(c, 540, GY, 1.5, 'rafa', {'e': 'n', 'b': 'sus', 'm': 'k', 'look': (0, 1)}, arms=((14, 8), (60, 40)))
        small_paper(c, o['R'][0] + 30, o['R'][1] - 20, None, 1.1, 8)
        pencil(c, o['R'][0] + 60, o['R'][1] + 40, -60)

def frame(c, t):
    i = seg_at(t); S = SEG[i]; lt = t - S['a']; d = seg_dur(i)
    bg(c, BG[S['c']])
    c.save(); shot(c, i, lt, d, t); c.restore()
    caption(c, t)

def main():
    a = sys.argv[1:]
    if a and a[0] == 'test':
        for tt in a[1:]:
            t = float(tt); s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s)
            frame(c, t); s.write_to_png(f'out/test_{t:05.2f}.png')
        return
    p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', f'{W}x{H}', '-r', str(FPS),
                          '-i', '-', '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', 'out/video.mp4'],
                         stdin=subprocess.PIPE)
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    for n in range(NF):
        c = cairo.Context(s); c.set_operator(cairo.OPERATOR_SOURCE); setc(c, (1, 1, 1)); c.paint(); c.set_operator(cairo.OPERATOR_OVER)
        frame(c, n / FPS); s.flush(); p.stdin.write(bytes(s.get_data()))
    p.stdin.close(); p.wait(); print('frames', NF)

main()
