# Forever Hunter: rotation switches and playstyle matrix

## Switches (the in-game Simple rotation's variables), flipped one at a time

Each build on the list its main tree picks, on that playstyle's gear. Only changes of 1% or more are shown. A negative value means flipping the switch loses DPS, so the shown default is right for that build.

| Build | APL | Switch flipped | DPS change |
|---|---|---|---|
| bm | default | Use Arcane Shot=false | -6.2% |
| bm | turret_hawk | Use Aimed Shot=false | -14.0% |
| mm | turret | Use Sniper Shot=false | -6.5% |
| sv | default | Use Multi-Shot=false | -6.9% |
| sv-weave | default | Melee weave=false | -23.7% |
| cen_bm1 | default | Use Arcane Shot=false | -5.8% |
| cen_bm1 | turret_hawk | Use Aimed Shot=false | -14.0% |
| cen_bm2 | default | Use Arcane Shot=false | -5.9% |
| cen_bm2 | turret_hawk | Use Aimed Shot=false | -14.5% |
| cen_bm3 | default | Use Arcane Shot=false | -6.4% |
| cen_bm3 | turret_hawk | Use Aimed Shot=false | -14.3% |
| cen_mm1 | turret | Use Sniper Shot=false | -6.5% |
| cen_mm2 | turret | Use Arcane Shot=false | -12.5% |
| cen_mm2 | default | Melee weave=false | -9.5% |
| cen_mm3 | default | Use Arcane Shot=false | -7.7% |
| cen_sv1 | default | Melee weave=false | -22.9% |
| cen_sv2 | default | Use Arcane Shot=false | -7.6% |
| cen_sv2 | melee | Use Summon Hawk=false | -6.8% |
| cen_sv3 | default | Use Multi-Shot=false | -1.1% |
| bm | default | Melee weave=false | -9.9% |
| bm | default | Use Summon Hawk=true | +3.6% |
| mm | turret | Use Aimed Shot=false | -12.9% |
| mm | default | Use Multi-Shot=false | -4.5% |
| sv | default | Use Arcane Shot=false | -8.6% |
| sv-weave | default | Rapid Fire at the pull=true | -2.4% |
| cen_bm1 | default | Melee weave=false | -9.8% |
| cen_bm1 | default | Use Summon Hawk=true | +3.8% |
| cen_bm2 | default | Melee weave=false | -10.1% |
| cen_bm2 | default | Use Summon Hawk=true | +3.9% |
| cen_bm3 | default | Melee weave=false | -10.5% |
| cen_bm3 | default | Use Summon Hawk=true | +4.2% |
| cen_mm1 | turret | Use Aimed Shot=false | -13.7% |
| cen_mm1 | default | Use Multi-Shot=false | -4.9% |
| cen_mm2 | turret | Use Sniper Shot=false | -6.4% |
| cen_mm3 | turret | Use Arcane Shot=false | -14.9% |
| cen_mm3 | default | Melee weave=false | -8.9% |
| cen_sv2 | default | Melee weave=false | -20.1% |
| cen_sv2 | default | Use Summon Hawk=true | +3.0% |
| cen_sv3 | default | Use Arcane Shot=false | -8.0% |
| bm | turret_hawk | Use Arcane Shot=false | -2.0% |
| mm | default | Use Arcane Shot=false | -8.0% |
| sv | default | Melee weave=false | -16.4% |
| sv-melee | default | Use Arcane Shot=false | -7.4% |
| sv-melee | melee | Use Summon Hawk=false | -6.4% |
| sv-weave | default | Use Multi-Shot=false | -7.7% |
| cen_bm1 | turret_hawk | Use Arcane Shot=false | -1.6% |
| cen_bm2 | turret_hawk | Use Arcane Shot=false | -1.7% |
| cen_bm3 | turret_hawk | Use Arcane Shot=false | -1.7% |
| cen_mm1 | default | Use Arcane Shot=false | -8.0% |
| cen_mm2 | turret | Use Aimed Shot=false | -15.9% |
| cen_mm2 | default | Use Multi-Shot=false | -8.1% |
| cen_mm3 | turret | Use Sniper Shot=false | -6.3% |
| cen_sv1 | default | Use Multi-Shot=false | -1.2% |
| cen_sv3 | default | Melee weave=false | -22.9% |
| bm | default | Use Multi-Shot=false | -5.4% |
| bm | turret_hawk | Use Summon Hawk=false | -3.9% |
| mm | turret | Use Arcane Shot=false | -15.0% |
| mm | default | Melee weave=false | -9.3% |
| sv-melee | default | Melee weave=false | -21.5% |
| sv-melee | default | Use Summon Hawk=true | +2.3% |
| sv-weave | default | Use Arcane Shot=false | -8.2% |
| cen_bm1 | default | Use Multi-Shot=false | -5.6% |
| cen_bm1 | turret_hawk | Use Summon Hawk=false | -4.3% |
| cen_bm2 | default | Use Multi-Shot=false | -5.8% |
| cen_bm2 | turret_hawk | Use Summon Hawk=false | -4.3% |
| cen_bm3 | default | Use Multi-Shot=false | -6.2% |
| cen_bm3 | turret_hawk | Use Summon Hawk=false | -4.4% |
| cen_mm1 | turret | Use Arcane Shot=false | -15.2% |
| cen_mm1 | default | Melee weave=false | -9.3% |
| cen_mm2 | default | Use Arcane Shot=false | -6.9% |
| cen_mm3 | turret | Use Aimed Shot=false | -14.8% |
| cen_mm3 | default | Use Multi-Shot=false | -5.5% |
| cen_sv1 | default | Use Arcane Shot=false | -8.6% |

