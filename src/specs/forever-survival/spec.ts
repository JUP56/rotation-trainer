import iconData from './icons.json';
import { gameIcon } from '../../core/gameIcons';
import { floatText, burst, bolt, drop, patch, power } from '../../render/domFx';
import { $, store, rnd, ch, pick, R, rr, RM } from '../../core/util';
import type { Fight, FightState, EnergyPath, SpecModule } from '../../engine/types';
import { readWeapons, twoHanded, dualWield, WEAPON_LABEL, type Weapons } from '../../core/weapons';
import { loadForeverBuild, readSavedForever } from '../../core/foreverTalents';
/**
 * WoW Forever Survival Hunter (0/20/31: Strider Kick, Expose Prey and Mongoose Bite, a Marksmanship core and a pet):
 * what the shared engine needs to know about this spec (spells, priority rules, combat model, HUD pieces and tab content).
 * Built on the Beast Mastery Hunter spec: the same weapon card and weave state (docs/forever-hunter-research/, rule.json),
 * plus Strider Kick, Mongoose Bite (Expose Prey's window) and the two melee-heavy lists WoWSims picks for dual wielders.
 * Sourced: the sim's own lists (WoWSims Forever ui/specs/hunter/dps/apls: default, normal_weave, melee), the talent trees and the
 * popular level 60 builds (Blizzard's character data, counted by thott.bot), and every cooldown, cost and cast time in the game
 * files (Strider Kick 8 s shared with Aimed Shot and Multi-Shot, Mongoose Bite 5 s and 10 s Expose Prey window, Raptor Strike 6 s).
 * NOT sourced, so model assumptions the page says so: the mana bar, regeneration, damage numbers, pet and hawk numbers, how often
 * enemies make you move or hit you.
 * E is the engine API (see src/engine/trainer.js).
 */
