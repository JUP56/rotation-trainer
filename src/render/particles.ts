/**
 * A small canvas particle layer for spell effects, drawn over the practice HUD (#hudTop) in the
 * #fct layer. No engine, no images: every particle is a cached radial-gradient sprite, a line or a
 * path. The loop only runs while something is on screen and stops by itself.
 *
 * It has its own random numbers: the page's Math.random is seeded in tests, and effects must not
 * change the fight they decorate.
 */
import { $ } from '../core/util';

export type Pt = { x: number; y: number };
/** Particle kinds: glow sprite, spark line, smoke puff, ring, shard, lightning arc, ground decal, slash. */
export const enum K { Glow, Spark, Smoke, Ring, Shard, Arc, Decal, Slash }

export interface P {
  k: K; x: number; y: number; vx: number; vy: number;
  /** gravity (px/s²), drag (per second, 0..1 of speed kept), age, life (s) */
  g: number; dr: number; t: number; l: number;
  /** size at birth and death, colour, peak alpha, rotation and spin, vertical squash (rings, decals) */
  s0: number; s1: number; c: string; a: number; r: number; vr: number; sq: number;
  /** lightning end point, or a slash's length */
  x2?: number; y2?: number;
}
/** Something that runs over several frames (a projectile, a beam). Returns false when done. */
export interface Emitter { step(now: number, dt: number, x: CanvasRenderingContext2D): boolean }

let seed = 0x2f6b9a1;
/** 0..1, independent of Math.random. */
export const rand = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 4294967296; };
export const rr = (a: number, b: number) => a + rand() * (b - a);

const MAX = 700;
const parts: P[] = [];
const ems: Emitter[] = [];
let cv: HTMLCanvasElement | null = null, ctx: CanvasRenderingContext2D | null = null, raf = 0, last = 0, dpr = 1;
let failed = false;

/** True when the canvas works; the DOM effects are the fallback. */
export function ready(): boolean {
  if (ctx && cv?.isConnected) return true;
  if (failed) return false;
  const host = $('fct'); if (!host) return false;
  cv = document.createElement('canvas'); cv.className = 'fxc'; cv.setAttribute('aria-hidden', 'true');
  ctx = cv.getContext('2d');
  if (!ctx) { failed = true; cv = null; return false; }
  host.prepend(cv); return true;
}

/** The HUD box every effect position is measured from. */
export const box = () => $('hudTop').getBoundingClientRect();
/** Centre of an element, relative to the HUD. */
export function at(el: Element, fy = .5): Pt {
  const b = box(), r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2 - b.left, y: r.top + r.height * fy - b.top };
}
/** Where the player's spells start: above the middle of the buff bar. */
export function origin(): Pt {
  const b = box(), a = ($('auras') || $('hudTop')).getBoundingClientRect();
  return { x: a.left + a.width / 2 - b.left, y: a.top - b.top - 6 };
}

export function add(p: Partial<P> & { k: K; x: number; y: number }): void {
  if (parts.length >= MAX) parts.shift();
  parts.push({ vx: 0, vy: 0, g: 0, dr: 1, t: 0, l: .5, s0: 6, s1: 6, c: '#fff', a: 1, r: 0, vr: 0, sq: 1, ...p });
  run();
}
export function emit(e: Emitter): void { ems.push(e); run(); }

function run() { if (!raf && ready()) { last = performance.now(); raf = requestAnimationFrame(frame); } }

