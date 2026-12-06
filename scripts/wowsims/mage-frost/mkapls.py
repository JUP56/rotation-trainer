"""Build the Frost APL variants used by the Frost pass (dev-time). Writes JSON files to $PILOT_WORK/apl/."""
import json,os,copy
W=os.environ.get('PILOT_WORK','/tmp/exp'); SRC=os.environ.get('WOWSIMS_DIR','/tmp/wsf')+'/ui/specs/mage/dps/apls/frost.apl.json'
os.makedirs(W+'/apl',exist_ok=True)
base=json.load(open(SRC))
AM={"action":{"condition":{"auraIsActive":{"auraId":{"spellId":400589},"includeReactionTime":True}},"castSpell":{"spellId":{"spellId":10212}}}}
def put(name,apl): json.dump(apl,open(f'{W}/apl/{name}.json','w'))
put('frost',base)
# Missile Barrage line: Arcane Missiles whenever the Barrage buff is up (Frostbolt procs it at 10/20%)
for pos,name in [(3,'frost_am_top'),(len(base['priorityList'])-1,'frost_am_last')]:
    a=copy.deepcopy(base); a['priorityList'].insert(pos,AM); put(name,a)
# Frost list without Cone of Cold on Winter's Chill (what a build without Winter's Chill gets anyway) - sanity
a=copy.deepcopy(base); a['priorityList']=[p for i,p in enumerate(a['priorityList']) if i!=4]; put('frost_nocone',a)
# Ice Lance on Fingers of Frost at any time (not only while casting Frostbolt), ahead of Frostbolt
IL={"action":{"condition":{"auraIsActive":{"auraId":{"spellId":400669},"includeReactionTime":True}},"castSpell":{"spellId":{"spellId":1240047}}}}
a=copy.deepcopy(base); a['priorityList'].insert(len(a['priorityList'])-1,IL); put('frost_il_any',a)
print(os.listdir(W+'/apl'))
# Winter's Chill rank gate: Cone of Cold fires at the talent's max stacks, not always 5
for r in (1,2,3,4):
    a=copy.deepcopy(base)
    a['priorityList'][4]['action']['condition']['cmp']['rhs']['const']['val']=str(r)
    put(f'frost_wc{r}',a)
# Arcane Missiles right after the Ice Lance line (Method: "Incineration Pure ST"), and gated to Winter's Chill-less builds is a build rule, not an APL change
a=copy.deepcopy(base); a['priorityList'].insert(6,AM); put('frost_am_afterIL',a)
# Arcane Missiles on Missile Barrage only while mana is below a threshold (mana-short builds), after the Ice Lance line
for pct in (40,60,80):
    a=copy.deepcopy(base)
    g=copy.deepcopy(AM); g['action']['condition']={"and":{"vals":[AM['action']['condition'],{"cmp":{"op":"OpLe","lhs":{"currentManaPercent":{}},"rhs":{"const":{"val":f"{pct}%"}}}}]}}
    a['priorityList'].insert(6,g); put(f'frost_am_mana{pct}',a)
