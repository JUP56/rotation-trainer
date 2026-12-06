# Forever Druid census (what players run)

Source: thott.bot `builds:druid:feral` and `builds:druid:balance`, Blizzard character data counted 2026-12-05 over 30 days. Only the top three builds per spec are published, rebuilt in `census.py` from the shared and per-build columns. Level 60 Druids: Feral Combat 55% (34,188 characters), Balance 19% (11,432); the remaining 26% are Restoration or other, which WoWSims does not simulate for healing. Feral Bear (tank) is a WoWSims spec but not a DPS rotation, so it is out of scope here.

| Build | Spec share | Points | Matches a WoWSims preset | Talent string | DPS (4000 fights, cat gear for Feral) |
|---|---|---|---|---|---|
| cen_feral1 | 34% of Feral | 9/32/10 | no | `050022-5023030212310112501-055` | 784 |
| cen_feral2 | 24% | 9/32/10 | cat (the page build) | `050022-53200032123012124001-055` | 946 |
| cen_feral3 | 7% | 9/33/9 | no | `050022-5023030212310212051-054` | 719 |
| cen_bal1 | 36% of Balance | 38/0/13 | no | `5532220115201351--5053` | 876 |
| cen_bal2 | 21% | 36/0/15 | no | `5532220115001351--055302` | 880 |
| cen_bal3 | 10% | 33/0/18 | balance (WoWSims default; Improved Starfire 2, Dreamstate 0) | `5532220115201301--5553` | 880 |

WoWSims presets for comparison: Cat `050021-53200032123012125001-055` (9/32/10, 953 DPS), Hybrid `050012-50230302123110125011-055` (8/33/10, 895 on cat gear, 773 on its own hybrid gear), Balance `5532220115001321--5553` (880).
The Feral top-three differ from each other in only a few talents: the first (34%) takes no Shredding Attacks and no Shifting Power, the second (24%) takes both plus Predatory Discipline, the third (7%) trades Rend and Tear for Natural Reaction. All three Balance builds are the same 31 points plus Dreamstate, Improved Starfire, Nature's Focus, Heart of the Wild or Subtlety: none of those change a key press.
