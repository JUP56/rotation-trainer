import iconData from './icons.json';
import talentData from './talents.json';
import buildList from './builds.json';
import { loadTalents } from '../../core/talentBuild';
import { $, rnd, ch, pick, R, sec, RM } from '../../core/util';
import type { FightState, SpecModule } from '../../engine/types';

/**
 * Retail Demonology Warlock, Diabolist hero talents: everything the shared retail engine needs to know
 * about this spec (spells, priority rules, combat model, HUD pieces, tab content). The priority list follows
 * SimulationCraft's Demonology action list (`diabolist`, midnight branch, see scripts/simc/README.md);
 * scripts/simc/compare.mjs checks the cast shares against a SimC run of the same build. Spell numbers
 * (costs, cast times, cooldowns, durations) come from SimC's spell data. E is the engine API.
 */
export function defineDemonology(V: string, E: any): SpecModule {
const { baseFight, ttdOf, coreStep, bolt, burst, nova, beam, drop, patch, pull, power, renderSAO, aura } = E;
const NS='dm'+V+'.';
/* Talents: the spells and procs the imported build has. With no build the trainer assumes the popular
   Mythic+ build (Implosion, Grimoire: Imp Lord, no Power Siphon, no Summon Doomguard, no Doom). */
const GATES: Record<string,string[]>={PS:['Power Siphon'],IMPL:['Implosion'],GRIM:['Grimoire: Imp Lord'],DG:['Summon Doomguard'],RUIN:['Ruination'],DB:['Demoniac']};
const TALENTS=loadTalents('demonology',talentData as any,buildList as any,'Diabolist',GATES,{PS:'Power Siphon',IMPL:'Implosion',GRIM:'Grimoire: Imp Lord',DG:'Summon Doomguard',RUIN:'Ruination',DB:'Demoniac'});
const TS=TALENTS.set;
/** Has the talent: from the imported build, or the stated default when nothing is imported. */
const H=(n:string,d=true)=>TS.active?TS.has(n):d;
const known=(k:string)=>k==='PS'?H('Power Siphon',false):k==='DG'?H('Summon Doomguard',false):(GATES[k]||[]).every(n=>H(n));
const DIAB=H('Diabolic Ritual'),COVEN=DIAB&&H('Secrets of the Coven'),IMACH=DIAB&&H('Infernal Machine'),DOOMT=H('Doom',false);
const REIGN=H('Reign of Tyranny'),THAB=H('To Hell and Back'),DOMN=TS.active?TS.rank('Dominion of Argus'):4,DOMR=H('Dominion of Argus');
/** Haste from SimC profile (21.45%); CORE_IMP is the effective Demonic Core chance per fading imp, calibrated so Demonbolt and Shadow Bolt shares match SimC (the real chance is 10%, but SimC also has more imps out than the trainer models). */
const HASTE=1.215,GCD=1.5,IMPLIFE=11,CORE_IMP=.14,TYRLEN=REIGN?20:15;
const SP={
 SB:{n:'Shadow Bolt',k:'1',c:'#6d28d9',t:'#fff'}, IB:{n:'Infernal Bolt',k:'1',c:'#ea580c',t:'#fff'},
 DB:{n:'Demonbolt',k:'2',c:'#be185d',t:'#fff'}, HOG:{n:'Hand of Gul\'dan',k:'3',c:'#15803d',t:'#fff'}, RUIN:{n:'Ruination',k:'3',c:'#7e22ce',t:'#fff'},
 DS:{n:'Call Dreadstalkers',k:'4',c:'#047857',t:'#fff'}, IMPL:{n:'Implosion',k:'5',c:'#c2410c',t:'#fff'},
 TYR:{n:'Summon Demonic Tyrant',k:'6',c:'#9a3412',t:'#fff'}, GRIM:{n:'Grimoire: Imp Lord',k:'7',c:'#0e7490',t:'#fff'},
 PS:{n:'Power Siphon',k:'8',c:'#4d7c0f',t:'#fff'}, DG:{n:'Summon Doomguard',k:'9',c:'#7f1d1d',t:'#fff'},
 SL:{n:'Spell Lock',k:'E',c:'#0284c7',t:'#fff'}, UR:{n:'Survive: Unending Resolve',k:'R',c:'#94a3b8',t:'#1b1428'},
 MOVE:{n:'Just move',k:'T',c:'#475569',t:'#fff'}
};
const CAST={SB:1.6,IB:1.2,DB:0,HOG:1.5,RUIN:.75,DS:0,IMPL:0,TYR:1.5,GRIM:0,PS:0,DG:0,SL:0,UR:0,MOVE:1.5};
const CDMAX={DS:20,IMPL:15,TYR:60,GRIM:120,PS:30,DG:120,SL:24,UR:180};
const INSTANT=['DB','DS','IMPL','GRIM','PS','DG','SL','UR','MOVE'];
const NOGCD=['SL','UR'];
const RULE={
 def:'Health under 35% while taking damage and Unending Resolve is ready: use it (40% less damage for 8 s). It\'s off the global cooldown; keep casting right after.',
 dis:'An enemy is casting and Spell Lock is ready: interrupt it. It\'s your Felhunter\'s ability and off the global cooldown.',
 ps:'Power Siphon: you have 1 Demonic Core or none and Wild Imps to sacrifice. It turns two imps into two Demonic Cores for Demonbolt, which is worth more than the imps\' last Fel Firebolts.',
 dom:'Dominion of Argus is open (the portal after Demonic Tyrant): Hand of Gul\'dan. Every second cast calls a demon to help, and each one gives a Soul Shard back.',
 grim:'Grimoire: Imp Lord is ready and you have a shard: summon it. It costs one shard, lasts 20 s and is on a 2 minute cooldown. SimC casts it as soon as it can.',
 dg:'Summon Doomguard is ready: cast it. Every Demonic Core you spend then takes 3 s off its cooldown.',
 ds:'Call Dreadstalkers is ready and Demonic Tyrant isn\'t about to line up badly: cast it. It costs no shards with Demonic Calling and its 12 s window feeds Demonic Tyrant. With Reign of Tyranny, hold it if Tyrant is 12 to 20 s away, so its window doesn\'t end just before Tyrant.',
 tyr:'Demonic Tyrant is ready and you have 5 shards: summon it. It empowers every imp and Dreadstalker you have out (10% more damage each) and lasts 20 s with Reign of Tyranny. SimC waits for 5 shards so Hand of Gul\'dan can be spammed straight afterwards. Line up your potion and on-use trinkets here: macro them onto the Tyrant key.',
 impl:'6 or more Wild Imps out and Implosion is ready, with 3+ enemies or To Hell and Back: Implosion. It explodes six of them. SimC counts imps perfectly and fires it the moment it can; in the game, watch the Wild Imp counter.',
 ruin:'Ruination is lit up (a Pit Lord came from Diabolic Ritual): cast it. It replaces Hand of Gul\'dan, costs no shards, hits everything near the target and summons imps like a Hand of Gul\'dan.',
 hog:'3 shards and Demonic Tyrant more than 5 s away, or you\'re capped at 5: Hand of Gul\'dan. It spends 3 shards for 3 Wild Imps and feeds Diabolic Ritual (each shard spent shortens it by a second).',
 ib:'Infernal Bolt is lit up (Mother of Chaos) and you\'re under 3 shards: cast it. It replaces Shadow Bolt and gives 3 shards at once.',
 doom:'Doom talent: Demonbolt with a Demonic Core on a target that has no Doom yet, with room for 2 more shards.',
 db:'You have a Demonic Core and room for 2 shards (under 4): Demonbolt. It is instant with a Core and gives 2 shards.',
 sb:'Nothing else applies: Shadow Bolt, your filler. It gives 1 shard.',
 ibF:'Nothing else applies and Infernal Bolt is up (your Shadow Bolt has turned into it): Infernal Bolt.',
 move:'You have to move and nothing instant is worth casting: just move. Demonbolt (with a Core), Call Dreadstalkers and Implosion all work on the move; Shadow Bolt and Hand of Gul\'dan don\'t.',
 mvDB:'You have to move: Demonbolt with a Demonic Core is instant, so cast it while you move.',
 mvDS:'You have to move: Call Dreadstalkers is instant, so cast it now.',
 mvIM:'You have to move: Implosion is instant, so use it on the move.'
};
/** The priority list, then swapped for what the build has. */
function decide(o){
 const s={...o},gcd=GCD/(HASTE*(s.tyr>0?1.08:1));
 if(s.hp<35&&s.hit&&s.ur) return['UR','def'];
 if(s.cast&&s.dis) return['SL','dis'];
 const afford=n=>s.shards>=n;
 const dsOk=s.dsR&&(!REIGN||!known('TYR')||s.tyrCd>=20+gcd||s.tyrCd<=12-gcd);
 const mv=s.moving;
 const r=(()=>{
  // Follows SimulationCraft's Demonology action list, `diabolist` branch (the same list serves a build with no hero tree).
  if(known('PS')&&s.core<=1&&s.imps>0&&s.psR) return['PS','ps'];
  if(DOMR&&s.dom&&!s.ruin&&afford(3)&&!mv) return['HOG','dom'];
  if(known('GRIM')&&s.grimR&&afford(1)) return['GRIM','grim'];
  if(known('DG')&&s.dgR&&afford(1)) return['DG','dg'];
  if(dsOk) return['DS','ds'];
  if(known('TYR')&&s.tyrR&&s.shards===5&&!mv) return['TYR','tyr'];
  if(known('IMPL')&&s.implR&&s.imps>=6&&(s.targets>2||THAB)) return['IMPL','impl'];
  if(DIAB&&s.ruin&&known('RUIN')&&!mv) return['RUIN','ruin'];
  if((afford(3)&&(!known('TYR')||s.tyrCd>5)||s.shards===5)&&!s.ruin&&!mv) return['HOG','hog'];
  if(COVEN&&s.ib&&s.shards<3&&!mv) return['IB','ib'];
  if(DOOMT&&known('DB')&&s.core>0&&s.shards<4&&!s.doom) return['DB','doom'];
  if(known('DB')&&s.core>0&&s.shards<4) return['DB','db'];
  if(mv) return null;
  return s.ib&&COVEN?['IB','ibF']:['SB','sb'];
 })();
 if(r) return r;
 // moving, and the list wants a cast: any instant that works, else just move
 if(s.core>0&&known('DB')) return['DB','mvDB'];
 if(s.dsR) return['DS','mvDS'];
 if(known('IMPL')&&s.implR&&s.imps>=1) return['IMPL','mvIM'];
 return['MOVE','move'];
}
const NUDGE={def:'Look at your health and the Situation row first.',dis:'An enemy is casting, and your interrupt is off the GCD.',ps:'Look at your Demonic Core count and the imps.',
 dom:'A portal is open after your Tyrant.',grim:'A cooldown on your bar is ready and you have a shard.',dg:'A cooldown on your bar is ready.',ds:'Your Dreadstalkers are ready. Check how far away Tyrant is.',
 tyr:'Look at your shards and the Tyrant cooldown.',impl:'Count your Wild Imps.',ruin:'Something on your Hand of Gul\'dan button has changed.',
 hog:'Count your shards, and check when Tyrant is back.',ib:'Your Shadow Bolt button has changed.',doom:'Check your Core and the target\'s debuffs.',db:'Do you have a Demonic Core?',
 sb:'Nothing special applies. What\'s your filler?',ibF:'Your filler button looks different.',move:'You have to move. Which spells work on the move?',mvDB:'You have to move. Which spells work on the move?',mvDS:'You have to move. Which spells work on the move?',mvIM:'You have to move. Which spells work on the move?'};

const VARS={
 shards:{l:'Soul Shards',v:[0,1,2,3,4,5]},
 core:{l:'Demonic Core',v:[0,1,2,3,4]},
 imps:{l:'Wild Imps',v:[0,2,4,6,8,10]},
 targets:{l:'Enemies',v:[1,2,3,4,5,8]},
 tyrCd:{l:'Tyrant cooldown (s)',v:[0,5,12,20,40,60]},
 ttd:{l:'Target lives (s)',v:[5,10,20,60]},
 hp:{l:'Health %',v:[100,80,60,40,30,20]}
};
const BOOL={tyrR:'Demonic Tyrant ready',dsR:'Call Dreadstalkers ready',implR:'Implosion ready',grimR:'Grimoire: Imp Lord ready',psR:'Power Siphon ready',dgR:'Doomguard ready',dom:'Dominion of Argus open',ruin:'Ruination (Pit Lord)',ib:'Infernal Bolt (Mother of Chaos)',doom:'Target has Doom',moving:'Must move',hit:'Taking damage',cast:'Enemy casting',dis:'Spell Lock ready',ur:'Unending Resolve ready'};
const MX='shards',MY='core';
const DEF_ST={shards:3,core:1,imps:4,targets:1,tyrCd:30,ttd:60,hp:90,tyr:0,tyrR:false,dsR:false,implR:true,grimR:false,psR:true,dgR:false,dom:false,ruin:false,ib:false,doom:false,art:0,dsT:0,moving:false,hit:false,cast:false,dis:true,ur:true};
/* ---------- Demonology combat model ---------- */
function newFight(focus){
 const f=baseFight(focus);
 f.log='Pull. Opener: Demonbolt before the pull, Grimoire: Imp Lord, Call Dreadstalkers, Shadow Bolt to 5 shards, Demonic Tyrant, then Hand of Gul\'dan.';
 const x: FightState={hp:100,shards:4,core:0,imps:[IMPLIFE-2,IMPLIFE-6],dsT:0,tyr:0,tyrCd:0,dsCd:0,implCd:0,grimCd:0,psCd:0,dgCd:0,dom:0,domC:0,art:0,rt:0,cyc:rnd(0,2),ruin:false,ib:false,doom:0,inner:rr12(),
  moving:false,hit:false,cast:false,cd:{SL:0,UR:0}};
 x.mobs=f.mobs0;delete f.mobs0;x.targets=x.mobs.length;f.x=x;return f;
}
function rr12(){return 4+R()*8}
function onTargetDeath(f,notes){f.x.doom=0}
function onNewPack(f,notes){f.x.doom=0}
function view(f){const x=f.x;
 return{shards:Math.floor(x.shards),core:x.core,imps:x.imps.length,targets:x.targets,ttd:ttdOf(f),hp:Math.round(x.hp),tyr:sec(x.tyr),tyrCd:Math.ceil(Math.max(0,x.tyrCd)),tyrR:x.tyrCd<=0&&known('TYR'),dsR:x.dsCd<=0,dsT:sec(x.dsT),
 implR:known('IMPL')&&x.implCd<=0,grimR:known('GRIM')&&x.grimCd<=0,psR:known('PS')&&x.psCd<=0,dgR:known('DG')&&x.dgCd<=0,dom:x.dom>0,domC:x.domC,ruin:x.ruin,ib:x.ib,doom:x.doom>0,art:x.art,rt:sec(x.rt),
 dis:x.cd.SL<=0,ur:x.cd.UR<=0,moving:x.moving,hit:x.hit,cast:x.cast,fid:f.id,
 cdT:{SL:Math.max(0,x.cd.SL),UR:Math.max(0,x.cd.UR),DS:Math.max(0,x.dsCd),IMPL:Math.max(0,x.implCd),TYR:Math.max(0,x.tyrCd),GRIM:Math.max(0,x.grimCd),PS:Math.max(0,x.psCd),DG:Math.max(0,x.dgCd)},
 mobs:x.mobs.map(m=>({...m,hp:Math.max(3,Math.round(m.hp))}))}}
/** Spending shards on a damaging spell: Demonic Art is used up, Diabolic Ritual starts or is shortened, and when it runs out the next Art appears. */
function spend(x,n,notes,arts,ritual=true){
 if(!DIAB)return;
 if(arts&&x.art>0){
  const a=x.art;x.art=0;
  if(a===2&&COVEN){x.ib=true;x.ibT=20;notes.push('Mother of Chaos: Infernal Bolt')}
  if(a===3){x.ruin=true;x.ruinT=20;notes.push('Pit Lord: Ruination')}
  if(a===1)notes.push('Overlord strikes');
 }
 if(!ritual)return;
 if(x.rt<=0)x.rt=20;
 x.rt-=n+(IMACH&&x.tyr>0?1:0);
 if(x.rt<=0){x.rt=0;x.art=x.cyc+1;x.cyc=(x.cyc+1)%3;notes.push(['Demonic Art: Overlord','Demonic Art: Mother of Chaos','Demonic Art: Pit Lord'][x.art-1])}
}
/** Effective Core chance per fading or imploded imp; a bit higher on packs, as in SimC's multi-target runs. */
function coreP(x){return CORE_IMP*(1+.12*(Math.min(x.mobs.length,5)-1))}
function addImps(x,n){for(let i=0;i<n;i++)x.imps.push(IMPLIFE*(.75+R()*.5))}
function core(x,k=1){x.core=Math.min(4,x.core+k)}
function simStep(f,a,rule){
 const x=f.x,notes=[],n=x.mobs.length;
 a=mapAct(a,view(f));
 // a move event ends after one cast on the move (as in the other retail models)
 const inst=INSTANT.includes(a)&&!(a==='DB'&&x.core<=0);
 if(x.moving&&inst)x.moving=false;
 const hs=HASTE*(x.tyr>0?1.08:1);
 const art=x.art>0;
 let dt=GCD/hs;
 if(NOGCD.includes(a))dt=0;
 else if(a==='SB')dt=Math.max(CAST.SB/hs*(art?.5:1),GCD/hs*.6);
 else if(a==='IB')dt=Math.max(CAST.IB/hs*(art?.5:1),GCD/hs*.6);
 else if(a==='HOG')dt=Math.max(CAST.HOG/hs*(art?.5:1),GCD/hs*.5);
 else if(a==='RUIN')dt=Math.max(CAST.RUIN/hs,GCD/hs*.5);
 else if(a==='TYR')dt=CAST.TYR/hs;
 else if(a==='DB'&&x.core<=0)dt=4.5/hs;
 let st=0,aoe=0,cap=8;
 const pets=1+.02*x.imps.length+(x.tyr>0?.35:0);
 if(a==='SB'){st=1.0;x.shards+=1}
 if(a==='IB'){st=2.2;x.shards+=3;x.ib=false;x.ibT=0}
 if(a==='DB'){
  st=1.7;x.shards+=2;
  if(x.core>0){x.core--;st*=1.35;if(x.psB>0){st*=1.3;x.psB--}if(DOOMT)x.doom=20;if(known('DG'))x.dgCd-=3}
 }
 if(a==='HOG'||a==='RUIN'){
  const used=a==='HOG'?Math.min(3,Math.floor(x.shards)):0;
  if(a==='HOG')x.shards-=used;
  st=a==='RUIN'?3.6:2.4*(art?1.2:1);aoe=a==='RUIN'?1.8:1.0;
  addImps(x,3);
  if(a==='RUIN'){x.ruin=false;x.ruinT=0}
  if(DOMR&&x.dom>0){
   x.domC++;if(x.domC>=2){x.domC=0;notes.push('Dominion of Argus: a demon joins you');st+=.8}
   if(DOMN>=3){x.shards+=1}
  }
  if(DOOMT&&x.doom>0)x.doom=Math.max(0,x.doom-3);
  spend(x,used,notes,true,a==='HOG');
 }
 if(a==='DS'){x.dsCd=CDMAX.DS;x.dsT=12;st=.6;spend(x,0,notes,false)}
 if(a==='TYR'){x.tyrCd=CDMAX.TYR;x.tyr=TYRLEN;st=.8;if(REIGN&&x.dsT>0)x.dsT+=15;if(DOMR){x.dom=15;x.domC=0}notes.push('Demonic Tyrant: every imp and Dreadstalker empowers it')}
 if(a==='IMPL'){
  const k=Math.min(6,x.imps.length);x.imps.sort((p,q)=>p-q);x.imps.splice(0,k);x.implCd=CDMAX.IMPL;
  st=.3;aoe=.45*k;cap=8;for(let i=0;i<k;i++)if(R()<coreP(x))core(x);
  notes.push(`${k} imps explode`);
 }
 if(a==='GRIM'){x.shards-=1;x.grimCd=CDMAX.GRIM;x.grimA=20;st=.5;spend(x,1,notes,false)}
 if(a==='DG'){x.shards-=1;x.dgCd=CDMAX.DG;x.dgA=12;st=.5;spend(x,1,notes,false)}
 if(a==='PS'){const k=Math.min(2,x.imps.length);x.imps.sort((p,q)=>q-p);x.imps.splice(0,k);core(x,k);x.psB=k;x.psCd=CDMAX.PS;notes.push(`${k} imps become Demonic Cores`)}
 if(a==='SL'){x.cd.SL=CDMAX.SL;if(x.cast)notes.push('interrupted');x.cast=false}
 if(a==='UR'){x.cd.UR=CDMAX.UR;x.hit=false}
 x.shards=Math.max(0,Math.min(5,x.shards));
 // demons and timers move on
 st+=pets*dt*.9;
 if(dt>0){
  const keep=[];let faded=0;for(const t of x.imps){const r=t-dt;if(r>0)keep.push(r);else faded++}
  x.imps=keep;for(let i=0;i<faded;i++)if(R()<coreP(x))core(x);
  if(x.dsT>0){x.dsT-=dt;if(x.dsT<=0){x.dsT=0;core(x,2);notes.push("Dreadstalkers fade: 2 Demonic Cores")}}
  if(H('Inner Demons')){x.inner-=dt;if(x.inner<=0){addImps(x,1);x.inner+=12}}
  if(x.tyr>0)x.tyr=Math.max(0,x.tyr-dt);
  if(x.dom>0)x.dom=Math.max(0,x.dom-dt);
  if(x.grimA>0)x.grimA=Math.max(0,x.grimA-dt);
  if(x.dgA>0)x.dgA=Math.max(0,x.dgA-dt);
  x.tyrCd-=dt;x.dsCd-=dt;x.implCd-=dt;x.grimCd-=dt;x.psCd-=dt;x.dgCd-=dt;
  if(x.doom>0)x.doom=Math.max(0,x.doom-dt);
  if(x.rt>0&&(x.rt-=dt)<=0){x.rt=0;x.art=x.cyc+1;x.cyc=(x.cyc+1)%3;notes.push(['Demonic Art: Overlord','Demonic Art: Mother of Chaos','Demonic Art: Pit Lord'][x.art-1])}
  for(const k in x.cd)x.cd[k]-=dt;
  if(x.ib&&(x.ibT-=dt)<=0)x.ib=false;
  if(x.ruin&&(x.ruinT-=dt)<=0)x.ruin=false;
 }
 coreStep(f,a,dt,st,aoe,cap,notes,{instant:inst});
}
/** Random practice states only offer what the build has. */
function genState(){const s=genState0();
 if(!known('PS'))s.psR=false;if(!known('IMPL'))s.implR=false;if(!known('GRIM'))s.grimR=false;if(!known('DG'))s.dgR=false;if(!known('TYR'))s.tyrR=false;
 if(!DIAB){s.ruin=false;s.ib=false;s.art=0;s.dom=false}else{if(!COVEN)s.ib=false;if(!known('RUIN'))s.ruin=false}
 if(!DOMR)s.dom=false;if(!DOOMT)s.doom=false;
 s.tyr=s.tyrCd>0?0:s.tyr;
 return s}
function genState0(){const s={...DEF_ST};
 s.shards=pick([0,1,2,3,3,4,5,5]);s.core=pick([0,0,1,1,2,3,4]);s.imps=pick([0,1,2,3,4,5,6,7,8,10]);s.targets=ch(.4)?1:pick([2,3,4,5,8]);
 s.tyrCd=ch(.3)?0:pick([3,5,8,12,18,25,40,55]);s.tyrR=s.tyrCd<=0;s.tyr=s.tyrR?0:(ch(.3)?pick([4,9,15]):0);if(s.tyr>0)s.tyrCd=Math.max(s.tyrCd,45);
 s.dsR=ch(.4);s.implR=ch(.6);s.grimR=ch(.2);s.psR=ch(.6);s.dgR=ch(.2);s.dom=s.tyr>0&&ch(.7);s.ruin=ch(.18);s.ib=!s.ruin&&ch(.18);s.doom=ch(.5);
 s.ttd=pick([5,10,20,60]);s.hp=ch(.15)?pick([15,25,30]):pick([50,70,90]);
 s.dis=ch(.6);s.ur=ch(.7);s.moving=ch(.12);s.hit=ch(.25);s.cast=ch(.1);return s}
const CAT={
 safe:{n:'Survival, movement and interrupts',r:['def','dis','move','mvDB','mvDS','mvIM'],f:V==='m'?'big':'adds',tip:'Health and the Situation row first. Spell Lock casts. On the move: Demonbolt with a Core, Call Dreadstalkers and Implosion work; Shadow Bolt and Hand of Gul\'dan do not.'},
 cds:{n:'Cooldowns: Tyrant, Dreadstalkers, Grimoire',r:['ps','dom','grim','dg','ds','tyr'],f:V==='m'?'mboss':'boss',tip:'Call Dreadstalkers whenever it\'s ready (watch Tyrant\'s timing with Reign of Tyranny). Demonic Tyrant at 5 shards. Dominion of Argus open: Hand of Gul\'dan. Grimoire: Imp Lord when ready.'},
 spend:{n:'Spending shards and imps',r:['impl','ruin','hog','ib'],f:V==='m'?'mboss':'boss',tip:'Implosion at 6+ imps on packs. Ruination when it lights up. Hand of Gul\'dan at 3+ shards (or at 5). Infernal Bolt when your Shadow Bolt changes.'},
 fill:{n:'Building: Demonbolt and Shadow Bolt',r:['doom','db','sb','ibF'],f:V==='m'?'mboss':'boss',tip:'Demonbolt with a Core and under 4 shards. Otherwise Shadow Bolt (it becomes Infernal Bolt with Mother of Chaos).'},
 aoe:{n:'Packs: Implosion and Ruination',r:['impl','ruin','hog'],f:V==='m'?'pack':'adds',tip:'Implosion with 6+ imps and 3+ enemies, Ruination and Hand of Gul\'dan hit everything near the target.'}
};
function descState(s){const a=[];
 a.push(`${s.targets} ${s.targets===1?'enemy':'enemies'}`,`${s.shards} shard${s.shards===1?'':'s'}`,`${s.core} Demonic Core${s.core===1?'':'s'}`,`${s.imps} Wild Imp${s.imps===1?'':'s'}`,s.tyr>0?`Tyrant out (${s.tyr} s)`:s.tyrR?'Tyrant ready':`Tyrant in ${s.tyrCd} s`);
 if(s.dom)a.push('Dominion open');if(s.ruin)a.push('Ruination');if(s.ib)a.push('Infernal Bolt');if(s.doom)a.push('target has Doom');
 if(s.hp<50)a.push(`health ${s.hp}%`);if(s.moving)a.push('must move');if(s.hit)a.push('taking damage');if(s.cast)a.push('enemy casting');
 const r=[s.dsR&&'Call Dreadstalkers',s.implR&&'Implosion',s.grimR&&'Grimoire',s.psR&&'Power Siphon',s.dgR&&'Doomguard',s.dis&&'Spell Lock',s.ur&&'Unending Resolve'].filter(Boolean);
 a.push(r.length?'ready: '+r.join(', '):'nothing off cooldown');return a.join(' · ');}
const AGL={
 SB:'<path d="M8 32C14 22 20 14 32 8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="31" cy="9" r="5" fill="#ddd6fe"/><circle cx="10" cy="30" r="4" fill="#fff"/>',
 IB:'<path d="M8 32C14 22 20 14 32 8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="31" cy="9" r="6" fill="#fed7aa"/><path d="M14 30c3-5 9-6 12-12-1 6 4 8 0 14z" fill="#fdba74"/>',
 DB:'<circle cx="20" cy="20" r="9" fill="#fff"/><circle cx="20" cy="20" r="4" fill="#9d174d"/><path d="M20 3v7M20 30v7M3 20h7M30 20h7" stroke="#fbcfe8" stroke-width="2.4" stroke-linecap="round"/>',
 HOG:'<path d="M12 6L30 30" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="30" cy="30" r="6" fill="#bbf7d0"/><circle cx="12" cy="10" r="2.6" fill="#fff"/><circle cx="20" cy="8" r="2.4" fill="#fff"/><circle cx="8" cy="18" r="2.4" fill="#fff"/>',
 RUIN:'<path d="M14 4L28 32" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><circle cx="29" cy="31" r="7" fill="#e9d5ff"/><circle cx="29" cy="31" r="3" fill="#7e22ce"/>',
 DS:'<path d="M6 30L14 10l6 10 6-10 8 20" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><circle cx="14" cy="10" r="2.6" fill="#a7f3d0"/><circle cx="26" cy="10" r="2.6" fill="#a7f3d0"/>',
 IMPL:'<circle cx="20" cy="20" r="6" fill="#fff"/><path d="M20 4v9M20 27v9M4 20h9M27 20h9M9 9l6 6M25 25l6 6M31 9l-6 6M15 25l-6 6" stroke="#fed7aa" stroke-width="2.4" stroke-linecap="round"/>',
 TYR:'<path d="M6 30l3-16 7 7 4-11 4 11 7-7 3 16z" fill="#fff"/><path d="M6 34h28" stroke="#fdba74" stroke-width="3" stroke-linecap="round"/>',
 GRIM:'<path d="M8 8h18v24H8z" fill="#fff" opacity=".95"/><path d="M12 14h10M12 19h10M12 24h6" stroke="#0e7490" stroke-width="2"/><circle cx="29" cy="12" r="5" fill="#a5f3fc"/>',
 PS:'<circle cx="12" cy="20" r="5" fill="#fff"/><circle cx="28" cy="20" r="5" fill="#d9f99d"/><path d="M17 20h6" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M25 14l3 3-3 3" stroke="#365314" stroke-width="2" fill="none"/>',
 DG:'<path d="M8 8l12 8 12-8-4 12 6 12-14-6-14 6 6-12z" fill="#fff"/><circle cx="20" cy="20" r="3.4" fill="#7f1d1d"/>',
 SL:'<circle cx="20" cy="20" r="13" fill="none" stroke="#fff" stroke-width="3.2"/><path d="M11 29L29 11" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>',
 UR:'<path d="M20 4l13 5v9c0 9-6 15-13 18C13 33 7 27 7 18V9z" fill="#fff" opacity=".95"/><path d="M12 16h16M12 21h16M14 26h12" stroke="#475569" stroke-width="2" opacity=".6"/>',
 MOVE:'<g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="22" cy="8" r="3.4"/><path d="M12 33l5-10 5 3v7M10 20l6-6 6 2 4 5 5 1M17 23l-2-8"/></g>'
};
const BAR1=['SB','DB','HOG','DS','IMPL','TYR','GRIM','PS','DG'].filter(k=>known(k)||['SB','DB','HOG','DS','TYR'].includes(k)),BAR2=['SL','UR','MOVE'];
const GLY={core:AGL.DB,dom:AGL.DS,ritual:AGL.RUIN,art:AGL.TYR,ruin:AGL.RUIN,ib:AGL.IB,tyr:AGL.TYR,ds:AGL.DS,grim:AGL.GRIM,imps:AGL.IMPL,psb:AGL.PS};
const DEB=[['doom','#e9d5ff','#4c1d95','Doom','doom',{noT:true}]];
const CDK={SL:'dis',UR:'ur',DS:'dsR',IMPL:'implR',TYR:'tyrR',GRIM:'grimR',PS:'psR',DG:'dgR'};
function cdTimes(){return{SL:1+R()*23,UR:5+R()*170,DS:1+R()*19,IMPL:1+R()*14,TYR:3+R()*55,GRIM:5+R()*110,PS:2+R()*28,DG:5+R()*110}}
function mapAct(a,s){return formOf(a,s)}
/** Shadow Bolt turns into Infernal Bolt under Mother of Chaos; Hand of Gul'dan into Ruination under a Pit Lord. */
function formOf(k,s){if(!s)return k;if(k==='SB'||k==='IB')return s.ib&&COVEN?'IB':'SB';if(k==='HOG'||k==='RUIN')return s.ruin&&known('RUIN')?'RUIN':'HOG';return k}
function onCd(k,s){k=mapAct(k,s);return CDK[k]?!s[CDK[k]]:false}
function chargeOf(k,s){return null}
function blockOf(k,s){
 k=mapAct(k,s);
 if(onCd(k,s))return'cd';
 if(s.moving&&['SB','IB','HOG','RUIN','TYR'].includes(k))return'moving';
 if(k==='DB'&&s.moving&&s.core<=0)return'moving';
 if(k==='HOG'&&s.shards<3)return'shards';
 if(k==='GRIM'&&s.shards<1)return'shards';
 if(k==='DG'&&s.shards<1)return'shards';
 if(k==='IMPL'&&s.imps<1)return'imps';
 if(k==='PS'&&s.imps<1)return'imps';
 return'';}
const glowOf=(k,s)=>{k=mapAct(k,s);return(k==='RUIN')||(k==='IB')||(k==='DB'&&s.core>0)||(k==='IMPL'&&s.implR&&s.imps>=6)||(k==='TYR'&&s.tyrR&&s.shards===5)||(k==='HOG'&&s.dom&&s.shards>=3)||(k==='SL'&&s.cast&&s.dis)};
const ERR={cd:'Spell is not ready yet',moving:'Can\'t do that while moving',shards:'Not enough Soul Shards',imps:'You have no Wild Imps'};
function spellFx(a){
 if(RM.matches)return;const all=[...document.querySelectorAll('#pips .np:not(.dying)')],tg=all.find(e=>e.classList.contains('tgt'))||all[0],plates=tg?[tg,...all.filter(e=>e!==tg)]:[];if(!plates.length)return;
 const t=plates[0],o=plates.slice(1,5);
 ({SB:()=>bolt('shadow',t,420,0,()=>burst(t,'b-shadow')),IB:()=>bolt('fireball',t,420,0,()=>burst(t,'b-fire')),
   DB:()=>bolt('shadow big',t,360,0,()=>burst(t,'b-shadow')),
   HOG:()=>drop('fireball',t,600,'boom',0,()=>{burst(t,'b-fire');o.forEach((p,i)=>burst(p,'b-fire',i*50))}),
   RUIN:()=>drop('fireball big',t,700,'boom',0,()=>{nova('nova');plates.forEach((p,i)=>burst(p,'b-shadow',i*50))}),
   DS:()=>{patch(t,900,'shadow',0);burst(t,'b-hit',200)},IMPL:()=>plates.forEach((p,i)=>burst(p,'b-fire',i*60)),
   TYR:()=>power('shadow',true),GRIM:()=>power('shadow'),PS:()=>power('shadow'),DG:()=>power('shadow',true),SL:()=>burst(t,'b-kick'),UR:()=>power('shadow'),MOVE:()=>{}}[a]||(()=>{}))();
}
function morph(s){for(const[base,alt]of[['SB','IB'],['HOG','RUIN']]){const k=formOf(base,s),b=document.querySelector(`.slot[data-a="${base}"],.slot[data-a="${alt}"]`);if(!b||(b as HTMLElement).dataset.a===k)continue;const t=document.createElement('div');t.innerHTML=E.slot([k,SP[k]]);b.replaceWith(t.firstElementChild)}}
function renderRes(s,same){
 // the long bar: Demonic Tyrant, draining while it's out and filling back up on its cooldown
 const tp=s.tyr>0?s.tyr/TYRLEN*100:known('TYR')?Math.max(0,100-s.tyrCd/60*100):100;
 $('mpI').style.width=tp+'%';$('mpT').textContent=s.tyr>0?`Tyrant ${s.tyr} s`:s.tyrR?'Tyrant ready':known('TYR')?`Tyrant in ${s.tyrCd} s`:'';
 $('mpBar').title=s.tyr>0?`Demonic Tyrant is out for ${s.tyr} more seconds`:`Summon Demonic Tyrant: ${s.tyrR?'ready':'back in '+s.tyrCd+' s'} (needs 5 shards)`;
 $('mpBar').classList.toggle('capnear',s.tyr>0&&s.tyr<=4);
 const mk=$('mpBar').querySelector('.mk');if(mk)(mk as HTMLElement).style.background='none';
 const was=same?E.lastHud.shards:s.shards;const cp=$('cpRow');cp.hidden=false;cp.setAttribute('aria-label','Soul Shards');
 cp.innerHTML=Array.from({length:5},(_,i)=>`<i class="arc${i<s.shards?' on':''}${i<s.shards&&i>=was?' gain':''}${i>=s.shards&&i<was?' spent':''}"></i>`).join('');cp.title=`${s.shards} Soul Shard${s.shards===1?'':'s'}`;cp.classList.toggle('full',s.shards===5);
 const sv=$('salvo');sv.hidden=false;
 sv.innerHTML=`<span class="lbl2">Imps</span><span class="sv"><i style="width:${Math.min(100,s.imps/10*100)}%"></i><em style="left:60%"></em></span><b>${s.imps}</b>`;
 sv.classList.toggle('cap',s.imps>=6);sv.title=`${s.imps} Wild Imp${s.imps===1?'':'s'} out (Implosion uses 6)`;
 renderSAO([{at:'inner',on:s.core>0,id:'dc',c1:'#fbcfe8',c2:'#be185d',label:'Demonic Core',n:s.core},{at:'top',on:!!s.ruin,id:'ru',c1:'#ede9fe',c2:'#7e22ce',label:'Ruination'},{at:'outer',on:!!s.ib,id:'ib',c1:'#fed7aa',c2:'#c2410c',label:'Infernal Bolt'}]);
 const artN=['','Overlord','Mother of Chaos','Pit Lord'][s.art||0];
 $('auras').innerHTML=aura(s.core>0,'core','#fbcfe8','#831843','Demonic Core','',s.core)+aura(s.tyr>0,'tyr','#fed7aa','#7c2d12','Demonic Tyrant',s.tyr?s.tyr+'s':'')+aura(s.dsT>0,'ds','#a7f3d0','#064e3b','Dreadstalkers',s.dsT?s.dsT+'s':'')+aura(s.dom,'dom','#a5f3fc','#155e75','Dominion of Argus','')+aura(s.art>0,'art','#e9d5ff','#581c87',artN?'Demonic Art: '+artN:'Demonic Art','')+aura(s.ruin,'ruin','#ddd6fe','#4c1d95','Ruination','')+aura(s.ib,'ib','#fed7aa','#9a3412','Infernal Bolt','');
 const sit=(on,ic,c,yes,no)=>`<div class="sit${on?' on':''}" data-ic="${ic}" style="--sc:${c}">${E.SIT[ic]}<span>${on?yes:no}</span></div>`;
 $('chips').innerHTML=sit(s.moving,'move','#2563eb','MUST MOVE','Standing still')+sit(s.hit,'hit','#dc2626','TAKING DAMAGE','Not being hit')+sit(s.cast,'cast','#7c3aed','ENEMY CASTING','No cast to interrupt');
}
function tutorSteps(o){
 const s={...o},L=[],gcd=GCD/(HASTE*(s.tyr>0?1.08:1));
 const add=(area,q,a,mk,act?)=>L.push({area,q,a,mk,act});
 const chk=(ok,act,area,need,miss,lab)=>{if(act!=='MOVE'&&!known(act)&&!['SB','IB','HOG','RUIN','DB','DS'].includes(act))return false;add(area,lab||`${SP[act].n}?`,ok?`Yes: ${need}.`:`Not this one: ${miss.filter(Boolean).join(', ')}.`,ok?'y':'n',ok?act:null);return ok};
 const danger=s.hp<35&&s.hit&&s.ur;
 add(['hpBar','chips'],'Are you in danger?',`Health ${s.hp}%, ${s.hit?'taking damage':'not being hit'}. `+(danger?'Under 35% while being hit, and Unending Resolve is ready: use it.':s.hp<35&&s.hit?'Low and being hit, but Unending Resolve is on cooldown. Keep going.':'Not under 35% while being hit, so keep going.'),danger?'y':'n',danger?'UR':null);if(danger)return L;
 const dOk=s.cast&&s.dis;
 add(['chips','slot-SL'],'Does anything need interrupting?',!s.cast?'No: nothing is casting.':dOk?'Yes: an enemy is casting and Spell Lock is ready (off the GCD).':'An enemy is casting, but Spell Lock is on cooldown. Carry on.',dOk?'y':s.cast?'n':'i',dOk?'SL':null);if(dOk)return L;
 add(['chips'],'Do you have to move?',s.moving?'Yes: only instant spells work: Demonbolt with a Core, Call Dreadstalkers, Implosion.':'No.',s.moving?'y':'n');
 const mv=s.moving;
 if(known('PS')&&chk(s.core<=1&&s.imps>0&&s.psR,'PS',['auras','salvo'],'you have 0 or 1 Core and imps to sacrifice',[s.core>1&&`${s.core} Cores already`,s.imps<1&&'no imps',!s.psR&&'on cooldown'],'Power Siphon?'))return L;
 if(DOMR&&chk(s.dom&&!s.ruin&&s.shards>=3&&!mv,'HOG',['auras','cpRow'],'Dominion of Argus is open and you have 3 shards',[!s.dom&&'no portal open',s.dom&&s.shards<3&&`${s.shards} shards`,s.ruin&&'your Hand of Gul\'dan is Ruination',mv&&'you have to move'],'Hand of Gul\'dan during Dominion?'))return L;
 if(known('GRIM')&&chk(s.grimR&&s.shards>=1,'GRIM',['slot-GRIM'],'it\'s ready and you have a shard',[!s.grimR&&'on cooldown',s.shards<1&&'no shard'],'Grimoire: Imp Lord?'))return L;
 if(known('DG')&&chk(s.dgR&&s.shards>=1,'DG',['slot-DG'],'it\'s ready',[!s.dgR&&'on cooldown',s.shards<1&&'no shard'],'Summon Doomguard?'))return L;
 const dsOk=s.dsR&&(!REIGN||!known('TYR')||s.tyrCd>=20+gcd||s.tyrCd<=12-gcd);
 if(chk(dsOk,'DS',['slot-DS','mpBar'],'it\'s ready'+(REIGN&&known('TYR')?' and its window fits around Tyrant':''),[!s.dsR&&'on cooldown',s.dsR&&REIGN&&known('TYR')&&`Tyrant is ${s.tyrCd} s away: its window would end before Tyrant`],'Call Dreadstalkers?'))return L;
 if(known('TYR')&&chk(s.tyrR&&s.shards===5&&!mv,'TYR',['mpBar','cpRow'],'ready and you have 5 shards',[!s.tyrR&&(s.tyr>0?'it\'s out already':`back in ${s.tyrCd} s`),s.tyrR&&s.shards<5&&`${s.shards} shards`,mv&&'you have to move'],'Demonic Tyrant?'))return L;
 add(['tgtL'],'How many enemies?',s.targets>2?`${s.targets}: Implosion is on.`:`${s.targets}: Implosion only with To Hell and Back.`,'i');
 if(known('IMPL')&&chk(s.implR&&s.imps>=6&&(s.targets>2||THAB),'IMPL',['salvo','slot-IMPL'],'6+ imps and it\'s ready',[!s.implR&&'on cooldown',s.imps<6&&`${s.imps} imps`,s.targets<=2&&!THAB&&'one or two enemies'],'Implosion?'))return L;
 if(DIAB&&known('RUIN')&&chk(s.ruin&&!mv,'RUIN',['sao','slot-RUIN'],'Ruination is lit up',[!s.ruin&&'no Pit Lord proc',mv&&'you have to move'],'Ruination?'))return L;
 if(chk((s.shards>=3&&(!known('TYR')||s.tyrCd>5)||s.shards===5)&&!s.ruin&&!mv,'HOG',['cpRow','slot-HOG'],'3+ shards with Tyrant more than 5 s away, or capped at 5',[s.shards<3&&`${s.shards} shards`,s.shards>=3&&s.shards<5&&known('TYR')&&s.tyrCd<=5&&'Tyrant is coming: keep the shards',s.ruin&&'Ruination replaces it',mv&&'you have to move'],'Hand of Gul\'dan?'))return L;
 if(COVEN&&chk(s.ib&&s.shards<3&&!mv,'IB',['sao','slot-IB'],'Infernal Bolt is lit up and you are under 3 shards',[!s.ib&&'no Mother of Chaos proc',s.ib&&s.shards>=3&&`${s.shards} shards`,mv&&'you have to move'],'Infernal Bolt?'))return L;
 if(DOOMT&&known('DB')&&chk(s.core>0&&s.shards<4&&!s.doom,'DB',['auras','tgtL'],'a Core, room for shards and no Doom on the target',[s.core<1&&'no Core',s.shards>=4&&`${s.shards} shards`,s.doom&&'Doom is already there'],'Demonbolt for Doom?'))return L;
 if(known('DB')&&chk(s.core>0&&s.shards<4,'DB',['auras','cpRow'],'a Core and under 4 shards',[s.core<1&&'no Demonic Core',s.core>0&&s.shards>=4&&`${s.shards} shards: spend them first`],'Demonbolt?'))return L;
 if(mv){chk(true,'MOVE',['chips'],'nothing instant is worth casting',[],'Otherwise?');return L}
 chk(true,s.ib&&COVEN?'IB':'SB',['cpRow'],'your filler',[],'Otherwise?');return L;
}
/* ---------- Demonology (retail) tab content ---------- */
const CLS={
 cls:'Warlock',col:'#8788EE',
 title:'Demonology Warlock Rotation Trainer',
 sub:`World of Warcraft: Midnight · patch 12.1.7 · SimulationCraft\'s Diabolist priority list, ${V==='m'?'Mythic+':'raid'}`,
 tag:`<b>Diabolist</b> · ${V==='m'?'Mythic+':'Raid'}`,
 res:'Soul Shards',winTab:'Tyrant Window',
 startNote:' with 4 shards and a couple of imps out (you\'ve built up before the pull)',
 winIntro:'The opener into your first Demonic Tyrant, and the next Tyrant window. Press Play to watch it, or read the table.'
};
const WINS={
 std:{n:'Single-target opener and first Tyrant',WL:24,segs:[[0,1,'Pre-pull','#475569'],[1,5,'Set up','#14532d'],[5,24,'Demonic Tyrant','#9a3412']],
  L:[['DB',0,1,'Demonbolt before the pull (Power Siphon first if you have it): 2 shards.'],['GRIM',1,2,'Grimoire: Imp Lord, one shard.'],['DS',2,3,'Call Dreadstalkers.'],['SB',3,4,'Shadow Bolt to reach 5 shards.'],
   ['TYR',4,5,'Demonic Tyrant at 5 shards: potion and trinkets here, macroed on the same key. Dominion of Argus opens.'],['HOG',5,6,'Hand of Gul\'dan: Dominion gives a shard back.'],['HOG',6,7,'Hand of Gul\'dan again, and a demon joins you.'],['SB',7,8,'Shadow Bolt.'],['IMPL',8,9,'Implosion with 6+ imps.'],
   ['SB',9,11,'Shadow Bolt (Infernal Bolt if Mother of Chaos lit it).'],['HOG',11,12,'Hand of Gul\'dan at 3+ shards.'],['RUIN',12,13,'Ruination when the Pit Lord lights it.'],['SB',13,15,'Shadow Bolt.'],['HOG',15,16,'Hand of Gul\'dan.'],['SB',16,18,'Shadow Bolt.'],['HOG',18,19,'Hand of Gul\'dan.'],['SB',19,21,'Shadow Bolt.'],['DS',21,22,'Call Dreadstalkers again when it is ready.'],['IMPL',22,23,'Implosion.'],['DB',23,24,'Demonbolt with the Core the first Dreadstalkers gave you.']]},
 aoe:{n:'AoE: a pack with Implosion',WL:16,segs:[[0,4,'Build','#14532d'],[4,16,'Spend','#9a3412']],
  L:[['DS',0,1,'Call Dreadstalkers.'],['SB',1,2,'Shadow Bolt.'],['HOG',2,3,'Hand of Gul\'dan: 3 more imps.'],['HOG',3,4,'Hand of Gul\'dan again if you have the shards, otherwise Shadow Bolt or Demonbolt.'],['IMPL',4,5,'Implosion at 6+ imps: it hits everything.'],['SB',5,7,'Shadow Bolt.'],['RUIN',7,8,'Ruination if lit.'],['HOG',8,9,'Hand of Gul\'dan.'],['DB',9,10,'Demonbolt with a Core.'],['HOG',10,11,'Hand of Gul\'dan.'],['IMPL',11,12,'Implosion again when it is back (15 s).'],['SB',12,14,'Shadow Bolt.'],['HOG',14,16,'Hand of Gul\'dan.']]}
};
function resPath(L){let v=4;const pre=[];L.forEach(([a],i)=>{pre[i]=v;if(a==='SB')v+=1;else if(a==='IB')v+=3;else if(a==='DB')v+=2;else if(a==='HOG')v-=3;else if(a==='GRIM')v-=1;v=Math.max(0,Math.min(5,v))});return pre}
const RESN='Shards before';
const TAL={
 hero:{n:'Diabolist (hero talents)',why:'Diabolist is the tree the popular Mythic+ build and SimulationCraft\'s Demonology list use. The other tree, Soul Harvester, has its own list in SimC (Demonic Soul, Succulent Souls), which the trainer does not teach yet.',
  core:[['Diabolic Ritual','Spending shards on damaging spells starts a ritual that counts down faster with each shard; when it ends you get a Demonic Art.'],['Demonic Art','Cycles Overlord, Mother of Chaos, Pit Lord. The next Hand of Gul\'dan or Ruination summons that demon, and your casts get faster until then.'],['Secrets of the Coven','Mother of Chaos turns your next Shadow Bolt into Infernal Bolt: 3 shards.'],['Ruination','The Pit Lord turns your next Hand of Gul\'dan into Ruination, a free meteor that also summons imps.'],['Infernal Machine','While Demonic Tyrant is out, every cast shortens the ritual by an extra second.'],['Touch of Rancora','Demonic Art makes the next Hand of Gul\'dan 20% stronger and half the cast time.']],
  choices:[['Cruelty of Kerxan','Infernal Machine','Summon Infernal grants the ritual (vs shorter ritual while Tyrant is out).'],['Soul-Etched Circles','Annihilan\'s Bellow','Teleport gives Soulburn movement (vs a faster Howl of Terror).'],['Infernal Vitality','Infernal Bulwark','Unending Resolve heals you (vs a Soul Leech shield).']]},
 spec:[['Hand of Gul\'dan, Implosion','3 shards for 3 Wild Imps. Implosion explodes 6 of them on a 15 s cooldown (or take Power Siphon instead).'],['Call Dreadstalkers, Demonic Calling','Free and instant with Demonic Calling, every 20 s. Each pair gives a Demonic Core when it ends.'],
  ['Summon Demonic Tyrant, Reign of Tyranny','60 s cooldown. Every imp and Dreadstalker out makes it 10% stronger. Reign of Tyranny: lasts 20 s and adds 15 s to your Dreadstalkers.'],['Demoniac, Demonbolt','Wild Imps and Dreadstalkers leaving give Demonic Cores: instant Demonbolt, 2 shards each.'],
  ['Dominion of Argus','After Tyrant, a 15 s portal: every second Hand of Gul\'dan calls a demon, and each one gives a shard back.'],['Grimoire: Imp Lord / Fel Ravager','1 shard, 120 s cooldown, 20 s demon.'],['Inner Demons, Imp Gang Boss','A free imp every 12 s; one imp per Hand of Gul\'dan hits twice as hard.'],
  ['Rune of Shadows, Master Summoner, Tyrant\'s Oblation','Faster, stronger Shadow Bolt; a faster Tyrant cast; 8% haste while Tyrant is out.']],
 diff:V==='m'?'Mythic+: the same list, with Implosion at 6+ imps on packs and Ruination and Hand of Gul\'dan hitting everything around the target.':'Raid: single target. Implosion still goes off at 6+ imps with To Hell and Back; Tyrant windows are your damage.',
 top:'<p>SimulationCraft, default Diabolist build, 300 s fights (cast counts per 5 minutes):</p><ul><li><b>Single target:</b> Hand of Gul\'dan 85, Demonbolt 61, Shadow Bolt 56, Implosion 19, Call Dreadstalkers 15, Ruination 8.6, Infernal Bolt 8.4, Grimoire: Imp Lord 3.</li><li><b>Five targets:</b> Hand of Gul\'dan 72, Demonbolt 56, Shadow Bolt 37, Implosion 19, Call Dreadstalkers 15.</li><li>Real top-player log counts for Demonology are not collected yet.</li></ul>',
 link:'https://www.wowhead.com/guide/classes/warlock/demonology/rotation-cooldowns-pve-dps'
};

const SRC=[
 ['Rotation',[
  ['SimulationCraft: Demonology action priority list','https://github.com/simulationcraft/simc/blob/midnight/ActionPriorityLists/default/warlock_demonology.simc','The priority list the trainer follows; cast shares are checked against a SimC run with scripts/simc'],
  ['Wowhead: Demonology Warlock rotation','https://www.wowhead.com/guide/classes/warlock/demonology/rotation-cooldowns-pve-dps','Cross-check (not readable by the trainer\'s tools; check it in your browser)'],
  ['Icy Veins: Demonology Warlock guide','https://www.icy-veins.com/wow/demonology-warlock-pve-dps-guide','Cross-check (not readable by the trainer\'s tools; check it in your browser)']]],
 ['Data',[
  ['SimulationCraft spell data','https://github.com/simulationcraft/simc/tree/midnight/engine/dbc','Costs, cast times, cooldowns and durations used by the model'],
  ['Talent Anvil: popular Demonology builds','https://talentanvil.com','The talent build snapshot (Warcraft Logs and Mythic+ leaderboard aggregates)']]]
];

/** Columns in the main action bar (0 = the stylesheet default). */
const BAR_COLS=0;

const ICONS = iconData.icons;
return { ICONS, BAR_COLS, NS, SP, CAST, CDMAX, RULE, decide, NUDGE, VARS, BOOL, MX, MY, DEF_ST, newFight, onTargetDeath, onNewPack, view, INSTANT, simStep, genState, CAT, descState, AGL, BAR1, BAR2, GLY, DEB, CDK, cdTimes, onCd, chargeOf, blockOf, glowOf, ERR, NOGCD, spellFx, morph, mapAct, renderRes, tutorSteps, CLS, WINS, resPath, RESN, TAL, SRC, TALENTS };
}
