/**
 * What each spell looks like on the canvas layer (render/particles.ts): projectile styles keyed by
 * the class names specs already pass to `bolt`, impact presets keyed by `burst` classes, and the
 * extra shapes a projectile can't show: lightning, beams, falling meteors, ground effects and
 * souls drawn back to the player. All original, stylized shapes; no game art.
 */
import { add, emit, at, origin, rr, rand, glow, zig, K, type Pt } from './particles';

/** [bright, deep] colours, 6-digit hex (sprites append alpha). */
type Pal = readonly [string, string];
const C = {
  arcane: ['#e9d5ff', '#8b5cf6'], missile: ['#f5d0fe', '#c026d3'], barrage: ['#dbeafe', '#3b82f6'], orb: ['#a5f3fc', '#0891b2'],
  fire: ['#fed7aa', '#ea580c'], frost: ['#e0f2fe', '#38bdf8'], lava: ['#fdba74', '#c2410c'], rock: ['#d6d3d1', '#78716c'],
  storm: ['#dbeafe', '#60a5fa'], spirit: ['#ccfbf1', '#14b8a6'], void: ['#ddd6fe', '#6d28d9'], holy: ['#fef9c3', '#eab308'],
  blood: ['#fca5a5', '#b91c1c'], poison: ['#d9f99d', '#65a30d'], nature: ['#bbf7d0', '#16a34a'], shadow: ['#c7d2fe', '#4338ca'],
  steel: ['#fffbeb', '#d6d3d1'], magenta: ['#f5d0fe', '#a21caf'], kick: ['#fef08a', '#0ea5e9'],
} satisfies Record<string, Pal>;
type Col = keyof typeof C;
const RAINBOW = ['#f472b6', '#fde68a', '#67e8f9', '#a78bfa'];
const ELEM = ['#fb923c', '#38bdf8', '#a3e635'];

type Head = 'ball' | 'missile' | 'arrow' | 'rock' | 'shard' | 'hammer' | 'prism' | 'orb' | 'dagger';
type Trail = 'motes' | 'embers' | 'mist' | 'spark' | 'smoke' | 'dust' | 'none';
interface Sty { c: Col; h: Head; tr: Trail; sz: number; arc: number; imp: Imp }

/** Projectile looks, by the first class name a spec passes to bolt(). */
const BOLT: Record<string, Sty> = {
  arc: { c: 'arcane', h: 'ball', tr: 'motes', sz: 7, arc: .5, imp: 'arcane' },
  mis: { c: 'missile', h: 'missile', tr: 'motes', sz: 4, arc: 1.4, imp: 'spark' },
  misv: { c: 'missile', h: 'missile', tr: 'motes', sz: 3.5, arc: 1.2, imp: 'none' },
  bar: { c: 'barrage', h: 'missile', tr: 'spark', sz: 4.5, arc: .3, imp: 'none' },
  orb: { c: 'orb', h: 'orb', tr: 'motes', sz: 11, arc: 0, imp: 'arcane' },
  prism: { c: 'arcane', h: 'prism', tr: 'motes', sz: 8, arc: .3, imp: 'none' },
  fireball: { c: 'fire', h: 'ball', tr: 'embers', sz: 10, arc: .25, imp: 'none' },
  frost: { c: 'frost', h: 'shard', tr: 'mist', sz: 8, arc: .2, imp: 'none' },
  lava: { c: 'lava', h: 'ball', tr: 'embers', sz: 8, arc: .55, imp: 'none' },
  eblast: { c: 'storm', h: 'prism', tr: 'spark', sz: 9, arc: .3, imp: 'none' },
  rock: { c: 'rock', h: 'rock', tr: 'dust', sz: 7, arc: .9, imp: 'none' },
  mark: { c: 'magenta', h: 'ball', tr: 'motes', sz: 7, arc: .4, imp: 'none' },
  arrow: { c: 'steel', h: 'arrow', tr: 'none', sz: 2, arc: .15, imp: 'pierce' },
  aimed: { c: 'steel', h: 'arrow', tr: 'spark', sz: 2.6, arc: .08, imp: 'pierce' },
  arcarrow: { c: 'arcane', h: 'arrow', tr: 'motes', sz: 2.2, arc: .1, imp: 'none' },
  serpent: { c: 'poison', h: 'arrow', tr: 'smoke', sz: 2, arc: .15, imp: 'none' },
  hammer: { c: 'holy', h: 'hammer', tr: 'motes', sz: 9, arc: .35, imp: 'none' },
  void: { c: 'void', h: 'ball', tr: 'smoke', sz: 8, arc: .45, imp: 'none' },
  dagger: { c: 'steel', h: 'dagger', tr: 'none', sz: 3, arc: .25, imp: 'pierce' },
};

