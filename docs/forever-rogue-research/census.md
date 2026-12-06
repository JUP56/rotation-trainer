# Forever Rogue census (what players run)

Source: thott.bot `builds:rogue:<spec>`, Blizzard character data counted 2026-12-05 over 30 days. Only the top three builds per spec are published, rebuilt in `census.py` from the shared + per-build columns. Level 60 Rogues: Combat 67%, Subtlety 21%, Assassination 13% (Assassination is 5,612 characters).

| Build | Spec share | Points | Matches a WoWSims preset | Talent string | DPS (4000 fights, matching preset gear) |
|---|---|---|---|---|---|
| cen_asn1 | 43% of Assassination | 31/19/1 | asn-muti | `00530311231251031-32030302020103-001` | 982 |
| cen_asn2 | 13% | 31/20/0 | no | `00530311251051031-30230302020113` | 985 |
| cen_asn3 | 8% | 31/18/2 | no | `00530320201551031-3023030202012-002` | 938 |
| cen_combat1 | 52% of Combat | 16/35/0 | combat-ss | `00530320201-3200132202012321551` | 921 |
| cen_combat2 | 15% | 21/30/0 | combat-venom | `00530320241001-320013220201232115` | 954 |
| cen_combat3 | 12% | 16/35/0 | no | `02500321201-3210330210012321551` | 905 |
| cen_sub1 | 24% of Subtlety | 16/7/28 | no | `30502021201-3200002-0232132313211211` | 819 |
| cen_sub2 | 9% | 17/7/27 | no | `30530021201-3200002-0322232313211011` | 828 |
| cen_sub3 | 8% | 12/8/31 | no | `00530301-320003-005233031321001151` | 1068 |

Kami Labs' Assassination page (rotation from a MythicSim run dated 2026-11-15, page dated 2026-09-14) uses the string of cen_asn2; Method's two builds (Mutilate, Combat Venom) are the Asn Muti and Combat Venom presets. Warcraft Tavern names one build ("2/2/8", Subtlety, opens with Ambush) without a point split.