export function defineSurvival(V: string, E: any): SpecModule {
const { aura } = E;
// What you hold and what you know decide the list (docs/forever-hunter-research/rule.json): a two-hander and a bow weaves (the sim's
// `default` list); two one-handers with Strider Kick and Expose Prey play the `melee` list (Summon Hawk known) or `normal_weave`;
// anything else uses `default`. Set on the Build tab (weapons) and the Talent build tab (talents).
const WDEF: Weapons={mh:'twohand',oh:'none',speed:3.5,ranged:true};
const W=readWeapons('forever-survival',WDEF),WV=true;
const wName=t=>WEAPON_LABEL[t].toLowerCase();
const WEAPONS={key:'forever-survival',def:WDEF,w:W,note:(w:Weapons)=>twoHanded(w)?(w.speed!==WDEF.speed?`Your swing is ${w.speed.toFixed(1)} s: the trainer weaves with a two-hander, and a slower swing means fewer walks in.`:null):
 dualWield(w)?`You hold ${wName(w.mh)} and ${wName(w.oh)}. With Strider Kick and Expose Prey the sim stays in melee (the melee list with Summon Hawk, normal_weave without it); with fewer talents it still weaves. The Build tab's talent card shows which applies.`:
 `You hold ${wName(w.mh)}${w.oh==='none'?'':' and '+wName(w.oh)}. The trainer weaves as it does with a two-hander, which is the sim's default list; Survival needs a melee weapon in the main hand.`};
/* The build in force (the trainer's own, or one imported on the Build tab). Importing does not reload the page, so these re-read it each time. */
let _fb,_fc;const FB=()=>{const c=readSavedForever(NS)?.code??'';if(!_fb||c!==_fc){_fc=c;_fb=loadForeverBuild(NS,TREES as any)}return _fb};
const has=n=>FB().has(n);
const KICK=()=>has('Strider Kick'),EXPOSE=()=>has('Expose Prey'),HAWKT=()=>has('Summon Hawk'),LACER=()=>has('Lacerating Strikes');
/** weave = the sim's default list, nweave = normal_weave, melee = the melee list */
const STY=()=>twoHanded(W)?'weave':(KICK()&&EXPOSE()?(HAWKT()?'melee':'nweave'):'weave');
const tag=k=>`<span class="tag" style="background:${SP[k].c};color:${SP[k].t}">${k}</span>`;
const NS='sv.';
const SP={
 HM:{n:'Hunter\'s Mark',k:'1',c:'#b91c1c',t:'#fff'}, PET:{n:'Pet: attack',k:'2',c:'#92400e',t:'#fff'},
 SS:{n:'Serpent Sting',k:'3',c:'#4d7c0f',t:'#fff'}, HAWK:{n:'Summon Hawk',k:'4',c:'#b45309',t:'#fff'},
 AIM:{n:'Aimed Shot',k:'5',c:'#1d4ed8',t:'#fff'}, ARC:{n:'Arcane Shot',k:'6',c:'#7c3aed',t:'#fff'},
 MUL:{n:'Multi-Shot',k:'7',c:'#0e7490',t:'#fff'}, IMM:{n:'Immolation Trap',k:'8',c:'#ea580c',t:'#fff'},
 EXP:{n:'Explosive Trap',k:'9',c:'#9a3412',t:'#fff'}, VOL:{n:'Volley',k:'0',c:'#6d28d9',t:'#fff'},
 RF:{n:'Rapid Fire',k:'Q',c:'#ca8a04',t:'#1b1428'}, SK:{n:'Strider Kick',k:'Z',c:'#0f766e',t:'#fff'},
 MEND:{n:'Mend Pet',k:'E',c:'#16a34a',t:'#fff'}, MP:{n:'Mana Potion',k:'R',c:'#2563eb',t:'#fff'},
 AA:{n:'Auto Shot (wait)',k:'T',c:'#64748b',t:'#fff'},
 RS:{n:'Raptor Strike',k:'F',c:'#92400e',t:'#fff'}, WC:{n:'Wing Clip',k:'G',c:'#57534e',t:'#fff'},
 IN:{n:'Walk in',k:'H',c:'#0369a1',t:'#fff'}, OUT:{n:'Walk out',k:'J',c:'#155e75',t:'#fff'},
 MB:{n:'Mongoose Bite',k:'X',c:'#a16207',t:'#fff'}, DEF:{n:'Survive: Feign Death',k:'Y',c:'#94a3b8',t:'#1b1428'}, MOVE:{n:'Just move',k:'U',c:'#475569',t:'#fff'}
};
// Model costs in % of the mana bar: the game files' mana (Aimed Shot 310, Serpent Sting 250, Immolation Trap 245,
// Explosive Trap 520, Volley 490, Mend Pet 480, Rapid Fire 100, Feign Death 80, Hunter's Mark 60) or % of base mana
// (Arcane Shot and Summon Hawk 11, Multi-Shot 13.9, Bestial Wrath 12), divided by an ASSUMED 3,000-point bar
// (base mana is about 1,700 at level 60; gear Intellect adds the rest). The bar size is my guess, so only the order
// of magnitude is meant.
const COST={HM:2,PET:0,SS:8,HAWK:6,AIM:10,ARC:6,MUL:8,IMM:8,EXP:17,VOL:16,RF:3,SK:3,MB:2,MEND:16,MP:0,AA:0,DEF:3,MOVE:0,RS:3,WC:3,IN:0,OUT:0};
const MELEE=['RS','WC','SK','MB'];
const RANGED=['AIM','ARC','MUL','SS','VOL'];
const AUTO_P=2.9; // model: one Auto Shot about every 2.9 s (bow speed with quiver and haste)
const MOVEBLOCK=['AIM','VOL','MEND'];
const RULE={
 def:'Health under 35% while you\'re being hit and Feign Death is ready: Feign Death. It drops you out of combat and does not affect your pet, which keeps attacking. It has no global cooldown and a 30 s cooldown.',
 moveMul:'You have to move through a pack and Multi-Shot is ready: it\'s an instant, so keep firing it on the run. Auto Shot needs you standing still for 0.5 s before it fires (Blizzard).',
 moveSS:'You have to move and Serpent Sting has fallen off: it\'s an instant, so put it back on while you walk.',
 moveSh:'You have to move and Arcane Shot (or Summon Hawk) is ready: both are instants. Use whichever the hawk rule says, then stop as soon as you can.',
 move:'You have to move and no instant is ready or affordable: Aimed Shot has a 2 s cast and Auto Shot needs you still for 0.5 s before it fires, so just finish the move.',
 mend:'Your pet is under half health and you can stand still: Mend Pet (a 5 s channel that heals it). A dead pet takes its damage with it.',
 mp:'Mana under 20% and a Mana Potion is ready: drink it now (off the global cooldown).',
 hm:'Hunter\'s Mark isn\'t on the target: put it up first. Every WoWSims Hunter list starts with it, and Expose Prey only works on a marked target (attacks on it have a 10% chance to open a Mongoose Bite window).',
 pet:'Your pet isn\'t attacking: command it onto the target before you do anything else.',
 svOpen:'Mark and pet are set: open with Serpent Sting, an instant, as the sim\'s weave list does. Aimed Shot is not pre-cast, because its 2 s cast does not fit a walk; the first Auto Shot comes and the weave starts.',
 svOpenMul:'Mark and pet are set and there is a pack: Multi-Shot first (the list puts it ahead of Serpent Sting on two or more targets).',
 nwOpen:'Mark and pet are set: pre-cast Aimed Shot so it lands as the pull starts. In the sim\'s normal_weave list Aimed Shot is the first shot, and Strider Kick, Multi-Shot and Aimed Shot all share one cooldown.',
 hmRe:'Hunter\'s Mark isn\'t on this target and the fight has a while to go: put it up. It is first in every list, and Expose Prey needs it.',
 petRe:'Your pet has stopped attacking: send it back onto the target before pressing anything else.',
 rf:'Rapid Fire is ready and the target will live 15 s or more: use it at range so all 15 s of +40% ranged and melee attack speed land. In the weave list the sim holds it until 5 s into the fight.',
 vol:'Five or more enemies: Volley, a 6 s channel on the group. WoWSims\' lists put it ahead of everything but the traps at that size.',
 mul:'Two or more enemies and Multi-Shot is ready: it hits 3 targets, and it shares its 6 s cooldown with Aimed Shot and Strider Kick, so on a pack it goes first.',
 ss:'Serpent Sting has fallen off: put it back. The sim\'s lists recast it as soon as it is missing; Improved Stings adds 20% damage.',
 hawk:'Summon Hawk: you have fewer than 2 hawks, or the older one has under 6 s left. The sim\'s list casts hawk, hawk, Arcane Shot. It shares its 6 s cooldown with Arcane Shot.',
 arc:'Arcane Shot is ready and no hawk needs the cooldown: press it. It is an instant on a 6 s cooldown (shared with Summon Hawk if you know it).',
 wvMul:'Serpent Sting and the shots are fine and Multi-Shot is ready: press it. The weave list leaves Aimed Shot off (its 2 s cast would cost you the walk) and uses Multi-Shot on its 6 s cooldown. It shares that cooldown with Strider Kick.',
 aim:'Aimed Shot is ready: cast it on cooldown. In normal_weave it comes before every other shot. A 2 s cast; Auto Shot keeps firing while it casts. It shares its cooldown with Multi-Shot and Strider Kick.',
 arcNw:'Aimed Shot is cooling and Arcane Shot is ready: press it. The normal_weave list holds Arcane Shot until Aimed Shot is on cooldown.',
 wvIn:'Auto Shot has fired since your last swing and nothing at range is ready: walk in for one swing. The weave works because the swing and Raptor Strike are big. WoWSims\' list: "Auto Shot went off since my last swing: walk in and swing."',
 nwIn:'Aimed Shot and Arcane Shot are both cooling and an Auto Shot has just fired: walk in. The normal_weave list weaves less than the default list: it only goes in when the shots are on cooldown, and then stays while a melee cooldown is coming.',
 mlIn:'You are not in melee: walk in. The melee list shoots only on the way in (Serpent Sting if it is missing, Arcane Shot, Multi-Shot), then stays in melee for the rest of the fight.',
 wvRs:'You are in melee: press Raptor Strike. It goes off on your next swing, which is why you walked in. It is the first melee press in every list.',
 svKick:'You are in melee and Strider Kick is ready: press it. 100% weapon damage and +30% movement speed for 3 s; 8 s cooldown, shared with Aimed Shot and Multi-Shot since a December 5 hotfix. The sim presses it right after Raptor Strike.',
 svBite:'Expose Prey has opened a Mongoose Bite window (10 s) and you are in melee: press Mongoose Bite (5 s cooldown). With Lacerating Strikes it also starts a bleed worth 40% of the bite. Press it before the window closes.',
 wvImm:'You are in melee and Immolation Trap is ready: drop it at your feet. The sim\'s lists press it only in melee.',
 wvExp:'Two or more enemies and you are in melee: Explosive Trap at your feet.',
 wvWc:'You are in melee, your swing has not landed and Strider Kick is not about to come up: Wing Clip fills the global cooldown, as the sim\'s list does.',
 wvOut:'Your swing has landed: walk out and shoot. Every second in melee is a second without Auto Shots.',
 nwOut:'No melee cooldown (Raptor Strike, Strider Kick, Mongoose Bite, Immolation Trap) comes up soon: walk out and shoot. Normal_weave stays in while one is about to.',
 nwWait:'A melee cooldown is about to come up: stay in melee and let your swing work instead of walking out.',
 mlWait:'Nothing in melee is ready: stay where you are and let your swings work. The melee list never walks back out once it is in.',
 aa:'Nothing is ready or worth the mana: let Auto Shot work. Standing still and keeping Auto Shots going is the goal; your pet does the rest.'
};
const ruleTx=r=>{if(!r.startsWith('low:'))return RULE[r];const k=r.slice(4);
 return `The right press is ${SP[k].n}, but you don't have the mana for it (about ${COST[k]}% of your bar in this model). Auto Shot costs nothing and keeps working while your pet does its damage; mana comes back as you wait.`};
const hawkUp=s=>s.hawks>=2&&s.hawkT>=6;
function decide(o){
 const s={...o};
 if(!(s.hawks>0))s.hawkT=0;
 const sty=STY(),hawk=HAWKT(),kick=KICK(),bite=EXPOSE();
 const need=(a,r)=>s.mana>=COST[a]?[a,r]:['AA','low:'+a];
 // a hawk first when it is due, otherwise Arcane Shot (they share one cooldown)
 const shRule=()=>hawk&&!hawkUp(s)?need('HAWK','hawk'):need('ARC','arc');
 if(s.hp<35&&s.hit&&s.fd&&s.mana>=COST.DEF) return['DEF','def'];
 if(s.moving){
  if(s.targets>=2&&s.am) return need('MUL','moveMul');
  if(s.ss<=0&&s.ttd>=8&&s.mana>=COST.SS) return['SS','moveSS'];
  if(s.sh){const a=hawk&&!hawkUp(s)?'HAWK':'ARC';if(s.mana>=COST[a])return[a,'moveSh']}
  return['MOVE','move'];
 }
 if(s.pethp<50&&s.mana>=COST.MEND&&!s.mel) return['MEND','mend'];
 if(s.mp&&s.mana<20) return['MP','mp'];
 if(s.st){
  if(!s.hm) return need('HM','hm');
  if(!s.pet) return['PET','pet'];
  if(sty==='nweave') return need('AIM','nwOpen');
  return s.targets>=2?need('MUL','svOpenMul'):need('SS','svOpen');
 }
 if(!s.hm&&s.ttd>=15) return need('HM','hmRe');
 if(!s.pet) return['PET','petRe'];
 if(!s.mel&&s.rf&&s.ttd>=15&&s.mana>=COST.RF) return['RF','rf'];
 if(s.targets>=5&&s.mana>=COST.VOL&&!s.mel) return['VOL','vol'];
 if(s.mel){
  if(s.targets>=2&&s.tr&&s.ttd>=8&&s.mana>=COST.EXP) return['EXP','wvExp'];
  if(s.rsr&&s.mana>=COST.RS) return['RS','wvRs'];
  if(sty==='melee'){
   if(s.tr&&s.ttd>=8&&s.mana>=COST.IMM) return['IMM','wvImm'];
   if(bite&&s.mb&&s.mana>=COST.MB) return['MB','svBite'];
   if(kick&&s.am&&s.mana>=COST.SK) return['SK','svKick'];
   if(hawk&&s.sh&&s.mana>=COST.HAWK) return['HAWK','hawk'];
   return s.mana>=COST.WC?['WC','wvWc']:['AA','mlWait'];
  }
  if(kick&&s.am&&s.mana>=COST.SK) return['SK','svKick'];
  if(bite&&s.mb&&s.mana>=COST.MB) return['MB','svBite'];
  if(s.tr&&s.ttd>=8&&s.mana>=COST.IMM) return['IMM','wvImm'];
  if(sty==='nweave'){
   const off=!s.rsr&&!(kick&&s.am)&&!s.tr&&!(bite&&s.mb);
   return off?['OUT','nwOut']:['AA','nwWait'];
  }
  if(!s.shot) return['OUT','wvOut'];
  return s.mana>=COST.WC&&(!kick||!s.am)?['WC','wvWc']:['OUT','wvOut'];
 }
 if(sty==='melee'){
  if(s.ss<=0&&s.ttd>=8) return need('SS','ss');
  if(s.sh) return need('ARC','arc');
  if(s.am) return need('MUL','wvMul');
  return['IN','mlIn'];
 }
 if(s.targets>=2&&s.am) return need('MUL','mul');
 if(sty==='nweave'){
  if(s.am) return need('AIM','aim');
  if(s.ss<=0&&s.ttd>=8) return need('SS','ss');
  if(s.sh&&!s.am) return need('ARC','arcNw');
  return s.shot&&!s.sh?['IN','nwIn']:['AA','aa'];
 }
 if(s.ss<=0&&s.ttd>=8) return need('SS','ss');
 if(s.sh) return shRule();
 if(s.am) return need('MUL','wvMul');
 return s.shot?['IN','wvIn']:['AA','aa'];
}
const NUDGE={
 def:'Your health is under 35% and you\'re being hit. Damage can wait.',
 moveMul:'You have to move through a pack. Which of your shots is an instant that hits three targets?',
 moveSS:'You have to move, and your damage-over-time has run out. Is it an instant?',
 moveSh:'You have to move, and an instant that shares a cooldown with your hawk is ready.',
 move:'You have to move and none of your instants is ready. What does standing still buy you that moving doesn\'t?',
 mend:'Your pet is hurt and you\'re standing still. Which button looks after your pet?',
 mp:'Your mana is nearly gone and a consumable that restores it is ready.',
 hm:'The pull hasn\'t started. Check the target\'s debuff row: what\'s missing? Expose Prey needs it.',
 pet:'The pull hasn\'t started. Is your pet attacking?',
 svOpen:'Mark and pet are set and you weave. Which instant goes on the target before the first Auto Shot?',
 svOpenMul:'Mark and pet are set and there is a pack. Which shot hits three?',
 nwOpen:'Everything is set. What\'s the one cast you can finish just before the pull starts?',
 hmRe:'Check the target\'s debuff row: the mark is gone and the fight has a while to go.',
 petRe:'Your pet has stopped attacking. What comes before every damage button?',
 rf:'Your attack-speed cooldown is ready and the target will live long enough to use all of it.',
 vol:'A big group at range. What channel hits the whole group?',
 mul:'More than one enemy, and the shot that hits three targets is ready.',
 ss:'Check the target\'s debuff row: your damage-over-time has run out.',
 hawk:'Check the hawk pips under your mana bar: do you have both, and is the older one about to leave?',
 arc:'Nothing needs the shared cooldown more than this instant. Which one is it?',
 wvMul:'Sting and the instants are fine and the shot that shares nothing with the hawks is ready.',
 aim:'The cooldown that Aimed Shot, Multi-Shot and Strider Kick share is ready. What is the first shot in the list?',
 arcNw:'Aimed Shot is cooling and an instant is ready.',
 wvIn:'An Auto Shot has fired since your last swing and nothing at range is ready. Where do your melee presses live?',
 nwIn:'Aimed Shot and Arcane Shot are on cooldown and an Auto Shot has just gone off. What now?',
 mlIn:'You are not in melee, and this list shoots only on the way in. What is missing, and what is left to do?',
 wvRs:'You are in melee and the swing is coming. Which press goes off on it?',
 svKick:'You are in melee and a kick that shares a cooldown with Multi-Shot is ready.',
 svBite:'A window is open on the Mongoose Bite button. How long does it last?',
 wvImm:'You are in melee, a trap is ready, and it has to go at your feet.',
 wvExp:'A pack, you are in melee and a trap is ready.',
 wvWc:'You are in melee, waiting for the swing, and nothing stronger is ready. What fills the global cooldown?',
 wvOut:'The swing has landed. What does every second in melee cost you?',
 nwOut:'Raptor Strike, the kick, Mongoose Bite and the trap are all on cooldown for a while. Is there a reason to stay?',
 nwWait:'A melee press comes off cooldown in a moment. Is it worth the walk out?',
 mlWait:'Nothing in melee is ready. Should this list leave?',
 aa:'Nothing is ready and nothing is worth the mana. What keeps firing on its own?'
};
const nudge=r=>r.startsWith('low:')?`The right ability costs mana (about ${COST[r.slice(4)]}% in this model) and you have less than that. Look at your mana bar.`:NUDGE[r];

const VARS={
 ss:{l:'Serpent Sting (s left)',v:[0,3,6,9,12,15]},
 hawks:{l:'Hawks active',v:[0,1,2]},
 hawkT:{l:'Shortest hawk (s left)',v:[0,3,6,9,12,15,18]},
 mana:{l:'Mana %',v:[100,90,80,70,60,50,40,30,20,10,0]},
 pethp:{l:'Pet health %',v:[100,80,60,40,20]},
 targets:{l:'Enemies',v:[1,2,3,4,5]},
 ttd:{l:'Target lives (s)',v:[3,5,8,10,15,30,40,60,90]},
 hp:{l:'Health %',v:[100,80,60,40,30,20,10]}
};
const BOOL={mel:'In melee range',shot:'Auto Shot fired since your last swing',rsr:'Raptor Strike ready',mb:'Mongoose Bite window open',hm:'Hunter\'s Mark on target',pet:'Pet attacking',am:'Aimed Shot / Multi-Shot / Strider Kick ready',sh:'Arcane Shot (and Summon Hawk) ready',tr:'Trap ready',rf:'Rapid Fire ready',fd:'Feign Death ready',mp:'Mana Potion ready',st:'Before the pull',moving:'Have to move',hit:'Taking damage'};
/* ---------- map ---------- */
const MX='ss',MY='mana',MAPN='ability map';
/* ---------- state ---------- */
const DEF_ST={mana:70,ss:0,hawks:1,hawkT:12,pethp:100,ttd:90,hp:90,targets:1,st:false,hm:true,pet:true,am:true,sh:false,tr:false,rf:false,fd:true,mp:true,moving:false,hit:false,mel:false,shot:false,rsr:true,mb:false}; /* ---------- combat simulator: each state follows from the last ---------- */
// Cooldown lengths are the game files' numbers (see the note at the top of this file), except the potion.
const CDMAX={AIM:6,MUL:6,ARC:6,HAWK:6,IMM:30,EXP:30,RF:180,MP:120,DEF:30,RS:6,MB:5,SK:8};
const EV_RATE={raid:{mv:.05,hit:.05},dungeon:{mv:.05,hit:.08},world:{mv:.06,hit:.09}};
function newFight(focus){
 if(!EV_RATE[focus])focus='raid';
 const f: Fight={focus,t:0,n:0,adv:0,over:0,log:'You\'re at full mana before the pull. The target isn\'t marked and your pet isn\'t attacking yet.'};
 const x: FightState={hp:Math.round(rr(65,100)),m:100,ss:0,hw:[],hm:false,pet:false,ph:Math.round(rr(60,100)),st:true,moving:false,hit:false,
  rfT:0,mbW:0,trap:'',trapT:0,volT:0,mel:false,shot:false,rsq:false,swT:0,asT:rr(.3,AUTO_P),
  cd:{RS:0,AM:0,SH:0,TR:R()<.6?0:rr(4,28),RF:R()<.6?0:rr(30,170),MB:0,FD:R()<.15?rr(4,28):0,MP:R()<.25?rr(30,110):0}};
 f.id=Math.random();f.mid=0;f.kills=0;
 const mob=n=>({id:++f.mid,n,hp:n==='Boss'?100:rr(90,100)});
 if(focus==='raid'){x.mobs=[{...mob('Boss'),boss:1}]}
 else if(focus==='dungeon'){f.packs=Math.floor(rr(2,4))-1;f.packN=1;f.packT=f.packs+1;x.mobs=[{...mob('Elite'),k:2.2},...Array.from({length:Math.floor(rr(1,4))},()=>mob('Pack mob'))]}
 else{f.pool=Math.floor(rr(3,5));const k=Math.min(f.pool,Math.floor(rr(1,3)));f.pool-=k;x.mobs=Array.from({length:k},()=>mob('Enemy'))}
 x.targets=x.mobs.length;f.x=x;return f;
}
// how fast the current target loses health (% per second), used for the "target lives" estimate
function rateOf(f,m){const fo=f.focus;if(m.boss)return 1.4;if(fo==='raid')return 9;if(fo==='dungeon')return 7/(m.k||1);return 5}
const sec=v=>Math.max(0,Math.ceil(v-.05));
function view(f){const x=f.x,T=x.mobs[0],hwT=x.hw.length?Math.min(...x.hw):0;
 return{mana:Math.floor(x.m),ss:sec(x.ss),hawks:x.hw.length,hawkT:sec(hwT),pethp:Math.round(x.ph),
 ttd:T?Math.max(1,Math.round(T.hp/rateOf(f,T))):0,hp:Math.round(x.hp),targets:x.targets,st:x.st,hm:x.hm,pet:x.pet,
 am:x.cd.AM<=0,sh:x.cd.SH<=0,tr:x.cd.TR<=0,rf:x.cd.RF<=0,mb:x.mbW>0&&x.cd.MB<=0,fd:x.cd.FD<=0,mp:x.cd.MP<=0,moving:x.moving,hit:x.hit,mel:x.mel,shot:x.shot,rsr:x.cd.RS<=0,rfT:sec(x.rfT),mbT:sec(x.mbW),
 cdT:{AIM:Math.max(0,x.cd.AM),MUL:Math.max(0,x.cd.AM),ARC:Math.max(0,x.cd.SH),HAWK:Math.max(0,x.cd.SH),IMM:Math.max(0,x.cd.TR),EXP:Math.max(0,x.cd.TR),RF:Math.max(0,x.cd.RF),SK:Math.max(0,x.cd.AM),MB:Math.max(0,x.cd.MB),DEF:Math.max(0,x.cd.FD),MP:Math.max(0,x.cd.MP),RS:Math.max(0,x.cd.RS)},
 fid:f.id,mobs:x.mobs.map(m=>({...m,hp:Math.max(3,Math.round(m.hp))}))}}
const SC_B=.27,SC_D=1.1,SC_W=2.2;
const DMG=['SS','HAWK','AIM','ARC','MUL','VOL'];
const CDKEY={RS:'RS',AIM:'AM',MUL:'AM',ARC:'SH',HAWK:'SH',IMM:'TR',EXP:'TR',RF:'RF',SK:'AM',MB:'MB',DEF:'FD',MP:'MP'};
function simStep(f,a,rule){
 const x=f.x,ev=E.ev(EV_RATE[f.focus]||EV_RATE.raid),notes=[],fo=f.focus;
 const T=x.mobs[0];
 // Aimed Shot is a 2 s cast, a wait is one Auto Shot (about 2 s); Rapid Fire, Bestial Wrath, the potion and the pet command are off the GCD
 const dt={RF:0,MP:0,PET:0,AIM:2,MOVE:2,AA:2,IN:1,OUT:1}[a]??1;
 const wasMel=x.mel,walk=a==='IN'||a==='OUT';
 x.m-=COST[a]||0;
 if(CDKEY[a])x.cd[CDKEY[a]]=CDMAX[a];
 const tn=Math.min(3,x.targets);
 const direct={AIM:1.7,ARC:1.0,HAWK:.6,SS:.2,MUL:.9+.45*(tn-1),WC:.3,SK:1.1,MB:1.3+(LACER()?.5:0)}[a]||0;
 if(a==='HM')x.hm=true;
 if(a==='PET')x.pet=true;
 if(a==='SS')x.ss=15;
 if(a==='HAWK'){if(x.hw.length>=2){x.hw.splice(x.hw.indexOf(Math.min(...x.hw)),1);notes.push('the older hawk was replaced')}x.hw.push(18)}
 if(a==='IMM'){x.trap='IMM';x.trapT=15}
 if(a==='EXP'){x.trap='EXP';x.trapT=20}
 if(a==='VOL')x.volT=6;
 if(a==='RF')x.rfT=15;
 if(a==='MB')x.mbW=0;
 if(a==='MEND'){x.ph=Math.min(100,x.ph+45)}
 if(a==='MP')x.m+=30;
 if(a==='DEF'){x.hit=false;x.hp=Math.min(100,x.hp+20);notes.push('you\'re out of combat; your pet keeps fighting')}
 if(a==='MOVE')x.moving=false;
 if(a==='IN'){x.mel=true;x.swT=Math.max(x.swT,(R()<.6?1.4:1)+dt)} // the swing lands one or two global cooldowns after you arrive (the sim's weave presses about 1.3 melee buttons per walk)
 if(a==='OUT')x.mel=false;
 if(a==='RS')x.rsq=true;
 if(DMG.includes(a)&&x.st)x.st=false;
 x.m=Math.max(0,Math.min(100,x.m));
 // time passes: Auto Shots, pet, hawks and damage over time
 let dot=0,auto=0,petD=0,hawkD=0,swing=0;
 const up=t=>Math.max(0,Math.min(dt,t));
 if(dt>0&&T&&!x.st){
  const tt=1+.5*(Math.min(4,x.targets)-1);
  if(WV){
   // the weave: a swing lands when you start the step in melee and the swing timer is ready; it resets Auto Shot
   if(wasMel&&a!=='OUT'&&x.swT<=dt){swing=x.rsq?1.6:.8;x.rsq=false;x.swT=W.speed;x.shot=false;x.asT=AUTO_P}else x.swT=Math.max(0,x.swT-dt);
   if(!wasMel&&!walk&&!x.moving){x.asT-=dt*(x.rfT>0?1.4:1);if(x.asT<=0){x.shot=true;x.asT+=AUTO_P}}
  }
  auto=x.moving||(WV&&(wasMel||walk))?0:.9*dt*(x.rfT>0?1.4:1);
  petD=x.pet&&x.ph>0?.7*dt*1:0;
  hawkD=x.hw.reduce((s,t)=>s+.3*up(t),0);
  dot=.12*up(x.ss)+(x.trap==='IMM'?.2*up(x.trapT):x.trap==='EXP'?.13*up(x.trapT)*tt:0)+.28*up(x.volT)*tt;
  x.trapT=Math.max(0,x.trapT-dt);x.volT=Math.max(0,x.volT-dt);
 }
 if(dt>0){
  const before=x.m;x.m+=1.2*dt;if(x.m>100){if(before>=96)notes.push('mana full: some regeneration was wasted');x.m=100}
  const n0=x.hw.length;x.hw=x.hw.map(t=>t-dt).filter(t=>t>0);if(x.hw.length<n0&&!notes.length)notes.push('a hawk flew off');
  if(x.ss>0&&x.ss-dt<=0&&!x.st)notes.push('Serpent Sting ran out');
  x.ss=Math.max(0,x.ss-dt);x.rfT=Math.max(0,x.rfT-dt);x.mbW=Math.max(0,x.mbW-dt);if(x.hm&&EXPOSE()&&x.mbW<=0&&R()<.06*dt&&!x.st)x.mbW=10;
  for(const k in x.cd)x.cd[k]-=dt}
 const mine=direct+auto+dot+petD+hawkD+swing;
 const sc=m=>m.boss?SC_B:fo==='world'?SC_W:SC_D;
 if(T)T.hp-=mine*sc(T)/(T.k||1);
 if(dt>0){
  if(fo==='raid')x.mobs.forEach(m=>m.hp-=m.boss?rr(.45,.75)*dt:rr(5,8)*dt);
  if(fo==='dungeon')x.mobs.forEach(m=>m.hp-=rr(3,4.5)*dt/(m.k||1));
 }
 // the fight moves on
 if(dt>0&&!x.st){
  if(x.moving&&a!=='MOVE'){if(R()<.5)x.moving=false}else if(!x.moving&&!x.mel&&R()<ev.mv*dt){x.moving=true;notes.push('you have to move')}
  const hitP=ev.hit*dt*(fo==='world'?1+.25*(x.mobs.length-1):1)*(x.pet?.7:1.5);
  if(x.hit){if(R()<.4)x.hit=false}else if(a!=='DEF'&&R()<hitP){x.hit=true;notes.push('you\'re taking damage')}
  x.hp=Math.max(6,Math.min(100,x.hp+(x.hit?-rr(4,11):rr(1.5,4))*dt));
  if(x.pet&&a!=='MEND')x.ph=Math.max(5,x.ph-rr(.3,1.4)*dt*(1+.3*(x.mobs.length-1)));
 }
 const dead=x.mobs.filter(m=>m.hp<=0);
 if(dead.length){const tgtDied=T&&T.hp<=0;x.mobs=x.mobs.filter(m=>m.hp>0);f.kills+=dead.length;
  notes.push(dead.some(m=>m.boss)?'the Boss is dead':dead.length>1?`${dead.length} enemies died`:`${dead[0].n==='Pack mob'?'a pack mob':dead[0].n==='Elite'?'the elite':dead[0].n==='Add'?'an add':'an enemy'} died`);
  if(tgtDied){x.hm=false;x.ss=0;x.trapT=0;x.volT=0}}
 // reinforcements
 if(fo==='raid'){const b=x.mobs.find(m=>m.boss);if(b&&x.mobs.length===1&&b.hp>15&&b.hp<85&&dt>0&&R()<.05){const k=R()<.7?1:2;for(let i=0;i<k;i++)x.mobs.push({id:++f.mid,n:'Add',hp:100});notes.push(k>1?`${k} adds join the fight`:'an add joins the fight')}}
 if(fo==='dungeon'&&!x.mobs.length&&f.packs>0){f.packs--;f.packN++;x.mobs=[{id:++f.mid,n:'Elite',hp:rr(95,100),k:2.2},...Array.from({length:Math.floor(rr(1,4))},()=>({id:++f.mid,n:'Pack mob',hp:rr(90,100)}))];
  x.moving=x.hit=false;x.hm=false;x.ss=0;x.m=Math.min(100,x.m+10);x.ph=Math.min(100,x.ph+10);for(const k in x.cd)x.cd[k]-=12;notes.push('the tank pulls the next pack')}
 if(fo==='world'&&f.pool>0&&x.mobs.length<5&&(!x.mobs.length||(dt>0&&R()<.08))){const k=Math.min(f.pool,5-x.mobs.length,x.mobs.length?1:Math.floor(rr(1,3)));for(let i=0;i<k;i++)x.mobs.push({id:++f.mid,n:'Enemy',hp:rr(90,100)});f.pool-=k;notes.push(k>1?`${k} more enemies join`:'another enemy joins')}
 x.targets=x.mobs.length;
 if(!x.mobs.length||f.n>=160){f.over=1;notes.push('all enemies are dead')}
 f.t+=dt;f.n++;
 const txt=a==='AA'?`Fired away (${dt} s)`:`${SP[a].n}${dt>0?` (${dt} s)`:' (off the GCD)'}`;
 f.log=`Last: ${txt}${notes.length?' · '+notes.join(' · '):''}`;
}
function genState(){
 const s={...DEF_ST};
 s.mana=pick([0,10,15,20,30,40,50,60,70,80,90,100]);
 s.hm=ch(.75);s.pet=ch(.9);s.ss=ch(.4)?0:pick([3,6,9,12,15]);
 s.hawks=pick([0,1,2,2,2]);s.hawkT=s.hawks?pick([3,6,6,9,12,15,18]):0;
 s.pethp=ch(.15)?pick([20,40]):pick([60,80,100,100]);
 s.ttd=pick([4,6,8,10,15,30,45,60,90,90]);s.hp=ch(.15)?pick([15,25,30,45]):pick([50,70,85,100]);
 s.targets=ch(.6)?1:rnd(2,5);s.st=ch(.08);
 s.am=ch(.5);s.sh=ch(.5);s.tr=ch(.4);s.rf=ch(.2);s.mb=ch(.15);s.fd=ch(.6);s.mp=ch(.3);
 s.moving=ch(.07);s.hit=ch(.25);
 if(WV){s.mel=!s.st&&ch(.3);s.shot=ch(.5);s.rsr=ch(.5);if(s.mel){s.moving=false;s.shot=ch(.3)}}
 return s;
}
/* ---------- practice ---------- */
const CAT: Record<string, {n:string;r:string[];f:string;tip:string}>={
 safe:{n:'Survival, pet care and moving',r:['def','mend','move','moveMul','moveSS','moveSh'],f:'world',tip:'Check the Situation row first. Under 35% while being hit with Feign Death ready: Feign Death. Pet under half health and you\'re standing still: Mend Pet. Have to move: only instants work (Multi-Shot on a pack, Serpent Sting, Summon Hawk or Arcane Shot), otherwise just move.'},
 open:{n:'Openers',r:['hm','pet','immOpen','exOpen','aimOpen','hmRe','petRe'],f:'raid',tip:'Before the pull: Hunter\'s Mark, then send the pet, then a trap on the ground (Explosive on a pack), then pre-cast Aimed Shot.'},
 hawks:{n:'Serpent Sting and hawks',r:['ss','hawk','arc'],f:'raid',tip:'Keep Serpent Sting up. Keep two hawks up: Summon Hawk when you have fewer than 2 or the older one has under 6 s left, Arcane Shot when both have 6 s or more. They share one cooldown.'},
 shots:{n:'Aimed Shot, Multi-Shot and traps',r:['aim','mul','imm','exp','vol'],f:'dungeon',tip:'Aimed Shot on cooldown on one target; on a pack Multi-Shot replaces it (they share a cooldown), then Explosive Trap, and Volley when nothing else is ready.'},
 cds:{n:'Cooldowns',r:['rf','vol'],f:'raid',tip:'Rapid Fire on a target that lives 15 s+ (the weave list holds it until 5 s in); it is off the global cooldown. Volley on five or more enemies.'},
 mana:{n:'Mana',r:['mp','aa'],f:'raid',tip:'Under 20% mana: potion if it\'s ready. If the right button costs more than you have, let Auto Shot work instead of pressing something weaker.'}
};
if(WV){CAT.weave={n:'Weaving: walk in, swing, walk out',r:['wvIn','wvRs','wvImm','wvExp','wvWc','wvOut'],f:'raid',tip:'Shoot at range. When an Auto Shot has fired since your last swing and nothing at range is ready, walk in. In melee: Raptor Strike, a trap if one is ready, Wing Clip to fill. Once the swing lands, walk out.'};
 CAT.shots.r=['wvMul','mul','imm','exp','vol'];CAT.open.r=['hm','pet','wvOpen','hmRe','petRe'];CAT.shots.n='Multi-Shot, traps and Volley'}
const catOf=r=>r.startsWith('low:')?'mana':Object.keys(CAT).find(k=>CAT[k].r.includes(r));
function descState(s){const a=[];
 a.push(`${s.targets} ${s.targets===1?'enemy':'enemies'} (target lives ~${s.ttd} s)`);a.push(`mana ${s.mana}%`);
 if(s.st)a.push('before the pull');
 a.push(s.hm?'Mark on':'no Mark',s.pet?'pet attacking':'pet idle',`pet ${s.pethp}%`,`Sting ${s.ss?s.ss+' s':'off'}`,`hawks ${s.hawks}${s.hawks?` (shortest ${s.hawkT} s)`:''}`);
 if(WV&&!s.st)a.push(s.mel?'in melee':'at range',s.shot?'Auto Shot fired since your swing':'swung since the last Auto Shot');
 if(s.hp<50)a.push(`health ${s.hp}%`);if(s.moving)a.push('have to move');if(s.hit)a.push('taking damage');
 const r=[['am','Aimed Shot/Multi-Shot/Strider Kick'],['sh','Arcane Shot/Summon Hawk'],['tr','a trap'],['mb','Mongoose Bite'],['rf','Rapid Fire'],['fd','Feign Death'],['mp','Mana Potion'],...(WV?[['rsr','Raptor Strike']]:[])].filter(([k])=>s[k]).map(x=>x[1]);
 a.push(r.length?'ready: '+r.join(', '):'nothing off cooldown');return a.join(' · ');}
const arrow=(x1,y1,x2,y2,c='#fff',w=2.6)=>{const a=Math.atan2(y2-y1,x2-x1),h=6.5,p=t=>`${(x2-Math.cos(a+t)*h).toFixed(1)},${(y2-Math.sin(a+t)*h).toFixed(1)}`;return`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/><path d="M${x2} ${y2}L${p(.5)}L${p(-.5)}z" fill="${c}"/>`};
const rays=(cx,cy,r1,r2,n,c='#fff',w=2)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2;return`<path d="M${(cx+Math.cos(a)*r1).toFixed(1)} ${(cy+Math.sin(a)*r1).toFixed(1)}L${(cx+Math.cos(a)*r2).toFixed(1)} ${(cy+Math.sin(a)*r2).toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`}).join('');
const target=(c='#fff')=>`<circle cx="20" cy="20" r="13" fill="none" stroke="${c}" stroke-width="2.4"/><circle cx="20" cy="20" r="7" fill="none" stroke="${c}" stroke-width="2.4"/><circle cx="20" cy="20" r="2.4" fill="${c}"/>`;
const paw=(c='#fff')=>`<ellipse cx="20" cy="26" rx="8" ry="6.5" fill="${c}"/><ellipse cx="9.5" cy="18" rx="3.2" ry="4.2" fill="${c}"/><ellipse cx="16" cy="11.5" rx="3.2" ry="4.4" fill="${c}"/><ellipse cx="24" cy="11.5" rx="3.2" ry="4.4" fill="${c}"/><ellipse cx="30.5" cy="18" rx="3.2" ry="4.2" fill="${c}"/>`;
const hawk=(c='#fff')=>`<path d="M2 13c7 0 12 4 18 12 6-8 11-12 18-12-3 6-8 10-13 12l-5 10-5-10C10 23 5 19 2 13z" fill="${c}"/>`;
const bow=(c='#fff')=>`<path d="M13 4Q31 20 13 36" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/><path d="M13 4V36" stroke="${c}" stroke-width="1.2" opacity=".7"/>`+arrow(8,20,35,20,c,2.4);
const AGL={
 HM:target()+'<path d="M20 2v6M20 32v6M2 20h6M32 20h6" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>',
 PET:paw(),
 SS:'<path d="M27 8c-9-3-18 2-15 9 2 5 14 3 13 9-1 5-9 5-13 3" fill="none" stroke="#fff" stroke-width="4.2" stroke-linecap="round"/><circle cx="28.5" cy="9" r="2.4" fill="#fff"/>',
 HAWK:hawk(),
 AIM:target()+arrow(3,37,19,21,'#fff',2.6),
 ARC:arrow(4,33,33,9,'#fff',3)+rays(31,11,5,9,6,'#e9d5ff',1.8),
 MUL:arrow(5,10,35,7,'#fff',2.4)+arrow(5,20,35,20,'#fff',2.4)+arrow(5,30,35,33,'#fff',2.4),
 IMM:'<path d="M20 3c3 7 10 9 10 18a10 10 0 0 1-20 0c0-4 3-7 4-11 2 2 3 3 5 2-1-3-1-6 1-9z" fill="#fff"/><path d="M6 36h28" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>',
 EXP:rays(20,20,6,16,10,'#fff',2.6)+'<circle cx="20" cy="20" r="5" fill="#fff"/>',
 VOL:arrow(9,2,12,17,'#fff',2.4)+arrow(21,2,24,17,'#fff',2.4)+arrow(33,2,36,17,'#fff',2.4)+'<ellipse cx="22" cy="31" rx="16" ry="4.4" fill="none" stroke="#fff" stroke-width="2.2"/>',
 RF:'<path d="M24 2L8 23h10l-3 15 17-22H22z" fill="#fff"/>',
 SK:'<path d="M8 33c8-2 15-8 19-21l5 3-3 6 6 2-5 8c-5 5-14 7-22 6z" fill="#fff"/><path d="M3 21h6M2 27h7" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>',
 MB:'<path d="M9 34c-3-12 2-22 12-28 0 8 5 11 9 14-3 3-6 3-9 2 3 5 1 9-3 12-3 1-6 1-9 0z" fill="#fff"/><path d="M26 28l8 7" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
 MEND:'<path d="M20 35C5 25 4 14 11 10c4-3 8 0 9 3 1-3 5-6 9-3 7 4 6 15-9 25z" fill="#fff"/><path d="M20 15v11M14.5 20.5h11" stroke="#16a34a" stroke-width="3" stroke-linecap="round"/>',
 MP:'<path d="M16 5h8v8l7 14a5 5 0 0 1-4.5 7h-13A5 5 0 0 1 9 27l7-14z" fill="#fff"/><path d="M12 25h16l3 4a3 3 0 0 1-2.7 4H11.7A3 3 0 0 1 9 29z" fill="#60a5fa"/><path d="M14 5h12" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
 AA:bow(),
 DEF:'<path d="M9 35V17a11 11 0 0 1 22 0v18l-4.5-3-4 3-2.5-3-2.5 3-4-3z" fill="#fff"/><circle cx="16" cy="17" r="2.4" fill="#475569"/><circle cx="24" cy="17" r="2.4" fill="#475569"/>',
 RS:'<path d="M8 6c10 4 17 12 22 28M15 4c9 5 14 12 17 26M22 4c6 5 9 10 10 20" stroke="#fff" stroke-width="3.6" stroke-linecap="round" fill="none"/>',
 WC:'<path d="M6 31L30 7l-3 12 7-2L12 37z" fill="#fff"/>',
 IN:'<g fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 20h22M20 11l9 9-9 9"/><path d="M34 8v24"/></g>',
 OUT:'<g fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M34 20H12M20 11l-9 9 9 9"/><path d="M6 8v24"/></g>',
 MOVE:'<g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M14 20h20M26 12l8 8-8 8"/><path d="M5 14h7M3 20h6M5 26h7" opacity=".6"/></g>'
};
const BAR1=['HM','PET','SS','ARC','MUL','AIM','IMM','EXP','VOL','RF','SK','MB'],BAR2=['HAWK','MEND','MP','AA','DEF','MOVE','RS','WC','IN','OUT'];
const GLY={asp:AGL.HAWK,rf:AGL.RF,hm:AGL.HM,ss:AGL.SS};
const DEB=[['hm','#fca5a5','#7f1d1d','Hunter\'s Mark','hm',{v:h=>h.hm?1:0,noT:true}],['ss','#bef264','#365314','Serpent Sting']];
const CDK={RS:'rsr',MB:'mb',SK:'am',AIM:'am',MUL:'am',ARC:'sh',HAWK:'sh',IMM:'tr',EXP:'tr',RF:'rf',DEF:'fd',MP:'mp'};
const FLAGCD=Object.keys(CDK);
function cdTimes(){const am=1+R()*5,sh=1+R()*5,tr=2+R()*28;return{RS:1+R()*5,AIM:am,MUL:am,ARC:sh,HAWK:sh,IMM:tr,EXP:tr,RF:20+R()*160,SK:am,MB:1+R()*4,DEF:2+R()*28,MP:20+R()*100}}
function blockOf(k,s){
 if(FLAGCD.includes(k)&&!s[CDK[k]])return'cd';
 if(WV&&s.mel&&RANGED.includes(k))return'near';
 if(WV&&!s.mel&&MELEE.includes(k))return'far';
 if(WV&&k==='IN'&&s.mel)return'there';
 if(WV&&k==='OUT'&&!s.mel)return'there';
 if(s.moving&&MOVEBLOCK.includes(k))return'range';
 if(s.mana<(COST[k]||0))return'mana';
 return'';}