type Imp = 'arcane' | 'spark' | 'fire' | 'frost' | 'lava' | 'rock' | 'zap' | 'void' | 'holy' | 'pierce' | 'poison' | 'blood'
  | 'shadow' | 'boom' | 'kick' | 'mark' | 'prism' | 'elem' | 'slash' | 'pillar' | 'quake' | 'chill' | 'none';

const ang = () => rand() * 6.2832;
/** n particles flying out from p. */
function spray(p: Pt, n: number, k: K, col: string, sp: [number, number], life: [number, number], s: [number, number], o: Partial<Parameters<typeof add>[0]> = {}) {
  for (let i = 0; i < n; i++) { const a = ang(), v = rr(sp[0], sp[1]); add({ k, x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: rr(life[0], life[1]), s0: s[0], s1: s[1], c: col, ...o }); }
}
const flash = (p: Pt, c: string, r: number, l = .28) => add({ k: K.Glow, x: p.x, y: p.y, l, s0: r * .4, s1: r, c });
const ring = (p: Pt, c: string, r: number, sq = .42, l = .45) => add({ k: K.Ring, x: p.x, y: p.y, l, s0: r * .2, s1: r, c, sq });
const smoke = (p: Pt, n: number, c: string, rise = 30) => { for (let i = 0; i < n; i++) add({ k: K.Smoke, x: p.x + rr(-10, 10), y: p.y + rr(-6, 6), vx: rr(-15, 15), vy: -rise * rr(.5, 1.2), dr: .3, l: rr(.6, 1), s0: 8, s1: 22, c, a: .55 }); };
const drops = (p: Pt, n: number, c: string, g = 520) => { for (let i = 0; i < n; i++) add({ k: K.Shard, x: p.x, y: p.y, vx: rr(-90, 90), vy: rr(-200, -60), g, l: rr(.45, .7), s0: 3, s1: 2, c, vr: rr(-8, 8), r: ang() }); };

