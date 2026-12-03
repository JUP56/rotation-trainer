/* Shared by every trainer: buff icons. */

/** Glyph paths by name (the spec's GLY). */
export type Glyphs = Record<string, string>;
export type IconFn = (g: string, c1: string, c2: string) => string;

/** A square spell icon: the glyph over a radial gradient from c1 to c2. */
export function iconWith(GLY: Glyphs, g: string, c1: string, c2: string): string { return `<svg viewBox="0 0 40 40" aria-hidden="true"><defs><radialGradient id="g-${g}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs><rect width="40" height="40" fill="url(#g-${g})"/>${GLY[g]}</svg>`; }
/** A buff or debuff: icon, stack count n, time left tm and name; dimmed when not active. gi is a game-icon layer. */
export function auraWith(icon: IconFn, on: unknown, g: string, c1: string, c2: string, name: string, tm?: string | number | false, n?: string | number | false, gi = ''): string { return `<div class="buff${on ? '' : ' off'}" title="${name}${on ? '' : ' (not active)'}"><span class="ic">${icon(g, c1, c2)}${gi}${on && n ? `<span class="n">${n}</span>` : ''}</span><span class="tm">${on && tm ? tm : ''}</span><span class="nm">${name}</span></div>`; }
