"""Marksmanship pack check (dev-time only): the popular 5/41/5 build on WoWSims' lists and switches.
Setup as in README.md. Usage: python3 mm_verify.py   (writes $HUNTER_WORK/mm_verify.res.json and prints the table)"""
import lib
B = '5-0053552511521051-5'   # cen_mm1, 37% of level 60 Marksmanship Hunters (thott.bot, 2026-12-05)
d = lib.parse(B)
nolw = lib.fmt({k: v for k, v in d.items() if k != 'loneWolf'})
ex = []
def add(label, t, pet='Cat', apl='turret', v=None):
    e = {'label': label, 'talents': t, 'apl': apl, 'gear': 'prebis_turret', 'pet': pet, 'dist': 12, 'reaction': True, 'duration': 180}
    if v: e['vars'] = v
    ex.append(e)
add('turret (pet, Lone Wolf wasted)', B); add('turret, no pet (Lone Wolf active)', B, 'PetNone')
add('no Lone Wolf, pet', nolw); add('no Lone Wolf, no pet', nolw, 'PetNone')
add('Aimed Shot off', B, v={'Use Aimed Shot': 'false'}); add('Arcane Shot off', B, v={'Use Arcane Shot': 'false'}); add('Sniper Shot off', B, v={'Use Sniper Shot': 'false'})
add('Multi-Shot on (one target)', B, v={'Use Multi-Shot': 'true'})
add('turret_hawk list', B, apl='turret_hawk'); add('default (weave) list', B, apl='default'); add('turret_multi list', B, apl='turret_multi')
add('sim preset mm (7/39/5, pet)', '502-0053552501520051-5')
res = lib.run(ex, 'mm_verify', iters=3000)
for k, o in res.items():
    sp = {s['name']: round(s['casts'], 1) for s in o.get('spells', []) if s['name'] in ('Arcane Shot', 'Aimed Shot', 'Sniper Shot', 'Serpent Sting', 'Multi-Shot')}
    print(f"{k:40s} {o['dps']:6.0f}  {sp}")