/** Impact at p, sized by sc. Everything is short: half a second or so. */
export function impact(kind: Imp, p: Pt, sc = 1): void {
  const S = (n: number) => Math.max(1, Math.round(n * sc));
  switch (kind) {
    case 'arcane': flash(p, C.arcane[1], 34 * sc); flash(p, C.arcane[0], 14 * sc, .2); spray(p, S(12), K.Spark, C.arcane[0], [120, 260], [.25, .4], [1.6, .4], { dr: .05 }); spray(p, S(6), K.Glow, C.arcane[1], [10, 40], [.5, .8], [3, 1], { g: -40 }); ring(p, C.arcane[0], 40 * sc, 1, .35); break;
    case 'spark': flash(p, C.missile[1], 16 * sc, .2); spray(p, S(5), K.Spark, C.missile[0], [90, 180], [.18, .3], [1.3, .3], { dr: .05 }); break;
    case 'fire': flash(p, C.fire[1], 40 * sc, .35); flash(p, '#fff7ed', 14 * sc, .18); spray(p, S(16), K.Glow, '#fb923c', [60, 200], [.35, .7], [3.5, .8], { g: -120, dr: .08 }); smoke(p, S(4), '#2b1a12', 40); break;
    case 'frost': flash(p, C.frost[1], 32 * sc); flash(p, '#ffffff', 10 * sc, .18); drops(p, S(9), C.frost[0], 600); spray(p, S(6), K.Glow, C.frost[0], [10, 40], [.6, 1], [9, 16], { a: .25, dr: .3 }); break;
    case 'chill': ring(p, C.frost[0], 48 * sc, .32, .7); spray(p, S(10), K.Glow, C.frost[0], [20, 60], [.5, .9], [3, 1], { g: -30, sq: .4 }); break;
    case 'lava': impact('fire', p, sc * .9); drops(p, S(8), '#f97316', 700); break;
    case 'rock': flash(p, '#a8a29e', 18 * sc, .2); drops(p, S(9), '#a8a29e', 760); smoke(p, S(4), '#57534e', 20); break;
    case 'zap': flash(p, C.storm[1], 30 * sc, .25); for (let i = 0; i < 3; i++) { const a = ang(), r = rr(18, 34) * sc; add({ k: K.Arc, x: p.x, y: p.y, x2: p.x + Math.cos(a) * r, y2: p.y + Math.sin(a) * r, l: rr(.12, .22), s0: 1.2, s1: .6, c: C.storm[1] }); } spray(p, S(8), K.Spark, C.storm[0], [140, 260], [.2, .32], [1.4, .3], { dr: .05 }); break;
    case 'void': for (let i = 0; i < S(14); i++) { const a = ang(), r = rr(30, 46) * sc; add({ k: K.Glow, x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r, vx: -Math.cos(a) * r * 3, vy: -Math.sin(a) * r * 3, l: .32, s0: 3, s1: 1, c: C.void[0] }); } flash(p, C.void[1], 36 * sc, .45); smoke(p, S(5), '#1e1040', 18); break;
    case 'shadow': smoke(p, S(6), '#170f2e', 15); flash(p, C.shadow[1], 26 * sc, .35); spray(p, S(6), K.Glow, C.shadow[0], [20, 70], [.4, .7], [2.4, .6]); break;
    case 'holy': flash(p, C.holy[1], 40 * sc, .4); flash(p, '#ffffff', 14 * sc, .2); for (let i = 0; i < S(7); i++) add({ k: K.Spark, x: p.x + rr(-18, 18) * sc, y: p.y + rr(-6, 14), vy: -rr(220, 380), dr: .2, l: rr(.3, .5), s0: 2, s1: .5, c: C.holy[0] }); ring(p, C.holy[0], 44 * sc, .38, .5); break;
    case 'pierce': flash(p, '#fef3c7', 14 * sc, .16); spray(p, S(6), K.Spark, '#fde68a', [120, 220], [.15, .26], [1.2, .3], { dr: .04 }); break;
    case 'poison': flash(p, C.poison[1], 22 * sc, .3); drops(p, S(7), '#84cc16', 480); smoke(p, S(3), '#1f2e0a', 20); break;
    case 'blood': drops(p, S(7), '#b91c1c', 560); break;
    case 'slash': spray(p, S(7), K.Spark, '#fff7ed', [140, 280], [.16, .26], [1.3, .3], { dr: .04 }); break;
    case 'boom': flash(p, C.magenta[1], 56 * sc, .5); flash(p, '#ffffff', 20 * sc, .22); ring(p, C.magenta[0], 70 * sc, .45, .6); spray(p, S(18), K.Spark, C.magenta[0], [160, 320], [.3, .5], [2, .4], { dr: .05 }); break;
    case 'kick': flash(p, C.kick[0], 24 * sc, .2); spray(p, S(8), K.Spark, C.kick[0], [150, 240], [.18, .28], [2, .5], { dr: .04 }); break;
    case 'mark': ring(p, C.magenta[0], 34 * sc, .4, .8); ring(p, C.magenta[1], 22 * sc, .4, .6); for (let i = 0; i < S(8); i++) { const a = i / 8 * 6.2832; add({ k: K.Glow, x: p.x + Math.cos(a) * 26 * sc, y: p.y + Math.sin(a) * 11 * sc, vy: -rr(20, 50), l: .7, s0: 2.6, s1: .8, c: C.magenta[0] }); } break;
    case 'prism': flash(p, '#f9a8d4', 30 * sc, .3); RAINBOW.forEach(c => spray(p, S(4), K.Spark, c, [120, 240], [.25, .4], [1.6, .4], { dr: .05 })); break;
    case 'elem': flash(p, '#a78bfa', 34 * sc, .35); ELEM.forEach(c => spray(p, S(5), K.Glow, c, [60, 180], [.3, .55], [3, .8], { dr: .1 })); break;
    case 'pillar': { const g = { x: p.x, y: p.y }; add({ k: K.Decal, x: g.x, y: g.y, l: .9, s0: 30 * sc, s1: 38 * sc, c: '#ea580c', sq: .3, a: .9 });
      add({ k: K.Decal, x: g.x, y: g.y - 40 * sc, l: .45, s0: 26 * sc, s1: 16 * sc, c: '#f97316', sq: 2.2, a: .8 });
      for (let i = 0; i < S(22); i++) add({ k: K.Glow, x: g.x + rr(-24, 24) * sc, y: g.y, vy: -rr(120, 320) * sc, dr: .5, l: rr(.4, .8), s0: rr(5, 9), s1: 1, c: i % 3 ? '#fb923c' : '#fde68a' }); smoke(g, S(4), '#2b1a12', 60); break; }
    case 'quake': add({ k: K.Smoke, x: p.x, y: p.y, l: .9, s0: 30 * sc, s1: 42 * sc, c: '#0c0a09', sq: .3, a: .8 }); ring(p, '#a8a29e', 44 * sc, .3, .5); drops({ x: p.x, y: p.y - 4 }, S(9), '#a8a29e', 800); smoke({ x: p.x, y: p.y - 6 }, S(4), '#57534e', 25); break;
    case 'none': break;
  }
}

