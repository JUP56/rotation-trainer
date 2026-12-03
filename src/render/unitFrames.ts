/** Player and target unit frames in the game's style: round portrait, name, level, health. */


/** Class-coloured round portrait with the class's initial (we don't ship game portraits). */
export function playerPortrait(initial: string): string {
  return `<span class="port"><b>${initial}</b></span>`;
}

export function targetPortrait(spriteSvg: string): string {
  return `<span class="port enemy">${spriteSvg}</span>`;
}

export interface UnitInfo { name: string; level: string; hp: number; boss: boolean }

export function targetFrameHTML(spriteSvg: string, u: UnitInfo | null): string {
  if (!u) return '';
  return `${targetPortrait(spriteSvg)}<div class="uf-body"><div class="uf-name"><span class="un">${u.name}</span><span class="ul${u.boss ? ' skull' : ''}">${u.level}</span></div>`
    + `<div class="rbar hp tf-hp"><i style="width:${u.hp}%"></i><span>${u.hp}%</span></div></div>`;
}
