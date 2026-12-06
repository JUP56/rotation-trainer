"""Doctored copies of the sim's Druid rotations (dev-time only): the sim's own APL is the base; variants force one of its
talent gates to 'not known' (the player ignores that line) or replace the priority list with the trainer page's fixed rule."""
import os, re
from lib import BIN, WORK, snake

FERAL_APL = f'{BIN}/ui/specs/druid/feralcat/apls/adaptive.apl.siml'
BAL_APL = f'{BIN}/ui/specs/druid/balance/defaults.siml'
FERAL_GATES = ['blood_frenzy', 'predatory_discipline', 'shifting_power', 'shredding_attacks']

def _w(name, text):
    p = f'{WORK}/{name}.siml'; open(p, 'w').write(text); return p

def feral_ablate(gate):
    """Every talent_is_known(gate) becomes false and talent_rank(gate) 0: the talent still works, the list never branches on it."""
    t = open(FERAL_APL).read()
    t = t.replace(f'talent_is_known({gate})', 'false').replace(f'talent_rank({gate})', '0')
    return _w(f'feral_no_{gate}', t)

def feral_force(gate):
    """The list believes the talent is known whether or not it is (the player runs the line for a talent they lack)."""
    t = open(FERAL_APL).read()
    t = t.replace(f'talent_is_known({gate})', 'true')
    return _w(f'feral_force_{gate}', t)

PAGE_PRIORITY = '''priority:
  cast faerie_fire if spell(faerie_fire).is_known and target.aura(faerie_fire).should_refresh(max_overlap=0s)
  move 5 if unit_distance > 5
  wait until not unit_distance > 5 if unit_distance > 5
  cast ravage if aura(prowl).is_active
  cast cat_form if not aura(cat_form).is_active
  autocast_other_cooldowns
  cast other.resource_potion on self if $mana_potion_fits_and_is_needed
  cast ferocious_bite if aura(cat_form).is_active and current_combo_points >= 5 and dot(rip).remaining_time >= 3s and (current_energy >= 70 or aura(clearcasting).is_active and current_energy >= 40)
  cast shifting_power if spell(shifting_power).is_known and spell(shifting_power).can_cast and aura(cat_form).is_active and current_energy <= 50
  cast shred if aura(cat_form).is_active and aura(clearcasting).is_active and current_combo_points < 5
  cast ferocious_bite if aura(cat_form).is_active and current_combo_points >= 5 and target.time_until_target_dies < 10s
  cast rip if aura(cat_form).is_active and current_combo_points >= 5 and target.aura(rip).is_inactive and target.time_until_target_dies >= 10s
  cast rake if aura(cat_form).is_active and target.aura(rake).is_inactive and target.time_until_target_dies >= 6s
  cast shred if aura(cat_form).is_active and current_combo_points < 5
'''
def feral_page_rule():
    """The trainer page's fixed priority (src/specs/forever-druid/spec.ts decide()) written as a sim list, no talent branches."""
    t = open(FERAL_APL).read()
    return _w('feral_page_rule', t[:t.index('\npriority:')] + '\n' + PAGE_PRIORITY)

def bal_variant(name, drop=(), extra_before_wrath=''):
    """Balance defaults.siml with chosen priority lines removed (substring match on the line's first line)."""
    t = open(BAL_APL).read()
    head, pri = t.split('\npriority:\n')
    lines = pri.split('\n')
    out = []; skip = False
    for ln in lines:
        if ln.startswith('  ') and not ln.startswith('      ') and not ln.startswith('  ///'):
            skip = any(d in ln for d in drop)
        if not skip: out.append(ln)
    body = '\n'.join(out)
    if extra_before_wrath:
        if not body.rstrip().endswith('cast wrath'): raise ValueError('the list does not end with cast wrath')
        body = body.rstrip()[:-len('cast wrath')] + extra_before_wrath + '  cast wrath\n'
    return _w(f'bal_{name}', head + '\npriority:\n' + body)

def feral_gated_rule(pd=False):
    """The page's fixed rule plus the talent gates a trainer rule would carry: builder is Shred only with Shredding Attacks (else Claw);
    with pd=True Ferocious Bite is pooled for only with Predatory Discipline."""
    p = PAGE_PRIORITY
    p = p.replace('  cast shred if aura(cat_form).is_active and current_combo_points < 5\n',
                  '  cast shred if aura(cat_form).is_active and current_combo_points < 5 and talent_is_known(shredding_attacks)\n'
                  '  cast claw if aura(cat_form).is_active and current_combo_points < 5 and not talent_is_known(shredding_attacks)\n')
    p = p.replace('  cast shred if aura(cat_form).is_active and aura(clearcasting).is_active and current_combo_points < 5\n',
                  '  cast shred if aura(cat_form).is_active and aura(clearcasting).is_active and current_combo_points < 5 and talent_is_known(shredding_attacks)\n'
                  '  cast claw if aura(cat_form).is_active and aura(clearcasting).is_active and current_combo_points < 5 and not talent_is_known(shredding_attacks)\n')
    if pd:
        p = p.replace('  cast ferocious_bite if aura(cat_form).is_active and current_combo_points >= 5 and dot(rip).remaining_time >= 3s and',
                      '  cast ferocious_bite if talent_is_known(predatory_discipline) and aura(cat_form).is_active and current_combo_points >= 5 and dot(rip).remaining_time >= 3s and')
    t = open(FERAL_APL).read()
    return _w('feral_gated_pd' if pd else 'feral_gated', t[:t.index('\npriority:')] + '\n' + p)
