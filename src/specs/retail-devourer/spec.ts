import iconData from './icons.json';
import talentData from './talents.json';
import buildList from './builds.json';
import { loadTalents } from '../../core/talentBuild';
import { $, rnd, ch, pick, R, sec, RM } from '../../core/util';
import type { FightState, SpecModule } from '../../engine/types';

/**
 * Retail Devourer Demon Hunter, Annihilator hero talents: everything the shared retail engine
 * needs to know about this spec (spells, priority rules, combat model, HUD pieces, tab content).
 * Priority lists follow SimulationCraft's Annihilator action list (the expert-written APL, `annihilator_out`
 * and `annihilator_meta`); scripts/simc/compare.mjs checks the cast shares against a SimC run. Timings and rates
 * are checked against top Warcraft Logs Annihilator runs (Season 2 raid and Mythic+). E is the engine API.
 */
export function defineDevourer(V: string, E: any): SpecModule {
const { baseFight, ttdOf, coreStep, bolt, burst, nova, renderSAO, aura } = E;
const NS='dv'+V+'.';
/* Talents: the spells and procs the imported build has (everything, until a build is imported). */
const GATES: Record<string,string[]>={VR:['Void Ray'],CS:['Collapsing Star'],VM:['Void Metamorphosis'],IMM:['Soul Immolation'],ERAD:['Eradicate']};
const TALENTS=loadTalents('devourer',talentData as any,buildList as any,'Annihilator',GATES,{VR:'Void Ray',CS:'Collapsing Star',VM:'Void Metamorphosis',IMM:'Soul Immolation',ERAD:'Eradicate'});
const TS=TALENTS.set;
const known=(k:string)=>(GATES[k]||[]).every(n=>TS.has(n));
const VFALL=TS.has('Voidfall');
/** Fury cap (100 + Unrestrained Fury), souls for Void Metamorphosis, souls per Collapsing Star, the soul cap in demon form. */
const FMAX=120,VMS=50,CSS=30,SCAP=40;
const SP={
 CON:{n:'Consume',k:'1',c:'#7c3aed',t:'#fff'}, DEV:{n:'Devour',k:'1',c:'#a21caf',t:'#fff'},
 REAP:{n:'Reap',k:'2',c:'#4338ca',t:'#fff'}, CULL:{n:'Cull',k:'2',c:'#6d28d9',t:'#fff'}, ERAD:{n:'Eradicate',k:'2',c:'#9333ea',t:'#fff'},
 VR:{n:'Void Ray',k:'3',c:'#c026d3',t:'#fff'}, CS:{n:'Collapsing Star',k:'4',c:'#1e1b4b',t:'#fff'},
 VM:{n:'Void Metamorphosis',k:'5',c:'#581c87',t:'#fff'}, IMM:{n:'Soul Immolation',k:'6',c:'#0f766e',t:'#fff'},
 DIS:{n:'Disrupt',k:'E',c:'#0284c7',t:'#fff'}, DEF:{n:'Survive: Blur',k:'R',c:'#94a3b8',t:'#1b1428'}
};
const CAST={CON:1.6,DEV:.95,REAP:1.1,CULL:1.1,ERAD:1.1,VR:2.7,CS:1.6,VM:1.1,IMM:0,DIS:0,DEF:0};
const CDMAX={DIS:15,DEF:60,IMM:30};
const REAPS=['REAP','CULL','ERAD'];
/** Seconds for a Reap charge to come back (before haste); set so the Reap-family share of casts matches SimC (scripts/simc). */
const REAPCD=11;
const RULE={
 def:'Health under 35% while taking damage and Blur is ready: Blur (25% less damage for 10 s). It\'s off the global cooldown; keep casting right after.',
 dis:'An enemy is casting and Disrupt is ready: interrupt it. It\'s off the global cooldown (Demon Muzzle also cuts your magic damage taken).',
 sb:'Soulburst is up (the tier set\'s proc from a big Reap): Consume now, after Void Metamorphosis if that\'s ready. It\'s instant, explodes on nearby enemies and, with the 4-piece, gives 2 souls and Moment of Craving.',
 sbV:'Soulburst is up on a single target: Devour now. It\'s instant and explodes. (With several enemies SimC skips it and goes for Collapsing Star and Eradicate.)',
 vrPre:'Several enemies, you have the 50 souls for Void Metamorphosis and 100 Fury: Void Ray first. SimC\'s AoE list fires a Void Ray before transforming so Eradicate is ready inside.',
 vm:'You have 50 souls: Void Metamorphosis. Entering it refills your Fury, gives 3 Voidfall stacks and resets Reap (Mass Acceleration), and top logs have a Collapsing Star ready within about 3 s. Line up potion and trinkets with it: macro your on-use trinkets onto the same key (they are instant and off the global cooldown), as SimC times them.',
 reap:'4+ souls nearby and Reap has a charge: Reap, ahead of Void Ray. It collects the souls and, at 3 Voidfall stacks, calls down the meteors. Note: SimC picks up soul fragments with frame-perfect timing and positioning, which a player can\'t match, so real Devourer damage runs a bit below SimC\'s.',
 eradAoe:'Several enemies and Moment of Craving is up (Reap is now Eradicate): Eradicate with 4+ souls nearby. Its cone hits everything in front of you.',
 imm:'Outside demon form and Soul Immolation is ready, with nothing above it to cast: use it. It gives 30 Fury and 3 souls and keeps the next Void Ray coming.',
 vr:'100 Fury: Void Ray. Outside demon form it costs 100 Fury; a full channel gives Moment of Craving (Reap upgraded to Eradicate), a Voidfall stack and 10 Fury back. SimC casts it whenever it\'s ready, after Reap.',
 con:'Nothing else applies: Consume, your builder. It works on the move, gives Fury and a soul, and has a 35% chance for a Voidfall stack.',
 conMove:'You have to move: Void Ray and Collapsing Star need you standing still, but Consume (Devour in demon form) works on the move, so keep casting it.',
 csAoe:'Several enemies in demon form and 30+ souls stored: Collapsing Star, your biggest hit. SimC casts it before everything but the opening Void Ray.',
 eradAoeV:'Several enemies in demon form with Moment of Craving up: Eradicate with 4+ souls nearby or 3 Voidfall stacks.',
 cull:'In demon form with 4+ souls nearby: Cull (Eradicate after a full Void Ray), ahead of Collapsing Star and Void Ray. It feeds the next Collapsing Star.',
 vrV:'In demon form and Void Ray is off cooldown: Void Ray. It\'s free here and stops your Fury draining while you channel. On a single target SimC skips it between 55 and 99 Fury.',
 cs:'In demon form with 30+ souls while Void Ray is on cooldown: Collapsing Star. Each one makes the next 20% stronger; SimC casts it right after Void Ray and whenever Void Ray is down.',
 dump:'3 Voidfall stacks and Moment of Craving isn\'t up: Reap (Cull in demon form) just to call down the meteors. SimC does this after Void Ray ("Voidfall dump").',
 vrErad:'Several enemies in demon form and Eradicate isn\'t ready: Void Ray to get Moment of Craving, so Reap becomes Eradicate.',
 immM:'In demon form with Fury under 40 and Soul Immolation ready: use it to refill Fury. It\'s off the global cooldown.',
 dev:'In demon form and nothing else applies: Devour, your filler. It gives Fury against the drain and shortens Cull\'s cooldown.'
};
/** The priority list, then swapped for what the build has: spells it lacks fall back to the builder (Consume, Devour inside demon form) or Reap. */
function decide(o){const r=decide0(o);
 if(!known(r[0])&&r[0]!=='ERAD')return[o.vm?'DEV':'CON','con'];
 if(r[0]==='ERAD'&&!known('ERAD'))return[o.vm?'CULL':'REAP',r[1]];
 return r}
function decide0(o){
 // Follows SimulationCraft's Annihilator action list (annihilator_out / annihilator_meta, see scripts/simc/README.md).
 const s={...o};const aoe=s.targets>=3;const C=s.vm?'DEV':'CON',RP=s.erad?'ERAD':s.vm?'CULL':'REAP';
 const rOk=s.reap>0,dump=rOk&&s.vf>=3&&!s.erad,still=!s.moving;
 if(s.hp<35&&s.hit&&s.blur) return['DEF','def'];
 if(s.cast&&s.dis) return['DIS','dis'];
 if(!s.vm){
  if(aoe&&s.souls>=VMS&&s.fury>=100&&still) return['VR','vrPre'];
  if(s.souls>=VMS) return['VM','vm'];
  if(s.sb) return['CON','sb'];
  if(rOk&&s.frag>=4&&(!aoe||s.erad)) return[RP,aoe?'eradAoe':'reap'];
  if(s.fury>=100&&still) return['VR','vr'];
  if(dump) return[RP,'dump'];
  if(s.immR&&!(s.immA>0)) return['IMM','imm'];
  return['CON',s.moving&&s.fury>=100?'conMove':'con'];
 }
 if(aoe){
  if(s.vrR&&!s.erad&&still) return['VR','vrErad'];
  if(s.souls>=CSS&&still) return['CS','csAoe'];
  if(rOk&&s.erad&&(s.vf>=3||s.frag>=4)) return[RP,'eradAoeV'];
  if(s.vrR&&still) return['VR','vrV'];
 } else {
  if(s.sb) return['DEV','sbV'];
  if(rOk&&s.frag>=4) return[RP,'cull'];
  if(s.souls>=CSS&&!s.vrR&&still) return['CS','cs'];
  if(s.vrR&&still&&(s.fury>=100||s.fury<55)) return['VR','vrV'];
 }
 if(dump) return[RP,'dump'];
 if(s.immR&&!(s.immA>0)&&s.fury<40) return['IMM','immM'];
 return['DEV',s.moving&&(s.vrR||s.souls>=CSS)?'conMove':'dev'];
}
const NUDGE={def:'Look at your health and the Situation row first.',dis:'An enemy is casting, and your interrupt is off the GCD.',
 sb:'A tier-set proc is lit up around your bars.',sbV:'A tier-set proc is lit up around your bars.',
 vrPre:'Several enemies and you could transform. What do you fire first?',vm:'Look at the soul counter: is it full?',reap:'Count the souls on the ground and your Voidfall pips.',
 eradAoe:'Several enemies: how many souls are on the ground, and is Eradicate up?',imm:'Outside demon form, with a Fury and soul cooldown ready.',vr:'Look at your Fury bar.',
 con:'Nothing special applies. What\'s your builder?',conMove:'You have to move. Which spells work on the move?',
 csAoe:'Several enemies in demon form, and the soul counter is past 30.',eradAoeV:'Several enemies: souls on the ground and Voidfall pips.',cull:'Count the souls on the ground and your Voidfall pips.',vrV:'Demon form, and your channel is off cooldown.',cs:'The soul counter is past 30.',dev:'Nothing special applies in demon form. What\'s your filler?',dump:'Three Voidfall pips are lit.',vrErad:'Several enemies in demon form, no Moment of Craving yet.',immM:'Demon form, and Fury is low.'};
function hintsFor(s){const[,rule]=decide(s);const H=[];
 H.push(s.hp<35&&s.hit?'Start with your health bar and the Situation row.':s.cast?'Look at the Situation row: an enemy is casting.':s.moving?'Look at the Situation row: you have to move.':'You\'re safe and standing still: a normal rotation decision.');
 H.push(s.vm?`You're in Void Metamorphosis: Fury ${s.fury} is draining. ${s.souls} souls stored (Collapsing Star at ${CSS}).`:`Outside demon form: ${s.souls}/${VMS} souls toward Void Metamorphosis, Fury ${s.fury}.`);
 H.push(`${s.targets} ${s.targets===1?'enemy':'enemies'} (${s.targets>=3?'AoE':'single-target'} list). ${s.frag} soul${s.frag===1?'':'s'} on the ground, Voidfall ${s.vf}/3, Reap charges ${s.reap}.`);
 H.push(E.nudge(rule));return H}
const VARS={
 fury:{l:'Fury',v:[120,100,90,60,30,10,0]},
 souls:{l:'Souls (stored)',v:[0,10,20,30,35,40,50]},
 targets:{l:'Enemies',v:[1,2,3,4,5,8]},
 frag:{l:'Souls on the ground',v:[0,2,4,6,8,10]},
 vf:{l:'Voidfall stacks',v:[0,1,2,3]},
 reap:{l:'Reap charges',v:[0,1,2]},
 ttd:{l:'Target lives (s)',v:[5,10,20,60]},
 hp:{l:'Health %',v:[100,80,60,40,30,20]}
};
const BOOL={vm:'In Void Metamorphosis',sb:'Soulburst proc',erad:'Eradicate (Moment of Craving)',vrR:'Void Ray off cooldown (demon form)',immR:'Soul Immolation ready',out:'Demon form just ended',dis:'Disrupt ready',blur:'Blur ready',moving:'Must move',hit:'Taking damage',cast:'Enemy casting'};
const MX='targets',MY='souls';
const DEF_ST={fury:80,souls:20,targets:1,frag:2,vf:1,reap:1,ttd:60,hp:90,immA:0,vm:true,sb:false,erad:false,vrR:false,immR:false,out:false,dis:true,blur:true,moving:false,hit:false,cast:false};
/* ---------- Devourer combat model ---------- */
function newFight(focus){
 const f=baseFight(focus);
 f.log='Pull. Opener: Soul Immolation 2 s before the pull, Consume, Consume, Reap at 4+ souls, Void Ray, then Void Metamorphosis.';
 const x: FightState={hp:100,fury:30,vm:false,vmT:0,souls:24,frag:0,vf:0,reap:2,reapT:0,erad:false,sb:false,vrCd:0,imm:2,immT:0,immA:0,out:false,emp:0,cat:0,stars:0,dm:false,
  moving:false,hit:false,cast:false,cd:{DIS:0,DEF:0}};
 x.mobs=f.mobs0;delete f.mobs0;x.targets=x.mobs.length;f.x=x;return f;
}
function onTargetDeath(f,notes){f.x.cat=0}
function onNewPack(f,notes){f.x.cat=0}
function view(f){const x=f.x;
 return{fury:Math.round(x.fury),souls:Math.floor(x.souls),targets:x.targets,frag:Math.floor(x.frag),vf:x.vf,reap:x.reap,ttd:ttdOf(f),hp:Math.round(x.hp),vm:x.vm,sb:x.sb,erad:x.erad,
 vrR:!x.vm||x.vrCd<=0,immR:known('IMM')&&x.imm>0,out:x.out,dis:x.cd.DIS<=0,blur:x.cd.DEF<=0,moving:x.moving,hit:x.hit,cast:x.cast,cat:sec(x.cat),immA:sec(x.immA),emp:Math.round(x.emp),reapT:x.reapT,vrT:Math.max(0,x.vrCd),
 cdT:{DIS:Math.max(0,x.cd.DIS),DEF:Math.max(0,x.cd.DEF),IMM:x.imm>0?0:Math.max(0,x.immT)},fid:f.id,mobs:x.mobs.map(m=>({...m,hp:Math.max(3,Math.round(m.hp))}))}}
const INSTANT=['CON','DEV','REAP','CULL','ERAD','VM','IMM','DIS','DEF'];
function simStep(f,a,rule){
 const x=f.x,notes=[],n=x.mobs.length;
 a=mapAct(a,view(f));
 x.out=false;
 // a move event ends after one cast on the move (as in the Arcane and Elemental models); without this it never ended, because the rules only cast instants while moving
 if(x.moving&&INSTANT.includes(a))x.moving=false;
 const hs=1.2*(1+x.emp/100);
 let dt=CAST[a]/hs;if(['IMM','DIS','DEF'].includes(a))dt=0;
 if(a==='VM'||REAPS.includes(a))dt=1/hs;
 if(['CON','DEV'].includes(a)&&x.sb)dt=1/hs;
 let st=0,aoe=0,cap=8;const amp=(x.vm?1.3:1)*(x.cat>0?1.25:1);
 let drainMul=1;
 const gain=k=>{x.frag+=k};
 if(a==='CON'||a==='DEV'){
  st=(a==='DEV'?1.5:1)*amp;x.fury+=a==='DEV'?8:12;gain(1);x.souls+=a==='DEV'?3:1;if(x.vm)x.emp=Math.min(25,x.emp+(a==='DEV'?.5:.25));if(VFALL&&R()<.35&&x.vf<3){x.vf++;notes.push('Voidfall stack')}
  if(a==='DEV'&&x.reap<2){x.reapT-=1}
  if(x.sb){x.sb=false;st+=1.5*amp;aoe+=1.5*amp;gain(2);x.erad=true;notes.push('Soulburst: 2 souls and Moment of Craving')}
 }
 if(REAPS.includes(a)){
  x.reap--;if(x.reapT<=0)x.reapT=REAPCD/hs;
  const g=Math.min(Math.floor(x.frag),x.erad?10:4);x.frag-=g;x.souls+=g;x.fury+=10;
  st=(a==='CULL'?1.6:1.2)*(1+.08*g)*amp;if(a==='ERAD'){aoe=st*.8;cap=5}
  if(x.vf>=3){x.vf=0;st+=2.4*amp;aoe+=2.0*amp;x.cat=8;gain(1);notes.push('three Voidfall meteors (Meteoric Fall), World Killer gives a soul')}
  if(g>=4&&R()<.2){x.sb=true;notes.push('Soulburst (2-piece)')}
  if(x.erad){x.erad=false}
  notes.push(`${g} soul${g===1?'':'s'} gathered`);
 }
 if(a==='VR'){
  if(!x.vm)x.fury-=100;else{x.vrCd=8;drainMul=0}
  st=2.6*amp*(x.vm?1.5:1);aoe=n>=3?st*.6:0;cap=4;gain(3);
  x.erad=true;x.reap=Math.min(2,x.reap+1);x.fury+=10;if(VFALL&&x.vf<3)x.vf++;
  notes.push('full Void Ray: Moment of Craving, Eradicate, a Voidfall stack');
 }
 if(a==='CS'){
  x.souls-=CSS;st=4*amp*(1+.2*x.stars);aoe=2*amp*(1+.2*x.stars);x.stars++;gain(3);drainMul=.4;
  if(!x.dm){x.dm=true;aoe+=1.5;st+=1;notes.push('Dark Matter: a meteor shower')}
 }
 if(a==='VM'){x.vm=true;x.vmT=0;x.fury=FMAX;x.souls=CSS;x.vf=VFALL?3:0;x.reap=2;x.reapT=0;x.emp=0;x.stars=0;x.dm=false;x.vrCd=0;notes.push('Void Metamorphosis: full Fury, 3 Voidfall stacks, Reap reset');nova('nova')}
 if(a==='IMM'){x.imm--;if(x.immT<=0)x.immT=CDMAX.IMM;x.immA=5;x.fury+=30;x.hp=Math.min(100,x.hp+8)}
 if(a==='DIS'){x.cd.DIS=CDMAX.DIS;if(x.cast)notes.push('interrupted');x.cast=false}
 if(a==='DEF'){x.cd.DEF=CDMAX.DEF;x.hit=false}
 x.fury=Math.max(0,Math.min(FMAX,x.fury));
 if(dt>0){
  // souls shattered by your damage and the group's, walked over and collected
  x.frag+=dt*(x.vm?2:1)*(.3+.1*Math.min(n,5));
  if(x.immA>0){const t=Math.min(dt,x.immA);x.fury+=2.4*t;x.frag+=.6*t;x.hp=Math.min(100,x.hp+3*t);x.immA=Math.max(0,x.immA-dt)}
  const got=Math.min(x.frag,x.frag*.12*dt+(x.vm?.5:.3)*dt);x.frag-=got;x.souls+=got;
  x.frag=Math.min(10,x.frag);
  if(x.vm){
   x.emp=Math.min(25,x.emp+got*.25);
   x.fury-=(6+.45*x.vmT)*drainMul*dt;x.vmT+=dt;x.vrCd=Math.max(0,x.vrCd-dt);
   if(x.souls>SCAP){notes.push('over 40 souls: some were wasted');x.souls=SCAP}
   if(x.fury<=0){x.fury=Math.min(FMAX,5*Math.floor(x.souls));x.vm=false;x.out=true;x.souls=0;x.vf=x.vf;notes.push('Void Metamorphosis ends (Rolling Torment turns unused souls into Fury)')}
  } else x.souls=Math.min(VMS,x.souls);
  if(x.reap<2){x.reapT-=dt;while(x.reapT<=0&&x.reap<2){x.reap++;x.reapT+=REAPCD/hs}if(x.reap>=2)x.reapT=0}
  if(x.imm<2){x.immT-=dt;if(x.immT<=0){x.imm++;x.immT=x.imm<2?CDMAX.IMM:0}}
  x.cat=Math.max(0,x.cat-dt);for(const k in x.cd)x.cd[k]-=dt;
 }
 x.fury=Math.max(0,Math.min(FMAX,x.fury));
 coreStep(f,a,dt,st,aoe,cap,notes,{instant:INSTANT.includes(a)});
}
/** Random practice states only offer what the build has. */
function genState(){const s=genState0();
 if(!known('IMM'))s.immR=false;if(!known('ERAD'))s.erad=false;if(!VFALL)s.vf=0;if(!known('VM')){s.vm=false;s.out=false}if(!known('VR'))s.vrR=false;
 return s}
function genState0(){const s={...DEF_ST};
 s.vm=ch(.5);s.fury=s.vm?pick([8,20,45,70,95,120]):pick([0,15,40,60,85,100,110,120]);
 s.souls=s.vm?pick([0,8,15,24,30,33,36,40]):pick([5,15,25,35,44,50]);s.targets=ch(.45)?1:pick([2,3,4,5,8]);
 s.frag=pick([0,1,2,3,4,5,6,8,10]);s.vf=rnd(0,3);s.reap=ch(.25)?0:rnd(1,2);s.ttd=pick([5,10,20,60]);
 s.hp=ch(.15)?pick([15,25,30]):pick([50,70,90]);s.sb=ch(.15);s.erad=ch(.3);s.vrR=ch(.45);s.immR=ch(.35);s.out=!s.vm&&ch(.2);
 s.dis=ch(.6);s.blur=ch(.7);s.moving=ch(.12);s.hit=ch(.25);s.cast=ch(.1);return s}
const CAT={
 safe:{n:'Survival, movement and interrupts',r:['def','dis','conMove'],f:V==='m'?'big':'adds',tip:'Health and the Situation row first. Disrupt casts. On the move, Void Ray and Collapsing Star are out; Consume and Devour still work.'},
 out:{n:'Outside demon form: building souls',r:['vm','sb','reap','vr','dump','imm','con'],f:V==='m'?'mboss':'boss',tip:'Void Metamorphosis at 50 souls. Soulburst Consume. Reap at 4+ souls. Void Ray at 100 Fury. Reap for 3 Voidfall, Soul Immolation, otherwise Consume.'},
 vm:{n:'Inside Void Metamorphosis',r:['sbV','cull','cs','vrV','dump','immM','dev'],f:V==='m'?'mboss':'boss',tip:'Soulburst Devour (single target). Cull at 4+ souls. Collapsing Star while Void Ray is down, then Void Ray. Cull for 3 Voidfall, Soul Immolation at low Fury, otherwise Devour.'},
 aoe:{n:'AoE: Eradicate and Collapsing Star',r:['vrPre','eradAoe','vrErad','csAoe','eradAoeV'],f:V==='m'?'pack':'adds',tip:'Void Ray right before transforming. In demon form: Void Ray for Moment of Craving, Collapsing Star at 30+ souls, Eradicate at 4+ souls, then Void Ray on cooldown.'}
};
function descState(s){const a=[];
 a.push(`${s.targets} ${s.targets===1?'enemy':'enemies'}`,s.vm?'in Void Metamorphosis':'outside demon form',`Fury ${s.fury}`,`${s.souls} souls${s.vm?' stored':` of ${VMS}`}`,`${s.frag} on the ground`,`Voidfall ${s.vf}`,`${s.reap} Reap charge${s.reap===1?'':'s'}`);
 if(s.sb)a.push('Soulburst');if(s.erad)a.push('Eradicate ready');if(s.out)a.push('demon form just ended');
 if(s.hp<50)a.push(`health ${s.hp}%`);if(s.moving)a.push('must move');if(s.hit)a.push('taking damage');if(s.cast)a.push('enemy casting');
 const r=[s.vm&&s.vrR&&'Void Ray',s.immR&&'Soul Immolation',s.dis&&'Disrupt',s.blur&&'Blur'].filter(Boolean);
 a.push(r.length?'ready: '+r.join(', '):'nothing off cooldown');return a.join(' · ');}
const AGL={
 CON:'<path d="M8 32C14 22 20 14 32 8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="31" cy="9" r="4" fill="#e9d5ff"/><circle cx="10" cy="30" r="5" fill="#fff"/>',
 DEV:'<path d="M6 20c4-10 24-10 28 0-4 10-24 10-28 0z" fill="#fff"/><circle cx="20" cy="20" r="5" fill="#701a75"/><path d="M20 4v6M20 30v6" stroke="#f5d0fe" stroke-width="2.4" stroke-linecap="round"/>',
 REAP:'<path d="M10 34L26 8" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M26 8c6 2 9 8 8 14-4-5-8-7-13-6" fill="#c7d2fe"/>',
 CULL:'<path d="M10 34L26 8" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M26 8c6 2 9 8 8 14-4-5-8-7-13-6" fill="#f0abfc"/><circle cx="10" cy="12" r="3" fill="#fff"/>',
 ERAD:'<path d="M20 34L6 10h28z" fill="#fff" opacity=".9"/><path d="M20 34V14" stroke="#7e22ce" stroke-width="2.4"/>',
 VR:'<circle cx="8" cy="20" r="5" fill="#fff"/><path d="M12 17h24v6H12z" fill="#f5d0fe"/><path d="M12 19h24" stroke="#fff" stroke-width="1.6"/>',
 CS:'<circle cx="20" cy="20" r="7" fill="#fff"/><circle cx="20" cy="20" r="13" fill="none" stroke="#c4b5fd" stroke-width="2.4" stroke-dasharray="3 3"/><path d="M20 2v6M20 32v6M2 20h6M32 20h6" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
 VM:'<path d="M20 6l5 9 9-3-4 10 6 6-10 1-6 8-6-8-10-1 6-6-4-10 9 3z" fill="#fff"/><circle cx="20" cy="21" r="4" fill="#581c87"/>',
 IMM:'<path d="M20 34c7 0 11-4 11-10 0-7-6-9-6-17-4 3-6 7-6 10-2-1-3-3-3-5-4 4-5 7-5 12 0 6 4 10 9 10z" fill="#99f6e4"/><circle cx="20" cy="25" r="4" fill="#fff"/>',
 DIS:'<circle cx="20" cy="20" r="13" fill="none" stroke="#fff" stroke-width="3.2"/><path d="M11 29L29 11" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>',
 DEF:'<path d="M20 4l13 5v9c0 9-6 15-13 18C13 33 7 27 7 18V9z" fill="#fff" opacity=".95"/><path d="M12 16h16M12 21h16M14 26h12" stroke="#475569" stroke-width="2" opacity=".6"/>'
};
const BAR1=['CON','REAP','VR','CS','VM','IMM'].filter(known),BAR2=['DIS','DEF'];
const GLY={vm:AGL.VM,sb:AGL.DEV,erad:AGL.ERAD,vf:'<circle cx="20" cy="12" r="6" fill="#fff"/><path d="M14 16L6 34M20 18v16M26 16l8 18" stroke="#e9d5ff" stroke-width="2.4" stroke-linecap="round"/>',emp:AGL.CS,imm:AGL.IMM,cat:AGL.CS};
const DEB=[['cat','#e9d5ff','#4c1d95','Catastrophe','cat']];
const CDK={DIS:'dis',DEF:'blur',IMM:'immR'};
function cdTimes(){return{DIS:1+R()*14,DEF:3+R()*55,IMM:2+R()*28,VR:1+R()*7}}
function onCd(k,s){k=mapAct(k,s);if(k==='VR')return s.vm&&!s.vrR;return CDK[k]?!s[CDK[k]]:false}
function chargeOf(k,s){if(!REAPS.includes(k))return null;return{n:s.reap,t:s.reapT||4,max:REAPCD/1.2}}
function blockOf(k,s){
 k=mapAct(k,s);
 if(onCd(k,s))return'cd';
 if(REAPS.includes(k)&&!s.reap)return'cd';
 if(s.moving&&(k==='VR'||k==='CS'))return'moving';
 if(k==='VM'&&(s.vm||s.souls<VMS))return'souls';
 if(k==='CS'&&(!s.vm||s.souls<CSS))return'souls';
 if(k==='VR'&&!s.vm&&s.fury<100)return'ms';
 return'';}
const glowOf=(k,s)=>{k=mapAct(k,s);return((k==='CON'||k==='DEV')&&s.sb)||(k==='ERAD')||(REAPS.includes(k)&&s.vf>=3)||(k==='VM'&&!s.vm&&s.souls>=VMS)||(k==='CS'&&s.vm&&s.souls>=CSS)||(k==='DIS'&&s.cast&&s.dis)||(k==='IMM'&&s.out&&s.immR)};
const ERR={cd:'Spell is not ready yet',moving:'Can\'t do that while moving',ms:'Not enough Fury',souls:'Not enough Soul Fragments'};
const NOGCD=['IMM','DIS','DEF'];
function spellFx(a){
 if(RM.matches)return;const all=[...document.querySelectorAll('#pips .np:not(.dying)')],tg=all.find(e=>e.classList.contains('tgt'))||all[0],plates=tg?[tg,...all.filter(e=>e!==tg)]:[];if(!plates.length)return;
 const t=plates[0],o=plates.slice(1,5);
 ({CON:()=>bolt('arc',t,380,0,()=>burst(t,'b-shadow')),DEV:()=>bolt('arc',t,300,0,()=>burst(t,'b-shadow')),
   REAP:()=>bolt('orb',t,420,0,()=>burst(t,'b-arc')),CULL:()=>bolt('orb',t,380,0,()=>burst(t,'b-arc')),
   ERAD:()=>[t,...o].forEach((p,i)=>burst(p,'b-quake',i*60)),
   VR:()=>[0,200,400,600].forEach(d=>bolt('prism',t,260,d,()=>burst(t,'b-arc sm',0,d===600))),
   CS:()=>{bolt('orb',t,700,0,()=>{nova();plates.forEach((p,i)=>burst(p,'b-shadow',i*50))})},
   VM:()=>nova(),IMM:()=>nova('nova spirit'),DIS:()=>burst(t,'b-kick')}[a]||(()=>{}))();
}
/** Consume turns into Devour in demon form; Reap into Cull, and into Eradicate after a full Void Ray. */
function formOf(k,s){if(!s)return k;if(k==='CON'||k==='DEV')return s.vm?'DEV':'CON';if(REAPS.includes(k))return s.erad?'ERAD':s.vm?'CULL':'REAP';return k}
function mapAct(a,s){return formOf(a,s)}
function morph(s){for(const base of ['CON','REAP']){const k=formOf(base,s),b=document.querySelector(`.slot[data-a="${base}"],.slot[data-a="${base==='CON'?'DEV':'CULL'}"]${base==='REAP'?',.slot[data-a="ERAD"]':''}`);if(!b||(b as HTMLElement).dataset.a===k)continue;const t=document.createElement('div');t.innerHTML=E.slot([k,SP[k]]);b.replaceWith(t.firstElementChild)}}
function renderRes(s,same){
 $('mpI').style.width=(s.fury/FMAX*100)+'%';$('mpT').textContent=`${s.fury} / ${FMAX}`;$('mpBar').title=`Fury ${s.fury} of ${FMAX}${s.vm?' (draining in demon form)':' (Void Ray costs 100)'}`;
 $('mpBar').classList.toggle('capnear',s.vm&&s.fury<=20);
 const mk=$('mpBar').querySelector('.mk');if(mk)(mk as HTMLElement).style.background=s.vm?'none':'linear-gradient(90deg,transparent calc(83.33% - 1px),#fde68acc calc(83.33% - 1px) calc(83.33% + 1px),transparent calc(83.33% + 1px))';
 const was=same?E.lastHud.vf:s.vf;const cp=$('cpRow');cp.hidden=false;cp.setAttribute('aria-label','Voidfall stacks');
 cp.innerHTML=Array.from({length:3},(_,i)=>`<i class="arc${i<s.vf?' on':''}${i<s.vf&&i>=was?' gain':''}${i>=s.vf&&i<was?' spent':''}"></i>`).join('');cp.title=`${s.vf} Voidfall stack${s.vf===1?'':'s'}`;cp.classList.toggle('full',s.vf===3);
 const mx=s.vm?SCAP:VMS,cm=s.vm?CSS/SCAP*100:100,sv=$('salvo');sv.hidden=false;
 sv.innerHTML=`<span class="lbl2">${s.vm?'Star':'Souls'}</span><span class="sv"><i style="width:${Math.min(100,s.souls/mx*100)}%"></i>${s.vm?`<em style="left:${cm}%"></em>`:''}</span><b>${s.souls}</b>`;
 sv.classList.toggle('cap',s.vm?s.souls>=35:s.souls>=VMS);sv.title=s.vm?`${s.souls} souls stored (Collapsing Star at ${CSS}, cap ${SCAP})`:`${s.souls} of ${VMS} souls for Void Metamorphosis`;
 renderSAO([{at:'inner',on:!!s.sb,id:'sb',c1:'#f5d0fe',c2:'#a21caf',label:'Soulburst',n:0},{at:'top',on:!!s.erad,id:'er',c1:'#ede9fe',c2:'#7e22ce',label:'Eradicate'}]);
 $('auras').innerHTML=aura(s.vm,'vm','#e9d5ff','#3b0764','Void Metamorphosis','')+aura(s.erad,'erad','#ede9fe','#6b21a8','Moment of Craving','')+aura(s.vf>0,'vf','#ddd6fe','#4c1d95','Voidfall','',s.vf)+aura(s.vm&&s.emp>0,'emp','#c7d2fe','#312e81','Emptiness',s.emp?s.emp+'%':'')+aura(s.immA>0,'imm','#99f6e4','#115e59','Soul Immolation',s.immA?s.immA+'s':'');
 const sit=(on,ic,c,yes,no)=>`<div class="sit${on?' on':''}" data-ic="${ic}" style="--sc:${c}">${E.SIT[ic]}<span>${on?yes:no}</span></div>`;
 $('chips').innerHTML=sit(s.moving,'move','#2563eb','MUST MOVE','Standing still')+sit(s.hit,'hit','#dc2626','TAKING DAMAGE','Not being hit')+sit(s.cast,'cast','#7c3aed','ENEMY CASTING','No cast to interrupt');
}
function tutorSteps(o){
 const s={...o},L=[];const aoe=s.targets>=3;const C=s.vm?'DEV':'CON',RP=s.erad?'ERAD':s.vm?'CULL':'REAP';
 const rOk=s.reap>0;
 const add=(area,q,a,mk,act?)=>L.push({area,q,a,mk,act});
 const chk=(ok,act,area,need,miss,lab)=>{if(!known(act))return false;add(area,lab||`${SP[act].n}?`,ok?`Yes: ${need}.`:`Not this one: ${miss.filter(Boolean).join(', ')}.`,ok?'y':'n',ok?act:null);return ok};
 const danger=s.hp<35&&s.hit&&s.blur;
 add(['hpBar','chips'],'Are you in danger?',`Health ${s.hp}%, ${s.hit?'taking damage':'not being hit'}. `+(danger?'Under 35% while being hit, and Blur is ready: Blur.':s.hp<35&&s.hit?'Low and being hit, but Blur is on cooldown. Keep going.':'Not under 35% while being hit, so keep going.'),danger?'y':'n',danger?'DEF':null);if(danger)return L;
 const dOk=s.cast&&s.dis;
 add(['chips','slot-DIS'],'Does anything need interrupting?',!s.cast?'No: nothing is casting.':dOk?'Yes: an enemy is casting and Disrupt is ready (off the GCD).':'An enemy is casting, but Disrupt is on cooldown. Carry on.',dOk?'y':s.cast?'n':'i',dOk?'DIS':null);if(dOk)return L;
 add(['chips'],'Do you have to move?',s.moving?'Yes: Void Ray and Collapsing Star are out; everything else works on the move.':'No.',s.moving?'y':'n');
 add(['auras','mpBar'],'Are you in Void Metamorphosis?',s.vm?`Yes: Fury ${s.fury} is draining. Use the demon-form list.`:`No: build souls (${s.souls}/${VMS}).`,'i');
 const dump=rOk&&s.vf>=3&&!s.erad,still=!s.moving;
 const reapNeed=(aoe)=>!rOk?'no Reap charge':!(s.frag>=4)?`${s.frag} souls on the ground`:aoe&&!s.erad?'no Moment of Craving (Eradicate isn\'t up)':'';
 if(!s.vm){
  if(aoe&&chk(s.souls>=VMS&&s.fury>=100&&still,'VR',['salvo','mpBar'],'you\'re about to transform: fire Void Ray first',[s.souls<VMS&&`only ${s.souls} souls`,s.souls>=VMS&&s.fury<100&&`only ${s.fury} Fury`,s.moving&&'you have to move'],'Void Ray before transforming?'))return L;
  if(chk(s.souls>=VMS,'VM',['salvo','slot-VM'],'50 souls',[`${s.souls} of ${VMS} souls`],'Void Metamorphosis?'))return L;
  if(chk(s.sb,'CON',['sao'],'Soulburst is up: instant Consume',['no Soulburst'],'Soulburst?'))return L;
  add(['tgtL'],'How many enemies?',aoe?`${s.targets}: AoE list.`:`${s.targets}: single-target list.`,'i');
  if(chk(rOk&&s.frag>=4&&(!aoe||s.erad),RP,['cpRow','slot-'+RP],aoe?'Eradicate is up and 4+ souls are on the ground':'4+ souls on the ground',[reapNeed(aoe)],aoe?'Eradicate?':'Reap?'))return L;
  if(chk(s.fury>=100&&still,'VR',['mpBar'],'100+ Fury',[s.fury<100&&`${s.fury} Fury`,s.fury>=100&&s.moving&&'you have to move'],'Void Ray?'))return L;
  if(chk(dump,RP,['cpRow','slot-'+RP],'3 Voidfall stacks: call down the meteors',[!rOk&&'no Reap charge',rOk&&s.vf<3&&`${s.vf} Voidfall`,s.erad&&'Eradicate is up'],'Voidfall dump?'))return L;
  if(chk(s.immR&&!(s.immA>0),'IMM',['slot-IMM'],'it\'s ready',[!s.immR&&'it\'s on cooldown',s.immA>0&&'it\'s already burning'],'Soul Immolation?'))return L;
  chk(true,'CON',['mpBar'],'your builder, and it works on the move',[],'Otherwise?');return L;
 }
 add(['tgtL'],'How many enemies?',aoe?`${s.targets}: AoE list.`:`${s.targets}: single-target list.`,'i');
 const vrGo=s.vrR&&still;
 if(aoe){
  if(chk(vrGo&&!s.erad,'VR',['slot-VR'],'Void Ray is ready and Eradicate isn\'t: get Moment of Craving',[!s.vrR&&'Void Ray is on cooldown',s.erad&&'Eradicate is already up',s.moving&&'you have to move'],'Void Ray for Eradicate?'))return L;
  if(chk(s.souls>=CSS&&still,'CS',['salvo'],'30+ souls',[s.souls<CSS&&`${s.souls} souls stored`,s.souls>=CSS&&s.moving&&'you have to move'],'Collapsing Star?'))return L;
  if(chk(rOk&&s.erad&&(s.vf>=3||s.frag>=4),RP,['cpRow','slot-'+RP],'Eradicate is up with enough souls or Voidfall',[!rOk&&'no charge',!s.erad&&'Eradicate isn\'t up',s.erad&&`${s.frag} souls on the ground, Voidfall ${s.vf}`],'Eradicate?'))return L;
  if(chk(vrGo,'VR',['slot-VR'],'it\'s off cooldown',[!s.vrR&&'on cooldown',s.vrR&&s.moving&&'you have to move'],'Void Ray?'))return L;
 } else {
  if(chk(s.sb,'DEV',['sao'],'Soulburst: instant Devour',['no Soulburst'],'Soulburst?'))return L;
  if(chk(rOk&&s.frag>=4,RP,['cpRow','slot-'+RP],'4+ souls on the ground',[!rOk&&'no Reap charge',rOk&&`${s.frag} souls on the ground`],'Cull?'))return L;
  if(chk(s.souls>=CSS&&!s.vrR&&still,'CS',['salvo'],'30+ souls while Void Ray is on cooldown',[s.souls<CSS&&`${s.souls} souls stored`,s.vrR&&'Void Ray is ready, which goes first',s.moving&&'you have to move'],'Collapsing Star?'))return L;
  if(chk(vrGo&&(s.fury>=100||s.fury<55),'VR',['slot-VR'],'it\'s off cooldown and pauses the drain',[!s.vrR&&'on cooldown',s.vrR&&s.moving&&'you have to move',s.vrR&&s.fury>=55&&s.fury<100&&`Fury ${s.fury} is between 55 and 99`],'Void Ray?'))return L;
 }
 if(chk(dump,RP,['cpRow','slot-'+RP],'3 Voidfall stacks: call down the meteors',[!rOk&&'no charge',s.vf<3&&`${s.vf} Voidfall`,s.erad&&'Eradicate is up'],'Voidfall dump?'))return L;
 if(chk(s.immR&&!(s.immA>0)&&s.fury<40,'IMM',['slot-IMM'],'Fury is under 40 and it\'s ready',[s.fury>=40&&`Fury ${s.fury}`,!s.immR&&'on cooldown',s.immA>0&&'already burning'],'Soul Immolation?'))return L;
 chk(true,'DEV',['mpBar'],'your filler, and it works on the move',[],'Otherwise?');return L;
}
/* ---------- Devourer (retail) tab content ---------- */
const CLS={
 cls:'Demon Hunter',col:'#A330C9',
 title:'Devourer Demon Hunter Rotation Trainer',
 sub:`World of Warcraft: Midnight · patch 12.1.7 · SimulationCraft\'s Annihilator priority list, ${V==='m'?'Mythic+':'raid'}`,
 tag:`<b>Annihilator</b> · ${V==='m'?'Mythic+':'Raid'}`,
 res:'Fury',winTab:'Demon Form Window',
 startNote:' with 30 Fury and about half the souls for Void Metamorphosis (you\'ve built up before the pull)',
 winIntro:'The Annihilator opener into Void Metamorphosis, and entering demon form on a pack. Press Play to watch them, or read the table.'
};
const TUT={
 read:[
  ['Health and Fury','Health (green) sits above your Fury bar, which caps at 120. Outside demon form Void Ray costs 100. In <b>Void Metamorphosis</b> Fury drains faster and faster; when it hits 0 you drop out, so the bar glows when it\'s nearly empty.'],
  ['Souls and Voidfall','Under the bars: three <b>Voidfall</b> pips (at 3, Reap calls down meteors) and the <b>soul counter</b>. Outside demon form it fills to 50 for Void Metamorphosis; inside it\'s the souls stored for <b>Collapsing Star</b> (30, marked) with a cap of 40. The souls lying on the ground, which Reap collects, are in the Situation summary and the hints.'],
  ['Proc overlays','Violet arcs on both sides: <b>Soulburst</b> (your next Consume or Devour is instant and explodes). A dome on top: <b>Eradicate</b> is ready (a full Void Ray gave Moment of Craving).'],
  ['Your buffs','Above your health bar: <b>Void Metamorphosis</b>, <b>Moment of Craving</b>, <b>Voidfall</b> with its stacks, <b>Emptiness</b> haste in demon form and <b>Soul Immolation</b> while it burns.'],
  ['Your target','Your target shows <b>Catastrophe</b> after Voidfall meteors hit it (25% more damage from you for 8 s). The count badge says how many enemies there are, which decides single-target or AoE.'],
  ['Buttons that change','Consume turns into <b>Devour</b> in demon form, and Reap into <b>Cull</b> (and into <b>Eradicate</b> after a full Void Ray), on the same key, like in the game. Reap\'s charges show in the corner of its button.']
 ],
 order:'The trainer\'s answers follow <b>SimulationCraft\'s Annihilator action priority list</b> (written by the spec\'s theorycrafters and kept up to date in the simc repository), with survival and interrupts checked first. Top Warcraft Logs Annihilator runs back up the timings: Void Ray every 7–8 s and six or seven Collapsing Stars per demon form.'
};
const LAD=[
 ['#94a3b8','Health under 35% and taking damage?',['DEF'],'Blur'],
 ['#0284c7','Enemy casting and Disrupt ready?',['DIS'],'interrupt (off the GCD)'],
  ['#581c87','Outside demon form',['VM','CON','REAP','VR','REAP','IMM','CON'],'Void Metamorphosis at 50 souls · Soulburst Consume · Reap at 4+ souls · Void Ray at 100 Fury · Reap for 3 Voidfall · Soul Immolation · Consume'],
 ['#1e1b4b','In Void Metamorphosis',['DEV','CULL','CS','VR','CULL','IMM','DEV'],'Soulburst Devour · Cull at 4+ souls · Collapsing Star while Void Ray is down · Void Ray · Cull for 3 Voidfall · Soul Immolation at low Fury · Devour'],
 ['#9333ea','AoE (3+ enemies)',['VR','VR','CS','ERAD','VR'],'Void Ray right before transforming · in demon form: Void Ray for Moment of Craving · Collapsing Star at 30+ souls · Eradicate at 4+ souls · Void Ray on cooldown']
];
const ROT={intro:'Annihilator is a caster. Outside <b>Void Metamorphosis</b> you build souls with <b>Consume</b>, <b>Reap</b> and <b>Void Ray</b> until you have 50, then transform. In demon form Fury drains, Consume becomes <b>Devour</b> and every 30 souls buys a <b>Collapsing Star</b>; Void Ray goes on cooldown and pauses the drain. <b>Voidfall</b> stacks (from Consume and full Void Rays) turn your next Reap into three meteors. SimulationCraft\'s list is close to the same inside and outside demon form.',
 lists:[['Always check first',[['DEF','Blur','Under 35% health and taking damage.'],['DIS','Disrupt','An enemy is casting and it\'s ready.'],]],
  ['Outside Void Metamorphosis',[['VM','Void Metamorphosis','50 souls (with potion and trinkets).'],['CON','Consume','Soulburst is up.'],['REAP','Reap','4+ souls nearby (with Eradicate up in AoE).'],['VR','Void Ray','100 Fury.'],['REAP','Reap','3 Voidfall stacks.'],['IMM','Soul Immolation','When ready.'],['CON','Consume','Filler.']]],
  ['In Void Metamorphosis',[['DEV','Devour','Soulburst is up (single target).'],['CULL','Cull / Eradicate','4+ souls nearby.'],['CS','Collapsing Star','30+ souls while Void Ray is on cooldown.'],['VR','Void Ray','Off cooldown (pauses the drain); single target only at 100+ or under 55 Fury.'],['CULL','Cull','3 Voidfall stacks.'],['IMM','Soul Immolation','Fury under 40.'],['DEV','Devour','Filler.']]],
  ['AoE (3+ enemies)',[['VR','Void Ray','Right before Void Metamorphosis, and in demon form while Eradicate isn\'t up.'],['CS','Collapsing Star','In demon form at 30+ souls.'],['ERAD','Eradicate','4+ souls (or 3 Voidfall) once Moment of Craving is up.'],['VR','Void Ray','Off cooldown.']]]],
 note:'SimC also keeps Eradicate up by timing, and uses Voidblade and The Hunt when Devourer\'s Bite is talented; the trainer models neither (no Moment of Craving timer, no Voidblade), so it uses Eradicate at the soul counts above.'};
const WINS={
 std:{n:'Single-target opener',WL:22,segs:[[0,1,'Pre-pull','#475569'],[1,9,'Build souls','#4c1d95'],[9,22,'Void Metamorphosis','#7e22ce']],
  L:[['IMM',0,0,'Soul Immolation 2 s before the pull: 30 Fury and 3 souls.'],['CON',0,1,'Consume 1 s before the pull.'],['CON',1,2,'Consume.'],['CON',2,3,'Consume.'],['REAP',3,4,'Reap with 4+ souls.'],['CON',4,5,'Consume.'],['CON',5,6,'Consume: that\'s 100 Fury.'],['VR',6,9,'Void Ray when you can afford it. Method: if it\'s available, make it your last cast before transforming (but don\'t delay demon form for it). A full channel gives Moment of Craving and a Voidfall stack.'],
   ['VM',9,10,'Void Metamorphosis with Potion of Recklessness and trinkets: full Fury, 3 Voidfall, Reap reset.'],['CS',10,12,'Collapsing Star (Dark Matter adds a meteor shower to the first one).'],['ERAD',12,13,'Eradicate / Cull: 3 Voidfall stacks call down three meteors.'],['VR',13,16,'Void Ray: free in demon form, pauses the drain.'],['CS',16,18,'Collapsing Star.'],['CULL',18,19,'Cull with 4+ souls.'],['DEV',19,20,'Devour.'],['DEV',20,21,'Devour.'],['DEV',21,22,'Devour until Void Ray or Collapsing Star is back.']]},
 aoe:{n:'AoE: entering demon form on a pack',WL:16,segs:[[0,4,'Build souls','#4c1d95'],[4,16,'Void Metamorphosis','#7e22ce']],
  L:[['CON',0,1,'Consume (Soulburst first if it\'s up).'],['VR',1,4,'Void Ray right before transforming, so Eradicate is ready.'],['VM',4,5,'Void Metamorphosis.'],['ERAD',5,6,'Eradicate: the cone hits the pack, and 3 Voidfall means meteors.'],['CS',6,8,'Collapsing Star.'],['VR',8,11,'Void Ray.'],['ERAD',11,12,'Eradicate with 8–10 souls.'],['CS',12,14,'Collapsing Star before you pass 40 souls.'],['DEV',14,15,'Devour.'],['DEV',15,16,'Devour.']]}
};
function resPath(L){let v=0,vm=false;const pre=[];L.forEach(([a],i)=>{pre[i]=v;if(a==='VM'){vm=true;v=FMAX}else if(a==='CON')v+=12;else if(a==='DEV')v+=8-7;else if(REAPS.includes(a))v+=10-(vm?7:0);else if(a==='VR')v=vm?v+10:v-90;else if(a==='IMM')v+=30;else if(a==='CS')v-=4;v=Math.max(0,Math.min(FMAX,v))});return pre}
const RESN='Fury before';
const TAL={
 hero:{n:'Annihilator (hero talents)',why:'Icy Veins and wow.gg recommend Annihilator for raid and Mythic+; Method covers both. Heads-up from the logs: among the top Season 2 Warcraft Logs runs only a few Devourers play Annihilator (4 of 43 top Mythic+ runs, 5 of 32 top Mythic raid parses); most play Void-Scarred. The trainer drills Annihilator as requested.',
  core:[['Voidfall','Consume has a 35% chance to grant a stack; at 3 stacks, Reap calls down a meteor.'],['Meteoric Fall','At 3 stacks, Reap spends all three for three meteors.'],['Mass Acceleration','Entering Void Metamorphosis gives 3 stacks and resets Reap.'],['Meteoric Rise','Void Ray +15%; a full channel gives a Voidfall stack.'],['World Killer','The third meteor in a row is bigger and gives a soul.'],['Catastrophe','Meteor targets take 25% more damage for 8 s.'],['Dark Matter','The first Collapsing Star after transforming adds a meteor shower.'],['Otherworldly Focus','Collapsing Star and meteors +30% on a single target.']],
  choices:[['Celestial Echoes','Harness the Cosmos','Consume: +2 Fury and +15% damage (vs meteors +15%).'],['Swift Erasure','Phase Shift / Path to Oblivion','Voidfall stacks give Haste (vs damage reduction or speed).'],['Doomsayer','Final Hour','Void Ray in the first 5 s of combat calls 3 meteors (vs Voidfall bonuses lingering).']]},
 spec:[['Void Metamorphosis, Collapsing Star','50 souls unlock demon form; every 30 souls inside unlock Collapsing Star. Fury drains until you drop out.'],['Void Ray','3 s channel. 100 Fury outside demon form; free on a cooldown inside, where it pauses the drain.'],
  ['Moment of Craving, Eradicate, Final Breath','A full Void Ray resets Reap, makes it collect 6 more souls and turns it into Eradicate, a 25-yard cone; its last tick hits 300% harder.'],['Soulshaper, Second Helping, Umbral Blade','Reap: +8% damage per soul gathered, 2 charges, hasted cooldown.'],
  ['Predator\'s Thirst, Improved Consume','Consume generates a soul and casts faster.'],['Impending Apocalypse, Midnight, Star Fragments','Each Collapsing Star makes the next 20% stronger; it always crits and gives 3 souls.'],['Emptiness','Each soul consumed in demon form gives 0.25% Haste, up to 25%.'],
  ['Soul Immolation, Tempered Soul, Singed Spirit','Heal, 30 Fury plus 12 over time and 3 souls; two charges on a 30 s shorter cooldown.'],['Voidpurge, Voidglare Boon, Student of Suffering','Void Ray: shorter cooldown in demon form, 10 Fury after a full channel, Mastery and Fury over time.'],['Rolling Torment','When demon form ends, each unused soul gives 5 Fury and 0.5% damage for 12 s.']],
 diff:V==='m'?'Mythic+: the same priority, with the AoE list on packs: one Void Ray right before transforming, Eradicate once Moment of Craving is up, and Collapsing Star at 30+ souls. Demon Muzzle (Disrupt cuts magic damage taken) is Method\'s Mythic+ defensive pick.':'Raid: the single-target list on bosses. Icy Veins notes this season\'s raid doesn\'t suit Devourer\'s spread cleave well, so most of your damage is the Collapsing Star ramp inside each demon form.',
 top:'<p>From top Warcraft Logs runs (1–2 Dec 2026; Annihilator players only):</p><ul><li><b>Casts per minute, raid:</b> Devour 19, Void Ray 7.5, Consume 7.3, Collapsing Star 3.5, Soul Immolation 1.6, Cull 0.7, Reap 0.5.</li><li><b>Casts per minute, Mythic+:</b> Devour 14.5, Consume 6.9, Void Ray 6.6, Collapsing Star 3.2, Soul Immolation 1.5, Cull 1.1.</li><li><b>Demon form:</b> about 45 s per form with roughly 25 s of building in between; Void Ray every 7–8 s and a Collapsing Star every 7 s inside.</li><li><b>Buffs:</b> Feast of Souls up over 90%, Collapsing Star\'s build-up about 55%, Soulburst about 1.5 per minute, Voidfall consumed 4–10 times a minute.</li></ul>',
 link:'https://www.method.gg/guides/devourer-demon-hunter/playstyle-and-rotation'
};
const SPELLS=[
 ['Consume','rot','Builder outside demon form: Fury, a soul and Voidfall chances. Castable while moving.'],['Devour','rot','Consume in demon form: faster, more Fury against the drain, shortens Cull.'],
 ['Reap','rot','Instant; gathers up to 4 souls. Cull in demon form, Eradicate (a cone) after a full Void Ray.'],['Void Ray','rot','3 s channel. 100 Fury outside demon form; free on a cooldown inside.'],
 ['Collapsing Star','rot','Demon form only, every 30 souls. Your biggest hit.'],['Void Metamorphosis','cd','50 souls: full Fury, 3 Voidfall, Reap reset, empowered spells.'],['Soul Immolation','cd','Heal, Fury and souls; cast as demon form ends.'],
 ['Disrupt','util','Interrupt, off the GCD.'],['Blur','surv','25% damage reduction for 10 s.'],['Darkness','surv','Group damage avoidance; Method: not the best raid cooldown because it\'s random.'],['Shift','util','Teleport to a spot; First In, Last Out adds a shield.'],['Void Nova','util','2 s stun on nearby enemies.']
];
const ST=[
 {k:'int',n:'Intellect',c:'#7c3aed',w:1,what:'Your main stat.',why:'Main stat.'},
 {k:'mastery',n:'Mastery',c:'#16a34a',w:.6,what:'Monster Within: more damage, more in demon form.',why:'wow.gg: first secondary for raid, Mythic+ and Delves.'},
 {k:'haste',n:'Haste',c:'#0891b2',w:.55,what:'Faster casts and channels, shorter Reap and Void Ray cooldowns.',why:'Second.'},
 {k:'crit',n:'Critical Strike',c:'#e0a800',w:.5,what:'Chance for extra damage (Calamitous makes crits hit harder).',why:'Third.'},
 {k:'vers',n:'Versatility',c:'#64748b',w:.4,what:'Damage and damage reduction.',why:'Last.'}
];
const STNOTE='wow.gg\'s order for every content type: Intellect, Mastery, Haste, Critical Strike, Versatility. The weights are estimates; item level usually matters more than the mix.';
const BP=null;
const CONS=[
 ['Consumables',[['Potion of Recklessness','Combat potion','core','Use it with Void Metamorphosis (Method\'s opener).'],['Flask of the Magisters','Flask','core','wow.gg\'s pick.'],['Thalassian Phoenix Oil','Weapon oil','core',''],['Concentrated Silvermoon Health Potion','Health potion','sit','Emergency healing.'],['Void-Touched Augment Rune','Augment rune','prog',''],['Champion\'s Bento','Food','core','wow.gg\'s pick.']]],
 ['Gear and gems (wow.gg)',[['Jan\'thrazet, the Soul Fang','Main hand','core',''],['Baleful Hexblade','Off hand','core',''],['Powerful Eversong Diamond','Gems','core','Then one of each colour, favouring Mastery.']]]
];
const SRC=[
 ['Rotation',[
  ['Method: Devourer Demon Hunter rotation','https://www.method.gg/guides/devourer-demon-hunter/playstyle-and-rotation','Cross-check: Annihilator guide and opener'],
  ['SimulationCraft: Devourer action priority list','https://github.com/simulationcraft/simc/blob/midnight/ActionPriorityLists/default/demonhunter_devourer.simc','The priority list the trainer follows; cast shares are checked against a SimC run with scripts/simc'],
  ['Icy Veins: Devourer rotation and cooldowns','https://www.icy-veins.com/wow/devourer-demon-hunter-pve-dps-rotation-cooldowns-abilities','Soulburst and the tier set, Void Ray and Reap cooldowns, Void Metamorphosis drain'],
  ['Icy Veins: Devourer guide','https://www.icy-veins.com/wow/devourer-demon-hunter-pve-dps-guide','Hero talent recommendation and Season 2 tuning'],
  ['wow.gg: Devourer Demon Hunter guide','https://wow.gg/guides/demon-hunter-devourer','Stat priority, gear, consumables']]],
 ['Data',[
  ['Warcraft Logs: Devourer rankings','https://www.warcraftlogs.com/zone/rankings/53','Top raid and Mythic+ runs the cast rates and timings come from'],
  ['Wowhead: Devourer talent builds','https://www.wowhead.com/guide/classes/demon-hunter/devourer/talent-builds-pve-dps','Talent builds (not readable by the trainer\'s tools; check it in your browser)']]]
];
const THEORY=[
 ['th-model','The core idea: build souls, transform, spend souls',`<p>Everything runs on souls. Outside demon form, Consume, Reap, Void Ray and Soul Immolation gather 50 souls for <b>Void Metamorphosis</b>. Inside, every 30 souls is a <b>Collapsing Star</b>, and each Star makes the next 20% stronger, so the longer a demon form lasts, the harder it hits. Top logs show about 45 s inside and 25 s outside.</p>`],
 ['th-drain','Keeping demon form alive',`<p>In demon form Fury drains, faster the longer you stay. Devour gives Fury back, Void Ray stops the drain while you channel and Collapsing Star slows it, so Void Ray goes out on cooldown. When Fury hits 0 you drop out; Rolling Torment turns unused souls into Fury, and Soul Immolation as you leave starts the next build-up.</p>`],
 ['th-vf','Voidfall and meteors',`<p>Consume (35%) and every full Void Ray add a Voidfall stack. At 3, your next Reap calls down three meteors (Meteoric Fall); the third is bigger and gives a soul, and the target takes 25% more damage for 8 s (Catastrophe). Entering demon form hands you 3 stacks and a fresh Reap, so Cull or Eradicate comes early in every form.</p>`],
 ['th-tier','The tier set',`<p><b>The trainer assumes the full 4-piece.</b> 2-piece: a Reap that gathers 4+ souls has a 20% chance to make your next Consume instant and explode (Soulburst). 4-piece: Soulburst gives 2 souls and Moment of Craving, and Reap deals 10% more damage. That\'s why Reap waits for 4 souls and why Soulburst is always first.</p>`],
 ['th-aoe','AoE',`<p>On packs, fire Void Ray just before transforming so Eradicate (a 25-yard cone) is ready inside. Eradicate with 4+ souls once Moment of Craving is up, and in demon form Void Ray for Moment of Craving, then Collapsing Star at 30+ souls (SimulationCraft, Method, Icy Veins).</p>`],
 ['th-hero','Annihilator or Void-Scarred?',`<p>Icy Veins calls Annihilator the pick for all content in 12.1.5, but notes it has "fallen slightly behind" after the patch. The top Warcraft Logs runs agree with the second half: most top Devourers play Void-Scarred, which adds melee combos (Voidblade, Reaper\'s Toll, Pierce the Veil). Annihilator is the simpler, pure-caster version.</p>`]
];
const CHART={title:'Fury through the single-target opener',max:FMAX,ticks:[0,30,60,100,120],path:L=>{const pre=resPath(L);const P=[];L.forEach(([a,t0,t1],i)=>{P.push([t0,pre[i]]);const nx=i+1<L.length?pre[i+1]:pre[i];P.push([t1,nx])});return P},cap:'Consume and Reap build Fury; Void Ray outside demon form takes 100. Void Metamorphosis refills it, then it drains. Dashed line: 100, what Void Ray costs. Shaded: demon form.',band:[9,22],line:100};
/** Columns in the main action bar (0 = the stylesheet default). */
const BAR_COLS=0;

const ICONS = iconData.icons;
return { ICONS, BAR_COLS, NS, SP, CAST, CDMAX, RULE, decide, NUDGE, hintsFor, VARS, BOOL, MX, MY, DEF_ST, newFight, onTargetDeath, onNewPack, view, INSTANT, simStep, genState, CAT, descState, AGL, BAR1, BAR2, GLY, DEB, CDK, cdTimes, onCd, chargeOf, blockOf, glowOf, ERR, NOGCD, spellFx, morph, mapAct, renderRes, tutorSteps, CLS, TUT, LAD, ROT, WINS, resPath, RESN, TAL, SPELLS, ST, STNOTE, BP, CONS, SRC, THEORY, CHART, TALENTS };
}