const ERR={cd:'Ability is not ready yet',range:'Can\'t do that while moving',mana:'Not enough mana',near:'Too close: ranged shots need distance',far:'Out of melee range',there:'You are already there'};
const errOf=(why,a)=>ERR[why];
function spellFx(a){
 if(RM.matches)return;const plates=[...document.querySelectorAll('#pips .np:not(.dying)')];if(!plates.length)return;
 const t=plates[0];
 ({AIM:()=>bolt('aimed',t,300,0,()=>burst(t,'b-pierce big')),
   ARC:()=>bolt('arcarrow',t,260,0,()=>burst(t,'b-arc sm')),
   SS:()=>bolt('serpent',t,300,0,()=>burst(t,'b-poison',0,false)),
   HAWK:()=>{burst(t,'b-slash b-ev1');burst(t,'b-slash b-ev2',110)},
   MUL:()=>plates.slice(0,3).forEach((p,i)=>bolt('arrow',p,280,i*40,()=>burst(p,'b-pierce'))),
   EXP:()=>{patch(t,1300,'fire');plates.forEach(p=>burst(p,'b-fire',0,false))},
   IMM:()=>{patch(t,1800,'fire');burst(t,'b-flame',0,false)},
   VOL:()=>plates.forEach((p,i)=>[0,70,140,210,280,350].forEach(d=>drop('arrow',p,320,'pierce',i*90+d,()=>burst(p,'b-hit',0,false)))),
   RF:()=>[0,130,260,390].forEach(d=>bolt('arrow',t,220,d,()=>burst(t,'b-pierce',0,d===390))),
   PET:()=>{burst(t,'b-slash b-ev1');burst(t,'b-slash b-ev2',110)},
   SK:()=>burst(t,'b-slash b-ev1'),MB:()=>{burst(t,'b-slash b-ev1');burst(t,'b-slash b-ev2',90)}}[a]||(()=>{}))();
}
// Situation icon this spec adds to the engine's set.
const SIT_X={pet:'<svg viewBox="0 0 24 24" fill="currentColor"><ellipse cx="12" cy="16" rx="5" ry="4"/><ellipse cx="5.5" cy="11" rx="2" ry="2.6"/><ellipse cx="9.5" cy="6.5" rx="2" ry="2.7"/><ellipse cx="14.5" cy="6.5" rx="2" ry="2.7"/><ellipse cx="18.5" cy="11" rx="2" ry="2.6"/></svg>'};
function renderRes(s,same){
 $('mpI').style.width=s.mana+'%';$('mpT').textContent=`${s.mana}%`;$('mpBar').title=`Mana ${s.mana}%`;
 E.renderSAO([{at:'inner',on:s.mbT>0,id:'mb',c1:'#fde68a',c2:'#a16207',label:`Mongoose Bite ${s.mbT}s`},{at:'outer',on:s.rfT>0,id:'rf',c1:'#fde68a',c2:'#ca8a04',label:`Rapid Fire ${s.rfT}s`}]);
 const was=same?E.lastHud.hawks:s.hawks;
 $('cpRow').innerHTML=Array.from({length:2},(_,i)=>`<i class="${i<s.hawks?'on':''}${i<s.hawks&&i>=was?' gain':''}${i>=s.hawks&&i<was?' spent':''}" style="animation-delay:${Math.max(0,i-was)*70}ms"></i>`).join('');
 $('cpRow').title=`${s.hawks} hawk${s.hawks===1?'':'s'} active${s.hawks?`, the shortest has ${s.hawkT} s left`:''}`;$('cpRow').classList.toggle('full',s.hawks===2);
 $('auras').innerHTML=aura(true,'asp','#fbbf24','#78350f','Aspect of the Hawk','')+
  aura(s.rfT>0,'rf','#fde047','#854d0e','Rapid Fire',s.rfT||'')+
  aura(s.mbT>0,'mb','#fcd34d','#713f12','Mongoose Bite',s.mbT||'');
 const sit=(on,ic,c,yes,no)=>`<div class="sit${on?' on':''}" data-ic="${ic}" style="--sc:${c}">${SIT_X[ic]||E.SIT[ic]}<span>${on?yes:no}</span></div>`;
 $('chips').innerHTML=sit(s.moving,'move','#2563eb','HAVE TO MOVE','Standing still')+sit(s.hit,'hit','#dc2626','TAKING DAMAGE','Not being hit')+sit(s.pethp<50,'pet','#16a34a','PET HURT','Pet healthy');
}
function tutorSteps(o){
 const s={...o},L=[];
 if(!(s.hawks>0))s.hawkT=0;
 const up=hawkUp(s),sty=STY(),hawk=HAWKT(),kick=KICK(),bite=EXPOSE();
 const add=(area,q,a,mk,act,sh?)=>L.push({area,q,a,mk,act,sh});
 const chk=(ok,act,area,need,miss,lab)=>{add(area,lab||`${SP[act].n}?`,ok?`Yes: ${need}.`:`Not this one: ${miss.filter(Boolean).join(', ')}.`,ok?'y':'n',ok?act:null);return ok};
 const afford=a=>{if(s.mana>=COST[a]){add(['mpBar'],'Can you afford it?',`Yes: about ${COST[a]}% of your bar in this model, and you have ${s.mana}%.`,'y',a);return L}
  add(['mpBar'],'Can you afford it?',`No: ${SP[a].n} costs about ${COST[a]}% of your bar in this model and you have ${s.mana}%. Let Auto Shot work instead of pressing something weaker.`,'n','AA');return L};
 const danger=s.hp<35&&s.hit,feign=danger&&s.fd&&s.mana>=COST.DEF;
 add(['hpBar','chips'],'Are you in danger?',`Health ${s.hp}%, ${s.hit?'taking damage':'not being hit'}. `+(feign?'Under 35% while being hit: Feign Death first. It drops you out of combat and your pet keeps fighting.':danger?'Under 35% and being hit, but Feign Death is not ready or you cannot afford it, so carry on.':'No need to survive first.'),feign?'n':'y',feign?'DEF':null,'not in danger');
 if(feign)return L;
 add(['chips'],'Do you have to move?',s.moving?'Yes: Auto Shot needs you standing still for 0.5 s and Aimed Shot has a 2 s cast, so only your instants work.':'No: you\'re standing still or already where you want to be.',s.moving?'n':'y',null,'standing still');
 if(s.moving){
  if(chk(s.targets>=2&&s.am,'MUL',['slot-MUL','pips'],`${s.targets} enemies and Multi-Shot is an instant`,[s.targets<2&&'only one enemy',!s.am&&'Multi-Shot is on cooldown'],'Multi-Shot on the move?'))return afford('MUL');
  if(chk(s.ss<=0&&s.ttd>=8&&s.mana>=COST.SS,'SS',['tgtDeb'],'Serpent Sting has run out and it\'s an instant',[s.ss>0&&`Serpent Sting has ${s.ss} s left`,s.ttd<8&&'the target dies too soon',s.mana<COST.SS&&'not enough mana'],'Serpent Sting on the move?'))return L;
  const a=hawk&&!up?'HAWK':'ARC';
  if(chk(s.sh&&s.mana>=COST[a],a,['slot-ARC','cpRow'],a==='HAWK'?'you need a hawk, and Summon Hawk is an instant':'Arcane Shot is an instant',[!s.sh&&'the Arcane Shot cooldown is not ready',s.sh&&s.mana<COST[a]&&'not enough mana'],'Arcane Shot or Summon Hawk on the move?'))return L;
  chk(true,'MOVE',['chips'],'nothing instant is ready or affordable, so just finish the move',[],'Anything else?');return L;
 }
 if(chk(s.pethp<50&&s.mana>=COST.MEND&&!s.mel,'MEND',['chips','mpBar'],'your pet is under half health and you\'re standing still',[s.mel&&'you are in melee',s.pethp>=50&&`your pet is at ${s.pethp}%`,s.pethp<50&&s.mana<COST.MEND&&`only ${s.mana}% mana`],'Mend Pet?'))return L;
 if(chk(s.mp&&s.mana<20,'MP',['slot-MP','mpBar'],'mana is under 20% and a potion is ready',[!s.mp&&'no potion is ready',s.mp&&s.mana>=20&&`you still have ${s.mana}% mana`],'Mana Potion?'))return L;
 add(['auras'],'Has the pull started?',s.st?'No: this is the opener.':'Yes: you\'re in the fight.','i',null,s.st?null:'already in the fight');
 if(s.st){
  if(chk(!s.hm,'HM',['tgtDeb'],'the target isn\'t marked',['Hunter\'s Mark is already on it'],'Hunter\'s Mark?'))return afford('HM');
  if(chk(!s.pet,'PET',['chips'],'your pet isn\'t attacking yet',['your pet is already attacking'],'Pet attacking?'))return L;
  if(sty==='nweave'){add(['slot-AIM'],'Pre-cast Aimed Shot?','Yes: everything else is set, and it lands as the pull starts. In normal_weave it is the first shot.','y','AIM');return afford('AIM')}
  if(s.targets>=2){add(['slot-MUL'],'Open with what?','Multi-Shot: a pack, and the list puts it ahead of Serpent Sting.','y','MUL');return afford('MUL')}
  add(['slot-SS'],'Open with what?','Serpent Sting: an instant, and the weave list does not pre-cast Aimed Shot.','y','SS');return afford('SS');
 }
 if(chk(!s.hm&&s.ttd>=15,'HM',['tgtDeb'],'the mark has gone and the target will live a while',[s.hm&&'Hunter\'s Mark is on',!s.hm&&s.ttd<15&&'the target dies too soon'],'Hunter\'s Mark?'))return afford('HM');
 if(chk(!s.pet,'PET',['chips'],'your pet has stopped attacking',['your pet is attacking'],'Pet attacking?'))return L;
 if(!s.mel&&chk(s.rf&&s.ttd>=15&&s.mana>=COST.RF,'RF',['slot-RF'],'it\'s ready and the target will live 15 s+',[!s.rf&&'Rapid Fire is on cooldown',s.rf&&s.ttd<15&&'the target dies too soon',s.rf&&s.mana<COST.RF&&'not enough mana'],'Rapid Fire?'))return L;
 if(!s.mel&&chk(s.targets>=5&&s.mana>=COST.VOL,'VOL',['slot-VOL'],'five or more enemies',[s.targets<5&&'fewer than five enemies',s.targets>=5&&s.mana<COST.VOL&&'not enough mana'],'Volley?'))return L;
 if(s.mel){
  add(['chips'],'Are you in melee?','Yes: ranged shots do not work this close.','i',null,'in melee');
  if(chk(s.targets>=2&&s.tr&&s.ttd>=8&&s.mana>=COST.EXP,'EXP',['slot-EXP'],'a pack, you are in melee and a trap is ready',[s.targets<2&&'only one enemy',!s.tr&&'the trap is on cooldown',s.tr&&s.ttd<8&&'the target dies too soon'],'Explosive Trap at your feet?'))return L;
  if(chk(s.rsr&&s.mana>=COST.RS,'RS',['slot-RS'],'it is ready and goes off on your next swing',[!s.rsr&&'Raptor Strike is on cooldown',s.rsr&&s.mana<COST.RS&&'not enough mana'],'Raptor Strike?'))return L;
  const imm=()=>chk(s.tr&&s.ttd>=8&&s.mana>=COST.IMM,'IMM',['slot-IMM'],'you are in melee and the trap is ready: at your feet',[!s.tr&&'the trap is on cooldown',s.tr&&s.ttd<8&&'the target dies too soon'],'Immolation Trap at your feet?');
  const kk=()=>chk(kick&&s.am&&s.mana>=COST.SK,'SK',['slot-SK'],'Strider Kick is ready (it shares a cooldown with Multi-Shot)',[!kick&&'you do not know Strider Kick',kick&&!s.am&&'Strider Kick is on cooldown',kick&&s.am&&s.mana<COST.SK&&'not enough mana'],'Strider Kick?');
  const bb=()=>chk(bite&&s.mb&&s.mana>=COST.MB,'MB',['slot-MB','auras'],'Expose Prey has opened a Mongoose Bite window',[!bite&&'you do not know Expose Prey',bite&&!s.mb&&'no Mongoose Bite window is open',bite&&s.mb&&s.mana<COST.MB&&'not enough mana'],'Mongoose Bite?');
  if(sty==='melee'){
   if(imm()||bb()||kk())return L;
   if(chk(hawk&&s.sh&&s.mana>=COST.HAWK,'HAWK',['slot-HAWK'],'Summon Hawk is ready',['no Summon Hawk, or it is on cooldown'],'Summon Hawk?'))return L;
   if(chk(s.mana>=COST.WC,'WC',['slot-WC'],'nothing else is ready: Wing Clip fills the global cooldown',['not enough mana'],'Wing Clip?'))return L;
   chk(true,'AA',['mpBar'],'nothing in melee is ready: stay and swing',[],'Otherwise?');return L;
  }
  if(kk()||bb()||imm())return L;
  if(sty==='nweave'){
   const off=!s.rsr&&!(kick&&s.am)&&!s.tr&&!(bite&&s.mb);
   chk(off,'OUT',['chips'],'no melee cooldown comes up soon: walk out',['one is about to come up, so stay'],'Walk out?');
   if(!off)chk(true,'AA',['chips'],'stay and let the swing work',[],'Otherwise?');return L;
  }
  if(chk(!s.shot,'OUT',['chips'],'your swing has landed since the last Auto Shot: leave',['you have not swung yet'],'Walk out?'))return L;
  if(s.mana<COST.WC||(kick&&s.am)){chk(true,'OUT',['mpBar','chips'],'there is nothing to wait for: leave',[],'Otherwise?');return L}
  chk(true,'WC',['slot-WC'],'the swing has not landed and nothing else is ready: Wing Clip fills the global cooldown',[],'Otherwise?');return L;
 }
 add(['pips'],'Is it a pack?',s.targets>=2?`Yes: ${s.targets} enemies, so Multi-Shot comes first.`:'No: one enemy.','i',null,s.targets>=2?`${s.targets} enemies`:'one enemy');
 if(sty==='melee'){
  if(chk(s.ss<=0&&s.ttd>=8,'SS',['tgtDeb'],'Serpent Sting has run out and the melee list shoots on the way in',[s.ss>0&&`Serpent Sting has ${s.ss} s left`,s.ttd<8&&'the target dies too soon'],'Serpent Sting?'))return afford('SS');
  if(chk(s.sh,'ARC',['slot-ARC'],'it is ready: the melee list shoots Arcane Shot on the way in',['Arcane Shot is on cooldown'],'Arcane Shot?'))return afford('ARC');
  if(chk(s.am,'MUL',['slot-MUL'],'it is ready',['Multi-Shot is on cooldown'],'Multi-Shot?'))return afford('MUL');
  chk(true,'IN',['slot-IN','chips'],'nothing else is ready: walk into melee and stay',[],'Walk in?');return L;
 }
 if(s.targets>=2&&chk(s.am,'MUL',['slot-MUL'],'it\'s ready and hits three targets',['Multi-Shot is on cooldown'],'Multi-Shot?'))return afford('MUL');
 if(sty==='nweave'){
  if(chk(s.am,'AIM',['slot-AIM'],'it\'s ready: in normal_weave it comes before every other shot',['Aimed Shot is on cooldown'],'Aimed Shot?'))return afford('AIM');
  if(chk(s.ss<=0&&s.ttd>=8,'SS',['tgtDeb'],'Serpent Sting has run out and the target will live 8 s+',[s.ss>0&&`Serpent Sting has ${s.ss} s left`,s.ttd<8&&'the target dies too soon'],'Serpent Sting?'))return afford('SS');
  if(chk(s.sh&&!s.am,'ARC',['slot-ARC'],'Aimed Shot is cooling and Arcane Shot is ready',[!s.sh&&'Arcane Shot is on cooldown'],'Arcane Shot?'))return afford('ARC');
  if(chk(s.shot&&!s.sh,'IN',['slot-IN','chips'],'both shots are cooling and an Auto Shot has fired: walk in',['you have not had an Auto Shot since your last swing'],'Walk in?'))return L;
  chk(true,'AA',['mpBar'],'nothing is ready, so let Auto Shot work',[],'Otherwise?');return L;
 }
 if(chk(s.ss<=0&&s.ttd>=8,'SS',['tgtDeb'],'Serpent Sting has run out and the target will live 8 s+',[s.ss>0&&`Serpent Sting has ${s.ss} s left`,s.ss<=0&&s.ttd<8&&'the target dies too soon'],'Serpent Sting?'))return afford('SS');
 if(chk(s.sh&&hawk&&!up,'HAWK',['slot-HAWK','cpRow'],'it\'s ready and you have fewer than 2 hawks, or the older one has under 6 s left',[!s.sh&&'the hawk/Arcane Shot cooldown is not ready',s.sh&&up&&'both hawks have 6 s or more'],'Summon Hawk?'))return afford('HAWK');
 if(chk(s.sh,'ARC',['slot-ARC','cpRow'],hawk?'both hawks have 6 s or more, so Arcane Shot':'it\'s ready',[!s.sh&&'Arcane Shot is on cooldown'],'Arcane Shot?'))return afford('ARC');
 if(chk(s.am,'MUL',['slot-MUL'],'it\'s ready: the weave has no Aimed Shot, so Multi-Shot is the filler',['Multi-Shot is on cooldown'],'Multi-Shot?'))return afford('MUL');
 if(chk(s.shot,'IN',['slot-IN','chips'],'an Auto Shot has fired since your last swing and nothing at range is ready: walk in for a swing',['you have not had an Auto Shot since your last swing'],'Walk in?'))return L;
 chk(true,'AA',['mpBar'],'nothing is ready and no Auto Shot has fired since your swing: wait for it',[],'Otherwise?');return L;
}
/* ---------- the hawk cycle timeline (illustrative: costs and the Auto Shot waits are model numbers) ---------- */
const WL=18;
// One illustrative 18 s of the default (weave) list without Summon Hawk: shots at range, two walks in. The first walk presses the trap, the second the kick (it is free again at 8 s).
const WEAVE=[['SS',0,1,'Serpent Sting first: it lasts 15 s, so it comes back at 15 s.'],
  ['ARC',1,2,'Arcane Shot: an instant on its own 6 s cooldown (no hawks in this build).'],
  ['MUL',2,3,'Multi-Shot: the weave\'s filler instead of Aimed Shot. It shares its 6 s cooldown with Strider Kick.'],
  ['IN',3,4,'Walk in: an Auto Shot has fired since your last swing and nothing at range is ready.'],
  ['RS',4,5,'Raptor Strike goes off on the swing.'],
  ['IMM',5,6,'Immolation Trap at your feet: the sim presses it only in melee.'],
  ['WC',6,7,'Wing Clip fills the global cooldown while the swing is pending (the kick is still on its shared cooldown).'],
  ['OUT',7,8,'The swing has landed: walk out and shoot.'],
  ['ARC',8,9,'Arcane Shot is ready again.'],
  ['IN',9,10,'Walk in once an Auto Shot has fired. Multi-Shot is not pressed so the cooldown is free for the kick.'],
  ['RS',10,11,'Raptor Strike, ready again (6 s cooldown).'],
  ['SK',11,12,'Strider Kick: ready, since the shared cooldown ran out at 8 s. It comes right after Raptor Strike.'],
  ['OUT',12,13,'Walk out.'],
  ['AA',13,15,'Auto Shots while the cooldowns run.'],
  ['SS',15,16,'Serpent Sting has just run out: reapply.'],
  ['ARC',16,17,'Arcane Shot.'],
  ['AA',17,18,'Auto Shots: the next cycle starts.']];
