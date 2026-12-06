# Forever Hunter census (what players run)

Source: thott.bot `builds:hunter:<spec>` (3 of the free lookups), Blizzard character data counted 2026-12-05 over 30 days. Only the top three builds per spec are published, rebuilt in `census.py` from the shared + per-build columns. Level 60 Hunters: Beast Mastery 52% (27,674 characters), Marksmanship 35%, Survival 13%.

Best APL = the best of the seven WoWSims Hunter lists, on the gear set the build's own playstyle uses. DPS = 4000 fights, one target, 180 s.

| Build | Spec share | Points | Preset it resembles | Talent string | Best APL on weave / turret / melee gear (DPS) |
|---|---|---|---|---|---|
| cen_bm1 | 53% of BM | 31/20/0 | bm (within 2 points) | `5320001505101251-00530520014` | default 921 / turret_hawk 892 / default 924 |
| cen_bm2 | 12% | 31/20/0 | no | `5120221405101241-30500520014` | default 896 / turret_hawk 866 / default 900 |
| cen_bm3 | 8% | 31/20/0 | no | `5120201505101251-00503520014` | default 908 / turret_hawk 875 / default 910 |
| cen_mm1 | 37% of MM | 5/41/5 | mm (within 3 points) | `5-0053552511521051-5` | turret 851 / turret 828 / turret 870 |
| cen_mm2 | 14% | 5/41/5 | no | `5-3053552011523051-5` | turret 840 / turret 813 / turret 857 |
| cen_mm3 | 5% | 5/46/0 | no | `5-3053552511523051` | turret 863 / turret 839 / turret 881 |
| cen_sv1 | 23% of SV | 0/20/31 | sv-weave (within 2 points) | `-00530501114-500230230050220151` | default 944 / normal_weave 864 / normal_weave 899 |
| cen_sv2 | 22% | 16/10/25 | no | `51202005001-005005-5002302300502201` | default 907 / melee 906 / normal_weave 876 |
| cen_sv3 | 10% | 5/13/33 | no | `5-005005201-500230230050222151` | default 926 / normal_weave 852 / normal_weave 895 |

The three sims' presets are the most-played builds in their spec: the BM preset is within two points of cen_bm1, the SV Weave preset within two of cen_sv1, and the MM preset within three of cen_mm1. Method (updated 2026-11-29 for 1.60.1) names a Beast Mastery build and two Survival playstyles (Ranged/Melee Weaving and Full Melee, which adds Summon Hawk and Counterattack) but gives no point splits or strings.