## Playstyle x weapon matrix (percent of the best of the 21 combinations for that build)

Rows are builds, columns are APL on the gear set shown (W = two-hander and bow, the weave set; T = two-hander kept for stats, standing still; M = dual wield).

| Build | best | default W | default M | turret T | turret_hawk T | melee M | normal_weave W | normal_weave M | clean_weave W |
|---|---|---|---|---|---|---|---|---|---|
| bm | default|prebis_turret 926 | 100 | 91 | 96 | 100 | 92 | 55 | 59 | 100 |
| mm | turret|prebis_turret 898 | 96 | 86 | 100 | 93 | 75 | 46 | 50 | 95 |
| sv | normal_weave|prebis_weave 873 | 99 | 88 | 88 | 88 | 78 | 100 | 93 | 99 |
| sv-melee | melee|prebis_melee 926 | 99 | 89 | 81 | 85 | 100 | 93 | 91 | 99 |
| sv-weave | default|prebis_weave 954 | 100 | 89 | 79 | 79 | 77 | 99 | 92 | 99 |
| cen_bm1 | default|prebis_turret 924 | 100 | 91 | 95 | 100 | 92 | 55 | 59 | 99 |
| cen_bm2 | default|prebis_turret 900 | 100 | 91 | 95 | 99 | 92 | 56 | 60 | 100 |
| cen_bm3 | default|prebis_turret 910 | 100 | 92 | 95 | 99 | 92 | 56 | 60 | 100 |
| cen_mm1 | turret|prebis_turret 870 | 95 | 86 | 100 | 93 | 74 | 45 | 49 | 95 |
| cen_mm2 | turret|prebis_turret 857 | 97 | 88 | 100 | 94 | 75 | 46 | 49 | 96 |
| cen_mm3 | turret|prebis_turret 881 | 95 | 85 | 100 | 94 | 73 | 44 | 48 | 94 |
| cen_sv1 | default|prebis_weave 944 | 100 | 87 | 80 | 80 | 83 | 98 | 91 | 99 |
| cen_sv2 | default|prebis_weave 907 | 100 | 89 | 83 | 87 | 100 | 99 | 93 | 100 |
| cen_sv3 | default|prebis_weave 926 | 100 | 89 | 80 | 80 | 92 | 99 | 92 | 100 |