const WIN={
 std:WEAVE,
 aoe:[['MUL',0,1,'Two or more enemies: Multi-Shot first. It hits 3 targets and shares its cooldown with Strider Kick.'],
  ['SS',1,2,'Serpent Sting.'],
  ['ARC',2,3,'Arcane Shot.'],
  ['VOL',3,9,'Five or more enemies: Volley, a 6 s channel on the group. Below five the list keeps weaving instead.'],
  ['MUL',9,10,'Multi-Shot is ready again.'],
  ['ARC',10,11,'Arcane Shot.'],
  ['VOL',11,17,'Volley again.'],
  ['MUL',17,18,'Multi-Shot.']]
};
function manaPath(L,m0){const P: EnergyPath=[[0,m0]];let m=m0,t=0;const go=t1=>{if(t1>t){m=Math.min(100,m+(t1-t)*1.2);t=t1;P.push([t,m])}};
 P.pre=[];L.forEach(([a,t0,t1],i)=>{go(t0);P.pre[i]=Math.round(m);m-=COST[a]||0;m=Math.max(0,m);P.push([t,m])});go(WL);return P}
function renderWin(){
 const L=WIN[E.wsel];
 $('tl').innerHTML=L.map(([a,t0,t1])=>`<div class="blk" style="left:${t0/WL*100}%;width:${(t1-t0)/WL*100}%;background:${SP[a].c};color:${SP[a].t}" title="${SP[a].n}">${a}</div>`).join('');
 const segs: [number, number, string, string][]=E.wsel==='aoe'?[[0,3,'Multi-Shot, Sting, Arcane Shot','#475569'],[3,17,'Volley between the cooldowns','#6d28d9'],[17,WL,'Next cycle','#334155']]:[[0,3,'Sting, Arcane Shot, Multi-Shot','#475569'],[3,8,'First weave: Raptor Strike and trap','#0369a1'],[8,13,'Second weave: Raptor Strike and kick','#b45309'],[13,WL,'Sting again, Arcane Shot','#334155']];
 $('stk').innerHTML=segs.map(([a,b,n,c])=>`<div style="width:${(b-a)/WL*100}%;background:${c}">${n}</div>`).join('');
 $('ticks').innerHTML=[0,3,6,9,12,15,18].map(t=>`<span style="left:${t/WL*100}%">${t}s</span>`).join('');
 const P=manaPath(L,70);
 $('wtab').innerHTML=L.map(([a,t0,t1,n],i)=>`<tr><td class="n">${t0}–${t1} s</td><td><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${SP[a].c}"></span> ${SP[a].n}</td><td class="n">${P.pre[i]}</td><td>${n}</td></tr>`).join('');
}
/* ---------- talents ---------- */
// The ranks in the build are the level 60 Beast Mastery Hunters' most popular build (Blizzard's character data,
// counted by thott.bot on 2026-12-02: 31/20/0, 52% of 21,684). The leveling order is my own, built to fit that
// build and the row unlock rules, and checked against the popular builds at levels 15 to 55.
const EFF={
'Deadly Aspects':'While Aspect of the Hawk is active, Auto Shot has up to a 10% chance of raising ranged attack speed by 30% for 12 s (the same for melee under Aspect of the Beast). Formerly Improved Aspect of the Hawk. The first talent almost every Hunter takes.',
'Endurance Training':'Pet Health and Armor up to +15% (now merged with Thick Hide).',
'Focused Fire':'New. Your damage and your pet\'s damage +2% per rank while your pet is active.',
'Improved Aspect of the Monkey':'More Dodge from Aspect of the Monkey, and your pet gets half of it.',
'Improved Revive Pet':'Revive Pet casts 6 s faster, costs 40% less and your pet returns with more health.',
'Pathfinding':'Aspect of the Cheetah and Aspect of the Pack +6% speed. Moved from row 3 to row 2.',
'Bestial Swiftness':'Pet movement speed +30%. The prerequisite for Intimidation.',
'Unleashed Fury':'Pet and hawk damage up to +15% (hawks are new in Forever).',
'Improved Mend Pet':'Mend Pet can cleanse a curse, disease, magic or poison effect from your pet and costs 20% less.',
'Ferocity':'Pet and hawk critical strike chance up to +10%. The prerequisite for Frenzy.',
'Summon Hawk':'New 16-point talent. Instant: deals 32 plus 5% of ranged attack power, then the hawk keeps attacking for 18 s. Up to 2 hawks at once. 6 s cooldown, shared with Arcane Shot; costs 11% of base mana.',
'Spirit Bond':'You and your pet regenerate 1% of health every 5 s while your pet is active.',
'Intimidation':'Stuns the target for 3 s on your pet\'s next successful attack, which also gets +100% crit chance. 1 minute cooldown, 8% of base mana.',
'Bestial Discipline':'Pet Focus regeneration +20% and 50% of your mana regeneration continues while you cast (new in Forever).',
'Frenzy':'After your pet crits it gains +30% attack speed for 8 s (100% chance at 5 ranks).',
'Bestial Wrath':'Your pet deals +50% damage for 18 s and can\'t be stopped. 2 minute cooldown, off the global cooldown, 12% of base mana.',
'Hawk Eye':'Range +6 yards. Moved from row 3 to row 1.',
'Improved Concussive Shot':'Concussive Shot has a 20% chance to stun for 3 s.',
'Lethal Attacks':'Critical strike chance with all attacks +5% (formerly Lethal Shots).',
'Improved Stings':'Serpent Sting damage +20%, Viper Sting cooldown 6 s shorter, Scorpid Sting 45 s longer. Moved from row 4 to row 2.',
'Efficiency':'Shots, Stings and melee abilities cost 15% less mana.',
'Careful Aim':'New. Attack Power equal to 100% of your Intellect.',
'Rapid Killing':'Rapid Fire\'s cooldown 2 minutes shorter (to about 3). Killing an enemy, or it dying while Serpent Sting is on it, gives +20% damage on your next Shot within 20 s.',
'Improved Arcane Shot':'Arcane Shot\'s cooldown 1.5 s shorter. It doesn\'t shorten Summon Hawk\'s shared cooldown.',
'Lone Wolf':'New 11-point talent: +20% damage with all attacks while you have no active pet.',
'Trueshot Aura':'Party and raid members within 45 yards get +20 Ranged Attack Power (rank 5 is the Classic aura).',
'Mortal Shots':'Ranged critical strike damage bonus +30%.',
'Rapid Recuperation':'New. Hitting with Serpent Sting lets 50% of mana regeneration continue while casting for 15 s (100% right after Rapid Killing).',
'Barrage':'Multi-Shot, Aimed Shot and Volley deal 15% more damage.',
'Scatter Shot':'Short-range shot, 50% weapon damage and a 4 s disorient.',
'Ranged Weapon Specialization':'Ranged weapon damage +5%.',
'Sniper Shot':'New 31-point talent: a 4 s cast, 15 s cooldown shot that hits harder than Aimed Shot and adds 10 yards of range to your next 3 Shots. Needs 30 points in Marksmanship.',
'Improved Tracking':'Tracked creature types take 5% more damage (merges Monster and Humanoid Slaying).',
'Deflection':'Parry chance +5%.',
'Entrapment':'Traps root everything they hit for 5 s.',
'Savage Strikes':'All melee damage +4% (redesigned).',
'Survivalist':'Total health +10%.',
'Improved Wing Clip':'Wing Clip has a 20% chance to root for 5 s.',
'Clever Traps':'Freezing and Frost trap effects 30% longer, Immolation and Explosive trap damage +30%.',
'Surefooted':'Hit +3% and movement-impairing effects 30% shorter.',
'Deterrence':'Dodge and Parry +25% for 10 s.',
'Survival Tactics':'Traps and Feign Death 10% more likely to hit (formerly Trap Mastery).',
'Predator\'s Edge':'New. Melee crit damage +30% and off-hand damage +50%.',
'Counterattack':'A strike that becomes active after a parry: 50% weapon damage plus 26, root for 5 s.',
'Resourcefulness':'Trap and melee abilities cost 60% less mana; crits let mana regeneration continue while casting.',
'Expose Prey':'New. Attacks on a Hunter\'s Marked target have a 10% chance to activate Mongoose Bite.',
'Survivalist\'s Discipline':'New. Trap and Deterrence cooldowns 40% shorter.',
'Strider Kick':'New. A kick for 100% melee weapon damage and +30% movement speed for 3 s.',
'Lightning Reflexes':'Agility +15%.',
'Lacerating Strikes':'New 31-point talent: Mongoose Bite also causes a bleed for 40% of its damage over 21 s.'
};
const TREES=[
 {n:'Beast Mastery',c:'#b45309',t:[
  [['Deadly Aspects',0,5,'The haste proc rides on every Auto Shot, and Auto Shot is your steadiest damage. Icy Veins calls it the clear outlier at level 20.'],['Endurance Training',0,5,'A sturdier pet. The popular build takes 3 of 5; Warcraft Tavern says it can be swapped for Improved Revive Pet.']],
  [['Focused Fire',0,2,'+2% damage for you and your pet per rank.'],['Improved Aspect of the Monkey',0,3,'Dodge, not damage.'],['Improved Revive Pet',0,2,'Worth it only if your pet dies often (Warcraft Tavern\'s swap).']],
  [['Pathfinding',0,2,'Deprioritised for DPS (Warcraft Tavern). Mobility only.'],['Bestial Swiftness',0,1,'One point to reach Intimidation.'],['Unleashed Fury',0,5,'Pet and hawk damage +15%: your hawks and pet are a large share of the damage.']],
  [['Improved Mend Pet',0,2,'Cheaper Mend Pet; not needed for damage.'],['Ferocity',0,5,'Pet and hawk crits, which also feed Frenzy.'],['Summon Hawk',0,1,'Not in this build (it needs 15 points in Beast Mastery). With it the sim stays in melee longer: see the Learn page.']],
  [['Spirit Bond',0,2,'Health regeneration; not needed for damage.'],['Intimidation',0,1,'A stun and a step on the road to Bestial Wrath; not in this build.'],['Bestial Discipline',0,2,'Half your mana regeneration continues while casting.']],
  [['Frenzy',0,5,'A crit-triggered attack speed boost for your pet.']],
  [['Bestial Wrath',0,1,'Needs 30 points in Beast Mastery, so a Survival build never has it.']]]},
 {n:'Marksmanship',c:'#1d4ed8',t:[
  [['Hawk Eye',0,3,'Range, not damage.'],['Improved Concussive Shot',0,5,'Crowd control.'],['Lethal Attacks',5,5,'+5% crit with every attack: the first Marksmanship points.']],
  [['Improved Stings',3,3,'Serpent Sting +20% damage.'],['Efficiency',0,5,'15% cheaper Shots and Stings: the usual alternative when mana is short.'],['Careful Aim',5,5,'Intellect becomes Attack Power one for one.']],
  [['Rapid Killing',0,2,'Rapid Fire comes back every 3 minutes, plus +20% on the shot after a kill.'],['Improved Arcane Shot',1,5,'One point of five: it shortens Arcane Shot, and mostly opens the next row.'],['Lone Wolf',1,1,'Only without a pet. One point is a filler that opens Trueshot Aura and Mortal Shots; the sim\'s own Survival preset takes it too.']],
  [['Trueshot Aura',1,1,'+20 Ranged Attack Power for the group.'],['Mortal Shots',4,5,'+30% ranged crit damage at 5/5; the popular build stops at 4.']],
  [['Rapid Recuperation',0,2,'Mana regeneration while casting, but it costs two points the build spends elsewhere.'],['Barrage',0,3,'15% damage on Multi-Shot, Aimed Shot and Volley: out of reach with 20 points.'],['Scatter Shot',0,1,'Crowd control.']],
  [['Ranged Weapon Specialization',0,5,'Needs 25 points in Marksmanship.']],
  [['Sniper Shot',0,1,'Needs 30 points in Marksmanship.']]]},
 {n:'Survival',c:'#15803d',t:[
  [['Improved Tracking',5,5,'Damage to one creature type. Five points that open the next row.'],['Deflection',0,5,'Parry, not damage.']],
  [['Entrapment',0,5,'Roots with traps.'],['Savage Strikes',2,2,'All melee damage +4%.'],['Survivalist',3,5,'Total health +10% at 5/5; the popular build takes 3.'],['Improved Wing Clip',0,3,'Melee utility.']],
  [['Clever Traps',2,2,'Immolation and Explosive trap damage +30%.'],['Surefooted',3,3,'Hit +3% and shorter snares.'],['Deterrence',0,1,'A defensive cooldown.']],
  [['Survival Tactics',0,2,'Trap and Feign Death hit chance.'],['Predator\'s Edge',5,5,'Melee crit damage +30% and off-hand damage +50%: Raptor Strike and the weave hit harder.'],['Counterattack',0,1,'Melee reaction.']],
  [['Resourcefulness',2,2,'Trap and melee abilities cost 60% less mana.'],['Expose Prey',2,2,'10% chance on an attack against your Hunter\'s Mark target to open a Mongoose Bite for 10 s. The reason to keep the Mark up.'],['Survivalist\'s Discipline',0,2,'Shorter trap cooldowns.'],['Strider Kick',1,1,'A 100% weapon damage kick and +30% movement speed. Shares its 8 s cooldown with Aimed Shot and Multi-Shot.']],
  [['Lightning Reflexes',5,5,'Agility +15%.']],
  [['Lacerating Strikes',1,1,'Mongoose Bite also bleeds for 40% of its damage over 21 s. No new button, more damage.']]]}
];
const ORDER=[...Array(5).fill('Improved Tracking'),...Array(2).fill('Savage Strikes'),...Array(3).fill('Survivalist'),...Array(2).fill('Clever Traps'),...Array(3).fill('Surefooted'),...Array(5).fill('Predator\'s Edge'),'Strider Kick',...Array(2).fill('Expose Prey'),...Array(2).fill('Resourcefulness'),...Array(5).fill('Lightning Reflexes'),'Lacerating Strikes',...Array(5).fill('Lethal Attacks'),...Array(3).fill('Improved Stings'),...Array(5).fill('Careful Aim'),'Improved Arcane Shot','Lone Wolf','Trueshot Aura',...Array(4).fill('Mortal Shots')];
const LWHY={
 'Improved Tracking':'Levels 10 to 14: the only first-row Survival talent that is not Deflection. Five points that do nothing for damage but open the rest of the tree.',
 'Savage Strikes':'Levels 15 and 16: +4% melee damage, the first useful Survival point.',
 'Survivalist':'Levels 17 to 19: health, and the last points that finish the first 10 so the third row opens.',
 'Clever Traps':'Levels 20 and 21: stronger Immolation and Explosive Traps.',
 'Surefooted':'Levels 22 to 24: hit and shorter snares.',
 'Predator\'s Edge':'Levels 25 to 29: melee crit damage. The 20th point in the tree opens row 5.',
 'Strider Kick':'Level 30: needs 20 points in Survival. Your first new button, a kick on a cooldown it shares with Multi-Shot.',
 'Expose Prey':'Levels 31 and 32: starts the Mongoose Bite windows that the Mark opens. Needs the Mark up.',
 'Resourcefulness':'Levels 33 and 34: much cheaper melee presses, and the 25th point Lightning Reflexes needs.',
 'Lightning Reflexes':'Levels 35 to 39: +15% Agility.',
 'Lacerating Strikes':'Level 40: needs 30 points in Survival and a full Expose Prey. Mongoose Bite now bleeds too.',
 'Lethal Attacks':'Levels 41 to 45: the first Marksmanship points, +5% crit.',
 'Improved Stings':'Levels 46 to 48: Serpent Sting +20%.',
 'Careful Aim':'Levels 49 to 53: Intellect becomes Attack Power.',
 'Improved Arcane Shot':'Level 54: the 11th Marksmanship point; opens the next row.',
 'Lone Wolf':'Level 55: a filler that reaches 15 points, the unlock for Trueshot Aura and Mortal Shots.',
 'Trueshot Aura':'Level 56: group Ranged Attack Power.',
 'Mortal Shots':'Levels 57 to 60: ranged crit damage, to 4 of 5.'
};

