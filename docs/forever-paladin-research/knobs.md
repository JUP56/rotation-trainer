# Forever Paladin: rotation settings, weapon speed and gate ablation

## What the sim exposes

Three Retribution APLs (`default`, `uw_sor_sof`, `holy_shock`) and a handful of constant variables (`Use Seal of Command`, `Use Seal of Righteousness`, `Max Seal of Command Stacks`, `Max Seal of Righteousness Stacks`, `Delay Major CDs`, `Has assigned judgement`). The sim's own Simple rotation picks `holy_shock` when Holy Shock is talented, `uw_sor_sof` when Unsealed Wrath twists Seal of Fury (a player setting), and `default` otherwise; it never looks at weapon speed.

## Weapon speed decides the seal and the twist

Census builds on two-handed swords from 2.0 to 3.8 s (each without the Crusader enchant, so only compare inside a row group). 4000 fights each, % behind the best setting, 0 = best.

| Build | Weapon | default | default-sor | sof | holyshock | holyshock-sor | Best |
|---|---|---|---|---|---|---|---|
| cen_ret1 | 2.0 | -3.3 | -3.3 | **0** | -15.1 | -10.3 | 918 |
| cen_ret1 | 2.5 | **0** | **0** | -0.8 | -11.2 | -9.7 | 834 |
| cen_ret1 | 2.8 | **0** | **0** | -2.3 | -11.3 | -10.8 | 801 |
| cen_ret1 | 3.0 | **0** | **0** | -6.1 | -11.1 | -13.6 | 867 |
| cen_ret1 | 3.4 | **0** | **0** | -9.3 | -11.3 | -16.4 | 879 |
| cen_ret1 | 3.6 | **0** | **0** | -12.6 | -11.5 | -19.3 | 961 |
| cen_ret1 | 3.8 | **0** | **0** | -12.6 | -11.8 | -19.5 | 940 |
| cen_ret2 | 2.0 | -5.8 | -0.4 | -18.5 | -5.3 | **0** | 823 |
| cen_ret2 | 2.5 | -2.0 | -0.3 | -19.4 | -1.7 | **0** | 753 |
| cen_ret2 | 2.8 | -1.0 | -0.5 | -20.8 | -0.6 | **0** | 715 |
| cen_ret2 | 3.0 | -0.3 | -3.2 | -22.0 | **0** | -2.9 | 771 |
| cen_ret2 | 3.4 | -0.0 | -5.9 | -24.7 | **0** | -5.7 | 780 |
| cen_ret2 | 3.6 | -0.0 | -8.6 | -26.1 | **0** | -8.8 | 851 |
| cen_ret2 | 3.8 | -0.2 | -9.1 | -26.9 | **0** | -8.7 | 829 |
| cen_ret3 | 2.0 | -16.1 | -11.3 | -27.1 | -4.9 | **0** | 904 |
| cen_ret3 | 2.5 | -13.6 | -12.0 | -28.7 | -1.7 | **0** | 836 |
| cen_ret3 | 2.8 | -13.3 | -12.7 | -30.2 | -0.8 | **0** | 798 |
| cen_ret3 | 3.0 | -11.9 | -14.6 | -31.0 | **0** | -2.7 | 871 |
| cen_ret3 | 3.4 | -11.6 | -16.2 | -32.9 | **0** | -4.6 | 860 |
| cen_ret3 | 3.6 | -10.7 | -18.1 | -33.6 | **0** | -7.5 | 931 |
| cen_ret3 | 3.8 | -11.2 | -18.6 | -34.5 | **0** | -7.3 | 908 |

Read: the seal choice flips between 2.8 and 3.0 s (Seal of Righteousness at 2.8 s and below, Seal of Command from 3.0 s); for Unsealed Wrath the Seal of Command twist beats the Seal of Fury twist from about 2.5 s up and loses at 2.0 s. The sim's own comment in `retribution/inputs.ts` ("Seal of Command sims highest with a slow two-hander") is the slow end of this.

## Ignoring the Unsealed Wrath gate

The build keeps Unsealed Wrath but the player ignores it (the APL is told the talent is unknown: no twisting, plain seal):

| Build | Weapon | Ignore UW (DPS %) | Ignore UW and use Righteousness (DPS %) |
|---|---|---|---|
| cen_ret1 | destiny | -11.6 | -20.0 |
| cen_ret1 | fast2h | -12.7 | -7.7 |
| test_uw | destiny | -11.6 | -19.6 |
| test_uw | fast2h | -12.6 | -7.5 |
