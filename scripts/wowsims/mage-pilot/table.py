import os
import json,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
S=json.load(open(os.path.join(os.environ.get('PILOT_WORK','/tmp/exp'),'screen.res.json'))); S2=json.load(open(os.path.join(os.environ.get('PILOT_WORK','/tmp/exp'),'screen2.res.json')))
# (display name, type, relevant, why/what the rotation does with it)
C={
'wand_specialization':('Wand Specialization','passive stat','no','Wand damage only.'),
'improved_channeling':('Improved Channeling','passive','no','Pushback resistance; the sim has no pushback.'),
'arcane_resilience':('Arcane Resilience','passive stat','no','Armor.'),
'arcane_subtlety':('Arcane Subtlety','passive stat','no','-resist on all spells; flat DPS.'),
'magic_absorption':('Magic Absorption','passive','no','Resist/mana on resists; not modelled.'),
'arcane_concentration':('Arcane Concentration','proc (Clearcasting)','no','Free cast is not read by any preset rotation; flat DPS and mana.'),
'missile_barrage':('Missile Barrage','proc/buff (adds an Arcane Missiles line)','YES','Adds the "Missiles on proc" line and changes which loop is best (see factorial).'),
'arcane_geometry':('Arcane Geometry','passive','no','Range.'),
'arcane_impact':('Arcane Impact','passive stat','no','Arcane crit.'),
'arcane_blast':('Arcane Blast','adds a spell','YES','The Arcane engine; Wrath, Power and the stack logic hang off it.'),
'arcane_shielding':('Arcane Shielding','passive','no','Mana Shield/Mage Armor.'),
'improved_counterspell':('Improved Counterspell','utility','no','Silence.'),
'arcane_meditation':('Arcane Meditation','passive (mana regen)','no','DPS +1-1.5% but never changes the best rotation (factorial).'),
'arcane_wrath':('Arcane Wrath','adds a spell','YES (line gate)','Adds the Wrath lines; without it the filler must be Scorch/Fireball.'),
'presence_of_mind':('Presence of Mind','adds a spell','YES (line gate)','PoM + Arcane Blast / Pyroblast sequence.'),
'arcane_mind':('Arcane Mind','passive stat','no','Intellect and crit damage.'),
'arcane_instability':('Arcane Instability','passive stat','no','+% damage and crit.'),
'arcane_power':('Arcane Power','adds a spell (cooldown)','YES (line gate)','Cooldown; used through the cooldown line.'),
'incineration':('Incineration','numbers (crit)','no','Crit on Blast/Fire Blast/Scorch; feeds Heating Up but the line does not change.'),
'accelerant':('Accelerant','numbers (cast time)','maybe','Shorter Wrath/Fireball/FFB; best rotation unchanged except a +0.4% switch in one build.'),
'ignite':('Ignite','passive (DoT)','no','Extra damage from Fire crits.'),
'flame_throwing':('Flame Throwing','passive','no','Range.'),
'impact':('Impact','utility','no','Stun; bosses are immune.'),
'burning_soul':('Burning Soul','passive','no','Pushback.'),
'improved_flamestrike':('Improved Flamestrike','numbers (AoE crit)','no','AoE only; no single-target line.'),
'pyroblast':('Pyroblast','adds a spell','YES','Adds the Pyroblast lines.'),
'improved_fire_blast':('Improved Fire Blast','numbers (cooldown 8s -> 6s)','YES','Flips the best loop in builds without Missile Barrage (factorial).'),
'improved_scorch':('Improved Scorch','proc/debuff (adds a Scorch-maintenance line)','YES (line gate)','Scorch refresh line in Fire builds (deepFire and ffb lists).'),
'improved_fire_ward':('Improved Fire Ward','utility','no','Defensive.'),
'heating_up':('Heating Up','proc/buff (gates Pyroblast)','YES','The Pyroblast line fires on 3 stacks. Without it the Pyroblast line must be dropped (see the trap below).'),
'master_of_elements':('Master of Elements','passive (mana)','no','Mana refund.'),
'critical_mass':('Critical Mass','passive stat','no','Fire crit.'),
'blast_wave':('Blast Wave','adds a spell','no (single target)','Not in any single-target list; AoE/utility.'),
'fire_power':('Fire Power','passive','no','+damage per Fire effect.'),
'combustion':('Combustion','adds a spell (cooldown)','maybe','Pressed through the cooldown line; small DPS.'),
'frost_warding':('Frost Warding','passive','no','Defensive.'),
'improved_frostbolt':('Improved Frostbolt','numbers (cast time)','no','Frostbolt 0.1 s per rank.'),
'precision':('Precision','passive (hit)','no','Hit chance; 6-7% DPS but no priority change.'),
'ice_shards':('Ice Shards','passive stat','no','Frost crit damage.'),
'frostbite':('Frostbite','proc','no (about 0)','Chance for Fingers of Frost; removing it costs under 1% in the Frost and Frostfire presets.'),
'improved_frost_nova':('Improved Frost Nova','utility','no',''),
'permafrost':('Permafrost','utility','no',''),
'frost_channeling':('Frost Channeling','passive (mana)','no','Frost mana cost.'),
'improved_blizzard':('Improved Blizzard','AoE','no',''),
'ice_lance':('Ice Lance','adds a spell','YES (Frost)','Frost list casts Ice Lance on Fingers of Frost.'),
'arctic_reach':('Arctic Reach','passive','no','Range.'),
'ice_block':('Ice Block','defensive spell','no',''),
'shatter':('Shatter','passive (crit vs frozen)','maybe (Frost)','Crit on Frozen targets.'),
'improved_cone_of_cold':('Improved Cone of Cold','numbers','maybe (Frost)','Cone damage.'),
'cold_snap':('Cold Snap','adds a spell (cooldown)','maybe (Frost)','Frost list casts it when Cone of Cold has 7 s or more left; removing it costs about 0% in the preset build, so its value is real but tiny.'),
'fingers_of_frost':('Fingers of Frost','proc/buff','YES (Frost, FFB)','Gates Ice Lance in the Frost list and Fire Blast/FFB in the Frostfire list.'),
'winters_chill':("Winter's Chill",'proc/buff (stacks)','YES (Frost)','Frost list casts Cone of Cold at 5 stacks.'),
'ice_barrier':('Ice Barrier','adds a spell (buff)','YES (Frost)','Frost list recasts it for the +15% Frost damage buff.'),
}
def delta(Rm,b,n,apl,base_apl):
    base=Rm[f'{b}|base|{base_apl}']['dps']; return 100*(Rm[f'{b}|{n}|{apl}']['dps']/base-1)