/* ---------- spellbook ---------- */
const PUR={rot:['Rotation','#b45309'],pet:['Pet','#16a34a'],surv:['Survival','#475569'],util:['Utility','#0284c7'],aspect:['Aspects and tracking','#4d7c0f']};
// Levels are from the game files (progression:hunter); Strider Kick comes from its talent.
const REQ=[
 [4,'Serpent Sting','rot','Maintain it on the target (Icy Veins, Warcraft Tavern). Buy every rank.'],
 [1,'Raptor Strike','rot','Your first melee press in every list: it goes off on your next swing. 6 s cooldown. Buy every rank.'],
 [6,'Arcane Shot','rot','Instant, 11% of base mana, 6 s cooldown (shared with Summon Hawk if you know it).'],
 [6,'Hunter\'s Mark','rot','Step one of every priority list. 2 minutes. Rank 4 at 58.'],
 [10,'Aspect of the Hawk','aspect','The default aspect while you shoot. The sim\'s melee list opens with Aspect of the Beast, which also gives melee Attack Power.'],
 [12,'Wing Clip','rot','Your global-cooldown filler in melee while the swing is pending (the list holds it back when Strider Kick is about to come up). Buy every rank.'],
 [10,'Revive Pet','pet','Your pet will die. Improved Revive Pet is optional.'],
 [12,'Mend Pet','pet','Heals your pet while you channel. Buy every rank.'],
 [16,'Immolation Trap','rot','Pre-place it before the pull; one Fire trap at a time; usable in combat in Forever with a 30 s cooldown.'],
 [16,'Mongoose Bite','rot','Needs a dodge, or the 10 s window Expose Prey opens. 5 s cooldown, a melee press. Buy every rank.'],
 [18,'Multi-Shot','rot','Hits 3 targets, 6 s cooldown, shared with Aimed Shot and Strider Kick.'],
 [20,'Aimed Shot','rot','Trained in Forever from level 20. 2 s cast, shared cooldown with Multi-Shot and Strider Kick. Off in the weave list, the first shot of normal_weave. Rank 6 at 60.'],
 [30,'Strider Kick','rot','From the Survival talent of that name, which needs 20 points in the tree: a kick on an 8 s cooldown it shares with Multi-Shot.',1],
 [26,'Rapid Fire','rot','Your 15 s attack-speed cooldown, 5 minutes.'],
 [30,'Feign Death','surv','Your emergency button: drops you out of combat while your pet keeps fighting. 30 s cooldown.'],
 [34,'Explosive Trap','rot','The AoE trap. 30 s cooldown; only one Fire trap at a time.'],
 [40,'Volley','rot','A 6 s channel on five or more enemies. Ranks at 50 and 58.']
];
const OPT=[
 [8,'Concussive Shot','util','Slows the target; 8% of base mana.'],
 [12,'Distracting Shot','util','Pulls the target off an ally.'],
 [14,'Eyes of the Beast','util','Now baseline (Improved Eyes of the Beast was removed).'],
 [20,'Aspect of the Cheetah','aspect','Up out of combat (Icy Veins); Warcraft Tavern warns it dazes you if you are hit.'],
 [20,'Freezing Trap','util','Single-target crowd control. 20 s.'],
 [20,'Disengage','surv','Reduces threat. Its effect is doubled in Forever (Blizzard).'],
 [22,'Scorpid Sting','util','Reduces the target\'s chance to hit by 2% for 20 s (Forever).'],
 [28,'Frost Trap','util','Large slow; separate cooldown from Fire traps (Blizzard).'],
 [36,'Viper Sting','util','Drains mana from a target that has some.'],
 [40,'Aspect of the Beast','aspect','Now also grants melee Attack Power (Blizzard).'],
 [40,'Aspect of the Pack','aspect','Group movement speed; dazes when struck.'],
 [46,'Aspect of the Wild','aspect','Nature resistance for the party and raid.'],
 [60,'Tranquilizing Shot','util','Dispels an enrage.']
];
/* ---------- stats (rough weights: Agility 2 Ranged AP and Careful Aim are sourced, the rest are my own) ---------- */