/** The canvas look that goes with each burst() class the specs use (the DOM burst still draws its own shape). */
const BURST: Record<string, [Imp, number]> = {
  'b-arc': ['arcane', 1], 'b-mis': ['spark', 1], 'b-wrath': ['arcane', 1.4], 'b-fire': ['fire', 1], 'b-pyro': ['fire', 1.6],
  'b-scorch': ['fire', .6], 'b-frost': ['frost', 1], 'b-ae': ['arcane', .8], 'b-fs': ['pillar', 1], 'b-nova': ['chill', 1],
  'b-prism': ['prism', 1], 'b-zap': ['zap', 1], 'b-lava': ['lava', 1], 'b-eblast': ['elem', 1], 'b-rock': ['rock', 1],
  'b-flame': ['fire', .6], 'b-quake': ['quake', 1], 'b-slash': ['slash', 1], 'b-blood': ['blood', 1], 'b-stab': ['slash', .7],
  'b-garrote': ['blood', .8], 'b-shadow': ['shadow', 1], 'b-kick': ['kick', 1], 'b-mark': ['mark', 1], 'b-boom': ['boom', 1],
  'b-holy': ['holy', 1], 'b-poison': ['poison', 1], 'b-void': ['void', 1], 'b-pierce': ['pierce', 1],
};
/** Where on a nameplate an effect lands: the art's middle, or its feet for ground effects. */
export const hitPt = (np: Element, feet = false): Pt => at(np.querySelector('.sprw') || np, feet ? .9 : .5);
const GROUNDED = new Set<Imp>(['pillar', 'quake', 'chill']);
/** Canvas part of burst(); returns false when the class has no canvas look. */
/** Bursts whose canvas look replaces the CSS one (the others keep their CSS shape, such as slashes). */
export const OWN = new Set(['b-arc', 'b-mis', 'b-fire', 'b-pyro', 'b-lava', 'b-shadow', 'b-kick', 'b-rock', 'b-quake', 'b-fs']);
export function burstFx(np: Element, cls: string): boolean {
  const names = cls.split(/\s+/), m = BURST[names[0]]; if (!m) return false;
  impact(m[0], hitPt(np, GROUNDED.has(m[0])), m[1] * (names.includes('sm') ? .6 : names.includes('big') ? 1.5 : 1)); return true;
}

