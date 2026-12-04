// Unit checks for the talent string decoder (run by `npm test`).
// The expected talents for the Arcane string come from Talent Anvil's decoder.
import fs from 'node:fs';
import { decodeLoadout, knownTalents, trimToLevel, pointsAt, talentSet, TalentError } from '../src/core/talents.ts';

const load = (d: string) => JSON.parse(fs.readFileSync(new URL(`../src/specs/${d}/talents.json`, import.meta.url), 'utf8'));
const arc = load('retail-arcane');
let fails = 0;
const ok = (c: boolean, m: string) => { if (!c) { fails++; console.error('FAIL', m); } };

const POPULAR = 'C4DAche08tHz49KSVf7iKFnyuNzwMLzMmFMzQzMzAAAwAAmZmmlllZmZmZZZmJ2AAYDmZG2sMjZWmxYmZmZYhZmZmZAAGAAgZmFMzAMAYYmZA';
const EXPECT = ['Spellsteal','Ice Cold','Permafrost Bauble','Barrier Diffusion','Mass Invisibility','Spatial Manipulation','Flow of Time','Tome of Antonidas','Energized Barriers','Quick Witted','Shimmer','Arcane Warding:2','Alter Time','Remove Curse','Ice Block','Winter\'s Protection:2','Mirror Image','Captured Thoughts','Tome of Rhonin','Greater Invisibility','Ashes of Inspiration','Burden of Power','Codex of the Sunstriders','Memory of Al\'ar','Rondurmancy','Merely a Setback','Savor the Moment','Lessons in Debilitation','Invocation: Arcane Phoenix','Mana Cascade','Supernova','Improved Clearcasting','Intuition','Arcane Surge','Focusing Crystal','Slipstream','Aegwynn\'s Technique','Arcane Missiles','Touch of the Magi','Enlightened','Arcing Cleave','High Voltage','Orb Barrage','Charged Orb','Prodigious Savant:2','Arcane Orb','Aether Attunement:2','Consortium\'s Bauble','Arcane Singularity:2','Concentrated Power','Arcane Salvo','Resonance','Time Walk','Charm of Medivh','Charm of Aegwynn','Master of Escape','Inspired Intellect','Overflowing Energy','Improved Conjuration:2','Improved Prismatic Barrier','Eureka','Expanded Mind','Overpowered Missiles','Spellfire Salvo','Pyrocosm','Glorious Incandescence','Brainstorm','Prismatic Bolt:4','Arcane Tempo','Improved Warding','Amplification','Refractive Images'];
const b = decodeLoadout(POPULAR, arc);
const got = knownTalents(b, arc).filter(k => !k.free).map(k => k.name + (k.max > 1 ? ':' + k.rank : ''));
ok(JSON.stringify([...got].sort()) === JSON.stringify([...EXPECT].sort()), 'arcane popular build matches Talent Anvil\'s decode\n got-only: ' + got.filter(x => !EXPECT.includes(x)) + '\n missing: ' + EXPECT.filter(x => !got.includes(x)));
ok(b.hero === 'Sunfury', 'hero tree is Sunfury, got ' + b.hero);

// the trainer's own default codes
const TRAINER_M = 'C4DAAAAAAAAAAAAAAAAAAAAAAMzwYZmZmFMzQzMGAAAGAwMz0sssMDAEbAAsBzMDbWmxMLzYMzMzMswMzMzMAADAAwAMzAMAYYmZA';
const m = decodeLoadout(TRAINER_M, arc), ts = talentSet(m, arc);
ok(ts.has('Arcane Orb') && ts.has('Touch of the Magi') && ts.rank('Prismatic Bolt') === 4, 'trainer M+ build holds the rotation talents');
ok(!ts.has('Evocation'), 'trainer M+ build skips Evocation');

// level trimming keeps cheap rows and drops late ones
const low = talentSet(trimToLevel(b, arc, 30), arc);
ok(low.has('Arcane Missiles') || low.has('Arcane Surge') || low.has('Touch of the Magi'), 'a level 30 build keeps early spec talents');
ok(!low.has('Prismatic Bolt'), 'a level 30 build has no Apex talent');
ok(trimToLevel(b, arc, 30).hero === null, 'no hero tree below 71');
ok(!talentSet(trimToLevel(b, arc, 30), arc).has('Spellfire Spheres'), 'no free hero talents below 71');
ok(talentSet(trimToLevel(b, arc, 90), arc).has('Prismatic Bolt'), 'a level 90 build keeps the Apex talent');
const pa = pointsAt(90); ok(pa.class === 34 && pa.spec === 34 && pa.hero === 13, 'level 90 points 34/34/13, got ' + JSON.stringify(pa));
const p70 = pointsAt(70); ok(p70.class === 31 && p70.spec === 30 && p70.hero === 0, 'level 70 points 31/30/0, got ' + JSON.stringify(p70));