rows=[]
for n,tr,ti,mx in T:
    name,typ,rel,why=C[n]
    ev=[]
    # own-rotation DPS delta (toggle) on each base
    for b,own,R in [('A','arcane',S),('AF','arcaneFireFill',S),('F','deepFire',S),('FR','frost',S2),('FF','ffb',S2)]:
        base=R[f'{b}|base|{own}']['dps']; v=R[f'{b}|{n}|{own}']['dps']
        ev.append(100*(v/base-1))
    # does the best rotation change?
    sw=[]
    for b,own,R,aps in [('A','arcane',S,['arcane','arcaneFireFill','deepFire','ffb']),('AF','arcaneFireFill',S,['arcane','arcaneFireFill','deepFire','ffb']),('F','deepFire',S,['arcane','arcaneFireFill','deepFire','ffb']),('FR','frost',S2,['frost','ffb','deepFire']),('FF','ffb',S2,['frost','ffb','deepFire'])]:
        r={a:R[f'{b}|{n}|{a}']['dps'] for a in aps}; best=max(r,key=r.get)
        sw.append(100*(r[best]/r[own]-1) if best!=own else 0)
    rows.append((n,name,typ,rel,why,ev,sw))
json.dump(rows,open(os.path.join(os.environ.get('PILOT_WORK','/tmp/exp'),'table.json'),'w'))
print('| Talent | Effect type | Rotation-relevant | DPS change when the talent is taken away (or added at max rank if the build lacks it), same rotation, on Arcane / Arcane-Fire / Fire / Frost / Frostfire builds (%) | Extra DPS from switching to a better rotation (%), same five builds | Evidence |')
print('|---|---|---|---|---|---|')
for n,name,typ,rel,why,ev,sw in rows:
    print(f'| {name} | {typ} | {rel} | '+' / '.join(f'{x:+.1f}' for x in ev)+' | '+' / '.join(f'{x:.1f}' for x in sw)+f' | {why} |')