/* ---------- consumables (only what the sources mention) ---------- */

/* ---------- sources ---------- */
const SRC=[
 ['Blizzard and the game files',[
  ['Blizzard: Forever class deep dive, Hunter and Druid','https://worldofwarcraft.blizzard.com/en-us/news/24301515/world-of-warcraft-forever-class-deep-dives-hunter-and-druid','Aimed Shot baseline at 20, Multi-Shot sharing Aimed Shot\'s cooldown, traps in combat with a 30 s cooldown, Summon Hawk, the Beast Mastery and Marksmanship talent changes. Beta-era: Blizzard says details may change'],
  ['Blizzard: Forever hotfixes, December 1, 2026','https://worldofwarcraft.blizzard.com/en-us/news/24315281/wow-forever-hotfixes-december-1-2026','Arcane Shot and Summon Hawk both cost 11% of base mana, the hawk\'s melee damage up about 80%, pet health corrected to 115%'],
  ['Blizzard: Forever hotfixes, December 5, 2026','https://worldofwarcraft.blizzard.com/en-us/news/31190252','Strider Kick now shares a cooldown with Aimed Shot and Multi-Shot'],
  ['thott.bot: Hunter abilities and talents (Forever game files, build 1.60.1.71309)','https://thott.bot','Every cooldown, cast time, mana cost and talent text on this page, and the level each ability comes at']]],
 ['Builds and rotation',[
  ['WoWSims Forever: Hunter lists (default, normal_weave, melee)','https://github.com/wowsims/forever/tree/master/ui/specs/hunter/dps/apls','The priority lists this page follows, read at commit 8feaa09 (2026-12-06). SimulationCraft does not support Forever'],
  ['thott.bot: Survival Hunter popular builds','https://thott.bot','Blizzard\'s character data counted 2026-12-05: at level 60, the 0/20/31 build on the Talent build tab is the most common Survival build (23%)'],
  ['Forever Hunter research (docs/forever-hunter-research)','https://github.com/JUP56/rotation-trainer/tree/main/docs/forever-hunter-research','Which sim list each weapon and talent setup picks (294 + 1260 sims), the three Survival lists and the switches that matter']]]
];