// errors
for (const [s, why] of [['', 'empty'], ['!!!', 'bad chars'], ['C4DA', 'short'], ['CYQALMl7AwW51MWzGneuHE3tPCAAAAzMbLzMGjZZbZMmhZAAAAgFzsBDYAzGTIzCAMbzMzYstYajZmtxyMzMjhFLzMLDjZmFAgBAmZMMMA', 'other spec']]) {
  try { decodeLoadout(s, arc); ok(false, 'should reject ' + why); } catch (e) { ok(e instanceof TalentError, 'TalentError for ' + why); }
}
// the other two specs decode their own popular builds
const el = load('retail-elemental'), dv = load('retail-devourer');
const EL = ['Primal Elementalist','Echo of the Elements','Elemental Fury','Elemental Blast','Earthquake','Stormkeeper','Ascendance','Flash of Lightning','Call of Fire','Earthshatter','Lightning Capacitor','Fury of the Storms','Master of the Elements','Tectonic Collapse','Mountains Will Fall','Flametongue Weapon','Voltaic Blaze','Inferno Arc','Echo Chamber','Swelling Maelstrom','Natural Harmony','Primordial Capacity','Spiritwalker\'s Momentum','Ancient Fellowship','Elemental Reverb','Final Calling','Maelstrom Supremacy','Routine Communication','Offering from Beyond','Ancestral Swiftness','Capacitor Totem','Thunderous Paws','Brimming with Life:2','Chain Lightning','Spiritwalker\'s Grace','Earth Elemental','Elemental Warding','Chain Heal','Gust of Wind','Therazane\'s Resilience','Earth Shield','Poison Cleansing Totem','Elemental Orbit','Fire and Ice','Enhanced Imbues','Jet Stream','Cleanse Spirit','Planes Traveler','Primordial Bond','Nature\'s Guardian','Winds of Al\'Akir:2','Wind Shear','Astral Shift','Nature\'s Fury:2','Nature\'s Swiftness','Purge','Graceful Spirit','Wind Rush Totem','Windveil','Flames of the Cauldron','Elemental Resonance','Crackling Fury:2','Storm Frenzy','Purging Flames','Amped Up','Primordial Fury','First Ascendant','Instinctive Imbuements','Mystic Knowledge','Windspeaker','Ancestral Influence','Path of the Seer','Spiritual Awakening','Feedback Loop:4'];
const DV = ['Soul Cleanse','Demon Muzzle','Remorseless','Bouncing Glaives','Aura of Pain','Internal Struggle','Illidari Knowledge:2','Soul Rending:2','Disrupting Fury','Improved Disrupt','Pursuit','Unrestrained Fury','Vengeful Retreat','Sigil of Misery','Soul Splitter:2','Shattered Restoration','Master of the Glaive','Demonic Resilience','Will of the Illidari:2','Pitch Black','Darkness','Consume Magic','Imprison','First In, Last Out','Blazing Path','Furious','Focused Ire','Void Ray','Sweet Suffering:2','Collapsing Star','Void Metamorphosis','Impending Apocalypse','Soulshaper','Feast of Souls','Soul Immolation','Eradicate','Guile','Void Nova','Moment of Craving','Predator\'s Thirst','Focused Ray','Waste Not','Entropy','Emptiness','Devourer\'s Edge:2','Improved Consume','Sweet Release:2','Tempered Soul','World Killer','Otherworldly Focus','Dark Matter','Final Hour','Meteoric Fall','Mass Acceleration','State of Matter','Harness the Cosmos','Celestial Echoes','Phase Shift','Catastrophe','Swift Erasure','Meteoric Rise','Voidrage:2','Final Breath','Demonic Instinct:1','Calamitous','Rolling Torment','Voidglare Boon','Star Fragments','Voidpurge','Midnight:4'];
const names = (b: any, d: any) => knownTalents(b, d).filter(k => !k.free).map(k => k.name + (k.max > 1 ? ':' + k.rank : '')).sort();
const e1 = decodeLoadout('CYQALMl7AwW51MWzGneuHE3tPCAAAAzMbLzMGjZZbZMmhZAAAAgFzsBDYAzGTIzCAMbzMzYstYajZmtxyMzMjhFLzMLDjZmFAgBAmZMMMA', el);
ok(JSON.stringify(names(e1, el)) === JSON.stringify([...EL].sort()), 'elemental popular build matches Talent Anvil\'s decode: ' + names(e1, el).filter(x => !EL.includes(x)) + ' / ' + EL.filter(x => !names(e1, el).includes(x)));
ok(e1.hero === 'Farseer' && talentSet(e1, el).has('Stormkeeper'), 'elemental popular build is Farseer with Stormkeeper, hero ' + e1.hero);
const d1 = decodeLoadout('CgcBvaDi4uyGvRjRjFbhHwBCvAA2mxMzMzYmxwMAAAAAAALGz2gZAAAAAAAAYGzwMzMzMzMzMMziZMWkFmZmZ2abmZGADDABegxMMmB', dv);
ok(JSON.stringify(names(d1, dv)) === JSON.stringify([...DV].sort()), 'devourer popular build matches Talent Anvil\'s decode: ' + names(d1, dv).filter(x => !DV.includes(x)) + ' / ' + DV.filter(x => !names(d1, dv).includes(x)));
ok(d1.hero === 'Annihilator' && talentSet(d1, dv).has('Void Ray') && talentSet(d1, dv).has('Collapsing Star'), 'devourer popular build is Annihilator with Void Ray, hero ' + d1.hero);
const dm = load('retail-demonology');
const DM = ['Swift Artifice','Demonic Fortitude','Fel Synergy:1','Pact of Gluttony','Demonic Embrace','Fel Domination','Dark Pact','Frequent Donor','Oppressive Darkness','Mortal Coil','Banish','Shadowfury','Fiendish Stride','Burning Rush','Fel Armor:2','Demon Skin:2','Demonic Gateway','Strength of Will','Soulburn','Secrets of the Coven','Ruination','Abyssal Dominion','Flames of Xoroth','Soul-Etched Circles','Gloom of Nathreza','Infernal Machine','Cloven Souls','Infernal Vitality','Touch of Rancora','Demonic Circle','Carnivorous Stalkers:2','Dreadlash','Hand of Gul\'dan','Implosion','Call Dreadstalkers','Mark of F\'harg','Demonic Calling:2','Summon Demonic Tyrant','Master Summoner','Flametouched','Rune of Shadows:2','Demonic Brutality','Imp-erator','Antoran Armaments','Demoniac','Blighted Maw','Fel Intellect','Practiced Rituals','Summon Vilefiend','Imp Gang Boss','Mind\'s Eyes','Looks That Kill','Diabolic Oculi','Foul Mouth','Soul Link:2','Pact of the Eredar','Improved Mortal Coil','Curse of Tongues','Blight of Tongues','Infernal Rapidity','Pact of the Annihilan','Pact of the Satyr','Pact of the Nathrezim','Fortified Soul','Empowered Healthstone','Tyrant\'s Oblation','Inner Demons','Grimoire: Imp Lord','Hellbent Commander','To Hell and Back','Reign of Tyranny','Dominion of Argus:4'];
const m1 = decodeLoadout('CoQAMrNP5kak+EBqLfUa3dMm+yMegZGNbmZ2mZGzyAAAAAAAAGzYYBGYb0CNsYMzYZ2mZmxMAwMjZmxMDwYGzYDAAMmZmxwwyMGwA', dm);
ok(JSON.stringify(names(m1, dm)) === JSON.stringify([...DM].sort()), 'demonology popular build matches Talent Anvil\'s decode: ' + names(m1, dm).filter(x => !DM.includes(x)) + ' / ' + DM.filter(x => !names(m1, dm).includes(x)));
ok(m1.hero === 'Diabolist' && talentSet(m1, dm).has('Implosion') && !talentSet(m1, dm).has('Power Siphon'), 'demonology popular build is Diabolist with Implosion, hero ' + m1.hero);
if (fails) process.exit(1);
console.log('talent decoder: ok');
