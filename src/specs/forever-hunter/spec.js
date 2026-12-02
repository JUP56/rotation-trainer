import iconData from './icons.json';
import { gameIcon } from '../../core/gameIcons';
import { $, store, rnd, ch, pick, R, rr, RM } from '../../core/util.js';
/**
 * WoW Forever Beast Mastery Hunter (31/20/0: Summon Hawk, Bestial Wrath and a pet): what the
 * shared Forever engine needs to know about this spec (spells, priority rules, combat model,
 * HUD pieces and tab content).
 * Sourced: the priority lists (Icy Veins' rotation page, Warcraft Tavern, wowtbc.gg), the talent
 * trees and the popular level 60 build (Blizzard's character data, counted by thott.bot), and
 * every cooldown, cast time and mana number the game files give (Aimed Shot and Multi-Shot 6 s,
 * Arcane Shot and Summon Hawk 6 s, Bestial Wrath 2 min, Rapid Fire 5 min minus 2 min from Rapid
 * Killing, traps 30 s, Serpent Sting 15 s). NOT sourced, so model assumptions the page says so:
 * the size of the mana bar and regeneration, the potion, pet damage and health, hawk damage, the
 * damage numbers, and how often enemies make you move or hit you.
 * E is the engine API; HOOKS are this spec's page set-up steps (see src/engine/forever.js).
 */
export function defineHunter(V, E) {
const { tutorShow, tutSteps, spIcon, icon, aura, mapHTML, fightProg, tick, renderStats, syncNext, tutorPick, startAuto, stopPlay, sbList, itemHTML } = E;
const HOOKS = {};
const tag=k=>`<span class="tag" style="background:${SP[k].c};color:${SP[k].t}">${k}</span>`;
const NS='hn.';
const SP={
 HM:{n:'Hunter\'s Mark',k:'1',c:'#b91c1c',t:'#fff'}, PET:{n:'Pet: attack',k:'2',c:'#92400e',t:'#fff'},
 SS:{n:'Serpent Sting',k:'3',c:'#4d7c0f',t:'#fff'}, HAWK:{n:'Summon Hawk',k:'4',c:'#b45309',t:'#fff'},
 AIM:{n:'Aimed Shot',k:'5',c:'#1d4ed8',t:'#fff'}, ARC:{n:'Arcane Shot',k:'6',c:'#7c3aed',t:'#fff'},
 MUL:{n:'Multi-Shot',k:'7',c:'#0e7490',t:'#fff'}, IMM:{n:'Immolation Trap',k:'8',c:'#ea580c',t:'#fff'},
 EXP:{n:'Explosive Trap',k:'9',c:'#9a3412',t:'#fff'}, VOL:{n:'Volley',k:'0',c:'#6d28d9',t:'#fff'},
 RF:{n:'Rapid Fire',k:'Q',c:'#ca8a04',t:'#1b1428'}, BW:{n:'Bestial Wrath',k:'W',c:'#be123c',t:'#fff'},
 MEND:{n:'Mend Pet',k:'E',c:'#16a34a',t:'#fff'}, MP:{n:'Mana Potion',k:'R',c:'#2563eb',t:'#fff'},
 AA:{n:'Auto Shot (wait)',k:'T',c:'#64748b',t:'#fff'},
 DEF:{n:'Survive: Feign Death',k:'Y',c:'#94a3b8',t:'#1b1428'}, MOVE:{n:'Just move',k:'U',c:'#475569',t:'#fff'}
};
// Model costs in % of the mana bar: the game files' mana (Aimed Shot 310, Serpent Sting 250, Immolation Trap 245,
// Explosive Trap 520, Volley 490, Mend Pet 480, Rapid Fire 100, Feign Death 80, Hunter's Mark 60) or % of base mana
// (Arcane Shot and Summon Hawk 11, Multi-Shot 13.9, Bestial Wrath 12), divided by an ASSUMED 3,000-point bar
// (base mana is about 1,700 at level 60; gear Intellect adds the rest). The bar size is my guess, so only the order
// of magnitude is meant.
const COST={HM:2,PET:0,SS:8,HAWK:6,AIM:10,ARC:6,MUL:8,IMM:8,EXP:17,VOL:16,RF:3,BW:7,MEND:16,MP:0,AA:0,DEF:3,MOVE:0};
const MELEE=[];
const MOVEBLOCK=['AIM','VOL','MEND'];
const RULE={
 def:'Health under 35% while you\'re being hit and Feign Death is ready: Feign Death. It drops you out of combat and does not affect your pet, which keeps attacking (Icy Veins). It has no global cooldown and a 30 s cooldown.',
 moveMul:'You have to move through a pack and Multi-Shot is ready: it\'s an instant, so keep firing it on the run (Icy Veins\' mass-AoE list ends with "Multi-Shot while moving"). Auto Shot needs you standing still for 0.5 s before it fires (Blizzard).',
 moveSS:'You have to move and Serpent Sting has fallen off: it\'s an instant, so put it back on while you walk (Warcraft Tavern lists Serpent Sting, Summon Hawk and Arcane Shot as your instants on the move).',
 moveSh:'You have to move and Summon Hawk or Arcane Shot is ready: both are instants (and they share one cooldown). Use whichever the hawk rule says, then stop as soon as you can: standing still for Auto Shots is the goal (Icy Veins).',
 move:'You have to move and no instant is ready or affordable: Aimed Shot has a 2 s cast and Auto Shot needs you still for 0.5 s before it fires, so just finish the move and get back to standing still.',
 mend:'Your pet is under half health and you can stand still: Mend Pet (a 5 s channel that heals it). Your pet is half of your damage and your tank; a dead pet also ends Bestial Wrath, Unleashed Fury and Frenzy.',
 mp:'Mana under 20% and a Mana Potion is ready: drink it now (off the global cooldown). The guides name no hunter mana potion; wowtbc.gg lists Dark and Demonic Runes, which do the same job.',
 hm:'Hunter\'s Mark isn\'t on the target: put it up first. It\'s step one of every list on Icy Veins\' rotation page, lasts 2 minutes, and a higher rank can no longer stack on top of a lower one (Blizzard, Nov 3).',
 pet:'Your pet isn\'t attacking: command it onto the target before you do anything else. Keep its abilities on auto-cast (Icy Veins, step two).',
 immOpen:'The pull hasn\'t started and the target will live a while: pre-place an Immolation Trap where the enemy will walk (Warcraft Tavern). Traps work in combat in Forever, with a 30 s cooldown. Blizzard says Frost and Fire traps have separate cooldowns; Icy Veins says all traps share one, and only one Fire trap can be active anyway.',
 exOpen:'Two or more enemies and the pull hasn\'t started: pre-place an Explosive Trap under the group (Warcraft Tavern\'s AoE list). Its 30 s cooldown is shared with Immolation Trap in this model.',
 aimOpen:'Mark, pet and trap are set: pre-cast Aimed Shot so it lands as the pull starts (Warcraft Tavern). It shares its 6 s cooldown with Multi-Shot, and Auto Shot keeps firing while it casts.',
 hmRe:'Hunter\'s Mark isn\'t on this target and the fight has a while to go: put it up (Icy Veins puts it first in every list).',
 petRe:'Your pet has stopped attacking: send it back onto the target before pressing anything else.',
 bw:'Bestial Wrath is ready and your pet is on the target: use it. The pet deals 50% more damage for 18 s and can\'t be stopped; it\'s your main DPS cooldown on a 2 minute timer (Icy Veins) and Warcraft Tavern says to use it on cooldown. Off the global cooldown.',
 rf:'Rapid Fire is ready and the target will live 15 s or more: use it so all 15 s of +40% ranged and melee attack speed land. Rapid Killing (2/2) cuts its cooldown by 2 minutes, to about 3.',
 mul:'Two or more enemies and Multi-Shot is ready: it hits 3 targets, and it shares its 6 s cooldown with Aimed Shot, so on a pack it replaces Aimed Shot (Icy Veins\' multi-target list).',
 exp:'Two or more enemies and a trap is ready: Explosive Trap under the group (Icy Veins and Warcraft Tavern both list it on cooldown). It\'s a Fire trap with a 30 s cooldown.',
 hawk:'Summon Hawk: you have fewer than 2 hawks, or the older one has under 6 s left. Keep two hawks up (Icy Veins, Warcraft Tavern, wowtbc.gg). It shares its 6 s cooldown with Arcane Shot, so you can\'t cast both in one window.',
 arc:'Two hawks with 6 s or more left on both: Arcane Shot instead (Warcraft Tavern says 6 or more, Icy Veins "more than 6"; with a 6 s cooldown it only matters at exactly 6 s). It shares the cooldown with Summon Hawk, so it only gets a turn when the hawks don\'t need you.',
 vol:'Three or more enemies and nothing else ready: Volley, a 6 s channel on the group. Icy Veins puts it last in the multi-target list and wants Multi-Shot instead while you\'re moving.',
 ss:'Serpent Sting has fallen off: put it back (Icy Veins and Warcraft Tavern both say maintain it). Improved Stings adds 20% damage, and if the target dies while stung you get Rapid Killing (+20% to your next Shot).',
 aim:'Aimed Shot is ready: cast it on cooldown. It\'s a 2 s cast, and Auto Shot keeps firing while it casts (Blizzard\'s developer note), so it costs you nothing. It shares its cooldown with Multi-Shot.',
 imm:'Nothing else is ready and a trap is: drop an Immolation Trap (last on Icy Veins\' single-target list). Only one Fire trap can be active at a time.',
 aa:'Nothing is ready or worth the mana: let Auto Shot work. Standing still and keeping Auto Shots going is the goal (Icy Veins); your pet and hawks do the rest.'
};
const ruleTx=r=>{if(!r.startsWith('low:'))return RULE[r];const k=r.slice(4);
 return `The right press is ${SP[k].n}, but you don't have the mana for it (about ${COST[k]}% of your bar in this model). Auto Shot costs nothing and keeps working while your pet and hawks do their damage; Bestial Discipline keeps half your Spirit regeneration running while you cast, so mana comes back as you wait.`};
const hawkUp=s=>s.hawks>=2&&s.hawkT>=6;
function decide(o){
 const s={...o};
 if(!(s.hawks>0))s.hawkT=0;
 const need=(a,r)=>s.mana>=COST[a]?[a,r]:['AA','low:'+a];
 if(s.hp<35&&s.hit&&s.fd&&s.mana>=COST.DEF) return['DEF','def'];
 if(s.moving){
  if(s.targets>=2&&s.am) return need('MUL','moveMul');
  if(s.ss<=0&&s.ttd>=8&&s.mana>=COST.SS) return['SS','moveSS'];
  if(s.sh){const a=hawkUp(s)?'ARC':'HAWK';if(s.mana>=COST[a])return[a,'moveSh']}
  return['MOVE','move'];
 }
 if(s.pethp<50&&s.mana>=COST.MEND) return['MEND','mend'];
 if(s.mp&&s.mana<20) return['MP','mp'];
 if(s.st){
  if(!s.hm) return need('HM','hm');
  if(!s.pet) return['PET','pet'];
  if(s.tr&&s.ttd>=10) return s.targets>=2?need('EXP','exOpen'):need('IMM','immOpen');
  return need('AIM','aimOpen');
 }
 if(!s.hm&&s.ttd>=15) return need('HM','hmRe');
 if(!s.pet) return['PET','petRe'];
 if(s.bw&&s.ttd>=10&&s.mana>=COST.BW) return['BW','bw'];
 if(s.rf&&s.ttd>=15&&s.mana>=COST.RF) return['RF','rf'];
 if(s.targets>=2){
  if(s.am) return need('MUL','mul');
  if(s.tr&&s.ttd>=8) return need('EXP','exp');
  if(s.sh) return hawkUp(s)?need('ARC','arc'):need('HAWK','hawk');
  if(s.targets>=3) return need('VOL','vol');
  return['AA','aa'];
 }
 if(s.ss<=0&&s.ttd>=8) return need('SS','ss');
 if(s.sh&&!hawkUp(s)) return need('HAWK','hawk');
 if(s.am) return need('AIM','aim');
 if(s.sh&&hawkUp(s)) return need('ARC','arc');
 if(s.tr&&s.ttd>=15) return need('IMM','imm');
 return['AA','aa'];
}
const NUDGE={
 def:'Your health is under 35% and you\'re being hit. Damage can wait.',
 moveMul:'You have to move through a pack. Which of your shots is an instant that hits three targets?',
 moveSS:'You have to move, and your damage-over-time has run out. Is it an instant?',
 moveSh:'You have to move, and the button that keeps your hawks up (or its twin) is ready.',
 move:'You have to move and none of your instants is ready. What does standing still buy you that moving doesn\'t?',
 mend:'Your pet is hurt and you\'re standing still. Which button looks after your pet?',
 mp:'Your mana is nearly gone and a consumable that restores it is ready.',
 hm:'The pull hasn\'t started. Check the target\'s debuff row: what\'s missing?',
 pet:'The pull hasn\'t started. Is your pet attacking?',
 immOpen:'Mark and pet are set and the target will live a while. What do you leave on the ground before the pull?',
 exOpen:'Mark and pet are set and there\'s a whole pack. What do you leave on the ground under them?',
 aimOpen:'Everything is set. What\'s the one cast you can finish just before the pull starts?',
 hmRe:'Check the target\'s debuff row: the mark is gone and the fight has a while to go.',
 petRe:'Your pet has stopped attacking. What comes before every damage button?',
 bw:'A 2 minute cooldown that makes your pet hit harder is ready, and it needs no global cooldown.',
 rf:'Your 5 minute (about 3 with Rapid Killing) attack-speed cooldown is ready and the target will live long enough to use all of it.',
 mul:'More than one enemy, and the shot that hits three targets is ready.',
 exp:'More than one enemy, a trap is ready and the target will live a while.',
 hawk:'Check the hawk pips under your mana bar: do you have both, and is the older one about to leave?',
 arc:'Both hawks have plenty of time left. Which instant shares a cooldown with the hawk button?',
 vol:'Three or more enemies and nothing is ready: what channel hits the whole group?',
 ss:'Check the target\'s debuff row: your damage-over-time has run out.',
 aim:'The hawks are fine, the sting is up, and your two-second cast is ready.',
 imm:'Nothing is ready except a trap, and the fight has a while to go.',
 aa:'Nothing is ready and nothing is worth the mana. What keeps firing on its own?'
};
const nudge=r=>r.startsWith('low:')?`The right ability costs mana (about ${COST[r.slice(4)]}% in this model) and you have less than that. Look at your mana bar.`:NUDGE[r];
function hintsFor(s){
 const[,rule]=decide(s);const danger=s.hp<35&&s.hit;const H=[];
 H.push(danger?'Start with the Situation row and your health bar. Is it safe to keep shooting at all?':s.moving?'Look at the Situation row. You have to move: which of your buttons work while moving?':'You\'re not in danger and standing still: this is a normal rotation decision.');
 if(!danger&&!s.moving)H.push(s.st?'The pull hasn\'t started (check the target\'s debuffs and your pet), so this is an opener decision.':`Hawks: ${s.hawks} of 2${s.hawks?`, the shortest has ${s.hawkT} s left`:''}. Serpent Sting: ${s.ss?s.ss+' s left':'off'}. Hunter's Mark is ${s.hm?'on':'off'}.`);
 if(!danger&&!s.moving&&!s.st)H.push(`Mana is ${s.mana}%. A button you can't afford is dimmed blue on the bar. Your pet is at ${s.pethp}% health.`);
 if(!danger&&!s.moving&&!s.st)H.push(`${s.targets} ${s.targets===1?'enemy':'enemies'}, target lives about ${s.ttd} s. Aimed Shot and Multi-Shot share one cooldown; Summon Hawk and Arcane Shot share another.`);
 H.push(nudge(rule));return H;
}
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
const BOOL={hm:'Hunter\'s Mark on target',pet:'Pet attacking',am:'Aimed Shot / Multi-Shot ready',sh:'Summon Hawk / Arcane Shot ready',tr:'Trap ready',rf:'Rapid Fire ready',bw:'Bestial Wrath ready',fd:'Feign Death ready',mp:'Mana Potion ready',st:'Before the pull',moving:'Have to move',hit:'Taking damage'};
/* ---------- map ---------- */
const MX='ss',MY='mana',MAPN='ability map';
/* ---------- state ---------- */
const DEF_ST={mana:70,ss:0,hawks:1,hawkT:12,pethp:100,ttd:90,hp:90,targets:1,st:false,hm:true,pet:true,am:true,sh:false,tr:false,rf:false,bw:false,fd:true,mp:true,moving:false,hit:false}; let ax=store.get(NS+'ax',{x:MX,y:MY});
/* ---------- combat simulator: each state follows from the last ---------- */
// Cooldown lengths are the game files' numbers (see the note at the top of this file), except the potion.
const CDMAX={AIM:6,MUL:6,ARC:6,HAWK:6,IMM:30,EXP:30,RF:180,BW:120,MP:120,DEF:30};
const EV_RATE={raid:{mv:.05,hit:.05},dungeon:{mv:.05,hit:.08},world:{mv:.06,hit:.09}};
function newFight(focus){
 if(!EV_RATE[focus])focus='raid';
 const f={focus,t:0,n:0,adv:0,over:0,log:'You\'re at full mana before the pull. The target isn\'t marked and your pet isn\'t attacking yet.'};
 const x={hp:Math.round(rr(65,100)),m:100,ss:0,hw:[],hm:false,pet:false,ph:Math.round(rr(60,100)),st:true,moving:false,hit:false,
  rfT:0,bwT:0,trap:'',trapT:0,volT:0,
  cd:{AM:0,SH:0,TR:R()<.6?0:rr(4,28),RF:R()<.6?0:rr(30,170),BW:R()<.5?0:rr(10,110),FD:R()<.15?rr(4,28):0,MP:R()<.25?rr(30,110):0}};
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
 am:x.cd.AM<=0,sh:x.cd.SH<=0,tr:x.cd.TR<=0,rf:x.cd.RF<=0,bw:x.cd.BW<=0,fd:x.cd.FD<=0,mp:x.cd.MP<=0,moving:x.moving,hit:x.hit,rfT:sec(x.rfT),bwT:sec(x.bwT),
 cdT:{AIM:Math.max(0,x.cd.AM),MUL:Math.max(0,x.cd.AM),ARC:Math.max(0,x.cd.SH),HAWK:Math.max(0,x.cd.SH),IMM:Math.max(0,x.cd.TR),EXP:Math.max(0,x.cd.TR),RF:Math.max(0,x.cd.RF),BW:Math.max(0,x.cd.BW),DEF:Math.max(0,x.cd.FD),MP:Math.max(0,x.cd.MP)},
 fid:f.id,mobs:x.mobs.map(m=>({...m,hp:Math.max(3,Math.round(m.hp))}))}}