const sprites = new Map<string, HTMLCanvasElement>();
/** A soft round sprite in one colour, white-hot in the middle when `hot`. */
function sprite(c: string, hot: boolean): HTMLCanvasElement {
  const key = c + hot; let s = sprites.get(key); if (s) return s;
  s = document.createElement('canvas'); s.width = s.height = 64;
  const g = s.getContext('2d')!, gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  if (hot) { gr.addColorStop(0, '#fff'); gr.addColorStop(.18, c); } else gr.addColorStop(0, c);
  gr.addColorStop(.45, c + (hot ? '88' : 'aa')); gr.addColorStop(1, c + '00');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); sprites.set(key, s); return s;
}
/** Draw a glow sprite of radius `r`. */
export function glow(x: CanvasRenderingContext2D, px: number, py: number, r: number, c: string, a: number, hot = true, sq = 1): void {
  if (r <= 0 || a <= 0) return;
  x.globalAlpha = Math.min(1, a); x.drawImage(sprite(c, hot), px - r, py - r * sq, r * 2, r * 2 * sq);
}
/** A jagged lightning line between two points, redrawn with new kinks each frame. */
export function zig(x: CanvasRenderingContext2D, ax: number, ay: number, bx: number, by: number, c: string, a: number, w: number): void {
  const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy), n = Math.max(3, Math.round(len / 18)), nx = -dy / len, ny = dx / len;
  x.beginPath(); x.moveTo(ax, ay);
  for (let i = 1; i < n; i++) { const u = i / n, o = rr(-1, 1) * Math.min(14, len * .08); x.lineTo(ax + dx * u + nx * o, ay + dy * u + ny * o); }
  x.lineTo(bx, by); x.lineCap = x.lineJoin = 'round';
  x.globalAlpha = a * .35; x.strokeStyle = c; x.lineWidth = w * 3.2; x.stroke();
  x.globalAlpha = a; x.strokeStyle = '#fff'; x.lineWidth = w; x.stroke();
}

function frame(now: number) {
  // raf stays set while the frame runs, so add() inside it doesn't start a second loop.
  if (!ctx || !cv) { raf = 0; return; }
  const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
  const hb = $('hudTop'); if (!hb) { parts.length = ems.length = 0; raf = 0; return; }
  const w = hb.clientWidth, h = hb.clientHeight, d = Math.min(2, devicePixelRatio || 1);
  if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d) || d !== dpr) { dpr = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
  const x = ctx; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); x.globalCompositeOperation = 'lighter';
  for (let i = 0; i < ems.length; i++) if (!ems[i].step(now, dt, x)) ems.splice(i--, 1);
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i]; p.t += dt; if (p.t >= p.l) { parts.splice(i--, 1); continue; }
    const k = Math.pow(p.dr, dt); p.vx *= k; p.vy *= k; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
    const u = p.t / p.l, s = p.s0 + (p.s1 - p.s0) * u, fade = p.a * (u < .15 ? u / .15 : 1 - (u - .15) / .85);
    switch (p.k) {
      case K.Glow: glow(x, p.x, p.y, s, p.c, fade); break;
      case K.Decal: glow(x, p.x, p.y, s, p.c, fade, false, p.sq); break;
      case K.Smoke: x.globalCompositeOperation = 'source-over'; glow(x, p.x, p.y, s, p.c, fade * .8, false, p.sq); x.globalCompositeOperation = 'lighter'; break;
      case K.Spark: case K.Slash: {
        const sp = Math.hypot(p.vx, p.vy) || 1, L = p.k === K.Slash ? (p.x2 || 40) * Math.min(1, u * 4) : Math.min(18, sp * .035) + 2,
          ux = p.k === K.Slash ? Math.cos(p.r) : p.vx / sp, uy = p.k === K.Slash ? Math.sin(p.r) : p.vy / sp;
        x.globalAlpha = fade; x.strokeStyle = p.c; x.lineWidth = s; x.lineCap = 'round';
        x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - ux * L, p.y - uy * L); x.stroke(); break;
      }
      case K.Ring: x.globalAlpha = fade; x.strokeStyle = p.c; x.lineWidth = Math.max(.5, 3.5 * (1 - u)); x.beginPath(); x.ellipse(p.x, p.y, s, s * p.sq, 0, 0, 6.2832); x.stroke(); break;
      case K.Shard: x.globalCompositeOperation = 'source-over'; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.globalAlpha = fade; x.fillStyle = p.c; x.beginPath(); x.moveTo(0, -s); x.lineTo(s * .45, 0); x.lineTo(0, s); x.lineTo(-s * .45, 0); x.fill(); x.restore(); x.globalCompositeOperation = 'lighter'; break;
      case K.Arc: zig(x, p.x, p.y, p.x2!, p.y2!, p.c, fade, s); break;
    }
  }
  x.globalAlpha = 1;
  if (parts.length || ems.length) raf = requestAnimationFrame(frame); else { raf = 0; x.clearRect(0, 0, w, h); }
}
