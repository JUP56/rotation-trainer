import iconData from './icons.json';
import talentData from './talents.json';
import buildList from './builds.json';
import { loadTalents } from '../../core/talentBuild';
import { $, rnd, ch, pick, R, rr, sec, RM } from '../../core/util';
import type { FightState, SpecModule } from '../../engine/types';

/**
 * Retail Arcane Mage: everything the shared retail engine needs to know about this spec
 * (spells, priority rules, combat model, HUD pieces and tab content).
 * E is the engine API (see src/engine/trainer.js).
 */
export function defineArcane(V: string, E: any): SpecModule {
const { baseFight, ttdOf, coreStep, bolt, burst, nova, renderSAO, aura } = E;
const NS='ra'+V+'.';
/* Talents: the spells and procs the imported build has (everything, until a build is imported). */
const GATES: Record<string,string[]>={AM:['Arcane Missiles'],ORB:['Arcane Orb'],TOUCH:['Touch of the Magi'],SURGE:['Arcane Surge'],PB:['Prismatic Bolt']};
const TALENTS=loadTalents('arcane',talentData as any,buildList as any,'Sunfury',GATES,{AM:'Arcane Missiles',ORB:'Arcane Orb',TOUCH:'Touch of the Magi (Barrage → Touch macro)',SURGE:'Arcane Surge',PB:'Prismatic Bolt'});
const TS=TALENTS.set;
const known=(k:string)=>(GATES[k]||[]).every(n=>TS.has(n));
const SLIP=TS.has('Slipstream'),SOULOK=TS.has('Memory of Al\'ar'),HV=TS.has('High Voltage'),OBAR=TS.has('Orb Barrage'),AEC=TS.has('Aegwynn\'s Technique'),OPM=TS.has('Overpowered Missiles'),PBR=TS.active?TS.rank('Prismatic Bolt'):4;
const SP={
 AB:{n:'Arcane Blast',k:'1',c:'#c026d3',t:'#fff'}, AM:{n:'Arcane Missiles',k:'2',c:'#7c3aed',t:'#fff'},
 BAR:{n:'Arcane Barrage',k:'3',c:'#2563eb',t:'#fff'}, ORB:{n:'Arcane Orb',k:'4',c:'#0891b2',t:'#fff'},
 PB:{n:'Prismatic Bolt',k:'1',c:'#f472b6',t:'#1b1428'}, TOUCH:{n:'Barrage → Touch macro',k:'5',c:'#9333ea',t:'#fff'},
 SURGE:{n:'Arcane Surge',k:'6',c:'#e879f9',t:'#1b1428'}, AE:{n:'Arcane Explosion',k:'7',c:'#6366f1',t:'#fff'},
 TW:{n:'Time Warp',k:'Q',c:'#d97706',t:'#fff'},
 CS:{n:'Counterspell',k:'E',c:'#0284c7',t:'#fff'}, DEF:{n:'Survive: Prismatic Barrier + defensive',k:'R',c:'#94a3b8',t:'#1b1428'},
 MOVE:{n:'Just move (Shimmer)',k:'T',c:'#475569',t:'#fff'}
};
const CAST={AB:1.8,AM:2.0,BAR:1.1,ORB:1.1,PB:1.2,TOUCH:1.2,SURGE:2.0,AE:1.1,TW:0,CS:0,DEF:1.1,MOVE:1.5};
const CDMAX={ORB:20,TOUCH:45,SURGE:90,CS:25};
/** Arcane Surge seconds left under which Salvo is pooled for Arcane Soul. */
const POOL=6;
const RULE={
 def:'Health under 35% while you\'re taking damage: Prismatic Barrier (it absorbs and, with Merely a Setback, keeps a barrier effect going) plus a defensive such as Ice Block or Mirror Image. Damage can wait one GCD.',
 cs:'The enemy is casting and Counterspell is ready: interrupt it. It\'s off the global cooldown, and a landed cast in a key usually costs the group more than one cast of yours.',
 moveBar:'You have to move and your next press would be Blast, Prismatic Bolt or Surge, which all need you standing still. Barrage is instant and worth it with 12+ Salvo or 4 charges, so cast it on the move.',
 moveOrb:'You have to move and your next press would need you standing still: Arcane Orb is instant and rebuilds charges.',
 move:'You have to move and nothing instant is worth pressing: Shimmer or just move. (Missiles still works on the move thanks to Slipstream, but you have no Clearcasting.)',
 surge:'Arcane Surge is ready: use it, standing still. The opener is Surge → the Barrage → Touch macro → Arcane Missiles (top logs land Touch about 2 s after Surge). Pressing Surge on cooldown keeps it lined up with every second Touch of the Magi (90 s vs 45 s). Tip: put your on-use trinkets in the same macro as Surge. They are instant and off the global cooldown, so one press fires both trinkets and the spell, which is how SimC times them.',
 touch:'Use your Barrage → Touch macro: Arcane Barrage goes out and Touch of the Magi lands while it\'s in the air, so the Barrage is stored too. Touch then gives 4 charges and Clearcasting. Cast it as soon as Arcane Surge goes up (the opener), or between Surges at the 45 s mark. If Surge is less than 12 s away, hold Touch for it so the two stay synced.',
 am:'You have Clearcasting and fewer than 12 Arcane Salvo stacks: Arcane Missiles (Slipstream lets you channel it on the move). It hits up to 5 targets (7 with Overpowered Missiles), adds roughly 10–13 Salvo and builds Cumulative Power.',
 soul:'Arcane Soul is active: cast Arcane Barrage, every time, whatever your Salvo or Clearcasting. For these 4 s Barrage keeps your Salvo, adds 5 stacks and gives Clearcasting and 4 charges.',
 pb:'A Prismatic Bolt proc is up (your Blast button is Prismatic Bolt) and no Barrage rule applies: cast it, ahead of Orb and Blast, as SimC does.',
 ccBar:'You have 4 charges, Clearcasting and 12+ Salvo stacks: Barrage now to cash in the Salvo (and roll for Prismatic Bolt) before Missiles would push you toward the 25 cap.',
 cap:'Arcane Salvo is at 25, the cap, and you have 4 charges: Barrage now, or every stack you build next is wasted. (Exception: in the last 6 s of Arcane Surge you hold at 25 for Arcane Soul instead.)',
 aoeBar:'5+ targets, 4 charges, 12+ Salvo and Arcane Orb ready: Barrage now and rebuild charges with Orb.',
 orb:'Fewer than 3 Arcane Charges and Arcane Orb is ready: Orb rebuilds charges instantly and builds Salvo. Not when Touch of the Magi is ready, though: the Touch macro gives 4 charges by itself, so an Orb right before it is wasted.',
 oom:'You\'re out of mana, so you can\'t Blast: Arcane Barrage costs nothing. (The build takes neither Evocation nor Mana Adept, so Arcane Surge is your refill.)',
 pb8:'Prismatic Bolt is up and Cumulative Power is at 8 stacks: cast it now (Arcane Blast has turned into Prismatic Bolt). It hits the target and anything nearby, gives 4 charges and Clearcasting.',
 poolAM:'Arcane Surge is about to end, you have Clearcasting and 12 to 14 Salvo: Arcane Missiles (about +11 Salvo, so it lands near 25). The aim is 25 Salvo going into Arcane Soul, because Barrage is cast on every GCD in Soul and each Salvo stack adds to its damage. This comes from Jeff\'s own play and is not in the guides: try it in game before relying on it. Above 14 Salvo the Missiles would overflow the cap, so Blast instead.',
 poolAB:'Arcane Surge is about to end with 12+ Salvo (not moving, mana above 8): keep building with Blast instead of Barraging. (A habit from Jeff\'s play, not a guide rule.) Barrage now would reset Salvo to 0 just before Arcane Soul, where every GCD is a Barrage. Arrive in Soul as close to 25 stacks as you can.',
 poolHold:'Arcane Surge is about to end and Salvo is already 25: hold it. Cast Blast (more Salvo is wasted, but nothing is lost) and let Surge end, so Soul\'s Barrages start from the cap.',
 ab:'Nothing else applies: Arcane Blast, your filler in single target and AoE. It builds a charge and 2 Salvo.',
 abHold:'Arcane Blast. 12+ Salvo alone isn\'t a reason to Barrage: you Barrage at 12+ Salvo only with 4 charges plus Clearcasting, at 25 Salvo (with 4 charges), or on 5+ targets with Orb ready. Until then Blast keeps building: +2 Salvo and a charge, and a bigger Barrage later hits harder (3% per stack) and has more chances to proc Prismatic Bolt (2% per stack).'
};
function decide(o){
 const s={...o},mv=s.moving;
 if(s.hp<35&&s.hit) return['DEF','def'];
 if(s.cast&&s.cs) return['CS','cs'];
 if(s.soul>0) return['BAR','soul'];
 if(s.srT===0&&!(s.soul>0)&&!mv) return['SURGE','surge'];
 if(s.ts&&((s.surge>0)||(!(s.surge>0)&&s.srT>=12))&&s.ttd>=10) return['TOUCH','touch'];
 if(s.cc>0&&s.salvo<12) return['AM','am'];
 if(s.pb&&s.cpw>=8&&!mv) return['PB','pb8'];
 const pool=s.surge>0&&s.surge<=POOL&&!mv&&s.mana>=8;
 if(pool&&s.salvo>=25) return['AB','poolHold'];
 if(pool&&s.cc>0&&s.salvo<=14) return['AM','poolAM'];
 if(pool&&s.salvo>=12) return['AB','poolAB'];
 if(s.ch>=4&&s.cc>0&&s.salvo>=12) return['BAR','ccBar'];
 if(s.ch>=4&&s.salvo>=25) return['BAR','cap'];
 if(s.ch>=4&&s.targets>=5&&s.orb&&s.salvo>=12) return['BAR','aoeBar'];
 if(s.pb&&!mv) return['PB','pb'];
 if(s.orb&&s.ch<3&&!(s.ts&&s.ttd>=10)) return['ORB','orb'];
 if(mv){ if(s.salvo>=12||s.ch>=4) return['BAR','moveBar']; if(s.orb&&s.ch<4) return['ORB','moveOrb']; return['MOVE','move']; }
 if(s.mana<8) return['BAR','oom'];
 return['AB',s.salvo>=12?'abHold':'ab'];
}
const NUDGE={
 def:'Look at your health and the Situation row first.',cs:'The enemy is casting something, and you have an interrupt that\'s off the GCD.',
 moveBar:'You have to move, and your normal press needs a cast time. Which instant spender is worth it with your Salvo and charges?',
 moveOrb:'You have to move and Barrage isn\'t worth it yet. Which instant rebuilds charges?',move:'You have to move and nothing instant is worth casting.',
 surge:'Check your cooldowns: your biggest one is ready.',
 touch:'Your Barrage → Touch macro is ready. Check how long Arcane Surge has left, or how far away it is.',
 am:'The Clearcasting overlay is lit and your Salvo is still under 12.',soul:'Look at the outer overlay arcs: a Sunfury proc tells you exactly what to press.',
 pb:'Nothing above applies, so it\'s your filler. What has your filler turned into?',pb8:'Look at your buff bar: your Apex proc is up. Check Cumulative Power.',ccBar:'You have Clearcasting and 12+ Salvo. Check your charges too.',cap:'Look at your Salvo counter.',
 aoeBar:'Lots of targets, plenty of Salvo, and an instant charge builder is ready.',orb:'Look at your Arcane Charges and your cooldowns.',
 poolAM:'Arcane Surge is nearly over and you have Clearcasting. What helps you reach 25 Salvo before Arcane Soul?',poolAB:'Arcane Surge is nearly over and your Salvo is 12 or more. Is it time to cash it in?',poolHold:'Arcane Surge is nearly over and your Salvo is already at the cap.',
 oom:'You\'re out of mana. Which spell costs nothing?',ab:'Nothing special applies. What\'s your filler?',abHold:'Is there a reason to cash in that Salvo yet: Clearcasting, 25 stacks, or 5+ targets with Orb ready?'
};
function hintsFor(s){
 const[,rule]=decide(s);const H=[];
 H.push(s.hp<35&&s.hit?'Start with the Situation row and your health bar. Is it safe to keep casting?':s.cast?'Look at the Situation row: the enemy is casting.':s.moving?'Look at the Situation row: you have to move, so only instants work.':'You\'re safe, standing still and nothing needs interrupting: this is a normal rotation decision.');
 H.push(`Cooldowns: Arcane Surge ${s.srT===0?'ready':s.srT+' s'}, Touch of the Magi ${s.ts?'ready':'on cooldown'}, Arcane Orb ${s.orb?'ready':'on cooldown'}.`);
 H.push(`Buffs: Clearcasting ${s.cc||'none'}, Prismatic Bolt ${s.pb?'ready':'no'}, Cumulative Power ${s.cpw||0}, Arcane Soul ${s.soul?s.soul+' s':'no'}. Salvo ${s.salvo}/25, charges ${s.ch}/4.`);
 H.push(E.nudge(rule));return H;
}
const VARS={
 salvo:{l:'Arcane Salvo',v:[0,4,8,11,12,15,19,20,24,25]},
 ch:{l:'Arcane Charges',v:[4,3,2,1,0]},
 cc:{l:'Clearcasting stacks',v:[0,1,2,3]},
 mana:{l:'Mana %',v:[100,80,60,40,20,10,7,5,0]},
 srT:{l:'Arcane Surge ready in (s)',v:[0,5,10,12,20,45,90]},
 soul:{l:'Arcane Soul (s)',v:[0,1,2,3,4]},
 surge:{l:'Arcane Surge active (s)',v:[0,3,6,10,13,14,15]},
 cpw:{l:'Cumulative Power (4pc)',v:[0,2,4,6,8]},
 targets:{l:'Enemies',v:[1,2,3,4,5,6,8]},
 ttd:{l:'Target lives (s)',v:[4,8,10,15,30,90]},
 hp:{l:'Health %',v:[100,80,60,40,30,20]}
};
const BOOL={pb:'Prismatic Bolt proc',ts:'Touch of the Magi ready',orb:'Arcane Orb ready',cs:'Counterspell ready',moving:'Must move',hit:'Taking damage',cast:'Enemy casting'};
const MX='salvo',MY='ch';
const DEF_ST={salvo:8,ch:3,cc:0,mana:80,srT:45,soul:0,surge:0,cpw:0,targets:1,ttd:90,hp:90,pb:false,ts:false,orb:true,lust:false,cs:true,moving:false,hit:false,cast:false};
/* ---------- Arcane combat model ---------- */
function newFight(focus){
 const f=baseFight(focus);
 f.log='Pull. Opener: Arcane Surge, then Arcane Missiles, then the Barrage → Touch macro.';
 const x: FightState={hp:100,mana:100,ch:0,salvo:0,cc:0,pb:false,cpw:0,soul:0,surge:0,haste:0,lust:true,touchT:0,touchS:0,
  moving:false,hit:false,cast:false,cd:{ORB:known('ORB')?0:1e9,TOUCH:known('TOUCH')?0:1e9,SURGE:known('SURGE')?0:1e9,CS:0}};
 x.mobs=f.mobs0;delete f.mobs0;x.targets=x.mobs.length;f.x=x;return f;
}
function onTargetDeath(f,notes){const x=f.x;if(x.touchT>0){notes.push('Touch of the Magi\'s target died before it detonated');x.touchT=0;x.touchS=0}}
function onNewPack(f,notes){}
function view(f){const x=f.x;
 return{salvo:Math.round(x.salvo),ch:x.ch,cc:x.cc,mana:Math.floor(x.mana),srT:known('SURGE')?sec(x.cd.SURGE):999,soul:sec(x.soul),surge:sec(x.surge),cpw:x.cpw,targets:x.targets,ttd:ttdOf(f),hp:Math.round(x.hp),
 pb:x.pb,op:!!x.op,ts:x.cd.TOUCH<=0,orb:x.cd.ORB<=0,lust:x.lust,cs:x.cd.CS<=0,moving:x.moving,hit:x.hit,cast:x.cast,touch:sec(x.touchT),
 cdT:Object.fromEntries(Object.entries(x.cd as Record<string, number>).map(([k,v])=>[k,Math.max(0,v)])),fid:f.id,mobs:x.mobs.map(m=>({...m,hp:Math.max(3,Math.round(m.hp))}))}}
const INSTANT=['BAR','ORB','TOUCH','TW','CS','AE','MOVE','DEF'].concat(SLIP?['AM']:[]);
function simStep(f,a,rule){
 const x=f.x,notes=[],n=x.mobs.length;
 const hs=1+(x.haste>0?.3:0)+(x.surge>0?.1:0);
 let dt=CAST[a]/hs;if(['TW','CS'].includes(a))dt=0;
 if(CDMAX[a])x.cd[a]=CDMAX[a];
 let st=0,aoe=0,cap=99;
 const gainCC=(src?)=>{if(!known('AM'))return;x.cc=Math.min(3,x.cc+1);notes.push('Clearcasting'+(src?' ('+src+')':''));if(OPM&&R()<.25){x.op=true;notes.push('Overpowered Missiles procced')}};
 const spendBar=()=>{const sv=x.salvo,c=x.ch;st=(1+.35*c+.06*sv)*(1+.08*Math.min(c,n-1));aoe=st*.4;cap=c;
  if(x.soul>0&&SOULOK){x.salvo=Math.min(25,x.salvo+5);x.ch=4;notes.push('Arcane Soul: Barrage keeps your Salvo, adds 5, and gives Clearcasting and 4 charges');gainCC('Arcane Soul');return}
  const p=Math.min(.95,.02*sv*PBR/4);if(!x.pb&&R()<p){x.pb=true;notes.push('Prismatic Bolt procced')}
  x.salvo=0;x.ch=0;if(OBAR&&R()<Math.min(.95,.04*sv)){x.ch=Math.min(4,2+n);aoe+=.9;notes.push('Orb Barrage launched a free Arcane Orb')}};
 if(a==='AB'){x.mana-=2+1.2*x.ch;x.ch=Math.min(4,x.ch+1);x.salvo=Math.min(25,x.salvo+2);st=1+.25*x.ch}
 if(a==='AM'){{let g=0;for(let w=0;w<8;w++)if(R()<.5)g++;if(HV&&g&&x.ch<4){x.ch=Math.min(4,x.ch+g);notes.push('High Voltage: +'+g+' Arcane Charge'+(g>1?'s':''))}}x.cc=Math.max(0,x.cc-1);const op=x.op;x.op=false;x.salvo=op?25:Math.min(25,x.salvo+8+Math.round(rr(2,5)));x.cpw=Math.min(8,x.cpw+8);st=2.6*(op?2:1);if(n>1){aoe=st*.5;cap=op?6:4}if(op)notes.push('Overpowered Missiles: hits up to 7 targets and maxes your Salvo')}
 if(a==='BAR')spendBar();
 if(a==='ORB'){x.ch=Math.min(4,x.ch+2+n);x.salvo=Math.min(25,x.salvo+1);st=.9;aoe=.9}
 if(a==='PB'){x.pb=false;st=3.4*(1+.03*x.cpw);aoe=2.6*(1+.03*x.cpw);cap=5;x.cpw=0;x.ch=4;x.salvo=Math.min(25,x.salvo+4);gainCC('Prismatic Bolt')}
 if(a==='TOUCH'){spendBar();x.ch=4;x.touchT=12;x.touchS=0;notes.push('Barrage → Touch macro: Barrage in the air, Touch of the Magi storing damage · 4 charges');if(AEC)gainCC('Aegwynn\'s Technique')}
 if(a==='SURGE'){x.mana=0;x.surge=15+dt;st=2.5;aoe=2.5;cap=5;notes.push('the Arcane Phoenix joins you');gainCC('Arcane Surge')}
 if(a==='AE'){x.mana-=3;st=.45;aoe=.45;if(n>1)x.ch=Math.min(4,x.ch+1)}
 if(a==='TW'){x.lust=false;x.haste=40;notes.push('Time Warp: +30% haste for the group')}
 if(a==='CS'){if(x.cast)notes.push('interrupted');x.cast=false}
 if(a==='DEF'){x.hit=false}
 if(['AB','BAR','ORB','PB','AM','AE','SURGE','TOUCH'].includes(a)&&R()<.25)gainCC();
 if(a==='AM'&&R()<.025)gainCC('Pyrocosm Meteorite');
 if(a==='MOVE'||INSTANT.includes(a))x.moving=false;
 x.mana=Math.max(0,x.mana);
 if(dt>0){
  if(x.surge>0){st+=.5*dt;aoe+=.35*dt}
  if(x.touchT>0){x.touchS+=st*.25;x.touchT-=dt;if(x.touchT<=0){x.touchT=0;st+=x.touchS;{const sp=x.touchS*.3;x.mobs.slice(1).forEach(m=>m.hp-=sp*.32/(m.k||1))}notes.push('Touch of the Magi detonated');x.touchS=0}}
  x.mana=Math.min(100,x.mana+(x.surge>0?6:1.2)*dt);
  const sEnd=x.surge>0&&x.surge-dt<=0;x.surge=Math.max(0,x.surge-dt);if(sEnd&&SOULOK){x.soul=4;notes.push('Arcane Surge ended: Arcane Soul')}else x.soul=Math.max(0,x.soul-dt);
  x.haste=Math.max(0,x.haste-dt);for(const k in x.cd)x.cd[k]-=dt;
 }
 coreStep(f,a,dt,st,aoe,cap,notes,{instant:INSTANT.includes(a)});
}
/** Random practice states only offer what the build has. */
function genState(){const s=genState0();
 if(!known('ORB'))s.orb=false;if(!known('TOUCH'))s.ts=false;if(!known('SURGE')){s.srT=999;s.surge=0}if(!known('AM')){s.cc=0;s.op=false}if(!known('PB')){s.pb=false;s.cpw=0}if(!SOULOK)s.soul=0;
 return s}
function genState0(){const s: Record<string, any>={...DEF_ST};
 s.salvo=pick([0,3,8,11,12,15,20,24,25]);s.ch=rnd(0,4);s.cc=ch(.35)?rnd(1,3):0;s.mana=ch(.12)?pick([0,3,6]):pick([30,60,80,100]);
 s.srT=ch(.15)?0:pick([5,10,14,30,60,85]);s.soul=ch(.12)?rnd(1,4):0;s.surge=ch(.2)?rnd(1,15):0;s.cpw=pick([0,0,6,8]);s.targets=ch(.5)?1:(ch(.6)?5:rnd(2,3));s.ttd=pick([5,9,15,30,90]);
 s.hp=ch(.15)?pick([15,25,30]):pick([50,70,90]);s.pb=ch(.25);s.op=s.cc>0&&ch(.25);s.ts=ch(.35);s.orb=ch(.5);s.lust=ch(.1)&&s.surge>0;s.cs=ch(.6);s.moving=ch(.1);s.hit=ch(.25);s.cast=ch(.1);return s}
const CAT={
 safe:{n:'Survival, movement and interrupts',r:['def','cs','moveBar','moveOrb','move'],f:V==='m'?'big':'adds',tip:'Health and the Situation row first. Interrupt with Counterspell (off the GCD). On the move, only instants: Barrage if it\'s worth it, otherwise Orb.'},
 cds:{n:'Arcane Surge and the Touch macro',r:['surge','touch'],f:V==='m'?'mboss':'boss',tip:'Surge on cooldown (standing still). Opener: Surge → Barrage → Touch macro → Missiles. Then the macro again every 45 s, right after each Surge or between Surges, holding it if Surge is under 12 s away so the two stay synced.'},
 procs:{n:'Clearcasting, Prismatic Bolt and Soul',r:['am','soul','pb8','pb','poolAM','ccBar'],f:V==='m'?'mboss':'boss',tip:'Clearcasting under 12 Salvo: Missiles. Arcane Soul: Barrage. Prismatic Bolt as soon as it procs. Clearcasting at 12+ Salvo: Barrage first.'},
 salvo:{n:'Salvo, charges and filler',r:['poolHold','poolAB','cap','aoeBar','orb','ab','abHold'],f:V==='m'?'pack':'cleave',tip:'Barrage at 25 Salvo. On 5+ targets, Barrage at 12+ Salvo when Orb is ready. Orb under 3 charges, unless Touch of the Magi is ready (Touch gives 4 charges itself). Otherwise Arcane Blast (it turns into Prismatic Bolt when that procs).'},
 mana:{n:'Mana',r:['oom'],f:V==='m'?'pack':'boss',tip:'Out of mana: Arcane Barrage costs nothing. The build takes neither Evocation nor Mana Adept; Arcane Surge is the refill.'}
};
function descState(s){const a=[];
 a.push(`${s.targets} ${s.targets===1?'enemy':'enemies'} (target lives ~${s.ttd} s)`,`${s.ch} charge${s.ch===1?'':'s'}`,`Salvo ${s.salvo}`,`mana ${s.mana}%`);
 if(s.cc)a.push(`Clearcasting ×${s.cc}`);if(s.pb)a.push('Prismatic Bolt proc');if(s.soul)a.push(`Arcane Soul ${s.soul} s`);if(s.surge)a.push(`Surge ${s.surge} s`);if(s.cpw)a.push(`Cumulative Power ${s.cpw}`);
 if(s.hp<50)a.push(`health ${s.hp}%`);if(s.moving)a.push('must move');if(s.hit)a.push('taking damage');if(s.cast)a.push('enemy casting');
 const r=[s.srT===0&&'Arcane Surge',s.ts&&'Touch of the Magi',s.orb&&'Arcane Orb',s.lust&&'Time Warp',s.cs&&'Counterspell'].filter(Boolean);
 a.push(r.length?'ready: '+r.join(', '):'nothing off cooldown');return a.join(' · ');}
const AGL={
 AB:'<circle cx="20" cy="20" r="6.5" fill="#fff"/><circle cx="20" cy="20" r="11" fill="none" stroke="#fff" stroke-width="2" opacity=".75"/><g stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M20 3v4M20 33v4M3 20h4M33 20h4M8 8l3 3M29 29l3 3M32 8l-3 3M11 29l-3 3"/></g>', AM:'<g fill="#fff"><path d="M30 8l4-2-2 4-6 6-2-2z"/><path d="M24 20l4-2-2 4-6 6-2-2z"/><path d="M18 32l4-2-2 4-6 6-2-2z" transform="translate(-6 -6)"/></g><g stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".5"><path d="M24 14L12 26M18 26L8 36M30 8L18 20"/></g>', AE:'<circle cx="20" cy="20" r="4" fill="#fff"/><circle cx="20" cy="20" r="10" fill="none" stroke="#fff" stroke-width="2.4"/><circle cx="20" cy="20" r="16" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 3" opacity=".8"/>', SURGE:'<g fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 33l10-8 10 8"/><path d="M10 24l10-8 10 8" opacity=".85"/><path d="M10 15l10-8 10 8" opacity=".7"/></g>', DEF:'<path d="M20 4l13 5v9c0 9-6 15-13 18C13 33 7 27 7 18V9z" fill="#fff" opacity=".95"/><path d="M20 9l8 3v6c0 6-4 10-8 12" fill="none" stroke="#475569" stroke-width="2" opacity=".6"/>', MOVE:'<g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M14 20h20M26 12l8 8-8 8"/><path d="M5 14h7M3 20h6M5 26h7" opacity=".6"/></g>',
 BAR:'<g fill="#fff"><path d="M6 30l14-6-3 3 17-13-14 6 3-3z"/><path d="M6 21l12-5-2 2 14-10-12 5 2-2z" opacity=".75"/><path d="M8 37l11-4-2 2 12-8-11 4 2-2z" opacity=".55"/></g>',
 ORB:'<circle cx="20" cy="20" r="8" fill="#fff"/><circle cx="20" cy="20" r="13.5" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="5 4"/><path d="M6 10l4 2M34 30l-4-2M33 8l-3 3M7 32l3-3" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>',
 PB:'<path d="M20 5L33 29H7z" fill="#fff" opacity=".95"/><path d="M20 5L26 29" stroke="#f472b6" stroke-width="1.5"/><path d="M27 22l11 4M27 24l11 7M27 26l10 10" stroke-width="2.4" stroke-linecap="round" stroke="#fde68a"/><path d="M27 24l11 7" stroke="#67e8f9" stroke-width="2.4" stroke-linecap="round"/><path d="M2 18l14 6" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>',
 TOUCH:'<path d="M14 34V18a2.5 2.5 0 0 1 5 0v-6a2.5 2.5 0 0 1 5 0v4a2.5 2.5 0 0 1 5 0v4a2.5 2.5 0 0 1 4 1v7c0 5-4 8-9 8h-3c-4 0-7-3-7-6z" fill="#fff"/><circle cx="12" cy="10" r="5.5" fill="none" stroke="#f0abfc" stroke-width="2"/><path d="M12 6.5v7M8.5 10h7" stroke="#f0abfc" stroke-width="1.6"/>',
 TW:'<circle cx="20" cy="21" r="13" fill="none" stroke="#fff" stroke-width="3"/><path d="M20 12v9l6 4" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M14 4h12" stroke="#fde68a" stroke-width="3" stroke-linecap="round"/><path d="M4 14c-2 6 0 12 4 16M36 14c2 6 0 12-4 16" stroke="#fde68a" stroke-width="2" fill="none" opacity=".8"/>',
 CS:'<circle cx="20" cy="20" r="13" fill="none" stroke="#fff" stroke-width="3.2"/><path d="M11 29L29 11" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/><path d="M15 16l5-6 5 6" stroke="#bae6fd" stroke-width="2" fill="none"/>'
};
const BAR1=['AB','AM','BAR','ORB','TOUCH','SURGE','AE'].filter(known),BAR2=['CS','TW','DEF','MOVE'];
const GLY={ 
 pb:AGL.PB,
 surge:AGL.SURGE, cpw:'<g fill="#fff"><rect x="8" y="26" width="5" height="8" rx="1"/><rect x="15" y="20" width="5" height="14" rx="1"/><rect x="22" y="14" width="5" height="20" rx="1"/><rect x="29" y="8" width="5" height="26" rx="1"/></g>',
 touch:AGL.TOUCH, salvo:AGL.BAR
};
const DEB=[['touch','#f0abfc','#581c87','Touch of the Magi','touch']];
const CDK={ORB:'orb',TOUCH:'ts',CS:'cs'};
const CDMAP=k=>k==='SURGE'?'srT':null;
function cdTimes(){return{ORB:1+R()*18,TOUCH:2+R()*40,SURGE:2+R()*80,CS:1+R()*20}}
function onCd(k,s){if(k==='SURGE')return s.srT>0;return CDK[k]?!s[CDK[k]]:false}
function blockOf(k,s){
 if(onCd(k,s))return'cd';
 if(s.moving&&['AB','PB','SURGE'].concat(SLIP?[]:['AM']).includes(k))return'moving';
 if(k==='AM'&&!s.cc)return'proc';if(k==='PB'&&!s.pb)return'proc';if(k==='TW'&&!s.lust)return'used';
 if(s.mana<3&&['AB','AE','AM'].includes(k)&&k!=='AM')return'mana';
 return'';}
const glowOf=(k,s)=>(k==='AM'&&s.cc>0)||(k==='PB'&&s.pb)||(k==='BAR'&&s.soul>0)||(k==='CS'&&s.cast&&s.cs);
const ERR={cd:'Spell is not ready yet',moving:'Can\'t do that while moving',proc:'You can\'t cast that yet',used:'Time Warp has already been used',mana:'Not enough mana'};
const NOGCD=['TW','CS'];
function spellFx(a){
 if(RM.matches)return;const all=[...document.querySelectorAll('#pips .np:not(.dying)')],tg=all.find(e=>e.classList.contains('tgt'))||all[0],plates=tg?[tg,...all.filter(e=>e!==tg)]:[];if(!plates.length)return;
 const t=plates[0],o=plates.slice(1,6);
 ({AB:()=>bolt('arc',t,420,0,()=>burst(t,'b-arc')),
   AM:()=>{const k=(typeof E.cur!=='undefined'&&E.cur&&E.cur.op)?7:5,tg=plates.slice(0,k);nova('mvolley');
     [0,200,400,600,800].forEach((d,w)=>tg.forEach((p,i)=>[0,40,80].forEach((e,j)=>bolt('misv',p,300,d+e+i*25,()=>{if(j===2)burst(p,'b-arc sm',0,w===4&&i===0)}))))},
   BAR:()=>[t,...o].forEach((p,i)=>[0,90,180].forEach(d=>bolt('bar',p,300,d+i*60,()=>d===180&&burst(p,'b-arc',0,i===0)))),
   ORB:()=>{bolt('orb',t,700,0,()=>{[t,...plates.slice(1)].forEach((p,i)=>burst(p,'b-arc',i*60,false))})},
   PB:()=>bolt('prism',t,380,0,()=>{burst(t,'b-prism');o.forEach((p,i)=>burst(p,'b-prism sm',80+i*60,false))}),
   TOUCH:()=>burst(t,'b-mark',0,false),
   SURGE:()=>{nova();[t,...o].forEach((p,i)=>burst(p,'b-arc',120+i*70))},
   AE:()=>{nova();plates.forEach((p,i)=>burst(p,'b-arc sm',60+i*40,false))},
   CS:()=>burst(t,'b-kick')}[a]||(()=>{}))();
}
function morph(s){const k=s.pb?'PB':'AB',b=$('slot-AB')||$('slot-PB');if(!b||b.dataset.a===k)return;const t=document.createElement('div');t.innerHTML=E.slot([k,SP[k]]);b.replaceWith(t.firstElementChild)}
function mapAct(a,s){return a==='AB'&&s&&s.pb?'PB':a}
function renderRes(s,same){
 $('mpI').style.width=s.mana+'%';$('mpT').textContent=`${s.mana}%`;$('mpBar').title=`Mana ${s.mana}%`;
 const was=same?E.lastHud.ch:s.ch;
 $('cpRow').innerHTML=Array.from({length:4},(_,i)=>`<i class="arc${i<s.ch?' on':''}${i<s.ch&&i>=was?' gain':''}${i>=s.ch&&i<was?' spent':''}"></i>`).join('');$('cpRow').title=`${s.ch} Arcane Charge${s.ch===1?'':'s'}`;
 $('cpRow').classList.toggle('full',s.ch===4);
 $('salvo').innerHTML=`<span class="lbl2">Salvo</span><span class="sv"><i style="width:${s.salvo/25*100}%"></i><em style="left:48%"></em></span><b>${s.salvo}</b>`;$('salvo').classList.toggle('cap',s.salvo>=25);$('salvo').title=`Arcane Salvo ${s.salvo} of 25 (mark at 12)`;
 renderSAO([{at:'inner',on:s.cc>0,id:'cc',c1:'#fbcfe8',c2:'#c026d3',label:'Clearcasting',n:s.cc},{at:'outer',on:s.soul>0,id:'soul',c1:'#fdf4ff',c2:'#e879f9',label:`Arcane Soul ${s.soul}s`},{at:'top',on:s.op,id:'op',c1:'#f5d0fe',c2:'#a21caf',label:'Overpowered Missiles'}]);
 $('auras').innerHTML=aura(s.pb,'pb','#fbcfe8','#9d174d','Prismatic Bolt','')+aura(s.surge>0,'surge','#f5d0fe','#86198f','Arcane Surge',s.surge?s.surge+'s':'')+aura(s.salvo>0,'salvo','#bfdbfe','#1e40af','Arcane Salvo',s.salvo+'/25',s.salvo)+aura(s.cpw>0,'cpw','#bae6fd','#075985','Cumulative Power','',s.cpw);
 const sit=(on,ic,c,yes,no)=>`<div class="sit${on?' on':''}" data-ic="${ic}" style="--sc:${c}">${E.SIT[ic]}<span>${on?yes:no}</span></div>`;
 $('chips').innerHTML=sit(s.moving,'move','#2563eb','MUST MOVE','Standing still')+sit(s.hit,'hit','#dc2626','TAKING DAMAGE','Not being hit')+sit(s.cast,'cast','#7c3aed','ENEMY CASTING','No cast to interrupt');
}
function tutorSteps(o){
 const s={...o},L=[];
 const add=(area,q,a,mk,act?)=>L.push({area,q,a,mk,act});
 const chk=(ok,act,area,need,miss,lab)=>{if(!known(act))return false;add(area,lab||`${SP[act].n}?`,ok?`Yes: ${need}.`:`Not this one: ${miss.filter(Boolean).join(', ')}.`,ok?'y':'n',ok?act:null);return ok};
 const danger=s.hp<35&&s.hit;
 add(['hpBar','chips'],'Are you in danger?',`Health ${s.hp}%, ${s.hit?'taking damage':'not being hit'}. `+(danger?'Under 35% while being hit: defensive first.':'Not under 35% while being hit, so keep going.'),danger?'y':'n',danger?'DEF':null);if(danger)return L;
 const csOk=s.cast&&s.cs;
 add(['chips','slot-CS'],'Does anything need interrupting?',!s.cast?'No: nothing is casting.':csOk?'Yes: an enemy is casting and Counterspell is ready (off the GCD).':'An enemy is casting, but Counterspell is on cooldown. Carry on.',csOk?'y':s.cast?'n':'i',csOk?'CS':null);if(csOk)return L;
 const mv=s.moving;
 add(['chips'],'Do you have to move?',mv?'Yes: Blast, Prismatic Bolt and Surge need you standing still. Missiles works on the move (Slipstream), and so does anything instant.':'No: you can cast anything.',mv?'y':'n');
 if(chk(s.soul>0,'BAR',['sao'],'Arcane Soul is active: Barrage every time, whatever your Salvo',['no Arcane Soul'],'Arcane Soul up?'))return L;
 if(chk(s.srT===0&&!(s.soul>0)&&!mv,'SURGE',['slot-SURGE'],'it\'s ready: press it on cooldown',[s.srT>0&&`Arcane Surge is ${s.srT} s away`,s.srT===0&&s.soul>0&&'Arcane Soul is active, so spend it first',s.srT===0&&!(s.soul>0)&&mv&&'it has a cast time and you\'re moving'],'Arcane Surge?'))return L;
 {const tw=(s.surge>0)||(!(s.surge>0)&&s.srT>=12);if(chk(s.ts&&tw&&s.ttd>=10,'TOUCH',['slot-TOUCH','auras','ttdB'],s.surge>0?'it\'s ready and Arcane Surge is up: cast it right away, Barrage goes out and Touch lands while it\'s in the air':'it\'s ready and Surge is 12 s or more away (the 45 s Touch between Surges)',[!s.ts&&'Touch of the Magi is on cooldown',s.ts&&!(s.surge>0)&&s.srT<12&&`Arcane Surge is only ${s.srT} s away, so hold it for Surge to keep them synced`,s.ts&&tw&&s.ttd<10&&`the target dies in ~${s.ttd} s, before Touch would detonate`],'Barrage → Touch macro?'))return L}
 if(chk(s.cc>0&&s.salvo<12,'AM',['sao','salvo'],'Clearcasting and under 12 Salvo'+(mv?' (Slipstream: fine on the move)':''),[!s.cc&&'no Clearcasting',s.cc>0&&`Salvo is already ${s.salvo}`],'Arcane Missiles?'))return L;
 if(chk(s.pb&&s.cpw>=8&&!mv,'PB',['auras','slot-PB'],'the proc is up and Cumulative Power is at 8',[!s.pb&&'no Prismatic Bolt proc',s.pb&&s.cpw<8&&`Cumulative Power is ${s.cpw||0}, not 8`,s.pb&&s.cpw>=8&&mv&&'it has a cast time and you\'re moving'],'Prismatic Bolt at 8 Cumulative Power?'))return L;
 {const pool=s.surge>0&&s.surge<=POOL&&!mv&&s.mana>=8;
  add(['auras','salvo'],'Is Surge about to end?',s.surge>0?(s.surge>POOL?`${s.surge} s left, so keep going normally.`:pool?`Yes: ${s.surge} s left. Pool Salvo for Arcane Soul.`:`${s.surge} s left, but ${mv?'you have to move':'mana is almost out'}, so the normal rules apply.`):'Surge isn\'t running.',pool?'y':'i');
  if(pool&&chk(s.salvo>=25,'AB',['salvo'],'Salvo is at 25: hold it into Soul (Blast, don\'t Barrage)',[`Salvo is ${s.salvo}`],'Already at 25?'))return L;
  if(pool&&chk(s.cc>0&&s.salvo<=14,'AM',['sao','salvo'],'Clearcasting at 12 to 14 Salvo: Missiles adds ~11, landing near 25',[!s.cc&&'no Clearcasting',s.cc>0&&`${s.salvo} Salvo would overflow the cap`],'Pool with Missiles?'))return L;
  if(pool&&chk(s.salvo>=12,'AB',['salvo'],`${s.salvo} Salvo: keep Blasting, Barrage in Soul`,[`only ${s.salvo} Salvo, the normal rules apply`],'Pool with Blast?'))return L}
 if(chk(s.ch>=4&&s.cc>0&&s.salvo>=12,'BAR',['sao','salvo','cpRow'],'4 charges, Clearcasting and 12+ Salvo: cash the Salvo in first',[s.ch<4&&`only ${s.ch} charges`,!s.cc&&'no Clearcasting',s.cc>0&&s.salvo<12&&`Salvo is ${s.salvo}`],'Barrage before Missiles?'))return L;
 if(chk(s.ch>=4&&s.salvo>=25,'BAR',['salvo','cpRow'],'Salvo is capped at 25 and you have 4 charges',[s.salvo<25&&`Salvo is ${s.salvo}`,s.salvo>=25&&s.ch<4&&`only ${s.ch} charges: build them first`],'Salvo capped?'))return L;
 if(chk(s.ch>=4&&s.targets>=5&&s.orb&&s.salvo>=12,'BAR',['tgtL','salvo','slot-ORB'],'5+ targets, 4 charges, 12+ Salvo and Orb ready to rebuild',[s.ch<4&&`only ${s.ch} charges`,s.targets<5&&`${s.targets} target${s.targets>1?'s':''}, not 5+`,s.targets>=5&&!s.orb&&'Orb isn\'t ready',s.targets>=5&&s.orb&&s.salvo<12&&`Salvo is only ${s.salvo}`],'AoE Barrage?'))return L;
 if(chk(s.pb&&!mv,'PB',['slot-PB','auras'],'Arcane Blast has turned into Prismatic Bolt: cast it (SimC puts it ahead of Orb)',[!s.pb&&'no Prismatic Bolt proc',s.pb&&mv&&'it has a cast time and you\'re moving'],'Prismatic Bolt?'))return L;
 if(chk(s.orb&&s.ch<3&&!(s.ts&&s.ttd>=10),'ORB',['slot-ORB','cpRow'],'under 3 charges and Orb is ready',[!s.orb&&'Arcane Orb is on cooldown',s.orb&&s.ch<3&&s.ts&&s.ttd>=10&&'Touch of the Magi is ready and gives 4 charges by itself, so Orb would be wasted',s.orb&&s.ch>=3&&`you have ${s.ch} charges`],'Arcane Orb?'))return L;
 if(mv){
  if(chk(s.salvo>=12||s.ch>=4,'BAR',['salvo','cpRow'],'Blast needs you still, and Barrage is instant and worth it',[`Salvo ${s.salvo} and ${s.ch} charges`],'Barrage on the move?'))return L;
  if(chk(s.orb&&s.ch<4,'ORB',['slot-ORB','cpRow'],'Orb is instant and rebuilds charges',[!s.orb&&'Arcane Orb is on cooldown',s.orb&&s.ch>=4&&'you already have 4 charges'],'Arcane Orb on the move?'))return L;
  chk(true,'MOVE',['chips'],'nothing instant is worth casting, so just move',[],'Otherwise?');return L;
 }
 add(['mpBar'],'Do you have mana?',s.mana<8?`No: ${s.mana}%.`:`Yes: ${s.mana}%.`,s.mana<8?'n':'y');
 if(s.mana<8){chk(true,'BAR',['mpBar'],'you can\'t Blast, and Barrage costs nothing',[],'Arcane Barrage?');return L}
 chk(true,'AB',['cpRow','salvo'],s.salvo>=12?`your filler. ${s.salvo} Salvo doesn\'t make you Barrage on its own: that needs 4 charges plus Clearcasting, 25 Salvo or 5+ targets with Orb ready, so keep building`:'your filler, building a charge and Salvo',[],'Otherwise?');return L;
}
/* ---------- Arcane (retail) tab content ---------- */
const CLS={
 cls:'Mage',col:'#3FC7EB',
 title:'Arcane Mage Rotation Trainer',
 sub:V==='m'?'World of Warcraft: Midnight · patch 12.1.7 · Wowhead\'s Sunfury Mythic+ build':'World of Warcraft: Midnight · patch 12.1.7 · Wowhead\'s Sunfury raid build',
 tag:`<b>Sunfury</b> · ${V==='m'?'Mythic+':'Raid'} · Prismatic Bolt apex`,
 res:'Mana',winTab:'Arcane Surge Window'
};
const TUT={
 read:[
  ['Health, mana and Arcane Charges','Health (green) sits above mana (blue), centered under your buff bar. Your four Arcane Charges are the pips under the mana bar, and next to them the <b>Salvo</b> meter counts Arcane Salvo from 0 to 25, with a notch at 12, the number most of the rules care about.'],
  ['Proc overlays','Like the game\'s spell alerts, procs light up as art around your bars instead of buff icons. Inner arcs on both sides: <b>Clearcasting</b>, with a rune on the arcs for each stack (up to 3). Outer arcs: <b>Arcane Soul</b> (Sunfury, a few seconds after Arcane Surge ends). The dome on top: <b>Overpowered Missiles</b> (your next Missiles hits 7 targets and maxes Salvo). The label above the bars names what\'s lit.'],
  ['Your buffs','Above your health bar: <b>Prismatic Bolt</b> (your Apex proc: Arcane Blast turns into it), <b>Arcane Surge</b> with its timer, <b>Arcane Salvo</b> (stacks to 25) and <b>Cumulative Power</b> from the 4-piece. Faded means you don\'t have it.'],
  ['Your target','Each enemy gets a nameplate across the top; your target has a gold arrow and shows <b>Touch of the Magi</b> while it\'s storing damage. The badge on the right estimates how long the target will live, which matters for Touch.'],
  ['Cooldowns and procs','Shown on the action bar like the in-game Cooldown Manager: a sweep and countdown on cooldowns, a gold flash when one comes back, and a glow on Missiles (Clearcasting), Prismatic Bolt and Barrage (Arcane Soul).'],
  ['Situation','Must move, Taking damage and Enemy casting. When you must move, Arcane Blast, Prismatic Bolt and Arcane Surge fail; Missiles still works on the move thanks to Slipstream, and everything else is instant.']
 ],
 order:'The trainer\'s answers follow the Sunfury priority list (check it from the top after every cast), with survival, interrupts and your Surge / Touch macro cooldowns checked first.'
};
const LAD=[
 ['#94a3b8','Health under 35% and taking damage?',['DEF'],'defensive first'],
 ['#0284c7','Enemy casting and Counterspell ready?',['CS'],'interrupt (off the GCD)'],
 ['#c026d3','Cooldowns',['SURGE','TOUCH'],'Surge on cooldown · Barrage → Touch macro at right after Surge, or every 45 s between Surges · hold Touch if Surge is under 12 s away'],
 ['#7c3aed','1–3',['AM','BAR','PB'],'Missiles: Clearcasting under 12 Salvo · Barrage: Arcane Soul · Prismatic Bolt: 8 Cumulative Power'],
 ['#a855f7','Surge in its last 6 s (standing still, mana above 8)',['AM','AB'],'Pool Salvo for Arcane Soul (unverified habit): Missiles on Clearcasting at 12–14 Salvo, Blast otherwise, no Barrage until Soul'],
 ['#2563eb','4–6',['BAR'],'Barrage: Clearcasting at 12+ Salvo · 25 Salvo · 5+ targets with Orb ready and 12+ Salvo'],
 ['#0891b2','7–9',['ORB','AB','BAR'],'Orb under 3 charges (not right before Touch) · Arcane Blast (Prismatic Bolt when it\'s procced) · Barrage if out of mana'],
 ['#2563eb','Must move?',['AM','BAR','ORB'],'same list, but Blast, Prismatic Bolt and Surge wait: Barrage at 12+ Salvo or 4 charges, else Orb']
];
const ROT={intro:'Opener: <b>Arcane Surge</b> → your <b>Barrage → Touch of the Magi macro</b> → <b>Arcane Missiles</b> on the Clearcasting that Surge and Touch give. In the top Warcraft Logs runs, Touch lands about 2 s after Surge. Then the macro again every 45 s, so every 90 s you cast Surge then Touch, and halfway between them Touch alone. Keep the two synced. In between, run down the priority list after every cast and press the highest line that applies.',
 lists:[['Always check first',[['DEF','Survive','Under 35% health and taking damage.'],['CS','Counterspell','An enemy is casting and it\'s ready.']]],
  ['Cooldowns',[['SURGE','Arcane Surge','On cooldown, standing still.'],['TOUCH','Barrage → Touch macro','Touch lands while Barrage is in the air. Right after Surge goes up, or at the 45 s mark between Surges. Hold it if Surge is under 12 s away.']]],
  ['Priority list (from the top, after every cast)',[['AM','Arcane Missiles','Clearcasting and under 12 Salvo.'],['BAR','Arcane Barrage','Arcane Soul is active (always, whatever your Salvo).'],['PB','Prismatic Bolt','Cumulative Power is at 8.'],['BAR','Arcane Barrage','Clearcasting and 12+ Salvo.'],['BAR','Arcane Barrage','25 Salvo.'],['BAR','Arcane Barrage','Orb ready, 12+ Salvo and 5+ targets.'],['ORB','Arcane Orb','Under 3 charges (not right before the Touch macro).'],['AB','Arcane Blast','Your filler; it becomes Prismatic Bolt while that\'s procced.'],['BAR','Arcane Barrage','Out of mana.']]],
  ['On the move',[['AM','Arcane Missiles','Still fine thanks to Slipstream.'],['BAR','Arcane Barrage','Instead of Blast or Prismatic Bolt, with 12+ Salvo or 4 charges.'],['ORB','Arcane Orb','Under 4 charges and Orb is ready.']]],
  ['Situational',[['TW','Time Warp','On the side bar: only when your group calls for it.']]]],
 note:'Time Warp sits on the side bar with Counterspell and your defensives, since it\'s only used when the group calls for it.'};
const WINS={
 std:{n:'Arcane Surge opener',WL:22,segs:[[0,2,'Casting Surge','#475569'],[2,17,'Arcane Surge (15 s)','#a21caf'],[17,21,'Arcane Soul (4 s)','#c2410c'],[21,22,'','#334155']],
  L:[['SURGE',0,2,'1. Arcane Surge: spends your mana into a big hit, then 15 s of +35% spell damage and +425% mana regen. It always gives Clearcasting, and Sunfury\'s Arcane Phoenix joins you.'],
  ['TOUCH',2,3,'2. Barrage → Touch macro right away: Barrage goes out and Touch of the Magi lands while it\'s in the air. 4 charges, another Clearcasting, and Touch stores 20% of your damage for 12 s. Top logs land it about 2 s after Surge.'],
  ['AM',3,5,'3. Arcane Missiles on the Clearcasting. Each wave adds a Salvo stack (roughly 10–13 per cast), can give a charge (High Voltage) and builds Cumulative Power.'],
  ['AM',5,7,'Missiles again: you had 2 Clearcastings stacked.'],
  ['PB',7,8,'Prismatic Bolt procced and Cumulative Power is at 8: your Blast button is now Prismatic Bolt. 4 charges, 4 Salvo and Clearcasting.'],
  ['AM',8,10,'Missiles on that Clearcasting.'],
  ['BAR',10,11,'A Clearcasting procs with 12+ Salvo: Barrage first. 2% Prismatic Bolt chance per stack spent.'],
  ['AM',11,13,'Then the Missiles.'],
  ['AB',13,15,'Arcane Blast. Touch of the Magi detonates.'],
  ['AM',15,17,'Missiles on a fresh Clearcasting.'],
  ['BAR',17,18,'The Phoenix leaves: Arcane Soul (Memory of Al\'ar). Barrage keeps your Salvo, adds 5, and gives Clearcasting and 4 charges.'],['BAR',18,19,'Arcane Soul: Barrage.'],['BAR',19,20,'Arcane Soul: Barrage.'],['BAR',20,21,'Arcane Soul: Barrage. Salvo is now at the cap.'],
  ['BAR',21,22,'Soul is over: Clearcasting with 25 Salvo, so Barrage to cash it all in.']]},
 touch:{n:'Touch between Surges',WL:15,segs:[[0,1,'','#334155'],[1,13,'Touch of the Magi storing (12 s)','#7e22ce'],[13,15,'','#334155']],
  L:[['AB',0,1,'Arcane Blast while Touch comes off cooldown (no Orb: the macro gives 4 charges).'],['TOUCH',1,2,'45 s after the opener Touch: the Barrage → Touch macro again. Surge is about 45 s away, so they stay synced. 4 charges and Clearcasting.'],['AM',2,4,'Missiles on Touch\'s Clearcasting: Salvo is under 12.'],['AB',4,6,'Arcane Blast.'],['AB',6,8,'Arcane Blast. A Clearcasting procs.'],
  ['BAR',8,9,'Clearcasting with 12+ Salvo: Barrage first.'],['AM',9,11,'Then the Missiles.'],['AB',11,13,'Arcane Blast.'],['TOUCH',13,13,'Touch detonates: the stored damage lands. Next: Surge and Touch together again 45 s later.'],['AB',13,15,'Arcane Blast.']]}
};
function salvoStep(v,a,n){if(a==='AB')return Math.min(25,v+2);if(a==='AM')return Math.min(25,v+11);if(a==='ORB')return Math.min(25,v+1);if(a==='PB')return Math.min(25,v+4);if(a==='BAR')return /Soul:|Arcane Soul \(/.test(n)?Math.min(25,v+5):0;return v}
function resPath(L){let v=0;const pre=[];L.forEach(([a,t0,t1,n],i)=>{pre[i]=v;if(t0===t1)return;v=salvoStep(v,a,n)});return pre}
const RESN='Salvo before';
const TAL={code:V==='m'?'C4DAAAAAAAAAAAAAAAAAAAAAAMzwYZmZmFMzQzMGAAAGAwMz0sssMDAEbAAsBzMDbWmxMLzYMzMzMswMzMzMAADAAwAMzAMAYYmZA':'C4DAAAAAAAAAAAAAAAAAAAAAAYGGLzMzswMDamZGAAAGAwMz0sssMDAEbAAAmZG2sMjZWmxYmZmZYhZMzMDAwAAAMAzMgZAwwMzA',
 hero:{n:'Sunfury (hero talents)',why:'Wowhead marks Sunfury as the best hero tree for raid and Mythic+ in Season 2, and its rotation guide says Sunfury is recommended for everything. Node text below is from GuildOrder\'s talent database (patch 12.1.5).',
  core:[['Spellfire Spheres','6% chance per damaging spell to conjure a Sphere: +1% spell damage each, up to 3.'],['Invocation: Arcane Phoenix','Arcane Surge summons a Phoenix that casts random Arcane and Fire spells for the Surge\'s duration.'],['Codex of the Sunstriders','Summoning the Phoenix consumes your Spheres; each adds 1% spell damage during Surge and an exceptional Phoenix spell.'],['Memory of Al\'ar (Arcane Soul)','When the Phoenix leaves you get 4 s of Arcane Soul: Barrage grants Clearcasting and 4 charges, adds 5 Salvo and doesn\'t consume Salvo.'],['Burden of Power','Arcane Blast +30% damage (Pulse +20%).'],['Glorious Incandescence','Barrage summons a Meteorite per 5 Salvo stacks spent; it lands 3 s later.'],['Spellfire Salvo','Max Salvo +5 (to 25), Meteorite damage +15%.'],['Mana Cascade, Ashes of Inspiration','Blast, Barrage and Prismatic Bolt (and Phoenix casts) give stacking 0.5% Haste for 6 s.'],['Pyrocosm','Each Missiles wave has a 10% chance to summon a Meteorite; a landing Meteorite has a 5% chance to give Clearcasting.'],['Rondurmancy','+6% chance to make Spellfire Spheres, and each Sphere gives an extra 1% spell damage.'],['Pyrocosm, Rondurmancy','Missiles waves can drop Meteorites; more and stronger Spheres.']],
  choices:[['Merely a Setback','Time Twist','Prismatic Barrier\'s bonuses stay at 100% for 8 s after it breaks (vs Alter Time 10 s shorter). Wowhead calls it a defensive powerhouse.'],['Lessons in Debilitation','Explosive Potential','The Phoenix Spellsteals when it arrives and leaves (vs a Blink knockback after Surge). Swapped dungeon by dungeon.'],['Savor the Moment','Sunfury Execution','Surge lasts 0.8 s longer per Sphere, up to 2.4 s (vs Barrage +5% on Touch targets).']]},
 spec:[['Arcane Salvo','Each Missiles wave stacks +3% Arcane Barrage damage, up to 20 stacks (25 with Spellfire Salvo).'],['Expanded Mind','Blast gives 2 Salvo, Orb 1, Prismatic Bolt 4.'],['Prismatic Bolt (Apex, 4/4)','Barrage: 1% per Salvo stack spent, 2% at rank 4 to turn your next Blast into Prismatic Bolt, which hits the target and nearby enemies, gives 4 charges and (ranks 2–3) always Clearcasting. Barrage +15%.'],
  ['Arcane Missiles, Concentrated Power, Amplification','5 waves, channelled 20% faster, plus 2 extra missiles: every Missiles is a big Salvo gain.'],['Clearcasting, Improved Clearcasting, Eureka','The tooltip gives damaging Arcane spells an 8% chance to give Clearcasting, but top Warcraft Logs runs gain about 18 Clearcastings a minute (up 67% of the time), so practice uses a 25% chance per cast to match that (Illuminated Thoughts would add 3%, but the build skips it). Clearcasting stacks 3 times; spells that spend it deal 20% more. Arcane Surge, the Touch macro (Aegwynn\'s Technique), Prismatic Bolt and Arcane Soul Barrages also give it, and Pyrocosm Meteorites have a 5% chance.'],['Focusing Crystal','Each Missiles wave has a 50% chance to add another Salvo stack.'],['Overpowered Missiles','Every Clearcasting you gain has a 25% chance to make your next Missiles deal double damage, hit 3 extra targets and max out your Salvo.'],
  ['Arcane Surge','2.5 s cast. Spends all mana for damage to the target and nearby enemies, then +35% spell damage and +425% mana regen for 15 s. Grants Clearcasting.'],['Touch of the Magi, Aegwynn\'s Technique','Stores 20% of your damage on the target for 12 s, then explodes; 4 charges. Aegwynn\'s Technique (choice vs Arcane Echo) makes it grant Clearcasting.'],
  ['Arcing Cleave, Resonance','Barrage hits one extra target per charge at 40%; Resonance adds 8% per extra target hit.'],['Aether Attunement (2/2)','Arcane Missiles hits 2 extra targets at 50%.'],['Consortium\'s Bauble, Arcane Tempo, Enlightened','Blast costs 5% less mana and hits 8% harder; 2% haste; Arcane damage up to 6% higher at full mana, mana regen up to 20% faster when low.'],['Refractive Images','Defensive: 10% of incoming damage is spread over 8 s (30% for 15 s after Mirror Image).'],['Intuition, Orb Barrage','Intuition: Barrage hits harder at max Salvo. Orb Barrage: Barrage has a 4% chance per Salvo stack spent to launch a free Arcane Orb.'],['Prodigious Savant, Arcane Singularity','Charges add more to Blast and Barrage; Salvo\'s bonus per stack is higher.'],
  ['Arcane Orb, Charged Orb','Instant; 1 charge on cast and 1 per enemy hit, +1 with Charged Orb, so 3 on a single target and 4 on two or more.'],['High Voltage (over Charged Missiles)','Each Missiles wave has a 50% chance to give an Arcane Charge, and Missiles deals 20% more. With 8 waves a Missiles cast usually fills your charges. All of the top 50 Arcane Mages take it.'],['Slipstream (over Presence of Mind)','Wowhead\'s builds take Slipstream: Arcane Missiles can be channelled while moving.'],['Skipped: Evocation / Mana Adept','The M+ tree leaves this choice node empty, so there\'s no Evocation button and no Barrage mana refund.']],
 diff:V==='m'?'This is the M+ tree as Wowhead lays it out. All 14 Sunfury nodes are taken. In the spec tree it skips Arcane Pulse, Reverberate, Mana Bomb, Arcane Familiar, Energized Familiar, Impetus, Illuminated Thoughts, Overflowing Insight, Orb Mastery and the Evocation / Mana Adept choice. In the class tree it takes the dungeon utility: Spellsteal, Remove Curse, Supernova, Greater Invisibility and Mirror Image (top players often swap Spellsteal and Remove Curse out; see below), plus Master of Escape, Tome of Rhonin and Tome of Antonidas, and the Ice Cold and Barrier Diffusion defensives. Use the import code above for the exact tree.':'Wowhead calls the raid build the most standard Arcane build. For cleave or AoE fights, Wowhead swaps Stimulus, Arcane Familiar and Empowered Familiar for Resonance and both points of Ether Harmonization.',
 top:'<p>From Murlok.io\'s snapshot of the top 50 Arcane Mages in Season 2 Mythic+ (ratings about 4,130 to 4,340), every one of them plays Sunfury.</p><ul><li><b>Taken by all 50:</b> Slipstream, High Voltage, Aegwynn\'s Technique, Orb Barrage and Merely a Setback. None take Evocation, Illuminated Thoughts, Impetus, Orb Mastery, Arcane Pulse, Reverberate, Arcane Familiar or Overflowing Insight.</li><li><b>Hero choices:</b> Savor the Moment 49, Lessons in Debilitation 44.</li><li><b>Class utility varies:</b> Time Walk 49, Supernova 39, Mass Invisibility 29, Spellsteal 18, Remove Curse 17. Mana Bomb 4.</li><li><b>Gear:</b> 4-piece tier, Jan\'thrazet, the Soul Fang (49), Aqirbane Reliquary (50), trinkets Twisted Horror\'s Tendril (45) and Freightrunner\'s Flask (20). Dwarf is the race for 41 of 50.</li></ul>',
 link:'https://www.wowhead.com/fr/guide/classes/mage/arcane/talent-builds-pve-dps'
};
const SPELLS=[
 ['Arcane Blast','rot','Filler. +1 charge and +2 Salvo.'],['Arcane Missiles','rot','Spend Clearcasting under 12 Salvo. Hits up to 5 targets at once (7 with an Overpowered Missiles proc, which also maxes your Salvo). 5 waves (more with Amplification and the 2-piece), each adding a Salvo stack and, with the 4-piece, Cumulative Power.'],
 ['Arcane Barrage','rot','Instant. Spends charges and Salvo; each Salvo stack spent is a 2% chance (Apex 4/4) at Prismatic Bolt. During Arcane Soul it keeps your Salvo and adds 5.'],['Arcane Orb','rot','Instant charge builder under 3 charges.'],
 ['Prismatic Bolt','rot','Apex proc: Arcane Blast turns into Prismatic Bolt (same button). Cast it right away. Hits the target and nearby enemies, gives 4 charges and Clearcasting.'],['Touch of the Magi (Barrage → Touch macro)','cd','45 s cooldown, 4 charges, always gives Clearcasting, stores damage for about 12 s. Most players macro it after Arcane Barrage so it lands while Barrage is in the air; the trainer\'s button is that macro.'],
 ['Arcane Surge','cd','Burst cooldown: +35% spell damage and 425% mana regen for 15 s. Always gives Clearcasting. Sunfury: Arcane Phoenix, then Arcane Soul.'],['Time Warp','util','Group haste. Situational: on the side bar, used when your group calls for it.'],
 ['Counterspell','util','Interrupt, off the global cooldown.'],['Prismatic Barrier','surv','Your barrier. Its cast time is now 0.5 s (Wowhead).'],['Ice Block, Mirror Image, Alter Time','surv','Defensives.'],
 ['Blink / Shimmer','util','Movement.'],['Spellsteal, Remove Curse','util','Dispels; Remove Curse is an M+ pick.'],['Arcane Explosion','util','Not in the priority: Icy Veins says to Arcane Blast instead, even in AoE.']
];
const ST=[
 {k:'int',n:'Intellect',c:'#7c3aed',w:1,what:'Your main stat.',why:'Always first.'},
 {k:'haste',n:'Haste',c:'#0891b2',w:.62,what:'Faster casts and GCD.',why:'Wowhead calls Haste the safest option for gearing; Icy Veins and Archon put it first among secondaries.'},
 {k:'crit',n:'Critical Strike',c:'#e0a800',w:.57,what:'Chance for extra damage.',why:'Second among secondaries for Icy Veins.'},
 {k:'mastery',n:'Mastery',c:'#16a34a',w:.53,what:'Arcane\'s mastery effect.',why:'Close to Crit.'},
 {k:'vers',n:'Versatility',c:'#64748b',w:.5,what:'Damage and damage reduction.',why:'Last for damage, but Wowhead\'s cheat sheet lists it second; secondaries are close, so sim your character.'}
];
const STNOTE='Wowhead\'s Arcane cheat sheet lists Intellect, Haste, Versatility, Crit, Mastery; Icy Veins lists Intellect > Haste > Crit > Mastery > Versatility and says item level matters more than secondaries. The trainer\'s weights follow Icy Veins and are estimates.';
const BP=null;
const CONS=[
 ['Consumables',[['Flask of the Blood Knights','Flask','core','Wowhead\'s flask pick.'],['Light\'s Potential','Combat potion','core','Wowhead: Arcane Mages will always use it. Pop it with Arcane Surge.'],['Concentrated Silvermoon Health Potion','Health potion','sit','Wowhead\'s best healing potion.'],['Thalassian Phoenix Oil','Weapon oil','core','Wowhead: always use it.'],['Void-Touched Augment Rune','Augment rune','prog','The expansion\'s augment rune.'],['Silvermoon Parade','Feast','core','Max-level main stat food.']]],
 ['Enchants and gems',[['Rite of the Hash\'ey','Weapon','core','Called the best weapon enchant.'],['Empowered Rune of Avoidance','Head','core',''],['Silvermoon\'s Mending','Shoulders','core',''],['Mark of the Worldsoul','Chest','core',''],['Arcanoweave Spellthread','Legs','core',''],['Shaladrassil\'s Roots','Boots','core',''],['Eyes of the Eagle','Rings','core',''],['Powerful Eversong Diamond','Diamond socket','core','The main-stat-only Eversong Diamond is just as good.'],['Flawless Quick Amethyst','Other sockets','core','At least one of each other gem type, then Quick Amethyst in the rest.']]]
];
const SRC=[
 ['Top players',[
  ['Murlok.io: Mythic+ top 50','https://murlok.io/mage/arcane/m+','Top 50 Arcane Mages in Season 2 Mythic+: talents, gear, stats']]],
 ['Wowhead (builds and rotation)',[
  ['Wowhead: Arcane Mage talent builds','https://www.wowhead.com/fr/guide/classes/mage/arcane/talent-builds-pve-dps','Sunfury Raid (Best) and Mythic+ (Best) builds and how they differ'],
  ['Wowhead: Arcane Mage rotation','https://www.wowhead.com/ptr/guide/classes/mage/arcane/rotation-cooldowns-pve-dps','The Sunfury priority list, opener, Surge and Touch details'],
  ['Wowhead: Arcane Mage Mythic+ guide','https://www.wowhead.com/ptr/guide/classes/mage/arcane/mythic-plus-dungeon-tips','Per-dungeon builds and strengths'],
  ['Wowhead: Arcane enchants and consumables','https://www.wowhead.com/ptr/guide/classes/mage/arcane/enchants-gems-pve-dps','Flask, potion, oil, enchants and gems'],
  ['Wowhead: Season 2 tier set overview','https://www.wowhead.com/guide/midnight/season-2-tier-set-bonus-appearance-overview','The Missiles 2-piece and Cumulative Power 4-piece'],
  ['Wowhead: Prismatic Bolt and tier set review','https://www.wowhead.com/news/new-prismatic-bolt-ability-and-improved-defensives-arcane-mage-class-changes-and-382132','Prismatic Bolt\'s proc chance per Salvo stack']]],
 ['Second opinions',[
  ['Icy Veins: Arcane Mage builds','https://www.icy-veins.com/wow/arcane-mage-pve-dps-spec-builds-talents','Raid vs Mythic+ utility differences'],
  ['Icy Veins: Arcane Mage easy mode','https://www.icy-veins.com/wow/arcane-mage-pve-dps-easy-mode','Salvo, Clearcasting and the basic priority; stat priority'],
  ['GuildOrder: Arcane Mage talents, rank by rank','https://guildorder.com/games/wow/talents/mage-arcane','Every Arcane, Sunfury and class node with tooltip numbers (patch 12.1.5)'],
  ['Method: Arcane Mage talents','https://www.method.gg/guides/arcane-mage/talents','Prismatic Bolt ranks explained'],
  ['Wowhead: Apex talents overview','https://www.wowhead.com/guide/midnight/apex-talents-overview','Prismatic Bolt rank by rank'],
  ['Archon: Arcane Mage Mythic+ builds','https://www.archon.gg/wow/builds/arcane/mage/mythic-plus/talents/high-keys/altar-of-fangs/this-week','Hero talent usage in high keys']]]
];
const THEORY=[
 ['th-model','The core idea: Salvo in, Barrage out',`<p>Midnight\'s Arcane is built around <b>Arcane Salvo</b>: Blast and Missiles build it (up to 25), and Arcane Barrage spends it. Every stack Barrage spends is a 1% chance (more at higher Apex ranks) at <b>Prismatic Bolt</b>, which hits the target and nearby enemies and gives back 4 charges and Clearcasting. So the loop is: build Salvo, spend it at the right moment, and cast Prismatic Bolt whenever it procs.</p><p>Wowhead notes the spec is highly dependent on that random Prismatic Bolt proc to do competent damage, which is why most rules are about when to spend Salvo.</p>`],
 ['th-12','Why 12 Salvo is the magic number',`<p>Each Missiles wave is a Salvo stack, and with Amplification, the 2-piece and Focusing Crystal one Missiles adds roughly 10–13. So under 12 Salvo, Missiles has room; at 12 or more, the next Missiles would overflow the 25 cap, which is why Wowhead\'s list spends the Salvo with Barrage first and casts the Missiles afterwards. At 25, Barrage right away: anything you build is wasted.</p>`],
 ['th-cds','Arcane Surge and Touch of the Magi',`<p>Surge is your burst and your mana: press it on cooldown (Icy Veins: slightly early beats late). Touch of the Magi has a 45 s cooldown and stores 20% of your damage for 12 s, with most of it landing when it ends, so put it on the toughest target. Pair it with Surge, and use it once alone between Surges. Wowhead says not to sit on Touch, especially when it isn\'t paired with Surge. Both Surge and Touch always give you a Clearcasting proc, so an Arcane Missiles follows each of them.</p><p><span class="test">Test in game</span> The trainer holds a lone Touch when Surge is under 12 s away so the two line up; that threshold is mine.</p>`],
 ['th-sun','Sunfury',`<p>Casting Surge consumes your Spellfire Spheres into the Surge buff and spawns the Arcane Phoenix. When the Phoenix leaves you get 4 s of Arcane Soul (Memory of Al\'ar): every GCD is Arcane Barrage, and each one keeps your Salvo, adds 5 stacks and gives Clearcasting and 4 charges. You come out of Soul with a full Salvo and Clearcasting, ready for a big Barrage. Wowhead\'s one warning: don\'t Barrage on the GCD right before Arcane Soul starts.</p><p><b>Pool Salvo for Soul.</b> No guide spells this out; it\'s a habit from Jeff\'s own play, so treat it as unverified and test it in game: in the last few seconds of Surge, stop cashing in Salvo and build toward 25 (Missiles on Clearcasting at up to 14 Salvo, Blast otherwise). Barrage is cast on every GCD in Soul and each stack adds to it, so 25 stacks going in makes the whole window hit harder. The trainer treats the last 6 s of Surge as the pooling window.</p>`],
 ['th-tier','The tier set',`<p><b>The trainer always assumes you have the full 4-piece bonus (so the 2-piece too).</b> The 2-piece makes Missiles fire one more missile, and each wave deals 5% more damage; the 4-piece makes each wave add Cumulative Power to your next Blast or Prismatic Bolt (Wowhead lists 3% per wave up to 24%). Wowhead\'s rotation says to get to 8 Cumulative Power before Prismatic Bolt when you can, which is why Missiles sits above Prismatic Bolt in the list.</p>`],
 ['th-mana','Mana',`<p>Wowhead says mana isn\'t really relevant this season. The build takes neither Evocation nor Mana Adept (that choice node is left empty), so Arcane Surge (+425% mana regen) is your refill, and Enlightened speeds up regen as your mana drops. If you ever run dry, Barrage costs nothing.</p><p>The build takes Slipstream instead of Presence of Mind, so Arcane Missiles can be channelled on the move: when you have to move, the priority stays the same except that Blast, Prismatic Bolt and Surge wait.</p>`],
 ['th-mplus','Mythic+ and AoE',`<p>Arcane Blast stays your filler even in AoE (Icy Veins). On 5+ targets, Barrage at 12+ Salvo when Arcane Orb is ready to rebuild charges. Face Orb toward the pack, and use Touch of the Magi on the priority target; Arcane\'s strength in keys is killing priority targets very quickly while still doing good AoE.</p>`]
];
const CHART={title:'Arcane Salvo through the Arcane Surge opener',max:25,ticks:[0,5,12,20,25],path:L=>{let v=0;const P=[[0,0]];L.forEach(([a,t0,t1,n])=>{if(t0===t1)return;P.push([t0,v]);v=salvoStep(v,a,n);P.push([t1,v])});return P},cap:'Salvo jumps with each Missiles, creeps up with Blast and drops to 0 with each Barrage, except during Arcane Soul, when Barrage adds 5 instead. Dashed line: the 12-stack mark the rules care about. Shaded: Arcane Surge.',band:[2,17],line:12};
/** Columns in the main action bar (0 = the stylesheet default). */
const BAR_COLS=BAR1.length;

const ICONS = iconData.icons;
return { ICONS, BAR_COLS, NS, SP, CAST, CDMAX, RULE, decide, NUDGE, hintsFor, VARS, BOOL, MX, MY, DEF_ST, newFight, onTargetDeath, onNewPack, view, INSTANT, simStep, genState, CAT, descState, AGL, BAR1, BAR2, GLY, DEB, CDK, CDMAP, cdTimes, onCd, blockOf, glowOf, ERR, NOGCD, spellFx, morph, mapAct, renderRes, tutorSteps, CLS, TUT, LAD, ROT, WINS, salvoStep, resPath, RESN, TAL, SPELLS, ST, STNOTE, BP, CONS, SRC, THEORY, CHART, TALENTS };
}