// runs after shared step 115

// runs after shared step 116

// runs after shared step 119

const ICONS = iconData.icons;
const NOGCD=['MP','AA','MOVE','PET','RF','DEF'],NORES=['mana'],NOUSE=['range','near','far','there'],OKTXT={AA:'Firing…'};
const glowOf=(k,s)=>(k==='MB'&&s.mb)||(k==='RF'&&s.rf);

const WP={ marks: false, inst: () => false, bar: (t, a, b) => Math.min(1, (t - a) / Math.min(1, b - a)), text: (k, t, a, b) => k === 'AA' ? `Swinging… ${Math.max(0, b - t).toFixed(1)}` : `${SP[k].n} · global cooldown`, end: 'The cycle repeats' };
// What the shared HUD reads: class frame, resource bar colour, simulated damage per press (K), enemy plates.
const CLS={cls:'Hunter',col:'#ABD473'},RESCLS='en',PRESSDMG={HM:0,PET:0.6,SS:2.0,HAWK:0,AIM:1.3,ARC:1.0,MUL:0.9,IMM:0.9,EXP:1.0,VOL:2.0,RF:0,SK:1.1,MB:1.4,MEND:0,MP:0,AA:0.8,DEF:0,MOVE:0,RS:1.2,WC:0.3,IN:0,OUT:0},DMGSRC='Damage per press is from WoWSims Forever level 60 sims, in thousands. A few spells the sims never cast are scaled estimates.',NOPICK=true;
/* cast times in seconds, from the game files via thott.bot (build 1.60.1, 2026-12-03); 0 = instant */
const CAST={HM:0,SS:0,HAWK:0,AIM:2,ARC:0,MUL:0,IMM:0,EXP:0,VOL:0,RF:0,SK:0,MB:0,RS:0,WC:0,IN:0,OUT:0};
return { WEAPONS, CAST, CLS, RESCLS, PRESSDMG, DMGSRC, NOPICK, WP, WL, WIN, NOGCD, NORES, NOUSE, OKTXT, glowOf, errOf, renderRes, MAPSTEP: { mana: 5, hp: 5, pethp: 5 }, ICONS, tag, NS, SP, COST, MELEE, RULE, ruleTx, decide, NUDGE, nudge, VARS, BOOL, MX, MY, DEF_ST, CDMAX, EV_RATE, newFight, rateOf, sec, view, SC_B, SC_D, SC_W, DMG, simStep, genState, CAT, catOf, descState, AGL, BAR1, BAR2, GLY, DEB, CDK, cdTimes, blockOf, ERR, spellFx, tutorSteps, MAPN, manaPath, renderWin, EFF, TREES, ORDER, LWHY, PUR, REQ, OPT, SRC };
}
