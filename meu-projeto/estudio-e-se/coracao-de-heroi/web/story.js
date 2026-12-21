// "E se você recebesse o coração de um herói?" — vertical, 800 frames (voz.wav 26,66 s)
const TOTAL = 800;
const FLASHES = [463, 645];
const ks = (y) => 0.5 * (0.94 + y / 2500);
const G = (who, x, y, o = {}) => Object.assign({ who, x, y, s: ks(y), layer: 'front' }, o);
const B = (x, y, o = {}) => G('heroi', x, y, o);
const pop = (f, a, b = a + 8) => backOut(prog(f, a, b));
const tagS = (f, f0, f1, text, y = 250) => (f >= f0 && f < f1 ? [{ text, y, k: pop(f, f0) * (1 - prog(f, f1 - 8, f1)) }] : []);
const heartOn = (a, o = {}) => { const [x, y] = chestPos(a); return Object.assign({ type: 'heart', x, y, r: 34 * (a.s / 0.5), rate: 1.3 }, o); };
const yank = (f, f0, f1) => easeIn(prog(f, f0, f1));

const SHOTS = [
  // 1 — hook: hospital, glowing hero heart; bed starts shaking ("não sabe ficar parado")
  { f0: 0, f1: 136, light: () => 'day', dof: { room: 3 },
    cam: [{ f: 0, x: -60, y: -180, z: 2.1 }, { f: 70, x: -40, y: -260, z: 1.5, e: 'o' }, { f: 136, x: 0, y: -300, z: 1.2 }],
    kicks: [{ f: 96, a: 10 }, { f: 114, a: 12 }],
    build(f) {
      const shake = f >= 93 ? 6 + 4 * Math.sin(f * 0.5) : 0;
      const kid = B(-70, 80, { sit: true, s: 0.5, expr: f < 60 ? 'surprised' : f < 93 ? 'happy' : 'shocked', look: f < 60 ? [0, 0.7] : [0.6, 0], hop: f >= 93 ? Math.abs(Math.sin(f * 0.55)) * 26 : 0, pose: f >= 93 ? 'cheeks' : 'hang' });
      return { world: { set: 'hospital' },
        actors: [{ type: 'hbed', x: -60, y: 380, s: 1, layer: 'back', blanket: false, shake }, kid,
          { type: 'monitor', x: 430, y: 420, s: 0.75, layer: 'back', rate: f < 93 ? 1.3 : 3 },
          G('medico', -560, 400, { expr: f < 93 ? 'happy' : 'surprised', look: [1, -0.3], pose: f >= 93 ? 'cheeks' : 'hang' })],
        fx: [heartOn(kid, { rate: f < 93 ? 1.4 : 4, rings: f >= 93, glow: f >= 93 ? 1.4 : 1 })] };
    } },
  // 2 — first minute: the monitor goes wild and explodes
  { f0: 137, f1: 246, light: () => 'day', dof: { room: 2 },
    cam: [{ f: 137, x: 150, y: -300, z: 1.15 }, { f: 225, x: 330, y: -420, z: 1.45 }, { f: 231, x: 330, y: -420, z: 1.45 }, { f: 246, x: 200, y: -350, z: 1.2, e: 'o' }],
    kicks: [{ f: 231, a: 26 }],
    build(f) {
      const rate = lerp(1.5, 10, easeIn(prog(f, 160, 230)));
      const boomed = f >= 231;
      const kid = B(-70, 80, { sit: true, s: 0.5, expr: boomed ? 'shocked' : 'worried', look: [1, -0.2], hop: !boomed ? Math.abs(Math.sin(f * 0.6)) * 14 : 0, pose: boomed ? 'cheeks' : 'hang' });
      const fx = [heartOn(kid, { rate: boomed ? 3 : rate * 0.6, rings: true, glow: 1.3 })];
      if (boomed) { fx.push({ type: 'boom', x: 430, y: 420 - 1080 * 0.75, t: prog(f, 231, 248), r: 420 }); fx.push({ type: 'smoke', x: 430, y: 420 - 1150 * 0.75, f0: 231 }); }
      return { world: { set: 'hospital' },
        actors: [{ type: 'hbed', x: -60, y: 380, s: 1, layer: 'back', blanket: false, shake: boomed ? 0 : 4 }, kid,
          { type: 'monitor', x: 430, y: 420, s: 0.75, layer: 'back', rate, boom: boomed ? 1 : 0 },
          G('medico', -560, 400, { expr: boomed ? 'scared' : 'worried', look: [1, -0.4], pose: boomed ? 'cheeks' : 'hang', hop: boomed && f < 245 ? 30 * Math.sin(prog(f, 231, 245) * Math.PI) : 0 })],
        fx, screen: tagS(f, 139, 205, '1º MINUTO') };
    } },
  // 3 — first day: lifts the bed with one hand... with the nurse on top
  { f0: 247, f1: 355, light: () => 'day', dof: { room: 3 },
    cam: [{ f: 247, x: 0, y: -320, z: 1.2 }, { f: 300, x: 0, y: -360, z: 1.1 }, { f: 330, x: 30, y: -640, z: 0.9, e: "o" }, { f: 355, x: 30, y: -660, z: 0.95 }],
    kicks: [{ f: 300, a: 14 }],
    build(f) {
      const up = backOut(prog(f, 282, 302));
      const bedY = lerp(390, -120, up), bedX = lerp(-330, 40, up);
      const kid = B(0, 380, { expr: f < 282 ? 'neutral' : f < 316 ? 'proud' : 'grin', look: f < 316 ? [-0.6, 0] : [0, -0.9], pose: f >= 282 ? 'lift1' : 'hang' });
      const nurse = G('enf', bedX + 40, bedY - 330, { sit: true, s: 0.42, expr: f < 300 ? 'happy' : 'scared', look: f < 300 ? [1, 0] : [0, 0.9], pose: f >= 300 ? 'cheeks' : 'hang', layer: 'front' });
      return { world: { set: 'hospital' },
        actors: [kid, { type: 'hbed', x: bedX, y: bedY, s: 0.85, layer: 'front', blanket: true, shake: f >= 300 && f < 330 ? 5 : 0 }, Object.assign(nurse, { y: bedY - 300 })],
        fx: [heartOn(kid, { rate: 2 })].concat(f >= 316 && f < 345 ? [{ type: 'exclaim', x: bedX + 260, y: bedY - 760, k: pop(f, 316), txt: '!!' }] : []),
        screen: tagS(f, 249, 300, '1º DIA') };
    } },
  // 4 — first week: a cry for help pulls the chest through the window
  { f0: 356, f1: 462, light: () => 'day', dof: { room: 2 },
    cam: [{ f: 356, x: 200, y: -560, z: 0.95 }, { f: 420, x: 300, y: -640, z: 0.9 }, { f: 462, x: 520, y: -900, z: 0.82, e: 'o' }],
    kicks: [{ f: 422, a: 16 }],
    build(f) {
      const t = yank(f, 424, 452);
      const x = lerp(-60, 900, t), y = lerp(380, -1150, t * t);
      const kid = B(x, y, { s: 0.54, expr: f < 394 ? 'happy' : f < 422 ? 'surprised' : 'shocked', look: [1, -0.5], pose: f >= 422 ? 'flyR' : 'hang', rot: f >= 422 ? 0.5 * Math.min(1, (f - 422) / 8) : 0, noShadow: f >= 424, tilt: f >= 422 ? 0.1 : 0 });
      const [cx, cy] = chestPos(kid);
      const fx = [heartOn(kid, { rate: f >= 394 ? 4 : 1.4, rings: f >= 394 })];
      if (f >= 394 && f < 460) fx.push({ type: 'speech', x: 840, y: -1750, text: 'SOCORRO!', fs: 64, k: pop(f, 394) });
      if (f >= 418 && f < 430) fx.push({ type: 'pull', x0: cx, y0: cy, x1: 840, y1: -1150 });
      if (f >= 424) fx.push({ type: 'speed', x: x - 300, y: y - 300, dir: -1 });
      return { world: { set: 'hospital', window: prog(f, 424, 436) },
        actors: [{ type: 'hbed', x: -700, y: 400, s: 0.9, layer: 'back', blanket: true }, kid], fx,
        screen: tagS(f, 358, 418, '1ª SEMANA') };
    } },
  // 5 — even a cat stuck in a tree
  { f0: 463, f1: 501, light: () => 'day', dof: { room: 2 },
    cam: [{ f: 463, x: 250, y: -650, z: 0.85 }, { f: 501, x: 420, y: -700, z: 0.95 }],
    kicks: [{ f: 486, a: 10 }],
    build(f) {
      const t = easeOut(prog(f, 463, 486));
      const kid = B(lerp(-700, 560, t), lerp(-1300, -560, t), { s: 0.5, expr: f < 486 ? 'stern' : 'proud', look: [1, 0.2], pose: f < 486 ? 'flyR' : 'carry', cape: true, noShadow: true, rot: f < 486 ? 0.35 : 0.05 });
      const caught = f >= 486;
      const cat = caught ? { cat: true, x: kid.x + 40, y: kid.y - 120, s: 0.3, happy: true } : { cat: true, x: 760, y: -490, s: 0.3, meow: 0.5 + 0.5 * Math.sin(f * 0.6) };
      return { world: { set: 'cidade' },
        actors: [{ type: 'tree', x: 300, y: 420, s: 0.8, layer: 'back' }, kid, Object.assign(cat, { layer: 'front' })],
        fx: [heartOn(kid, { rate: 2.5 })].concat(caught ? [{ type: 'sparkle', x: kid.x + 200, y: kid.y - 450, k: 0.6 }] : [{ type: 'speed', x: kid.x - 320, y: kid.y - 250, dir: -1 }]) };
    } },
  // 6 — a hero's heart never rests (night, close on the chest)
  { f0: 502, f1: 560, light: () => 'dark', dof: { room: 5 },
    cam: [{ f: 502, x: 0, y: -200, z: 2.3 }, { f: 560, x: 0, y: -250, z: 1.9 }],
    build(f) {
      const kid = B(0, 380, { expr: f < 539 ? 'worried' : 'scared', look: [0, 0.8] });
      const [cx, cy] = chestPos(kid);
      return { world: { set: 'hospital', night: 1 }, actors: [kid], fx: [heartOn(kid, { rate: 2.4, rings: true, glow: 1.6 })],
        lights: [{ x: cx, y: cy, r: 520, i: 1, col: 'rgba(255,80,110,.45)' }] };
    } },
  // 7 — montage: no sleep, no lunch, not even a full shower
  { f0: 561, f1: 644, light: (f) => (f < 587 ? 'dark' : 'day'), dof: { room: 3 },
    cam: [{ f: 561, x: -120, y: -380, z: 1.25 }, { f: 586, x: -80, y: -400, z: 1.35 }, { f: 587, x: 0, y: -330, z: 1.3 }, { f: 603, x: 30, y: -330, z: 1.4 }, { f: 604, x: 0, y: -420, z: 1.25 }, { f: 644, x: 60, y: -440, z: 1.35 }],
    kicks: [{ f: 574, a: 14 }, { f: 590, a: 14 }, { f: 612, a: 16 }],
    build(f) {
      if (f < 587) { // bed
        const t = yank(f, 574, 586);
        const kid = G('heroi', lerp(-180, 900, t), lerp(-60, -500, t), { sit: t < 0.05, s: 0.5, expr: f < 574 ? 'bliss' : 'shocked', look: [1, 0], rot: t * 0.6, pose: f >= 574 ? 'flyR' : 'hang', noShadow: true });
        return { world: { set: 'bedroom', sun: 0 }, actors: [kid].concat(t < 0.05 ? [{ type: 'blanket', x: -180, y: 60, layer: 'front' }] : []),
          fx: [heartOn(kid, { rate: 3 })].concat(f < 574 ? [{ type: 'zzz', x: -40, y: -560 }] : [{ type: 'speed', x: kid.x - 320, y: kid.y - 250, dir: -1 }]),
          lights: [{ x: 0, y: -300, r: 700, i: 0.9 }] };
      }
      if (f < 604) { // lunch
        const t = yank(f, 590, 602);
        const kid = B(lerp(-180, 900, t), lerp(330, -200, t), { s: 0.52, expr: f < 590 ? 'happy' : 'shocked', look: [1, 0], pose: f >= 590 ? 'flyR' : 'hang', rot: t * 0.5, noShadow: t > 0 });
        return { world: { set: 'lunch' }, actors: [kid, { type: 'plate', x: 120, y: 420, s: 0.9, steam: true }],
          fx: [heartOn(kid, { rate: 3 })].concat(t > 0 ? [{ type: 'speed', x: kid.x - 320, y: kid.y - 250, dir: -1 }] : []) };
      }
      // shower
      const t = yank(f, 612, 628);
      const kid = B(lerp(-60, 950, t), lerp(380, -300, t), { s: 0.54, expr: f < 612 ? 'bliss' : 'shocked', look: [1, -0.3], pose: f < 612 ? 'cheeks' : 'towel', rot: t * 0.5, noShadow: t > 0 });
      const [hx, hy] = headPos(kid);
      return { world: { set: 'banho', water: 1 }, actors: [kid],
        fx: [{ type: 'foam', x: hx, y: hy - 120, w: 340, h: 140, n: 14 }, heartOn(kid, { rate: 3 })].concat(t > 0 ? [{ type: 'speed', x: kid.x - 320, y: kid.y - 250, dir: -1 }] : []) };
    } },
  // 8 — one month later: the most famous hero in the city
  { f0: 645, f1: 728, light: () => 'day', dof: {},
    cam: [{ f: 645, x: 0, y: -250, z: 1.05 }, { f: 700, x: 0, y: -1500, z: 0.62 }, { f: 728, x: 60, y: -1450, z: 0.66 }],
    build(f) {
      const crowd = [['bia', -420, 430], ['lara', -150, 470], ['rita', 140, 450], ['duda', 400, 430], ['nina', -280, 560], ['joana', 260, 560]];
      const A = crowd.map(([w, x, y], i) => G(w, x, y, { expr: i % 2 ? 'laugh' : 'happy', look: [0, -0.9], pose: 'up', hop: Math.max(0, Math.sin(f * 0.35 + i)) * 40 }));
      const t = prog(f, 690, 728);
      const kid = B(lerp(-900, 900, t), lerp(-1150, -1350, t), { s: 0.5, expr: 'proud', look: [1, 0], pose: 'flyR', cape: true, rot: 0.3, noShadow: true });
      if (f >= 690) A.push(kid);
      const fx = [{ type: 'confetti', n: 40, x0: -700, w: 1400, y0: -2400, h: 2600, f0: 645 }];
      if (f >= 690) fx.push(heartOn(kid, { rate: 2 }));
      return { world: { set: 'cidade', billboard: 1, bbx: 0 }, actors: A, fx, screen: tagS(f, 647, 700, '1 MÊS DEPOIS') };
    } },
  // 9 — twist: all you wanted was to go back to bed (pulled away on "cama")
  { f0: 729, f1: TOTAL - 1, light: () => 'eve', dof: { room: 2 },
    cam: [{ f: 729, x: 0, y: -2250, z: 1.3 }, { f: 776, x: 0, y: -2270, z: 1.6, r: -3 }, { f: TOTAL - 1, x: 120, y: -2270, z: 1.4, r: 2 }],
    kicks: [{ f: 779, a: 20 }],
    build(f) {
      const t = yank(f, 779, 795);
      const kid = B(lerp(0, 1100, t), lerp(-1930, -2250, t) + Math.sin(f * 0.08) * 12, { s: 0.5, expr: f < 765 ? 'bored' : f < 779 ? 'squint' : 'shocked', look: [0, 0.4], pose: f < 779 ? 'hang' : 'flyR', cape: true, noShadow: true, rot: t * 0.5, tilt: f < 779 ? -0.06 : 0 });
      const fx = [heartOn(kid, { rate: f < 779 ? 1.6 : 5, rings: f >= 779 })];
      if (f >= 735 && f < 779) fx.push({ type: 'zzz', x: kid.x + 140, y: kid.y - 470 });
      if (f >= 779) fx.push({ type: 'speed', x: kid.x - 320, y: kid.y - 250, dir: -1 });
      return { world: { set: 'cidade', eve: 1 }, actors: [kid], fx };
    } },
];
function shotAt(f) { for (const s of SHOTS) if (f >= s.f0 && f <= s.f1) return s; return f < 0 ? SHOTS[0] : SHOTS[SHOTS.length - 1]; }