const ease = (u: number) => u * (.55 + .45 * u);
/** A projectile from the player to a nameplate, following it if it moves; `then` runs on impact. */
export function projectile(cls: string, np: Element, dur: number, then?: () => void, from?: Pt, jit = 0): void {
  const names = cls.split(/\s+/), st = BOLT[names[0]] || BOLT.arc, sc = names.includes('big') ? 1.4 : 1, pal = C[st.c];
  const a = from || origin(), side = rand() < .5 ? -1 : 1, t0 = performance.now();
  const jx = rr(-jit, jit), jy = rr(-jit, jit) * .3;
  let b = hitPt(np, !!jit), px = a.x, py = a.y, acc = 0;
  if (!from) flash(a, pal[1], st.sz * 2.6 * sc, .22);
  emit({ step(now, dt, x) {
    if (np.isConnected) { b = hitPt(np, !!jit); b.x += jx; b.y += jy; }
    const u = Math.min(1, (now - t0) / dur), e = ease(u), dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1,
      off = Math.sin(Math.PI * e) * st.arc * side * L * .18, nx = px, ny = py;
    px = a.x + dx * e - dy / L * off; py = a.y + dy * e + dx / L * off;
    const mx = px - nx, my = py - ny, d = Math.hypot(mx, my) || 1, ux = mx / d, uy = my / d;
    trail(st, pal, px, py, ux, uy, (acc += d));
    if (acc > 8) acc %= 8;
    head(x, st, pal, px, py, ux, uy, sc, now);
    if (u >= 1) { if (then) then(); else impact(st.imp, b, sc); return false; }
    return true;
  } });
}

function trail(st: Sty, pal: Pal, x: number, y: number, ux: number, uy: number, acc: number) {
  if (acc < 8) return;
  const s = st.sz;
  switch (st.tr) {
    case 'motes': add({ k: K.Glow, x: x + rr(-2, 2), y: y + rr(-2, 2), vx: rr(-20, 20), vy: rr(-20, 20), l: rr(.2, .4), s0: s * .55, s1: .5, c: pal[1] }); break;
    case 'embers': add({ k: K.Glow, x, y, vx: -ux * 40 + rr(-25, 25), vy: -uy * 40 + rr(-25, 10), g: -60, l: rr(.25, .45), s0: s * .6, s1: 1, c: rand() < .5 ? '#fb923c' : '#fde68a' });
      if (rand() < .3) add({ k: K.Smoke, x, y, vy: -20, l: .5, s0: s * .6, s1: s * 1.6, c: '#2b1a12', a: .4 }); break;
    case 'mist': add({ k: K.Glow, x, y, vx: rr(-10, 10), vy: rr(-10, 10), l: .35, s0: s * .8, s1: s * 1.6, c: pal[1], a: .35 }); break;
    case 'spark': add({ k: K.Spark, x, y, vx: -ux * 120 + rr(-40, 40), vy: -uy * 120 + rr(-40, 40), l: .18, s0: 1.4, s1: .3, c: pal[0] }); break;
    case 'smoke': add({ k: K.Smoke, x, y, vx: rr(-10, 10), vy: rr(-15, 0), l: .45, s0: s * .5, s1: s * 1.5, c: st.c === 'void' ? '#1e1040' : '#1a2e05', a: .6 });
      add({ k: K.Glow, x, y, l: .2, s0: s * .4, s1: .5, c: pal[1] }); break;
    case 'dust': add({ k: K.Smoke, x, y, l: .4, s0: 3, s1: 9, c: '#57534e', a: .4 }); break;
  }
}

