"""Per-talent table for all 52 Druid talents -> docs/forever-druid-research/talent-table.md (reads screen.res.json)."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
# effect type from thott.bot's talent text (build 1.60.1.71309, 2026-12-05); 'who' = which spec's rotation it could touch
TYPE = {
 'starlightWrath': 'numbers: Wrath/Starfire cast time and Wrath mana', 'genesis': 'passive: periodic damage +10%',
 'moonglow': 'numbers: mana cost', 'moonAndStars': 'numbers: Moonfire damage and crit, no pushback on Starfire',
 'naturesMajesty': 'passive: crit', 'naturesReach': 'passive: range and hit', 'improvedEntanglingRoots': 'other: utility',
 'naturesSplendor': 'numbers: Moonfire and Insect Swarm duration', 'insectSwarm': 'adds a spell', 'vengeance': 'passive: crit damage',
 'improvedStarfire': 'other: stun proc', 'overgrowth': 'other: utility', 'naturesGrace': 'adds a proc: haste after a spell crit',
 'eclipse': 'adds a buff: Wrath crit, makes Starfire faster', 'dreamstate': 'other: Innervate on others', 'moonkinForm': 'adds a form and aura',
 'ferocity': 'numbers: energy cost', 'furor': 'other: energy refund on shapeshift', 'feralSwiftness': 'other: movement',
 'feralInstinct': 'numbers: Swipe damage', 'brutalImpact': 'other: utility', 'thickHide': 'passive: armor',
 'shreddingAttacks': 'numbers: Shred costs 18 less energy (flips the builder)', 'savageFury': 'passive: melee damage',
 'feralCharge': 'adds a spell (Bear Form only)', 'sharpenedClaws': 'passive: crit', 'predatoryStrikes': 'passive: attack power',
 'lacerate': 'adds a spell (bear threat)', 'predatoryDiscipline': 'changes a spell: Ferocious Bite energy rule',
 'bloodFrenzy': 'adds a proc: extra combo point on crit', 'leaderOfThePack': 'passive: raid crit aura',
 'naturalInstinct': 'passive: crit damage', 'rendAndTear': 'passive: +15% on bleeding targets', 'naturalReaction': 'other: dodge and rage (bear)',
 'primalBite': 'adds a spell (not on the sim list)', 'shiftingPower': 'adds a spell: mana to energy',
 'naturesFocus': 'other: pushback', 'heartOfTheWild': 'passive: stats in forms', 'naturalist': 'passive: +10% all damage (and heal cast time)',
 'reflection': 'passive: mana regen', 'naturalShapeshifter': 'numbers: shapeshift mana cost', 'subtlety': 'other: threat',
 'giftOfNature': 'healing only', 'bloom': 'healing only', 'tranquilSpirit': 'healing only', 'improvedRejuvenation': 'healing only',
 'swiftmend': 'adds a healing spell', 'naturesSwiftness': 'adds a spell (instant Nature cast; unused by the sim list)', 'livingSpirit': 'passive: spirit',
 'improvedTranquility': 'healing only', 'improvedRegrowth': 'healing only', 'wildGrowth': 'adds a healing spell',
}
# what the sim's own lists branch on (Feral: talent_is_known / talent_rank in adaptive.apl.siml; Balance: spell and aura availability)
GATE = {'bloodFrenzy': 'Feral list branches on it (thresholds)', 'predatoryDiscipline': 'Feral list branches on it', 'shiftingPower': 'Feral list branches on it',
        'shreddingAttacks': 'Feral list branches on it', 'insectSwarm': 'Balance list: dot line is skipped when not known',
        'eclipse': 'Balance list: Starfire line needs the aura', 'moonkinForm': 'Balance start form'}
RELEVANT = {'shreddingAttacks': 'yes', 'shiftingPower': 'yes', 'predatoryDiscipline': 'maybe', 'bloodFrenzy': 'maybe',
            'insectSwarm': 'yes', 'eclipse': 'yes', 'moonkinForm': 'maybe', 'naturesGrace': 'no'}
def med(xs): xs = sorted(xs); return xs[len(xs) // 2] if xs else None
if __name__ == '__main__':
    r = json.load(open(f'{WORK}/screen.res.json'))
    spells = lambda o: {spell_name(s['id']): s['casts'] for s in o.get('spells', [])}
    L = ['# Forever Druid: all 52 talents', '',
         'Screen: each talent toggled alone (zeroed if the preset has it, else set to its max) on the Cat, Hybrid and Balance presets; 4000 fights of 180 s, seed 101. '
         'Noise is about 0.07% of DPS, so I treat under 0.4% as zero. "Presses" lists spells whose casts per fight changed by 15% or more (and by at least 0.5 casts). '
         'The Cat, Hybrid and Balance columns are the DPS gain from having the talent over not having it (rest of the preset unchanged; a talent that does not touch that spec shows 0). '
         'Balance and Feral each have one sim list, so "Presses change?" is read from the preset that has or lacks the talent.', '',
         '| Talent | Tree | Ranks | Effect (thott.bot text) | Presses change? | Cat | Hybrid | Balance | Sim list branches on it |', '|---|---|---|---|---|---|---|---|---|']
    for n, tr, row, mx, pre in T:
        cells = []; press = set()
        for b in PRESETS:
            base = r[f'{b}|base']; o = r[f'{b}|{n}']
            has = parse(PRESETS[b][1]).get(n, 0)
            pct = ((base['dps'] / o['dps'] if has else o['dps'] / base['dps']) - 1) * 100   # gain from having the talent
            cells.append(f'{pct:+.1f}%' if abs(pct) >= 0.4 else '0')
            a, c = spells(base), spells(o)
            for k in set(a) | set(c):
                x, y = a.get(k, 0), c.get(k, 0)
                if k.startswith(('other_id', 'item_id')) or 'Attack' in k: continue
                if abs(x - y) >= 0.5 and abs(x - y) >= 0.15 * max(x, y): press.add(k)
        L.append(f'| {FANCY[n]} | {TREES[tr]} | {mx} | {TYPE.get(n, "")} | {", ".join(sorted(press)) or "no"} | ' + ' | '.join(cells) + f' | {GATE.get(n, "")} |')
    open(sys.argv[1] if len(sys.argv) > 1 else f'{WORK}/talent-table.md', 'w').write('\n'.join(L) + '\n')