const SC_B=.27,SC_D=1.1,SC_W=2.2;
const DMG=['SS','HAWK','AIM','ARC','MUL','VOL'];
const CDKEY={AIM:'AM',MUL:'AM',ARC:'SH',HAWK:'SH',IMM:'TR',EXP:'TR',RF:'RF',BW:'BW',DEF:'FD',MP:'MP'};
function simStep(f,a,rule){
 const x=f.x,ev=EV_RATE[f.focus]||EV_RATE.raid,notes=[],fo=f.focus;
 const T=x.mobs[0];
 // Aimed Shot is a 2 s cast, a wait is one Auto Shot (about 2 s); Rapid Fire, Bestial Wrath, the potion and the pet command are off the GCD
 const dt={RF:0,BW:0,MP:0,PET:0,AIM:2,MOVE:2,AA:2}[a]??1;
 x.m-=COST[a]||0;
 if(CDKEY[a])x.cd[CDKEY[a]]=CDMAX[a];
 const tn=Math.min(3,x.targets);
 const direct={AIM:1.7,ARC:1.0,HAWK:.6,SS:.2,MUL:.9+.45*(tn-1)}[a]||0;
 if(a==='HM')x.hm=true;
 if(a==='PET')x.pet=true;
 if(a==='SS')x.ss=15;
 if(a==='HAWK'){if(x.hw.length>=2){x.hw.splice(x.hw.indexOf(Math.min(...x.hw)),1);notes.push('the older hawk was replaced')}x.hw.push(18)}
 if(a==='IMM'){x.trap='IMM';x.trapT=15}
 if(a==='EXP'){x.trap='EXP';x.trapT=20}
 if(a==='VOL')x.volT=6;
 if(a==='RF')x.rfT=15;
 if(a==='BW')x.bwT=18;
 if(a==='MEND'){x.ph=Math.min(100,x.ph+45)}
 if(a==='MP')x.m+=30;
 if(a==='DEF'){x.hit=false;x.hp=Math.min(100,x.hp+20);notes.push('you\'re out of combat; your pet keeps fighting')}
 if(a==='MOVE')x.moving=false;
 if(DMG.includes(a)&&x.st)x.st=false;
 x.m=Math.max(0,Math.min(100,x.m));
 // time passes: Auto Shots, pet, hawks and damage over time
 let dot=0,auto=0,petD=0,hawkD=0;
 const up=t=>Math.max(0,Math.min(dt,t));
 if(dt>0&&T&&!x.st){
  const tt=1+.5*(Math.min(4,x.targets)-1);
  auto=x.moving?0:.9*dt*(x.rfT>0?1.4:1);
  petD=x.pet&&x.ph>0?.7*dt*(x.bwT>0?1.5:1):0;
  hawkD=x.hw.reduce((s,t)=>s+.3*up(t),0);
  dot=.12*up(x.ss)+(x.trap==='IMM'?.2*up(x.trapT):x.trap==='EXP'?.13*up(x.trapT)*tt:0)+.28*up(x.volT)*tt;
  x.trapT=Math.max(0,x.trapT-dt);x.volT=Math.max(0,x.volT-dt);
 }
 if(dt>0){
  const before=x.m;x.m+=1.2*dt;if(x.m>100){if(before>=96)notes.push('mana full: some regeneration was wasted');x.m=100}
  const n0=x.hw.length;x.hw=x.hw.map(t=>t-dt).filter(t=>t>0);if(x.hw.length<n0&&!notes.length)notes.push('a hawk flew off');
  if(x.ss>0&&x.ss-dt<=0&&!x.st)notes.push('Serpent Sting ran out');
  x.ss=Math.max(0,x.ss-dt);x.rfT=Math.max(0,x.rfT-dt);x.bwT=Math.max(0,x.bwT-dt);
  for(const k in x.cd)x.cd[k]-=dt}
 const mine=direct+auto+dot+petD+hawkD;
 const sc=m=>m.boss?SC_B:fo==='world'?SC_W:SC_D;
 if(T)T.hp-=mine*sc(T)/(T.k||1);
 if(dt>0){
  if(fo==='raid')x.mobs.forEach(m=>m.hp-=m.boss?rr(.45,.75)*dt:rr(5,8)*dt);
  if(fo==='dungeon')x.mobs.forEach(m=>m.hp-=rr(3,4.5)*dt/(m.k||1));
 }
 // the fight moves on
 if(dt>0&&!x.st){
  if(x.moving&&a!=='MOVE'){if(R()<.5)x.moving=false}else if(!x.moving&&R()<ev.mv*dt){x.moving=true;notes.push('you have to move')}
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
function advance(){if(E.FIGHT&&E.cur&&!E.FIGHT.adv&&!E.FIGHT.over){const[a,r]=decide(E.cur);simStep(E.FIGHT,a,r);E.FIGHT.adv=1;if(E.MODE==='practice')store.set(NS+'fight',E.FIGHT)}}
function simNext(){
 const fo=$('focus').value;let won='';
 if(E.FIGHT&&E.FIGHT.over&&E.MODE==='tutor'){won=`${E.FTN[E.FIGHT.focus]} cleared in ${Math.round(E.FIGHT.t)} s. `;E.FIGHT=null}
 if(!E.FIGHT||E.FIGHT.focus!==fo){E.FIGHT=newFight(fo);if(won)E.FIGHT.log=won+'A new fight begins.'}
 else if(!E.FIGHT.adv){const[a,r]=decide(E.cur);simStep(E.FIGHT,a,r)}
 E.FIGHT.adv=0;if(E.MODE==='practice')store.set(NS+'fight',E.FIGHT);
 $('clog').textContent=`${E.FIGHT.n?Math.round(E.FIGHT.t)+' s into the fight · ':''}${E.FIGHT.log}`;
 return view(E.FIGHT);
}
function genState(){
 const s={...DEF_ST};
 s.mana=pick([0,10,15,20,30,40,50,60,70,80,90,100]);
 s.hm=ch(.75);s.pet=ch(.9);s.ss=ch(.4)?0:pick([3,6,9,12,15]);
 s.hawks=pick([0,1,2,2,2]);s.hawkT=s.hawks?pick([3,6,6,9,12,15,18]):0;
 s.pethp=ch(.15)?pick([20,40]):pick([60,80,100,100]);
 s.ttd=pick([4,6,8,10,15,30,45,60,90,90]);s.hp=ch(.15)?pick([15,25,30,45]):pick([50,70,85,100]);
 s.targets=ch(.6)?1:rnd(2,5);s.st=ch(.08);
 s.am=ch(.5);s.sh=ch(.5);s.tr=ch(.4);s.rf=ch(.2);s.bw=ch(.3);s.fd=ch(.6);s.mp=ch(.3);
 s.moving=ch(.07);s.hit=ch(.25);
 return s;
}
/* ---------- practice ---------- */
const CAT={
 safe:{n:'Survival, pet care and moving',r:['def','mend','move','moveMul','moveSS','moveSh'],f:'world',tip:'Check the Situation row first. Under 35% while being hit with Feign Death ready: Feign Death. Pet under half health and you\'re standing still: Mend Pet. Have to move: only instants work (Multi-Shot on a pack, Serpent Sting, Summon Hawk or Arcane Shot), otherwise just move.'},
 open:{n:'Openers',r:['hm','pet','immOpen','exOpen','aimOpen','hmRe','petRe'],f:'raid',tip:'Before the pull: Hunter\'s Mark, then send the pet, then a trap on the ground (Explosive on a pack), then pre-cast Aimed Shot.'},
 hawks:{n:'Serpent Sting and hawks',r:['ss','hawk','arc'],f:'raid',tip:'Keep Serpent Sting up. Keep two hawks up: Summon Hawk when you have fewer than 2 or the older one has under 6 s left, Arcane Shot when both have 6 s or more. They share one cooldown.'},
 shots:{n:'Aimed Shot, Multi-Shot and traps',r:['aim','mul','imm','exp','vol'],f:'dungeon',tip:'Aimed Shot on cooldown on one target; on a pack Multi-Shot replaces it (they share a cooldown), then Explosive Trap, and Volley when nothing else is ready.'},
 cds:{n:'Cooldowns',r:['bw','rf'],f:'raid',tip:'Bestial Wrath (2 min) as soon as the pet is on a target that lives 10 s+; Rapid Fire on a target that lives 15 s+. Both are off the global cooldown.'},
 mana:{n:'Mana',r:['mp','aa'],f:'raid',tip:'Under 20% mana: potion if it\'s ready. If the right button costs more than you have, let Auto Shot work instead of pressing something weaker.'}
};
const catOf=r=>r.startsWith('low:')?'mana':Object.keys(CAT).find(k=>CAT[k].r.includes(r));
function descState(s){const a=[];
 a.push(`${s.targets} ${s.targets===1?'enemy':'enemies'} (target lives ~${s.ttd} s)`);a.push(`mana ${s.mana}%`);
 if(s.st)a.push('before the pull');
 a.push(s.hm?'Mark on':'no Mark',s.pet?'pet attacking':'pet idle',`pet ${s.pethp}%`,`Sting ${s.ss?s.ss+' s':'off'}`,`hawks ${s.hawks}${s.hawks?` (shortest ${s.hawkT} s)`:''}`);
 if(s.hp<50)a.push(`health ${s.hp}%`);if(s.moving)a.push('have to move');if(s.hit)a.push('taking damage');
 const r=[['am','Aimed Shot/Multi-Shot'],['sh','Summon Hawk/Arcane Shot'],['tr','a trap'],['bw','Bestial Wrath'],['rf','Rapid Fire'],['fd','Feign Death'],['mp','Mana Potion']].filter(([k])=>s[k]).map(x=>x[1]);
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
 BW:'<path d="M7 5c6 9 6 19 2 31M16 3c6 10 6 21 2 34M25 5c6 9 6 19 2 31" stroke="#fff" stroke-width="3.6" stroke-linecap="round" fill="none"/>',
 MEND:'<path d="M20 35C5 25 4 14 11 10c4-3 8 0 9 3 1-3 5-6 9-3 7 4 6 15-9 25z" fill="#fff"/><path d="M20 15v11M14.5 20.5h11" stroke="#16a34a" stroke-width="3" stroke-linecap="round"/>',
 MP:'<path d="M16 5h8v8l7 14a5 5 0 0 1-4.5 7h-13A5 5 0 0 1 9 27l7-14z" fill="#fff"/><path d="M12 25h16l3 4a3 3 0 0 1-2.7 4H11.7A3 3 0 0 1 9 29z" fill="#60a5fa"/><path d="M14 5h12" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
 AA:bow(),
 DEF:'<path d="M9 35V17a11 11 0 0 1 22 0v18l-4.5-3-4 3-2.5-3-2.5 3-4-3z" fill="#fff"/><circle cx="16" cy="17" r="2.4" fill="#475569"/><circle cx="24" cy="17" r="2.4" fill="#475569"/>',
 MOVE:'<g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M14 20h20M26 12l8 8-8 8"/><path d="M5 14h7M3 20h6M5 26h7" opacity=".6"/></g>'
};
const slot=([k,s])=>`<button class="act slot" id="slot-${k}" data-a="${k}" title="${s.n} (${s.k})" aria-label="${s.n}, key ${s.k}"><span class="aic">${spIcon(k)}<span class="cdo"></span><span class="cdt"></span><span class="pg"></span><span class="bl"></span><kbd>${s.k}</kbd></span><span class="anm">${s.n}</span></button>`;
const BAR1=['HM','PET','SS','HAWK','AIM','ARC','MUL','IMM','EXP','VOL','RF','BW'],BAR2=['MEND','MP','AA','DEF','MOVE'];
const GLY={asp:AGL.HAWK,rf:AGL.RF,bw:AGL.BW,hm:AGL.HM,ss:AGL.SS};
const DEB=[['hm','#fca5a5','#7f1d1d','Hunter\'s Mark'],['ss','#bef264','#365314','Serpent Sting']];
const debHTML=s=>`<span class="debs" id="tgtDeb">${DEB.map(([g,c1,c2,n])=>{const k=g,v=g==='hm'?(s.hm?1:0):(s[k]||0),same=E.lastHud&&E.lastHud.fid===s.fid,pv=same?(g==='hm'?(E.lastHud.hm?1:0):(E.lastHud[k]||0)):1,fresh=same&&!(pv>0)&&v>0;return`<span class="db${v?'':' off'}${fresh?' fresh':''}" title="${n}${v?(g==='hm'?'':': '+v+' s left'):' (not on the target)'}"><span class="ic">${icon(g,c1,c2)}${gameIcon(ICONS,n)}</span><b>${v&&g!=='hm'?v:''}</b></span>`}).join('')}</span>`;
const CDK={AIM:'am',MUL:'am',ARC:'sh',HAWK:'sh',IMM:'tr',EXP:'tr',RF:'rf',BW:'bw',DEF:'fd',MP:'mp'};
const FLAGCD=Object.keys(CDK);
function cdTimes(){const am=1+R()*5,sh=1+R()*5,tr=2+R()*28;return{AIM:am,MUL:am,ARC:sh,HAWK:sh,IMM:tr,EXP:tr,RF:20+R()*160,BW:10+R()*110,DEF:2+R()*28,MP:20+R()*100}}
function blockOf(k,s){
 if(FLAGCD.includes(k)&&!s[CDK[k]])return'cd';
 if(s.moving&&MOVEBLOCK.includes(k))return'range';
 if(s.mana<(COST[k]||0))return'mana';
 return'';}
function paintBars(s){
 document.querySelectorAll('.slot').forEach(b=>{const k=b.dataset.a,ck=CDK[k],on=!!ck&&!s[ck];b.classList.toggle('oncd',on);
  const t=on?s.cdT[k]:0,max=CDMAX[k]||1;
  b.querySelector('.cdo').style.background=on?`conic-gradient(transparent 0 ${(1-t/max)*360}deg,rgba(0,0,0,.68) ${(1-t/max)*360}deg 360deg)`:'';
  b.querySelector('.cdt').textContent=on?E.fmtCd(t):'';
  const why=blockOf(k,s);b.classList.toggle('nores',why==='mana');b.classList.toggle('nouse',why==='range');
  b.classList.toggle('proc',E.GLOW&&((k==='BW'&&s.bw&&s.pet)||(k==='RF'&&s.rf)));
  b.classList.remove('press','bling','cdready');
  if(ck&&!on&&E.lastHud&&s.fid&&E.lastHud.fid===s.fid&&!E.lastHud[ck]&&!RM.matches){void b.offsetWidth;b.classList.add('cdready')}});
}
function gcdSweep(){
 cancelAnimationFrame(E.gcdRaf);if(RM.matches)return;const st=performance.now(),D=1000;
 const els=[...document.querySelectorAll('.slot:not(.oncd)')].filter(b=>!['MP','AA','MOVE','PET','RF','BW','DEF'].includes(b.dataset.a));
 const f=now=>{const p=Math.min(1,(now-st)/D);els.forEach(b=>{b.querySelector('.cdo').style.background=p<1?`conic-gradient(transparent 0 ${p*360}deg,rgba(0,0,0,.6) ${p*360}deg 360deg)`:''});
  if(p<1)E.gcdRaf=requestAnimationFrame(f);else els.forEach(b=>{b.classList.remove('bling');void b.offsetWidth;b.classList.add('bling')})};
 E.gcdRaf=requestAnimationFrame(f);
}
function floatText(txt,cls){$('fct').querySelectorAll('.'+cls).forEach(e=>e.remove());const hb=$('hudTop').getBoundingClientRect(),ab=$('auras').getBoundingClientRect();const el=document.createElement('div');el.className=cls;el.textContent=txt;if(cls==='ft')el.style.top=(ab.top-hb.top-30)+'px';$('fct').appendChild(el);setTimeout(()=>el.remove(),2100)}
const ERR={cd:'Ability is not ready yet',range:'Can\'t do that while moving',mana:'Not enough mana'};
const errOf=(why,a)=>ERR[why];
function fxAnswer(a,right,ok){
 const b=a&&document.querySelector(`.slot[data-a="${a}"]`);
 if(b){b.classList.remove('press');void b.offsetWidth;b.classList.add('press')}
 const why=a?blockOf(a,E.cur):'';
 if(a&&!why&&!['MP','AA','MOVE','PET','RF','BW','DEF'].includes(a))gcdSweep();
 if(!a)floatText('Too slow','err');
 else if(why)floatText(errOf(why,a),'err');
 else if(ok)floatText(a==='AA'?'Firing…':SP[right].n,'ft');
 else floatText('Not the best choice','err');
 if(a&&!why)spellFx(a);
}
function spellFx(a){
 if(RM.matches)return;const plates=[...document.querySelectorAll('#pips .np:not(.dying)')];if(!plates.length)return;
 const layer=$('fct'),box=$('hudTop').getBoundingClientRect(),o=$('auras').getBoundingClientRect(),ox=o.left+o.width/2-box.left,oy=o.top-box.top;
 const ctr=np=>{const r=np.querySelector('.sprw').getBoundingClientRect();return[r.left+r.width/2-box.left,r.top+r.height/2-box.top]};
 const burst=(np,cls,delay=0,shake=true)=>setTimeout(()=>{const w=np.querySelector('.sprw');if(!w)return;const e=document.createElement('span');e.className='fxb '+cls;w.appendChild(e);setTimeout(()=>e.remove(),1200);
  if(shake){np.classList.remove('hit');void np.offsetWidth;np.classList.add('hit')}},delay);
 const bolt=(cls,np,dur,delay,then)=>setTimeout(()=>{const[x,y]=ctr(np),p=document.createElement('div');p.className='proj '+cls;layer.appendChild(p);
  const an=p.animate([{transform:`translate(${ox}px,${oy}px) scale(.5)`,opacity:.6},{transform:`translate(${x}px,${y}px) scale(1)`,opacity:1}],{duration:dur,easing:'cubic-bezier(.45,0,.9,.6)'});
  an.onfinish=()=>{p.remove();then&&then()}},delay);
 const t=plates[0];
 ({AIM:()=>bolt('mark',t,380,0,()=>burst(t,'b-boom',0)),
   ARC:()=>bolt('mark',t,300,0,()=>burst(t,'b-mark',0,false)),
   SS:()=>bolt('mark',t,320,0,()=>burst(t,'b-shadow',0,false)),
   HAWK:()=>{burst(t,'b-slash b-ev1');burst(t,'b-slash b-ev2',110)},
   MUL:()=>plates.slice(0,3).forEach((p,i)=>bolt('mark',p,300,i*70,()=>burst(p,'b-mark',0))),
   EXP:()=>plates.forEach(p=>burst(p,'b-boom',0,false)),
   IMM:()=>burst(t,'b-boom',0,false),
   VOL:()=>plates.forEach((p,i)=>burst(p,'b-mark',i*90,false)),
   PET:()=>burst(t,'b-kick'),
   BW:()=>burst(t,'b-kick')}[a]||(()=>{}))();
}
function renderPlates(s){
 const mobs=s.mobs||Array.from({length:s.targets},(_,i)=>({id:'r'+i,n:s.targets===1?'Boss':'Enemy',hp:Math.round(40+Math.random()*60),boss:s.targets===1}));
 const prev=(E.lastHud&&E.lastHud.fid===s.fid&&E.lastHud.mobs)||[],prevIds=new Set(prev.map(m=>m.id)),nowIds=new Set(mobs.map(m=>m.id));
 const gone=prev.filter(m=>!nowIds.has(m.id));
 const plate=(m,i,cls)=>`<div class="np${m.boss?' boss':''}${m.n==='Add'?' add':''}${i===0&&!cls?' tgt':''}${cls||''}${i===0&&!cls&&s.cast?' casting':''}" style="--dy:${E.DY[i%8]}px"><span class="nm">${m.n}</span><span class="hb"><i style="width:${m.hp}%"></i></span>${i===0&&!cls?debHTML(s)+(s.cast?'<span class="castb"><i></i><b>Casting…</b></span>':''):''}<span class="sprw">${E.SPRITE}</span></div>`;
 $('pips').innerHTML=mobs.map((m,i)=>plate(m,i,prev.length&&!prevIds.has(m.id)?' enter':'')).join('')+gone.map((m,i)=>plate(m,mobs.length+i,' dying')).join('');
 const L=$('tgtL');L.textContent=`${s.targets} ${s.targets===1?'enemy':'enemies'}`;
 L.classList.remove('chg');if(E.lastHud&&E.lastHud.fid===s.fid&&E.lastHud.targets!==s.targets){void L.offsetWidth;L.classList.add('chg')}
 const tb=$('ttdB');tb.innerHTML=s.targets?`Target lives <b>~${s.ttd} s</b>`:'';tb.className='ttdb'+(s.ttd<6?' t1':s.ttd<12?' t2':'');
 setTimeout(()=>document.querySelectorAll('.np.dying').forEach(e=>e.remove()),800);
}
const SIT={move:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="14" cy="4" r="2"/><path d="M8 21l3-6 3 2v5M6 12l3-4 4 1 3 4 3 1M11 15l-1-4"/></svg>',
 hit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.5 6 6.5.5-5 4 1.8 6.5L12 15l-5.8 4 1.8-6.5-5-4 6.5-.5z"/></svg>',
 pet:'<svg viewBox="0 0 24 24" fill="currentColor"><ellipse cx="12" cy="16" rx="5" ry="4"/><ellipse cx="5.5" cy="11" rx="2" ry="2.6"/><ellipse cx="9.5" cy="6.5" rx="2" ry="2.7"/><ellipse cx="14.5" cy="6.5" rx="2" ry="2.7"/><ellipse cx="18.5" cy="11" rx="2" ry="2.6"/></svg>'};
function renderHUD(s){
 if(!s.cdT)s.cdT=cdTimes();
 const same=E.lastHud&&s.fid&&E.lastHud.fid===s.fid;
 $('hpI').style.width=s.hp+'%';$('hpT').textContent=`${s.hp}%`;$('mpI').style.width=s.mana+'%';$('mpT').textContent=`${s.mana}%`;$('hpBar').title=`Health ${s.hp}%`;$('mpBar').title=`Mana ${s.mana}%`;
 const was=same?E.lastHud.hawks:s.hawks;
 $('cpRow').innerHTML=Array.from({length:2},(_,i)=>`<i class="${i<s.hawks?'on':''}${i<s.hawks&&i>=was?' gain':''}${i>=s.hawks&&i<was?' spent':''}" style="animation-delay:${Math.max(0,i-was)*70}ms"></i>`).join('');
 $('cpRow').title=`${s.hawks} hawk${s.hawks===1?'':'s'} active${s.hawks?`, the shortest has ${s.hawkT} s left`:''}`;$('cpRow').classList.toggle('full',s.hawks===2);
 renderPlates(s);
 $('auras').innerHTML=aura(true,'asp','#fbbf24','#78350f','Aspect of the Hawk','')+
  aura(s.rfT>0,'rf','#fde047','#854d0e','Rapid Fire',s.rfT||'')+
  aura(s.bwT>0,'bw','#fda4af','#881337','Bestial Wrath',s.bwT||'');
 const sit=(on,ic,c,yes,no)=>`<div class="sit${on?' on':''}" style="--sc:${c}">${SIT[ic]}<span>${on?yes:no}</span></div>`;
 $('chips').innerHTML=sit(s.moving,'move','#2563eb','HAVE TO MOVE','Standing still')+sit(s.hit,'hit','#dc2626','TAKING DAMAGE','Not being hit')+sit(s.pethp<50,'pet','#16a34a','PET HURT','Pet healthy');
 document.querySelectorAll('#auras .buff:not(.off)').forEach((e,i)=>{e.classList.add('pop');e.querySelector('.ic').style.animationDelay=(i*60)+'ms'});
 cancelAnimationFrame(E.gcdRaf);paintBars(s);
 E.lastHud={...s};
}
function renderHistory(){
 const L=E.sess.log,el=$('hist');if(!el)return;
 if(L.length<E.histN||!L.length){el.innerHTML='';E.histN=0}
 for(let i=E.histN;i<L.length;i++){const x=L[i],li=document.createElement('li');li.className=(x.ok?(x.hints?'hint':'ok'):'no')+(i===L.length-1&&E.histN?' new':'');li.dataset.i=i;
  li.innerHTML=`<span class="hm">${x.ok?'✓':'✗'}</span><span class="ht"><span class="hn">State ${i+1}</span> · ${x.ok?'':'<b style="color:var(--bad)">'+(x.pick?'Not quite':'Too slow')+'</b> · '}<span class="tag" style="background:${SP[x.right].c};color:${SP[x.right].t}">${x.right}</span> <b>${SP[x.right].n}</b>${!x.ok&&x.pick?` <span class="hn">(you picked ${SP[x.pick].n})</span>`:''}${x.hints?` <span class="hn">· ${x.hints} hint${x.hints>1?'s':''}</span>`:''}<span class="hr">${ruleTx(x.rule)}</span></span>`;
  el.appendChild(li)}
 if(L.length>E.histN)el.scrollTop=el.scrollHeight;E.histN=L.length;
}
function showMini(i){const x=E.sess.log[i];if(!x)return;$('mini').innerHTML=mapHTML(x.s,MX,MY,true);$('mini').hidden=false;$('miniCap').hidden=true;$('miniTitle').textContent=`State ${i+1} on the map`;
 document.querySelectorAll('#hist li').forEach(l=>l.classList.toggle('sel',+l.dataset.i===i))}
function tutorSteps(o){
 const s={...o},L=[];
 if(!(s.hawks>0))s.hawkT=0;
 const up=hawkUp(s);
 const add=(area,q,a,mk,act,sh)=>L.push({area,q,a,mk,act,sh});
 const chk=(ok,act,area,need,miss,lab)=>{add(area,lab||`${SP[act].n}?`,ok?`Yes: ${need}.`:`Not this one: ${miss.filter(Boolean).join(', ')}.`,ok?'y':'n',ok?act:null);return ok};
 const afford=a=>{if(s.mana>=COST[a]){add(['mpBar'],'Can you afford it?',`Yes: about ${COST[a]}% of your bar in this model, and you have ${s.mana}%.`,'y',a);return L}
  add(['mpBar'],'Can you afford it?',`No: ${SP[a].n} costs about ${COST[a]}% of your bar in this model and you have ${s.mana}%. Let Auto Shot work instead of pressing something weaker.`,'n','AA');return L};
 const danger=s.hp<35&&s.hit,feign=danger&&s.fd&&s.mana>=COST.DEF;
 add(['hpBar','chips'],'Are you in danger?',`Health ${s.hp}%, ${s.hit?'taking damage':'not being hit'}. `+(feign?'Under 35% while being hit: Feign Death first. It drops you out of combat and your pet keeps fighting.':danger?'Under 35% and being hit, but Feign Death isn\'t ready, so keep going.':'Not under 35% while being hit, so keep going.'),danger?'y':'n',feign?'DEF':null);if(feign)return L;
 add(['chips'],'Do you have to move?',s.moving?'Yes: Auto Shot needs you standing still for 0.5 s and Aimed Shot has a 2 s cast, so only your instants work.':'No: you\'re standing still.',s.moving?'n':'y',null,'standing still');
 if(s.moving){
  if(chk(s.targets>=2&&s.am,'MUL',['slot-MUL','pips'],`${s.targets} enemies and Multi-Shot is an instant`,[s.targets<2&&'only one enemy',!s.am&&'Multi-Shot is on cooldown'],'Multi-Shot on the move?'))return afford('MUL');
  if(chk(s.ss<=0&&s.ttd>=8&&s.mana>=COST.SS,'SS',['tgtDeb'],'Serpent Sting has run out and it\'s an instant',[s.ss>0&&`Serpent Sting has ${s.ss} s left`,s.ttd<8&&'the target dies too soon',s.mana<COST.SS&&'not enough mana'],'Serpent Sting on the move?'))return L;
  const a=up?'ARC':'HAWK';
  if(chk(s.sh&&s.mana>=COST[a],a,['slot-HAWK','cpRow'],up?'both hawks have 6 s or more, so Arcane Shot':'you need a hawk, and Summon Hawk is an instant',[!s.sh&&'Summon Hawk and Arcane Shot share a cooldown that isn\'t ready',s.sh&&s.mana<COST[a]&&'not enough mana'],'An instant hawk button?'))return L;
  chk(true,'MOVE',['chips'],'nothing instant is ready or affordable, so just finish the move',[],'Anything else?');return L;
 }
 if(chk(s.pethp<50&&s.mana>=COST.MEND,'MEND',['chips','mpBar'],'your pet is under half health and you\'re standing still',[s.pethp>=50&&`your pet is at ${s.pethp}%`,s.pethp<50&&s.mana<COST.MEND&&`only ${s.mana}% mana`],'Mend Pet?'))return L;
 if(chk(s.mp&&s.mana<20,'MP',['slot-MP','mpBar'],'mana is under 20% and a potion is ready',[!s.mp&&'no potion is ready',s.mp&&s.mana>=20&&`you still have ${s.mana}% mana`],'Mana Potion?'))return L;
 add(['auras'],'Has the pull started?',s.st?'No: this is the opener.':'Yes: you\'re in the fight.','i',null,s.st?null:'already in the fight');
 if(s.st){
  if(chk(!s.hm,'HM',['tgtDeb'],'the target isn\'t marked',['Hunter\'s Mark is already on it'],'Hunter\'s Mark?'))return afford('HM');
  if(chk(!s.pet,'PET',['chips'],'your pet isn\'t attacking yet',['your pet is already attacking'],'Pet attacking?'))return L;
  if(chk(s.tr&&s.ttd>=10,s.targets>=2?'EXP':'IMM',['slot-IMM','slot-EXP'],`a trap is ready and the target lives ~${s.ttd} s: ${s.targets>=2?'Explosive Trap under the pack':'Immolation Trap where the enemy will walk'}`,[!s.tr&&'the trap is on cooldown',s.tr&&s.ttd<10&&'the target dies too soon to bother'],'Pre-place a trap?'))return afford(s.targets>=2?'EXP':'IMM');
  add(['slot-AIM'],'Pre-cast Aimed Shot?','Yes: everything else is set, and it lands as the pull starts.','y','AIM');return afford('AIM');
 }
 if(chk(!s.hm&&s.ttd>=15,'HM',['tgtDeb'],'the mark has gone and the target will live a while',[s.hm&&'Hunter\'s Mark is on',!s.hm&&s.ttd<15&&'the target dies too soon'],'Hunter\'s Mark?'))return afford('HM');
 if(chk(!s.pet,'PET',['chips'],'your pet has stopped attacking',['your pet is attacking'],'Pet attacking?'))return L;
 if(chk(s.bw&&s.ttd>=10&&s.mana>=COST.BW,'BW',['slot-BW'],'it\'s ready, the pet is on the target and it will live 10 s+',[!s.bw&&'Bestial Wrath is on cooldown',s.bw&&s.ttd<10&&'the target dies too soon',s.bw&&s.mana<COST.BW&&'not enough mana'],'Bestial Wrath?'))return L;
 if(chk(s.rf&&s.ttd>=15&&s.mana>=COST.RF,'RF',['slot-RF'],'it\'s ready and the target will live 15 s+',[!s.rf&&'Rapid Fire is on cooldown',s.rf&&s.ttd<15&&'the target dies too soon',s.rf&&s.mana<COST.RF&&'not enough mana'],'Rapid Fire?'))return L;
 add(['pips'],'Is it a pack?',s.targets>=2?`Yes: ${s.targets} enemies, so use the multi-target list.`:'No: one enemy, so use the single-target list.','i',null,s.targets>=2?`${s.targets} enemies`:'one enemy');
 if(s.targets>=2){
  if(chk(s.am,'MUL',['slot-MUL'],'it\'s ready and hits three targets',['Multi-Shot is on cooldown'],'Multi-Shot?'))return afford('MUL');
  if(chk(s.tr&&s.ttd>=8,'EXP',['slot-EXP'],'a trap is ready',[!s.tr&&'the trap is on cooldown',s.tr&&s.ttd<8&&'the target dies too soon'],'Explosive Trap?'))return afford('EXP');
  if(chk(s.sh,up?'ARC':'HAWK',['slot-HAWK','cpRow'],up?'both hawks have 6 s or more, so Arcane Shot':'you have fewer than 2 hawks, or the older one has under 6 s left',['Summon Hawk and Arcane Shot are on cooldown'],'Summon Hawk or Arcane Shot?'))return afford(up?'ARC':'HAWK');
  if(chk(s.targets>=3,'VOL',['slot-VOL'],'three or more enemies and nothing else is ready',['only two enemies'],'Volley?'))return afford('VOL');
  chk(true,'AA',['mpBar'],'nothing is ready, so let Auto Shot work',[],'Otherwise?');return L;
 }
 if(chk(s.ss<=0&&s.ttd>=8,'SS',['tgtDeb'],'Serpent Sting has run out and the target will live 8 s+',[s.ss>0&&`Serpent Sting has ${s.ss} s left`,s.ss<=0&&s.ttd<8&&'the target dies too soon'],'Serpent Sting?'))return afford('SS');
 if(chk(s.sh&&!up,'HAWK',['slot-HAWK','cpRow'],'it\'s ready and you have fewer than 2 hawks, or the older one has under 6 s left',[!s.sh&&'Summon Hawk is on cooldown',s.sh&&up&&'both hawks have 6 s or more'],'Summon Hawk?'))return afford('HAWK');
 if(chk(s.am,'AIM',['slot-AIM'],'it\'s ready',['Aimed Shot is on cooldown'],'Aimed Shot?'))return afford('AIM');
 if(chk(s.sh&&up,'ARC',['slot-ARC','cpRow'],'it\'s ready and both hawks have 6 s or more',[!s.sh&&'Arcane Shot is on cooldown',s.sh&&!up&&'the hawks need Summon Hawk instead'],'Arcane Shot?'))return afford('ARC');
 if(chk(s.tr&&s.ttd>=15,'IMM',['slot-IMM'],'nothing else is ready and the fight has a while to go',[!s.tr&&'the trap is on cooldown',s.tr&&s.ttd<15&&'the target dies too soon'],'Immolation Trap?'))return afford('IMM');
 chk(true,'AA',['mpBar'],'nothing else is ready, so let Auto Shot work',[],'Otherwise?');return L;
}
function showMiss(a,right,rule){
 clearTimeout(E.autoT);E.autoT=0;cancelAnimationFrame(E.gcdRaf);E.missOpen=true;
 const ic=k=>`<span class="aic">${spIcon(k)}</span>`;
 $('missPop').innerHTML=`<div class="tip"><h4 id="missT">${a?'Not the best choice':'Too slow'}</h4>${a?`<div class="row2 bad">${ic(a)}<span><small>You picked</small><b>${SP[a].n}</b></span></div>`:''}<div class="row2">${ic(right)}<span><small>Cast instead</small><b>${SP[right].n}</b></span></div><p>${ruleTx(rule)}</p><button class="btn" id="missOk">OK</button> <span style="font-size:12px;color:#a9a6c4">or press Enter</span></div>`;
 $('missPop').hidden=false;$('hudTop').scrollIntoView({block:'nearest',behavior:RM.matches?'auto':'smooth'});setTimeout(()=>$('missOk')&&$('missOk').focus({preventScroll:true}),30);
}
function nextState(){
 document.querySelectorAll('.focus').forEach(e=>e.classList.remove('focus'));
 if(E.MODE==='tutor'){E.cur=simNext();E.answered=false;renderHUD(E.cur);document.querySelectorAll('.act').forEach(b=>b.classList.remove('good','bad'));
  $('mini').hidden=true;$('miniCap').hidden=false;$('miniCard').hidden=true;$('progT').textContent='Tutor mode · not scored';E.TS=tutSteps();E.TI=0;tutorShow();return}
 if(E.sess.log.length&&E.FIGHT&&E.FIGHT.over){showResults();return}
 if(E.sess.log.length===0&&!(E.FIGHT&&E.FIGHT.adv))E.FIGHT=null;E.cur=simNext();
 if(E.FIGHT.over&&E.sess.log.length){showResults();return}
 E.progCache=fightProg(E.FIGHT);E.answered=false;E.tShown=performance.now();E.hintMode=false;E.hintN=0;E.hintUsed=0;renderHUD(E.cur);
 document.querySelectorAll('.act').forEach(b=>b.classList.remove('good','bad'));
 clearTimeout(E.autoT);$('autoWrap').innerHTML='';E.missOpen=false;$('missPop').hidden=true;
 if(E.lastRes){const r=E.lastRes;$('fb').className='fb prev '+(r.ok?'ok':'no');$('fb').innerHTML=`<p class="lbl" style="margin:0 0 2px">Last state</p><h3>${r.ok?'<span class="ok">Correct.</span>':`<span class="no">${r.a?'Not quite.':'Too slow.'}</span>`} ${SP[r.right].n}${!r.ok&&r.a?` <span class="lbl" style="font:400 14px 'IBM Plex Sans'">(you picked ${SP[r.a].n})</span>`:''}</h3><p>${ruleTx(r.rule)}</p>`}
 else{$('fb').className='fb';$('fb').innerHTML='<h3>Read the state, then pick an ability</h3><p class="lbl">Click a button or press its key. Stuck? Press H or Give me a hint. With auto-advance on, the next state loads by itself after you answer.</p>'}
 if(E.sess.log.length)showMini(E.sess.log.length-1);else{$('mini').hidden=true;$('miniCap').hidden=false;$('miniTitle').textContent='Where this state sits'}$('hintBox').hidden=true;$('toMap').textContent='Give me a hint';$('toMap').disabled=false;
 cancelAnimationFrame(E.tRaf);if(E.gcdOn){E.tStart=performance.now();$('timerW').hidden=false;tick()}else $('timerW').hidden=true;
 $('next').textContent='Next state';E.autoPaused=false;renderStats();syncNext();
}
function answer(a){
 if(E.MODE==='tutor'){if(E.cur&&a)tutorPick(a);return}
 if(E.answered||!E.cur)return;E.answered=true;cancelAnimationFrame(E.tRaf);
 const[right,rule]=decide(E.cur);const ok=a===right;
 E.sess.log.push({s:{...E.cur},right,rule,pick:a,ok,hints:E.hintUsed,ms:Math.round(performance.now()-E.tShown)});
 E.life.best=Math.max(E.life.best,E.sStreak());store.set(NS+'sess',E.sess);store.set(NS+'life',E.life);renderStats();if(ok)fxAnswer(a,right,ok);
 advance();renderStats();if(E.FIGHT&&E.FIGHT.over)$('next').textContent='See my results';
 E.lastRes={ok,a,right,rule};
 document.querySelectorAll('.act').forEach(b=>{if(b.dataset.a===right)b.classList.add('good');else if(b.dataset.a===a)b.classList.add('bad')});
 $('fb').className='fb '+(ok?'ok':'no');
 $('fb').innerHTML=`<h3>${ok?'<span class="ok">Correct.</span>':`<span class="no">${a?'Not quite.':'Too slow.'}</span>`} ${SP[right].n}</h3><p>${ruleTx(rule)}</p>${!ok&&a?`<p class="lbl">You picked ${SP[a].n}.</p>`:''}${E.hintUsed?`<p class="lbl">Answered with ${E.hintUsed} hint${E.hintUsed>1?'s':''}.</p>`:''}`;
 showMini(E.sess.log.length-1);
 $('toMap').textContent='Open this state on the ability map';$('toMap').disabled=false;
 if(ok){if(E.AUTO)startAuto(1000)}else showMiss(a,right,rule);
 syncNext();
 if(E.hintMode){E.hintMode=false;E.mapSt={...E.cur};renderMap();
  $('why').className='fb '+(ok?'ok':'no');
  $('why').innerHTML=`<h3>${ok?'<span class="ok">Correct.</span>':`<span class="no">${a?'Not quite.':'Too slow.'}</span>`} ${SP[right].n}</h3><p>${ruleTx(rule)}</p>${!ok&&a?`<p class="lbl">You picked ${SP[a].n}.</p>`:''}<p class="lbl">Your state is now revealed and outlined on the map.</p><div class="row"><button class="btn pri" id="backNext">Back to practice: next state</button></div>`;}
}
function showResults(){
 clearTimeout(E.autoT);E.autoT=0;
 const L=E.sess.log,ok=L.filter(x=>x.ok).length,pct=Math.round(ok/L.length*100),hinted=L.filter(x=>x.hints).length,slow=L.filter(x=>!x.pick).length;
 const avg=(L.reduce((a,x)=>a+x.ms,0)/L.length/1000).toFixed(1);
 if(!E.sess.done){E.sess.done=1;E.life.sessions++;E.life.top=Math.max(E.life.top,ok);store.set(NS+'life',E.life);store.set(NS+'sess',E.sess)}
 const V=pct>=90?['Raid ready','You read almost every state correctly. Turn on the GCD timer or switch fight type to keep it sharp.']:pct>=75?['Solid','The core loop is there. Clean up the categories below and you\'re raid ready.']:pct>=50?['Getting there','You know the basics. The categories in red are costing you the most; drill them next.']:['Keep drilling','Use hints freely next session, and read the tips below before you start.'];
 const C=Object.entries(CAT).map(([k,c])=>{const xs=L.filter(x=>catOf(x.rule)===k);return{k,c,n:xs.length,ok:xs.filter(x=>x.ok&&!x.hints).length,h:xs.filter(x=>x.ok&&x.hints).length,miss:xs.filter(x=>!x.ok)}}).filter(x=>x.n);
 const good=C.filter(x=>!x.miss.length);const bad=C.filter(x=>x.miss.length).sort((a,b)=>b.miss.length/b.n-a.miss.length/a.n||b.miss.length-a.miss.length);
 const needHints=C.filter(x=>!x.miss.length&&x.h);
 const strip=L.map((x,i)=>`<i style="animation-delay:${i*45}ms;background:${x.ok?(x.hints?'#d4a106':'var(--ok)'):'var(--bad)'}" title="State ${i+1}: ${x.ok?'correct':'missed'}">${i+1}</i>`).join('');
 const top=bad[0];
 $('results').innerHTML=`<div class="card">
  <div class="res-top"><div class="score">${ok}<small>/${L.length}</small></div>
  <div><div class="verdict">${V[0]} · ${pct}%</div><p>${V[1]}</p><p class="lbl">${E.FIGHT?`${E.FTN[E.FIGHT.focus]} cleared in ${Math.round(E.FIGHT.t)} s over ${L.length} states · `:''}${hinted?`${hinted} answered with hints · `:''}${slow?`${slow} too slow · `:''}${avg} s average per answer · best streak ever ${E.life.best}</p></div></div>
  <div class="res-strip">${strip}</div>
  <div class="legend"><span><i style="background:var(--ok)"></i>Correct</span><span><i style="background:#d4a106"></i>Correct with hints</span><span><i style="background:var(--bad)"></i>Missed</span></div>
  <div class="row" style="margin-top:14px"><button class="btn pri" id="again">Start a new session</button>${top?`<button class="btn" id="drillWeak" data-f="${top.c.f}">Drill my weakest area (${E.FOCUSN[top.c.f]})</button>`:''}</div></div>
 <div class="resgrid">
  <div class="card"><h3>How you did in each area</h3><div class="cats">${C.map(x=>`<div class="catrow"><span>${x.c.n}</span><span class="catbar"><b style="width:${x.ok/x.n*100}%"></b><em style="width:${x.h/x.n*100}%"></em></span><span class="n" style="text-align:right;font-variant-numeric:tabular-nums">${x.ok+x.h}/${x.n}</span></div>`).join('')}</div>
   <h3 style="margin-top:18px">What you did right</h3>${good.length?`<ul class="tight">${good.map(x=>`<li><b>${x.c.n}</b>: ${x.n}/${x.n}${x.h?` (${x.h} with hints)`:''}</li>`).join('')}</ul>`:'<p class="lbl">No area was perfect this time. Each one below has a tip.</p>'}
   ${needHints.length?`<p class="lbl">You got ${needHints.map(x=>x.c.n.toLowerCase()).join(' and ')} right but leaned on hints. Try those without hints next time.</p>`:''}</div>
  <div class="card"><h3>What to work on</h3>${bad.length?bad.slice(0,3).map(x=>`<div class="work" style="margin-top:10px"><b>${x.c.n}</b> <span class="lbl">· missed ${x.miss.length} of ${x.n}</span><p style="margin:6px 0">${x.c.tip}</p><button class="btn" data-f="${x.c.f}">Drill this (${E.FOCUSN[x.c.f]})</button></div>`).join(''):'<p>Nothing! Every state was correct. Raise the difficulty: another fight type with the GCD timer on.</p>'}</div>
 </div>
 ${L.some(x=>!x.ok)?`<div class="card" style="margin-top:16px"><h3>Every miss, explained</h3><div class="cats">${L.map((x,i)=>x.ok?'':`<div class="miss"><div class="st">State ${i+1} · ${descState(x.s)}</div><div class="pk">${x.pick?`You picked <b>${SP[x.pick].n}</b>`:'<b>Too slow</b>'} → the answer was <span style="display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-1px;background:${SP[x.right].c}"></span> <b>${SP[x.right].n}</b></div><div style="font-size:15px">${ruleTx(x.rule)}</div></div>`).join('')}</div></div>`:''}`;
 $('drill').hidden=true;$('results').hidden=false;
 {const sc=$('results').querySelector('.score');if(sc&&!RM.matches){const tgt=ok,st=performance.now(),D=900,sm=sc.querySelector('small').outerHTML;const f=n=>{const p=Math.min(1,(n-st)/D),v=Math.round(tgt*(1-(1-p)**3));sc.innerHTML=v+sm;if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}}cancelAnimationFrame(E.tRaf);scrollTo({top:0});
}
function renderMap(){
 if(ax.x===ax.y)ax.y=ax.x===MY?MX:MY;
 $('xv').value=ax.x;$('yv').value=ax.y;
 if(E.hintMode)E.mapSt={...E.cur};
 $('bigmap').innerHTML=mapHTML(E.mapSt,ax.x,ax.y,false,E.hintMode);
 $('sliders').innerHTML=Object.entries(VARS).filter(([k])=>k!==ax.x&&k!==ax.y).map(([k,v])=>{const lo=Math.min(...v.v),hi=Math.max(...v.v),stp=k==='mana'||k==='hp'||k==='pethp'?5:1;
  return`<label>${v.l}: <b id="v-${k}" style="color:var(--ink)">${E.mapSt[k]}</b><input type="range" id="r-${k}" min="${lo}" max="${hi}" step="${stp}" value="${E.mapSt[k]}"${E.hintMode?' disabled':''}></label>`}).join('');
 $('toggles').innerHTML=Object.entries(BOOL).map(([k,l])=>`<button data-b="${k}" aria-pressed="${!!E.mapSt[k]}"${E.hintMode?' disabled':''}>${l}</button>`).join('');
 $('randMap').disabled=E.hintMode;$('lockNote').hidden=!E.hintMode;
 if(E.hintMode)renderHints();else{$('cellPeek').hidden=true;if($('why').querySelector('.hintflag')){$('why').className='fb';$('why').innerHTML='<h3>Tap a cell</h3><p class="lbl">The rule that decides it shows here.</p>'}}
 store.set(NS+'map',E.mapSt);store.set(NS+'ax',ax);
}
function renderHints(){
 const H=hintsFor(E.cur);
 $('why').className='fb';
 $('why').innerHTML=`<span class="hintflag">Hint mode</span><h3>Work out your practice state</h3><p class="lbl">The striped <b>?</b> cell is your state. The cells around it show what you'd cast if just that one condition were different, so compare them. Pick an ability below (or use the same keys) when you're ready.</p>`+
  (E.hintN?`<ol class="hints">${H.slice(0,E.hintN).map(h=>`<li>${h}</li>`).join('')}</ol>`:'')+
  `<div class="row">${E.hintN<H.length?`<button class="btn" id="moreHint">${E.hintN?'Another hint':'Give me a hint'} (${E.hintN}/${H.length})</button>`:'<span class="lbl">That\'s every hint.</span>'}<a href="#practice" class="lbl">Back to the practice page</a></div>`+
  `<div class="hintbar">${Object.entries(SP).map(([k,x])=>`<button class="act" data-a="${k}" style="background:${x.c};color:${x.t}"><kbd>${x.k}</kbd><b>${k}</b>${x.n}</button>`).join('')}</div>`;
}
/* ---------- the hawk cycle timeline (illustrative: costs and the Auto Shot waits are model numbers) ---------- */
const WL=18;
const WIN={
 std:[['SS',0,1,'Serpent Sting first: it lasts 15 s, so it comes back at 16 s.'],
  ['HAWK',1,2,'Summon Hawk: no hawks yet, so cast one. 18 s long; it shares its 6 s cooldown with Arcane Shot.'],
  ['AIM',2,4,'Aimed Shot: a 2 s cast, and Auto Shot keeps firing while it casts. 6 s cooldown, shared with Multi-Shot.'],
  ['AA',4,7,'Nothing is ready (the hawk button comes back at 7 s, Aimed Shot at 8 s): stand still and let Auto Shot work.'],
  ['HAWK',7,8,'Summon Hawk again: only one hawk is up, so cast the second.'],
  ['AIM',8,10,'Aimed Shot, ready again.'],
  ['AA',10,13,'Auto Shots while both cooldowns run.'],
  ['ARC',13,14,'Both hawks are up with 6 s or more left on the older one: Arcane Shot instead of another hawk.'],
  ['AIM',14,16,'Aimed Shot.'],
  ['SS',16,17,'Serpent Sting has just run out: reapply.'],
  ['AA',17,18,'The older hawk leaves at 19 s: the next cycle starts with a hawk.']],
 aoe:[['MUL',0,1,'Three or more enemies: Multi-Shot first. It hits 3 targets and shares its cooldown with Aimed Shot.'],
  ['EXP',1,2,'Explosive Trap under the group (30 s cooldown).'],
  ['HAWK',2,3,'Summon Hawk (the shared hawk/Arcane cooldown).'],
  ['VOL',3,9,'Nothing else is ready: Volley, a 6 s channel on the group.'],
  ['MUL',9,10,'Multi-Shot is ready again.'],
  ['HAWK',10,11,'The second hawk.'],
  ['VOL',11,17,'Volley again.'],
  ['MUL',17,18,'Multi-Shot.']]
};
function manaPath(L,m0){const P=[[0,m0]];let m=m0,t=0;const go=t1=>{if(t1>t){m=Math.min(100,m+(t1-t)*1.2);t=t1;P.push([t,m])}};
 P.pre=[];L.forEach(([a,t0,t1],i)=>{go(t0);P.pre[i]=Math.round(m);m-=COST[a]||0;m=Math.max(0,m);P.push([t,m])});go(WL);return P}
function renderWin(){
 const L=WIN[E.wsel];
 $('tl').innerHTML=L.map(([a,t0,t1])=>`<div class="blk" style="left:${t0/WL*100}%;width:${(t1-t0)/WL*100}%;background:${SP[a].c};color:${SP[a].t}" title="${SP[a].n}">${a}</div>`).join('');
 const segs=E.wsel==='aoe'?[[0,3,'Multi-Shot, trap, hawk','#475569'],[3,17,'Volley between the cooldowns','#6d28d9'],[17,WL,'Next cycle','#334155']]:[[0,7,'Sting, first hawk, Aimed Shot','#475569'],[7,13,'Second hawk, Aimed Shot','#b45309'],[13,WL,'Arcane Shot, Sting again','#334155']];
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
  [['Deadly Aspects',5,5,'The haste proc rides on every Auto Shot, and Auto Shot is your steadiest damage. Icy Veins calls it the clear outlier at level 20.'],['Endurance Training',3,5,'A sturdier pet. The popular build takes 3 of 5; Warcraft Tavern says it can be swapped for Improved Revive Pet.']],
  [['Focused Fire',2,2,'+2% damage for you and your pet per rank.'],['Improved Aspect of the Monkey',0,3,'Dodge, not damage.'],['Improved Revive Pet',0,2,'Worth it only if your pet dies often (Warcraft Tavern\'s swap).']],
  [['Pathfinding',0,2,'Deprioritised for DPS (Warcraft Tavern). Mobility only.'],['Bestial Swiftness',1,1,'One point to reach Intimidation.'],['Unleashed Fury',5,5,'Pet and hawk damage +15%: your hawks and pet are a large share of the damage.']],
  [['Improved Mend Pet',0,2,'Cheaper Mend Pet; not needed for damage.'],['Ferocity',5,5,'Pet and hawk crits, which also feed Frenzy.'],['Summon Hawk',1,1,'The new core of the build: instant damage plus an 18 s hawk, two at a time.']],
  [['Spirit Bond',0,2,'Health regeneration; not needed for damage.'],['Intimidation',1,1,'The prerequisite for Bestial Wrath, plus a stun.'],['Bestial Discipline',2,2,'Half your mana regeneration continues while casting.']],
  [['Frenzy',5,5,'A crit-triggered attack speed boost for your pet.']],
  [['Bestial Wrath',1,1,'+50% pet damage for 18 s on a 2 minute cooldown: your main damage cooldown (Icy Veins).']]]},
 {n:'Marksmanship',c:'#1d4ed8',t:[
  [['Hawk Eye',0,3,'Range, not damage.'],['Improved Concussive Shot',0,5,'Crowd control.'],['Lethal Attacks',5,5,'+5% crit with every attack.']],
  [['Improved Stings',3,3,'Serpent Sting +20% damage; the popular build takes it at level 60.'],['Efficiency',0,5,'15% cheaper Shots and Stings: the usual alternative when mana is short.'],['Careful Aim',5,5,'Intellect becomes Attack Power one for one.']],
  [['Rapid Killing',2,2,'Rapid Fire comes back every 3 minutes, plus +20% on the shot after a kill.'],['Improved Arcane Shot',0,5,'Doesn\'t shorten the cooldown it shares with Summon Hawk.'],['Lone Wolf',0,1,'Only without a pet; this build is a pet build.']],
  [['Trueshot Aura',1,1,'+20 Ranged Attack Power for the group. Warcraft Tavern: swap it for Mortal Shots if the raid has a Marksmanship Hunter.'],['Mortal Shots',4,5,'+30% ranged crit damage at 5/5; the popular build stops at 4 and takes Trueshot Aura instead.']],
  [['Rapid Recuperation',0,2,'Mana regeneration while casting, but it costs two points the build spends elsewhere.'],['Barrage',0,3,'15% damage on Multi-Shot, Aimed Shot and Volley: out of reach with 20 points.'],['Scatter Shot',0,1,'Crowd control.']],
  [['Ranged Weapon Specialization',0,5,'Needs 25 points in Marksmanship.']],
  [['Sniper Shot',0,1,'Needs 30 points in Marksmanship.']]]},
 {n:'Survival',c:'#15803d',t:[
  [['Improved Tracking',0,5,'Damage to one creature type; not in the build.'],['Deflection',0,5,'Parry, not damage.']],
  [['Entrapment',0,5,'Roots with traps.'],['Savage Strikes',0,2,'Melee damage; this is a ranged build.'],['Survivalist',0,5,'Health.'],['Improved Wing Clip',0,3,'Melee utility.']],
  [['Clever Traps',0,2,'Stronger traps, but the 20 points go to Marksmanship.'],['Surefooted',0,3,'Hit and anti-snare.'],['Deterrence',0,1,'A defensive cooldown.']],
  [['Survival Tactics',0,2,'Trap and Feign Death hit chance.'],['Predator\'s Edge',0,5,'Melee crits; not for this build.'],['Counterattack',0,1,'Melee reaction.']],
  [['Resourcefulness',0,2,'Cheaper traps; out of reach.'],['Expose Prey',0,2,'Mongoose Bite procs; a melee-oriented build uses it.'],['Survivalist\'s Discipline',0,2,'Shorter trap cooldowns.'],['Strider Kick',0,1,'Melee utility.']],
  [['Lightning Reflexes',0,5,'Agility, but it needs 25 points in Survival.']],
  [['Lacerating Strikes',0,1,'The melee Survival capstone.']]]}
];
const ORDER=[...Array(5).fill('Deadly Aspects'),...Array(2).fill('Focused Fire'),...Array(3).fill('Endurance Training'),'Bestial Swiftness',...Array(4).fill('Unleashed Fury'),'Summon Hawk','Unleashed Fury',...Array(5).fill('Ferocity'),'Intimidation',...Array(2).fill('Bestial Discipline'),...Array(5).fill('Frenzy'),'Bestial Wrath',...Array(5).fill('Lethal Attacks'),...Array(5).fill('Careful Aim'),...Array(2).fill('Rapid Killing'),...Array(3).fill('Improved Stings'),'Trueshot Aura',...Array(4).fill('Mortal Shots')];
const LWHY={
 'Deadly Aspects':'Level 10 to 14: five points that turn Auto Shot into a haste source. Icy Veins and the Blizzard-API builds agree it comes first.',
 'Focused Fire':'Levels 15 and 16: +2% damage for you and your pet, the next strongest early pick on Icy Veins.',
 'Endurance Training':'Levels 17 to 19: completes the first 10 points of Beast Mastery so the third row opens.',
 'Bestial Swiftness':'Level 20: the first point of row 3, and the road to Intimidation.',
 'Unleashed Fury':'Levels 21 to 24 and 26: pet damage. Four points get you to 15 spent so Summon Hawk opens; the fifth follows it.',
 'Summon Hawk':'Level 25: the 16th point, as soon as row 4 unlocks (Icy Veins: Summon Hawk is unlocked at level 25).',
 'Ferocity':'Levels 27 to 31: pet crits, and the prerequisite for Frenzy.',
 'Intimidation':'Level 32: needs 20 points spent in the tree; the prerequisite for Bestial Wrath.',
 'Bestial Discipline':'Levels 33 and 34: half your mana regeneration while casting, and the 25th point Frenzy needs.',
 'Frenzy':'Levels 35 to 39: pet attack speed on crits.',
 'Bestial Wrath':'Level 40: needs 30 points in Beast Mastery. The popular builds have it by 40.',
 'Lethal Attacks':'Levels 41 to 45: +5% crit while the Marksmanship points start.',
 'Careful Aim':'Levels 46 to 50: Intellect becomes Attack Power.',
 'Rapid Killing':'Levels 51 and 52: needs 10 points in Marksmanship.',
 'Improved Stings':'Levels 53 to 55: Serpent Sting +20%.',
 'Trueshot Aura':'Level 56: needs 15 points in Marksmanship.',
 'Mortal Shots':'Levels 57 to 60: ranged crit damage, to 4 of 5.'
};
const whyOf=x=>x[3]||'Not part of this build.';
const LAD=[
 ['#94a3b8','Health under 35% and being hit, Feign Death ready?',`${tag('DEF')} Feign Death`],
 ['#475569','Have to move?',`${tag('MUL')} on a pack · ${tag('SS')} if the sting is off · ${tag('HAWK')} or ${tag('ARC')} · otherwise ${tag('MOVE')}`],
 ['#16a34a','Pet under half health?',`${tag('MEND')} Mend Pet`],
 ['#2563eb','Mana under 20%?',`${tag('MP')} potion`],
 ['#b91c1c','Before the pull?',`${tag('HM')} · ${tag('PET')} · trap (${tag('EXP')} on a pack) · ${tag('AIM')}`],
 ['#be123c','Pet on the target and a cooldown ready?',`${tag('BW')} · ${tag('RF')}`],
 ['#4d7c0f','Mark or pet missing, or Serpent Sting off?',`${tag('HM')} · ${tag('PET')} · ${tag('SS')}`],
 ['#b45309','Hawks?',`${tag('HAWK')} below 2 hawks or under 6 s · ${tag('ARC')} when both have 6 s or more`],
 ['#0e7490','Everything else, in order',`one target: ${tag('AIM')} · ${tag('IMM')} · ${tag('AA')} — a pack: ${tag('MUL')} · ${tag('EXP')} · ${tag('VOL')}`]
];
/* ---------- spellbook ---------- */
const PUR={rot:['Rotation','#b45309'],pet:['Pet','#16a34a'],surv:['Survival','#475569'],util:['Utility','#0284c7'],aspect:['Aspects and tracking','#4d7c0f']};
// Levels are from the game files (progression:hunter); the first rank of Summon Hawk comes from its talent.
const REQ=[
 [4,'Serpent Sting','rot','Maintain it on the target (Icy Veins, Warcraft Tavern). Buy every rank.'],
 [6,'Arcane Shot','rot','Instant, 11% of base mana, 6 s cooldown, shared with Summon Hawk in this build.'],
 [6,'Hunter\'s Mark','rot','Step one of every priority list. 2 minutes. Rank 4 at 58.'],
 [10,'Aspect of the Hawk','aspect','The default aspect in combat; Deadly Aspects needs it.'],
 [10,'Revive Pet','pet','Your pet will die. Improved Revive Pet is optional.'],
 [12,'Mend Pet','pet','Heals your pet while you channel. Buy every rank.'],
 [16,'Immolation Trap','rot','Pre-place it before the pull; one Fire trap at a time; usable in combat in Forever with a 30 s cooldown.'],
 [18,'Multi-Shot','rot','Hits 3 targets, 6 s cooldown, shared with Aimed Shot.'],
 [20,'Aimed Shot','rot','Trained in Forever from level 20 (it was a talent in Classic). 2 s cast, shared cooldown with Multi-Shot. Rank 6 at 60.'],
 [25,'Summon Hawk','rot','From the Beast Mastery talent of that name (Icy Veins: unlocked at level 25). Up to 2 hawks. Later ranks at 36, 48 and 60.',1],
 [26,'Rapid Fire','rot','Your 15 s attack-speed cooldown. 5 minutes, or about 3 with Rapid Killing.'],
 [30,'Feign Death','surv','Your emergency button: drops you out of combat while your pet keeps fighting. 30 s cooldown.'],
 [34,'Explosive Trap','rot','The AoE trap. 30 s cooldown; only one Fire trap at a time.'],
 [40,'Volley','rot','A 6 s channel on a group, last on the multi-target list. Ranks at 50 and 58.'],
 [40,'Bestial Wrath','pet','From its talent at about level 40: your pet deals +50% damage for 18 s every 2 minutes.',1]
];
const OPT=[
 [1,'Raptor Strike','rot','Melee strike; not part of the ranged rotation.'],
 [8,'Concussive Shot','util','Slows the target; 8% of base mana.'],
 [12,'Wing Clip','util','Melee root, not needed for this build.'],
 [12,'Distracting Shot','util','Pulls the target off an ally.'],
 [14,'Eyes of the Beast','util','Now baseline (Improved Eyes of the Beast was removed).'],
 [16,'Mongoose Bite','rot','Needs a dodge to activate; a melee build\'s button.'],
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
let SBL=Math.min(60,Math.max(1,+store.get(NS+'sbl',60)||60));
/* ---------- stats (rough weights: Agility 2 Ranged AP and Careful Aim are sourced, the rest are my own) ---------- */
const ST=[
 {k:'hit',n:'Hit (to 6–9%)',u:'%',c:'#dc2626',w:{raid:22,lvl:10},what:'Chance for your shots to land. Warcraft Tavern (provisional, until level 60 testing): 9% against a level 63 boss at 300 weapon skill, 6% at 305.',why:'A missed Aimed Shot or Arcane Shot is a lost cooldown. Icy Veins ranks Hit above Agility for level 20 gear.'},
 {k:'agi',n:'Agility',u:'',c:'#16a34a',w:{raid:2,lvl:2},what:'2 Ranged Attack Power per point, and about 53 Agility per 1% crit at level 60 (Warcraft Tavern; provisional).',why:'The main stat: Warcraft Tavern values it above attack power point for point.'},
 {k:'int',n:'Intellect',u:'',c:'#2563eb',w:{raid:1,lvl:.6},what:'With Careful Aim 5/5, 1 Attack Power per point (the talent), plus a bigger mana bar.',why:'Worth about as much as attack power in this build, and it pays for your shots.'},
 {k:'crit',n:'Crit',u:'%',c:'#e0a800',w:{raid:14,lvl:12},what:'Chance for double damage; Mortal Shots adds 30% to the bonus on ranged crits.',why:'Every Auto Shot, Aimed Shot and Arcane Shot gains; Frenzy and Deadly Aspects feed on crits and Auto Shots too.'},
 {k:'ap',n:'Attack Power',u:'',c:'#0d9488',w:{raid:1,lvl:1},what:'Adds damage to every shot (Serpent Sting has a 5% per tick coefficient, Summon Hawk 5%).',why:'The yardstick everything here is measured against.'},
 {k:'spi',n:'Spirit',u:'',c:'#7c3aed',w:{raid:.3,lvl:.3},what:'Mana regeneration; Bestial Discipline keeps half of it running while you cast.',why:'A little helps when mana is the limit; Icy Veins ranks it below Crit.'},
 {k:'sta',n:'Stamina',u:'',c:'#475569',w:{raid:.05,lvl:.35},what:'10 health per point.',why:'Only as much as you need to survive; your pet is the tank.'}
];
const ORDTXT=[['agi','Agility'],['hit','Hit to 6–9%'],['int','Intellect'],['crit','Crit'],['ap','Attack Power'],['spi','Spirit'],['sta','Stamina']];
const RATE={hit:10,crit:14};
const ICOL=['#b45309','#16a34a','#1d4ed8','#7c3aed'];
const exItems=()=>[{n:'Ring A (Agility + Hit)',s:{agi:14,hit:1}},{n:'Ring B (Attack Power + Crit)',s:{ap:30,crit:1}}];
function renderSB(){
 const nR=sbList(REQ,'sbReq');sbList(OPT,'sbOpt');
 $('sbLv').value=SBL;$('sbLvT').textContent=`Level ${SBL}`;
 const now=REQ.filter(x=>x[0]===SBL).map(x=>x[1]);
 const nxt=nR?REQ.filter(x=>x[0]===nR).map(x=>x[1]):[];
 $('sbNext').innerHTML=(now.length?`<b>New at ${SBL}:</b> ${now.join(', ')}. `:'')+(nR?`<b>Next required at ${nR}:</b> ${nxt.join(', ')}.`:'<b>You have every required ability.</b>')+(SBL%2===0||now.length?' Don\'t forget new ranks of the abilities you already use.':'');
 store.set(NS+'sbl',SBL);
}
function contrib(it){ // attack power equivalents; hit past the cap still counts a third
 const hitRoom=Math.max(0,E.CMP.cap-E.CMP.hit);
 return ST.map(x=>{let a=+it.s[x.k]||0;if(!a)return{k:x.k,v:0,a:0};
  if(x.u&&E.CMP.unit==='rat'&&E.CMP.rate[x.k])a=a/E.CMP.rate[x.k];
  const w=+E.CMP.w[x.k]||0;
  if(x.k==='hit'){const eff=Math.min(a,hitRoom);return{k:x.k,v:eff*w+(a-eff)*w/3,a,eff}}
  return{k:x.k,v:a*w,a,eff:a}});
}
function renderCmp(full){
 if(full){$('cmpItems').innerHTML=E.CMP.items.map(itemHTML).join('');
  $('wGrid').innerHTML=ST.map(x=>`<label>${x.n}${x.u?' (per 1%)':''}<input type="number" step="any" data-w="${x.k}" value="${E.CMP.w[x.k]}"></label>`).join('')+Object.keys(RATE).map(k=>`<label>${E.SC[k].n} rating per 1%<input type="number" step="any" data-r="${k}" value="${E.CMP.rate[k]}"></label>`).join('');
  $('cmpHit').value=E.CMP.hit;$('cmpCap').value=E.CMP.cap;$('cmpUnit').value=E.CMP.unit;
  document.querySelectorAll('#cmpPreset button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===E.CMP.preset));}
 const R=E.CMP.items.map((it,i)=>{const c=contrib(it);return{i,n:it.n||`Item ${i+1}`,c,t:c.reduce((a,x)=>a+x.v,0)}});
 const max=Math.max(1,...R.map(r=>r.t)),best=[...R].sort((a,b)=>b.t-a.t);
 $('cmpBars').innerHTML=R.map(r=>`<div class="cbar${r===best[0]&&best[0].t>0?' win':''}"><span>${r.n}</span><span class="trk">${r.c.filter(x=>x.v>0).map(x=>`<i style="width:${x.v/max*100}%;background:${E.SC[x.k].c}" title="${E.SC[x.k].n}: ${x.v.toFixed(1)}"></i>`).join('')}</span><span class="n">${r.t.toFixed(1)}</span></div>`).join('')+
  `<div class="legend">${ST.filter(x=>R.some(r=>r.c.find(c=>c.k===x.k).v>0)).map(x=>`<span><i style="background:${x.c}"></i>${x.n}</span>`).join('')}</div>`;
 const[a,b]=best;
 if(!a||a.t===0){$('cmpVerdict').textContent='Enter some stats to compare';$('cmpWhy').innerHTML='';}
 else if(b&&Math.abs(a.t-b.t)<0.05*Math.max(a.t,b.t)){$('cmpVerdict').textContent=`Too close to call: ${a.n} and ${b.n}`;$('cmpWhy').innerHTML=`<p>They're within 5% of each other (${a.t.toFixed(1)} vs ${b.t.toFixed(1)} attack power equivalent). Pick the one with more Hit if you're under 8%, or more Stamina if you're dying.</p>`;}
 else{const diff=b?a.t-b.t:a.t;
  const edges=ST.map(x=>{const da=a.c.find(c=>c.k===x.k).v,db=b?b.c.find(c=>c.k===x.k).v:0;return{x,d:da-db}}).filter(e=>Math.abs(e.d)>=0.05).sort((p,q)=>q.d-p.d);
  const pro=edges.filter(e=>e.d>0).slice(0,3),con=edges.filter(e=>e.d<0).slice(-3).reverse();
  const capped=E.CMP.items.some(it=>(+it.s.hit||0)>0)&&E.CMP.hit>=E.CMP.cap;
  $('cmpVerdict').textContent=`${a.n} wins${b?` by ${diff.toFixed(1)} (${b.t>0?Math.round(diff/b.t*100)+'% more':'much more'} value)`:''}`;
  $('cmpWhy').innerHTML=(pro.length?`<p><b>Where it pulls ahead:</b> ${pro.map(e=>`${e.x.n} (+${e.d.toFixed(1)})`).join(', ')}.</p>`:'')+(con.length&&b?`<p><b>What ${b.n} does better:</b> ${con.map(e=>`${e.x.n} (+${(-e.d).toFixed(1)})`).join(', ')}.</p>`:'')+
   (capped?'<p class="lbl">You\'re already at the hit you need for abilities, so hit on these items only counts a third (white hits).</p>':'')+
   `<p class="lbl">Numbers are attack power equivalents using the ${E.CMP.preset==='raid'?'raid boss':'leveling'} weights. Shared stats cancel out, so only the differences decide.</p>`;}
 store.set(NS+'cmp',E.CMP);
}
/* ---------- consumables (only what the sources mention) ---------- */
const TIER={core:['Every raid','#0f7a4a'],prog:['Hard bosses','#7c3aed'],sit:['Situational','#64748b'],lvl:['Leveling','#0891b2']};
const CONS=[
 ['Mana',[
  ['Dark Rune / Demonic Rune','Restores mana at a health cost.','core','Last on wowtbc.gg\'s list for Beast Mastery. The trainer\'s potion rule (under 20% mana) stands in for it; check the tooltip, Forever may have changed it.',null],
  ['Lesser Mana Oil','A weapon oil that adds mana regeneration.','sit','On wowtbc.gg\'s list for Beast Mastery. Check the tooltip in game.',null]]],
 ['Stats and damage',[
  ['Flask of Natural Aggression','A flask.','prog','First on wowtbc.gg\'s list for Beast Mastery. I could not confirm what it does in Forever: read the tooltip.',null],
  ['Elixir of the Mongoose','An Agility elixir in Classic.','core','On wowtbc.gg\'s list. Agility is your main stat (Warcraft Tavern).',null],
  ['Greater Mageblood Elixir','A mana regeneration elixir in Classic.','sit','On wowtbc.gg\'s list; helps a mana-limited fight.',null],
  ['Juju Power / Elixir of Greater Strength','Strength.','sit','On wowtbc.gg\'s list for Beast Mastery, but Strength is a melee stat: check what it does for you before buying.',null],
  ['Flank au Poivre / Swiftstrike Steak','Well Fed food.','core','On wowtbc.gg\'s list; Cooking gives the buff.',null],
  ['Major Frenzy Potion','A damage potion.','prog','On wowtbc.gg\'s list. I could not confirm what it does in Forever: read the tooltip.',null],
  ['Juju Might / Winterfall Firewater','Attack power.','sit','On wowtbc.gg\'s list for Beast Mastery.',null],
  ['Ground Scorpok Assay','Agility.','sit','On wowtbc.gg\'s list for Beast Mastery.',null]]]
];
function renderCons(){
 $('cnList').innerHTML=CONS.map(([cat,items])=>{const it=items.filter(x=>E.CNT==='all'||x[2]===E.CNT);if(!it.length)return'';
  return`<div class="cncat"><h3>${cat}</h3><div class="cngrid">${it.map(([n,e,t,why,ap])=>`<div class="cn" style="--tc:${TIER[t][1]}"><h4>${n}<span class="ptag" style="--pc:${TIER[t][1]}">${TIER[t][0]}</span></h4><p class="eff">${e}</p><p class="nt">${why}</p>${ap?`<p class="nt"><span class="sp">≈ ${ap} AP equivalent</span></p>`:''}</div>`).join('')}</div></div>`}).join('');
 document.querySelectorAll('#cnTier button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===E.CNT));
}
/* ---------- sources ---------- */
const SRC=[
 ['Blizzard and the game files',[
  ['Blizzard: Forever class deep dive, Hunter and Druid','https://worldofwarcraft.blizzard.com/en-us/news/24301515/world-of-warcraft-forever-class-deep-dives-hunter-and-druid','Aimed Shot baseline at 20, Multi-Shot sharing Aimed Shot\'s cooldown, traps in combat with a 30 s cooldown, Summon Hawk, the Beast Mastery and Marksmanship talent changes. Beta-era: Blizzard says details may change'],
  ['Blizzard: Forever hotfixes, December 1, 2026','https://worldofwarcraft.blizzard.com/en-us/news/24315281/wow-forever-hotfixes-december-1-2026','Arcane Shot and Summon Hawk both cost 11% of base mana, the hawk\'s melee damage up about 80%, pet health corrected to 115%'],
  ['thott.bot: Hunter abilities and talents (Forever game files, build 1.60.1.71139)','https://thott.bot','Every cooldown, cast time, mana cost and talent text on this page, and the level each ability comes at']]],
 ['Builds and rotation',[
  ['thott.bot: Beast Mastery Hunter popular builds','https://thott.bot','Blizzard\'s character data counted on 2026-12-02: at level 60, 52% of 21,684 Beast Mastery Hunters run the 31/20/0 build on the Talent build tab. Popular, not a ranking by performance'],
  ['Icy Veins: Beast Mastery Hunter rotation and cooldowns','https://www.icy-veins.com/wow-forever/beast-mastery-hunter-ranged-dps-pve-rotation-cooldowns-abilities','The single-target and multi-target priority lists, Bestial Wrath and Rapid Fire notes, Feign Death and aspects. Its changelog dates conflict, so it may predate launch'],
  ['Icy Veins: Beast Mastery Hunter guide','https://www.icy-veins.com/wow-forever/beast-mastery-hunter-ranged-dps-pve-guide','Leveling notes, Summon Hawk at level 25, Deadly Aspects first, level 20 stat priority (Hit above Agility)'],
  ['Warcraft Tavern: Beast Mastery Hunter guide','https://www.warcrafttavern.com/forever/guides/beast-mastery-hunter/','The 31/20/0 build and its swaps, the numbered single-target and AoE rotations, aspects, the Agility priority (provisional until level 60 testing)'],
  ['wowtbc.gg: Beast Mastery Hunter PvE guide','https://wowtbc.gg/warcraftforever/class-guides/beast-mastery-hunter/','A third priority list (cooldowns together, then Serpent Sting, hawks, Aimed Shot) and the consumables list. Its talent grid has no names, so it isn\'t used for the build']]]
];

// runs after shared step 5
HOOKS[5] = () => {
if(!VARS[ax.x]||!VARS[ax.y])ax={x:MX,y:MY};
};

// runs after shared step 27
HOOKS[27] = () => {
$('glowBtn').textContent='Ability glows: '+(E.GLOW?'on':'off');$('glowBtn').setAttribute('aria-pressed',E.GLOW);
$('glowBtn').onclick=()=>{E.GLOW=!E.GLOW;store.set(NS+'glow',E.GLOW);$('glowBtn').textContent='Ability glows: '+(E.GLOW?'on':'off');$('glowBtn').setAttribute('aria-pressed',E.GLOW);if(E.cur)paintBars(E.cur)};
};
// runs after shared step 72
HOOKS[72] = () => {
$('bigmap').addEventListener('click',e=>{const c=e.target.closest('.cell');if(!c)return;
 if(E.hintMode){if(c.dataset.me){c.animate?.([{transform:'scale(1)'},{transform:'scale(1.12)'},{transform:'scale(1)'}],250);return}
  const s={...E.mapSt,[ax.x]:+c.dataset.x,[ax.y]:+c.dataset.y};const[a,r]=decide(s);$('cellPeek').innerHTML=`<b>${VARS[ax.x].l} ${c.dataset.x}, ${VARS[ax.y].l} ${c.dataset.y}:</b> ${SP[a].n}. ${ruleTx(r)}`;$('cellPeek').hidden=false;return}
 const s={...E.mapSt,[ax.x]:+c.dataset.x,[ax.y]:+c.dataset.y};const[a,r]=decide(s);
 $('why').className='fb';$('why').innerHTML=`<h3><span style="display:inline-block;width:14px;height:14px;border-radius:3px;background:${SP[a].c}"></span> ${SP[a].n}</h3><p class="lbl">${VARS[ax.x].l}: ${c.dataset.x} · ${VARS[ax.y].l}: ${c.dataset.y}</p><p>${ruleTx(r)}</p>`;});
$('randMap').onclick=()=>{E.mapSt=genState();renderMap()};
};

// runs after shared step 103
HOOKS[103] = () => {
$('statCards').innerHTML=ST.map(x=>`<div class="stc" style="--sc:${x.c}"><h3>${x.n}<small>≈ ${x.w.raid}${x.u?' per 1'+x.u:''} AP</small></h3><p>${x.what}</p><p class="why">${x.why}</p></div>`).join('');
};

// runs after shared step 104
HOOKS[104] = () => {
if(!E.CMP||!Array.isArray(E.CMP.items))E.CMP={preset:'raid',hit:3,cap:8,unit:'pct',w:Object.fromEntries(ST.map(x=>[x.k,x.w.raid])),rate:{...RATE},items:exItems()};
};

// runs after shared step 113
HOOKS[113] = () => {
$('cmpPreset').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;E.CMP.preset=b.dataset.p;E.CMP.w=Object.fromEntries(ST.map(x=>[x.k,x.w[E.CMP.preset]]));E.CMP.cap=E.CMP.preset==='raid'?8:5;renderCmp(1)});
};

// runs after shared step 75
HOOKS[75] = () => {
$('winPlay').onclick=()=>{if(E.wRaf){stopPlay();return}
 const L=WIN[E.wsel],blocks=[...$('tl').children],rows=[...$('wtab').rows],ph=document.createElement('div');ph.className='playhead';$('tl').appendChild(ph);
 $('winPlay').textContent='■ Stop';const st=performance.now(),SPD=RM.matches?6:1;
 const f=n=>{const t=Math.min(WL,(n-st)/1000*SPD);ph.style.left=(t/WL*100)+'%';
  const idx=L.findIndex(([,a,b])=>t>=a&&t<b);
  blocks.forEach((b,i)=>b.classList.toggle('now',i===idx));rows.forEach((r,i)=>r.classList.toggle('now',i===idx));
  if(idx>=0){const[k,a,b]=L[idx];$('castbar').classList.remove('inst');$('cbI').style.width=(Math.min(1,(t-a)/Math.min(1,b-a))*100)+'%';
   $('cbT').textContent=k==='AA'?`Swinging… ${Math.max(0,b-t).toFixed(1)}`:`${SP[k].n} · global cooldown`}
  else{$('cbI').style.width='0';$('cbT').textContent=t>=WL?'The cycle repeats':'—'}
  if(t<WL)E.wRaf=requestAnimationFrame(f);else{E.wRaf=0;$('winPlay').textContent='▶ Play again';setTimeout(()=>{ph.remove();blocks.forEach(b=>b.classList.remove('now'))},1200)}};
 E.wRaf=requestAnimationFrame(f)};
};
// runs after shared step 115
HOOKS[115] = () => {
{const s=$('thSvg');const draw=()=>{const r=s.getBoundingClientRect(),W=Math.round(r.width),H=Math.round(r.height);if(!W||!H)return;s.setAttribute('viewBox',`0 0 ${W} ${H}`);const m={l:W<520?34:52,r:14,t:34,b:30},iw=W-m.l-m.r,ih=H-m.t-m.b;
 const x=t=>m.l+t/WL*iw,y=v=>m.t+ih-v/100*ih;
 const line=(P,c,w,dash)=>`<path d="${P.map(([t,v],i)=>(i?'L':'M')+x(t).toFixed(1)+','+y(v).toFixed(1)).join('')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"${dash?` stroke-dasharray="${dash}"`:''}/>`;
 const P1=manaPath(WIN.std,70),P2=manaPath(WIN.aoe,70);
 s.innerHTML=[0,25,50,75,100].map(n=>`<line x1="${m.l}" x2="${W-m.r}" y1="${y(n)}" y2="${y(n)}" stroke="currentColor" opacity=".12"/><text x="${m.l-8}" y="${y(n)+4}" text-anchor="end" font-size="12" fill="currentColor" opacity=".7">${n}</text>`).join('')+
 [0,3,6,9,12,15,18].map(t=>`<text x="${x(t)}" y="${H-12}" text-anchor="middle" font-size="12" fill="currentColor" opacity=".7">${t}s</text>`).join('')+
 line(P2,'#6d28d9',2.5,'6 4')+line(P1,'#b45309',3)+
 `<text x="0" y="14" font-size="13" font-weight="700" fill="currentColor">${W<520?'Mana through one cycle':'Mana through one hawk cycle (model numbers, from the Hawk Cycle tab)'}</text>`+
 `<g font-size="12" font-weight="700"><text x="${W-m.r}" y="${m.t-8}" text-anchor="end" fill="#b45309">— One target</text><text x="${W-m.r-(W<520?72:84)}" y="${m.t-8}" text-anchor="end" fill="#6d28d9">- - 3+ enemies</text></g>`;
 s.style.color=getComputedStyle(document.body).color};new ResizeObserver(draw).observe(s);draw();}
};

// runs after shared step 116
HOOKS[116] = () => {
$('cnSum').innerHTML=`<h3>What the sources agree on</h3><div><b>Mana</b>is a limit: a Dark or Demonic Rune on wowtbc.gg's list, Bestial Discipline and Efficiency in the talents</div><div><b>Agility</b>and ranged damage are the priorities for gear (Warcraft Tavern, Icy Veins)</div><div><b>Cooldowns together:</b> Rapid Fire, Bestial Wrath and on-use items (wowtbc.gg)</div>`;
};

// runs after shared step 119
HOOKS[119] = () => {
/* ---------- rotation tab ---------- */
{const L=(id,rows)=>$(id).innerHTML=rows.map(([k,t,n])=>`<li>${k.split(' ').map(tag).join(' ')}<b>${t}</b>${n?`<small>${n}</small>`:''}</li>`).join('');
 L('rotPre',[['DEF','Survive','Under 35% health and being hit, Feign Death ready: your pet keeps fighting.'],['MUL SS HAWK ARC','Have to move','Only instants: Multi-Shot on a pack, Serpent Sting, then Summon Hawk or Arcane Shot. Otherwise just move.'],['MEND','Mend Pet','Pet under half health and you can stand still.'],['MP','Mana Potion','Under 20% mana and it\'s ready. Off the GCD.']]);
 L('rotAoe',[['HM','Hunter\'s Mark','Before anything else.'],['PET','Send the pet','Its abilities on auto-cast.'],['IMM EXP','Pre-place a trap','Explosive under a pack, Immolation on one target that lives 10 s+.'],['AIM','Pre-cast Aimed Shot','It lands as the pull starts.']]);
 L('rotOpen',[['HM PET','Mark and pet','If either is missing and the fight has a while to go.'],['BW','Bestial Wrath','Ready, pet attacking, target lives 10 s+. Off the GCD.'],['RF','Rapid Fire','Ready, target lives 15 s+. Off the GCD.'],['SS','Serpent Sting','Whenever it has run out.']]);
 L('rotWin',[['HAWK','Summon Hawk','Fewer than 2 hawks, or the older one has under 6 s.'],['AIM','Aimed Shot','Ready (2 s cast; Auto Shot keeps firing).'],['ARC','Arcane Shot','Ready and both hawks have 6 s or more.'],['MUL EXP VOL','A pack','Multi-Shot instead of Aimed Shot, then Explosive Trap, then Volley with three or more enemies.'],['IMM','Immolation Trap','Nothing else is ready.'],['AA','Auto Shot','Stand still and let it work.']]);
}
};

const ICONS = iconData.icons;
return { ICONS, HOOKS, tag, NS, SP, COST, MELEE, RULE, ruleTx, decide, NUDGE, nudge, hintsFor, VARS, BOOL, MX, MY, DEF_ST, get ax() { return ax; }, set ax(v) { ax = v; }, CDMAX, EV_RATE, newFight, rateOf, sec, view, SC_B, SC_D, SC_W, DMG, simStep, advance, simNext, genState, CAT, catOf, descState, AGL, slot, BAR1, BAR2, GLY, DEB, debHTML, CDK, cdTimes, blockOf, paintBars, gcdSweep, floatText, ERR, fxAnswer, spellFx, renderPlates, SIT, renderHUD, renderHistory, showMini, tutorSteps, MAPN, showMiss, nextState, answer, showResults, renderMap, renderHints, WL, WIN, manaPath, renderWin, EFF, TREES, ORDER, LWHY, whyOf, LAD, PUR, REQ, OPT, get SBL() { return SBL; }, set SBL(v) { SBL = v; }, renderSB, ST, ORDTXT, RATE, ICOL, exItems, contrib, renderCmp, TIER, CONS, renderCons, SRC };
}