function head(x: CanvasRenderingContext2D, st: Sty, pal: Pal, px: number, py: number, ux: number, uy: number, sc: number, now: number) {
  const s = st.sz * sc;
  switch (st.h) {
    case 'ball': glow(x, px, py, s * 2.4, pal[1], .9); glow(x, px, py, s * 1.1, pal[0], 1); break;
    case 'missile': glow(x, px - ux * s, py - uy * s, s * 2, pal[1], .7); glow(x, px, py, s * 1.3, pal[0], 1); break;
    case 'orb': glow(x, px, py, s * 2.2, pal[1], .85); glow(x, px, py, s, '#ffffff', .9);
      for (let i = 0; i < 3; i++) { const a = now / 160 + i * 2.094; glow(x, px + Math.cos(a) * s * 1.4, py + Math.sin(a) * s * .6, 3, pal[0], .9); } break;
    case 'prism': { const cs = st.c === 'storm' ? ELEM : RAINBOW, c = cs[Math.floor(now / 70) % cs.length]; glow(x, px, py, s * 2.4, c, .9); glow(x, px, py, s, '#ffffff', .9); break; }
    case 'arrow': case 'dagger': {
      const L = st.h === 'arrow' ? 26 : 14; x.globalAlpha = 1; x.strokeStyle = pal[0]; x.lineWidth = s; x.lineCap = 'round';
      x.beginPath(); x.moveTo(px, py); x.lineTo(px - ux * L, py - uy * L); x.stroke(); glow(x, px, py, 7, pal[1], .8);
      if (st.c !== 'steel') glow(x, px - ux * L * .5, py - uy * L * .5, 12, pal[1], .55); break;
    }
    case 'rock': case 'shard': case 'hammer': {
      x.save(); x.translate(px, py); x.rotate(st.h === 'shard' ? Math.atan2(uy, ux) + 1.5708 : now / (st.h === 'hammer' ? 70 : 120));
      if (st.h === 'rock') { x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = '#78716c'; x.strokeStyle = '#1c1917'; x.lineWidth = 1.2;
        x.beginPath(); x.moveTo(-s, -s * .3); x.lineTo(-s * .2, -s); x.lineTo(s, -s * .4); x.lineTo(s * .7, s * .8); x.lineTo(-s * .5, s); x.closePath(); x.fill(); x.stroke(); }
      else if (st.h === 'shard') { x.globalAlpha = 1; x.fillStyle = pal[0]; x.beginPath(); x.moveTo(0, -s * 1.4); x.lineTo(s * .45, 0); x.lineTo(0, s * 1.1); x.lineTo(-s * .45, 0); x.fill(); }
      else { x.globalAlpha = 1; x.fillStyle = pal[0]; x.fillRect(-s * .18, -s, s * .36, s * 2); x.fillRect(-s * .7, -s, s * 1.4, s * .7); }
      x.restore(); x.globalCompositeOperation = 'lighter'; glow(x, px, py, s * 2.2, pal[1], st.h === 'rock' ? .2 : .75); break;
    }
  }
}

/** Lightning from the player (or from another nameplate, for a chain) to a nameplate. */
export function lightning(np: Element, from?: Element, col: Col = 'storm'): void {
  const b = hitPt(np), a = from ? hitPt(from) : origin(), c = C[col];
  for (let i = 0; i < 3; i++) add({ k: K.Arc, x: a.x, y: a.y, x2: b.x, y2: b.y, l: .1 + i * .07, s0: 2.2 - i * .5, s1: 1, c: c[1] });
  if (!from) flash(a, c[1], 18, .2);
  impact('zap', b, 1);
}

/** A held beam from the player to a nameplate for `dur` ms (Void Ray). */
export function ray(np: Element, dur: number, col: Col = 'void'): void {
  const a = origin(), c = C[col], t0 = performance.now(); let acc = 0;
  emit({ step(now, dt, x) {
    const u = (now - t0) / dur; if (u >= 1) return false;
    const b = np.isConnected ? hitPt(np) : null; if (!b) return false;
    const w = (u < .1 ? u / .1 : u > .85 ? (1 - u) / .15 : 1) * (1 + .15 * Math.sin(now / 40));
    x.lineCap = 'round'; x.strokeStyle = c[1]; x.globalAlpha = .35 * w; x.lineWidth = 22 * w; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke();
    x.strokeStyle = c[0]; x.globalAlpha = .8 * w; x.lineWidth = 7 * w; x.stroke();
    x.strokeStyle = '#ffffff'; x.globalAlpha = w; x.lineWidth = 2 * w; x.stroke();
    if (rand() < .5) zig(x, a.x, a.y, b.x, b.y, c[0], .5 * w, 1);
    glow(x, a.x, a.y, 16 * w, c[1], .9); glow(x, b.x, b.y, 26 * w, c[1], .9);
    if ((acc += dt) > .03) { acc = 0; spray(b, 2, K.Spark, c[0], [80, 200], [.15, .28], [1.4, .3], { dr: .05 }); }
    return true;
  } });
}

