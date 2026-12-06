# Forever Retribution census (what players run)

Source: thott.bot `builds:paladin:retribution:60`, Blizzard character data counted 2026-12-05 over 30 days (31,321 level 60 Retribution Paladins, 46% of level 60 Paladins). Only the top three builds are published; together they are 87% of Ret Paladins. Rebuilt in `census.py` from the shared and per-build columns.

| Build | Share | Points (Holy/Prot/Ret) | Matches a WoWSims preset | Talent string |
|---|---|---|---|---|
| cen_ret1 | 72% | 12/8/31 | yes, the Unsealed Wrath preset (exact) | `050050002-503-05233011201301351` |
| cen_ret2 | 9% | 12/8/30 | no (no Unsealed Wrath; Deflection instead of Benediction) | `050050002-503-5023301120130135` |
| cen_ret3 | 6% | 21/0/30 | same 21/0/30 split and Holy Shock as the sim's Holy Shock preset, not the same string | `05025210220101--0523301120130135` |

The published columns for build #2 show 50 of its 51 points (12/8/30 where the page says 12/8/31); the missing point is not named, so it is left out.

Nobody in the census plays the slow-weapon question: the census says nothing about which weapon the build holds. Almost everyone (95%) takes Divine Strength and Improved Seals, 91% take Unsealed Wrath, 100% Seal of Command, 8% Holy Shock.

## DPS of every census build under every setting (4000 fights, Destiny 3.6 s with Crusader, then Blade of Hanna 2.0 s; % behind the best setting, 0 = best)

| Build | Weapon | default | default-sor | sof | holyshock | holyshock-sor | Best |
|---|---|---|---|---|---|---|---|
| cen_ret1 | destiny | **0** | **0** | -13.2 | -11.7 | -20.0 | 988 |
| cen_ret1 | fast2h | -3.3 | -3.3 | **0** | -15.1 | -10.3 | 918 |
| cen_ret2 | destiny | **0** | -9.4 | -26.4 | -0.1 | -9.4 | 873 |
| cen_ret2 | fast2h | -5.8 | -0.4 | -18.5 | -5.3 | **0** | 823 |
| cen_ret3 | destiny | -10.4 | -18.4 | -33.5 | **0** | -7.8 | 949 |
| cen_ret3 | fast2h | -16.1 | -11.3 | -27.1 | -4.9 | **0** | 904 |
| preset_hs | destiny | -10.2 | -18.2 | -33.4 | **0** | -7.9 | 949 |
| preset_hs | fast2h | -16.2 | -11.2 | -26.9 | -4.9 | **0** | 902 |
| test_uw | destiny | **0** | **0** | -12.9 | -11.7 | -19.8 | 971 |
| test_uw | fast2h | -3.6 | -3.6 | **0** | -15.4 | -10.5 | 906 |

`default` = the sim's default APL (Seal of Command with the Unsealed Wrath twist), `-sor` = Seal of Righteousness instead, `sof` = Unsealed Wrath twisting Seal of Righteousness with Seal of Fury, `holyshock` = the Holy Shock APL. `preset_hs` is the sim's Holy Shock talent string, `test_uw` the Unsealed Wrath string the sim's unit tests use.