/** Something falling from above onto a nameplate (meteors, a hammer of light). */
export function fall(cls: string, np: Element, dur: number, imp: Imp, then?: () => void): void {
  const b = hitPt(np, true), j = imp === 'pierce' ? 26 : 0;
  // Starts above the HUD, off to the right, and lands at the feet (spread out for a rain of arrows).
  projectile(cls, np, dur, () => { impact(imp, at(np.querySelector('.sprw') || np, .9), j ? .8 : 1.2); then?.(); }, { x: b.x + rr(50, 90), y: -30 }, j || .001);
}

/** A ground effect under a nameplate that lingers for `dur` ms (Consecration, a trap, Earthquake). */
export function ground(np: Element, dur: number, col: Col): void {
  const c = C[col], t0 = performance.now(); let acc = 0;
  emit({ step(now, dt, x) {
    const u = (now - t0) / dur; if (u >= 1 || !np.isConnected) return false;
    const g = hitPt(np, true), w = u < .15 ? u / .15 : u > .75 ? (1 - u) / .25 : 1;
    if (col === 'rock') { x.globalCompositeOperation = 'source-over'; glow(x, g.x, g.y, 48, '#0c0a09', .7 * w, false, .3); x.globalCompositeOperation = 'lighter'; }
    else { glow(x, g.x, g.y, 46, c[1], .55 * w, false, .3); glow(x, g.x, g.y, 30, c[0], .25 * w, false, .3); }
    if ((acc += dt) > .045) { acc = 0; add({ k: K.Glow, x: g.x + rr(-38, 38), y: g.y + rr(-8, 8), vy: -rr(30, 90), l: rr(.4, .7), s0: rr(2.5, 4.5), s1: .6, c: rand() < .5 ? c[0] : c[1], a: w }); }
    return true;
  } });
}

/** Souls pulled from nameplates back to the player (Reap). */
export function gather(nps: Element[], col: Col = 'void'): void {
  const o = origin();
  nps.forEach((np, i) => { const b = hitPt(np); setTimeout(() => {
    const t0 = performance.now(), side = rand() < .5 ? -1 : 1;
    emit({ step(now, dt, x) {
      const u = Math.min(1, (now - t0) / 520), e = u * u, dx = o.x - b.x, dy = o.y - b.y, off = Math.sin(Math.PI * u) * 60 * side,
        L = Math.hypot(dx, dy) || 1, px = b.x + dx * e - dy / L * off, py = b.y + dy * e + dx / L * off;
      add({ k: K.Glow, x: px, y: py, l: .3, s0: 5, s1: 1, c: C[col][1] }); glow(x, px, py, 7, C[col][0], 1);
      if (u >= 1) { flash(o, C[col][1], 22, .25); return false; }
      return true;
    } });
  }, i * 70); });
}

/** A burst of power around the player (cooldowns, transformations), with a ground ring. */
export function empower(col: Col, big = false): void {
  const o = origin(), c = C[col], g = { x: o.x, y: o.y + 34 };
  flash(o, c[1], big ? 80 : 48, big ? .8 : .5); flash(o, '#ffffff', big ? 26 : 16, .3); ring(g, c[0], big ? 160 : 100, .3, .7); if (big) ring(g, c[1], 120, .3, 1);
  // a column of light rising from the ground ring
  add({ k: K.Decal, x: o.x, y: o.y - 20, l: big ? 1 : .7, s0: 30, s1: 40, c: c[1], sq: 2.6, a: .7 });
  for (let i = 0; i < (big ? 34 : 16); i++) { const a = ang(), r = rr(20, big ? 90 : 60);
    add({ k: i % 3 ? K.Glow : K.Spark, x: o.x + Math.cos(a) * r, y: g.y + Math.sin(a) * r * .3, vy: -rr(90, 240), dr: .35, l: rr(.5, 1), s0: rr(2.5, 4.5), s1: .5, c: i % 2 ? c[0] : c[1] }); }
}
/** A ring rolling out from the player along the ground (Arcane Explosion, Frost Nova). */
export function groundNova(col: Col): void { const o = origin(); ring({ x: o.x, y: o.y + 30 }, C[col][0], 210, .3, .6); ring({ x: o.x, y: o.y + 30 }, C[col][1], 170, .3, .75); flash(o, C[col][1], 40, .3); }
export type { Col, Imp };
